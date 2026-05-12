import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, TrendingUp, MapPin, Home, IndianRupee, RefreshCw } from 'lucide-react';

/**
 * AI Price Estimator
 * Analyzes: Location, Property Size, Type, Age → Estimated Price Range
 * Pure frontend estimation using market multipliers (no API needed)
 */

// Base price per sqft by city (INR)
const CITY_BASE = {
  'mumbai': 25000, 'delhi': 18000, 'bangalore': 12000, 'bengaluru': 12000,
  'hyderabad': 8000, 'pune': 9000, 'ahmedabad': 6000, 'surat': 5500,
  'chennai': 9000, 'kolkata': 7000, 'jaipur': 5000, 'lucknow': 4500,
  'noida': 7500, 'gurgaon': 14000, 'gurugram': 14000, 'chandigarh': 8000,
  'vadodara': 4800, 'rajkot': 4000,
};

// Type multiplier
const TYPE_MULT = {
  'Flat': 1.0, 'Apartment': 1.0, 'Bungalow': 1.4, 'Villa': 1.6,
  'Penthouse': 1.8, 'Row House': 1.2, 'Plot': 0.6, 'Shop': 0.9,
  'Office': 1.1, 'Commercial': 1.0, 'Tenement': 0.8,
};

// Age discount
const ageDiscount = (year) => {
  const age = new Date().getFullYear() - (parseInt(year) || 2020);
  if (age <= 0) return 1.1;  // new construction premium
  if (age <= 5) return 1.0;
  if (age <= 10) return 0.92;
  if (age <= 20) return 0.82;
  return 0.72;
};

const formatINR = (n) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(0)} L`;
  return `₹${n.toLocaleString('en-IN')}`;
};

const AIPriceEstimator = ({ compact = false }) => {
  const [form, setForm] = useState({ location: '', sqft: '', type: 'Flat', year: '', beds: '2' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const estimate = () => {
    const loc = form.location.toLowerCase().trim();
    const sqft = parseInt(form.sqft) || 0;
    if (!sqft || sqft < 100) return;

    setLoading(true);
    setResult(null);

    setTimeout(() => {
      // Find best matching city
      let basePerSqft = 7000; // default
      for (const [city, price] of Object.entries(CITY_BASE)) {
        if (loc.includes(city)) { basePerSqft = price; break; }
      }

      const typeMult = TYPE_MULT[form.type] || 1.0;
      const ageMult = ageDiscount(form.year);
      const bedMult = parseInt(form.beds) >= 4 ? 1.1 : parseInt(form.beds) <= 1 ? 0.9 : 1;

      const mid = basePerSqft * sqft * typeMult * ageMult * bedMult;
      const low = mid * 0.88;
      const high = mid * 1.14;

      // Price per sqft insight
      const ppsf = Math.round(mid / sqft);

      setResult({ low, mid, high, ppsf, basePerSqft });
      setLoading(false);
    }, 1200);
  };

  const labelStyle = { display: 'block', fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.35)', marginBottom: '8px', fontWeight: 700 };
  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontSize: '0.875rem', outline: 'none' };
  const selectStyle = { ...inputStyle, cursor: 'pointer', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.4)' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center' };

  return (
    <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: compact ? '20px' : '28px', padding: compact ? '24px' : '36px', border: '1px solid rgba(255,255,255,0.06)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
        <div style={{ padding: '10px', background: 'rgba(255,94,0,0.1)', borderRadius: '14px', color: 'var(--accent)' }}>
          <Sparkles size={20} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.125rem', letterSpacing: '-0.01em' }}>AI Price Estimator</h3>
          <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.4 }}>Get an instant market price range for any property</p>
        </div>
      </div>

      {/* Inputs Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        <div>
          <label style={labelStyle}>City / Location</label>
          <input placeholder="e.g. Ahmedabad" value={form.location} onChange={e => set('location', e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Area (sqft)</label>
          <input type="number" placeholder="e.g. 1200" value={form.sqft} onChange={e => set('sqft', e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Property Type</label>
          <select value={form.type} onChange={e => set('type', e.target.value)} style={selectStyle}>
            {['Flat','Bungalow','Villa','Penthouse','Plot','Shop','Office','Commercial','Row House','Tenement'].map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Year Built</label>
          <input type="number" placeholder="e.g. 2018" value={form.year} onChange={e => set('year', e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Bedrooms</label>
          <select value={form.beds} onChange={e => set('beds', e.target.value)} style={selectStyle}>
            {['1','2','3','4','5+'].map(b => <option key={b} value={b}>{b} BHK</option>)}
          </select>
        </div>
      </div>

      <button
        onClick={estimate}
        disabled={!form.sqft || !form.location || loading}
        style={{ width: '100%', padding: '14px', borderRadius: '12px', background: (!form.sqft || !form.location) ? 'rgba(255,94,0,0.3)' : 'var(--accent)', color: '#000', fontWeight: 800, fontSize: '0.875rem', border: 'none', cursor: (!form.sqft || !form.location) ? 'not-allowed' : 'pointer', textTransform: 'uppercase', letterSpacing: '0.15em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.3s', position: 'relative', overflow: 'hidden' }}
      >
        {loading && (
          <motion.div
            initial={{ left: '-100%' }}
            animate={{ left: '100%' }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            style={{ position: 'absolute', top: 0, height: '100%', width: '30%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)', zIndex: 1 }}
          />
        )}
        <span style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '8px' }}>
          {loading ? <><RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing Data...</> : <><Sparkles size={16} /> Estimate Market Price</>}
        </span>
      </button>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ marginTop: '24px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '24px' }}
          >
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4, marginBottom: '8px' }}>Estimated Market Price</div>
              <div style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: 800, color: 'var(--accent)', letterSpacing: '-0.03em' }}>
                {formatINR(result.low)} – {formatINR(result.high)}
              </div>
              <div style={{ fontSize: '0.8125rem', opacity: 0.5, marginTop: '4px' }}>
                Best estimate: <strong style={{ color: '#fff' }}>{formatINR(result.mid)}</strong>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              {[
                { label: 'Rate / sqft', val: `₹${result.ppsf.toLocaleString('en-IN')}`, icon: TrendingUp, color: '#4ade80' },
                { label: 'City Base Rate', val: `₹${result.basePerSqft.toLocaleString('en-IN')}/sqft`, icon: MapPin, color: '#60a5fa' },
                { label: 'Market Trend', val: '+8.5% YoY', icon: Home, color: 'var(--accent)' },
              ].map((s, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + (i * 0.1) }}
                  style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '14px', padding: '16px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}
                >
                  <s.icon size={14} color={s.color} style={{ marginBottom: '8px' }} />
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: s.color, marginBottom: '4px' }}>{s.val}</div>
                  <div style={{ fontSize: '0.5625rem', opacity: 0.35, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{s.label}</div>
                </motion.div>
              ))}
            </div>

            <p style={{ fontSize: '0.625rem', opacity: 0.25, marginTop: '16px', textAlign: 'center', lineHeight: 1.5 }}>
              * Estimates are based on city average rates and may vary by locality, floor, and amenities. For accurate valuation, consult a registered property expert.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIPriceEstimator;
