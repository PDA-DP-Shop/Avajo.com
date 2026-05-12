import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase.config';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(() => {
    return localStorage.getItem('avajo_user_role') || null;
  });
  const [subscription, setSubscription] = useState(() => {
    return localStorage.getItem('avajo_subscription') || 'free';
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeSnapshot = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setUserRole(null);
        setSubscription('free');
        localStorage.removeItem('avajo_user_role');
        localStorage.removeItem('avajo_subscription');
        if (unsubscribeSnapshot) unsubscribeSnapshot();
        setLoading(false);
        return;
      }

      setUser(currentUser);

      // Real-time snapshot of user data
      unsubscribeSnapshot = onSnapshot(doc(db, 'users', currentUser.uid), (doc) => {
        if (doc.exists()) {
          const userData = doc.data();
          const freshRole = userData.role;
          const freshSub = userData.subscription || 'free';
          
          setUserRole(freshRole);
          setSubscription(freshSub);
          
          localStorage.setItem('avajo_user_role', freshRole);
          localStorage.setItem('avajo_subscription', freshSub);
        } else {
          // If no doc exists yet, default to customer
          setUserRole('customer');
          setSubscription('free');
        }
        setLoading(false);
      }, (error) => {
        console.error("Auth Snapshot Error:", error);
        setLoading(false);
      });
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, []);

  const logout = async () => {
    localStorage.removeItem('avajo_user_role');
    localStorage.removeItem('avajo_subscription');
    await signOut(auth);
  };

  const value = {
    user,
    userRole,
    subscription,
    logout,
    loading,
    isPro: subscription === 'silver' || subscription === 'gold'
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div style={{ 
          height: '100vh', 
          width: '100vw', 
          background: '#050505', 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          justifyContent: 'center',
          color: '#ff5e00',
          gap: '24px'
        }}>
          <div className="loader-ring" style={{ width: '40px', height: '40px', border: '2px solid rgba(255,94,0,0.1)', borderTop: '2px solid #ff5e00', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <span style={{ fontSize: '0.875rem', letterSpacing: '0.3em', textTransform: 'uppercase', opacity: 0.6 }}>
            Entering Portal
          </span>
          <style>{`
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
          `}</style>
        </div>
      ) : children}
    </AuthContext.Provider>
  );
};
