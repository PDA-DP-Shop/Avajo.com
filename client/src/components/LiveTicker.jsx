import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../firebase.config';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { Zap, Tag, Home, Search, ShieldCheck } from 'lucide-react';

const LiveTicker = () => {
  const [activities, setActivities] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    // We'll listen to the 'listings' and maybe a new 'activity' collection later
    // For now, let's derive activity from recent listings and mock some live noise
    const q = query(collection(db, 'listings'), orderBy('createdAt', 'desc'), limit(10));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const news = snapshot.docs.map(doc => {
        const data = doc.data();
        if (data.status === 'sold') {
          return { id: doc.id, type: 'sold', text: `Acquired: ${data.title} just entered a private collection`, icon: Tag, color: '#ff4d4d' };
        }
        return { id: doc.id, type: 'new', text: `New Archive: ${data.title} just listed in ${data.location}`, icon: Home, color: 'var(--accent)' };
      });
      
      setActivities(news);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (activities.length === 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activities.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activities]);

  if (activities.length === 0) return null;

  const current = activities[currentIndex];

  return (
    <div className="hidden-mobile" style={{ 
      position: 'fixed', 
      bottom: '32px', 
      left: '32px', 
      zIndex: 2000, 
      pointerEvents: 'none' 
    }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: -20, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 20, scale: 0.9 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="glass"
          style={{ 
            padding: '12px 24px', 
            borderRadius: '100px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px',
            border: `1px solid ${current.color}33`,
            background: 'rgba(5,5,5,0.8)',
            backdropFilter: 'blur(20px)',
            boxShadow: `0 20px 40px rgba(0,0,0,0.4), 0 0 20px ${current.color}11`
          }}
        >
          <div style={{ 
            width: '32px', 
            height: '32px', 
            borderRadius: '50%', 
            background: `${current.color}22`, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: current.color
          }}>
            <current.icon size={16} />
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1rem', color: current.color }}>Live Signal</span>
              <motion.div 
                animate={{ opacity: [0.2, 1, 0.2] }} 
                transition={{ repeat: Infinity, duration: 2 }} 
                style={{ width: '4px', height: '4px', background: current.color, borderRadius: '50%' }} 
              />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'rgba(255,255,255,0.9)', whiteSpace: 'nowrap' }}>{current.text}</span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default LiveTicker;
