import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Menu, X, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, userRole, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', checkMobile);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Listings', path: '/listings' },
    { name: 'Compare', path: '/compare' },
    { name: 'Services', path: '/services' },
    { name: 'Plans', path: '/plans' },
    { name: 'Contact', path: '/contact' }
  ];

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      {/* Scroll Progress Bar */}
      <motion.div
        style={{
          scaleX,
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'var(--accent)',
          transformOrigin: '0%',
          zIndex: 10001,
          boxShadow: '0 0 10px var(--accent)'
        }}
      />
      <div className="container nav-container" style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr auto' : '1fr auto 1fr', alignItems: 'center', gap: '20px' }}>
        <motion.div whileHover={{ scale: 1.02 }} style={{ display: 'flex', alignItems: 'center' }}>
          <Link to="/" className="logo" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img 
              src="/assets/ganpati_logo.png" 
              alt="Avajo Ganpati Logo" 
              style={{ 
                height: isMobile ? '32px' : '40px', 
                width: 'auto', 
                borderRadius: '8px',
                objectFit: 'contain'
              }} 
            />
            <span style={{ display: 'flex', alignItems: 'center', color: '#fff', fontSize: isMobile ? '1.125rem' : 'inherit' }}>
              AVAJO<span style={{ color: 'var(--accent)', fontSize: 'inherit', fontWeight: 'inherit' }}>.COM</span>
            </span>
          </Link>
        </motion.div>

        {/* Desktop Menu - Centered */}
        <div className="nav-links hidden-mobile" style={{ justifySelf: 'center' }}>
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.path} 
              className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', justifySelf: 'end' }}>
          {/* Submit Property button removed from Navbar as per request */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '12px', background: 'rgba(255,255,255,0.03)', padding: isMobile ? '4px' : '6px 6px 6px 16px', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#fff' }}>
                {!isMobile && (
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    {user.displayName?.split(' ')[0] || 'Member'}
                  </span>
                )}
                <div style={{ background: 'var(--accent)', padding: isMobile ? '10px' : '8px', borderRadius: '100%', display: 'flex', boxShadow: '0 10px 20px rgba(255, 94, 0, 0.2)' }}>
                  <User size={isMobile ? 14 : 16} />
                </div>
              </Link>
              {!isMobile && <div style={{ height: '24px', width: '1px', background: 'rgba(255,255,255,0.1)' }} />}
              <button 
                onClick={logout} 
                style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'color 0.3s', padding: isMobile ? '8px' : '0 10px 0 4px' }}
                onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
                onMouseOut={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
              >
                <LogOut size={isMobile ? 14 : 16} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-accent" style={{ padding: isMobile ? '8px 24px' : '10px 32px', borderRadius: '100px', fontSize: isMobile ? '0.6875rem' : '0.75rem', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
              Login
            </Link>
          )}
          <button 
            className="mobile-toggle visible-mobile" 
            style={{ color: '#fff' }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{ 
              position: 'fixed', inset: 0, width: '100%', height: '100vh', 
              background: 'rgba(5, 5, 5, 0.98)', backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)',
              zIndex: 9999, display: 'flex', flexDirection: 'column', paddingTop: '100px'
            }}
          >
            <button onClick={() => setMobileMenuOpen(false)} style={{ position: 'absolute', top: '24px', right: '24px', background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <X size={20} />
            </button>
            <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '24px', alignItems: 'center', textAlign: 'center' }}>
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.3 }}
                >
                  <Link 
                    to={link.path} 
                    className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                    style={{ fontSize: '1.25rem', display: 'block', padding: '12px 0', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 300 }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                </motion.div>
              ))}

              {user && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.3 }}
                  style={{ marginTop: '40px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '40px', width: '100%', maxWidth: '300px' }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                    <div style={{ background: 'var(--accent)', padding: '16px', borderRadius: '50%' }}>
                      <User size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.4 }}>Member Portal</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>{user.displayName || 'Member'}</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }} 
                    className="flex-btn" 
                    style={{ 
                      width: '100%', 
                      padding: '18px', 
                      fontSize: '0.875rem', 
                      background: 'rgba(255,255,255,0.03)', 
                      color: 'rgba(255,255,255,0.6)', 
                      border: '1px solid rgba(255,255,255,0.05)', 
                      borderRadius: '100px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      gap: '12px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em'
                    }}
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
