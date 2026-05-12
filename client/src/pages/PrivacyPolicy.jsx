import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, Eye, FileText } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      style={{ background: '#050505', minHeight: '100vh', paddingTop: '160px', paddingBottom: '100px', color: '#fff' }}
    >
      <div className="container">
        <header style={{ marginBottom: '80px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <span style={{ color: 'var(--accent)', fontSize: '0.625rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4em' }}>Protocol: SEC-PRIV-001</span>
            <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)' }} />
            <span style={{ opacity: 0.3, fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.4em' }}>Status: Active Registry</span>
          </div>
          <h1 style={{ fontSize: 'clamp(3rem, 10vw, 8rem)', textTransform: 'uppercase', letterSpacing: '-0.06em', lineHeight: 0.8, margin: 0 }}>
             Privacy <span className="text-outline">Policy.</span>
          </h1>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '60px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
            <section>
              <h2 style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '24px', color: 'var(--accent)' }}>01. Information Collection</h2>
              <p style={{ fontSize: '1.125rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.5)', fontWeight: 300 }}>
                We collect personal information that you voluntarily provide to us when you register on the Website, express an interest in obtaining information about us or our products and services, when you participate in activities on the Website or otherwise when you contact us.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '24px', color: 'var(--accent)' }}>02. Use of Information</h2>
              <p style={{ fontSize: '1.125rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.5)', fontWeight: 300 }}>
                We use personal information collected via our Website for a variety of business purposes described below. We process your personal information for these purposes in reliance on our legitimate business interests, in order to enter into or perform a contract with you, with your consent, and/or for compliance with our legal obligations.
              </p>
            </section>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
             <div className="glass" style={{ padding: '40px', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <Shield size={32} color="var(--accent)" style={{ marginBottom: '24px' }} />
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Data Security</h3>
                <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
                   We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process.
                </p>
             </div>
             <div className="glass" style={{ padding: '40px', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <Lock size={32} color="var(--accent)" style={{ marginBottom: '24px' }} />
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Cookie Protocol</h3>
                <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
                   Most Web browsers are set to accept cookies by default. If you prefer, you can usually choose to set your browser to remove cookies and to reject cookies.
                </p>
             </div>
          </div>
        </div>

        <section style={{ marginTop: '80px', padding: '60px', borderRadius: '40px', background: 'rgba(255,94,0,0.02)', border: '1px solid rgba(255,94,0,0.1)' }}>
           <h2 style={{ fontSize: '2rem', textTransform: 'uppercase', marginBottom: '24px' }}>Questions Regarding Privacy</h2>
           <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.6)', maxWidth: '800px', lineHeight: 1.6, marginBottom: '32px' }}>
              If you have questions or comments about this policy, you may email us at privacy@avajo.com or by post to our global office listed in the registry footer.
           </p>
           <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
              Last Revision: March 2026
           </div>
        </section>
      </div>
    </motion.div>
  );
};

export default PrivacyPolicy;
