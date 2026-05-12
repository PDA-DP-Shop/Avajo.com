import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Share2, MapPin, Square, Bed, Bath, Car, Calendar, 
  Lock, ArrowLeft, X, ChevronLeft, ChevronRight, ExternalLink, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PropertyGallery from '../../components/PropertyGallery';

const FreeDetail = ({ property, isSaved, toggleSave, setShowShareModal, liveViewers }) => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const allImages = (property.images && property.images.length > 0) ? property.images : (property.image ? [property.image] : []);

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(property.price);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address || property.location)}`;

  const nextImage = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };


  const fullWidthStyle = { width: '100%', padding: isMobile ? '0 24px' : '0 100px' };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ background: '#050505', color: '#fff', minHeight: '100vh', paddingBottom: '120px', width: '100%', overflowX: 'hidden' }}
    >
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            style={{ 
              position: 'fixed', inset: 0, 
              background: 'radial-gradient(circle at center, rgba(10, 10, 10, 0.92) 0%, rgba(0, 0, 0, 0.98) 100%)', 
              zIndex: 2000, 
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
              cursor: 'zoom-out', backdropFilter: 'blur(32px)'
            }}
          >
            <motion.button whileHover={{ scale: 1.1 }} style={{ position: 'absolute', top: '40px', right: '40px', background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', cursor: 'pointer', padding: '12px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}><X size={32} strokeWidth={1.5} /></motion.button>
            <motion.button whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }} onClick={prevImage} style={{ position: 'absolute', left: '40px', background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', cursor: 'pointer', padding: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}><ChevronLeft size={48} strokeWidth={1} /></motion.button>
            <motion.button whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }} onClick={nextImage} style={{ position: 'absolute', right: '40px', background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', cursor: 'pointer', padding: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}><ChevronRight size={48} strokeWidth={1} /></motion.button>
            <div style={{ position: 'absolute', bottom: '40px', left: '40px', textAlign: 'left', zIndex: 2001, pointerEvents: 'none' }}>
                <span style={{ color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.4em', fontSize: '0.75rem' }}>Asset Visualiser</span>
                <h5 style={{ margin: '8px 0 0', fontSize: '1rem', fontWeight: 200 }}>Render {lightboxIndex + 1} of {allImages.length}</h5>
            </div>
            <motion.img key={lightboxIndex} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} src={allImages[lightboxIndex]} style={{ maxWidth: '90%', maxHeight: '80%', borderRadius: '24px', objectFit: 'contain', boxShadow: '0 40px 100px rgba(0,0,0,0.5)' }} />
          </motion.div>
        )}
      </AnimatePresence>

      <nav style={{ position: 'fixed', top: '0', left: '0', width: '100%', zIndex: 1000, padding: isMobile ? '20px 0' : '40px 0', pointerEvents: 'none' }}>
        <div style={{ ...fullWidthStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'auto' }}>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setLightboxIndex(null); setTimeout(() => navigate('/listings'), 0); }}
            className="glass"
            style={{ padding: '12px 24px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '10px', color: '#fff', fontSize: '0.7rem', fontWeight: 900, border: '1px solid rgba(255,255,255,0.15)', textTransform: 'uppercase', letterSpacing: '0.2em', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', cursor: 'pointer', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
          >
            <ArrowLeft size={16} strokeWidth={3} /> Exit Ledger
          </motion.button>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="glass" style={{ width: '48px', height: '48px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }} onClick={toggleSave}>
               <Heart size={20} fill={isSaved ? "var(--accent)" : "none"} color={isSaved ? "var(--accent)" : "#fff"} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="glass" style={{ width: '48px', height: '48px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }} onClick={() => setShowShareModal(true)}>
               <Share2 size={20} />
            </motion.button>
          </div>
        </div>
      </nav>

      <div style={{ position: 'relative', height: '80vh', overflow: 'hidden' }}>
        <motion.img initial={{ scale: 1.2, opacity: 0 }} whileInView={{ scale: 1, opacity: 0.8 }} transition={{ duration: 1.5 }} src={allImages[0]} style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in' }} onClick={() => setLightboxIndex(0)} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #050505 0%, transparent 60%)' }} />
        <div style={{ ...fullWidthStyle, position: 'absolute', bottom: isMobile ? '40px' : '100px', left: '0', right: '0' }}>
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}><div style={{ padding: '8px 16px', borderRadius: '50px', background: 'rgba(255,100,0,0.1)', color: 'var(--accent)', border: '1px solid rgba(255,100,0,0.2)', fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Standard Index</div></div>
            <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', marginBottom: '20px', letterSpacing: '-0.04em' }}>{property.title}.</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', opacity: 0.6, fontSize: '0.875rem' }}><MapPin size={24} color="var(--accent)" /> {property.location}</div>
          </motion.div>
        </div>
      </div>

      <div style={{ ...fullWidthStyle, marginTop: isMobile ? '60px' : '120px' }}>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '60px' : '60px', marginBottom: '60px' }}>
          <div style={{ flex: isMobile ? 'none' : 2, width: '100%' }}>
            <section style={{ marginBottom: '80px' }}>
              <h3 style={{ textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.4em', marginBottom: '40px', color: 'var(--accent)' }}>Narrative.</h3>
              <p style={{ fontSize: '1.25rem', lineHeight: 1.4, fontWeight: 200, color: 'rgba(255,255,255,0.8)' }}>{property.description}</p>
            </section>
          </div>

          <div style={{ flex: isMobile ? 'none' : 1, width: '100%' }}>
            <div className="glass" style={{ padding: isMobile ? '32px' : '60px 48px', borderRadius: '20px', position: 'sticky', top: '120px', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 40px 100px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ marginBottom: '40px' }}>
                    <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', opacity: 0.4, letterSpacing: '0.4em', marginBottom: '12px', fontWeight: 900 }}>Standard Valuation</div>
                    <motion.div style={{ fontSize: '1.5rem', fontWeight: 200, color: 'var(--accent)', letterSpacing: '-0.04em', lineHeight: 1 }}>{formattedPrice}</motion.div>
                </div>
                <div style={{ padding: '40px 32px', borderRadius: '24px', background: 'rgba(255,94,0,0.03)', border: '1px solid rgba(255,94,0,0.15)', textAlign: 'center' }}>
                  <Lock size={40} color="var(--accent)" style={{ marginBottom: '24px', opacity: 0.8 }} />
                  <h4 style={{ marginBottom: '12px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Access Restricted</h4>
                  <p style={{ fontSize: '0.65rem', opacity: 0.5, marginBottom: '24px' }}>Witness count: {liveViewers}</p>
                  <motion.button onClick={() => navigate('/plans')} className="btn btn-accent" style={{ width: '100%', padding: '20px', borderRadius: '50px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '0.75rem' }}>Upgrade Gateway</motion.button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h3 style={{ textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.4em', marginBottom: '32px', opacity: 0.4 }}>Investment Insight.</h3>
          <div className="glass" style={{ borderRadius: '20px', border: '1px solid rgba(255,94,0,0.12)', overflow: 'hidden' }}>
            <div style={{ padding: isMobile ? '48px 24px' : '80px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(12px)' }}>
              <EyeOff size={isMobile ? 40 : 52} color="var(--accent)" style={{ marginBottom: '20px', opacity: 0.9 }} />
              <div style={{ fontSize: isMobile ? '0.9rem' : '1.2rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '16px' }}>Advanced Data Locked</div>
              <p style={{ fontSize: isMobile ? '0.75rem' : '0.9rem', opacity: 0.5, maxWidth: '380px', lineHeight: 1.6, marginBottom: '28px' }}>Upgrade to Silver or Gold to unlock market performance, yield projections, and appreciation velocity charts.</p>
              <button onClick={() => navigate('/plans')} style={{ padding: isMobile ? '14px 28px' : '16px 40px', borderRadius: '50px', border: '1px solid var(--accent)', color: 'var(--accent)', background: 'transparent', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: isMobile ? '0.7rem' : '0.8rem', cursor: 'pointer' }}>Upgrade Member Access</button>
            </div>
            <div style={{ opacity: 0.06, display: 'flex', gap: '16px', alignItems: 'flex-end', height: '60px', padding: '0 32px 12px' }}>
              {[30, 50, 40, 70, 60, 90, 80, 100].map((h, i) => <div key={i} style={{ flex: 1, background: 'var(--accent)', height: `${h}%`, borderRadius: '4px' }} />)}
            </div>
          </div>
        </section>

        <section style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h3 style={{ textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.4em', marginBottom: '40px', opacity: 0.4 }}>Proximity Intelligence.</h3>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(5, 1fr)', gap: '20px' }}>
             {[
                { icon: Square, title: 'Medical', value: property.nearby?.hospital, label: 'Hospital' },
                { icon: MapPin, title: 'Education', value: property.nearby?.school, label: 'School' },
                { icon: MapPin, title: 'Transit', value: property.nearby?.metro, label: 'Metro' },
                { icon: MapPin, title: 'Aviation', value: property.nearby?.airport, label: 'Airport' },
                { icon: MapPin, title: 'Railway', value: property.nearby?.railway, label: 'Station' }
             ].filter(item => item.value).map((item, i) => (
                <div key={i} className="glass" style={{ padding: '20px', borderRadius: '20px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                   <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.3, marginBottom: '8px' }}>{item.title}</div>
                   <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--accent)' }}>{item.value}</div>
                   <div style={{ fontSize: '0.5rem', opacity: 0.3, textTransform: 'uppercase', marginTop: '4px' }}>{item.label}</div>
                </div>
             ))}
             {(!property.nearby || Object.values(property.nearby).every(v => !v)) && (
               <div style={{ gridColumn: '1 / -1', textAlign: 'center', opacity: 0.1, padding: '20px' }}>
                  <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em' }}>Location data unavailable for standard tier.</div>
               </div>
             )}
          </div>
        </section>

        <section style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h3 style={{ textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.4em', marginBottom: '48px', opacity: 0.4 }}>Geographic Archive.</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '32px' : '40px', flexWrap: 'wrap' }}>
            <div style={{ padding: isMobile ? '24px' : '32px', borderRadius: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}><MapPin size={isMobile ? 40 : 48} color="var(--accent)" strokeWidth={0.5} /></div>
            <div style={{ flex: 1, minWidth: isMobile ? '100%' : '300px' }}>
               <div style={{ fontSize: 'clamp(1.5rem, 4vw, 3rem)', fontWeight: 200, lineHeight: 1.2 }}>{property.address || property.location}</div>
               <motion.a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ marginTop: '40px', display: 'inline-flex', alignItems: 'center', gap: '16px', padding: '16px 32px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '50px', color: '#fff', fontSize: '0.875rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none' }}><ExternalLink size={18} color="var(--accent)" /> View on Google Maps</motion.a>
            </div>
          </div>
        </section>

        <section style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h3 style={{ textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.4em', marginBottom: '48px', opacity: 0.4 }}>Parameters.</h3>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(5, 1fr)', gap: '32px' }}>
            {[
              { icon: Square, label: 'Space', value: `${property.sqft || 0} sqft` },
              { icon: Bed, label: 'Suites', value: property.beds || '-' },
              { icon: Bath, label: 'Baths', value: property.baths || '-' },
              { icon: Car, label: 'Parking', value: property.parking || '-' },
              { icon: Calendar, label: 'Timeline', value: property.year || '-' }
            ].map((spec, i) => (
              <motion.div key={i} whileHover={{ y: -5 }} className="glass" style={{ padding: isMobile ? '24px' : '40px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}><spec.icon size={28} color="var(--accent)" style={{ marginBottom: isMobile ? '16px' : '24px', opacity: 0.6 }} /><div style={{ fontSize: '0.625rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.3em', marginBottom: '12px' }}>{spec.label}</div><div style={{ fontSize: '1.5rem', fontWeight: 200 }}>{spec.value}</div></motion.div>
            ))}
          </div>
        </section>

        <section style={{ marginTop: '60px' }}>
          <h3 style={{ textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.4em', marginBottom: '48px', opacity: 0.4 }}>Visual Log.</h3>
          <PropertyGallery images={allImages} onSelect={setLightboxIndex} accentColor="var(--accent)" label="Visual Log" />
        </section>
      </div>
    </motion.div>
  );
};

export default FreeDetail;
