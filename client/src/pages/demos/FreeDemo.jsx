import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Share2, MapPin, Square, Bed, Bath, Car, Calendar, 
  Lock, ArrowLeft, Zap, Info, ShieldAlert, X, ChevronLeft, ChevronRight,
  TrendingDown, Percent, Info as InfoIcon, ExternalLink, BarChart, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FreeDemo = () => {
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const property = {
    title: "The Urban Loft",
    location: "Bandra West, Mumbai",
    address: "Plot 42, Perry Cross Road, Bandra West, Mumbai, Maharashtra 400050",
    price: 35000000,
    sqft: 1800,
    beds: 3,
    baths: 3,
    parking: 1,
    year: 2022,
    description: "A contemporary urban living experience in the heart of Bandra. This loft features high ceilings, industrial aesthetics, and panoramic city views. Designed for those who value style and accessibility. Standard free tier allows 11 total high-resolution renders.",
    images: [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600607687940-4ad236f699ca?auto=format&fit=crop&q=80&w=1600"
    ]
  };

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(property.price);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address)}`;

  const nextImage = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev + 1) % property.images.length);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev - 1 + property.images.length) % property.images.length);
  };

  // Immersive Full Screen Style
  const fullWidthStyle = { width: '100%', padding: isMobile ? '0 24px' : '0 100px' };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ background: '#050505', color: '#fff', minHeight: '100vh', paddingBottom: '120px', width: '100%', overflowX: 'hidden' }}
    >
      {/* IMAGE POPUP (LIGHTBOX) */}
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
                <h5 style={{ margin: '8px 0 0', fontSize: '1rem', fontWeight: 200 }}>Render {lightboxIndex + 1} of {property.images.length}</h5>
            </div>
            <motion.img key={lightboxIndex} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} src={property.images[lightboxIndex]} style={{ maxWidth: '90%', maxHeight: '80%', borderRadius: '24px', objectFit: 'contain', boxShadow: '0 40px 100px rgba(0,0,0,0.5)' }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <nav style={{ position: 'fixed', top: '0', left: '0', width: '100%', zIndex: 1000, padding: isMobile ? '20px 0' : '40px 0', pointerEvents: 'none' }}>
        <div style={{ ...fullWidthStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'auto' }}>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(-1)}
            className="glass"
            style={{ padding: '12px 24px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '10px', color: '#fff', fontSize: '0.7rem', fontWeight: 900, border: '1px solid rgba(255,255,255,0.15)', textTransform: 'uppercase', letterSpacing: '0.2em', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', cursor: 'pointer', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
          >
            <ArrowLeft size={16} strokeWidth={3} /> Exit Free Demo
          </motion.button>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="glass" style={{ width: '48px', height: '48px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }} onClick={() => setIsLiked(!isLiked)}>
               <Heart size={20} fill={isLiked ? "#ff6400" : "none"} color={isLiked ? "#ff6400" : "#fff"} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="glass" style={{ width: '48px', height: '48px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
               <Share2 size={20} />
            </motion.button>
          </div>
        </div>
      </nav>

{/* HERO SECTION */}
      <div style={{ position: 'relative', height: '80vh', overflow: 'hidden' }}>
        <motion.img initial={{ scale: 1.2, opacity: 0 }} whileInView={{ scale: 1, opacity: 0.8 }} transition={{ duration: 1.5 }} src={property.images[0]} style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in' }} onClick={() => setLightboxIndex(0)} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #050505 0%, transparent 60%)' }} />
        <div style={{ ...fullWidthStyle, position: 'absolute', bottom: isMobile ? '40px' : '100px', left: '0', right: '0' }}>
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}><div style={{ padding: '8px 16px', borderRadius: '50px', background: 'rgba(255,100,0,0.1)', color: 'var(--accent)', border: '1px solid rgba(255,100,0,0.2)', fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Standard Index</div></div>
            <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', marginBottom: '20px', letterSpacing: '-0.04em' }}>{property.title}.</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', opacity: 0.6, fontSize: '0.875rem' }}><MapPin size={24} color="var(--accent)" /> {property.location}</div>
          </motion.div>
        </div>
      </div>

      {/* TOP GRID: BRIEF & SIDEBAR */}
      <div style={{ ...fullWidthStyle, marginTop: isMobile ? '60px' : '120px' }}>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '60px' : '60px', marginBottom: '60px' }}>
          <div style={{ flex: isMobile ? 'none' : 2, width: '100%' }}>
            <section style={{ marginBottom: '80px' }}>
              <h3 style={{ textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.4em', marginBottom: '40px', color: 'var(--accent)' }}>Narrative.</h3>
              <p style={{ fontSize: '1.25rem', lineHeight: 1.4, fontWeight: 200, color: 'rgba(255,255,255,0.8)' }}>{property.description}</p>
            </section>
          </div>

          <div style={{ flex: isMobile ? 'none' : 1, width: '100%' }}>
            <div className="glass" style={{ padding: isMobile ? '32px' : '60px 48px', borderRadius: '20px', position: 'sticky', top: '80px', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 40px 100px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ marginBottom: '40px' }}>
                    <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', opacity: 0.4, letterSpacing: '0.4em', marginBottom: '12px', fontWeight: 900 }}>Standard Valuation</div>
                    <motion.div style={{ fontSize: '1.5rem', fontWeight: 200, color: 'var(--accent)', letterSpacing: '-0.04em', lineHeight: 1 }}>{formattedPrice}</motion.div>
                </div>
                <div style={{ padding: '40px 32px', borderRadius: '24px', background: 'rgba(255,94,0,0.03)', border: '1px solid rgba(255,94,0,0.15)', textAlign: 'center' }}>
                  <Lock size={40} color="var(--accent)" style={{ marginBottom: '24px', opacity: 0.8 }} />
                  <h4 style={{ marginBottom: '12px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Access Restricted</h4>
                  <motion.button onClick={() => navigate('/plans')} className="btn btn-accent" style={{ width: '100%', padding: '20px', borderRadius: '50px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '0.75rem' }}>Upgrade Gateway</motion.button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ALL SECTIONS AFTER PRICE: FULL WIDTH */}

        {/* LOCKED ANALYTICS - IMPROVED MOBILE */}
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


        {/* Geographic Archive */}
        <section style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h3 style={{ textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.4em', marginBottom: '48px', opacity: 0.4 }}>Geographic Archive.</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '32px' : '40px', flexWrap: 'wrap' }}>
            <div style={{ padding: isMobile ? '24px' : '32px', borderRadius: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}><MapPin size={isMobile ? 40 : 48} color="var(--accent)" strokeWidth={0.5} /></div>
            <div style={{ flex: 1, minWidth: isMobile ? '100%' : '300px' }}>
               <div style={{ fontSize: 'clamp(1.5rem, 4vw, 3rem)', fontWeight: 200, lineHeight: 1.2 }}>{property.address}</div>
               <motion.a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ marginTop: '40px', display: 'inline-flex', alignItems: 'center', gap: '16px', padding: '16px 32px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '50px', color: '#fff', fontSize: '0.875rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none' }}><ExternalLink size={18} color="var(--accent)" /> View on Google Maps</motion.a>
            </div>
          </div>
        </section>

        {/* PARAMETERS */}
        <section style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h3 style={{ textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.4em', marginBottom: '48px', opacity: 0.4 }}>Parameters.</h3>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(5, 1fr)', gap: '32px' }}>
            {[
              { icon: Square, label: 'Space', value: `${property.sqft} sqft` },
              { icon: Bed, label: 'Suites', value: property.beds },
              { icon: Bath, label: 'Baths', value: property.baths },
              { icon: Car, label: 'Parking', value: property.parking },
              { icon: Calendar, label: 'Timeline', value: property.year }
            ].map((spec, i) => (
              <motion.div key={i} whileHover={{ y: -5 }} className="glass" style={{ padding: isMobile ? '24px' : '40px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.05)' }}><spec.icon size={28} color="var(--accent)" style={{ marginBottom: isMobile ? '16px' : '24px', opacity: 0.6 }} /><div style={{ fontSize: '0.625rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.3em', marginBottom: '12px' }}>{spec.label}</div><div style={{ fontSize: '1.5rem', fontWeight: 200 }}>{spec.value}</div></motion.div>
            ))}
          </div>
        </section>

        {/* GALLERY */}
        <section style={{ marginTop: '60px' }}>
          <h3 style={{ textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.4em', marginBottom: '48px', opacity: 0.4 }}>Visual Log (11 Slots).</h3>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '40px' }}>
            {property.images.slice(1).map((img, i) => (
              <motion.div key={i} onClick={() => setLightboxIndex(i + 1)} style={{ borderRadius: '24px', overflow: 'hidden', aspectRatio: '4/3', border: '1px solid rgba(255,255,255,0.05)', cursor: 'zoom-in' }}><img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></motion.div>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
};

export default FreeDemo;
