import React from 'react';
import { motion } from 'framer-motion';

const Contact = () => {
  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      style={{ paddingTop: 'clamp(120px, 15vw, 180px)', paddingBottom: '120px', minHeight: '100vh', background: 'var(--bg-color)', position: 'relative', overflow: 'hidden' }}
    >
      {/* Background Decor */}
      <div style={{ position: 'absolute', top: '10%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(255,104,0,0.03) 0%, transparent 70%)', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '0', left: '0', width: '100%', height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)' }} />

      <div className="container" style={{ position: 'relative', zIndex: 10 }}>
        <div className="editorial-grid" style={{ alignItems: 'center' }}>
          <motion.div
            className="col-span-6"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
               <div style={{ width: '40px', height: '1px', background: 'var(--accent)' }} />
               <span style={{ color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.4em', fontSize: '0.75rem', fontWeight: 600 }}>Get in Touch</span>
            </div>
            <h1 style={{ fontSize: 'clamp(3rem, 8vw, 6rem)', textTransform: 'uppercase', letterSpacing: '-0.04em', lineHeight: 0.85, margin: '0 0 32px' }}>
              Contact <br /> <span className="text-outline">Us.</span>
            </h1>
            <p style={{ marginBottom: '48px', fontSize: 'clamp(1rem, 2.5vw, 1.25rem)', color: 'rgba(255,255,255,0.4)', fontWeight: 300, lineHeight: 1.6, maxWidth: '500px' }}>
              Have a question or need help? Our team is ready to assist you. Reach out and we will get back to you soon.
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '32px' }}>
              <div>
                <h4 style={{ color: 'var(--accent)', fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '12px' }}>OUR OFFICE</h4>
                <p style={{ fontSize: '0.875rem', opacity: 0.6, lineHeight: 1.6, margin: 0 }}>BKC, Mumbai,<br/>Maharashtra 400051</p>
              </div>
              <div>
                <h4 style={{ color: 'var(--accent)', fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '12px' }}>CONTACT INFO</h4>
                <p style={{ fontSize: '0.875rem', opacity: 0.6, lineHeight: 1.6, margin: 0 }}>hello@avajo.com<br/>+91 98765 43210</p>
              </div>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="glass col-span-6" 
            style={{ padding: 'clamp(32px, 6vw, 64px)', borderRadius: 'clamp(24px, 5vw, 40px)', background: 'rgba(15, 15, 15, 0.6)', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(40px)' }}
          >
            <form onSubmit={e => e.preventDefault()} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>Your Name</label>
                <input type="text" placeholder="Full Name" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', padding: '16px 20px', borderRadius: '12px', color: '#fff' }} />
              </div>
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>Email Address</label>
                <input type="email" placeholder="you@example.com" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', padding: '16px 20px', borderRadius: '12px', color: '#fff' }} />
              </div>
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>Your Message</label>
                <textarea rows="4" placeholder="How can we help you?" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', padding: '16px 20px', borderRadius: '12px', color: '#fff', resize: 'none' }}></textarea>
              </div>
              <button type="submit" className="btn btn-accent" style={{ padding: '18px', borderRadius: '12px', fontSize: '0.875rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', marginTop: '12px' }}>Send Message</button>
            </form>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default Contact;
