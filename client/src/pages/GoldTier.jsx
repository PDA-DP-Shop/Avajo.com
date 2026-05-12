import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { 
  Crown, 
  Sparkles, 
  ShieldCheck, 
  Plane, 
  Headphones, 
  Globe, 
  ArrowLeft,
  ArrowUpRight,
  Diamond,
  TrendingUp,
  MapPin,
  Lock,
  Star,
  Zap,
  ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PlatinumTier = () => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const headerOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const headerScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const benefits = [
    {
      title: "Global Hero Placement",
      description: "Your assets are elevated to the primary global register, ensuring 24/7 visibility to elite stakeholders worldwide. We utilize real-time placement algorithms to keep your listing at the pinnacle of the market.",
      icon: Globe,
      image: "https://images.unsplash.com/photo-1620626011761-9963d7521476?auto=format&fit=crop&w=1200",
      id: "01",
      tag: "Visibility"
    },
    {
      title: "Private Aviation Site Tours",
      description: "Facilitated private aerial reconnaissance for high-value assets. We coordinate dedicated private jet and helicopter tours for potential collectors, delivering a perspective beyond the ordinary.",
      icon: Plane,
      image: "/assets/private_jet_luxury_tour.png",
      id: "02",
      tag: "Experience"
    },
    {
      title: "VIP Concierge Liaison",
      description: "A dedicated institutional strategist assigned to your portfolio 24/7. From legal architectural reviews to structural integrity audits, your liaison handles every detail of the transaction pipeline.",
      icon: Headphones,
      image: "/assets/vip_concierge_liaison_office.png",
      id: "03",
      tag: "Service"
    }
  ];

  return (
    <motion.div 
      ref={containerRef}
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      style={{ background: '#050505', minHeight: '100vh', color: '#fff', overflowX: 'hidden' }}
    >
      {/* 1. PRESTIGE NAVIGATION */}
      <nav style={{ position: 'fixed', top: 'clamp(20px, 5vw, 40px)', left: 'clamp(20px, 5vw, 40px)', right: 'clamp(20px, 5vw, 40px)', zInter: 1000, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
        <button 
          onClick={() => navigate('/plans')}
          className="glass platinum-shimmer"
          style={{ padding: '12px 24px', borderRadius: '100px', border: '1px solid rgba(255,215,0,0.3)', color: '#e2e8f0', fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', pointerEvents: 'auto', backdropFilter: 'blur(20px)' }}
        >
          <ArrowLeft size={14} /> Exit Platinum Portal
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: 0.5 }} className="hidden-mobile">
           <div style={{ width: '6px', height: '6px', background: '#e2e8f0', borderRadius: '50%', boxShadow: '0 0 10px #e2e8f0' }} />
           <span style={{ fontSize: '0.625rem', letterSpacing: '0.4em' }}>SECURE ELITE BUFFER ACTIVE</span>
        </div>
      </nav>

      {/* 2. THE GOLDEN THRESHOLD (Hero) */}
      <section style={{ height: '110vh', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <motion.div 
          style={{ position: 'absolute', inset: 0, zIndex: 0, y: backgroundY }}
        >
          <img 
            src="/assets/gold_luxury_mansion_interior.png" 
            alt="Platinum Elite Interior"
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.4) contrast(1.1)' }}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, transparent 0%, rgba(5,5,5,1) 90%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #050505 0%, transparent 60%)' }} />
        </motion.div>

        <div className="container" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <motion.div
            style={{ opacity: headerOpacity, scale: headerScale }}
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', padding: '12px 24px', background: 'rgba(255,215,0,0.05)', border: '1px solid rgba(255,215,0,0.2)', borderRadius: '100px', marginBottom: '40px', backdropFilter: 'blur(20px)' }}
            >
              <Crown size={16} color="#e2e8f0" />
              <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.6em', color: '#e2e8f0', fontWeight: 800 }}>Institutional Platinum Archive</span>
            </motion.div>
            
            <h1 style={{ fontSize: 'clamp(3.5rem, 18vw, 12rem)', textTransform: 'uppercase', letterSpacing: '-0.07em', lineHeight: 0.75, margin: '0 0 32px' }}>
              BEYOND <br/>
              <span className="text-platinum">ORDINARY.</span>
            </h1>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ delay: 0.6 }}
              style={{ maxWidth: '700px', margin: '0 auto 64px', fontSize: 'clamp(1rem, 2.5vw, 1.375rem)', fontWeight: 200, lineHeight: 1.4, letterSpacing: '0.02em' }}
            >
              The definitive register for global architectural authority. <br/> ₹1,500 monthly for an elite presence that transcends the marketplace.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              style={{ display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap' }}
            >
               <button 
                 className="btn btn-accent platinum-gradient platinum-shimmer"
                 style={{ color: '#000', padding: '24px 64px', borderRadius: '100px', fontSize: '0.875rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', border: 'none', boxShadow: '0 20px 60px rgba(184, 134, 11, 0.4)' }}
               >
                 Launch Experience
               </button>
               <button 
                 className="glass"
                 style={{ padding: '24px 48px', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em' }}
               >
                 View Ledger
               </button>
            </motion.div>
          </motion.div>
        </div>

        {/* Floating Metrics HUD */}
        <div style={{ position: 'absolute', bottom: '60px', left: '60px', pointerEvents: 'none' }} className="hidden-mobile">
           <div style={{ display: 'flex', gap: '40px' }}>
              <div>
                 <div style={{ fontSize: '1.25rem', fontWeight: 200, color: '#e2e8f0' }}>0.01%</div>
                 <div style={{ fontSize: '0.4375rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>Market Rarity</div>
              </div>
              <div>
                 <div style={{ fontSize: '1.25rem', fontWeight: 200, color: '#e2e8f0' }}>24/7</div>
                 <div style={{ fontSize: '0.4375rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>Concierge Availability</div>
              </div>
           </div>
        </div>
      </section>

      {/* 3. THE MEMBERSHIP CARD (Interactive) */}
      <section style={{ padding: 'clamp(100px, 15vw, 200px) 0', position: 'relative' }}>
         <div className="container" style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '80px', alignItems: 'center' }}>
            <motion.div
               whileInView={{ opacity: 1, x: 0 }}
               initial={{ opacity: 0, x: -50 }}
               viewport={{ once: true }}
            >
               <span style={{ color: '#e2e8f0', textTransform: 'uppercase', letterSpacing: '0.6em', fontSize: '0.625rem', marginBottom: '24px', display: 'block', fontWeight: 800 }}>Institutional Status</span>
               <h2 style={{ fontSize: 'clamp(2.5rem, 8vw, 4.5rem)', textTransform: 'uppercase', lineHeight: 0.9, letterSpacing: '-0.04em', marginBottom: '40px' }}>
                  THE ELITE <br/> <span className="text-outline">RECOGNITION.</span>
               </h2>
               <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.4)', fontWeight: 300, lineHeight: 1.8, maxWidth: '500px', marginBottom: '40px' }}>
                  Platinum Status is the ultimate verification of architectural significance on the Avajo register. It unlocks a private dimension of service, exposure, and global navigation.
               </p>
               <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {[
                    { icon: ShieldCheck, text: "Verified Landmark Accreditation" },
                    { icon: Zap, text: "Priority Discovery Gateway" },
                    { icon: Sparkles, text: "AI-Powered Aesthetic Ranking" }
                  ].map((item, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.875rem', letterSpacing: '0.05em', color: 'rgba(255,255,255,0.8)' }}>
                       <item.icon size={18} color="#e2e8f0" strokeWidth={1.5} /> {item.text}
                    </li>
                  ))}
               </ul>
            </motion.div>

            <div style={{ perspective: '2000px' }}>
               <motion.div
                  whileInView={{ opacity: 1, rotateY: 0, rotateX: 0 }}
                  initial={{ opacity: 0, rotateY: 30, rotateX: 10 }}
                  whileHover={{ rotateY: -10, rotateX: 5, scale: 1.02 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                  style={{ 
                    width: '100%', 
                    aspectRatio: '1.6/1', 
                    background: 'linear-gradient(135deg, #1a1a1a 0%, #050505 100%)', 
                    borderRadius: '32px', 
                    padding: '40px', 
                    position: 'relative', 
                    overflow: 'hidden', 
                    border: '1px solid rgba(255,215,0,0.1)',
                    boxShadow: '0 40px 100px rgba(0,0,0,0.8)'
                  }}
                  className="platinum-shimmer"
               >
                  <div style={{ position: 'absolute', top: '40px', right: '40px' }}>
                     <Crown size={40} color="#e2e8f0" strokeWidth={1} />
                  </div>
                  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                     <div>
                        <div style={{ fontSize: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.4em', opacity: 0.3, marginBottom: '8px' }}>Asset Integrity Card</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 200, letterSpacing: '0.1em' }}>ARCHITECTURAL GOLD</div>
                     </div>
                     <div>
                        <div style={{ display: 'flex', gap: '20px', marginBottom: '24px' }}>
                           <div style={{ width: '50px', height: '35px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px', border: '1px solid rgba(255,215,0,0.2)' }} />
                           <div style={{ width: '40px', height: '35px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                           <div>
                              <div style={{ fontSize: '0.4375rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.3 }}>Cardholder Name</div>
                              <div style={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>ELITE STAKEHOLDER</div>
                           </div>
                           <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '0.4375rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.3 }}>Status Code</div>
                              <div style={{ fontSize: '0.875rem', color: '#e2e8f0' }}>GOLD-09281</div>
                           </div>
                        </div>
                     </div>
                  </div>
               </motion.div>
            </div>
         </div>
      </section>

      {/* 4. DOSSIER PRIVILEGES (Horizontal Layout) */}
      <section style={{ padding: '160px 0', background: 'rgba(255,255,255,0.01)', borderTop: '1px solid rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
         <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '100px' }}>
               <h2 style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)', textTransform: 'uppercase', margin: 0 }}>THE <span className="text-platinum">PRIVILEGES.</span></h2>
               <div style={{ height: '2px', width: '80px', background: '#e2e8f0', margin: '40px auto 0' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '40px' }}>
               {benefits.map((benefit, i) => (
                  <motion.div
                    key={i}
                    whileInView={{ opacity: 1, y: 0 }}
                    initial={{ opacity: 0, y: 30 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.2 }}
                    style={{ position: 'relative' }}
                  >
                     <div style={{ borderRadius: '40px', overflow: 'hidden', height: '400px', marginBottom: '32px', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <img src={benefit.image} alt={benefit.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.8s ease' }} onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'} onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'} />
                     </div>
                     <div style={{ padding: '0 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                           <benefit.icon size={20} color="#e2e8f0" strokeWidth={1} />
                           <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>{benefit.tag}</span>
                        </div>
                        <h3 style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '-0.02em', marginBottom: '16px' }}>{benefit.title}</h3>
                        <p style={{ fontSize: '0.9375rem', color: 'rgba(255,255,255,0.5)', fontWeight: 300, lineHeight: 1.6 }}>{benefit.description}</p>
                     </div>
                  </motion.div>
               ))}
            </div>
         </div>
      </section>

      {/* 5. ELITE TESTIMONIAL / QUOTE */}
      <section style={{ padding: '200px 0', textAlign: 'center', position: 'relative' }}>
         <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '20vw', fontWeight: 900, color: 'rgba(255,255,255,0.02)', zIndex: 0, whiteSpace: 'nowrap', pointerEvents: 'none' }}>PRECISION</div>
         <div className="container" style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ color: '#e2e8f0', marginBottom: '40px' }}><Star size={32} fill="#e2e8f0" /></div>
            <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontStyle: 'italic', fontWeight: 200, maxWidth: '900px', margin: '0 auto', lineHeight: 1.3, letterSpacing: '-0.02em' }}>
               "The Platinum Registry provides a level of exposure and architectural audit that is simply unavailable in the standard marketplace. It is the definitive standard for significant assets."
            </h2>
            <div style={{ marginTop: '40px', fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.4em', opacity: 0.3 }}>Institutional Real Estate Journal</div>
         </div>
      </section>

      {/* 6. CALL TO ACTION (Elevated) */}
      <section style={{ paddingBottom: '200px' }}>
         <div className="container">
            <motion.div
               style={{ 
                 background: 'linear-gradient(135deg, rgba(255,215,0,0.05) 0%, rgba(5,5,5,1) 100%)', 
                 padding: 'clamp(60px, 12vw, 160px) clamp(30px, 6vw, 80px)', 
                 borderRadius: '80px', 
                 textAlign: 'center', 
                 position: 'relative', 
                 overflow: 'hidden',
                 border: '1px solid rgba(255,215,0,0.1)' 
               }}
            >
               <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(to right, transparent, #e2e8f0, transparent)' }} />
               
               <motion.div
                 animate={{ y: [0, -10, 0] }}
                 transition={{ repeat: Infinity, duration: 4 }}
               >
                  <Crown size={60} color="#e2e8f0" style={{ marginBottom: '40px', opacity: 0.8 }} strokeWidth={1} />
               </motion.div>

               <h2 style={{ fontSize: 'clamp(2.5rem, 10vw, 8rem)', textTransform: 'uppercase', letterSpacing: '-0.06em', lineHeight: 0.8, marginBottom: '40px' }}>
                  CLAIM YOUR <br/> <span className="text-platinum">AUTHORITY.</span>
               </h2>
               
               <p style={{ maxWidth: '600px', margin: '0 auto 64px', color: 'rgba(255,255,255,0.4)', fontSize: '1.25rem', fontWeight: 200 }}>
                  Initialize your Platinum registration today and enter a dimension of real estate discoverability beyond the ordinary world.
               </p>

               <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button className="btn btn-accent platinum-gradient platinum-shimmer" style={{ padding: '24px 80px', borderRadius: '100px', fontSize: '0.875rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', border: 'none', color: '#000' }}>
                     Initialize Platinum Archive
                  </button>
                  <button className="glass" style={{ padding: '24px 48px', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em' }}>
                     Speak to Liaison
                  </button>
               </div>
               
               <div style={{ marginTop: '80px', display: 'flex', justifyContent: 'center', gap: '40px', opacity: 0.2 }}>
                  <ShieldCheck size={40} strokeWidth={1} />
                  <Globe size={40} strokeWidth={1} />
                  <Headphones size={40} strokeWidth={1} />
               </div>
            </motion.div>
         </div>
      </section>

      {/* 7. FOOTER OVERLAY (Subtle) */}
      <footer style={{ padding: '40px 0', textAlign: 'center', opacity: 0.2 }}>
         <div className="container">
            <span style={{ fontSize: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.6em' }}>AVAJO.COM &bull; GOLD REGISTRY ARCHIVE &bull; 2026</span>
         </div>
      </footer>
    </motion.div>
  );
};

export default PlatinumTier;
