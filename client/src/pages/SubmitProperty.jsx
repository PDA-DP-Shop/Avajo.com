import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, MapPin, IndianRupee, Phone, MessageCircle, Home as HomeIcon,
  Bed, Bath, Square, Car, Calendar, ChevronRight, ChevronLeft,
  RefreshCw, Lock, Star, Crown, Building,
  X, Check, ArrowRight, Navigation, Activity, Plane
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase.config';
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc } from 'firebase/firestore';
import { useNavigate, Link, useParams } from 'react-router-dom';

// ── Plan config ─────────────────────────────────────────────────────────────
const PLAN_LEVELS = {
  free: 0,
  silver: 1,
  gold: 2,
  'real estate': 3,
  elite: 3,
};

const PLAN_LABELS = {
  free: { label: 'Free', color: '#64748b', icon: HomeIcon, maxPhotos: 5 },
  silver: { label: 'Silver', color: '#94a3b8', icon: Star, maxPhotos: 11 },
  gold: { label: 'Gold', color: '#f59e0b', icon: Crown, maxPhotos: 999 },
  'real estate': { label: 'Real Estate', color: '#8b5cf6', icon: Building, maxPhotos: 999 },
  elite: { label: 'Real Estate', color: '#8b5cf6', icon: Building, maxPhotos: 999 },
};

const AI_DESCRIPTIONS = (title, type, location, sqft, beds, amenities) => {
  const amen = amenities?.slice(0, 3).join(', ') || 'modern amenities';
  return [
    `Beautiful ${beds ? beds + ' BHK ' : ''}${type} in ${location}. Spanning ${sqft || 'spacious'} sqft, this property features ${amen}. Perfect for families looking for a comfortable home in a great neighborhood.`,
    `Stunning ${type} for sale in ${location}. This ${sqft || ''} sqft property offers ${beds ? beds + ' bedrooms' : 'spacious rooms'} and comes with ${amen}. A great investment opportunity in a prime location.`,
    `Prime ${type} in ${location}. Offering ${sqft ? sqft + ' sqft' : 'generous space'} with ${beds ? beds + ' BHK' : 'multiple rooms'}, this property is ideal for those who value quality living. Features include ${amen}.`,
  ];
};

// ── Nominatim geocoder ───────────────────────────────────────────────────────
const geocodeAddress = async (address, city) => {
  const q = [address, city].filter(Boolean).join(', ');
  if (!q.trim()) return null;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=in`,
      { headers: { 'Accept-Language': 'en', 'User-Agent': 'Avajo/1.0' } }
    );
    const data = await res.json();
    if (data?.[0]) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    return null;
  } catch { return null; }
};

// ── Locked field overlay ─────────────────────────────────────────────────────
const LockedField = ({ planNeeded }) => (
  <div style={{ position: 'relative', userSelect: 'none' }}>
    <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '10px', opacity: 0.4 }}>
      <Lock size={14} />
      <span style={{ fontSize: '0.8rem' }}>Upgrade to <strong>{planNeeded}</strong> to unlock this feature</span>
      <Link to="/plans" style={{ marginLeft: 'auto', fontSize: '0.7rem', color: 'var(--accent)', textDecoration: 'none', fontWeight: 700, whiteSpace: 'nowrap' }}>Upgrade →</Link>
    </div>
  </div>
);

const PROPERTY_TYPES = ['Flat', 'Bungalow', 'Villa', 'Penthouse', 'Row House', 'Plot', 'Shop', 'Office', 'Commercial', 'Tenement', 'Other'];
const AMENITIES_LIST = ['Parking', 'Lift', 'Garden', 'Gym', 'Swimming Pool', 'Security', 'Power Backup', 'Water Supply', 'Club House', 'Play Area', 'CCTV', 'WiFi', 'Furnished', 'Semi-Furnished', 'AC', 'Modular Kitchen'];

// ── Cloudinary config ──────────────────────────────────────────────────────────
const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

// ── Image compression helper ───────────────────────────────────────────────────
const compressImage = (file, maxSizeMB = 6, maxWidth = 1600, maxHeight = 1600) => {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const tryQualities = [0.8, 0.7, 0.6, 0.5];
        const tryBlob = (idx) => {
          if (idx >= tryQualities.length) {
            canvas.toBlob((blob) => {
              URL.revokeObjectURL(url);
              resolve(blob || file);
            }, 'image/jpeg', 0.5);
            return;
          }
          canvas.toBlob((blob) => {
            if (!blob) {
              URL.revokeObjectURL(url);
              resolve(file);
              return;
            }
            const sizeMB = blob.size / (1024 * 1024);
            if (sizeMB <= maxSizeMB) {
              URL.revokeObjectURL(url);
              resolve(blob);
            } else {
              tryBlob(idx + 1);
            }
          }, 'image/jpeg', tryQualities[idx]);
        };

        tryBlob(0);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(file);
      };
      img.src = url;
    } catch {
      resolve(file);
    }
  });
};

// ── Cloudinary upload helper ───────────────────────────────────────────────────
const uploadToCloudinary = async (file) => {
  if (!CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error('Cloudinary is not configured. Please set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Cloudinary upload failed (${res.status}): ${text || 'Unknown error'}`);
  }

  const data = await res.json();
  return {
    url: data.secure_url,
    publicId: data.public_id,
  };
};

// ── Main Component ─────────────────────────────────────────────────────────────
const SubmitProperty = () => {
  const { id } = useParams();
  const { user, subscription } = useAuth();
  const navigate = useNavigate();
  const originalPhotoPublicIdsRef = useRef(null);

  const sub = subscription || 'free';
  const planLevel = PLAN_LEVELS[sub] ?? 0;
  const planInfo = PLAN_LABELS[sub] || PLAN_LABELS.free;
  const maxPhotos = planInfo.maxPhotos;

  const isSilver = planLevel >= 1;
  const isGold = planLevel >= 2;
  const isRealEstate = planLevel >= 3;

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [masterIdx, setMasterIdx] = useState(0);
  const [descIdx, setDescIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const [form, setForm] = useState({
    title: '', price: '', type: 'Flat', listingType: 'Buy',
    location: '', address: '', description: '',
    beds: '', baths: '', sqft: '', parking: '', year: '2026',
    phone: '', whatsapp: '',
    tagline: '', themeColor: '#ff6400',
    amenities: [],
    yieldProjection: '7.8%', investmentGrade: 'A+',
    nearby: { hospital: '', school: '', metro: '', airport: '', railway: '' },
    lifestyle: [
      { title: 'Parking', desc: 'Reserved parking available' },
      { title: 'Security', desc: '24/7 security' },
    ],
    status: 'available',
    discount: '',
    photos: [],
    photoPublicIds: [],
  });

  // Load existing property for edit
  useEffect(() => {
    if (!id) return;
    getDoc(doc(db, 'listings', id)).then(snap => {
      if (snap.exists()) {
        const d = snap.data();
        setForm(prev => ({
          ...prev, ...d,
          price: String(d.price || ''),
          beds: String(d.stats?.beds || ''),
          baths: String(d.stats?.baths || ''),
          sqft: String(d.stats?.sqft || ''),
          parking: String(d.stats?.parking || ''),
          year: String(d.stats?.year || '2026'),
          amenities: Array.isArray(d.amenities) ? d.amenities : [],
          photos: Array.isArray(d.photos) ? d.photos : (d.image ? [d.image] : []),
          photoPublicIds: Array.isArray(d.photoPublicIds) ? d.photoPublicIds : [],
          nearby: d.nearby || { hospital: '', school: '', metro: '', airport: '', railway: '' },
          lifestyle: Array.isArray(d.lifestyle) ? d.lifestyle : prev.lifestyle,
          discount: String(d.discount || ''),
        }));
        originalPhotoPublicIdsRef.current = Array.isArray(d.photoPublicIds) ? d.photoPublicIds : [];
      }
    });
  }, [id]);

  const fc = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const toggleAmenity = (a) => {
    setForm(prev => ({
      ...prev,
      amenities: prev.amenities.includes(a)
        ? prev.amenities.filter(x => x !== a)
        : [...prev.amenities, a]
    }));
  };

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const total = form.photos.length + selectedFiles.length + files.length;
    if (total > maxPhotos) { alert(`Your ${planInfo.label} plan allows max ${maxPhotos} photos.`); return; }
    setSelectedFiles(prev => [
      ...prev,
      ...files.map(f => ({ file: f, preview: URL.createObjectURL(f) }))
    ]);
    e.target.value = '';
  };

  const removePhoto = (idx, isExisting) => {
    if (isExisting) {
      setForm(prev => ({
        ...prev,
        photos: prev.photos.filter((_, i) => i !== idx),
        photoPublicIds: Array.isArray(prev.photoPublicIds)
          ? prev.photoPublicIds.filter((_, i) => i !== idx)
          : [],
      }));
      if (masterIdx === idx) setMasterIdx(0);
    } else {
      const newFiles = [...selectedFiles];
      URL.revokeObjectURL(newFiles[idx].preview);
      newFiles.splice(idx, 1);
      setSelectedFiles(newFiles);
    }
  };

  const autoGenDesc = () => {
    const descs = AI_DESCRIPTIONS(form.title, form.type, form.location, form.sqft, form.beds, form.amenities);
    const next = (descIdx + 1) % descs.length;
    setDescIdx(next);
    setForm(prev => ({ ...prev, description: descs[next] }));
  };

  const handleSubmit = async () => {
    if (!user) return alert('Please log in first.');
    if (!form.title?.trim()) return alert('Property title is required.');
    if (!form.price) return alert('Price is required.');
    if (!form.location?.trim()) return alert('City / Location is required.');

    setLoading(true);
    setStatus('Saving...');

    try {
      setStatus('Getting map coordinates...');
      let coords = null;
      if (form.address || form.location) {
        coords = await geocodeAddress(form.address, form.location);
      }

      // Upload newly selected photos to Cloudinary and store permanent URLs
      let uploadedUrls = [];
      let uploadedPublicIds = [];
      if (selectedFiles.length > 0) {
        uploadedUrls = [];
        uploadedPublicIds = [];
        for (let i = 0; i < selectedFiles.length; i++) {
          const f = selectedFiles[i];
          setStatus(`Uploading photo ${i + 1} of ${selectedFiles.length}...`);
          const { url, publicId } = await uploadToCloudinary(f.file);
          uploadedUrls.push(url);
          if (publicId) uploadedPublicIds.push(publicId);
        }
      }

      const existingPhotoPublicIds = Array.isArray(form.photoPublicIds) ? form.photoPublicIds : [];
      const allImages = [
        ...form.photos,
        ...uploadedUrls
      ];
      const allPhotoPublicIds = [
        ...existingPhotoPublicIds,
        ...uploadedPublicIds
      ];

      const data = {
        ...form,
        userId: id ? form.userId : user.uid,
        sellerTier: id ? form.sellerTier : sub,
        price: Number(String(form.price).replace(/[^0-9.]/g, '')),
        discount: Number(form.discount) || 0,
        stats: {
          beds: Number(form.beds) || 0,
          baths: Number(form.baths) || 0,
          sqft: Number(form.sqft) || 0,
          parking: Number(form.parking) || 0,
          year: Number(form.year) || 2026,
        },
        photos: allImages,
        photoPublicIds: allPhotoPublicIds,
        image: allImages[masterIdx] || allImages[0] || '',
        updatedAt: serverTimestamp(),
        ...(coords ? { coordinates: coords } : {}),
      };

      setStatus('Submitting...');
      if (id) {
        await updateDoc(doc(db, 'listings', id), data);

        // Delete any Cloudinary images that were removed during edit
        const before = Array.isArray(originalPhotoPublicIdsRef.current)
          ? originalPhotoPublicIdsRef.current
          : [];
        const after = allPhotoPublicIds;
        const toDelete = before.filter(pid => pid && !after.includes(pid));
        if (toDelete.length) {
          try {
            await fetch('/api/delete-images', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ publicIds: toDelete }),
            });
          } catch (e) {
            console.error('Failed to delete Cloudinary images', e);
          }
        }
      } else {
        data.createdAt = serverTimestamp();
        await addDoc(collection(db, 'listings'), data);
      }

      setStatus('Done!');
      setSelectedFiles([]);
      navigate('/dashboard');
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── STEPS ─────────────────────────────────────────────────────────────────
  const STEPS = [
    { id: 'basic', label: 'Basic Info', emoji: '🏠' },
    { id: 'details', label: 'Details', emoji: '📐' },
    { id: 'location', label: 'Location', emoji: '📍' },
    ...(isSilver ? [{ id: 'contact', label: 'Contact', emoji: '📞' }] : []),
    ...(isGold   ? [{ id: 'premium', label: 'Premium', emoji: '✨' }] : []),
    { id: 'photos', label: 'Photos', emoji: '📸' },
  ];

  const validateStep = () => {
    const s = STEPS[step].id;
    if (s === 'basic') {
      if (!form.title?.trim()) return 'Please enter a property title.';
      if (!form.price) return 'Please enter the price.';
      if (!form.type) return 'Please select a property type.';
    }
    if (s === 'details') {
      if (!form.sqft) return 'Please enter the area in sqft.';
    }
    if (s === 'location') {
      if (!form.location?.trim()) return 'Please enter the city/location.';
    }
    if (s === 'contact') {
      if (!form.phone?.trim()) return 'Phone number is required for Silver and above.';
    }
    return null;
  };

  const goNext = () => {
    const err = validateStep();
    if (err) return alert(err);
    if (step < STEPS.length - 1) setStep(s => s + 1);
  };

  const colGap = isMobile ? '16px' : '20px';

  // ── Step renderers ──────────────────────────────────────────────────────────
  const renderStep = () => {
    const s = STEPS[step].id;

    if (s === 'basic') return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <Field label="Property Title *">
          <input name="title" value={form.title} onChange={fc} placeholder="e.g. Modern 3BHK Apartment in Bopal" style={inp} />
        </Field>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: colGap }}>
          <Field label="Sale Price (₹) *">
            <div style={{ position: 'relative' }}>
              <IndianRupee size={15} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
              <input name="price" value={form.price} onChange={fc} placeholder="e.g. 4500000" type="number" style={{ ...inp, paddingLeft: '40px' }} />
            </div>
          </Field>

          <Field label="Buy or Rent *">
            <div style={{ display: 'flex', gap: '10px' }}>
              {['Buy', 'Rent'].map(t => (
                <button key={t} type="button" onClick={() => setForm(p => ({ ...p, listingType: t }))}
                  style={{ flex: 1, padding: '12px', borderRadius: '12px', border: `1px solid ${form.listingType === t ? 'var(--accent)' : 'rgba(255,255,255,0.08)'}`, background: form.listingType === t ? 'rgba(255,94,0,0.1)' : 'transparent', color: form.listingType === t ? 'var(--accent)' : 'rgba(255,255,255,0.5)', fontWeight: 700, cursor: 'pointer', fontSize: '0.875rem' }}>
                  {t}
                </button>
              ))}
            </div>
          </Field>
        </div>

        <Field label="Property Type *">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {PROPERTY_TYPES.map(t => (
              <button key={t} type="button" onClick={() => setForm(p => ({ ...p, type: t }))}
                style={{ padding: '8px 16px', borderRadius: '50px', border: `1px solid ${form.type === t ? 'var(--accent)' : 'rgba(255,255,255,0.08)'}`, background: form.type === t ? 'rgba(255,94,0,0.1)' : 'rgba(255,255,255,0.03)', color: form.type === t ? 'var(--accent)' : 'rgba(255,255,255,0.5)', fontSize: '0.8rem', cursor: 'pointer', fontWeight: form.type === t ? 700 : 400 }}>
                {t}
              </button>
            ))}
          </div>
        </Field>

        {isSilver && (
          <Field label="One-line tagline (Silver+)">
            <input name="tagline" value={form.tagline} onChange={fc} placeholder="e.g. Spacious home with great city views" style={inp} />
          </Field>
        )}

        {!isSilver && <LockedField planNeeded="Silver" />}
      </div>
    );

    if (s === 'details') return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)', gap: colGap }}>
          {[
            { name: 'sqft', label: 'Area (sqft)', icon: Square, placeholder: '1200' },
            { name: 'beds', label: 'Bedrooms', icon: Bed, placeholder: '3' },
            { name: 'baths', label: 'Bathrooms', icon: Bath, placeholder: '2' },
            { name: 'parking', label: 'Parking', icon: Car, placeholder: '1' },
          ].map(f => (
            <Field key={f.name} label={f.label}>
              <div style={{ position: 'relative' }}>
                <f.icon size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.2)' }} />
                <input name={f.name} type="number" value={form[f.name]} onChange={fc} placeholder={f.placeholder} style={{ ...inp, paddingLeft: '36px' }} />
              </div>
            </Field>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: colGap }}>
          <Field label="Year Built">
            <div style={{ position: 'relative' }}>
              <Calendar size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.2)' }} />
              <input name="year" type="number" value={form.year} onChange={fc} placeholder="2024" style={{ ...inp, paddingLeft: '36px' }} />
            </div>
          </Field>
          <Field label="Property Status">
            <select name="status" value={form.status} onChange={fc} style={sel}>
              <option value="available">Available</option>
              <option value="under_construction">Under Construction</option>
              <option value="sold">Sold</option>
              <option value="rented">Rented</option>
            </select>
          </Field>
        </div>

        <Field label="Amenities (select all that apply)">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {AMENITIES_LIST.map(a => (
              <button key={a} type="button" onClick={() => toggleAmenity(a)}
                style={{ padding: '7px 14px', borderRadius: '50px', border: `1px solid ${form.amenities.includes(a) ? '#4ade80' : 'rgba(255,255,255,0.08)'}`, background: form.amenities.includes(a) ? 'rgba(74,222,128,0.1)' : 'rgba(255,255,255,0.02)', color: form.amenities.includes(a) ? '#4ade80' : 'rgba(255,255,255,0.45)', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                {form.amenities.includes(a) && <Check size={11} />} {a}
              </button>
            ))}
          </div>
        </Field>

        {isSilver && (
          <Field label="Discount (%)">
            <input name="discount" type="number" value={form.discount} onChange={fc} placeholder="e.g. 5 (leave blank for none)" style={inp} />
          </Field>
        )}
      </div>
    );

    if (s === 'location') return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: colGap }}>
          <Field label="City / Area *">
            <div style={{ position: 'relative' }}>
              <MapPin size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
              <input name="location" value={form.location} onChange={fc} placeholder="e.g. Bopal, Ahmedabad" style={{ ...inp, paddingLeft: '36px' }} />
            </div>
          </Field>
          <Field label="Full Address">
            <input name="address" value={form.address} onChange={fc} placeholder="e.g. 24, Shyamal Row Houses, Satellite" style={inp} />
          </Field>
        </div>

        <Field label="Property Description">
          <div style={{ position: 'relative' }}>
            <textarea name="description" value={form.description} onChange={fc}
              placeholder="Describe the property — what makes it special, nearby places, condition..."
              style={{ ...inp, minHeight: '120px', resize: 'vertical', fontFamily: 'inherit' }} />
            {isSilver && (
              <button type="button" onClick={autoGenDesc}
                style={{ position: 'absolute', bottom: '12px', right: '12px', background: 'rgba(255,94,0,0.1)', border: '1px solid rgba(255,94,0,0.2)', color: 'var(--accent)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <RefreshCw size={11} /> Auto-Write
              </button>
            )}
          </div>
          {isSilver && <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', margin: '4px 0 0' }}>✨ Click "Auto-Write" to generate a description with AI</p>}
        </Field>

        <div style={{ padding: '14px 18px', borderRadius: '12px', background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.1)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <Navigation size={14} color="#4ade80" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>Map coordinates are automatically detected from your address when you submit. Your property will appear on the map view.</span>
        </div>
      </div>
    );

    if (s === 'contact') return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ padding: '16px 20px', borderRadius: '14px', background: 'rgba(148,163,184,0.06)', border: '1px solid rgba(148,163,184,0.12)', marginBottom: '4px' }}>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>
            📞 Buyers will contact you directly. Your details appear on the listing page with WhatsApp and call buttons.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: colGap }}>
          <Field label="Phone Number *">
            <div style={{ position: 'relative' }}>
              <Phone size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
              <input name="phone" value={form.phone} onChange={fc} placeholder="+91 98765 43210" style={{ ...inp, paddingLeft: '36px' }} />
            </div>
          </Field>
          <Field label="WhatsApp Number">
            <div style={{ position: 'relative' }}>
              <MessageCircle size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#25D366' }} />
              <input name="whatsapp" value={form.whatsapp} onChange={fc} placeholder="+91 98765 43210" style={{ ...inp, paddingLeft: '36px' }} />
            </div>
          </Field>
        </div>

        {isSilver && (
          <Field label="Theme Color">
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              {['#ff6400', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#ef4444'].map(c => (
                <button key={c} type="button" onClick={() => setForm(p => ({ ...p, themeColor: c }))}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', background: c, border: form.themeColor === c ? '3px solid #fff' : '2px solid transparent', cursor: 'pointer', boxShadow: form.themeColor === c ? `0 0 12px ${c}` : 'none' }} />
              ))}
              <input type="color" value={form.themeColor} onChange={e => setForm(p => ({ ...p, themeColor: e.target.value }))}
                style={{ width: '32px', height: '32px', borderRadius: '50%', border: 'none', cursor: 'pointer', background: 'transparent' }} title="Custom color" />
              <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>Accent color for your listing page</span>
            </div>
          </Field>
        )}
      </div>
    );

    if (s === 'premium') return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Investment data */}
        <SectionCard title="💹 Investment Details" subtitle="Shown on the listing for serious buyers">
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: colGap }}>
            <Field label="Yield Projection (e.g. 7.8%)">
              <input name="yieldProjection" value={form.yieldProjection} onChange={fc} placeholder="7.8%" style={inp} />
            </Field>
            <Field label="Investment Grade (e.g. A+)">
              <input name="investmentGrade" value={form.investmentGrade} onChange={fc} placeholder="A+" style={inp} />
            </Field>
          </div>
        </SectionCard>

        {/* Nearby places */}
        <SectionCard title="📍 Nearby Places" subtitle={isRealEstate ? "Required for Real Estate plan" : "Add distances to key places"}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: colGap }}>
            {[
              { k: 'hospital', label: 'Hospital', ic: '🏥', placeholder: '5 min' },
              { k: 'school', label: 'School', ic: '🏫', placeholder: '3 min' },
              { k: 'metro', label: 'Metro / Bus', ic: '🚇', placeholder: '10 min' },
              { k: 'airport', label: 'Airport', ic: '✈️', placeholder: '20 min' },
              { k: 'railway', label: 'Railway Station', ic: '🚂', placeholder: '15 min' },
            ].map(n => (
              <Field key={n.k} label={`${n.ic} ${n.label}`}>
                <input
                  value={form.nearby?.[n.k] || ''}
                  onChange={e => setForm(p => ({ ...p, nearby: { ...p.nearby, [n.k]: e.target.value } }))}
                  placeholder={n.placeholder}
                  style={inp}
                />
              </Field>
            ))}
          </div>
          {isRealEstate && (
            <p style={{ margin: '8px 0 0', fontSize: '0.75rem', color: '#fb923c' }}>⚠️ Real Estate plan requires at least one nearby place.</p>
          )}
        </SectionCard>

        {/* Highlights */}
        <SectionCard title="✨ Lifestyle Highlights" subtitle="Key selling points (e.g. Private Pool, Rooftop Garden)">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {form.lifestyle.map((lf, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '10px', alignItems: 'center' }}>
                <input value={lf.title} onChange={e => {
                  const nl = [...form.lifestyle]; nl[i].title = e.target.value;
                  setForm(p => ({ ...p, lifestyle: nl }));
                }} placeholder="Feature name" style={{ ...inp, padding: '10px 14px' }} />
                <input value={lf.desc} onChange={e => {
                  const nl = [...form.lifestyle]; nl[i].desc = e.target.value;
                  setForm(p => ({ ...p, lifestyle: nl }));
                }} placeholder="Short description" style={{ ...inp, padding: '10px 14px', opacity: 0.7 }} />
                <button type="button" onClick={() => setForm(p => ({ ...p, lifestyle: p.lifestyle.filter((_, j) => j !== i) }))}
                  style={{ background: 'rgba(255,77,77,0.1)', border: '1px solid rgba(255,77,77,0.2)', color: '#f87171', borderRadius: '8px', padding: '10px', cursor: 'pointer' }}>
                  <X size={14} />
                </button>
              </div>
            ))}
            <button type="button"
              onClick={() => setForm(p => ({ ...p, lifestyle: [...p.lifestyle, { title: '', desc: '' }] }))}
              style={{ padding: '10px', background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '10px', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '0.8rem' }}>
              + Add highlight
            </button>
          </div>
        </SectionCard>
      </div>
    );

    if (s === 'photos') return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ padding: '16px 20px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)' }}>
            {form.photos.length + selectedFiles.length} / {maxPhotos === 999 ? 'Unlimited' : maxPhotos} photos
          </span>
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.25)' }}>Click a photo to set it as the main cover</span>
        </div>

        {/* Upload area */}
        <label style={{ display: 'block', position: 'relative', padding: '40px', borderRadius: '20px', border: '2px dashed rgba(255,255,255,0.1)', textAlign: 'center', cursor: 'pointer', background: 'rgba(255,255,255,0.01)' }}>
          <input type="file" multiple accept="image/*" onChange={handleFiles} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} />
          <Upload size={28} color="var(--accent)" style={{ marginBottom: '10px', opacity: 0.6 }} />
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'rgba(255,255,255,0.4)' }}>Click to upload photos</p>
          <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: 'rgba(255,255,255,0.2)' }}>JPG, PNG, WEBP — up to {maxPhotos === 999 ? 'unlimited' : maxPhotos} photos</p>
        </label>

        {/* Photo grid */}
        {(form.photos.length > 0 || selectedFiles.length > 0) && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '10px' }}>
            {form.photos.map((url, i) => (
              <div key={`ex-${i}`} onClick={() => setMasterIdx(i)}
                style={{ aspectRatio: '1', borderRadius: '12px', overflow: 'hidden', position: 'relative', border: masterIdx === i ? '2px solid var(--accent)' : '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>
                <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                {masterIdx === i && <div style={{ position: 'absolute', top: '5px', left: '5px', background: 'var(--accent)', borderRadius: '4px', padding: '2px 6px', fontSize: '9px', fontWeight: 800, color: '#000' }}>COVER</div>}
                <button type="button" onClick={e => { e.stopPropagation(); removePhoto(i, true); }}
                  style={{ position: 'absolute', top: '5px', right: '5px', background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%', width: '22px', height: '22px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={12} />
                </button>
              </div>
            ))}
            {selectedFiles.map((sf, i) => {
              const idx = form.photos.length + i;
              return (
                <div key={`new-${i}`} onClick={() => setMasterIdx(idx)}
                  style={{ aspectRatio: '1', borderRadius: '12px', overflow: 'hidden', position: 'relative', border: masterIdx === idx ? '2px solid var(--accent)' : '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>
                  <img src={sf.preview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {masterIdx === idx && <div style={{ position: 'absolute', top: '5px', left: '5px', background: 'var(--accent)', borderRadius: '4px', padding: '2px 6px', fontSize: '9px', fontWeight: 800, color: '#000' }}>COVER</div>}
                  <button type="button" onClick={e => { e.stopPropagation(); removePhoto(i, false); }}
                    style={{ position: 'absolute', top: '5px', right: '5px', background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%', width: '22px', height: '22px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <X size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {!isSilver && (
          <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)' }}>
            🔒 You're on the Free plan. <Link to="/plans" style={{ color: 'var(--accent)' }}>Upgrade to Silver</Link> to upload up to 11 photos. Gold & Real Estate get unlimited photos.
          </div>
        )}
      </div>
    );

    return null;
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  const PlanIcon = planInfo.icon;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ minHeight: '100vh', background: '#070710', color: '#fff', paddingBottom: '80px' }}>
      {/* Progress bar */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: '3px', background: 'rgba(255,255,255,0.05)', zIndex: 100 }}>
        <motion.div animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} style={{ height: '100%', background: 'var(--accent)' }} />
      </div>

      <div style={{ maxWidth: '720px', margin: '0 auto', padding: isMobile ? '80px 20px 60px' : '120px 24px 60px' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '50px', background: `${planInfo.color}15`, border: `1px solid ${planInfo.color}30`, marginBottom: '16px' }}>
            <PlanIcon size={13} color={planInfo.color} />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: planInfo.color, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{planInfo.label} Plan</span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 5vw, 2.5rem)', fontWeight: 800, margin: 0, letterSpacing: '-0.03em' }}>
            {id ? 'Edit Property' : 'Add Property'}
          </h1>
          <p style={{ margin: '8px 0 0', fontSize: '0.9rem', color: 'rgba(255,255,255,0.4)' }}>
            {id ? 'Update your listing details below.' : 'Fill in the details below to list your property on Avajo.'}
          </p>
        </div>

        {/* Step tabs */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '32px', overflowX: 'auto', paddingBottom: '4px' }} className="hide-scrollbar">
          {STEPS.map((s, i) => (
            <button key={s.id} type="button"
              onClick={() => i < step && setStep(i)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '50px', border: `1px solid ${step === i ? 'rgba(255,94,0,0.5)' : i < step ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)'}`, background: step === i ? 'rgba(255,94,0,0.1)' : 'transparent', color: step === i ? 'var(--accent)' : i < step ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.25)', fontSize: '0.78rem', fontWeight: step === i ? 700 : 500, cursor: i < step ? 'pointer' : 'default', whiteSpace: 'nowrap', flexShrink: 0 }}>
              {i < step ? <Check size={12} color="#4ade80" /> : <span>{s.emoji}</span>}
              {s.label}
            </button>
          ))}
        </div>

        {/* Step content */}
        <div style={{ marginBottom: '28px' }}>
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button type="button" onClick={() => setStep(s => s - 1)} disabled={step === 0}
            style={{ padding: '14px 20px', borderRadius: '14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', cursor: step === 0 ? 'not-allowed' : 'pointer', opacity: step === 0 ? 0.3 : 1 }}>
            <ChevronLeft size={18} />
          </button>

          {step < STEPS.length - 1 ? (
            <button type="button" onClick={goNext}
              style={{ flex: 1, padding: '14px', borderRadius: '14px', background: 'var(--accent)', color: '#000', fontWeight: 800, fontSize: '0.9rem', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={loading}
              style={{ flex: 1, padding: '14px', borderRadius: '14px', background: loading ? 'rgba(255,255,255,0.05)' : '#fff', color: '#000', fontWeight: 800, fontSize: '0.9rem', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              {loading ? status : (id ? '✓ Save Changes' : '🚀 Publish Listing')}
            </button>
          )}

          {/* Quick publish from any step */}
          {step > 0 && step < STEPS.length - 1 && id && (
            <button type="button" onClick={handleSubmit} disabled={loading}
              style={{ padding: '14px 20px', borderRadius: '14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}>
              {loading ? '...' : 'Update'}
            </button>
          )}
        </div>

        {/* Plan upsell footer */}
        {!isGold && (
          <div style={{ marginTop: '32px', padding: '16px 20px', borderRadius: '14px', background: 'linear-gradient(135deg, rgba(245,158,11,0.06), rgba(139,92,246,0.06))', border: '1px solid rgba(245,158,11,0.12)', display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <Crown size={18} color="#f59e0b" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '2px' }}>Get more with Gold or Real Estate</div>
              <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>Unlimited photos · Investment data · Nearby places · Priority listing</div>
            </div>
            <Link to="/plans" style={{ padding: '8px 18px', borderRadius: '50px', background: '#f59e0b', color: '#000', fontWeight: 800, fontSize: '0.78rem', textDecoration: 'none', whiteSpace: 'nowrap' }}>
              Upgrade Plan
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ── Tiny helper components ───────────────────────────────────────────────────
const Field = ({ label, children }) => (
  <div>
    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>{label}</label>
    {children}
  </div>
);

const SectionCard = ({ title, subtitle, children }) => (
  <div style={{ padding: '20px', borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
    <div style={{ marginBottom: '16px' }}>
      <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700 }}>{title}</h4>
      {subtitle && <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)' }}>{subtitle}</p>}
    </div>
    {children}
  </div>
);

// ── Shared input styles ──────────────────────────────────────────────────────
const inp = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: '12px',
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.09)',
  color: '#fff',
  fontSize: '0.9rem',
  outline: 'none',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
};

const sel = {
  ...inp,
  cursor: 'pointer',
  appearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.4)' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 14px center',
  paddingRight: '36px',
};

export default SubmitProperty;
