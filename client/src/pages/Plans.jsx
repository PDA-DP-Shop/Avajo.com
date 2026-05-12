import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Zap, Crown, Shield, ArrowUpRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase.config';

const PlanCard = ({ tier, price, features, recommended, icon: Icon, color, delay }) => {
  const navigate = useNavigate();
  const { user, subscription } = useAuth();
  const isActive = user && subscription === tier.toLowerCase();
  const [upgrading, setUpgrading] = React.useState(false);

  const handleUpgrade = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setUpgrading(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        subscription: tier.toLowerCase(),
        updatedAt: new Date().toISOString()
      });
      alert(`Success! You have activated the ${tier} Archive Access.`);
      navigate('/submit');
    } catch (err) {
      console.error(err);
      alert('Archive access failure: ' + err.message);
    } finally {
      setUpgrading(false);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, delay, ease: [0.16, 1, 0.3, 1] }}
      className="glass"
      style={{
        padding: '40px 32px',
        borderRadius: '24px',
        background: recommended ? 'rgba(255,94,0,0.03)' : 'rgba(255,255,255,0.01)',
        border: recommended ? '1px solid rgba(255,94,0,0.4)' : '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        height: '100%',
        backdropFilter: 'blur(60px)',
        boxShadow: 'none'
      }}
    >
      {recommended && (
        <div style={{ position: 'absolute', top: 0, right: 0, width: '120px', height: '120px', overflow: 'hidden', borderRadius: '0 24px 0 0', pointerEvents: 'none', zIndex: 10 }}>
          <motion.div 
            style={{ 
              position: 'absolute', 
              top: '25px', 
              right: '-40px', 
              width: '200px', 
              background: 'linear-gradient(135deg, var(--accent) 0%, #ff8c00 100%)', 
              color: '#000', 
              padding: '12px 0', 
              fontSize: '0.625rem', 
              fontWeight: 900, 
              textTransform: 'uppercase', 
              letterSpacing: '0.4em', 
              textAlign: 'center',
              transform: 'rotate(45deg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            animate={{ opacity: [0.9, 1, 0.9] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Sparkles size={10} fill="black" /> PRIME ARCHIVE
          </motion.div>
        </div>
      )}

      <div style={{ marginBottom: '32px' }}>
        <div style={{ color: color, marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ padding: '12px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <Icon size={24} strokeWidth={1.5} />
          </div>
        </div>
        <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.4em', opacity: 0.4, marginBottom: '8px' }}>Tier Protocol</div>
        <h3 style={{ fontSize: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 12px', fontWeight: 600 }}>{tier}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '2.5rem', fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1 }}>₹{price}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '8px' }}>
             <span style={{ fontSize: '0.75rem', opacity: 0.3, textTransform: 'uppercase', letterSpacing: '0.2em', lineHeight: 1 }}>Credits</span>
             <span style={{ fontSize: '0.75rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--accent)', lineHeight: 1 }}>/ Per Month</span>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px' }}>
        {features.map((feature, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '0.875rem', fontWeight: 300 }}>
              {feature.included ? <Check size={16} color={color} strokeWidth={2} /> : <X size={16} color="rgba(255,255,255,0.1)" strokeWidth={2} />}
              <span style={{ opacity: feature.included ? 0.8 : 0.4, letterSpacing: '0.02em' }}>{feature.text}</span>
            </div>
            {i !== features.length - 1 && <div style={{ height: '1px', width: '100%', background: 'linear-gradient(to right, rgba(255,255,255,0.05), transparent)' }} />}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <button 
          disabled={isActive || upgrading}
          onClick={handleUpgrade}
          className={recommended ? "btn btn-accent" : "btn btn-outline"} 
          style={{ width: '100%', padding: '16px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', position: 'relative', overflow: 'hidden' }}
        >
          {upgrading ? 'Archiving...' : isActive ? 'Archive Active' : tier === 'Free' ? 'Initialize' : `Secure ${tier}`}
        </button>
        <button 
          onClick={() => navigate(`/demo/${tier.toLowerCase()}`)}
          style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.2)', fontSize: '0.625rem', cursor: 'pointer', padding: '12px 0', textTransform: 'uppercase', letterSpacing: '0.4em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', transition: 'all 0.3s' }}
          onMouseOver={(e) => e.currentTarget.style.color = 'var(--accent)'}
          onMouseOut={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.2)'}
        >
          View Live Curation <ArrowUpRight size={14} />
        </button>
        {tier === 'Gold' && (
          <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <motion.div 
              animate={{ opacity: [0.2, 0.5, 0.2] }} 
              transition={{ repeat: Infinity, duration: 2 }}
              style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#ffd700', boxShadow: '0 0 10px #ffd700' }} 
            />
            <span style={{ fontSize: '0.4375rem', letterSpacing: '0.2em', opacity: 0.3, textTransform: 'uppercase' }}>Elite Status Verified</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

const Plans = () => {
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  const plans = [
    {
      tier: 'Free',
      price: '0',
      icon: Zap,
      color: 'rgba(255,255,255,0.4)',
      features: [
        { text: 'Standard Archival Indexing', included: true },
        { text: '11 Property Photos', included: true },
        { text: 'Public Discovery Gateway', included: true },
        { text: 'Unverified Seller Status', included: true },
        { text: 'Verified Collector Badge', included: false },
        { text: 'Direct Secure Hotlines', included: false }
      ]
    },
    {
      tier: 'Silver',
      price: '500',
      recommended: true,
      icon: Shield,
      color: 'var(--accent)',
      features: [
        { text: '11 High-Depth Renders', included: true },
        { text: 'Direct Secure Hotlines', included: true },
        { text: 'WhatsApp Gateway Access', included: true },
        { text: 'Verified Badge', included: true },
        { text: 'Priority Discovery Sync', included: true },
        { text: 'Global Hero Placement', included: false }
      ]
    },
    {
      tier: 'Gold',
      price: '1,500',
      icon: Crown,
      color: '#ffd700',
      features: [
        { text: 'Everything in Silver', included: true },
        { text: 'Unlimited Asset Renders', included: true },
        { text: 'Private Aviation Site Tours', included: true },
        { text: 'Priority Support', included: true },
        { text: 'Global Hero Placement', included: true },
        { text: 'Exclusive Event Access', included: true }
      ]
    },
    {
      tier: 'Real Estate',
      price: '2,000',
      icon: Sparkles,
      color: '#e2e8f0',
      features: [
        { text: 'Everything in Gold', included: true },
        { text: 'Dedicated Lead Manager', included: true },
        { text: 'Unlimited Feature Listings', included: true },
        { text: 'Legal & Escrow Advisory', included: true },
        { text: 'Bespoke Marketing Campaigns', included: true },
        { text: 'Private Deal Room Access', included: true }
      ]
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ paddingTop: '220px', paddingBottom: '200px', minHeight: '100vh', background: 'var(--bg-color)', overflow: 'hidden' }}
    >
      <div className="container" style={{ position: 'relative' }}>
        <header style={{ textAlign: 'center', marginBottom: 'clamp(80px, 15vw, 160px)', position: 'relative' }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 0.03, scale: 1 }}
            transition={{ duration: 4, ease: 'easeOut' }}
            style={{ 
              position: 'absolute', 
              top: '-80px', 
              left: '50%', 
              transform: 'translateX(-50%)', 
              fontSize: 'clamp(5rem, 15vw, 12vw)', 
              fontWeight: 900, 
              color: 'transparent',
              WebkitTextStroke: '1px rgba(255,255,255,0.3)',
              whiteSpace: 'nowrap', 
              pointerEvents: 'none', 
              zIndex: 0, 
              letterSpacing: '0.05em',
              textTransform: 'uppercase'
            }}
          >
            ARCHIVE
          </motion.div>

          <div style={{ position: 'relative', zIndex: 5 }}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '32px' }}
            >
               <div style={{ height: '1px', width: isMobile ? '20px' : '40px', background: 'var(--accent)', opacity: 0.5 }} />
               <span style={{ color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.4em', fontSize: '0.625rem', fontWeight: 600 }}>Curation Protocol</span>
               <div style={{ height: '1px', width: isMobile ? '20px' : '40px', background: 'var(--accent)', opacity: 0.5 }} />
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 1 }}
              style={{ fontSize: 'clamp(2.5rem, 8vw, 6rem)', textTransform: 'uppercase', letterSpacing: '-0.06em', lineHeight: 0.75, margin: '0 0 40px', fontWeight: 800 }}
            >
              Elite <span className="text-outline">Archives.</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{ maxWidth: '800px', margin: '0 auto', color: 'rgba(255,255,255,0.3)', fontSize: 'clamp(0.875rem, 2vw, 1.125rem)', fontWeight: 200, lineHeight: 1.4, letterSpacing: '0.02em' }}
            >
              Choose a plan that works for you. List your property and connect with buyers faster.
            </motion.p>
          </div>
        </header>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', 
          gap: 'clamp(20px, 2vw, 32px)', 
          maxWidth: '1200px', 
          margin: '0 auto', 
          position: 'relative', 
          zIndex: 10 
        }}>
          {plans.map((plan, i) => (
            <PlanCard key={plan.tier} {...plan} delay={0.3 + (i * 0.2)} />
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={{ marginTop: '120px', textAlign: 'center', position: 'relative', zIndex: 1 }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', gap: '60px', marginBottom: '60px', flexWrap: 'wrap' }}>
             {[
               { val: '24/7', label: 'Curation Liaison' },
               { val: '4K', label: 'Asset Protection' },
               { val: 'Global', label: 'CDN Archival' }
             ].map((stat, i) => (
               <div key={i}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 200, color: 'var(--accent)' }}>{stat.val}</div>
                  <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.3em', opacity: 0.3, marginTop: '8px' }}>{stat.label}</div>
               </div>
             ))}
          </div>
          <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem', letterSpacing: '0.1em', maxWidth: '500px', margin: '0 auto', lineHeight: 2 }}>
            All payments are secured and handled via Razorpay. Contact our team for any questions.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Plans;

