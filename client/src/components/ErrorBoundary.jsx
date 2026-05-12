import React from 'react';
import { Home, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Critical System Failure:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          minHeight: '100vh', 
          background: '#050505', 
          color: '#fff', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          padding: '24px',
          textAlign: 'center',
          fontFamily: "'Outfit', sans-serif"
        }}>
          <div style={{ 
            padding: '40px', 
            borderRadius: '32px', 
            background: 'rgba(255,100,0,0.02)', 
            border: '1px solid rgba(255,100,0,0.1)',
            maxWidth: '500px'
          }}>
            <h1 className="text-outline" style={{ fontSize: '3rem', marginBottom: '24px' }}>SYSTEM <br/> BYPASSED.</h1>
            <p style={{ opacity: 0.4, fontSize: '0.9rem', marginBottom: '32px', lineHeight: 1.6 }}>
              A critical architectural anomaly has occurred. Our secondary containment grid is active. 
              The archive interface has been temporarily restricted.
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
              <button 
                onClick={() => window.location.reload()} 
                style={{ 
                  padding: '16px 32px', 
                  borderRadius: '50px', 
                  background: 'var(--accent)', 
                  color: '#fff', 
                  border: 'none', 
                  fontWeight: 800, 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.1em',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer'
                }}
              >
                <RefreshCw size={18} /> Reinitialize
              </button>
              <button 
                onClick={() => window.location.href = '/'} 
                style={{ 
                  padding: '16px 32px', 
                  borderRadius: '50px', 
                  background: 'rgba(255,255,255,0.03)', 
                  color: '#fff', 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  fontWeight: 800, 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.1em',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer'
                }}
              >
                <Home size={18} /> Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
