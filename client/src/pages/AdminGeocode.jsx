import React, { useState, useEffect } from 'react';
import { db } from '../firebase.config';
import { collection, getDocs, updateDoc, doc, query, orderBy } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { MapPin, CheckCircle, AlertCircle, RefreshCw, Navigation } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// Geocode a string using OpenStreetMap Nominatim (free, no API key)
const geocodeAddress = async (address, city) => {
  const q = [address, city].filter(Boolean).join(', ');
  if (!q.trim()) return null;
  try {
    await new Promise(r => setTimeout(r, 1200)); // Respect Nominatim rate limit (1 req/sec)
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=in`,
      { headers: { 'Accept-Language': 'en', 'User-Agent': 'Avajo/1.0' } }
    );
    const data = await res.json();
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), displayName: data[0].display_name };
    }
    return null;
  } catch {
    return null;
  }
};

const AdminGeocode = () => {
  const { userRole } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState({});
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (userRole && userRole !== 'owner') {
      navigate('/dashboard');
    }
  }, [userRole]);

  useEffect(() => {
    const load = async () => {
      const snap = await getDocs(query(collection(db, 'listings'), orderBy('createdAt', 'desc')));
      setListings(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    };
    load();
  }, []);

  const unmapped = listings.filter(p => !p.coordinates?.lat);
  const already = listings.filter(p => p.coordinates?.lat);

  const runGeocodeAll = async () => {
    setRunning(true);
    setProgress(0);
    const total = unmapped.length;
    
    for (let i = 0; i < unmapped.length; i++) {
      const p = unmapped[i];
      setResults(prev => ({ ...prev, [p.id]: { status: 'geocoding', title: p.title } }));
      
      const coords = await geocodeAddress(p.address || '', p.location || '');
      
      if (coords) {
        try {
          await updateDoc(doc(db, 'listings', p.id), {
            coordinates: { lat: coords.lat, lng: coords.lng }
          });
          setResults(prev => ({ ...prev, [p.id]: { status: 'success', title: p.title, coords, displayName: coords.displayName } }));
        } catch (err) {
          setResults(prev => ({ ...prev, [p.id]: { status: 'error', title: p.title, error: err.message } }));
        }
      } else {
        setResults(prev => ({ ...prev, [p.id]: { status: 'notFound', title: p.title } }));
      }
      
      setProgress(Math.round(((i + 1) / total) * 100));
    }
    
    setRunning(false);
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: 'rgba(255,255,255,0.4)' }}>Loading listings...</div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ minHeight: '100vh', background: '#050505', color: '#fff', padding: 'clamp(80px, 12vw, 140px) clamp(20px, 5vw, 100px) 80px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ padding: '10px', background: 'rgba(255,94,0,0.1)', borderRadius: '14px' }}>
              <Navigation size={24} color="var(--accent)" />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.75rem', letterSpacing: '-0.03em' }}>Bulk Geocode Listings</h1>
              <p style={{ margin: '4px 0 0', fontSize: '0.875rem', color: 'rgba(255,255,255,0.4)' }}>Auto-assign map coordinates to all listings using OpenStreetMap (free)</p>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ padding: '16px 24px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{listings.length}</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.4 }}>Total Listings</div>
            </div>
            <div style={{ padding: '16px 24px', borderRadius: '14px', background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.15)' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#4ade80' }}>{already.length}</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.4 }}>Already Mapped</div>
            </div>
            <div style={{ padding: '16px 24px', borderRadius: '14px', background: 'rgba(255,94,0,0.05)', border: '1px solid rgba(255,94,0,0.15)' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent)' }}>{unmapped.length}</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.4 }}>Need Geocoding</div>
            </div>
          </div>
        </div>

        {/* Action button */}
        {unmapped.length > 0 ? (
          <div style={{ marginBottom: '32px' }}>
            <button
              onClick={runGeocodeAll}
              disabled={running}
              style={{ padding: '16px 40px', borderRadius: '50px', background: running ? 'rgba(255,94,0,0.3)' : 'var(--accent)', color: '#000', fontWeight: 800, fontSize: '0.875rem', border: 'none', cursor: running ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '10px', letterSpacing: '0.05em', textTransform: 'uppercase' }}
            >
              {running ? <><RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> Geocoding {progress}%...</> : <><MapPin size={16} /> Geocode All {unmapped.length} Listings</>}
            </button>
            {running && (
              <div style={{ marginTop: '12px', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', maxWidth: '400px' }}>
                <motion.div animate={{ width: `${progress}%` }} style={{ height: '100%', background: 'var(--accent)', borderRadius: '4px' }} />
              </div>
            )}
            <p style={{ marginTop: '12px', fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>
              ⚠️ Takes ~{unmapped.length}s (Nominatim rate limit: 1 request/second). Do not close this page.
            </p>
          </div>
        ) : (
          <div style={{ padding: '24px', background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.15)', borderRadius: '16px', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <CheckCircle size={20} color="#4ade80" />
            <span style={{ color: '#4ade80', fontWeight: 600 }}>All listings are already geocoded! 🎉</span>
          </div>
        )}

        {/* Results */}
        {Object.keys(results).length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.5, margin: '0 0 16px' }}>Geocoding Results</h3>
            {Object.entries(results).map(([id, r]) => (
              <div key={id} style={{ padding: '16px 20px', borderRadius: '14px', background: r.status === 'success' ? 'rgba(74,222,128,0.05)' : r.status === 'geocoding' ? 'rgba(255,255,255,0.03)' : 'rgba(255,77,77,0.05)', border: `1px solid ${r.status === 'success' ? 'rgba(74,222,128,0.2)' : r.status === 'geocoding' ? 'rgba(255,255,255,0.06)' : 'rgba(255,77,77,0.2)'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '4px' }}>{r.title}</div>
                  {r.status === 'success' && <div style={{ fontSize: '0.75rem', color: '#4ade80' }}>✓ {r.coords.lat.toFixed(4)}, {r.coords.lng.toFixed(4)}</div>}
                  {r.status === 'notFound' && <div style={{ fontSize: '0.75rem', color: '#fb923c' }}>⚠ Not found — add a more specific address</div>}
                  {r.status === 'error' && <div style={{ fontSize: '0.75rem', color: '#f87171' }}>✗ Error: {r.error}</div>}
                  {r.status === 'geocoding' && <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>Resolving...</div>}
                </div>
                {r.status === 'success' && <CheckCircle size={18} color="#4ade80" style={{ flexShrink: 0 }} />}
                {r.status === 'notFound' && <AlertCircle size={18} color="#fb923c" style={{ flexShrink: 0 }} />}
              </div>
            ))}
          </div>
        )}

        {/* Already mapped */}
        {already.length > 0 && Object.keys(results).length === 0 && (
          <div>
            <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.4, margin: '0 0 16px' }}>Already on Map</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {already.map(p => (
                <div key={p.id} style={{ padding: '12px 16px', borderRadius: '12px', background: 'rgba(74,222,128,0.04)', border: '1px solid rgba(74,222,128,0.1)', display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{p.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#4ade80', opacity: 0.7 }}>{p.coordinates.lat.toFixed(4)}, {p.coordinates.lng.toFixed(4)}</div>
                  </div>
                  <CheckCircle size={16} color="#4ade80" style={{ flexShrink: 0, marginTop: '4px' }} />
                </div>
              ))}
            </div>
          </div>
        )}

        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    </motion.div>
  );
};

export default AdminGeocode;
