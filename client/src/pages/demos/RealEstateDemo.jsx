import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Heart, Share2, Crown, ShieldCheck, Plane, Headphones, Globe, 
  MapPin, Square, Bed, Bath, Car, Calendar, 
  Phone, MessageCircle, ArrowLeft, Star, 
  Sparkles, Award, Diamond, Zap, X, ChevronLeft, ChevronRight,
  TrendingUp, Activity, Lock, ArrowUpRight, ExternalLink, BarChart3, Navigation, Coffee, Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const RealEstateDemo = () => {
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
    title: "Ambanis Legacy",
    location: "Malabar Hill, Mumbai",
    address: "Altamount Road, Cumballa Hill, Mumbai, Maharashtra 400026",
    price: 3500000000,
    sqft: 45000,
    beds: 14,
    baths: 20,
    parking: 20,
    year: 2026,
    description: "The pinnacle of South Mumbai real estate. The Ambanis Legacy is a monumental vertical palace offering unrivaled views of the Arabian Sea. It features a triple-height grand lobby, 3 private helipads, a 50-seater cinema, and suspended gardens. Engineered for billionaires. This is the Real Estate Elite Tier, granting unlimited access, bespoke legal advisory, and private aviation reconnaissance.",
    images: [
      "https://images.unsplash.com/photo-1628744448840-55bdb2497bd4?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1628173432747-d5dc68f121e0?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&q=80&w=1600",
      "https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&q=80&w=1600"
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

  const fullWidthStyle = { width: '100%', padding: isMobile ? '0 24px' : '0 100px' };

  return (
    <motion.div 
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="theme-obsidian"
      style={{ background: '#020202', color: '#fff', minHeight: '130vh', paddingBottom: '240px', position: 'relative', width: '100%', overflowX: 'hidden' }}
    >
      <div className="noise-subtle" />

      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            style={{ 
              position: 'fixed', inset: 0, 
              background: 'radial-gradient(circle at center, rgba(15, 15, 20, 0.95) 0%, rgba(0, 0, 0, 0.99) 100%)', 
              zIndex: 2000, 
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
              cursor: 'zoom-out', backdropFilter: 'blur(64px)'
            }}
          >
            <motion.button 
              whileHover={{ scale: 1.1 }}
              style={{ position: 'absolute', top: '40px', right: '40px', background: 'rgba(255,255,255,0.05)', border: 'none', color: '#e2e8f0', cursor: 'pointer', padding: '16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}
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
                <span style={{ color: '#e2e8f0', textTransform: 'uppercase', letterSpacing: '0.8em', fontSize: '0.75rem' }}>Real Estate Elite Documentation</span>
                <h5 style={{ margin: '16px 0 0', fontSize: '1.75rem', fontWeight: 100, letterSpacing: '-0.02em', color: '#fff' }}>Capture {lightboxIndex + 1} / {property.images.length}</h5>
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
            className="glass"
            style={{ padding: '12px 20px', borderRadius: '50px', display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontSize: '0.65rem', fontWeight: 800, border: '1px solid rgba(255,255,255,0.1)', textTransform: 'uppercase', letterSpacing: '0.1em', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)' }}
          >
            <ArrowLeft size={16} /> Exit Real Estate Elite
          </button>
          
          <div style={{ display: 'flex', gap: isMobile ? '8px' : '16px' }}>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="glass" style={{ padding: '12px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setIsLiked(!isLiked)}>
               <Heart size={20} fill={isLiked ? "#e2e8f0" : "none"} color={isLiked ? "#e2e8f0" : "#fff"} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="glass" style={{ padding: '12px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <Share2 size={20} />
            </motion.button>
          </div>
        </div>
      </nav>
      <section style={{ height: '100vh', position: 'relative', overflow: 'hidden' }}>
        <motion.div style={{ position: 'absolute', inset: 0, scale: heroScale, y: heroY, opacity: heroOpacity }}>
           <img 
              src={property.images[0]} 
              onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1628744448840-55bdb2497bd4?auto=format&fit=crop&q=80&w=1600"; }}
              style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.9)', cursor: 'zoom-in' }} 
              onClick={() => setLightboxIndex(0)} 
           />
           <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.5) 100%)' }} />
        </motion.div>
        
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #020202 0%, transparent 40%)' }} />

        <div style={{ ...fullWidthStyle, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
           <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 1 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '16px', padding: '12px 20px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '50px', marginBottom: '40px', backdropFilter: 'blur(20px)' }}>
                 <Sparkles size={20} color="#e2e8f0" strokeWidth={1} />
                 <span style={{ fontSize: '0.625rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6em', color: '#e2e8f0' }}>Elite Real Estate Crown</span>
              </div>
              <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', lineHeight: 0.9, marginBottom: '32px', letterSpacing: '-0.05em' }}>
                AMBANIS <br/> <span style={{ color: '#e2e8f0' }}>LEGACY.</span>
              </h1>
              <div style={{ display: 'flex', gap: isMobile ? '20px' : '60px', alignItems: isMobile ? 'flex-start' : 'center', flexWrap: 'wrap', flexDirection: isMobile ? 'column' : 'row' }}>
                 <div style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: 200, letterSpacing: '-0.02em', color: '#e2e8f0' }}>{formattedPrice}</div>
                 {!isMobile && <div style={{ height: '32px', width: '1px', background: 'rgba(255,255,255,0.1)' }} />}
                 <div style={{ display: 'flex', alignItems: 'center', gap: '12px', opacity: 0.8 }}>
                    <MapPin size={24} strokeWidth={1} color="#e2e8f0" />
                    <span style={{ fontSize: '1.5rem', fontWeight: 200, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{property.location}</span>
                 </div>
              </div>
           </motion.div>
        </div>
      </section>

      <div style={{ ...fullWidthStyle, marginTop: isMobile ? '60px' : '120px' }}>
         <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '60px' : '80px', marginBottom: '80px' }}>
            <div style={{ flex: isMobile ? 'none' : 2, width: '100%' }}>
               <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
                  <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: '#e2e8f0', opacity: 0.6, letterSpacing: '0.8em', marginBottom: '48px', fontWeight: 800 }}>Master Brief.</h2>
                  <p style={{ fontSize: 'clamp(1.25rem, 3.5vw, 2.5rem)', lineHeight: 1.15, fontWeight: 100, letterSpacing: '-0.02em', color: 'rgba(255,255,255,0.95)' }}>
                     {property.description}
                  </p>
               </motion.section>
            </div>

            <div style={{ flex: isMobile ? 'none' : 1, width: '100%' }}>
               <div style={{ position: 'sticky', top: '120px' }}>
                  <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 }} className="glass" style={{ padding: isMobile ? '24px' : '32px 24px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.03)', position: 'relative', overflow: 'hidden' }}>
                     <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ marginBottom: '40px' }}>
                           <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', opacity: 0.6, letterSpacing: '0.6em', marginBottom: '16px', fontWeight: 900, color: '#e2e8f0' }}>Extreme Valuation</div>
                           <motion.div style={{ fontSize: '1.75rem', fontWeight: 100, color: '#fff', letterSpacing: '-0.04em', lineHeight: 1.1, wordBreak: 'break-word' }}>{formattedPrice}</motion.div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '48px' }}>
                           <div style={{ padding: '16px', borderRadius: '24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                              <div style={{ fontSize: '0.5rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Lead Velocity</div>
                              <div style={{ fontSize: '1rem', fontWeight: 200 }}>Instantaneous</div>
                           </div>
                           <div style={{ padding: '16px', borderRadius: '24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                              <div style={{ fontSize: '0.5rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Appreciation</div>
                              <div style={{ fontSize: '1rem', fontWeight: 200 }}>+25.0%</div>
                           </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                           <motion.button whileHover={{ scale: 1.02, letterSpacing: '0.4em' }} whileTap={{ scale: 0.98 }} style={{ width: '100%', padding: '24px', background: '#e2e8f0', color: '#000', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', border: 'none', borderRadius: '50px', cursor: 'pointer' }}>Call Deal Manager</motion.button>
                           <motion.button whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.05)' }} whileTap={{ scale: 0.98 }} className="glass" style={{ width: '100%', padding: '24px', color: '#fff', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em', borderRadius: '50px', border: '1px solid rgba(255,255,255,0.1)' }}>Secure Escrow</motion.button>
                        </div>
                     </div>
                     <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '150px', height: '150px', background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)', zIndex: 0 }} />
                  </motion.div>
                  <div className="glass" style={{ padding: '32px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', gap: '20px', marginTop: '32px' }}>
                     <div style={{ position: 'relative' }}>
                        <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #222 0%, #000 100%)', border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Crown size={24} color="#e2e8f0" strokeWidth={1} /></div>
                        <motion.div animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 2 }} style={{ position: 'absolute', bottom: '2px', right: '2px', width: '10px', height: '10px', background: '#4ade80', borderRadius: '50%', border: '2px solid #000' }} />
                     </div>
                     <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>VIP Liaison Ready</div>
                        <div style={{ fontSize: '0.55rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '4px' }}>Instant Match</div>
                     </div>
                  </div>
               </div>
            </div>
         </div>

         <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} style={{ marginBottom: '80px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '80px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '60px' }}>
               <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: '#e2e8f0', opacity: 0.6, letterSpacing: '0.8em', fontWeight: 800 }}>Bespoke Market Insight.</h2>
               <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#4ade80', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}><TrendingUp size={16} /> Elite Performer</div>
            </div>
            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '40px' }}>
               <div className="glass" style={{ flex: isMobile ? 'none' : 1.5, width: '100%', padding: '24px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
                  <div style={{ fontSize: '0.75rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.3rem', marginBottom: '40px' }}>Scarcity Valuation (10yr Projection)</div>
                  <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '20px' }}>
                     {[30, 45, 60, 50, 80, 70, 95, 100].map((h, i) => (
                        <motion.div key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} transition={{ delay: i * 0.1, duration: 1 }} style={{ flex: 1, background: i === 7 ? 'linear-gradient(to top, rgba(226,232,240,0.5), #e2e8f0)' : 'rgba(255,255,255,0.05)', borderRadius: '12px', position: 'relative' }}>
                           {i === 7 && <div style={{ position: 'absolute', top: '-40px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.875rem', color: '#e2e8f0', fontWeight: 900 }}>+45%</div>}
                        </motion.div>
                     ))}
                  </div>
               </div>
               <div style={{ flex: isMobile ? 'none' : 1, width: '100%', display: 'flex', flexDirection: 'column', gap: '32px' }}>
                  <div style={{ flex: 1, padding: isMobile ? '32px' : '48px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: isMobile ? 'column-reverse' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '24px' : '0' }}>
                     <div>
                        <div style={{ fontSize: '0.625rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '8px' }}>Global Demand</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 100 }}>Extreme</div>
                     </div>
                     <BarChart3 size={48} color="#e2e8f0" opacity={0.3} strokeWidth={0.5} />
                  </div>
                  <div style={{ flex: 1, padding: isMobile ? '32px' : '48px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: isMobile ? 'column-reverse' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '24px' : '0' }}>
                     <div>
                        <div style={{ fontSize: '0.625rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '8px' }}>Sovereign Rating</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 100 }}>Elite Tier</div>
                     </div>
                     <Award size={48} color="#e2e8f0" opacity={0.3} strokeWidth={0.5} />
                  </div>
               </div>
            </div>
         </motion.section>

         <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} style={{ marginBottom: '80px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '80px' }}>
            <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: '#e2e8f0', opacity: 0.6, letterSpacing: '0.8em', marginBottom: '60px', fontWeight: 800 }}>Unrivaled Lifestyle.</h2>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)', gap: '32px' }}>
               {[
                  { icon: Plane, title: 'Private Helipads', desc: 'Permission for 3 simultaneous landings' },
                  { icon: Navigation, title: 'Sky Bridges', desc: 'Interconnected estate transport' },
                  { icon: Coffee, title: 'Grand Lobby', desc: "Triple-height 4-star equivalent entry" },
                  { icon: Briefcase, title: 'Deal Room', desc: 'EMP-shielded negotiation floors' },
                  { icon: ShieldCheck, title: 'Tactical Security', desc: 'Military-grade surveillance node' },
                  { icon: Star, title: 'Cultural Status', desc: 'Global landmark recognition' },
                  { icon: Globe, title: 'Bespoke Services', desc: '24/7 dedicated in-house staff' },
                  { icon: Diamond, title: 'Material Rarity', desc: 'Titanium and Italian Marble' }
               ].map((item, i) => (
                  <div key={i} style={{ padding: isMobile ? '24px' : '40px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.4s ease' }}>
                     <item.icon size={28} color="#e2e8f0" style={{ marginBottom: '24px' }} strokeWidth={1} />
                     <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '12px' }}>{item.title}</div>
                     <div style={{ fontSize: '0.875rem', opacity: 0.4, lineHeight: 1.6 }}>{item.desc}</div>
                  </div>
               ))}
            </div>
         </motion.section>

         <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} style={{ marginBottom: '80px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '80px' }}>
            <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: '#e2e8f0', opacity: 0.6, letterSpacing: '0.8em', marginBottom: '48px', fontWeight: 800 }}>Monumental Coordinates.</h2>
             <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '32px' : '60px', flexWrap: 'wrap' }}>
                <div style={{ width: isMobile ? '80px' : '120px', height: isMobile ? '80px' : '120px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Globe size={isMobile ? 40 : 64} color="#e2e8f0" strokeWidth={0.5} /></div>
                <div style={{ flex: 1, minWidth: isMobile ? '100%' : '300px' }}>
                   <div style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: 100, letterSpacing: '-0.03em', lineHeight: 1.1 }}>{property.address}</div>
                   <motion.a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05, letterSpacing: '0.4em' }} whileTap={{ scale: 0.95 }} style={{ marginTop: '48px', background: '#e2e8f0', display: 'inline-flex', alignItems: 'center', gap: '16px', padding: isMobile ? '16px 32px' : '24px 48px', borderRadius: '50px', color: '#000', fontSize: '0.875rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', textDecoration: 'none' }}><ExternalLink size={20} /> Initiate Reconnaissance</motion.a>
                </div>
            </div>
         </motion.section>

         <section style={{ marginBottom: '80px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '80px' }}>
            <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: '#e2e8f0', opacity: 0.6, letterSpacing: '0.8em', marginBottom: '48px', fontWeight: 800 }}>Palatial Specifications.</h2>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(6, 1fr)', gap: '32px' }}>
               {[
                 { icon: Square, label: 'Monument Size', value: `${property.sqft.toLocaleString()} sqft` },
                 { icon: Bed, label: 'Royal Quarters', value: property.beds },
                 { icon: Bath, label: 'Bath Areas', value: property.baths },
                 { icon: Car, label: 'Auto Gallery', value: property.parking },
                 { icon: Calendar, label: 'Completion', value: property.year },
                 { icon: Sparkles, label: 'Exclusivity', value: "Top 10" }
               ].map((stat, i) => (
                  <motion.div key={i} whileHover={{ y: -10, boxShadow: '0 20px 60px rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.2)' }} className="glass" style={{ padding: isMobile ? '24px' : '48px', borderRadius: isMobile ? '32px' : '48px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
                     <stat.icon size={32} color="#e2e8f0" style={{ marginBottom: isMobile ? '16px' : '32px', opacity: 0.8 }} strokeWidth={1} />
                     <div style={{ fontSize: '0.5rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.4em', marginBottom: '12px' }}>{stat.label}</div>
                     <div style={{ fontSize: '1.5rem', fontWeight: 200, letterSpacing: '0.05em' }}>{stat.value}</div>
                  </motion.div>
               ))}
            </div>
         </section>

         <section style={{ marginTop: '80px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '80px' }}>
               <div>
                  <h2 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: '#e2e8f0', opacity: 0.6, letterSpacing: '0.8em', marginBottom: '24px', fontWeight: 800 }}>Infinite Archive.</h2>
                  <div style={{ fontSize: '1.75rem', fontWeight: 100 }}>Unlimited Visual Records</div>
               </div>
               <div style={{ fontSize: '0.75rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em' }}>Real Estate Tier Only</div>
            </div>
             <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: '40px', flexWrap: 'wrap' }}>
                <motion.div whileHover={{ scale: 1.01 }} onClick={() => setLightboxIndex(1)} className="glass" style={{ width: '100%', height: isMobile ? '50vh' : '100vh', borderRadius: isMobile ? '40px' : '100px', overflow: 'hidden', position: 'relative', cursor: 'zoom-in', border: '1px solid rgba(255,255,255,0.1)' }}><img src={property.images[1]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /><div style={{ position: 'absolute', bottom: isMobile ? '20px' : '80px', left: isMobile ? '20px' : '80px', padding: isMobile ? '24px' : '48px', borderRadius: isMobile ? '24px' : '60px', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(60px)', border: '1px solid rgba(255,255,255,0.1)', right: isMobile ? '20px' : 'auto' }}><div style={{ fontSize: '0.75rem', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.4em', marginBottom: '16px' }}>Log 01</div><div style={{ fontSize: isMobile ? '1.5rem' : '2.5rem', fontWeight: 200 }}>Mega-Atrium Lounge</div></div></motion.div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', width: '100%', gap: '40px' }}>
                   <motion.div whileHover={{ scale: 1.02 }} onClick={() => setLightboxIndex(2)} className="glass" style={{ flex: isMobile ? 'none' : 2, width: '100%', height: isMobile ? '40vh' : '70vh', borderRadius: isMobile ? '40px' : '100px', overflow: 'hidden', cursor: 'zoom-in', border: '1px solid rgba(255,255,255,0.1)' }}><img src={property.images[2]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></motion.div>
                   <motion.div whileHover={{ scale: 1.02 }} onClick={() => setLightboxIndex(3)} className="glass" style={{ flex: isMobile ? 'none' : 1, width: '100%', height: isMobile ? '40vh' : '70vh', borderRadius: isMobile ? '40px' : '100px', overflow: 'hidden', cursor: 'zoom-in', border: '1px solid rgba(255,255,255,0.1)' }}><img src={property.images[3]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></motion.div>
                </div>
                <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', width: '100%', gap: '40px' }}>
                   <motion.div whileHover={{ scale: 1.02 }} onClick={() => setLightboxIndex(4)} className="glass" style={{ flex: isMobile ? 'none' : 1, width: '100%', height: isMobile ? '40vh' : '50vh', borderRadius: isMobile ? '40px' : '60px', overflow: 'hidden', cursor: 'zoom-in', border: '1px solid rgba(255,255,255,0.1)' }}><img src={property.images[4]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></motion.div>
                   <motion.div whileHover={{ scale: 1.02 }} onClick={() => setLightboxIndex(5)} className="glass" style={{ flex: isMobile ? 'none' : 1, width: '100%', height: isMobile ? '40vh' : '50vh', borderRadius: isMobile ? '40px' : '60px', overflow: 'hidden', cursor: 'zoom-in', border: '1px solid rgba(255,255,255,0.1)' }}><img src={property.images[5]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></motion.div>
                </div>
             </div>
         </section>
      </div>
    </motion.div>
  );
};

export default RealEstateDemo;
