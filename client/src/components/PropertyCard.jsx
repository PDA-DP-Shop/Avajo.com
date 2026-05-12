import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bed, Bath, Square, ArrowUpRight, ShieldCheck, Crown, Zap, Sparkles } from 'lucide-react';

const PropertyCard = ({ property }) => {
  const navigate = useNavigate();

  const getNumericPrice = (p) => {
    if (typeof p === 'number') return p;
    if (typeof p === 'string') {
      const cleaned = p.replace(/[^0-9.]/g, '');
      return parseFloat(cleaned) || 0;
    }
    return 0;
  };

  const discount = Number(property.discount) || 0;
  const originalPriceNum = getNumericPrice(property.price);
  const discountedPriceNum = discount > 0 ? originalPriceNum * (1 - (discount / 100)) : originalPriceNum;

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(discount > 0 ? discountedPriceNum : originalPriceNum);

  const formattedOriginalPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(originalPriceNum);

  const tier = (property.sellerTier || 'free').toString().toLowerCase().replace(/\s+/g, '');
  const isPro = ['silver', 'gold', 'realestate', 'elite'].includes(tier);
  const isPlatinum = ['gold', 'realestate', 'elite'].includes(tier);

  const tierMeta = (() => {
    if (tier === 'silver') return { label: 'Silver', icon: ShieldCheck, pillBg: 'var(--accent)', pillFg: '#000', border: 'rgba(255,94,0,0.18)' };
    if (tier === 'gold') return { label: 'Gold', icon: Crown, pillBg: 'rgba(255, 215, 0, 0.9)', pillFg: '#000', border: 'rgba(255, 215, 0, 0.25)' };
    if (tier === 'realestate' || tier === 'elite') return { label: 'Real Estate', icon: Sparkles, pillBg: 'rgba(226,232,240,0.9)', pillFg: '#000', border: 'rgba(226,232,240,0.22)' };
    return { label: 'Free', icon: Zap, pillBg: 'rgba(148,163,184,0.35)', pillFg: '#fff', border: 'rgba(255,255,255,0.06)' };
  })();

  return (
    <Link
      to={`/property/${property.id}`}
      className="property-card"
      style={{
        border: `1px solid ${tierMeta.border}`,
        boxShadow: isPlatinum ? '0 30px 120px rgba(226,232,240,0.06)' : 'none'
      }}
    >
      <div className="property-img-wrapper" style={{ position: 'relative' }}>
        <img src={property.image} alt={property.title} loading="lazy" style={{ filter: property.status === 'sold' ? 'grayscale(1) brightness(0.7)' : 'none' }} />
        <div style={{ position: 'absolute', top: '20px', left: '20px', right: '20px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <div className="property-badge" style={{ position: 'static', background: 'rgba(0,0,0,0.6)' }}>{property.type}</div>
          <div style={{ background: tierMeta.pillBg, color: tierMeta.pillFg, padding: '4px 12px', borderRadius: '100px', fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <tierMeta.icon size={11} />
            {tierMeta.label} Tier
          </div>
          {property.status === 'sold' && (
             <div style={{ background: '#ff4d4d', color: '#fff', padding: '4px 12px', borderRadius: '100px', fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em' }}>SOLD</div>
          )}
          {discount > 0 && (
             <div style={{ background: '#ff5e00', color: '#fff', padding: '4px 12px', borderRadius: '100px', fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.15em', display: 'flex', alignItems: 'center', gap: '4px' }}>
                -{discount}% OFF
             </div>
          )}
        </div>
      </div>
      <div className="property-img-overlay"></div>
      
      <div className="property-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '8px' }}>
               {discount > 0 && (
                 <span style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.3)', textDecoration: 'line-through', fontWeight: 300 }}>{formattedOriginalPrice}</span>
               )}
               <div className="property-price" style={{ color: isPlatinum ? '#e2e8f0' : 'var(--accent)', margin: 0 }}>{formattedPrice}</div>
            </div>
            <h3 className="property-title" style={{ marginBottom: '4px', fontSize: '1.25rem' }}>{property.title}</h3>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8125rem', margin: 0 }}>{property.location}</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate('/compare', { state: { preselectId: property.id } });
              }}
              style={{ background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.08)', padding: '10px 12px', borderRadius: '999px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', transition: 'background 0.3s' }}
              title="Compare this property"
              onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
            >
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3h5v5M4 21h5v-5M8 3v18M16 21V3M4 3l4 4M20 21l-4-4"/></svg>
               <span style={{ fontSize: '0.625rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', opacity: 0.9 }}>Compare</span>
            </button>
            <div style={{ background: isPlatinum ? '#e2e8f0' : 'rgba(255,255,255,0.05)', color: isPlatinum ? '#000' : '#fff', padding: '12px', borderRadius: '50%', display: 'flex' }}>
              <ArrowUpRight size={18} />
            </div>
          </div>
        </div>
        
        <div className="property-meta" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between' }}>
          <div className="meta-item" style={{ opacity: 0.6 }}><Bed size={16} /> {property.stats?.beds || property.beds}</div>
          <div className="meta-item" style={{ opacity: 0.6 }}><Bath size={16} /> {property.stats?.baths || property.baths}</div>
          <div className="meta-item" style={{ opacity: 0.6 }}><Square size={16} /> {property.stats?.sqft || property.sqft} sqft</div>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
