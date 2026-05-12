import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Square, Bed, Bath, Car, Calendar, 
  Phone, MessageCircle, ArrowLeft, ShieldCheck,
  Star, Share2, Heart, ExternalLink, X, ChevronLeft, ChevronRight, Globe,
  TrendingUp, ArrowUpRight, Shield, Layout, Coffee, Utensils, Mountain
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SilverDemo = () => {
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
    title: "The Glass Pavilion",
    location: "Alibaug Coastline",
    address: "Coastal Road, Near Kihim Beach, Alibaug, Maharashtra 402201",
    price: 65000000,
    sqft: 4200,
    beds: 4,
    baths: 5,
    parking: 3,
    year: 2023,
    description: "An architectural masterpiece perched on the rugged Alibaug coast. The Glass Pavilion redefined indoor-outdoor living with floor-to-ceiling glass walls, a cantilevered infinity pool, and sustainable materials. Every room offers a direct connection to the Arabian Sea. The Azure Executive protocol allows 11 maximum high-fidelity renders.",
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600607687940-4ad236f699ca?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600566753190-17f0bb2a6c3e?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600585154542-63084c98e01d?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&q=80&w=1600"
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

  // Silver Theme Secondary Color
  const silverColor = "#cbd5e1";

  // Immersive Full Screen Style
  const fullWidthStyle = { width: '100%', padding: isMobile ? '0 24px' : '0 100px' };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="theme-azure"
      style={{ color: '#fff', minHeight: '100vh', paddingBottom: '160px', width: '100%', overflowX: 'hidden' }}
    >
      <div className="noise-subtle" />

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
              background: 'radial-gradient(circle at center, rgba(15, 23, 42, 0.9) 0%, rgba(7, 10, 15, 0.98) 100%)', 
              zIndex: 2000, 
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
              cursor: 'zoom-out', backdropFilter: 'blur(48px)'
            }}
          >
            <motion.button 
              whileHover={{ scale: 1.1 }}
              style={{ position: 'absolute', top: '40px', right: '40px', background: 'rgba(255, 255, 255, 0.05)', border: 'none', color: silverColor, cursor: 'pointer', padding: '16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}
            >
              <X size={32} strokeWidth={1.5} />
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.1, background: 'rgba(255, 255, 255, 0.1)' }}
              onClick={prevImage}
              style={{ position: 'absolute', left: '40px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', cursor: 'pointer', padding: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}
            >
              <ChevronLeft size={48} strokeWidth={1} />
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.1, background: 'rgba(255, 255, 255, 0.1)' }}
              onClick={nextImage}
              style={{ position: 'absolute', right: '40px', background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', cursor: 'pointer', padding: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}
            >
              <ChevronRight size={48} strokeWidth={1} />
            </motion.button>

            <div style={{ position: 'absolute', bottom: '40px', left: '40px', textAlign: 'left', zIndex: 2001, pointerEvents: 'none' }}>
                <span style={{ color: silverColor, textTransform: 'uppercase', letterSpacing: '0.4em', fontSize: '0.75rem' }}>Executive Archive View</span>
                <h5 style={{ margin: '8px 0 0', fontSize: '0.875rem', fontWeight: 200 }}>Log {lightboxIndex + 1} of {property.images.length}</h5>
            </div>

            <motion.img 
              key={lightboxIndex}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={property.images[lightboxIndex]} 
              style={{ maxWidth: '90%', maxHeight: '80%', borderRadius: '24px', objectFit: 'contain', border: '1px solid rgba(255, 255, 255, 0.1)', boxShadow: '0 80px 200px rgba(0,0,0,1)' }} 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <nav style={{ position: 'fixed', top: '0', left: '0', width: '100%', padding: '24px 0', zIndex: 1000 }}>
        <div style={{ ...fullWidthStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button 
            onClick={() => navigate('/plans')}
            className="azure-glass"
            style={{ padding: '12px 20px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '0.65rem', fontWeight: 800, border: '1px solid rgba(255,255,255,0.1)', textTransform: 'uppercase', letterSpacing: '0.1em', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)' }}
          >
            <ArrowLeft size={16} /> Exit Silver Portal
          </button>
          
          <div style={{ display: 'flex', gap: isMobile ? '8px' : '16px' }}>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="azure-glass" style={{ padding: '12px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setIsLiked(!isLiked)}>
               <Heart size={20} fill={isLiked ? "#cbd5e1" : "none"} color={isLiked ? "#cbd5e1" : "#fff"} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="azure-glass" style={{ padding: '12px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <Share2 size={20} />
            </motion.button>
          </div>
        </div>
      </nav>
{/* HERO SECTION */}
      <section style={{ height: '95vh', position: 'relative', overflow: 'hidden' }}>
        <motion.img 
          initial={{ scale: 1.3, filter: 'blur(20px)' }}
          animate={{ scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
          src={property.images[0]} 
          style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in' }}
          onClick={() => setLightboxIndex(0)}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #0f172a 0%, transparent 40%, rgba(0,0,0,0.6) 100%)' }} />
        
        <div style={{ ...fullWidthStyle, position: 'absolute', bottom: '120px', left: '0', right: '0' }}>
          <div style={{ maxWidth: '1000px' }}>
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.8 }} style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px', borderRadius: '50px', background: 'rgba(203, 213, 225, 0.1)', border: '1px solid #cbd5e1', color: '#cbd5e1', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2rem' }}>
                  <ShieldCheck size={18} /> silver Asset
               </div>
               <div style={{ display: 'flex', gap: '8px' }}>
                  {[1,2,3,4,5].map(i => <Star key={i} size={14} fill="#cbd5e1" color="#cbd5e1" />)}
               </div>
            </motion.div>
            <motion.h1 initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1, duration: 1, ease: [0.16, 1, 0.3, 1] }} style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', marginBottom: '32px', letterSpacing: '-0.06em' }}>The Glass <span className="text-azure">Pavilion.</span></motion.h1>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '12px' : '32px', color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', fontWeight: 200 }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><MapPin size={24} color="#cbd5e1" /> {property.location}</div>
               {!isMobile && <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.1)' }} />}
               <div style={{ letterSpacing: '0.2em' }}>ARCHIVE: SL-S-1120</div>
            </motion.div>
          </div>
        </div>
      </section>

      <div style={{ ...fullWidthStyle, marginTop: isMobile ? '60px' : '160px' }}>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '60px' : '80px', marginBottom: '80px' }}>
          <div style={{ flex: isMobile ? 'none' : 2, width: '100%' }}>
            <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}>
              <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', color: silverColor, fontWeight: 800 }}>Dossier Narrative.</h2>
              <p style={{ fontSize: '1rem', lineHeight: 1.2, fontWeight: 200, color: 'rgba(255,255,255,0.9)', letterSpacing: '-0.02em' }}>{property.description}</p>
            </motion.section>
          </div>

          <div style={{ flex: isMobile ? 'none' : 1, width: '100%' }}>
            <motion.div initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="azure-glass" style={{ padding: isMobile ? '24px' : '32px 24px', borderRadius: '20px', position: 'sticky', top: '160px', border: '1px solid rgba(203, 213, 225, 0.2)', boxShadow: '0 40px 100px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ marginBottom: '40px' }}>
                    <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', opacity: 0.4, letterSpacing: '0.4em', marginBottom: '12px', fontWeight: 900 }}>Acquisition Cost</div>
                    <motion.div style={{ fontSize: '1rem', fontWeight: 200, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1, wordBreak: 'break-word' }}>{formattedPrice}</motion.div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                   <motion.button whileHover={{ scale: 1.02, backgroundColor: '#fff', color: '#0f172a' }} whileTap={{ scale: 0.98 }} style={{ width: '100%', padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '0.75rem', fontWeight: 900, background: silverColor, color: '#0f172a', border: 'none', borderRadius: '50px', letterSpacing: '0.2em', textTransform: 'uppercase', transition: 'all 0.3s' }}><Phone size={16} /> Direct Line</motion.button>
                   <motion.button whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.08)' }} whileTap={{ scale: 0.98 }} style={{ width: '100%', padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '0.75rem', fontWeight: 700, color: '#fff', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '50px', letterSpacing: '0.1em', textTransform: 'uppercase', background: 'transparent' }}><MessageCircle size={16} /> Encrypted Chat</motion.button>
                </div>
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', margin: '40px 0' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                   <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(203, 213, 225, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(203, 213, 225, 0.2)' }}><Shield size={20} color={silverColor} strokeWidth={1.5} /></div>
                   <div>
                      <div style={{ fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Certified Seller</div>
                      <div style={{ fontSize: '0.5rem', opacity: 0.3, marginTop: '2px' }}>Silver Protocol Member</div>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* ALL SECTIONS AFTER PRICE: TRUE FULL WIDTH (12 COLUMNS) */}

        {/* ASSET PERFORMANCE */}
        <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', opacity: 0.4, fontWeight: 800 }}>Asset Performance.</h2>
          <div className="azure-glass" style={{ padding: '24px', borderRadius: '20px', display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', flexWrap: 'wrap', gap: isMobile ? '40px' : '60px', flexDirection: isMobile ? 'column' : 'row' }}>
             <div style={{ flex: 1, minWidth: '200px' }}>
                <div style={{ fontSize: '0.75rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '16px' }}>Yearly Compounded Growth</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 200, color: '#4ade80', letterSpacing: '-0.04em' }}>+12.4%</div>
             </div>
             <div style={{ flex: 2, minWidth: '300px', height: '120px', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', padding: '24px', display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
                {[20, 30, 25, 45, 60, 55, 80, 75, 95, 85, 100].map((h, i) => (
                   <div key={i} style={{ flex: 1, background: silverColor, opacity: 0.1 + (i * 0.08), height: `${h}%`, borderRadius: '6px' }} />
                ))}
             </div>
             <div style={{ flex: isMobile ? 'none' : 1, width: '100%', textAlign: isMobile ? 'left' : 'right' }}>
                <div style={{ fontSize: '0.75rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '16px' }}>Market Sector Rank</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>Top 5% Locally</div>
             </div>
          </div>
        </motion.section>

        {/* FLOOR PLAN PREVIEW */}
        <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', opacity: 0.4, fontWeight: 800 }}>Layout Blueprint.</h2>
          <div className="azure-glass" style={{ padding: '24px', borderRadius: '20px', display: 'flex', gap: isMobile ? '40px' : '80px', alignItems: isMobile ? 'flex-start' : 'center', flexWrap: 'wrap', flexDirection: isMobile ? 'column' : 'row' }}>
             <div style={{ width: isMobile ? '100%' : '300px', height: isMobile ? '200px' : '300px', borderRadius: '24px', background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Layout size={isMobile ? 60 : 100} opacity={0.1} color={silverColor} /></div>
             <div style={{ flex: 1, minWidth: isMobile ? '100%' : '300px' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 200, marginBottom: '24px', letterSpacing: '-0.02em' }}>Master Level Schematic</h4>
                <p style={{ fontSize: '0.75rem', opacity: 0.4, lineHeight: 1.6, marginBottom: '40px' }}>Detailed architectural floor plans are available for executive review. Optimized for flow and natural coastal ventilation with proprietary 'Azure Grid' circulation.</p>
                <button className="azure-glass" style={{ padding: '16px 32px', borderRadius: '50px', fontSize: '0.875rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em' }}>Request Full Blueprint</button>
             </div>
          </div>
        </motion.section>

        {/* Geographic Detail */}
        <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', opacity: 0.4, fontWeight: 800 }}>Geographic Intelligence.</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '32px' : '60px', flexWrap: 'wrap' }}>
            <div style={{ padding: isMobile ? '24px' : '40px', borderRadius: '24px', background: 'rgba(203, 213, 225, 0.05)', border: '1px solid rgba(203, 213, 225, 0.1)' }}><Globe size={isMobile ? 40 : 64} color={silverColor} strokeWidth={0.5} /></div>
            <div style={{ flex: 1, minWidth: isMobile ? '100%' : '300px' }}>
               <div style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: 200, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{property.address}</div>
               <motion.a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05, background: silverColor, color: '#0f172a' }} whileTap={{ scale: 0.95 }} style={{ marginTop: '48px', display: 'inline-flex', alignItems: 'center', gap: '16px', padding: '16px 24px', background: 'rgba(255,255,255,0.05)', border: `1px solid ${silverColor}`, borderRadius: '50px', color: silverColor, fontSize: '0.875rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', textDecoration: 'none', transition: 'all 0.3s' }}><ExternalLink size={20} /> Direct Navigation</motion.a>
            </div>
          </div>
        </motion.section>
        
        {/* AMENITIES */}
        <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', opacity: 0.4, fontWeight: 800 }}>Lifestyle Grid.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)', gap: '32px' }}>
             {[
                { icon: Coffee, label: 'Beachside Cafes', val: '10 mins' },
                { icon: Utensils, label: 'Gourmet Dining', val: '15 mins' },
                { icon: Mountain, label: 'Coastal Trails', val: 'Direct' },
                { icon: ShieldCheck, label: 'Elite Security', val: 'Managed' }
             ].map((item, i) => (
                <div key={i} style={{ padding: isMobile ? '24px' : '32px', borderRadius: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}><item.icon size={24} color={silverColor} opacity={0.6} /><span style={{ fontSize: '1rem', fontWeight: 600 }}>{item.label}</span></div>
                   <span style={{ fontSize: '0.75rem', opacity: 0.4 }}>{item.val}</span>
                </div>
             ))}
          </div>
        </motion.section>

        {/* SPEC PROTOCOL */}
        <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', marginTop: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '80px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '60px', opacity: 0.4, fontWeight: 800 }}>Spec Protocol.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(5, 1fr)', gap: '32px' }}>
            {[
              { icon: Square, label: 'Dimensions', value: `${property.sqft.toLocaleString()} sqft` },
              { icon: Bed, label: 'Suites', value: property.beds },
              { icon: Bath, label: 'En-suites', value: property.baths },
              { icon: Car, label: 'Hangar', value: property.parking },
              { icon: Calendar, label: 'Year', value: property.year }
            ].map((spec, i) => (
              <motion.div key={i} whileHover={{ scale: 1.05, background: 'rgba(255, 255, 255, 0.05)' }} className="azure-glass" style={{ padding: isMobile ? '24px' : '48px', borderRadius: '24px' }}><spec.icon size={32} color={silverColor} style={{ marginBottom: isMobile ? '16px' : '32px' }} /><div style={{ fontSize: '0.625rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.3em', marginBottom: '16px' }}>{spec.label}</div><div style={{ fontSize: '0.875rem', fontWeight: 200 }}>{spec.value}</div></motion.div>
            ))}
          </div>
        </motion.section>

        {/* GALLERY */}
        <motion.section style={{ marginTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '60px', opacity: 0.4, fontWeight: 800 }}>Visual Log (11/11).</h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '40px' }}>
            {property.images.map((img, i) => (
              <motion.div key={i} whileHover={{ scale: 1.02 }} onClick={() => setLightboxIndex(i)} style={{ borderRadius: '20px', overflow: 'hidden', aspectRatio: '16/10', border: '1px solid rgba(255, 255, 255, 0.05)', cursor: 'zoom-in', position: 'relative' }}><img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /><div style={{ position: 'absolute', top: '32px', right: '32px', background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(10px)', padding: '10px 20px', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 900, color: 'rgba(255,255,255,0.7)' }}>LOG {i+1}</div></motion.div>
            ))}
          </div>
        </motion.section>
      </div>

      {/* FOOTER CTA */}
      <section style={{ padding: '160px 0 80px', textAlign: 'center' }}>
         <div style={{ ...fullWidthStyle }}>
            <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '-0.04em', marginBottom: '40px' }}>Elevate to Platinum for <br/> <span className="text-platinum">Site Recon.</span></h2>
            <button onClick={() => navigate('/demo/gold')} className="azure-glass" style={{ padding: '16px 24px', borderRadius: '50px', fontSize: '0.875rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', color: silverColor }}>Launch Platinum Portal</button>
         </div>
      </section>
    </motion.div>
  );
};

export default SilverDemo;
