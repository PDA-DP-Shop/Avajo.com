import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Play, Search, MapPin, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import { db } from '../firebase.config';
import { collection, query, orderBy, limit, getDocs, onSnapshot } from 'firebase/firestore';

// Custom Hook for smooth Parallax
function useParallax(value, distance) {
  return useTransform(value, [0, 1], [-distance, distance]);
}

const Home = () => {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Smooth out the scroll progress - optimized for lower CPU
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 60, damping: 25, restDelta: 0.01 });

  // Hero Animations - Optimized transitions
  const heroScale = useTransform(smoothProgress, [0, 0.2], [1.05, 1]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.15], [1, 0]);
  const heroY = useTransform(smoothProgress, [0, 0.2], ["0%", "15%"]);

  // Hero Image Slider
  const [heroBgIndex, setHeroBgIndex] = useState(0);
  const heroImages = [
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setHeroBgIndex((prev) => (prev + 1) % heroImages.length);
    }, 6000); // Slower interval for better CPU
    return () => clearInterval(interval);
  }, []);

  // DETECTION FOR MOBILE
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 2. DYNAMIC FEATURED COLLECTION - FETCH TOP 5 RECENT
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    const q = query(
      collection(db, 'listings'),
      orderBy('createdAt', 'desc'),
      limit(5)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setFeatured(results);
      setLoadingFeatured(false);
    }, (error) => {
      console.error("Home feed sync error:", error);
      setLoadingFeatured(false);
    });

    return () => unsubscribe();
  }, []);

  const paginate = (newDirection) => {
    if (featured.length === 0) return;
    setDirection(newDirection);
    setActiveIndex((prev) => (prev + newDirection + featured.length) % featured.length);
  };

  useEffect(() => {
    if (featured.length === 0) return;
    const timer = setInterval(() => {
      paginate(1);
    }, 8000);
    return () => clearInterval(timer);
  }, [featured.length]);

  // STACKING IMAGE LOGIC
  const stackRef = useRef(null);
  const { scrollYProgress: stackProgress } = useScroll({ target: stackRef, offset: ["start end", "end start"] });
  const imgScale = useTransform(stackProgress, [0, 0.5], [0.95, 1]);
  const imgRadius = useTransform(stackProgress, [0, 0.5], ["40px", "32px"]);

  return (
    <div ref={containerRef} style={{ width: '100%', overflowX: 'clip', position: 'relative' }}>
      
      {/* 1. Cinematic Hero Section */}
      <section style={{ height: '100vh', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <motion.div 
          style={{ 
            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
            scale: isMobile ? 1 : heroScale, originY: 0.5, zIndex: -1,
            willChange: 'transform'
          }}
          onMouseMove={(e) => {
            if (isMobile) return;
            const container = e.currentTarget;
            const rect = container.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const img = container.querySelector('img');
            if (img) img.style.objectPosition = `${x}% center`;
          }}
        >
          <img 
            src="/assets/hero_360.png" 
            alt="360 Spherical Interior"
            style={{ 
              position: 'absolute', 
              top: 0, 
              left: 0, 
              width: '100%', 
              height: '100%', 
              objectFit: 'cover', 
              objectPosition: '50% center',
              filter: 'brightness(0.7)', 
              transition: 'object-position 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              willChange: 'object-position' 
            }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.4) 100%)', pointerEvents: 'none' }} />
          
          {/* Institutional 360 Coordinates UI */}
          <div style={{ position: 'absolute', bottom: '100px', left: '100px', display: 'flex', flexDirection: 'column', gap: '8px', opacity: 0.4, zIndex: 10 }} className="hidden-mobile">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}>
                <motion.div 
                  animate={{ scale: [1, 2, 1], opacity: [1, 0, 1] }} 
                  transition={{ repeat: Infinity, duration: 2 }} 
                  style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'var(--accent)' }} 
                />
              </div>
              <span style={{ fontSize: '0.625rem', letterSpacing: '0.6em', textTransform: 'uppercase', fontWeight: 800 }}>360° View: Active</span>
            </div>
            <div style={{ height: '1px', width: '120px', background: 'rgba(255,255,255,0.1)' }} />
            <div style={{ fontSize: '0.5rem', opacity: 0.4 }}>360° INTERACTIVE TOUR</div>
          </div>
        </motion.div>

        {/* Floating Background Effects - Simplified for CPU */}
        <div style={{ position: 'absolute', top: '20%', left: '10%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(255,100,0,0.05) 0%, rgba(0,0,0,0) 70%)', pointerEvents: 'none' }} />

        <motion.div 
          className="container" 
          style={{ position: 'relative', zIndex: 10, y: isMobile ? 0 : heroY, opacity: heroOpacity, textAlign: 'center', width: '100%', padding: isMobile ? '0 24px' : '0 4%' }}
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 20px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '100px', backdropFilter: 'blur(10px)', marginBottom: '32px', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
              Premium Homes
            </div>
            
            <h1 style={{ marginBottom: '20px', fontSize: 'clamp(2.25rem, 10vw, 6.5rem)' }}>
              FIND YOUR <br />
              <div className="text-outline" style={{ fontStyle: 'italic', display: 'inline-block', fontWeight: 400 }}>DREAM HOME.</div>
            </h1>
            
            <p style={{ maxWidth: '600px', margin: '0 auto 40px', fontSize: 'clamp(1rem, 2vw, 1.125rem)', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>
              Browse top properties across India — find your perfect home with ease.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* 3. The Beyond Gallery (Editorial Showcase) */}
      <section style={{ position: 'relative', background: '#050505', zIndex: 10, overflow: 'hidden', paddingBottom: 'clamp(60px, 10vw, 120px)' }}>
        <div className="container" style={{ paddingTop: 'clamp(80px, 12vw, 160px)', paddingBottom: '60px' }}>
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'flex-end', gap: '32px', marginBottom: '80px' }}>
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span style={{ color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.6em', fontSize: '0.625rem', marginBottom: '24px', display: 'block', fontWeight: 800 }}>Top Properties</span>
              <h2 style={{ fontSize: 'clamp(2.125rem, 8vw, 6.5rem)', textTransform: 'uppercase', lineHeight: 0.9, letterSpacing: '-0.04em', margin: 0 }}>
                <span className="text-outline">FEATURED</span> <br/> 
                <span style={{ color: '#fff' }}>LISTINGS</span>
              </h2>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <Link to="/listings" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 0', fontSize: '1rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.2em', transition: 'color 0.4s' }} onMouseOver={(e) => e.currentTarget.style.color = 'var(--accent)'} onMouseOut={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}>
                Browse All Properties <ArrowUpRight size={20} />
              </Link>
            </motion.div>
          </div>
        </div>

        <div style={{ position: 'relative', width: '100%', minHeight: isMobile ? 'auto' : '85vh', height: isMobile ? 'auto' : 'min(90vh, 900px)', overflow: 'hidden' }}>
          {loadingFeatured ? (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <div className="discovery-loader" style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.6em', opacity: 0.2 }}>Loading Collection...</div>
            </div>
          ) : featured.length > 0 ? (
            <>
              {/* Progress Tracker Layer */}
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: 'rgba(255,255,255,0.03)', zIndex: 100 }}>
                 <motion.div 
                   key={activeIndex}
                   initial={{ width: '0%' }}
                   animate={{ width: '100%' }}
                   transition={{ duration: 8, ease: 'linear' }}
                   style={{ height: '100%', background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}
                 />
              </div>

              <AnimatePresence initial={false} custom={direction} mode="wait">
                <motion.div
                  key={activeIndex}
                  custom={direction}
                  variants={{
                    enter: (direction) => ({
                      clipPath: direction > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
                      opacity: 0,
                      scale: 1.1
                    }),
                    center: {
                      clipPath: 'inset(0 0 0 0)',
                      opacity: 1,
                      scale: 1
                    },
                    exit: (direction) => ({
                      clipPath: direction < 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
                      opacity: 0,
                      scale: 0.9
                    })
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    position: isMobile ? 'relative' : 'absolute',
                    width: '100%',
                    height: isMobile ? 'auto' : '100%',
                    display: 'flex',
                    flexDirection: isMobile ? 'column-reverse' : 'row',
                    background: '#050505'
                  }}
                >
                  {/* Digital Index Side */}
                  <div style={{ 
                    flex: '0.9', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    justifyContent: 'center', 
                    padding: isMobile ? '40px 20px 100px' : '0 8%',
                    position: 'relative',
                    background: isMobile ? '#050505' : 'linear-gradient(to right, #050505 80%, transparent)'
                  }}>
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4, duration: 0.8 }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px' }}>
                           <span style={{ fontSize: '4rem', fontWeight: 900, color: 'transparent', WebkitTextStroke: '1px rgba(255,255,255,0.05)', letterSpacing: '-0.04em' }}>
                              0{activeIndex + 1}
                           </span>
                           <div style={{ width: '40px', height: '1px', background: 'rgba(255,255,255,0.1)' }} />
                           <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>Property Info</span>
                        </div>

                        <h3 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', textTransform: 'uppercase', lineHeight: 0.95, marginBottom: '32px', letterSpacing: '-0.04em' }}>
                          {featured[activeIndex]?.title || 'Featured Property'}
                        </h3>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '20px' : '40px', marginBottom: '48px', maxWidth: '500px' }}>
                           <div>
                              <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--accent)', marginBottom: '8px' }}>Location</div>
                              <div style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.6)', fontWeight: 300 }}>{featured[activeIndex]?.location}</div>
                           </div>
                           <div>
                              <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--accent)', marginBottom: '8px' }}>Property Type</div>
                              <div style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.6)', fontWeight: 300 }}>{featured[activeIndex]?.type || 'Residential'}</div>
                           </div>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '20px' : '40px', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                             <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.2)', marginBottom: '4px' }}>Price</span>
                             <span style={{ fontSize: '2rem', fontWeight: 200, letterSpacing: '-0.02em' }}>
                                {featured[activeIndex] && typeof featured[activeIndex].price === 'number' ? 
                                  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(featured[activeIndex].price) : 
                                  featured[activeIndex]?.price || 'P.O.A.'}
                             </span>
                          </div>
                          <Link to={`/property/${featured[activeIndex]?.id}`}>
                            <motion.button 
                              whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.1)' }}
                              whileTap={{ scale: 0.95 }}
                              style={{ 
                                padding: '12px 32px', 
                                borderRadius: '100px', 
                                border: '1px solid rgba(255,255,255,0.2)',
                                background: 'rgba(255,255,255,0.05)',
                                color: '#fff',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em'
                              }}
                            >
                               View Details
                            </motion.button>
                          </Link>
                        </div>
                    </motion.div>
                  </div>

                  {/* Visual Discovery Side */}
                  <div style={{ flex: '1.2', position: 'relative', overflow: 'hidden', height: isMobile ? '350px' : 'auto' }}>
                    <motion.img 
                      initial={{ scale: 1.2, x: 20 }}
                      animate={{ scale: 1, x: 0 }}
                      transition={{ duration: 1.5, ease: 'easeOut' }}
                      src={featured[activeIndex]?.image || 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c'} 
                      alt={featured[activeIndex]?.title || 'Property'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.8)' }} 
                    />
                    <div style={{ position: 'absolute', inset: 0, background: isMobile ? 'linear-gradient(to top, #050505 0%, transparent 40%)' : 'linear-gradient(to right, #050505 0%, transparent 25%)' }} />
                    
                    {/* Architectural Overlay */}
                    <div style={{ position: 'absolute', top: '40px', right: '40px', display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end', opacity: 0.4 }}>
                       <div style={{ width: '1px', height: '60px', background: '#fff' }} />
                       <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.4em', writingMode: 'vertical-rl' }}>Gallery {activeIndex + 1}</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Precise Navigation Board */}
              <div style={{ 
                position: 'absolute', 
                bottom: isMobile ? '24px' : '80px', 
                right: isMobile ? 'auto' : '8%', 
                left: isMobile ? '50%' : 'auto',
                transform: isMobile ? 'translateX(-50%)' : 'none',
                zIndex: 100, 
                display: 'flex', 
                alignItems: 'center',
                gap: isMobile ? '16px' : '24px',
                padding: isMobile ? '8px 16px' : '12px 24px',
                background: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(20px)',
                borderRadius: '100px',
                border: '1px solid rgba(255,255,255,0.05)',
                width: isMobile ? 'max-content' : 'auto'
              }}>
                <button 
                  onClick={() => paginate(-1)}
                  style={{ color: 'rgba(255,255,255,0.4)', transition: 'color 0.3s', cursor: 'pointer' }}
                  onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
                  onMouseOut={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
                >
                  <motion.div whileTap={{ scale: 0.9 }}><ArrowUpRight size={20} style={{ transform: 'rotate(-135deg)' }} /></motion.div>
                </button>
                
                <div style={{ display: 'flex', gap: '8px' }}>
                   {featured.map((_, i) => (
                     <div 
                       key={i} 
                       style={{ 
                         width: i === activeIndex ? '24px' : '6px', 
                         height: '6px', 
                         borderRadius: '3px', 
                         background: i === activeIndex ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                         transition: 'all 0.5s ease'
                       }} 
                     />
                   ))}
                </div>

                <button 
                  onClick={() => paginate(1)}
                  style={{ color: 'rgba(255,255,255,0.4)', transition: 'color 0.3s', cursor: 'pointer' }}
                  onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
                  onMouseOut={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
                >
                   <motion.div whileTap={{ scale: 0.9 }}><ArrowUpRight size={20} /></motion.div>
                </button>
              </div>
            </>
          ) : (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '24px', opacity: 0.2 }}>
               <Home size={48} strokeWidth={1} />
               <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.6em' }}>No Properties Found</span>
            </div>
          )}
        </div>
      </section>

      {/* 4. The Scale & Reveal Section */}
      <section ref={stackRef} className="section" style={{ position: 'relative' }}>
        <div className="container">
          <motion.div 
             style={{ 
               position: 'relative', width: '100%', height: '80vh', overflow: 'hidden', 
               scale: isMobile ? 1 : imgScale, borderRadius: isMobile ? '24px' : imgRadius,
               willChange: 'transform, border-radius'
             }}
          >
            <img 
              src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
              alt="Interior Focus" 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '5%', background: 'rgba(0,0,0,0.2)' }}>
              <motion.div 
                className="glass"
                style={{ 
                  padding: isMobile ? '24px' : '40px', borderRadius: '32px', textAlign: 'center', width: '100%', maxWidth: '700px',
                  opacity: useTransform(stackProgress, [0.3, 0.5], [0, 1]),
                  y: useTransform(stackProgress, [0.3, 0.5], [40, 0])
                }}
              >
                <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', marginBottom: '16px' }}>WANT TO SELL?</h2>
                <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.7)', marginBottom: '32px' }}>
                  We help you sell your property quickly at the right price. Get started today.
                </p>
                <Link to="/contact" className="flex-btn btn-accent" style={{ padding: '14px 32px' }}>
                  Contact Us
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5. Fluid Grid Services */}
      <section className="section" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container">
          <div style={{ marginBottom: '60px', display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'flex-end', gap: '20px' }}>
            <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', textTransform: 'uppercase', margin: 0 }}>Why Choose <br/> Avajo?</h2>
             <p style={{ maxWidth: '350px', fontSize: '1.125rem', color: 'rgba(255,255,255,0.4)' }}>Available to all our registered members.</p>
           </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '24px' }}>
             {[
               { num: '01', title: 'Property Tours', desc: 'Book free guided tours for properties you like.' },
               { num: '02', title: 'Early Listings', desc: 'See new properties before they go public.' },
               { num: '03', title: 'Expert Advice', desc: 'Get help from our experienced real estate team.' }
            ].map((perk, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                className="glass"
                style={{ 
                   padding: isMobile ? '24px' : '40px', borderRadius: '32px', position: 'relative',
                   border: '1px solid rgba(255,255,255,0.03)', background: 'rgba(15,15,15,0.4)'
                }}
              >
                <div style={{ fontSize: '3rem', fontWeight: 200, color: 'rgba(255,100,0,0.2)', marginBottom: '24px' }}>
                  {perk.num}
                </div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '12px' }}>{perk.title}</h3>
                <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>{perk.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
