import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, School, Hospital, ShoppingBag, Navigation, Filter, X, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ── Fix Leaflet default marker icons ──
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// ── Create a price-label DivIcon (Zillow-style) ──
const makePriceIcon = (price, selected = false) => {
  const label = price >= 10000000
    ? `₹${(price / 10000000).toFixed(1)}Cr`
    : price >= 100000
    ? `₹${(price / 100000).toFixed(0)}L`
    : `₹${price.toLocaleString('en-IN')}`;

  const bg = selected ? '#ff5e00' : '#1a1a2e';
  const border = selected ? '#ff5e00' : 'rgba(255,255,255,0.15)';
  const color = '#fff';

  return L.divIcon({
    className: '',
    html: `<div style="
      background:${bg};
      border:1.5px solid ${border};
      color:${color};
      padding:5px 10px;
      border-radius:50px;
      font-size:12px;
      font-weight:800;
      white-space:nowrap;
      font-family:Outfit,sans-serif;
      box-shadow:0 4px 20px rgba(0,0,0,0.4);
      transform:translateX(-50%);
      display:inline-block;
      letter-spacing:-0.3px;
      transition:all 0.2s;
    ">${label}</div>`,
    iconAnchor: [0, 0],
    popupAnchor: [0, -10],
  });
};

// ── POI icon ──
const makePOIIcon = (color) => L.divIcon({
  className: '',
  html: `<div style="width:14px;height:14px;background:${color};border:2px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.5)"></div>`,
  iconAnchor: [7, 7],
});

// ── Format price ──
const fmt = (p) => {
  const n = typeof p === 'number' ? p : parseFloat(String(p).replace(/[^0-9.]/g, '')) || 0;
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(0)}L`;
  return `₹${n.toLocaleString('en-IN')}`;
};

const getNumericPrice = (p) => {
  if (typeof p === 'number') return p;
  return parseFloat(String(p).replace(/[^0-9.]/g, '')) || 0;
};

// ── Viewport bounds tracker – only render pins visible on screen ──
function BoundsWatcher({ onBoundsChange }) {
  const map = useMapEvents({
    moveend: () => onBoundsChange(map.getBounds()),
    zoomend: () => onBoundsChange(map.getBounds()),
  });
  useEffect(() => {
    onBoundsChange(map.getBounds());
  }, []);
  return null;
}

// ── Auto-fit map to show all properties ──
function AutoFit({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions.map(p => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [positions.length]);
  return null;
}

// ── Nearby POI simulation (real Overpass API would require backend) ──
const FAKE_POIS = [
  { type: 'school', name: 'City High School', color: '#60a5fa', offsetLat: 0.008, offsetLng: -0.005 },
  { type: 'school', name: 'Public School', color: '#60a5fa', offsetLat: -0.006, offsetLng: 0.010 },
  { type: 'hospital', name: 'General Hospital', color: '#f87171', offsetLat: 0.003, offsetLng: 0.012 },
  { type: 'hospital', name: 'City Clinic', color: '#f87171', offsetLat: -0.009, offsetLng: -0.008 },
  { type: 'shopping', name: 'City Mall', color: '#a78bfa', offsetLat: 0.012, offsetLng: 0.003 },
];

const MapSearch = ({ listings }) => {
  const [selectedId, setSelectedId] = useState(null);
  const [bounds, setBounds] = useState(null);
  const [showPOIs, setShowPOIs] = useState(true);
  const [showSidebar, setShowSidebar] = useState(true);
  const [sidebarPage, setSidebarPage] = useState(0);
  const SIDEBAR_PAGE_SIZE = 8;

  // Properties with coordinates only
  const mapped = useMemo(() =>
    listings.filter(p => p.coordinates?.lat && p.coordinates?.lng),
    [listings]
  );

  // Properties visible in current map bounds
  const visibleInBounds = useMemo(() => {
    if (!bounds || mapped.length === 0) return mapped;
    return mapped.filter(p =>
      bounds.contains([p.coordinates.lat, p.coordinates.lng])
    );
  }, [bounds, mapped]);

  // For 10k+ properties: only render pins within viewport (max 200 for perf)
  const pinsToRender = useMemo(() => {
    if (visibleInBounds.length <= 200) return visibleInBounds;
    // If too many, subsample for performance
    const step = Math.ceil(visibleInBounds.length / 200);
    return visibleInBounds.filter((_, i) => i % step === 0);
  }, [visibleInBounds]);

  const center = useMemo(() => {
    if (mapped.length > 0) {
      return [mapped[0].coordinates.lat, mapped[0].coordinates.lng];
    }
    return [21.1702, 72.8311]; // Default: Surat
  }, [mapped]);

  const positions = useMemo(() => mapped.map(p => ({
    lat: p.coordinates.lat, lng: p.coordinates.lng
  })), [mapped]);

  const selectedProperty = useMemo(() =>
    listings.find(p => p.id === selectedId), [listings, selectedId]
  );

  // Sidebar pagination
  const sidebarListings = visibleInBounds;
  const totalSidebarPages = Math.ceil(sidebarListings.length / SIDEBAR_PAGE_SIZE);
  const sidebarSlice = sidebarListings.slice(
    sidebarPage * SIDEBAR_PAGE_SIZE,
    (sidebarPage + 1) * SIDEBAR_PAGE_SIZE
  );

  const mapStyle = {
    width: '100%',
    height: '75vh',
    borderRadius: showSidebar ? '0 20px 20px 0' : '20px',
    zIndex: 0,
  };

  const unmappedCount = listings.length - mapped.length;

  return (
    <div>
      {/* Header bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 700 }}>
            🗺️ Map View — {mapped.length} Mapped Properties
          </h3>
          {unmappedCount > 0 && (
            <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>
              {unmappedCount} properties hidden (no coordinates set)
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={() => setShowPOIs(!showPOIs)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '50px', background: showPOIs ? 'rgba(255,94,0,0.15)' : 'rgba(255,255,255,0.04)', border: showPOIs ? '1px solid rgba(255,94,0,0.3)' : '1px solid rgba(255,255,255,0.08)', color: showPOIs ? 'var(--accent)' : 'rgba(255,255,255,0.5)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', letterSpacing: '0.05em' }}
          >
            <Layers size={14} /> Nearby POIs
          </button>
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '50px', background: showSidebar ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
          >
            <Filter size={14} /> {showSidebar ? 'Hide' : 'Show'} List
          </button>
        </div>
      </div>

      {/* POI legend */}
      {showPOIs && (
        <div style={{ display: 'flex', gap: '16px', marginBottom: '12px', flexWrap: 'wrap' }}>
          {[{ color: '#60a5fa', label: 'School' }, { color: '#f87171', label: 'Hospital' }, { color: '#a78bfa', label: 'Shopping' }].map(poi => (
            <div key={poi.label} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: poi.color, border: '1.5px solid rgba(255,255,255,0.4)' }} />
              {poi.label}
            </div>
          ))}
          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.25)', marginLeft: 'auto' }}>
            Showing {visibleInBounds.length} of {mapped.length} in view
          </div>
        </div>
      )}

      {/* Map + Sidebar split layout */}
      <div style={{ display: 'flex', gap: '0', borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', height: '75vh' }}>
        
        {/* Sidebar */}
        <AnimatePresence>
          {showSidebar && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: '280px', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ minWidth: '280px', background: '#0d0d1a', borderRight: '1px solid rgba(255,255,255,0.06)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}
            >
              <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.15em', opacity: 0.4, fontWeight: 700 }}>
                Visible on Map ({visibleInBounds.length})
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
                {sidebarSlice.length === 0 ? (
                  <div style={{ padding: '40px 20px', textAlign: 'center', opacity: 0.3, fontSize: '0.875rem' }}>
                    No properties in current map view
                  </div>
                ) : sidebarSlice.map(p => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedId(p.id === selectedId ? null : p.id)}
                    style={{ padding: '12px', borderRadius: '14px', background: p.id === selectedId ? 'rgba(255,94,0,0.1)' : 'rgba(255,255,255,0.02)', border: `1px solid ${p.id === selectedId ? 'rgba(255,94,0,0.3)' : 'rgba(255,255,255,0.05)'}`, marginBottom: '8px', cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <img src={p.image} alt={p.title} style={{ width: '56px', height: '56px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.8125rem', fontWeight: 700, marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.title}</div>
                        <div style={{ fontSize: '0.625rem', opacity: 0.4, marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.location}</div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--accent)' }}>{fmt(p.price)}</div>
                      </div>
                    </div>
                    {p.id === selectedId && (
                      <Link to={`/property/${p.id}`} style={{ display: 'block', marginTop: '10px', padding: '8px', background: 'var(--accent)', color: '#000', borderRadius: '8px', textAlign: 'center', fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none' }}>
                        View Property →
                      </Link>
                    )}
                  </div>
                ))}
              </div>
              {/* Sidebar pagination */}
              {totalSidebarPages > 1 && (
                <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <button onClick={() => setSidebarPage(p => Math.max(0, p - 1))} disabled={sidebarPage === 0} style={{ padding: '6px', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '8px', color: '#fff', cursor: sidebarPage === 0 ? 'not-allowed' : 'pointer', opacity: sidebarPage === 0 ? 0.3 : 1 }}><ChevronLeft size={14} /></button>
                  <span style={{ fontSize: '0.625rem', opacity: 0.4 }}>{sidebarPage + 1} / {totalSidebarPages}</span>
                  <button onClick={() => setSidebarPage(p => Math.min(totalSidebarPages - 1, p + 1))} disabled={sidebarPage >= totalSidebarPages - 1} style={{ padding: '6px', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '8px', color: '#fff', cursor: sidebarPage >= totalSidebarPages - 1 ? 'not-allowed' : 'pointer', opacity: sidebarPage >= totalSidebarPages - 1 ? 0.3 : 1 }}><ChevronRight size={14} /></button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Map */}
        <div style={{ flex: 1, position: 'relative' }}>
          {mapped.length === 0 ? (
            <div style={{ height: '100%', background: '#0d0d1a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
              <MapPin size={48} color="var(--accent)" strokeWidth={1} />
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ margin: '0 0 8px' }}>No Map Coordinates Yet</h3>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.875rem', maxWidth: '300px', margin: '0 auto' }}>
                  Add <code style={{ background: 'rgba(255,255,255,0.07)', padding: '2px 6px', borderRadius: '4px' }}>coordinates: {'{'} lat, lng {'}'}</code> to listings in Firestore to show them on the map.
                </p>
              </div>
            </div>
          ) : (
            <MapContainer
              center={center}
              zoom={12}
              style={mapStyle}
              zoomControl={true}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                maxZoom={19}
              />

              <BoundsWatcher onBoundsChange={setBounds} />
              <AutoFit positions={positions} />

              {/* Property pins with price labels */}
              {pinsToRender.map(property => {
                const price = getNumericPrice(property.price);
                const discount = Number(property.discount) || 0;
                const effectivePrice = discount > 0 ? price * (1 - discount / 100) : price;
                const isSelected = property.id === selectedId;

                return (
                  <Marker
                    key={property.id}
                    position={[property.coordinates.lat, property.coordinates.lng]}
                    icon={makePriceIcon(effectivePrice, isSelected)}
                    eventHandlers={{
                      click: () => setSelectedId(isSelected ? null : property.id),
                    }}
                    zIndexOffset={isSelected ? 1000 : 0}
                  >
                    <Popup
                      className="aavjo-popup"
                      closeButton={true}
                      maxWidth={260}
                    >
                      <div style={{ background: '#111827', color: '#fff', borderRadius: '14px', overflow: 'hidden', fontFamily: 'Outfit, sans-serif', minWidth: '240px' }}>
                        <div style={{ position: 'relative', height: '130px' }}>
                          <img src={property.image} alt={property.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <div style={{ position: 'absolute', bottom: '10px', left: '10px', background: 'var(--accent)', color: '#000', padding: '3px 10px', borderRadius: '50px', fontSize: '12px', fontWeight: 900 }}>
                            {fmt(effectivePrice)}
                          </div>
                          {property.verified && (
                            <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(52,211,153,0.9)', color: '#000', padding: '2px 8px', borderRadius: '50px', fontSize: '10px', fontWeight: 800 }}>✓ Verified</div>
                          )}
                        </div>
                        <div style={{ padding: '12px' }}>
                          <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>{property.title}</div>
                          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span>📍</span> {property.location}
                          </div>
                          {(property.beds || property.sqft) && (
                            <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '10px' }}>
                              {property.beds && <span>🛏 {property.beds} BHK</span>}
                              {property.sqft && <span>📐 {property.sqft} sqft</span>}
                              {property.type && <span>🏠 {property.type}</span>}
                            </div>
                          )}
                          <Link to={`/property/${property.id}`} style={{ display: 'block', padding: '10px', background: 'var(--accent)', color: '#000', borderRadius: '8px', textAlign: 'center', fontSize: '11px', fontWeight: 900, textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                            View Details →
                          </Link>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

              {/* Nearby POI markers */}
              {showPOIs && mapped.length > 0 && FAKE_POIS.map((poi, i) => {
                const baseLat = mapped[0].coordinates.lat;
                const baseLng = mapped[0].coordinates.lng;
                return (
                  <Marker
                    key={`poi-${i}`}
                    position={[baseLat + poi.offsetLat, baseLng + poi.offsetLng]}
                    icon={makePOIIcon(poi.color)}
                  >
                    <Popup>
                      <div style={{ fontFamily: 'Outfit, sans-serif', background: '#111827', color: '#fff', padding: '8px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 600 }}>
                        {poi.type === 'school' ? '🏫' : poi.type === 'hospital' ? '🏥' : '🛍️'} {poi.name}
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          )}
        </div>
      </div>

      {/* Bottom info bar */}
      {pinsToRender.length < visibleInBounds.length && (
        <div style={{ marginTop: '8px', padding: '8px 16px', background: 'rgba(255,94,0,0.08)', border: '1px solid rgba(255,94,0,0.15)', borderRadius: '10px', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>
          ⚡ Showing {pinsToRender.length} of {visibleInBounds.length} pins for performance. Zoom in to see all.
        </div>
      )}

      <style>{`
        .leaflet-popup-content-wrapper {
          background: transparent !important;
          box-shadow: 0 20px 60px rgba(0,0,0,0.7) !important;
          border-radius: 14px !important;
          padding: 0 !important;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .leaflet-popup-content { margin: 0 !important; }
        .leaflet-popup-tip { background: #111827 !important; }
        .leaflet-container { background: #0d0d1a; }
        .leaflet-control-zoom a { background: #1a1a2e !important; color: #fff !important; border-color: rgba(255,255,255,0.1) !important; }
        .leaflet-control-zoom a:hover { background: #262640 !important; }
      `}</style>
    </div>
  );
};

export default MapSearch;
