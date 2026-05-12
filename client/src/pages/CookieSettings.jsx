import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Cookie, Check, X, ShieldCheck, Lock } from 'lucide-react';

const CookieSettings = () => {
  const [settings, setSettings] = useState({
    essential: true,
    performance: false,
    marketing: false,
    analytics: true
  });

  const toggleSetting = (key) => {
    if (key === 'essential') return;
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      style={{ paddingTop: 'clamp(120px, 15vw, 180px)', paddingBottom: '120px', minHeight: '100vh', background: '#050505', position: 'relative', overflow: 'hidden' }}
    >
      {/* BACKGROUND ELEMENTS */}
      <div style={{ position: 'absolute', top: '20%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(255,104,0,0.03) 0%, transparent 70%)', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '10%', left: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(0,100,255,0.02) 0%, transparent 70%)', zIndex: 0 }} />

      <div className="container" style={{ position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '80px' }}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '32px', padding: '12px 24px', borderRadius: '100px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
            >
              <Cookie size={16} color="var(--accent)" />
              <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.6)', fontWeight: 800 }}>Digital Footprint Governance</span>
            </motion.div>
            
            <h1 style={{ fontSize: 'clamp(2.5rem, 8vw, 5rem)', textTransform: 'uppercase', letterSpacing: '-0.04em', lineHeight: 0.9, margin: '0 0 32px' }}>
               Control Your <br /> <span className="text-outline">Cookies.</span>
            </h1>
            <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.4)', fontWeight: 300, lineHeight: 1.6, maxWidth: '600px', margin: '0 auto' }}>
              At Avajo, we care about your privacy. Manage your cookie preferences below.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {[
              { id: 'essential', title: 'System-Critical Protocols', desc: 'Indispensable scripts required for the citadel to function. These include cryptographic session management and secure portal logic.', icon: Lock, required: true },
              { id: 'performance', title: 'Performance Cookies', desc: 'Helps us load pages faster by saving some data in your browser.', icon: ShieldCheck, required: false },
              { id: 'analytics', title: 'Insight Harvesting', desc: 'Anonymized navigational metrics that allow our architects to optimize the global register experience.', icon: Shield, required: false },
              { id: 'marketing', title: 'Marketing Cookies', desc: 'Lets us show you properties that match your interests.', icon: Shield, required: false }
            ].map((cookie, i) => (
              <motion.div 
                key={cookie.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => !cookie.required && toggleSetting(cookie.id)}
                className="glass"
                style={{ 
                  padding: '32px', 
                  borderRadius: '24px', 
                  border: '1px solid rgba(255,255,255,0.05)', 
                  background: settings[cookie.id] ? 'rgba(255,94,0,0.02)' : 'rgba(255,255,255,0.01)',
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '32px',
                  cursor: cookie.required ? 'default' : 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: settings[cookie.id] ? 'var(--accent)' : 'rgba(255,255,255,0.2)' }}>
                   <cookie.icon size={24} strokeWidth={1.5} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 300, margin: 0 }}>{cookie.title}</h3>
                    {cookie.required && <span style={{ fontSize: '0.5rem', padding: '4px 10px', borderRadius: '100px', border: '1px solid var(--accent)', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Locked</span>}
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.4)', margin: 0, lineHeight: 1.5 }}>{cookie.desc}</p>
                </div>
                <div style={{ width: '48px', height: '28px', borderRadius: '100px', background: settings[cookie.id] ? 'var(--accent)' : 'rgba(255,255,255,0.05)', position: 'relative', transition: 'all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)' }}>
                   <div style={{ position: 'absolute', top: '4px', left: settings[cookie.id] ? '24px' : '4px', width: '20px', height: '20px', borderRadius: '50%', background: '#fff', transition: 'all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)', boxShadow: '0 4px 10px rgba(0,0,0,0.3)' }} />
                </div>
              </motion.div>
            ))}
          </div>

          <div style={{ marginTop: '60px', textAlign: 'center' }}>
            <button className="btn btn-accent" style={{ padding: '20px 60px', borderRadius: '100px', fontSize: '0.875rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em' }}>
               Synchronize Preferences
            </button>
          </div>

        </div>
      </div>
    </motion.div>
  );
};

export default CookieSettings;
