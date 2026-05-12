import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, LifeBuoy, FileText, Search, ArrowRight, ShieldCheck, Globe, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const SupportCenter = () => {
  const categories = [
    { title: 'Asset Verification', icon: ShieldCheck, desc: 'Protocols for listing significant topographical assets and architectural dossiers.' },
    { title: 'Property Verification', icon: ShieldCheck, desc: 'Help with listing your properties and understanding the verification process.' },
    { title: 'Payments & Billing', icon: FileText, desc: 'Questions about payments, subscriptions, and billing details.' },
    { title: 'Legal Questions', icon: FileText, desc: 'Questions about our terms of use and how we handle your data.' },
    { title: 'Customer Support', icon: Globe, desc: 'General help and support for all users.' }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      style={{ paddingTop: 'clamp(120px, 15vw, 180px)', paddingBottom: '120px', minHeight: '100vh', background: '#050505', color: '#fff' }}
    >
      <div className="container">
        
        {/* HEADER */}
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '32px', color: 'var(--accent)' }}>
            <div style={{ width: '40px', height: '1px', background: 'var(--accent)' }} />
            <span style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.4em', fontWeight: 800 }}>Archival Intelligence</span>
            <div style={{ width: '40px', height: '1px', background: 'var(--accent)' }} />
          </div>
          <h1 style={{ fontSize: 'clamp(3rem, 10vw, 7rem)', textTransform: 'uppercase', letterSpacing: '-0.04em', lineHeight: 0.85, margin: '0 0 32px' }}>
            The Support <br /> <span className="text-outline">Gateway.</span>
          </h1>
          
          <div style={{ maxWidth: '600px', margin: '48px auto 0', position: 'relative' }}>
             <Search style={{ position: 'absolute', left: '24px', top: '50%', transform: 'translateY(-50%)', opacity: 0.3 }} size={20} />
             <input 
                type="text" 
                placeholder="Search the archive protocols..." 
                style={{ width: '100%', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px 24px 24px 64px', borderRadius: '100px', color: '#fff', fontSize: '1rem', backdropFilter: 'blur(20px)' }}
             />
          </div>
        </div>

        {/* CATEGORY GRID */}
        <div className="editorial-grid" style={{ gap: '32px', marginBottom: '100px' }}>
          {categories.map((cat, i) => (
            <motion.div 
              key={cat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass"
              style={{ 
                padding: '48px 32px', 
                borderRadius: '32px', 
                border: '1px solid rgba(255,255,255,0.03)', 
                background: 'rgba(255,255,255,0.01)',
                display: 'flex', 
                flexDirection: 'column', 
                gap: '24px',
                cursor: 'pointer'
              }}
              whileHover={{ borderColor: 'rgba(255,94,0,0.2)', background: 'rgba(255,94,0,0.01)' }}
            >
              <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(255,94,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                 <cat.icon size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 300, marginBottom: '12px' }}>{cat.title}</h3>
                <p style={{ fontSize: '0.9375rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6, margin: 0 }}>{cat.desc}</p>
              </div>
              <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.625rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 700 }}>
                Access Protocols <ArrowRight size={14} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTAs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
           <div className="glass" style={{ padding: '48px', borderRadius: '40px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '32px', alignItems: 'center' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <MessageSquare size={32} />
              </div>
              <div>
                 <h4 style={{ fontSize: '1.25rem', fontWeight: 400, marginBottom: '8px' }}>Direct Intelligence</h4>
                 <p style={{ fontSize: '0.875rem', opacity: 0.4, marginBottom: '24px' }}>Our team is ready to help you anytime.</p>
                 <Link to="/contact" className="btn btn-accent" style={{ padding: '12px 24px', borderRadius: '100px', fontSize: '0.75rem' }}>Open Secure Tunnel</Link>
              </div>
           </div>

           <div className="glass" style={{ padding: '48px', borderRadius: '40px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '32px', alignItems: 'center' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <Clock size={32} />
              </div>
              <div>
                 <h4 style={{ fontSize: '1.25rem', fontWeight: 400, marginBottom: '8px' }}>Response Latency</h4>
                 <p style={{ fontSize: '0.875rem', opacity: 0.4, marginBottom: '0' }}>Current Archival Status: <span style={{ color: '#25d366' }}>Active</span></p>
                 <p style={{ fontSize: '0.875rem', opacity: 0.4 }}>Avg. Transmission Speed: 12ms</p>
              </div>
           </div>
        </div>

      </div>
    </motion.div>
  );
};

export default SupportCenter;
