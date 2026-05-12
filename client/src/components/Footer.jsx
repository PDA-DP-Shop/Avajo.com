import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { 
  Instagram, 
  Twitter, 
  Linkedin, 
  ArrowUp, 
  ShieldCheck,
  Globe,
  Mail,
  Navigation
} from 'lucide-react';

const Footer = () => {
  const { user, userRole } = useAuth();
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer style={{ background: '#080808', borderTop: '1px solid rgba(255,255,255,0.03)', position: 'relative', overflow: 'hidden' }}>
      <div className="container" style={{ paddingTop: 'clamp(60px, 8vw, 100px)', paddingBottom: 'clamp(40px, 6vw, 60px)' }}>
        
        {/* EDITORIAL NAV GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : '1.5fr 1fr 1fr 1fr', gap: isMobile ? '32px' : '48px', marginBottom: '80px' }}>
           
           {/* BRAND IDENTITY */}
           <div style={{ gridColumn: isMobile ? 'span 2' : 'auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-0.02em', color: '#fff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '16px' }}>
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
                <span style={{ display: 'flex', alignItems: 'center', color: '#fff' }}>
                  AVAJO<span style={{ color: 'var(--accent)', fontSize: 'inherit', fontWeight: 'inherit' }}>.COM</span>
                </span>
              </Link>
              <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6, maxWidth: '280px', fontWeight: 300 }}>
                Find your perfect home in India. We connect buyers, sellers, and renters with the best properties.
              </p>
              <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
                 {[Instagram, Twitter, Linkedin].map((Icon, i) => (
                   <motion.a key={i} href="#" whileHover={{ color: 'var(--accent)', y: -2 }} style={{ color: 'rgba(255,255,255,0.2)', transition: 'all 0.3s' }}>
                      <Icon size={18} strokeWidth={1.5} />
                   </motion.a>
                 ))}
              </div>
           </div>

           {/* NAV COL 1 */}
           <div>
              <h4 style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.2)', marginBottom: '32px' }}>Directory</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {[
                    { label: 'Membership Plans', path: '/plans' },
                    { label: 'Browse Listings', path: '/listings' },
                    { label: 'Sell Property', path: '/plans' },
                    { label: 'User Dashboard', path: '/dashboard' }
                  ].map((link, i) => (
                    <Link key={i} to={link.path} style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', transition: 'all 0.3s', fontWeight: 300 }} onMouseOver={(e) => e.target.style.color = '#fff'} onMouseOut={(e) => e.target.style.color = 'rgba(255,255,255,0.5)'}>
                      {link.label}
                    </Link>
                  ))}
              </div>
           </div>

           {/* NAV COL 2 */}
           <div>
              <h4 style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.2)', marginBottom: '32px' }}>Legals</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                 {[
                    { label: 'Privacy Policy', path: '/privacy' },
                    { label: 'Terms of Service', path: '/terms' },
                    { label: 'Cookie Settings', path: '/cookies' },
                    { label: 'Support Center', path: '/support' }
                 ].map((link, i) => (
                   <Link key={i} to={link.path} style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', transition: 'all 0.3s', fontWeight: 300 }} onMouseOver={(e) => e.target.style.color = '#fff'} onMouseOut={(e) => e.target.style.color = 'rgba(255,255,255,0.5)'}>
                     {link.label}
                   </Link>
                 ))}
              </div>
           </div>

           {/* CONTACT INFO */}
           <div style={{ gridColumn: isMobile ? 'span 2' : 'auto' }}>
              <h4 style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.2)', marginBottom: '32px' }}>Contact Us</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', fontSize: '0.8125rem', color: 'rgba(255,255,255,0.4)', fontWeight: 300, lineHeight: 1.6 }}>
                 <p style={{ margin: 0 }}>BKC, Mumbai,<br/>Maharashtra 400051</p>
                 <a href="mailto:archive@avajo.re" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>archive@avajo.re</a>
                 
                 <Link to="/contact" className="glass" style={{ 
                    padding: '12px 20px', 
                    borderRadius: '12px', 
                    fontSize: '0.625rem', 
                    color: '#fff', 
                    textDecoration: 'none', 
                    textTransform: 'uppercase', 
                    letterSpacing: '0.15em', 
                    fontWeight: 700,
                    border: '1px solid rgba(255,255,255,0.05)',
                    background: 'rgba(255,255,255,0.01)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: 'max-content',
                    marginTop: '8px'
                 }}>
                    <Mail size={12} color="var(--accent)" />
                    Send a Message
                 </Link>
              </div>
           </div>
        </div>

        {/* BOTTOM NAV BAR */}
        <div style={{ padding: '32px 0 0', borderTop: '1px solid rgba(255,255,255,0.03)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              <div style={{ fontSize: '0.625rem', color: 'rgba(255,255,255,0.2)', letterSpacing: '0.1em' }}>
                &copy; {currentYear} AVAJO ESTATE AGENTS. ALL RIGHTS RESERVED.
              </div>
              <div style={{ height: '12px', width: '1px', background: 'rgba(255,255,255,0.05)', display: isMobile ? 'none' : 'block' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                 <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#25d366' }} />
                 <span style={{ fontSize: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.2em', opacity: 0.5 }}>System Online</span>
              </div>
           </div>

           <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: 0.2 }}>
                 <ShieldCheck size={14} />
                 <span style={{ fontSize: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.3em' }}>Secured Connection</span>
              </div>
              
              <motion.button 
                onClick={scrollToTop}
                whileHover={{ y: -4, background: 'rgba(255,255,255,0.05)' }}
                style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 600 }}
              >
                Top <ArrowUp size={14} />
              </motion.button>
           </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
