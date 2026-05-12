import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Calculator, IndianRupee, ArrowRight, ShieldCheck, Crown } from 'lucide-react';
import { db } from '../firebase.config';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import AIPriceEstimator from '../components/AIPriceEstimator';

const CompareProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State for the two properties being compared
  const [prop1, setProp1] = useState(null);
  const [prop2, setProp2] = useState(null);
  
  // Search modal state
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [activeSlot, setActiveSlot] = useState(null); // 1 or 2
  const [searchTerm, setSearchTerm] = useState('');
  
  // EMI Calculator state
  const [activeCalcProp, setActiveCalcProp] = useState(null); // Which property's price to use
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanTenureYears, setLoanTenureYears] = useState(20);

  // Mobile check
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch properties for selection
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const q = query(collection(db, 'listings'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Only show available properties
        setProperties(data.filter(p => p.status !== 'sold'));
        setLoading(false);
        
        // Auto-select first two if available
        if (data.length > 0 && !prop1) setProp1(data[0]);
        if (data.length > 1 && !prop2) setProp2(data[1]);
        if (data.length > 0 && !activeCalcProp) setActiveCalcProp(1);
      } catch (err) {
        console.error("Error fetching properties:", err);
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  const openSearch = (slot) => {
    setActiveSlot(slot);
    setSearchTerm('');
    setShowSearchModal(true);
  };

  const selectProperty = (property) => {
    if (activeSlot === 1) {
      if (prop2?.id === property.id) return alert("Property already selected in Slot 2");
      setProp1(property);
    } else {
      if (prop1?.id === property.id) return alert("Property already selected in Slot 1");
      setProp2(property);
    }
    setShowSearchModal(false);
  };

  const removeProperty = (slot) => {
    if (slot === 1) setProp1(null);
    if (slot === 2) setProp2(null);
  };

  const filteredSearch = properties.filter(p => 
    (p.title || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.location || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Helper Functions ---
  const getNumericPrice = (p) => {
    if (typeof p === 'number') return p;
    if (typeof p === 'string') {
      const cleaned = p.replace(/[^0-9.]/g, '');
      return parseFloat(cleaned) || 0;
    }
    return 0;
  };

  const formatPrice = (price, discount) => {
    const original = getNumericPrice(price);
    const discNum = Number(discount) || 0;
    const discounted = discNum > 0 ? original * (1 - (discNum / 100)) : original;
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(discounted);
  };

  const getPriceValue = (prop) => {
    if (!prop) return 0;
    const original = getNumericPrice(prop.price);
    const discNum = Number(prop.discount) || 0;
    return discNum > 0 ? original * (1 - (discNum / 100)) : original;
  };

  // --- EMI Calculation Logic ---
  const basePrice = activeCalcProp === 1 ? getPriceValue(prop1) : activeCalcProp === 2 ? getPriceValue(prop2) : 0;
  const downPaymentAmt = (basePrice * downPaymentPct) / 100;
  const principalAmount = basePrice - downPaymentAmt;
  
  // EMI Formula: P x R x (1+R)^N / [(1+R)^N-1]
  // R = Monthly Interest Rate
  // N = Number of Months
  const calculateEMI = () => {
    if (principalAmount <= 0) return 0;
    const monthlyRate = (interestRate / 12) / 100;
    const totalMonths = loanTenureYears * 12;
    if (monthlyRate === 0) return principalAmount / totalMonths;
    const emi = (principalAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
    return emi;
  };

  const monthlyEMI = calculateEMI();

  // Component: Property Column
  const PropertyColumn = ({ prop, slot }) => {
    if (!prop) {
      return (
        <div style={{ flex: 1, border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', minHeight: '400px', cursor: 'pointer', transition: 'all 0.3s' }} onClick={() => openSearch(slot)} className="hover-border-accent">
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <Search size={24} style={{ opacity: 0.5 }} />
          </div>
          <h4 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Select Asset</h4>
          <p style={{ opacity: 0.4, fontSize: '0.875rem', marginTop: '8px', textAlign: 'center' }}>Click to browse available properties.</p>
        </div>
      );
    }

    const priceVal = getPriceValue(prop);
    const isPlatinum = ['gold', 'realestate', 'elite'].includes(prop.sellerTier?.toLowerCase());
    
    return (
      <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', borderRadius: '24px', overflow: 'hidden', border: isPlatinum ? '1px solid rgba(226, 232, 240, 0.3)' : '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
        <button onClick={() => removeProperty(slot)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(0,0,0,0.6)', border: 'none', color: '#fff', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 10, backdropFilter: 'blur(10px)' }}>
          <X size={16} />
        </button>
        
        <div style={{ height: isMobile ? '200px' : '280px', position: 'relative' }}>
          <img src={prop.image || (prop.photos && prop.photos[0]) || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=2000'} alt={prop.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }} />
          <div style={{ position: 'absolute', bottom: '20px', left: '20px', right: '20px' }}>
             <div style={{ fontSize: '1.5rem', fontWeight: 800, color: isPlatinum ? '#e2e8f0' : 'var(--accent)', marginBottom: '4px' }}>{formatPrice(prop.price, prop.discount)}</div>
             <h3 style={{ margin: 0, fontSize: '1.25rem', lineHeight: 1.2 }}>{prop.title}</h3>
             <p style={{ margin: '4px 0 0', opacity: 0.6, fontSize: '0.875rem' }}>{prop.location}</p>
          </div>
        </div>
        
        <div style={{ padding: '24px' }}>
          <Link to={`/property/${prop.id}`} className="btn" style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', marginBottom: '24px', fontSize: '0.875rem' }}>
            View Full Details <ArrowRight size={16} />
          </Link>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Spec items */}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
              <span style={{ opacity: 0.5, fontSize: '0.875rem' }}>Type</span>
              <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{prop.type || 'N/A'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
              <span style={{ opacity: 0.5, fontSize: '0.875rem' }}>Area</span>
              <span style={{ fontWeight: 600 }}>{prop.stats?.sqft || prop.sqft} sqft</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
              <span style={{ opacity: 0.5, fontSize: '0.875rem' }}>Bedrooms</span>
              <span style={{ fontWeight: 600 }}>{prop.stats?.beds || prop.beds}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
              <span style={{ opacity: 0.5, fontSize: '0.875rem' }}>Bathrooms</span>
              <span style={{ fontWeight: 600 }}>{prop.stats?.baths || prop.baths}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
              <span style={{ opacity: 0.5, fontSize: '0.875rem' }}>Age/Year</span>
              <span style={{ fontWeight: 600 }}>{prop.stats?.year || prop.year || 'N/A'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ opacity: 0.5, fontSize: '0.875rem' }}>Furnished</span>
              <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{prop.furnishing || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      style={{ paddingTop: isMobile ? '100px' : '150px', minHeight: '100vh', background: 'var(--bg-color)', position: 'relative' }}
    >
      <div style={{ position: 'fixed', top: '20%', left: '-10vw', width: '60vw', height: '60vw', background: 'radial-gradient(circle, rgba(255,94,0,0.03) 0%, rgba(0,0,0,0) 70%)', zIndex: 0, pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '-10%', right: '-5vw', width: '50vw', height: '50vw', background: 'radial-gradient(circle, rgba(255,94,0,0.02) 0%, rgba(0,0,0,0) 70%)', zIndex: 0, pointerEvents: 'none' }} />

      <div className="container" style={{ position: 'relative', zIndex: 10, paddingBottom: '100px' }}>
        <header style={{ marginBottom: '60px', textAlign: isMobile ? 'left' : 'center' }}>
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.4em', fontSize: '0.875rem', display: 'block', marginBottom: '16px' }}
          >
            Compare & Calculate
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.8 }}
            style={{ fontSize: isMobile ? 'clamp(2rem, 8vw, 2.5rem)' : 'clamp(3rem, 6vw, 5rem)', textTransform: 'uppercase', letterSpacing: '-0.04em', lineHeight: isMobile ? 1.05 : 0.9, margin: '0 auto', maxWidth: '800px' }}
          >
            COMPARE <span className="text-outline">PROPERTIES</span> & CALCULATE <span className="text-outline">EMI.</span>
          </motion.h1>
          <p style={{ opacity: 0.4, maxWidth: '600px', margin: '24px auto 0', fontSize: '1rem', lineHeight: 1.6 }}>Pick two properties below and compare them side by side. Then use the EMI calculator to plan your home loan.</p>
        </header>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px 0', display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
             <div className="loader-ring" style={{ width: '40px', height: '40px', border: '2px solid rgba(255,94,0,0.1)', borderTop: '2px solid var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
             <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.2em' }}>Loading Properties...</span>
          </div>
        ) : (
          <>
            {/* Comparison Section */}
            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '24px', marginBottom: '80px' }}>
              <PropertyColumn prop={prop1} slot={1} />
              {/* VS Divider - only show on desktop if both present */}
              {!isMobile && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px' }}>
                  <div style={{ width: '1px', height: '100%', background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.1), transparent)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: '#050505', padding: '10px 0', color: 'rgba(255,255,255,0.3)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>VS</div>
                  </div>
                </div>
              )}
              {isMobile && prop1 && prop2 && (
                <div style={{ textAlign: 'center', margin: '10px 0', color: 'rgba(255,255,255,0.3)', fontWeight: 800, letterSpacing: '0.2em' }}>VS</div>
              )}
              <PropertyColumn prop={prop2} slot={2} />
            </div>

            {/* AI Price Estimator Section */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '60px', marginBottom: '60px' }}>
              <AIPriceEstimator />
            </div>

            {/* EMI Calculator Section */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '60px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, right: 0, opacity: 0.03, pointerEvents: 'none' }}>
                <Calculator size={300} strokeWidth={0.5} />
              </div>

              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
                  <div style={{ padding: '12px', background: 'rgba(255,94,0,0.1)', color: 'var(--accent)', borderRadius: '16px' }}>
                    <Calculator size={24} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', margin: 0, letterSpacing: '-0.02em' }}>EMI Calculator</h2>
                <p style={{ margin: '4px 0 0', opacity: 0.4, fontSize: '0.875rem' }}>Estimate how much you will pay every month for your home loan.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '48px' }}>
                  {/* Left: Inputs */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '32px' }}>
                    
                    {/* Target Property Select */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.5, marginBottom: '12px' }}>Target Property Price</label>
                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <button 
                          onClick={() => setActiveCalcProp(1)}
                          disabled={!prop1}
                          style={{ flex: 1, minWidth: '120px', padding: '16px', borderRadius: '16px', border: activeCalcProp === 1 ? '1px solid var(--accent)' : '1px solid rgba(255,255,255,0.1)', background: activeCalcProp === 1 ? 'rgba(255,94,0,0.05)' : 'rgba(255,255,255,0.02)', color: prop1 ? '#fff' : 'rgba(255,255,255,0.2)', cursor: prop1 ? 'pointer' : 'not-allowed', transition: 'all 0.3s', textAlign: 'left' }}
                        >
                          <div style={{ fontSize: '0.75rem', opacity: prop1 ? 0.6 : 1, marginBottom: '4px' }}>Asset 1</div>
                          <div style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{prop1 ? formatPrice(prop1.price, prop1.discount) : 'Not Selected'}</div>
                        </button>
                        <button 
                          onClick={() => setActiveCalcProp(2)}
                          disabled={!prop2}
                          style={{ flex: 1, minWidth: '120px', padding: '16px', borderRadius: '16px', border: activeCalcProp === 2 ? '1px solid var(--accent)' : '1px solid rgba(255,255,255,0.1)', background: activeCalcProp === 2 ? 'rgba(255,94,0,0.05)' : 'rgba(255,255,255,0.02)', color: prop2 ? '#fff' : 'rgba(255,255,255,0.2)', cursor: prop2 ? 'pointer' : 'not-allowed', transition: 'all 0.3s', textAlign: 'left' }}
                        >
                          <div style={{ fontSize: '0.75rem', opacity: prop2 ? 0.6 : 1, marginBottom: '4px' }}>Asset 2</div>
                          <div style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{prop2 ? formatPrice(prop2.price, prop2.discount) : 'Not Selected'}</div>
                        </button>
                      </div>
                    </div>

                    {/* Range Sliders */}
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.5 }}>Down Payment</label>
                        <span style={{ fontWeight: 700 }}>{downPaymentPct}% (<span style={{ opacity: 0.6 }}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(downPaymentAmt)}</span>)</span>
                      </div>
                      <input 
                        type="range" 
                        min="5" max="90" step="1" 
                        value={downPaymentPct} 
                        onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                        className="custom-range"
                        style={{ width: '100%' }}
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.5 }}>Interest Rate</label>
                        <span style={{ fontWeight: 700 }}>{interestRate}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="5" max="15" step="0.1" 
                        value={interestRate} 
                        onChange={(e) => setInterestRate(Number(e.target.value))}
                        className="custom-range"
                        style={{ width: '100%' }}
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.5 }}>Loan Tenure</label>
                        <span style={{ fontWeight: 700 }}>{loanTenureYears} Years</span>
                      </div>
                      <input 
                        type="range" 
                        min="1" max="30" step="1" 
                        value={loanTenureYears} 
                        onChange={(e) => setLoanTenureYears(Number(e.target.value))}
                        className="custom-range"
                        style={{ width: '100%' }}
                      />
                    </div>

                  </div>

                  {/* Right: Output */}
                  <div style={{ flex: isMobile ? 'none' : '0 0 350px', background: 'rgba(0,0,0,0.3)', borderRadius: '24px', padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.03)' }}>
                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.5, display: 'block', marginBottom: '12px' }}>Estimated Monthly EMI</span>
                      <div style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 800, color: 'var(--accent)', lineHeight: 1 }}>
                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(monthlyEMI)}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <span style={{ opacity: 0.5, fontSize: '0.875rem' }}>Principal Amount</span>
                        <span style={{ fontWeight: 600 }}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(principalAmount)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <span style={{ opacity: 0.5, fontSize: '0.875rem' }}>Total Interest</span>
                        <span style={{ fontWeight: 600 }}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format((monthlyEMI * loanTenureYears * 12) - principalAmount)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ opacity: 0.5, fontSize: '0.875rem' }}>Total Payment</span>
                        <span style={{ fontWeight: 600 }}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(monthlyEMI * loanTenureYears * 12)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Search Modal */}
      <AnimatePresence>
        {showSearchModal && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(5,5,5,0.95)', backdropFilter: 'blur(20px)', display: 'flex', flexDirection: 'column', paddingTop: isMobile ? '80px' : '100px' }}
          >
            <div className="container" style={{ maxWidth: '800px', width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1.5rem', margin: 0 }}>Select Property for Slot {activeSlot}</h3>
                <button onClick={() => setShowSearchModal(false)} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <div style={{ position: 'relative', marginBottom: '24px' }}>
                <Search size={20} style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} />
                <input 
                  type="text" 
                  placeholder="Search by title or location..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '100%', padding: '20px 20px 20px 56px', borderRadius: '20px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '1rem' }}
                  autoFocus
                />
              </div>

              <div style={{ flex: 1, overflowY: 'auto', paddingBottom: '40px' }} className="hide-scrollbar">
                {filteredSearch.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: '16px' }}>
                    {filteredSearch.map(p => (
                      <div 
                        key={p.id} 
                        onClick={() => selectProperty(p)}
                        style={{ display: 'flex', gap: '16px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer', transition: 'background 0.3s' }}
                        className="hover-bg-light"
                      >
                        <img src={p.image || (p.photos && p.photos[0]) || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=2000'} alt={p.title} style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover' }} />
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <h4 style={{ margin: '0 0 4px', fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>{p.title}</h4>
                          <div style={{ fontSize: '0.875rem', color: 'var(--accent)', fontWeight: 700 }}>{formatPrice(p.price, p.discount)}</div>
                          <div style={{ fontSize: '0.75rem', opacity: 0.5, marginTop: '4px' }}>{p.location}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px', opacity: 0.4 }}>
                    No properties found matching "{searchTerm}"
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};

export default CompareProperties;
