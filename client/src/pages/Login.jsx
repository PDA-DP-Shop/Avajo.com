import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, db } from '../firebase.config';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowUpRight, Mail, Lock, User, Briefcase, Home as HomeIcon } from 'lucide-react';

const Login = () => {
  const { user } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('customer'); // customer or seller
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    // Handle role from query params
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role');
    if (roleParam === 'seller' || roleParam === 'customer') {
      setRole(roleParam);
    }

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Update or create user doc with current selected role
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        role: role,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        await updateProfile(user, { displayName: name });
        
        // Save user role and subscription to Firestore
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name,
          email,
          role,
          subscription: 'free',
          createdAt: new Date().toISOString()
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page" style={{ 
      minHeight: '100vh', 
      background: 'var(--bg-color)', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '2rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Decor */}
      <div style={{ position: 'absolute', top: '10%', left: '-5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(255,94,0,0.05) 0%, rgba(0,0,0,0) 70%)', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '-5%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0) 70%)', zIndex: 0 }} />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="glass"
        style={{ 
          width: '100%', 
          maxWidth: '500px', 
          padding: isMobile ? '32px 24px' : '48px', 
          borderRadius: 'clamp(24px, 5vw, 40px)', 
          position: 'relative', 
          zIndex: 10,
          border: '1px solid rgba(255,255,255,0.05)',
          background: 'rgba(15, 15, 15, 0.7)',
          backdropFilter: 'blur(30px)'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 'clamp(32px, 8vw, 48px)' }}>
          <h2 style={{ fontSize: 'clamp(2rem, 8vw, 3rem)', textTransform: 'uppercase', letterSpacing: '-0.04em', lineHeight: 1, marginBottom: '1rem' }}>
            {isLogin ? 'Welcome' : 'Join'} <br/>
            <span style={{ color: 'var(--accent)' }}>Avajo</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            {isLogin ? 'Welcome back. Sign in to your account.' : 'Create your account and start browsing properties.'}
          </p>
        </div>

        {error && (
          <div style={{ padding: '12px', background: 'rgba(255,0,0,0.1)', border: '1px solid rgba(255,0,0,0.2)', color: '#ff4d4d', borderRadius: '12px', marginBottom: '24px', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '10px' }}>
            <button 
              type="button"
              onClick={() => setRole('customer')}
              style={{ 
                flex: 1, padding: isMobile ? '10px' : '12px', borderRadius: '16px', border: '1px solid',
                borderColor: role === 'customer' ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                background: role === 'customer' ? 'rgba(255,94,0,0.1)' : 'transparent',
                color: role === 'customer' ? 'var(--accent)' : 'var(--text-muted)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', transition: 'all 0.3s'
              }}
            >
              <HomeIcon size={18} />
              <span style={{ fontSize: '0.625rem', fontWeight: 600, textTransform: 'uppercase' }}>Buyer</span>
            </button>
            <button 
              type="button"
              onClick={() => setRole('seller')}
              style={{ 
                flex: 1, padding: isMobile ? '10px' : '12px', borderRadius: '16px', border: '1px solid',
                borderColor: role === 'seller' ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                background: role === 'seller' ? 'rgba(255,94,0,0.1)' : 'transparent',
                color: role === 'seller' ? 'var(--accent)' : 'var(--text-muted)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', transition: 'all 0.3s'
              }}
            >
              <Briefcase size={18} />
              <span style={{ fontSize: '0.625rem', fontWeight: 600, textTransform: 'uppercase' }}>Seller</span>
            </button>
          </div>

          {!isLogin && (
            <div className="input-group" style={{ position: 'relative' }}>
              <User size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
              <input 
                type="text" 
                placeholder="Full Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', padding: '16px 16px 16px 52px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', color: '#fff', fontSize: '1rem' }}
              />
            </div>
          )}

          <div className="input-group" style={{ position: 'relative' }}>
            <Mail size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
            <input 
              type="email" 
              placeholder="Email Address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', padding: '16px 16px 16px 52px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', color: '#fff', fontSize: '1rem' }}
            />
          </div>

          <div className="input-group" style={{ position: 'relative' }}>
            <Lock size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
            <input 
              type="password" 
              placeholder="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '16px 16px 16px 52px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', color: '#fff', fontSize: '1rem' }}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn btn-accent" 
            style={{ 
              width: '100%', padding: '18px', borderRadius: '16px', fontSize: '1.125rem', marginTop: '10px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
            }}
          >
            {loading ? 'Processing...' : (isLogin ? 'Login to Portal' : 'Create Account')}
            {!loading && <ArrowUpRight size={20} />}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', margin: '24px 0', opacity: 0.3 }}>
          <div style={{ flex: 1, height: '1px', background: '#fff' }} />
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Or continue with</span>
          <div style={{ flex: 1, height: '1px', background: '#fff' }} />
        </div>

        <button 
          onClick={handleGoogleAuth}
          disabled={loading}
          style={{ 
            width: '100%', padding: '16px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.03)', color: '#fff', fontSize: '1rem', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', transition: 'all 0.3s'
          }}
          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: '20px' }} />
          Continue with Google
        </button>

        <div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.875rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
          </span>{' '}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            style={{ background: 'none', border: 'none', color: 'var(--accent)', fontWeight: 600, cursor: 'pointer', padding: 0 }}
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </div>
      </motion.div>

      {/* Side Content */}
      <div className="hidden-mobile" style={{ position: 'absolute', top: '50%', right: '10%', transform: 'translateY(-50%)', maxWidth: '400px', pointerEvents: 'none' }}>
        <h3 className="text-outline" style={{ fontSize: '8rem', lineHeight: 1, marginBottom: '2rem', opacity: 0.1 }}>01</h3>
        <p style={{ fontSize: '1.5rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
          Authentication <br/> of the <br/> <span style={{ color: '#fff' }}>extraordinary</span>.
        </p>
      </div>
    </div>
  );
};

export default Login;
