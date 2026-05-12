import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Heart, Share2, Crown, ShieldCheck, Plane, Headphones, Globe, 
  MapPin, Square, Bed, Bath, Car, Calendar, 
  Phone, MessageCircle, ArrowLeft, Star, 
  Sparkles, Award, Diamond, Zap, ZapOff, X, ChevronLeft, ChevronRight,
  TrendingUp, Activity, Lock, ArrowUpRight, ExternalLink, BarChart3, Navigation, Coffee, Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PlatinumDemo = () => {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const property = {
    title: "The Meridian Estate",
    location: "Oceanfront Ravine, Alibaug",
    address: "Revdanda - Murud Rd, Korlai, Maharashtra 402202",
    price: 185000000,
    sqft: 12500,
    beds: 6,
    baths: 8,
    parking: 6,
    year: 2024,
    description: "An architectural landmark that transcends traditional luxury. The Meridian Estate is a brutalist symphony of raw concrete and tropical lushness. Featuring a 50m cantilevered infinity pool, private helipad, and a subterranean art gallery. This is more than a residence; it is a global asset of architectural significance. The Platinum Protocol grants unlimited archival slots for maximum technical depth.",
    images: [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1613977257592-4871e5f476f1?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600210491417-09a88806659f?auto=format&fit=crop&q=80&w=1600"
    ]
  };

  const heroY = useTransform(scrollYProgress, [0, 0.5], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 1.1]);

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
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="theme-obsidian"
      style={{ color: '#fff', minHeight: '130vh', paddingBottom: '240px', position: 'relative', width: '100%', overflowX: 'hidden' }}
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
              background: 'radial-gradient(circle at center, rgba(20, 20, 25, 0.9) 0%, rgba(5, 5, 5, 0.98) 100%)', 
              zIndex: 2000, 
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
              cursor: 'zoom-out', backdropFilter: 'blur(64px)'
            }}
          >
            <motion.button 
              whileHover={{ scale: 1.1 }}
              style={{ position: 'absolute', top: '40px', right: '40px', background: 'rgba(255,255,255,0.05)', border: 'none', color: 'var(--theme-platinum)', cursor: 'pointer', padding: '16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}
            >
              <X size={32} strokeWidth={1.5} />
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }}
              onClick={prevImage}
              style={{ position: 'absolute', left: '40px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', padding: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}
            >
              <ChevronLeft size={64} strokeWidth={0.5} />
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }}
              onClick={nextImage}
              style={{ position: 'absolute', right: '40px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', cursor: 'pointer', padding: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}
            >
              <ChevronRight size={64} strokeWidth={0.5} />
            </motion.button>

            <div style={{ position: 'absolute', bottom: '60px', left: '60px', textAlign: 'left', zIndex: 2001, pointerEvents: 'none' }}>
                <span style={{ color: 'var(--theme-platinum)', textTransform: 'uppercase', letterSpacing: '0.8em', fontSize: '0.75rem' }}>Platinum Asset Documentation</span>
                <h5 style={{ margin: '16px 0 0', fontSize: '1.75rem', fontWeight: 100, letterSpacing: '-0.02em' }}>Capture {lightboxIndex + 1} / {property.images.length}</h5>
            </div>

            <motion.img 
              key={lightboxIndex}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={property.images[lightboxIndex]} 
              style={{ maxWidth: '90%', maxHeight: '80%', borderRadius: '24px', objectFit: 'contain', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 100px 300px rgba(0,0,0,1)' }} 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <nav style={{ position: 'fixed', top: '0', left: '0', width: '100%', padding: '24px 0', zIndex: 1000 }}>
        <div style={{ ...fullWidthStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button 
            onClick={() => navigate('/plans')}
            className="platinum-glass"
            style={{ padding: '12px 20px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '0.65rem', fontWeight: 800, border: '1px solid rgba(255,255,255,0.1)', textTransform: 'uppercase', letterSpacing: '0.1em', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)' }}
          >
            <ArrowLeft size={16} /> Exit Platinum Portal
          </button>
          
          <div style={{ display: 'flex', gap: isMobile ? '8px' : '16px' }}>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="platinum-glass" style={{ padding: '12px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setIsLiked(!isLiked)}>
               <Heart size={20} fill={isLiked ? "var(--theme-platinum)" : "none"} color={isLiked ? "var(--theme-platinum)" : "#fff"} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="platinum-glass" style={{ padding: '12px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <Share2 size={20} />
            </motion.button>
          </div>
        </div>
      </nav>
{/* IMMERSIVE HERO */}
      <section style={{ height: '100vh', position: 'relative', overflow: 'hidden' }}>
        <motion.div style={{ position: 'absolute', inset: 0, scale: heroScale, y: heroY, opacity: heroOpacity }}>
           <img src={property.images[0]} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.8)', cursor: 'zoom-in' }} onClick={() => setLightboxIndex(0)} />
           <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.5) 100%)' }} />
        </motion.div>
        
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, var(--bg-color) 0%, transparent 40%)' }} />

        <div style={{ ...fullWidthStyle, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
           <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 1 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '16px', padding: '12px 20px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '50px', marginBottom: '40px', backdropFilter: 'blur(20px)' }}>
                 <Diamond size={20} color="var(--theme-platinum)" strokeWidth={1} />
                 <span style={{ fontSize: '0.625rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6em', color: 'var(--theme-platinum)' }}>Architectural Heritage Site</span>
              </div>
              <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', lineHeight: 0.9, marginBottom: '32px', letterSpacing: '-0.05em' }}>
                THE <br/> <span className="text-platinum">MERIDIAN.</span>
              </h1>
              <div style={{ display: 'flex', gap: isMobile ? '20px' : '60px', alignItems: isMobile ? 'flex-start' : 'center', flexWrap: 'wrap', flexDirection: isMobile ? 'column' : 'row' }}>
                 <div style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: 200, letterSpacing: '-0.02em', color: 'var(--theme-platinum)' }}>{formattedPrice}</div>
                 {!isMobile && <div style={{ height: '32px', width: '1px', background: 'rgba(255,255,255,0.1)' }} />}
                 <div style={{ display: 'flex', alignItems: 'center', gap: '12px', opacity: 0.6 }}>
                    <MapPin size={24} strokeWidth={1} color="var(--theme-platinum)" />
                    <span style={{ fontSize: '1.5rem', fontWeight: 200, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{property.location}</span>
                 </div>
              </div>
           </motion.div>
        </div>
      </section>

      {/* TOP GRID: BRIEF & PRICE */}
      <div style={{ ...fullWidthStyle, marginTop: isMobile ? '60px' : '120px' }}>
         <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '60px' : '80px', marginBottom: '80px' }}>
            <div style={{ flex: isMobile ? 'none' : 2, width: '100%' }}>
               <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
                  <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--theme-platinum)', opacity: 0.6, letterSpacing: '0.8em', marginBottom: '48px', fontWeight: 800 }}>Platinum Brief.</h2>
                  <p style={{ fontSize: 'clamp(1.25rem, 3.5vw, 2.5rem)', lineHeight: 1.15, fontWeight: 100, letterSpacing: '-0.02em', color: 'rgba(255,255,255,0.95)' }}>
                     {property.description}
                  </p>
               </motion.section>
            </div>

            <div style={{ flex: isMobile ? 'none' : 1, width: '100%' }}>
               <div style={{ position: 'sticky', top: '120px' }}>
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 }} className="platinum-glass platinum-shimmer" style={{ padding: isMobile ? '24px' : '32px 24px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.15)', position: 'relative', overflow: 'hidden' }}>
                     <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ marginBottom: '40px' }}>
                           <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', opacity: 0.4, letterSpacing: '0.6em', marginBottom: '16px', fontWeight: 900 }}>Global Valuation</div>
                           <motion.div style={{ fontSize: '1.75rem', fontWeight: 100, color: 'var(--theme-platinum)', letterSpacing: '-0.04em', lineHeight: 1.1, wordBreak: 'break-word' }}>{formattedPrice}</motion.div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '48px' }}>
                           <div style={{ padding: '16px', borderRadius: '24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                              <div style={{ fontSize: '0.5rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Velocity</div>
                              <div style={{ fontSize: '1rem', fontWeight: 200 }}>Extreme</div>
                           </div>
                           <div style={{ padding: '16px', borderRadius: '24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                              <div style={{ fontSize: '0.5rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Appreciation</div>
                              <div style={{ fontSize: '1rem', fontWeight: 200 }}>+18.2%</div>
                           </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                           <motion.button whileHover={{ scale: 1.02, letterSpacing: '0.4em' }} whileTap={{ scale: 0.98 }} className="bg-platinum-gradient" style={{ width: '100%', padding: '24px', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', border: 'none', borderRadius: '50px', cursor: 'pointer' }}>Initialize Call</motion.button>
                           <motion.button whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.05)' }} whileTap={{ scale: 0.98 }} className="platinum-glass" style={{ width: '100%', padding: '24px', color: '#fff', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', borderRadius: '50px', border: '1px solid rgba(255,255,255,0.1)' }}>Secure Message</motion.button>
                        </div>
                     </div>
                     <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)', zIndex: 0 }} />
                  </motion.div>
                  <div className="platinum-glass" style={{ padding: '32px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '20px', marginTop: '32px' }}>
                     <div style={{ position: 'relative' }}>
                        <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #111 0%, #333 100%)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Headphones size={24} color="var(--theme-platinum)" strokeWidth={1} /></div>
                        <motion.div animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 2 }} style={{ position: 'absolute', bottom: '2px', right: '2px', width: '10px', height: '10px', background: '#4ade80', borderRadius: '50%', border: '2px solid #000' }} />
                     </div>
                     <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Strategist Online</div>
                        <div style={{ fontSize: '0.55rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '4px' }}>4.2 min Response</div>
                     </div>
                  </div>
               </div>
            </div>
         </div>

         {/* ALL SECTIONS AFTER PRICE: TRUE FULL WIDTH (12 COLUMNS) */}
         
         {/* MARKET INTELLIGENCE */}
         <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} style={{ marginBottom: '80px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '80px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '60px' }}>
               <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--theme-platinum)', opacity: 0.6, letterSpacing: '0.8em', fontWeight: 800 }}>Market Intelligence.</h2>
               <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#4ade80', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}><TrendingUp size={16} /> Asset Appreciating</div>
            </div>
            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '40px' }}>
               <div className="platinum-glass" style={{ flex: isMobile ? 'none' : 1.5, width: '100%', padding: '24px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: '0.75rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.3rem', marginBottom: '40px' }}>Valuation Velocity (5yr Projection)</div>
                  <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '20px' }}>
                     {[40, 55, 45, 75, 95, 85, 100].map((h, i) => (
                        <motion.div key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} transition={{ delay: i * 0.1, duration: 1 }} style={{ flex: 1, background: i === 6 ? 'var(--theme-platinum)' : 'rgba(255,255,255,0.05)', borderRadius: '12px', position: 'relative' }}>
                           {i === 6 && <div style={{ position: 'absolute', top: '-40px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.875rem', color: 'var(--theme-platinum)', fontWeight: 900 }}>+32%</div>}
                        </motion.div>
                     ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px', fontSize: '0.625rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.2rem' }}>
                     <span>2020 ACQUISITION</span>
                     <span>2028 PROJECTION</span>
                  </div>
               </div>
               <div style={{ flex: isMobile ? 'none' : 1, width: '100%', display: 'flex', flexDirection: 'column', gap: '32px' }}>
                  <div style={{ flex: 1, padding: isMobile ? '32px' : '48px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: isMobile ? 'column-reverse' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '24px' : '0' }}>
                     <div>
                        <div style={{ fontSize: '0.625rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '8px' }}>Yield Projection</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 100 }}>7.8% Annually</div>
                     </div>
                     <BarChart3 size={48} color="var(--theme-platinum)" opacity={0.3} strokeWidth={0.5} />
                  </div>
                  <div style={{ flex: 1, padding: isMobile ? '32px' : '48px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: isMobile ? 'column-reverse' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '24px' : '0' }}>
                     <div>
                        <div style={{ fontSize: '0.625rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '8px' }}>Investment Grade</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 100 }}>AAA+ Sovereign</div>
                     </div>
                     <Award size={48} color="var(--theme-platinum)" opacity={0.3} strokeWidth={0.5} />
                  </div>
               </div>
            </div>
         </motion.section>

         {/* LIFESTYLE DOSSIER */}
         <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} style={{ marginBottom: '80px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '80px' }}>
            <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--theme-platinum)', opacity: 0.6, letterSpacing: '0.8em', marginBottom: '60px', fontWeight: 800 }}>Neighborhood Lifestyle.</h2>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)', gap: '32px' }}>
               {[
                  { icon: Plane, title: 'Private Aviation', desc: '15 mins to Kihim Heliport' },
                  { icon: Navigation, title: 'Coastline Access', desc: 'Direct ravine path to private beach' },
                  { icon: Coffee, title: 'Elite Social', desc: "Walking distance to 'The Club'" },
                  { icon: Briefcase, title: 'Global Connectivity', desc: 'Secure redundant high-speed grid' },
                  { icon: ShieldCheck, title: 'Security Grid', desc: '24/7 Rapid Response Protocol' },
                  { icon: Star, title: 'Rarity', desc: '0.001% Scarcity Index Asset' },
                  { icon: Globe, title: 'Connectivity', desc: 'Undersea Cable Junction Access' },
                  { icon: Diamond, title: 'Geological Value', desc: 'Granite Foundation Integrity' }
                ].map((item, i) => (
                   <div key={i} style={{ padding: isMobile ? '24px' : '40px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.4s ease' }}>
                      <item.icon size={28} color="var(--theme-platinum)" style={{ marginBottom: '24px' }} strokeWidth={1} />
                      <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>{item.title}</div>
                     <div style={{ fontSize: '0.875rem', opacity: 0.4, lineHeight: 1.6 }}>{item.desc}</div>
                  </div>
               ))}
            </div>
         </motion.section>

         {/* Institutional Coordinates */}
         <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} style={{ marginBottom: '80px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '80px' }}>
            <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--theme-platinum)', opacity: 0.6, letterSpacing: '0.8em', marginBottom: '48px', fontWeight: 800 }}>Geospatial Coordinates.</h2>
             <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '32px' : '60px', flexWrap: 'wrap' }}>
                <div style={{ width: isMobile ? '80px' : '120px', height: isMobile ? '80px' : '120px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Globe size={isMobile ? 40 : 64} color="var(--theme-platinum)" strokeWidth={0.5} /></div>
                <div style={{ flex: 1, minWidth: isMobile ? '100%' : '300px' }}>
                   <div style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: 100, letterSpacing: '-0.03em', lineHeight: 1.1 }}>{property.address}</div>
                   <motion.a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05, letterSpacing: '0.4em' }} whileTap={{ scale: 0.95 }} className="bg-platinum-gradient" style={{ marginTop: '48px', display: 'inline-flex', alignItems: 'center', gap: '16px', padding: isMobile ? '16px 32px' : '24px 48px', borderRadius: '50px', color: '#000', fontSize: '0.875rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', textDecoration: 'none' }}><ExternalLink size={20} /> Geospatial Recon</motion.a>
                </div>
            </div>
         </motion.section>

         {/* TECHNICAL SPECIFICATION */}
         <section style={{ marginBottom: '80px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '80px' }}>
            <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--theme-platinum)', opacity: 0.6, letterSpacing: '0.8em', marginBottom: '48px', fontWeight: 800 }}>Technical Specification.</h2>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(6, 1fr)', gap: '32px' }}>
               {[
                 { icon: Square, label: 'Asset Dimension', value: `${property.sqft.toLocaleString()} sqft` },
                 { icon: Bed, label: 'Masters', value: property.beds },
                 { icon: Bath, label: 'Spa Suites', value: property.baths },
                 { icon: Car, label: 'Hangar Capacity', value: property.parking },
                  { icon: Calendar, label: 'Curation Date', value: property.year },
                  { icon: Sparkles, label: 'Rarity Scale', value: "0.001%" }
                ].map((stat, i) => (
                  <motion.div key={i} whileHover={{ y: -10, boxShadow: '0 20px 60px rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.2)' }} className="platinum-glass platinum-shimmer" style={{ padding: isMobile ? '24px' : '48px', borderRadius: isMobile ? '32px' : '48px', border: '1px solid rgba(255,255,255,0.08)' }}>
                     <stat.icon size={32} color="var(--theme-platinum)" style={{ marginBottom: isMobile ? '16px' : '32px', opacity: 0.8 }} strokeWidth={1} />
                     <div style={{ fontSize: '0.5rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.4em', marginBottom: '12px' }}>{stat.label}</div>
                     <div style={{ fontSize: '1.5rem', fontWeight: 200, letterSpacing: '0.05em' }}>{stat.value}</div>
                  </motion.div>
               ))}
            </div>
         </section>

         {/* VISUAL ARCHIVE */}
         <section style={{ marginTop: '80px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '80px' }}>
               <div>
                  <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--theme-platinum)', opacity: 0.6, letterSpacing: '0.8em', marginBottom: '24px', fontWeight: 800 }}>Visual Archive.</h2>
                  <div style={{ fontSize: '1.75rem', fontWeight: 100 }}>High-Fidelity Chronological Record</div>
               </div>
               <div style={{ fontSize: '0.75rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em' }}>Capture: Full Technical Depth</div>
            </div>
             <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '40px', flexWrap: 'wrap' }}>
                <motion.div whileHover={{ scale: 1.01 }} onClick={() => setLightboxIndex(1)} className="platinum-border" style={{ width: '100%', height: isMobile ? '50vh' : '100vh', borderRadius: isMobile ? '40px' : '100px', overflow: 'hidden', position: 'relative', cursor: 'zoom-in' }}><img src={property.images[1]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /><div style={{ position: 'absolute', bottom: isMobile ? '20px' : '80px', left: isMobile ? '20px' : '80px', padding: isMobile ? '24px' : '48px', borderRadius: isMobile ? '24px' : '60px', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(60px)', border: '1px solid rgba(255,255,255,0.1)', right: isMobile ? '20px' : 'auto' }}><div style={{ fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.4em', marginBottom: '16px' }}>Visual Log 01</div><div style={{ fontSize: isMobile ? '1.5rem' : '2.5rem', fontWeight: 200 }}>Main Atrium & Horizon View</div></div></motion.div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', width: '100%', gap: '40px' }}>
                   <motion.div whileHover={{ scale: 1.02 }} onClick={() => setLightboxIndex(2)} className="platinum-border" style={{ flex: isMobile ? 'none' : 2, width: '100%', height: isMobile ? '40vh' : '70vh', borderRadius: isMobile ? '40px' : '100px', overflow: 'hidden', cursor: 'zoom-in' }}><img src={property.images[2]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></motion.div>
                   <motion.div whileHover={{ scale: 1.02 }} onClick={() => setLightboxIndex(3)} className="platinum-border" style={{ flex: isMobile ? 'none' : 1, width: '100%', height: isMobile ? '40vh' : '70vh', borderRadius: isMobile ? '40px' : '100px', overflow: 'hidden', cursor: 'zoom-in' }}><img src={property.images[3]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></motion.div>
                </div>
             </div>
         </section>
      </div>
    </motion.div>
  );
};

export default PlatinumDemo;
