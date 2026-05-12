import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Square, Bed, Bath, Car, Calendar, 
  Phone, MessageCircle, ArrowLeft, ShieldCheck,
  Star, Share2, Heart, ExternalLink, X, ChevronLeft, ChevronRight, Globe,
  Shield, Layout, Coffee, Utensils, Mountain, Activity, Navigation, Plane,
  Briefcase, Diamond, Sparkles, Award, Zap, Lock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PropertyGallery from '../../components/PropertyGallery';

const SilverDetail = ({ property, isSaved, toggleSave, setShowShareModal, liveViewers, trackActivity }) => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(property.price);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address || property.location)}`;

  const images = Array.isArray(property.images) && property.images.length
    ? property.images
    : (property.image ? [property.image] : []);

  const nextImage = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const silverColor = property.themeColor || "#cbd5e1";
  const fullWidthStyle = { width: '100%', padding: isMobile ? '0 24px' : '0 100px' };
  const fallbackImage = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=2000";

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="theme-azure"
      style={{ background: '#0f172a', color: '#fff', minHeight: '100vh', paddingBottom: '160px', width: '100%', overflowX: 'hidden' }}
    >
      <div className="noise-subtle" />

      <AnimatePresence>
        {lightboxIndex !== null && images && images[lightboxIndex] && (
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
            <motion.button whileHover={{ scale: 1.1 }} style={{ position: 'absolute', top: '40px', right: '40px', background: 'rgba(255, 255, 255, 0.05)', border: 'none', color: silverColor, cursor: 'pointer', padding: '16px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}><X size={32} strokeWidth={1.5} /></motion.button>
            <motion.button whileHover={{ scale: 1.1, background: 'rgba(255, 255, 255, 0.1)' }} onClick={(e) => { e.stopPropagation(); prevImage(e); }} style={{ position: 'absolute', left: '40px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', cursor: 'pointer', padding: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}><ChevronLeft size={48} strokeWidth={1} /></motion.button>
            <motion.button whileHover={{ scale: 1.1, background: 'rgba(255, 255, 255, 0.1)' }} onClick={(e) => { e.stopPropagation(); nextImage(e); }} style={{ position: 'absolute', right: '40px', background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#fff', cursor: 'pointer', padding: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2001 }}><ChevronRight size={48} strokeWidth={1} /></motion.button>
            <div style={{ position: 'absolute', bottom: '40px', left: '40px', textAlign: 'left', zIndex: 2001, pointerEvents: 'none' }}>
                <span style={{ color: silverColor, textTransform: 'uppercase', letterSpacing: '0.4em', fontSize: '0.75rem' }}>Executive Archive View</span>
                <h5 style={{ margin: '8px 0 0', fontSize: '0.875rem', fontWeight: 200 }}>Log {lightboxIndex + 1} of {images.length}</h5>
            </div>
            <motion.img 
              key={lightboxIndex} 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              src={images[lightboxIndex]} 
              onError={(e) => { e.target.src = fallbackImage; }}
              style={{ maxWidth: '90%', maxHeight: '80%', borderRadius: '24px', objectFit: 'contain', border: '1px solid rgba(255, 255, 255, 0.1)', boxShadow: '0 80px 200px rgba(0,0,0,1)' }} 
            />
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
            <ArrowLeft size={16} strokeWidth={3} /> Exit Azure Executive
          </motion.button>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="glass" style={{ width: '48px', height: '48px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }} onClick={toggleSave}>
               <Heart size={20} fill={isSaved ? silverColor : "none"} color={isSaved ? silverColor : "#fff"} />
            </motion.button>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="glass" style={{ width: '48px', height: '48px', borderRadius: '50%', color: '#fff', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }} onClick={() => setShowShareModal(true)}>
               <Share2 size={20} />
            </motion.button>
          </div>
        </div>
      </nav>

      <section style={{ height: '95vh', position: 'relative', overflow: 'hidden' }}>
        <motion.img 
          initial={{ scale: 1.3, filter: 'blur(20px)' }}
          animate={{ scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
          src={images[0]} 
          onError={(e) => { e.target.src = fallbackImage; }}
          style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in' }}
          onClick={() => setLightboxIndex(0)}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #0f172a 0%, transparent 40%, rgba(0,0,0,0.6) 100%)' }} />
        
        <div style={{ ...fullWidthStyle, position: 'absolute', bottom: '120px', left: '0', right: '0' }}>
          <div style={{ maxWidth: '1000px' }}>
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.8 }} style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px', borderRadius: '50px', background: 'rgba(255, 255, 255, 0.05)', border: `1px solid ${silverColor}`, color: silverColor, fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2rem' }}>
                  <ShieldCheck size={18} /> Silver Asset
               </div>
               <div style={{ display: 'flex', gap: '8px' }}>
                  {[1,2,3,4,5].map(i => <Star key={i} size={14} fill={silverColor} color={silverColor} />)}
               </div>
            </motion.div>
            <motion.h1 initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1, duration: 1, ease: [0.16, 1, 0.3, 1] }} style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', marginBottom: '32px', letterSpacing: '-0.06em' }}>{property.title}.</motion.h1>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }} style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '12px' : '32px', color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', fontWeight: 200 }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><MapPin size={24} color={silverColor} /> {property.location}</div>
               {!isMobile && <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.1)' }} />}
               <div style={{ letterSpacing: '0.2em' }}>Live Witnesses: {liveViewers}</div>
            </motion.div>
          </div>
        </div>
      </section>

      <div style={{ ...fullWidthStyle, marginTop: isMobile ? '60px' : '160px' }}>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '60px' : '80px', marginBottom: '80px' }}>
          <div style={{ flex: isMobile ? 'none' : 2, width: '100%' }}>
            <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}>
              <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', color: silverColor, fontWeight: 800 }}>Azure Synopsis.</h2>
              <p style={{ fontSize: '1.25rem', lineHeight: 1.4, fontWeight: 200, color: 'rgba(255,255,255,0.9)', letterSpacing: '-0.02em' }}>{property.description}</p>
            </motion.section>
          </div>

          <div style={{ flex: isMobile ? 'none' : 1, width: '100%' }}>
            <motion.div initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="azure-glass" style={{ padding: isMobile ? '24px' : '32px 24px', borderRadius: '20px', position: 'sticky', top: '160px', border: '1px solid rgba(203, 213, 225, 0.2)', boxShadow: '0 40px 100px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ marginBottom: '40px' }}>
                    <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', opacity: 0.4, letterSpacing: '0.4em', marginBottom: '12px', fontWeight: 900 }}>Price</div>
                    <motion.div style={{ fontSize: '1.5rem', fontWeight: 200, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1, wordBreak: 'break-word' }}>{formattedPrice}</motion.div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                   <motion.a 
                     href={`tel:${property.phone || ''}`}
                     onClick={() => trackActivity('phone_click')}
                     whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }} 
                     whileTap={{ scale: 0.98 }} 
                     style={{ width: '100%', padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '0.75rem', fontWeight: 900, background: 'rgba(255,255,255,0.02)', color: silverColor, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '50px', letterSpacing: '0.2em', textTransform: 'uppercase', transition: 'all 0.3s', cursor: 'pointer', textDecoration: 'none' }}
                   >
                     <Phone size={16} /> Direct Line
                   </motion.a>
                   <motion.a 
                     href={`https://wa.me/${property.whatsapp?.replace(/[^0-9]/g, '') || property.phone?.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi, I saw your property "${property.title}" on Avajo. Is it still available?`)}`}
                     target="_blank"
                     rel="noopener noreferrer"
                     onClick={() => trackActivity('whatsapp_click')}
                     whileHover={{ scale: 1.02, background: 'rgba(37,211,102,0.15)' }} 
                     whileTap={{ scale: 0.98 }} 
                     style={{ width: '100%', padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '0.75rem', fontWeight: 700, color: '#25D366', border: '1px solid rgba(37,211,102,0.3)', borderRadius: '50px', letterSpacing: '0.1em', textTransform: 'uppercase', background: 'rgba(37,211,102,0.05)', cursor: 'pointer', textDecoration: 'none' }}
                   >
                     <MessageCircle size={16} /> Chat on WhatsApp
                   </motion.a>
                </div>
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', margin: '40px 0' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                   <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(203, 213, 225, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(203, 213, 225, 0.2)' }}><Shield size={20} color={silverColor} strokeWidth={1.5} /></div>
                   <div>
                      <div style={{ fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Certified Seller</div>
                      <div style={{ fontSize: '0.5rem', opacity: 0.3, marginTop: '2px' }}>Azure Protocol Asset</div>
                   </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

         <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', opacity: 0.4, fontWeight: 800 }}>Asset Performance.</h2>
          <div className="azure-glass" style={{ padding: '24px', borderRadius: '20px', display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', flexWrap: 'wrap', gap: isMobile ? '40px' : '60px', flexDirection: isMobile ? 'column' : 'row' }}>
             <div style={{ flex: 1, minWidth: '200px' }}>
                <div style={{ fontSize: '0.75rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '16px' }}>Yearly Compounded Growth</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 200, color: '#4ade80', letterSpacing: '-0.04em' }}>{property.yieldProjection || '+12.4%'}</div>
             </div>
             <div style={{ flex: 2, minWidth: '300px', height: '120px', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', padding: '24px', display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
                {(property.valuationTrend || [20, 30, 25, 45, 60, 55, 80, 75, 95, 85, 100]).map((h, i) => (
                   <div key={i} style={{ flex: 1, background: silverColor, opacity: 0.1 + (i * 0.08), height: `${h}%`, borderRadius: '6px' }} />
                ))}
             </div>
             <div style={{ flex: isMobile ? 'none' : 1, width: '100%', textAlign: isMobile ? 'left' : 'right' }}>
                <div style={{ fontSize: '0.75rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '16px' }}>Market Sector Rank</div>
                <div style={{ fontSize: '1rem', fontWeight: 600 }}>{property.investmentGrade || 'Top 5% Locally'}</div>
             </div>
          </div>
        </motion.section>

        <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', opacity: 0.4, fontWeight: 800 }}>Layout Blueprint.</h2>
          <div className="azure-glass" style={{ padding: '24px', borderRadius: '20px', display: 'flex', gap: isMobile ? '40px' : '80px', alignItems: isMobile ? 'flex-start' : 'center', flexWrap: 'wrap', flexDirection: isMobile ? 'column' : 'row' }}>
             <div style={{ width: isMobile ? '100%' : '300px', height: isMobile ? '200px' : '300px', borderRadius: '24px', background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Layout size={isMobile ? 60 : 100} opacity={0.1} color={silverColor} /></div>
             <div style={{ flex: 1, minWidth: isMobile ? '100%' : '300px' }}>
                <h4 style={{ fontSize: '1.25rem', fontWeight: 200, marginBottom: '24px', letterSpacing: '-0.02em' }}>Architectural Schematic</h4>
                <p style={{ fontSize: '0.875rem', opacity: 0.5, lineHeight: 1.6, marginBottom: '40px' }}>Detailed architectural floor plans are available for executive review. Optimized for flow and natural ventilation with proprietary circulation grids.</p>
                <button className="azure-glass" style={{ padding: '16px 32px', borderRadius: '50px', fontSize: '0.875rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em' }}>Request Full Blueprint</button>
             </div>
          </div>
        </motion.section>

        <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', opacity: 0.4, fontWeight: 800 }}>Proximity Intelligence.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(5, 1fr)', gap: '24px' }}>
             {[
                { icon: Activity, title: 'Medical', value: property.nearby?.hospital, label: 'Hospital' },
                { icon: MapPin, title: 'Education', value: property.nearby?.school, label: 'School' },
                { icon: Navigation, title: 'Transit', value: property.nearby?.metro, label: 'Metro' },
                { icon: Plane, title: 'Aviation', value: property.nearby?.airport, label: 'Airport' },
                { icon: MapPin, title: 'Railway', value: property.nearby?.railway, label: 'Station' }
             ].filter(item => item.value).map((item, i) => (
                <div key={i} className="azure-glass" style={{ padding: '24px', borderRadius: '24px', textAlign: 'center' }}>
                   <item.icon size={24} color={silverColor} style={{ marginBottom: '16px', opacity: 0.6 }} strokeWidth={1} />
                   <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4, marginBottom: '8px' }}>{item.title}</div>
                   <div style={{ fontSize: '1rem', fontWeight: 600 }}>{item.value}</div>
                   <div style={{ fontSize: '0.5rem', opacity: 0.3, textTransform: 'uppercase', marginTop: '4px' }}>{item.label}</div>
                </div>
             ))}
             {(!property.nearby || Object.values(property.nearby).every(v => !v)) && (
               <div style={{ gridColumn: '1 / -1', textAlign: 'center', opacity: 0.2, padding: '40px' }}>
                  <Navigation size={32} style={{ marginBottom: '16px' }} />
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.2em' }}>Location Intelligence Pending</div>
               </div>
             )}
          </div>
        </motion.section>

        <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', opacity: 0.4, fontWeight: 800 }}>Geographical Grid.</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '32px' : '60px', flexWrap: 'wrap' }}>
            <div style={{ padding: isMobile ? '24px' : '40px', borderRadius: '24px', background: 'rgba(203, 213, 225, 0.05)', border: '1px solid rgba(203, 213, 225, 0.1)' }}><Globe size={isMobile ? 40 : 64} color={silverColor} strokeWidth={0.5} /></div>
            <div style={{ flex: 1, minWidth: isMobile ? '100%' : '300px' }}>
               <div style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: 200, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{property.address || property.location}</div>
               <motion.a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05, background: silverColor, color: '#0f172a' }} whileTap={{ scale: 0.95 }} style={{ marginTop: '48px', display: 'inline-flex', alignItems: 'center', gap: '16px', padding: '16px 24px', background: 'rgba(255,255,255,0.05)', border: `1px solid ${silverColor}`, borderRadius: '50px', color: silverColor, fontSize: '0.875rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.3em', textDecoration: 'none', transition: 'all 0.3s' }}><ExternalLink size={20} /> Direct Navigation</motion.a>
            </div>
          </div>
        </motion.section>
        
        <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '48px', opacity: 0.4, fontWeight: 800 }}>Lifestyle Amenities.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)', gap: '32px' }}>
             {(property.lifestyle || [
                { icon: 'Coffee', title: 'Beachside Cafes', desc: '10 mins' },
                { icon: 'Utensils', title: 'Gourmet Dining', desc: '15 mins' },
                { icon: 'Mountain', title: 'Coastal Trails', desc: 'Direct' },
                { icon: 'ShieldCheck', title: 'Elite Security', desc: 'Managed' }
             ]).map((item, i) => {
                const IconComp = {
                  Coffee, Utensils, Mountain, ShieldCheck, Plane, Navigation, Briefcase, Star, Globe, Diamond
                }[item.icon] || Star;

                return (
                  <div key={i} style={{ padding: isMobile ? '24px' : '32px', borderRadius: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}><IconComp size={24} color={silverColor} opacity={0.6} /><span style={{ fontSize: '1rem', fontWeight: 600 }}>{item.title}</span></div>
                     <span style={{ fontSize: '0.75rem', opacity: 0.4 }}>{item.desc}</span>
                  </div>
                );
             })}
          </div>
        </motion.section>

        <motion.section initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} style={{ marginBottom: '60px', marginTop: '60px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '80px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '60px', opacity: 0.4, fontWeight: 800 }}>Core Metrics.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(5, 1fr)', gap: '32px' }}>
            {[
              { icon: Square, label: 'Dimensions', value: `${(property.sqft || 0).toLocaleString()} sqft` },
              { icon: Bed, label: 'Suites', value: property.beds || '-' },
              { icon: Bath, label: 'En-suites', value: property.baths || '-' },
              { icon: Car, label: 'Hangar', value: property.parking || '-' },
              { icon: Calendar, label: 'Year', value: property.year || '-' }
            ].map((spec, i) => (
              <motion.div key={i} whileHover={{ scale: 1.05, background: 'rgba(255, 255, 255, 0.05)' }} className="azure-glass" style={{ padding: isMobile ? '24px' : '48px', borderRadius: '24px' }}><spec.icon size={32} color={silverColor} style={{ marginBottom: isMobile ? '16px' : '32px' }} /><div style={{ fontSize: '0.625rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.3em', marginBottom: '16px' }}>{spec.label}</div><div style={{ fontSize: '1.25rem', fontWeight: 200 }}>{spec.value}</div></motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section style={{ marginTop: '60px' }}>
          <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.6em', marginBottom: '60px', opacity: 0.4, fontWeight: 800 }}>Visual Log.</h2>
          <PropertyGallery images={images} onSelect={setLightboxIndex} accentColor={silverColor} label="Visual Log" />
        </motion.section>
      </div>
    </motion.div>
  );
};

export default SilverDetail;
