import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Images } from 'lucide-react';

const normalizeImages = (input) => {
  if (Array.isArray(input)) return input.filter(Boolean);
  return [];
};

/**
 * Responsive gallery: mosaic on desktop, compact grid on mobile
 */
const PropertyGallery = ({ images, onSelect, accentColor = 'var(--accent)', label = 'Gallery' }) => {
  const imgs = useMemo(() => normalizeImages(images), [images]);

  if (!imgs.length) {
    return (
      <div style={{ opacity: 0.25, padding: '28px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Images size={18} color={accentColor} />
        <div style={{ fontSize: '0.8rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{label} not available</div>
      </div>
    );
  }

  const click = (idx) => {
    if (typeof onSelect === 'function') onSelect(idx);
  };

  const cardStyle = {
    borderRadius: '20px',
    overflow: 'hidden',
    border: '1px solid rgba(255,255,255,0.06)',
    cursor: 'zoom-in',
    position: 'relative',
    background: 'rgba(255,255,255,0.02)'
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
        gap: '14px'
      }}
    >
      {imgs.map((src, idx) => (
        <motion.div
          key={`${src}-${idx}`}
          whileHover={{ scale: 1.02 }}
          onClick={() => click(idx)}
          style={{
            ...cardStyle,
            aspectRatio: '16 / 10'
          }}
        >
          <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', top: '12px', right: '12px', background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(12px)', padding: '6px 12px', borderRadius: '999px', fontSize: '0.65rem', fontWeight: 900, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.9)' }}>
            {idx + 1} / {imgs.length}
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default PropertyGallery;
