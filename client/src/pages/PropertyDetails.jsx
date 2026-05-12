import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../firebase.config';
import { 
  doc, getDoc, collection, addDoc, query, where, onSnapshot,
  getDocs, deleteDoc, serverTimestamp, orderBy, limit 
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { 
  MapPin, Bed, Bath, Square, Calendar, ArrowLeft, ArrowUpRight, 
  Heart, Share2, ShieldCheck, Mail, Phone, MessageCircle, 
  Lock, X, Maximize2, Car, Search, Compass, Info, ChevronLeft, ChevronRight, Users,
  Layout, Sparkles, Crown, Globe, Navigation, Shield, Plane, Headphones, Diamond,
  ExternalLink, Coffee, Utensils, Mountain, ShieldCheck as ShieldCheckIcon
} from 'lucide-react';

// Tier Components
import FreeDetail from './property-tiers/FreeDetail';
import SilverDetail from './property-tiers/SilverDetail';
import GoldDetail from './property-tiers/GoldDetail';
import RealEstateDetail from './property-tiers/RealEstateDetail';

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [savedDocId, setSavedDocId] = useState(null);
  const [showLightbox, setShowLightbox] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquiryData, setInquiryData] = useState({ name: '', email: '', phone: '', message: '' });
  const [liveViewers, setLiveViewers] = useState(1);

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    const unsubVisits = onSnapshot(query(collection(db, 'visits'), where('propertyId', '==', id)), (snap) => {
      if (mounted) setLiveViewers(snap.size || 1);
    });
    return () => { mounted = false; unsubVisits(); };
  }, [id]);

  useEffect(() => {
    if (!user || !id) {
      setIsSaved(false);
      setSavedDocId(null);
      return;
    }

    const qSaved = query(
      collection(db, 'saved'), 
      where('userId', '==', user.uid), 
      where('propertyId', '==', id)
    );

    let mounted = true;
    const unsubscribe = onSnapshot(qSaved, (snapshot) => {
      if (!mounted) return;
      if (!snapshot.empty) {
        setIsSaved(true);
        setSavedDocId(snapshot.docs[0].id);
      } else {
        setIsSaved(false);
        setSavedDocId(null);
      }
    });

    return () => { mounted = false; unsubscribe(); };
  }, [id, user]);

  useEffect(() => {
    window.scrollTo(0, 0);
    let mounted = true;
    const fetchProperty = () => {
      const docRef = doc(db, 'listings', id);
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (!mounted) return;
        let propertyData;
        if (docSnap.exists()) {
          propertyData = { id: docSnap.id, ...docSnap.data() };
          setProperty(propertyData);
          
          if (user) {
            // Re-check saved status if needed or just keep it one-time
            // Keep visit tracking one-time
            if (loading) {
              const trackVisit = async () => {
                try {
                  await addDoc(collection(db, 'visits'), {
                    userId: user.uid,
                    propertyId: id,
                    title: propertyData.title,
                    image: propertyData.image,
                    location: propertyData.location,
                    timestamp: serverTimestamp()
                  });
                } catch (err) { console.error("Visit tracking failed:", err); }
              };
              trackVisit();
            }
          }
        }
        if (mounted) setLoading(false);
      }, (err) => {
        if (mounted) { console.warn("Fetch Error:", err); setLoading(false); }
      });

      return unsubscribe;
    };
    
    const unsub = fetchProperty();
    return () => { mounted = false; unsub(); };
  }, [id, user]);

  const trackActivity = async (actionType) => {
    try {
      await addDoc(collection(db, 'activities'), {
        action: actionType, // 'phone_click' or 'whatsapp_click'
        propertyId: id,
        propertyTitle: property?.title || 'Unknown Property',
        sellerId: property?.userId,
        timestamp: serverTimestamp(),
        visitorTier: user ? 'MEMBER' : 'GUEST'
      });
    } catch (err) {
      console.error("Activity track error:", err);
    }
  };

  const toggleSave = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      if (isSaved && savedDocId) {
        await deleteDoc(doc(db, 'saved', savedDocId));
        setIsSaved(false);
        setSavedDocId(null);
      } else {
        const newDoc = await addDoc(collection(db, 'saved'), {
          userId: user.uid,
          propertyId: id,
          title: property.title,
          image: property.image,
          location: property.location,
          price: property.price,
          timestamp: serverTimestamp()
        });
        setIsSaved(true);
        setSavedDocId(newDoc.id);
      }
    } catch (err) {
      console.error("Save toggle error:", err);
    }
  };

  const openLightbox = (index) => {
    setLightboxIndex(index);
    setShowLightbox(true);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!inquiryData.name || !inquiryData.email || !inquiryData.message) {
      alert("Please fill in all required fields.");
      return;
    }
    setSubmittingInquiry(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        propertyId: property.id,
        propertyTitle: property.title,
        sellerId: property.userId,
        buyerId: user ? user.uid : null,
        name: inquiryData.name,
        email: inquiryData.email,
        phone: inquiryData.phone,
        message: inquiryData.message,
        status: 'new',
        timestamp: serverTimestamp()
      });
      setShowInquiryModal(false);
      setInquiryData({ name: '', email: '', phone: '', message: '' });
      alert("Your inquiry has been sent to the seller successfully.");
    } catch (err) {
      console.error("Inquiry submission error:", err);
      alert("Could not send inquiry. Please try again later.");
    }
    setSubmittingInquiry(false);
  };

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', gap: '32px', alignItems: 'center', justifyContent: 'center', background: '#050505' }}>
       <div className="loader-ring" style={{ width: '50px', height: '50px', border: '2px solid rgba(255,94,0,0.1)', borderTop: '2px solid var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
       <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.3em' }}>Loading Property...</span>
    </div>
  );

  if (!property) return (
    <div className="container" style={{ padding: '20vh 0', textAlign: 'center', minHeight: '100vh', background: '#050505' }}>
      <header style={{ marginBottom: '60px' }}>
         <h2 className="text-outline" style={{ fontSize: 'clamp(3.5rem, 15vw, 7.5rem)', lineHeight: 0.8, marginBottom: '40px' }}>PROPERTY NOT <br/> FOUND.</h2>
         <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '1.25rem', maxWidth: '500px', margin: '0 auto 40px' }}>This property may have been removed or is no longer available.</p>
         <Link to="/listings" className="btn btn-accent" style={{ display: 'inline-flex', padding: '16px 40px', borderRadius: '100px' }}>
           Back to Listings
         </Link>
      </header>
    </div>
  );

  const getNumeric = (val) => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const cleaned = val.replace(/[^0-9.]/g, '');
      return parseFloat(cleaned) || 0;
    }
    return 0;
  };

  const originalPriceNum = getNumeric(property.price);
  const discount = getNumeric(property.discount);
  const discountedPriceNum = discount > 0 ? originalPriceNum * (1 - (discount / 100)) : originalPriceNum;

  const formattedOriginalPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0
  }).format(originalPriceNum);

  const rawSellerTier = (property.sellerTier || 'free').toString().toLowerCase().replace(/\s+/g, '');
  const sellerTier = rawSellerTier || 'free';
  const isFreeSeller = sellerTier === 'free';
  const allPhotos = (property.photos && Array.isArray(property.photos))
    ? property.photos.filter(p => p && typeof p === 'string')
    : [];

  // Refined photo validation and robust fallback
  const validPhotos = allPhotos.filter(p => p && typeof p === 'string' && !p.startsWith('blob:') && (p.startsWith('http') || p.startsWith('https')));
  const fallbackImage = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=2000";
  const displayPhotos = validPhotos.length > 0 ? validPhotos : (allPhotos.length > 0 ? allPhotos : [fallbackImage]); 

  // Normalize property so all tier components can safely use property.images and numeric stats
  const normalizedProperty = {
    ...property,
    title: property.title || 'Untitled Asset',
    location: property.location || 'Location Pending',
    price: discount > 0 ? discountedPriceNum : originalPriceNum,
    sqft: getNumeric(property.sqft || property.stats?.sqft),
    beds: getNumeric(property.beds || property.stats?.beds),
    baths: getNumeric(property.baths || property.stats?.baths),
    parking: getNumeric(property.parking || property.stats?.parking),
    year: getNumeric(property.year || property.stats?.year),
    images: displayPhotos,
    lifestyle: Array.isArray(property.lifestyle) ? property.lifestyle : [],
    nearby: property.nearby || {},
    sellerTier,
  };
  
  const commonProps = {
    property: normalizedProperty,
    isSaved,
    toggleSave,
    trackActivity,
    setShowShareModal,
    setShowInquiryModal,
    liveViewers
  };


  const renderTier = () => {
    try {
      if (!property) return <NotFound />;

      const normalizedProperty = {
        ...property,
        title: (property.title || 'Untitled Asset').toString(),
        location: (property.location || 'Location Pending').toString(),
        price: discount > 0 ? (discountedPriceNum || 0) : (originalPriceNum || 0),
        sqft: getNumeric(property.sqft || property.stats?.sqft),
        beds: getNumeric(property.beds || property.stats?.beds),
        baths: getNumeric(property.baths || property.stats?.baths),
        parking: getNumeric(property.parking || property.stats?.parking),
        year: getNumeric(property.year || property.stats?.year),
        images: Array.isArray(displayPhotos) && displayPhotos.length > 0 ? displayPhotos : [fallbackImage],
        lifestyle: Array.isArray(property.lifestyle) ? property.lifestyle : [],
        nearby: property.nearby || {},
        sellerTier: (property.sellerTier || 'free').toString().toLowerCase().replace(/\s+/g, ''),
        themeColor: typeof property.themeColor === 'string'
          ? property.themeColor
          : (rawSellerTier === 'silver'
              ? '#cbd5e1'
              : rawSellerTier === 'gold'
                ? '#ff6400'
                : '#ffffff')
      };

      const tierProps = {
        ...commonProps,
        property: normalizedProperty,
      };

      switch (normalizedProperty.sellerTier) {
        case 'realestate':
        case 'elite':
          return <RealEstateDetail {...tierProps} />;
        case 'gold':
        case 'platinum':
          return <GoldDetail {...tierProps} />;
        case 'silver':
        case 'azure':
          return <SilverDetail {...tierProps} />;
        default:
          return <FreeDetail {...tierProps} />;
      }
    } catch (err) {
      console.error("Critical Tier Rendering Error:", err);
      // Fail gracefully to FreeDetail if tier component crashes
      return <FreeDetail {...commonProps} property={{...property, images: displayPhotos}} />;
    }
  };

  return (
    <>
      <div className="property-details-container">
        {renderTier()}
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(20px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
            onClick={() => setShowShareModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} 
              animate={{ scale: 1, y: 0 }} 
              exit={{ scale: 0.9, y: 20 }}
              className="glass"
              style={{ padding: '40px', borderRadius: '40px', background: 'rgba(20,20,20,0.8)', border: '1px solid rgba(255,100,0,0.2)', maxWidth: '450px', width: '100%', position: 'relative' }}
              onClick={e => e.stopPropagation()}
            >
              <button onClick={() => setShowShareModal(false)} style={{ position: 'absolute', top: '24px', right: '24px', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.5 }}><X size={24} /></button>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '12px', letterSpacing: '-0.02em' }}>Share This Property.</h3>
              <p style={{ opacity: 0.4, fontSize: '0.875rem', marginBottom: '32px' }}>Share this property with your friends or family.</p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '32px' }}>
                <button style={{ padding: '16px', borderRadius: '24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => { navigator.clipboard.writeText(window.location.href); alert("Link copied!"); }}>Copy Link</button>
                <button style={{ padding: '16px', borderRadius: '24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>WhatsApp</button>
              </div>
              
              <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', marginBottom: '32px' }} />
              <div style={{ fontSize: '0.625rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.4em' }}>Property Identity: {property.id}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inquiry Modal */}
      <AnimatePresence>
        {showInquiryModal && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(20px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
            onClick={() => setShowInquiryModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} 
              animate={{ scale: 1, y: 0 }} 
              exit={{ scale: 0.9, y: 20 }}
              className="glass"
              style={{ padding: '40px', borderRadius: '40px', background: 'rgba(20,20,20,0.8)', border: '1px solid rgba(255,100,0,0.2)', maxWidth: '500px', width: '100%', position: 'relative' }}
              onClick={e => e.stopPropagation()}
            >
              <button onClick={() => setShowInquiryModal(false)} style={{ position: 'absolute', top: '24px', right: '24px', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.5 }}><X size={24} /></button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(255,100,0,0.1)', color: 'var(--accent)' }}><Mail size={24} /></div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', margin: 0, letterSpacing: '-0.02em' }}>Send an Inquiry</h3>
                  <p style={{ opacity: 0.4, fontSize: '0.75rem', margin: 0 }}>Send your message directly to the seller.</p>
                </div>
              </div>
              
              <form onSubmit={handleInquirySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <input 
                  type="text" 
                  placeholder="FULL NAME" 
                  required
                  value={inquiryData.name}
                  onChange={e => setInquiryData({...inquiryData, name: e.target.value})}
                  style={{ width: '100%', padding: '16px 24px', borderRadius: '20px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em' }} 
                />
                <input 
                  type="email" 
                  placeholder="EMAIL ADDRESS" 
                  required
                  value={inquiryData.email}
                  onChange={e => setInquiryData({...inquiryData, email: e.target.value})}
                  style={{ width: '100%', padding: '16px 24px', borderRadius: '20px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em' }} 
                />
                <textarea 
                  placeholder="MESSAGE" 
                  required
                  rows={4}
                  value={inquiryData.message}
                  onChange={e => setInquiryData({...inquiryData, message: e.target.value})}
                  style={{ width: '100%', padding: '16px 24px', borderRadius: '20px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', resize: 'none' }} 
                ></textarea>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={submittingInquiry}
                  className="btn btn-accent"
                  style={{ width: '100%', padding: '20px', borderRadius: '50px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.2em', fontSize: '0.75rem', cursor: submittingInquiry ? 'not-allowed' : 'pointer', opacity: submittingInquiry ? 0.7 : 1 }}
                >
                  {submittingInquiry ? 'Transmitting...' : 'Send Inquiry'}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PropertyDetails;
