import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase.config';
import { collection, query, where, onSnapshot, orderBy, limit, doc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { 
  User, Home as HomeIcon, Heart, PlusCircle, Settings, 
  TrendingUp, Users, BarChart3, Calendar, LogOut, ChevronRight, 
  Eye, MessageSquare, Search, Bell, Star, MapPin, Clock, Zap, Phone, MessageCircle,
  Shield, Crown, ArrowUpRight, Edit3, Trash2, CheckCircle, Tag
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AIPriceEstimator from '../components/AIPriceEstimator';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <motion.div 
    whileHover={{ y: -5, background: 'rgba(255,255,255,0.05)' }}
    className="glass" 
    style={{ padding: '24px', borderRadius: '24px', background: 'rgba(20,20,20,0.4)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '20px', alignItems: 'center' }}
  >
    <div style={{ padding: '12px', borderRadius: '16px', background: `${color}15`, color: color }}>
      <Icon size={24} />
    </div>
    <div>
      <p style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.15rem' }}>{label}</p>
      <h4 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>{value}</h4>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const { user, userRole, subscription, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  const [userListings, setUserListings] = useState([]);
  const [savedAssets, setSavedAssets] = useState([]);
  const [recentVisits, setRecentVisits] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalStats, setGlobalStats] = useState({ totalVal: 0, totalSales: 0, activeCount: 0, monthlySales: Array(12).fill(0) });
  const [totalUsers, setTotalUsers] = useState(0);
  const [portfolioViews, setPortfolioViews] = useState(0);
  const [allListings, setAllListings] = useState([]); // For Owner management
  const [likeCountsMap, setLikeCountsMap] = useState({}); // propertyId -> likeCount

  useEffect(() => {
    const qGlobal = query(collection(db, 'listings'), orderBy('createdAt', 'desc'));
    const unsubGlobal = onSnapshot(qGlobal, (snapshot) => {
        const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        const getVal = (p) => typeof p === 'string' ? parseFloat(p.replace(/[^0-9.]/g, '')) || 0 : Number(p) || 0;
        const totalVal = docs.reduce((acc, curr) => acc + getVal(curr.price), 0);
        const totalSales = docs.filter(d => d.status === 'sold').length;
        const activeCount = docs.filter(d => d.status !== 'sold').length;
        
        // Calculate monthly sales for chart
        const monthly = Array(12).fill(0);
        docs.filter(d => d.status === 'sold' && d.updatedAt).forEach(d => {
          try {
            const date = d.updatedAt.toDate();
            monthly[date.getMonth()] += 1;
          } catch(e) {}
        });
        
        setGlobalStats({ totalVal, totalSales, activeCount, monthlySales: monthly });
        setAllListings(docs);
    });

    const qUsers = query(collection(db, 'users'));
    const unsubUsers = onSnapshot(qUsers, (snapshot) => {
      setTotalUsers(snapshot.size || 0);
    });

    return () => {
      unsubGlobal();
      unsubUsers();
    };
  }, []);

  const handleDelete = async (id, photoPublicIds = []) => {
    if (window.confirm("Are you sure you want to remove this property?")) {
      try {
        // First, request Cloudinary to delete all related images (if any)
        if (Array.isArray(photoPublicIds) && photoPublicIds.length) {
          try {
            await fetch('/api/delete-images', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ publicIds: photoPublicIds }),
            });
          } catch (e) {
            console.error('Failed to delete Cloudinary images for listing', e);
          }
        }

        await deleteDoc(doc(db, 'listings', id));
      } catch (err) {
        alert("Deletion failed: " + err.message);
      }
    }
  };

  const handleMarkSold = async (id, currentStatus) => {
    const newStatus = currentStatus === 'sold' ? 'available' : 'sold';
    try {
      await updateDoc(doc(db, 'listings', id), { 
        status: newStatus,
        updatedAt: serverTimestamp() 
      });
    } catch (err) {
      alert("Status update failed: " + err.message);
    }
  };

  const handleDismissInquiry = async (id) => {
    if (window.confirm("Are you sure you want to remove this inquiry?")) {
      try {
        await deleteDoc(doc(db, 'inquiries', id));
      } catch (err) {
        alert("Failed to dismiss inquiry: " + err.message);
      }
    }
  };

  const isFree = subscription === 'free' || !subscription;
  const isSilver = ['silver', 'gold', 'realestate', 'elite'].includes(subscription);
  const isPlatinum = ['gold', 'realestate', 'elite'].includes(subscription);

  useEffect(() => {
    if (!user) return;

    // 1. My Listings (For Sellers/Owners)
    const qListings = query(
      collection(db, 'listings'), 
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubListings = onSnapshot(qListings, (snapshot) => {
      setUserListings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // 2. Saved Assets (Favorites)
    const qSaved = query(
      collection(db, 'saved'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
    const unsubSaved = onSnapshot(qSaved, (snapshot) => {
      setSavedAssets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // 3. Recent Visits
    const qVisits = query(
      collection(db, 'visits'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(8)
    );
    const unsubVisits = onSnapshot(qVisits, (snapshot) => {
      // De-duplicate same property visits in UI if needed, or just show last 8
      const visits = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const uniqueVisits = Array.from(new Set(visits.map(v => v.propertyId)))
        .map(id => visits.find(v => v.propertyId === id));
      setRecentVisits(uniqueVisits);
      setLoading(false);
    });

    // 4. Portfolio Views
    let unsubAllVisits = () => {};
    if (userListings.length > 0) {
      const propertyIds = userListings.map(p => p.id);
      const qAllVisits = query(collection(db, 'visits'), where('propertyId', 'in', propertyIds));
      unsubAllVisits = onSnapshot(qAllVisits, (snapshot) => {
        setPortfolioViews(snapshot.size);
      });
    }

    // 5. Inquiries
    let unsubInquiries = () => {};
    const qInquiries = query(collection(db, 'inquiries'), where('sellerId', '==', user.uid), orderBy('timestamp', 'desc'));
    unsubInquiries = onSnapshot(qInquiries, (snapshot) => {
      setInquiries(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // 5b. Anonymous Activities (Contact clicks)
    let unsubActivities = () => {};
    const qActivities = query(collection(db, 'activities'), where('sellerId', '==', user.uid), orderBy('timestamp', 'desc'), limit(20));
    unsubActivities = onSnapshot(qActivities, (snapshot) => {
      setActivities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // 6. Like counts for seller's listings
    const unsubLikes = onSnapshot(
      query(collection(db, 'saved')),
      (snapshot) => {
        const counts = {};
        snapshot.docs.forEach(d => {
          const pid = d.data().propertyId;
          if (pid) counts[pid] = (counts[pid] || 0) + 1;
        });
        setLikeCountsMap(counts);
      }
    );

    return () => {
      unsubListings();
      unsubSaved();
      unsubVisits();
      unsubAllVisits();
      unsubInquiries();
      unsubActivities();
      unsubLikes();
    };
  }, [user, userListings.length]);

  const formatPrice = (price) => {
    const num = typeof price === 'string' ? parseFloat(price.replace(/[^0-9.]/g, '')) : price;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(num || 0);
  };

  const itemVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

  const renderOwnerDashboard = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      <div className="card-grid" style={{ gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)' }}>
        <StatCard icon={TrendingUp} label="Platform Assets" value={`₹${(globalStats.totalVal / 10000000).toFixed(1)} Cr`} color="#ff5e00" />
        <StatCard icon={Users} label="Total Members" value={totalUsers || 0} color="#4ade80" />
        <StatCard icon={BarChart3} label="Transactions" value={globalStats.totalSales} color="#60a5fa" />
        <StatCard icon={HomeIcon} label="Market Offerings" value={globalStats.activeCount} color="#f87171" />
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.5fr 1fr', gap: '40px' }}>
        <div className="glass" style={{ padding: '40px', borderRadius: '32px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '12px', textTransform: 'uppercase', letterSpacing: '0.1em' }}><Calendar size={20} color="var(--accent)" /> Activity Stats</h3>
          <div style={{ height: '240px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: isMobile ? '4px' : '8px' }}>
            {globalStats.monthlySales.map((sales, i) => {
              const h = Math.max(...globalStats.monthlySales, 1);
              const barH = (sales / h) * 100;
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(barH, 5)}%` }} style={{ width: '100%', background: 'linear-gradient(to top, var(--accent), transparent)', borderRadius: '4px', opacity: 0.8 }} />
                  <span style={{ fontSize: '0.5rem', opacity: 0.3 }}>{['J','F','M','A','M','J','J','A','S','O','N','D'][i]}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '24px' }}>Administrator Archive</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '500px', overflowY: 'auto', paddingRight: '8px' }} className="hide-scrollbar">
            {allListings.slice(0, 10).map(p => (
              <div key={p.id} className="glass" style={{ padding: '16px', borderRadius: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
                <img src={p.image} style={{ width: '50px', height: '50px', borderRadius: '12px', objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{p.title}</div>
                  <div style={{ fontSize: '0.625rem', opacity: 0.4 }}>{p.sellerTier} Seller</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                 <button onClick={() => navigate(`/edit-property/${p.id}`)} style={{ padding: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%', color: '#fff' }}><Edit3 size={12}/></button>
                   <button onClick={() => handleDelete(p.id, p.photoPublicIds)} style={{ padding: '6px', background: 'rgba(255,75,75,0.1)', borderRadius: '50%', color: '#ff4d4d' }}><Trash2 size={12}/></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSellerDashboard = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
      <div className="card-grid" style={{ gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)' }}>
        <StatCard icon={Eye} label="Portfolio Views" value={isFree ? "Locked" : portfolioViews} color="#ff5e00" />
        <StatCard icon={MessageSquare} label="Inquiries" value={isFree ? "Locked" : inquiries.length} color="#4ade80" />
        <StatCard icon={Clock} label="Active listings" value={userListings.filter(p => p.status !== 'sold').length} color="#60a5fa" />
        <StatCard icon={Star} label="Seller Score" value={isPlatinum ? "Platinum" : isSilver ? "Pro" : "Standard"} color="#f87171" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.5fr 1fr', gap: '40px' }}>
        <div>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>My Listings</h2>
          </header>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
             {userListings.map(p => (
              <motion.div variants={itemVariants} key={p.id} className="glass" style={{ padding: isMobile ? '16px' : '24px', borderRadius: '32px', display: 'flex', gap: isMobile ? '16px' : '24px', alignItems: 'center', position: 'relative', border: p.status === 'sold' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(255,94,0,0.1)' }}>
                <div style={{ position: 'relative' }}>
                  <img src={p.image} alt={p.title} style={{ width: isMobile ? '60px' : '100px', height: isMobile ? '60px' : '100px', objectFit: 'cover', borderRadius: '16px', filter: p.status === 'sold' ? 'grayscale(1) brightness(0.5)' : 'none' }} />
                  {p.status === 'sold' && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontWeight: 900, fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em' }}>SOLD</div>}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ fontSize: isMobile ? '0.9rem' : '1.125rem', marginBottom: '4px' }}>{p.title}</h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', opacity: 0.5, fontSize: '0.625rem' }}><MapPin size={10} /> {p.location}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => navigate(`/edit-property/${p.id}`)} className="glass" style={{ padding: '8px', borderRadius: '50%', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }} title="Edit Archive"><Edit3 size={14} /></button>
                      <button onClick={() => handleDelete(p.id, p.photoPublicIds)} className="glass" style={{ padding: '8px', borderRadius: '50%', color: '#ff4d4d', border: '1px solid rgba(255,77,77,0.2)' }} title="Remove Archive"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: isMobile ? '16px' : '8px', width: '100%' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                       {Number(p.discount) > 0 && (
                          <span style={{ fontSize: '0.625rem', color: 'rgba(255,255,255,0.4)', textDecoration: 'line-through' }}>{formatPrice(p.price)}</span>
                       )}
                       <p style={{ color: p.status === 'sold' ? 'rgba(255,255,255,0.3)' : 'var(--accent)', fontWeight: 600, margin: 0, fontSize: isMobile ? '0.8rem' : '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {Number(p.discount) > 0 
                            ? formatPrice(Number(String(p.price).replace(/,/g, '')) * (1 - Number(p.discount)/100))
                            : formatPrice(p.price)}
                          {Number(p.discount) > 0 && (
                            <span style={{ background: '#ff5e00', color: '#fff', padding: '2px 8px', borderRadius: '100px', fontSize: '0.5rem', fontWeight: 900, textTransform: 'uppercase' }}>-{p.discount}% OFF</span>
                          )}
                       </p>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.625rem', fontWeight: 700, color: (likeCountsMap && likeCountsMap[p.id]) ? (isPlatinum ? '#e2e8f0' : 'var(--accent)') : 'rgba(255,255,255,0.2)' }}>
                        <Heart size={12} fill={(likeCountsMap && likeCountsMap[p.id]) ? (isPlatinum ? '#e2e8f0' : 'var(--accent)') : 'none'} color={(likeCountsMap && likeCountsMap[p.id]) ? (isPlatinum ? '#e2e8f0' : 'var(--accent)') : 'currentColor'} />
                        {likeCountsMap ? (likeCountsMap[p.id] || 0) : 0}
                      </div>
                      <button 
                        onClick={() => handleMarkSold(p.id, p.status)} 
                        style={{ background: p.status === 'sold' ? 'rgba(255,94,0,0.1)' : 'transparent', border: '1px solid', borderColor: p.status === 'sold' ? 'var(--accent)' : 'rgba(255,255,255,0.1)', color: p.status === 'sold' ? 'var(--accent)' : 'rgba(255,255,255,0.4)', padding: '4px 12px', borderRadius: '100px', fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        {p.status === 'sold' ? <Tag size={10} /> : <CheckCircle size={10} />}
                        {p.status === 'sold' ? 'Re-List' : 'Mark Sold'}
                      </button>
                      <Link to={`/property/${p.id}`} style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.625rem', display: 'flex', alignItems: 'center', gap: '4px' }}>Details <ChevronRight size={12} /></Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
            {userListings.length === 0 && <div className="glass" style={{ padding: '60px', borderRadius: '32px', textAlign: 'center' }}><p style={{ opacity: 0.3 }}>No listings yet.</p></div>}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <div className="glass" style={{ padding: '40px', borderRadius: '40px', background: 'rgba(255,100,0,0.03)', height: 'max-content' }}>
           <h3 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Membership Status</h3>
           <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '32px' }}>
              <div style={{ padding: '16px', background: isPlatinum ? '#e2e8f0' : isSilver ? 'var(--accent)' : 'rgba(255,255,255,0.05)', borderRadius: '16px', color: (isFree || isPlatinum) ? '#000' : '#fff' }}>{isPlatinum ? <Crown size={32} /> : isSilver ? <Shield size={32} /> : <Zap size={32} />}</div>
              <div>
                 <div style={{ fontSize: '1.25rem', fontWeight: 800, textTransform: 'uppercase' }}>{subscription || 'FREE'} REGISTER</div>
                 <div style={{ fontSize: '0.75rem', opacity: 0.4 }}>{isFree ? 'Limited Discovery' : 'Global Priority Enabled'}</div>
              </div>
           </div>
           <Link to="/plans" className="btn btn-accent" style={{ display: 'block', textAlign: 'center', padding: '18px', borderRadius: '16px' }}>Manage Archive Access</Link>
        </div>
        <div className="glass" style={{ padding: '40px', borderRadius: '40px', background: 'rgba(255,255,255,0.02)', marginTop: '40px', height: 'max-content' }}>
           <h3 style={{ fontSize: '1.5rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}><MessageSquare size={20} color="var(--accent)" /> Direct Inquiries</h3>
           <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '400px', overflowY: 'auto' }} className="hide-scrollbar">
              {inquiries.length > 0 ? inquiries.map(inq => (
                 <div key={inq.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '4px' : '0', marginBottom: '12px' }}>
                       <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{inq.name}</div>
                       <div style={{ fontSize: '0.625rem', opacity: 0.4 }}>{inq.timestamp?.toDate().toLocaleDateString() || 'Just now'}</div>
                    </div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '8px' }}>Asset: <Link to={`/property/${inq.propertyId}`} style={{ color: 'var(--accent)' }}>{inq.propertyTitle}</Link></div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.8, marginBottom: '8px', padding: '12px', background: 'rgba(0,0,0,0.2)', borderRadius: '12px' }}>
                       <div style={{ display: 'grid', gridTemplateColumns: '50px 1fr', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ opacity: 0.5 }}>Email:</span>
                          <span style={{ wordBreak: 'break-all' }}>{inq.email}</span>
                       </div>
                       {inq.phone && (
                         <div style={{ display: 'grid', gridTemplateColumns: '50px 1fr', gap: '8px' }}>
                            <span style={{ opacity: 0.5 }}>Phone:</span>
                            <span>{inq.phone}</span>
                         </div>
                       )}
                    </div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.8, marginBottom: '16px', fontStyle: 'italic', lineHeight: 1.5 }}>"{inq.message}"</div>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'space-between', alignItems: 'center' }}>
                       <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                          <a href={`mailto:${inq.email}`} className="btn btn-accent" style={{ padding: '8px 16px', borderRadius: '100px', fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Email Buyer</a>
                          {inq.phone && <a href={`tel:${inq.phone}`} style={{ padding: '8px 16px', borderRadius: '100px', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none' }}>Call Buyer</a>}
                       </div>
                       <button onClick={() => handleDismissInquiry(inq.id)} style={{ background: 'rgba(255,75,75,0.1)', border: 'none', color: '#ff4d4d', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} title="Dismiss Inquiry">
                          <Trash2 size={14} />
                       </button>
                    </div>
                 </div>
              )) : (
                 <p style={{ opacity: 0.3, fontSize: '0.875rem' }}>No direct inquiries yet.</p>
              )}
           </div>
         </div>

         <div className="glass" style={{ padding: '40px', borderRadius: '40px', background: 'rgba(255,255,255,0.02)', marginTop: '40px', height: 'max-content' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}><Zap size={20} color="var(--accent)" /> Stealth Interests</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '300px', overflowY: 'auto' }} className="hide-scrollbar">
               {activities.length > 0 ? activities.map(act => (
                  <div key={act.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                     <div style={{ padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
                        {act.action === 'phone_click' ? <Phone size={14} color="var(--accent)" /> : <MessageCircle size={14} color="#4ade80" />}
                     </div>
                     <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>Anonymous {act.action === 'phone_click' ? 'Call Interest' : 'WhatsApp Interest'}</div>
                        <div style={{ fontSize: '0.625rem', opacity: 0.4 }}>Asset: {act.propertyTitle}</div>
                     </div>
                     <div style={{ fontSize: '0.5rem', opacity: 0.3 }}>{act.timestamp?.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                  </div>
               )) : (
                  <p style={{ opacity: 0.3, fontSize: '0.875rem' }}>No stealth interests recorded.</p>
               )}
            </div>
         </div>
        </div>
      </div>
    </div>
  );

  const renderCustomerDashboard = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '80px' }}>
      <div className="card-grid" style={{ gridTemplateColumns: isMobile ? '1fr' : 'repeat(4, 1fr)' }}>
        <StatCard icon={Heart} label="Curated Favorites" value={savedAssets.length} color="#ff4d4d" />
        <StatCard icon={Eye} label="Visited Archives" value={recentVisits.length} color="#ff5e00" />
        <StatCard icon={TrendingUp} label="Market Index" value={globalStats.totalSales > 0 ? `+${Math.round((globalStats.totalSales / Math.max(1, globalStats.activeCount + globalStats.totalSales)) * 100)}%` : "0%"} color="#4ade80" />
        <StatCard icon={Bell} label="Live Assets" value={globalStats.activeCount} color="#60a5fa" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))', gap: 'clamp(40px, 8vw, 60px)' }}>
         <section>
            <h3 style={{ fontSize: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
               <Heart size={20} color="#ff4d4d" /> SAVED PROPERTIES
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
               {savedAssets.map((asset, i) => (
                 <motion.div key={asset.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} onClick={() => navigate(`/property/${asset.propertyId}`)} className="glass" style={{ padding: isMobile ? '16px' : '20px', borderRadius: '24px', display: 'flex', gap: isMobile ? '16px' : '24px', alignItems: 'center', cursor: 'pointer' }}>
                    <img src={asset.image} style={{ width: isMobile ? '60px' : '80px', height: isMobile ? '60px' : '80px', borderRadius: '16px', objectFit: 'cover' }} />
                    <div style={{ flex: 1 }}>
                       <h4 style={{ fontSize: isMobile ? '0.9rem' : '1rem', margin: '0 0 4px' }}>{asset.title}</h4>
                       <p style={{ margin: 0, fontSize: '0.625rem', opacity: 0.4 }}><MapPin size={10} /> {asset.location}</p>
                    </div>
                    <div style={{ color: 'var(--accent)', fontWeight: 700, fontSize: isMobile ? '0.8125rem' : '1rem' }}>{formatPrice(asset.price)}</div>
                 </motion.div>
               ))}
               {savedAssets.length === 0 && <div className="glass" style={{ padding: '40px', textAlign: 'center', borderRadius: '24px', opacity: 0.3 }}>No items in Curated Collection.</div>}
            </div>
         </section>

         <section>
            <h3 style={{ fontSize: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
               <Clock size={20} color="#60a5fa" /> RECENT VISUAL ARCHIVES
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px' }}>
               {recentVisits.map((visit, i) => (
                 <div key={visit.id} onClick={() => navigate(`/property/${visit.propertyId}`)} style={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)', position: 'relative', height: '160px', cursor: 'pointer' }}>
                    <img src={visit.image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent 60%)', display: 'flex', alignItems: 'flex-end', padding: '16px' }}>
                       <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{visit.title}</div>
                    </div>
                 </div>
               ))}
               {recentVisits.length === 0 && <div className="glass" style={{ gridColumn: 'span 2', padding: '40px', textAlign: 'center', borderRadius: '24px', opacity: 0.3 }}>No visit history found.</div>}
            </div>
         </section>
      </div>
      
      <div className="glass" style={{ padding: isMobile ? '40px 24px' : '60px', borderRadius: '48px', textAlign: 'center', background: 'rgba(255,94,0,0.02)', border: '1px solid rgba(255,94,0,0.1)' }}>
         <h3 style={{ fontSize: isMobile ? '1.25rem' : '1.75rem', marginBottom: '16px', textTransform: 'uppercase' }}>Upgrade Your Plan</h3>
         <p style={{ color: 'rgba(255,255,255,0.4)', maxWidth: '500px', margin: '0 auto 40px', lineHeight: 1.6, fontSize: '0.875rem' }}>Unlock more features and get better visibility for your listings with our paid plans.</p>
         <Link to="/plans" className="btn btn-accent" style={{ padding: '16px 48px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 800 }}>See All Plans</Link>
      </div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ paddingTop: 'clamp(100px, 15vw, 160px)', paddingBottom: '120px', minHeight: '100vh', background: 'var(--bg-color)' }}>
      <div className="container" style={{ position: 'relative', zIndex: 10 }}>
        <header style={{ marginBottom: 'clamp(40px, 8vh, 80px)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '32px' }}>
          <div>
            <span style={{ color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.3em', fontSize: '0.625rem', display: 'block', marginBottom: '16px' }}>Visionary Portal &bull; {userRole?.toUpperCase()}</span>
            <h1 style={{ fontSize: 'clamp(2rem, 7vw, 4rem)', textTransform: 'uppercase', letterSpacing: '-0.04em', lineHeight: 1, margin: 0 }}>Design Your <br/> <span className="text-outline">Future.</span></h1>
          </div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', width: isMobile ? '100%' : 'auto', justifyContent: isMobile ? 'space-between' : 'flex-end' }}>
            {(userRole === 'seller' || userRole === 'owner') && (<Link to="/submit" className="btn btn-accent" style={{ padding: isMobile ? '12px 24px' : '16px 32px', borderRadius: '100px', fontSize: '0.625rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: '8px' }}><PlusCircle size={16} /> Archive Asset</Link>)}
            <div style={{ display: 'flex', gap: isMobile ? '12px' : '16px', alignItems: 'center', background: isMobile ? 'rgba(255,255,255,0.03)' : 'transparent', padding: isMobile ? '8px 16px' : '0', borderRadius: '100px', border: isMobile ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
              <div style={{ textAlign: isMobile ? 'left' : 'right' }}>
                <div style={{ fontSize: isMobile ? '0.75rem' : '0.875rem', fontWeight: 600 }}>{user?.displayName?.split(' ')[0] || 'Architect'}</div>
                <div style={{ fontSize: '0.4375rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Member Center</div>
              </div>
              <button 
                onClick={logout} 
                className="glass" 
                style={{ padding: '8px', borderRadius: '50%', color: 'var(--accent)', cursor: 'pointer', border: '1px solid rgba(255,94,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <LogOut size={14} />
              </button>
            </div>
          </div>
        </header>
        {userRole === 'owner' ? renderOwnerDashboard() : userRole === 'seller' ? renderSellerDashboard() : renderCustomerDashboard()}
      </div>
    </motion.div>
  );
};

export default Dashboard;
