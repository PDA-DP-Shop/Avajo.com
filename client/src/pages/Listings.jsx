import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PropertyCard from '../components/PropertyCard';
import { db } from '../firebase.config';
import { collection, onSnapshot, query, orderBy, getDocs, limit, startAfter } from 'firebase/firestore';

import { Search, Grid, Home, SlidersHorizontal, X, Sparkles, ChevronLeft, ChevronRight, IndianRupee } from 'lucide-react';

// ─── AI SEARCH ENGINE ────────────────────────────────────────────────────────
// Parses natural language queries like "2BHK under 50 lakh in Ahmedabad near metro"
function parseAIQuery(query) {
  const q = query.toLowerCase();
  const result = {};

  // Bedrooms: 2bhk, 3 bhk, 2 bedroom, etc.
  const bedroomMatch = q.match(/(\d+)\s*(?:bhk|bedroom|bed|br)/);
  if (bedroomMatch) result.beds = parseInt(bedroomMatch[1]);

  // Price Upper Bound: "under 50 lakh", "below 1 cr", "max 80l", "upto 2 crore"
  const priceUpperMatch = q.match(/(?:under|below|max|upto|less than|within)\s*(?:rs\.?\s*)?(\d+(?:\.\d+)?)\s*(lakh|lac|l|cr|crore)/i);
  if (priceUpperMatch) {
    const val = parseFloat(priceUpperMatch[1]);
    const unit = priceUpperMatch[2].toLowerCase();
    result.maxPrice = (unit.startsWith('cr') || unit === 'crore') ? val * 10000000 : val * 100000;
  }

  // Price Lower Bound: "above 30 lakh", "from 1 crore"
  const priceLowerMatch = q.match(/(?:above|from|more than|over|starting)\s*(?:rs\.?\s*)?(\d+(?:\.\d+)?)\s*(lakh|lac|l|cr|crore)/i);
  if (priceLowerMatch) {
    const val = parseFloat(priceLowerMatch[1]);
    const unit = priceLowerMatch[2].toLowerCase();
    result.minPrice = (unit.startsWith('cr') || unit === 'crore') ? val * 10000000 : val * 100000;
  }

  // Location detection – last "in <city>" or "near <place>"
  const locationMatch = q.match(/(?:in|near|at|around)\s+([a-z\s]+?)(?:\s+near|\s+under|\s+below|\s+with|\s+having|$)/);
  if (locationMatch) result.location = locationMatch[1].trim();

  // Property type
  const types = ['flat', 'bungalow', 'villa', 'penthouse', 'plot', 'shop', 'office', 'row house', 'tenement', 'commercial'];
  for (const t of types) {
    if (q.includes(t)) { result.type = t.charAt(0).toUpperCase() + t.slice(1); break; }
  }

  // Amenities / keywords
  const amenityKeywords = ['parking', 'furnished', 'semi-furnished', 'unfurnished', 'pool', 'gym', 'garden', 'lift'];
  result.keywords = amenityKeywords.filter(k => q.includes(k));

  return result;
}

const PRICE_PRESETS = [
  { label: 'Any', min: 0, max: Infinity },
  { label: 'Under 20L', min: 0, max: 2000000 },
  { label: '20L – 50L', min: 2000000, max: 5000000 },
  { label: '50L – 1Cr', min: 5000000, max: 10000000 },
  { label: '1Cr – 3Cr', min: 10000000, max: 30000000 },
  { label: 'Above 3Cr', min: 30000000, max: Infinity },
];

const BEDROOM_OPTIONS = ['Any', '1', '2', '3', '4', '5+'];
const TYPE_OPTIONS = ['All', 'Flat', 'Bungalow', 'Villa', 'Penthouse', 'Row House', 'Plot', 'Shop', 'Office', 'Commercial', 'Tenement'];
const LISTING_TYPES = ['Buy', 'Rent'];

const PAGE_SIZE = 24; // Cards per page – good for 10k+ properties

const formatLakhs = (n) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(0)}L`;
  return `₹${n.toLocaleString('en-IN')}`;
};

const getNumericPrice = (p) => {
  if (typeof p === 'number') return p;
  if (typeof p === 'string') return parseFloat(p.replace(/[^0-9.]/g, '')) || 0;
  return 0;
};

// ─── LISTINGS PAGE ────────────────────────────────────────────────────────────
const BATCH_SIZE = 500;
const Listings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [viewMode] = useState('grid');
  const [loadedAll, setLoadedAll] = useState(false);
  const lastDocRef = useRef(null);

  // AI Search
  const [searchInput, setSearchInput] = useState('');
  const [aiQuery, setAiQuery] = useState(null);
  const [isAiMode, setIsAiMode] = useState(false);
  const [aiSuggestions] = useState([
    '2BHK under 50 lakh in Ahmedabad',
    'Villa above 1 crore near metro',
    '3 bedroom flat in Surat',
    'Shop under 30 lakh',
    'Furnished flat under 40 lakh',
  ]);

  // Advanced Filters
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    pricePreset: 0,     // index into PRICE_PRESETS
    minPrice: 0,
    maxPrice: Infinity,
    beds: 'Any',
    type: 'All',
    listingType: 'Buy',
    minSqft: '',
    maxSqft: '',
    location: '',
  });
  const [activeFilterCount, setActiveFilterCount] = useState(0);
  const [sortBy, setSortBy] = useState('newest');

  // Pagination
  const [page, setPage] = useState(1);
  const topRef = useRef(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // ── Initial batch load (first 500) + load more on demand ────────────────────
  const loadMoreListings = useCallback(async (isInitial = false) => {
    if (!isInitial && (loadedAll || lastDocRef.current === null)) return;
    
    try {
      const q = isInitial
        ? query(collection(db, 'listings'), orderBy('createdAt', 'desc'), limit(BATCH_SIZE))
        : query(collection(db, 'listings'), orderBy('createdAt', 'desc'), startAfter(lastDocRef.current), limit(BATCH_SIZE));
      
      const snap = await getDocs(q);
      
      if (snap.empty) {
        setLoadedAll(true);
        setLoading(false);
        return;
      }
      
      const newDocs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      lastDocRef.current = snap.docs[snap.docs.length - 1];
      
      if (isInitial) {
        setListings(newDocs);
      } else {
        setListings(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          return [...prev, ...newDocs.filter(d => !existingIds.has(d.id))];
        });
      }
      
      if (snap.docs.length < BATCH_SIZE) setLoadedAll(true);
      setLoading(false);
    } catch {
      setListings([]);
      setLoading(false);
    }
  }, [loadedAll]);

  useEffect(() => {
    loadMoreListings(true);
  }, []);

  // Count active filters for badge
  useEffect(() => {
    let count = 0;
    if (filters.pricePreset !== 0) count++;
    if (filters.beds !== 'Any') count++;
    if (filters.type !== 'All') count++;
    if (filters.location) count++;
    if (filters.minSqft || filters.maxSqft) count++;
    if (filters.listingType !== 'Buy') count++;
    setActiveFilterCount(count);
  }, [filters]);

  // Handle AI natural language search
  const handleAiSearch = useCallback((val) => {
    setSearchInput(val);
    setPage(1);
    if (!val.trim()) { setAiQuery(null); setIsAiMode(false); return; }
    const parsed = parseAIQuery(val);
    const hasStructured = parsed.beds || parsed.maxPrice || parsed.minPrice || parsed.location || parsed.type;
    setIsAiMode(hasStructured);
    setAiQuery(hasStructured ? parsed : null);
  }, []);

  // Debounced search
  const debounceRef = useRef(null);
  const onSearchChange = (e) => {
    const val = e.target.value;
    setSearchInput(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => handleAiSearch(val), 400);
  };

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters({ pricePreset: 0, minPrice: 0, maxPrice: Infinity, beds: 'Any', type: 'All', listingType: 'Buy', minSqft: '', maxSqft: '', location: '' });
    setSearchInput('');
    setAiQuery(null);
    setIsAiMode(false);
    setPage(1);
  };

  // ── MASTER FILTER LOGIC (handles both AI + manual filters) ────────────────
  const filteredProperties = useMemo(() => {
    const pricePreset = PRICE_PRESETS[filters.pricePreset];
    
    let result = listings.filter(p => {
      const price = getNumericPrice(p.price);
      const discount = Number(p.discount) || 0;
      const effectivePrice = discount > 0 ? price * (1 - discount / 100) : price;
      const sqft = parseInt(p.sqft || p.stats?.sqft) || 0;
      const beds = parseInt(p.beds || p.stats?.beds) || 0;

      // AI mode overrides
      const aiBeds = aiQuery?.beds;
      const aiMaxPrice = aiQuery?.maxPrice;
      const aiMinPrice = aiQuery?.minPrice;
      const aiType = aiQuery?.type;
      const aiLocation = aiQuery?.location;

      // If normal text search (not structured AI)
      const rawSearch = isAiMode ? '' : searchInput.toLowerCase();
      if (rawSearch) {
        const inTitle = (p.title || '').toLowerCase().includes(rawSearch);
        const inLoc = (p.location || '').toLowerCase().includes(rawSearch);
        if (!inTitle && !inLoc) return false;
      }

      // AI structured filters
      if (aiBeds && beds !== aiBeds) return false;
      if (aiMaxPrice && effectivePrice > aiMaxPrice) return false;
      if (aiMinPrice && effectivePrice < aiMinPrice) return false;
      if (aiType && (p.type || '').toLowerCase() !== aiType.toLowerCase()) return false;
      if (aiLocation && !(p.location || '').toLowerCase().includes(aiLocation)) return false;

      // Manual filter location
      if (!aiLocation && filters.location) {
        if (!(p.location || '').toLowerCase().includes(filters.location.toLowerCase())) return false;
      }

      // Price (use AI price if set, else manual preset)
      const effectiveMin = aiMinPrice || pricePreset.min;
      const effectiveMax = aiMaxPrice || pricePreset.max;
      if (effectivePrice < effectiveMin || effectivePrice > effectiveMax) return false;

      // Beds (manual)
      if (!aiBeds && filters.beds !== 'Any') {
        if (filters.beds === '5+') { if (beds < 5) return false; }
        else if (beds !== parseInt(filters.beds)) return false;
      }

      // Type (manual)
      if (!aiType && filters.type !== 'All') {
        if ((p.type || '') !== filters.type) return false;
      }

      // Sqft
      if (filters.minSqft && sqft < parseInt(filters.minSqft)) return false;
      if (filters.maxSqft && sqft > parseInt(filters.maxSqft)) return false;

      // Status: show everything except explicitly sold / rented
      const status = (p.status || '').toString().toLowerCase();
      if (status === 'sold' || status === 'rented') return false;
      return true;
    });

    // Sort
    if (sortBy === 'newest') result = result.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    else if (sortBy === 'price_asc') result = result.sort((a, b) => getNumericPrice(a.price) - getNumericPrice(b.price));
    else if (sortBy === 'price_desc') result = result.sort((a, b) => getNumericPrice(b.price) - getNumericPrice(a.price));
    else if (sortBy === 'sqft_desc') result = result.sort((a, b) => (parseInt(b.sqft || b.stats?.sqft) || 0) - (parseInt(a.sqft || a.stats?.sqft) || 0));

    return result;
  }, [listings, searchInput, aiQuery, isAiMode, filters, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredProperties.length / PAGE_SIZE);
  const paginatedProperties = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredProperties.slice(start, start + PAGE_SIZE);
  }, [filteredProperties, page]);

  const goToPage = (p) => {
    setPage(p);
    if (topRef.current) topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ── AI PARSED TAGS ────────────────────────────────────────────────────────
  const AiTags = () => {
    if (!isAiMode || !aiQuery) return null;
    const tags = [];
    if (aiQuery.beds) tags.push(`${aiQuery.beds} BHK`);
    if (aiQuery.maxPrice) tags.push(`Under ${formatLakhs(aiQuery.maxPrice)}`);
    if (aiQuery.minPrice) tags.push(`Above ${formatLakhs(aiQuery.minPrice)}`);
    if (aiQuery.location) tags.push(`📍 ${aiQuery.location.charAt(0).toUpperCase() + aiQuery.location.slice(1)}`);
    if (aiQuery.type) tags.push(aiQuery.type);
    if (aiQuery.keywords?.length) tags.push(...aiQuery.keywords.map(k => `✓ ${k}`));
    if (!tags.length) return null;
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
        <span style={{ fontSize: '0.7rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Sparkles size={12} /> AI Understood:
        </span>
        {tags.map((t, i) => (
          <span key={i} style={{ padding: '4px 12px', borderRadius: '100px', background: 'rgba(255,94,0,0.1)', border: '1px solid rgba(255,94,0,0.2)', fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)' }}>{t}</span>
        ))}
      </div>
    );
  };

  // ── FILTERS PANEL ─────────────────────────────────────────────────────────
  const FiltersPanel = () => (
    <AnimatePresence>
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          style={{ overflow: 'hidden' }}
        >
          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '20px', padding: isMobile ? '20px' : '28px', marginBottom: '32px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px' }}>
              
              {/* Location */}
              <div>
                <label style={labelStyle}>Location / City</label>
                <input
                  type="text"
                  placeholder="e.g. Ahmedabad, Surat"
                  value={filters.location}
                  onChange={e => updateFilter('location', e.target.value)}
                  style={inputStyle}
                />
              </div>

              {/* Price Range */}
              <div>
                <label style={labelStyle}>Price Range</label>
                <select value={filters.pricePreset} onChange={e => updateFilter('pricePreset', Number(e.target.value))} style={selectStyle}>
                  {PRICE_PRESETS.map((p, i) => <option key={i} value={i}>{p.label}</option>)}
                </select>
              </div>

              {/* Bedrooms */}
              <div>
                <label style={labelStyle}>Bedrooms (BHK)</label>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {BEDROOM_OPTIONS.map(b => (
                    <button key={b} onClick={() => updateFilter('beds', b)}
                      style={{ ...chipStyle, ...(filters.beds === b ? chipActiveStyle : {}) }}>
                      {b === 'Any' ? 'Any' : `${b} BHK`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Property Type */}
              <div>
                <label style={labelStyle}>Property Type</label>
                <select value={filters.type} onChange={e => updateFilter('type', e.target.value)} style={selectStyle}>
                  {TYPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Area (sqft) */}
              <div>
                <label style={labelStyle}>Area (sqft)</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="number" placeholder="Min" value={filters.minSqft} onChange={e => updateFilter('minSqft', e.target.value)} style={{ ...inputStyle, flex: 1 }} />
                  <input type="number" placeholder="Max" value={filters.maxSqft} onChange={e => updateFilter('maxSqft', e.target.value)} style={{ ...inputStyle, flex: 1 }} />
                </div>
              </div>

              {/* Sort By */}
              <div>
                <label style={labelStyle}>Sort By</label>
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={selectStyle}>
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="sqft_desc">Largest Area First</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <span style={{ fontSize: '0.8rem', opacity: 0.4 }}>{filteredProperties.length} properties match your filters</span>
              <button onClick={resetFilters} style={{ background: 'none', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '100px', padding: '8px 20px', color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.3s' }}>
                Reset All Filters
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // ── PAGINATION ─────────────────────────────────────────────────────────────
  const Pagination = () => {
    if (totalPages <= 1) return null;
    const pages = [];
    const range = isMobile ? 2 : 3;
    for (let i = Math.max(1, page - range); i <= Math.min(totalPages, page + range); i++) pages.push(i);
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '60px', flexWrap: 'wrap' }}>
        <button onClick={() => goToPage(page - 1)} disabled={page === 1} style={paginationBtnStyle(false, page === 1)}>
          <ChevronLeft size={16} />
        </button>
        {pages[0] > 1 && <><span style={{ opacity: 0.3, fontSize: '0.875rem' }}>1</span><span style={{ opacity: 0.2 }}>…</span></>}
        {pages.map(p => (
          <button key={p} onClick={() => goToPage(p)} style={paginationBtnStyle(p === page, false)}>{p}</button>
        ))}
        {pages[pages.length - 1] < totalPages && <><span style={{ opacity: 0.2 }}>…</span><span style={{ opacity: 0.3, fontSize: '0.875rem', cursor: 'pointer' }} onClick={() => goToPage(totalPages)}>{totalPages}</span></>}
        <button onClick={() => goToPage(page + 1)} disabled={page === totalPages} style={paginationBtnStyle(false, page === totalPages)}>
          <ChevronRight size={16} />
        </button>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ paddingTop: isMobile ? '100px' : '150px', minHeight: '100vh', background: 'var(--bg-color)', position: 'relative' }}
      ref={topRef}
    >
      <div style={{ position: 'fixed', top: '10%', right: '-5vw', width: '50vw', height: '50vw', background: 'radial-gradient(circle, rgba(255,94,0,0.02) 0%, rgba(0,0,0,0) 70%)', zIndex: 0, pointerEvents: 'none' }} />

      <div className="container" style={{ position: 'relative', zIndex: 10, paddingBottom: '100px' }}>
        {/* ── HEADER ─────────────────────────────────────────────────────── */}
        <header style={{ marginBottom: '40px' }}>
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.4em', fontSize: '0.875rem', display: 'block', marginBottom: '16px' }}>
            Available Properties
          </motion.span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'flex-end', flexDirection: isMobile ? 'column' : 'row', gap: '20px', flexWrap: 'wrap' }}>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8 }} style={{ fontSize: isMobile ? 'clamp(2rem, 8vw, 2.5rem)' : 'clamp(3.5rem, 10vw, 7rem)', textTransform: 'uppercase', letterSpacing: '-0.04em', lineHeight: isMobile ? 1.05 : 0.85, margin: 0 }}>
              FIND YOUR <br /> <span className="text-outline">HOME.</span>
            </motion.h1>

            {/* Map search removed (for now) */}
          </div>
        </header>

        {/* ── AI SMART SEARCH BAR ────────────────────────────────────────── */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: '8px', color: isAiMode ? 'var(--accent)' : 'rgba(255,255,255,0.3)', transition: 'color 0.3s' }}>
              {isAiMode ? <Sparkles size={18} /> : <Search size={18} />}
            </div>
            <input
              type="text"
              placeholder='Try AI: "2BHK under 50 lakh in Ahmedabad" or just search by name...'
              value={searchInput}
              onChange={onSearchChange}
              style={{
                width: '100%',
                padding: isMobile ? '16px 52px 16px 48px' : '20px 160px 20px 52px',
                borderRadius: '100px',
                background: 'rgba(255,255,255,0.03)',
                border: isAiMode ? '1px solid rgba(255,94,0,0.4)' : '1px solid rgba(255,255,255,0.1)',
                color: '#fff',
                fontSize: isMobile ? '0.875rem' : '1rem',
                boxShadow: isAiMode ? '0 0 30px rgba(255,94,0,0.08)' : 'none',
                transition: 'all 0.3s',
                outline: 'none',
              }}
            />
            {searchInput && (
              <button onClick={() => { setSearchInput(''); setAiQuery(null); setIsAiMode(false); }} style={{ position: 'absolute', right: isMobile ? '16px' : '160px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            )}
            {!isMobile && (
              <div style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: '6px' }}>
                <button onClick={() => setShowFilters(f => !f)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '100px', background: showFilters ? 'var(--accent)' : 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: showFilters ? '#000' : '#fff', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.3s', whiteSpace: 'nowrap' }}>
                  <SlidersHorizontal size={14} />
                  Filters {activeFilterCount > 0 && <span style={{ background: showFilters ? 'rgba(0,0,0,0.3)' : 'var(--accent)', color: showFilters ? '#000' : '#fff', borderRadius: '50%', width: '18px', height: '18px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.625rem', fontWeight: 900 }}>{activeFilterCount}</span>}
                </button>
              </div>
            )}
          </div>

          {/* AI Tags */}
          <AiTags />

          {/* AI Suggestions (only when input is empty) */}
          {!searchInput && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
              {aiSuggestions.map((s, i) => (
                <button key={i} onClick={() => { setSearchInput(s); handleAiSearch(s); }}
                  style={{ padding: '6px 14px', borderRadius: '100px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.3s', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(255,94,0,0.3)'; e.currentTarget.style.color = 'rgba(255,255,255,0.8)'; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}
                >
                  <Sparkles size={10} style={{ color: 'var(--accent)' }} /> {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── MOBILE FILTER TOGGLE ─────────────────────────────────────────── */}
        {isMobile && (
          <button onClick={() => setShowFilters(f => !f)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px', borderRadius: '100px', background: showFilters ? 'var(--accent)' : 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: showFilters ? '#000' : '#fff', fontSize: '0.8125rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.3s', width: '100%', justifyContent: 'center', marginBottom: '16px' }}>
            <SlidersHorizontal size={16} />
            {showFilters ? 'Close Filters' : 'Show Filters'}
            {activeFilterCount > 0 && <span style={{ background: showFilters ? 'rgba(0,0,0,0.3)' : 'var(--accent)', color: showFilters ? '#000' : '#fff', borderRadius: '50%', width: '20px', height: '20px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 900 }}>{activeFilterCount}</span>}
          </button>
        )}

        {/* ── FILTERS PANEL ───────────────────────────────────────────────── */}
        <FiltersPanel />

        {/* ── TYPE TABS + COUNT ──────────────────────────────────────────── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '32px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '20px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: isMobile ? '12px' : '24px', overflowX: 'auto', paddingBottom: '4px', msOverflowStyle: 'none', scrollbarWidth: 'none' }} className="hide-scrollbar">
            {['All', 'Flat', 'Villa', 'Bungalow', 'Penthouse', 'Plot', 'Shop', 'Office', 'Commercial'].map(t => (
              <button key={t} onClick={() => updateFilter('type', t)} style={{ background: 'none', border: 'none', color: filters.type === t ? 'var(--accent)' : 'rgba(255,255,255,0.35)', fontSize: isMobile ? '0.75rem' : '0.8125rem', textTransform: 'uppercase', letterSpacing: '0.15em', cursor: 'pointer', fontWeight: filters.type === t ? 700 : 400, transition: 'color 0.3s', whiteSpace: 'nowrap', paddingBottom: '4px', borderBottom: filters.type === t ? '2px solid var(--accent)' : '2px solid transparent' }}>
                {t}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', whiteSpace: 'nowrap' }}>
            {filteredProperties.length.toLocaleString()} properties
          </span>
        </div>

        {/* ── CONTENT AREA ────────────────────────────────────────────────── */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px 0', display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
            <div className="loader-ring" style={{ width: '40px', height: '40px', border: '2px solid rgba(255,94,0,0.1)', borderTop: '2px solid var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.2em' }}>Loading Properties...</span>
          </div>
        ) : (
          <>
            <AnimatePresence mode="wait">
              <div className="card-grid" key={`${page}-${searchInput}-${JSON.stringify(filters)}-${sortBy}`}>
                {paginatedProperties.length > 0 ? (
                  paginatedProperties.map((property, idx) => (
                    <motion.div
                      key={property.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.4), ease: [0.16, 1, 0.3, 1] }}
                    >
                      <PropertyCard property={property} />
                    </motion.div>
                  ))
                ) : (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '100px 0', opacity: 0.2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
                    <Home size={64} strokeWidth={1} />
                    <div>
                      <h3 style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 8px' }}>No Properties Found</h3>
                      <p style={{ fontSize: '0.875rem', margin: 0 }}>Try adjusting your search or filters.</p>
                    </div>
                    <button onClick={resetFilters} style={{ marginTop: '8px', padding: '12px 32px', borderRadius: '100px', background: 'rgba(255,94,0,0.1)', border: '1px solid rgba(255,94,0,0.2)', color: 'var(--accent)', fontSize: '0.875rem', cursor: 'pointer' }}>
                      Clear All Filters
                    </button>
                  </div>
                )}
              </div>
            </AnimatePresence>
            <Pagination />

            {/* Load More — for 10k+ property scale */}
            {!loadedAll && (
              <div style={{ textAlign: 'center', marginTop: '40px' }}>
                <button
                  onClick={() => loadMoreListings(false)}
                  style={{ padding: '14px 40px', borderRadius: '50px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer', letterSpacing: '0.05em', transition: 'all 0.3s' }}
                >
                  Load More Properties ({listings.length} loaded so far)
                </button>
              </div>
            )}
            {loadedAll && listings.length >= BATCH_SIZE && (
              <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'rgba(255,255,255,0.2)', marginTop: '24px' }}>
                ✓ All {listings.length} properties loaded
              </p>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
};

// ── STYLES ───────────────────────────────────────────────────────────────────
const labelStyle = { display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.35)', marginBottom: '10px', fontWeight: 600 };
const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.875rem', outline: 'none', transition: 'border 0.3s' };
const selectStyle = { ...inputStyle, cursor: 'pointer', appearance: 'none', WebkitAppearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.4)' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 16px center' };
const chipStyle = { padding: '6px 12px', borderRadius: '100px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.2s', fontWeight: 600 };
const chipActiveStyle = { background: 'rgba(255,94,0,0.15)', border: '1px solid rgba(255,94,0,0.4)', color: 'var(--accent)' };
const paginationBtnStyle = (isActive, isDisabled) => ({ padding: '8px 14px', borderRadius: '10px', background: isActive ? 'var(--accent)' : 'rgba(255,255,255,0.04)', border: `1px solid ${isActive ? 'transparent' : 'rgba(255,255,255,0.08)'}`, color: isActive ? '#000' : 'rgba(255,255,255,0.6)', fontSize: '0.875rem', fontWeight: isActive ? 700 : 500, cursor: isDisabled ? 'not-allowed' : 'pointer', opacity: isDisabled ? 0.3 : 1, transition: 'all 0.2s', display: 'flex', alignItems: 'center' });

export default Listings;
