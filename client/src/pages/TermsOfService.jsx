import React from 'react';
import { motion } from 'framer-motion';
import { Scale, FileText, Globe, Gavel } from 'lucide-react';

const TermsOfService = () => {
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
            <span style={{ color: 'var(--accent)', fontSize: '0.625rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4em' }}>Protocol: SEC-TERM-001</span>
            <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)' }} />
            <span style={{ opacity: 0.3, fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.4em' }}>Status: Binding Registry</span>
          </div>
          <h1 style={{ fontSize: 'clamp(3rem, 10vw, 8rem)', textTransform: 'uppercase', letterSpacing: '-0.06em', lineHeight: 0.8, margin: 0 }}>
             Terms of <span className="text-outline">Service.</span>
          </h1>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '60px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
            <section>
              <h2 style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '24px', color: 'var(--accent)' }}>01. Agreement to Terms</h2>
              <p style={{ fontSize: '1.125rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.5)', fontWeight: 300 }}>
                These Terms and Conditions constitute a legally binding agreement made between you, whether personally or on behalf of an entity ("you") and Avajo ("we," "us," or "our"), concerning your access to and use of the avajo.com website as well as any other media form, media channel, mobile website or mobile application related, linked, or otherwise connected thereto.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '24px', color: 'var(--accent)' }}>02. Intellectual Property</h2>
              <p style={{ fontSize: '1.125rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.5)', fontWeight: 300 }}>
                Unless otherwise indicated, the Site is our proprietary property and all source code, databases, functionality, software, website designs, audio, video, text, photographs, and graphics on the Site and the trademarks, service marks, and logos contained therein are owned or controlled by us or licensed to us.
              </p>
            </section>

            <section>
              <h2 style={{ fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '24px', color: 'var(--accent)' }}>03. User Obligations</h2>
              <p style={{ fontSize: '1.125rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.5)', fontWeight: 300 }}>
                By using the Site, you represent and warrant that all registration information you submit will be true, accurate, current, and complete; you will maintain the accuracy of such information and promptly update such registration information as necessary.
              </p>
            </section>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
             <div className="glass" style={{ padding: '40px', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <Scale size={32} color="var(--accent)" style={{ marginBottom: '24px' }} />
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Governing Law</h3>
                <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
                   These Terms and Conditions and your use of the Site are governed by and construed in accordance with the laws of India applicable to agreements made and to be entirely performed within the country.
                </p>
             </div>
             <div className="glass" style={{ padding: '40px', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <Gavel size={32} color="var(--accent)" style={{ marginBottom: '24px' }} />
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Legality Protocol</h3>
                <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
                   The Site is intended for users who are at least 18 years of age. Persons under the age of 18 are not permitted to register for the Site.
                </p>
             </div>
          </div>
        </div>

        <section style={{ marginTop: '80px', padding: '60px', borderRadius: '40px', background: 'rgba(255,94,0,0.02)', border: '1px solid rgba(255,94,0,0.1)' }}>
           <h2 style={{ fontSize: '2rem', textTransform: 'uppercase', marginBottom: '24px' }}>Termination Clause</h2>
           <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.6)', maxWidth: '800px', lineHeight: 1.6, marginBottom: '32px' }}>
              We reserve the right, in our sole discretion and without notice or liability, to deny access to and use of the Site (including blocking certain IP addresses), to any person for any reason or for no reason, including without limitation for breach of any representation, warranty, or covenant contained in these terms.
           </p>
           <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
              Last Revision: March 2026
           </div>
        </section>
      </div>
    </motion.div>
  );
};

export default TermsOfService;
