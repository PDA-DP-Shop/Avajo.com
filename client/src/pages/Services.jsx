import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Home, FileText, Palette, ArrowRight, Phone, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const services = [
  {
    id: 'legal',
    icon: ShieldCheck,
    color: '#34d399',
    title: 'Legal Verification',
    tagline: 'Buy with full confidence',
    desc: 'Our legal experts verify property title deeds, encumbrance certificates, and all ownership documents so you never get cheated.',
    features: ['Title deed check', 'Encumbrance verification', 'Ownership history report', 'Legal clearance certificate'],
    price: 'From ₹2,999',
    cta: 'Get Legal Verification',
  },
  {
    id: 'loan',
    icon: Home,
    color: 'var(--accent)',
    title: 'Home Loan Assistance',
    tagline: 'Best rates, zero hassle',
    desc: 'We connect you with 15+ banks and NBFCs to find the lowest interest rate for your home loan. Free pre-approval in 24 hours.',
    features: ['Compare 15+ lenders', 'Pre-approval in 24 hrs', 'EMI calculation & planning', 'End-to-end application help'],
    price: 'Free service',
    cta: 'Apply for Home Loan',
  },
  {
    id: 'registration',
    icon: FileText,
    color: '#818cf8',
    title: 'Property Registration',
    tagline: 'Hassle-free paperwork',
    desc: 'Our team handles the entire registration process — from preparing the sale deed to getting it registered at the sub-registrar office.',
    features: ['Sale deed preparation', 'Stamp duty calculation', 'Sub-registrar coordination', 'Digital copies provided'],
    price: 'From ₹4,999',
    cta: 'Register My Property',
  },
  {
    id: 'interior',
    icon: Palette,
    color: '#f472b6',
    title: 'Interior Design Services',
    tagline: 'Transform your new home',
    desc: 'Connect with handpicked interior designers who understand Indian homes. Get a free consultation and 3D design mockup for your space.',
    features: ['Free 3D design mockup', '100+ verified designers', 'Budget-friendly to luxury', 'End-to-end project management'],
    price: 'Free consultation',
    cta: 'Book Free Consultation',
  },
];

const stats = [
  { val: '2,500+', label: 'Deals Closed' },
  { val: '98%', label: 'Customer Satisfaction' },
  { val: '15+', label: 'Bank Partners' },
  { val: '₹0', label: 'Hidden Fees' },
];

const Services = () => {
  const [hovered, setHovered] = useState(null);
  const [isMobile] = useState(() => window.innerWidth < 1024);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ paddingTop: isMobile ? '100px' : '150px', minHeight: '100vh', background: 'var(--bg-color)', position: 'relative' }}
    >
      {/* Bg glows */}
      <div style={{ position: 'fixed', top: '10%', right: '-10vw', width: '60vw', height: '60vw', background: 'radial-gradient(circle, rgba(255,94,0,0.03) 0%, transparent 70%)', zIndex: 0, pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: 0, left: '-10vw', width: '50vw', height: '50vw', background: 'radial-gradient(circle, rgba(52,211,153,0.02) 0%, transparent 70%)', zIndex: 0, pointerEvents: 'none' }} />

      <div className="container" style={{ position: 'relative', zIndex: 10, paddingBottom: '120px' }}>

        {/* ── HEADER ────────────────────────────────────────────────────── */}
        <header style={{ textAlign: 'center', marginBottom: '80px' }}>
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.4em', fontSize: '0.875rem', display: 'block', marginBottom: '16px' }}>
            Deal Closing Services
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8 }} style={{ fontSize: isMobile ? 'clamp(2rem, 8vw, 2.5rem)' : 'clamp(3rem, 6vw, 5rem)', textTransform: 'uppercase', letterSpacing: '-0.04em', lineHeight: 0.9, margin: '0 0 24px' }}>
            WE HELP YOU <br /> <span className="text-outline">CLOSE THE DEAL.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ opacity: 0.4, maxWidth: '560px', margin: '0 auto', fontSize: '1.125rem', lineHeight: 1.6 }}>
            Most property sites just show listings. We help you every step of the way — from legal checks to home loans to registration.
          </motion.p>
        </header>

        {/* ── STATS ─────────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ display: 'grid', gridTemplateColumns: `repeat(${isMobile ? 2 : 4}, 1fr)`, gap: '1px', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', overflow: 'hidden', marginBottom: '80px' }}>
          {stats.map((s, i) => (
            <div key={i} style={{ background: 'var(--bg-color)', padding: '32px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: isMobile ? '2rem' : '2.5rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '-0.03em' }}>{s.val}</div>
              <div style={{ fontSize: '0.8125rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.15em', marginTop: '4px' }}>{s.label}</div>
            </div>
          ))}
        </motion.div>

        {/* ── SERVICE CARDS ─────────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', gap: '24px', marginBottom: '80px' }}>
          {services.map((svc, i) => {
            const Icon = svc.icon;
            const isHov = hovered === svc.id;
            return (
              <motion.div
                key={svc.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                onMouseEnter={() => setHovered(svc.id)}
                onMouseLeave={() => setHovered(null)}
                style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${isHov ? svc.color + '40' : 'rgba(255,255,255,0.06)'}`, borderRadius: '28px', padding: isMobile ? '28px' : '40px', cursor: 'default', transition: 'border-color 0.4s, box-shadow 0.4s', boxShadow: isHov ? `0 20px 60px ${svc.color}10` : 'none', display: 'flex', flexDirection: 'column' }}
              >
                {/* Icon + Price */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' }}>
                  <div style={{ width: '52px', height: '52px', borderRadius: '16px', background: `${svc.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={24} color={svc.color} />
                  </div>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: svc.color, background: `${svc.color}12`, padding: '6px 14px', borderRadius: '100px', border: `1px solid ${svc.color}30` }}>{svc.price}</span>
                </div>

                {/* Title */}
                <div style={{ fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.3em', color: svc.color, marginBottom: '8px', fontWeight: 700 }}>{svc.tagline}</div>
                <h2 style={{ fontSize: '1.5rem', margin: '0 0 16px', letterSpacing: '-0.02em' }}>{svc.title}</h2>
                <p style={{ opacity: 0.5, fontSize: '0.9375rem', lineHeight: 1.6, margin: '0 0 28px', flex: 1 }}>{svc.desc}</p>

                {/* Feature list */}
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {svc.features.map((f, j) => (
                    <li key={j} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.875rem', opacity: 0.7 }}>
                      <CheckCircle size={15} color={svc.color} style={{ flexShrink: 0 }} /> {f}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Link to="/contact" className="btn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px', borderRadius: '14px', background: `${svc.color}14`, border: `1px solid ${svc.color}30`, color: svc.color, fontSize: '0.875rem', fontWeight: 700, textDecoration: 'none', transition: 'background 0.3s' }}>
                  {svc.cta} <ArrowRight size={16} />
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* ── BOTTOM CTA BANNER ─────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', padding: isMobile ? '48px 24px' : '72px', background: 'rgba(255,94,0,0.03)', border: '1px solid rgba(255,94,0,0.1)', borderRadius: '32px' }}>
          <h2 style={{ fontSize: isMobile ? '1.75rem' : '2.5rem', margin: '0 0 16px', textTransform: 'uppercase' }}>Have Questions?</h2>
          <p style={{ opacity: 0.4, maxWidth: '500px', margin: '0 auto 32px', lineHeight: 1.6 }}>Our team is available Mon–Sat, 10 AM – 7 PM. Call or WhatsApp us directly.</p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="tel:+919876543210" className="btn btn-accent" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', borderRadius: '100px', textDecoration: 'none', fontWeight: 700 }}>
              <Phone size={16} /> Call Us Now
            </a>
            <a href="https://wa.me/919876543210?text=Hi%2C+I+need+help+with+a+property+service+on+Avajo." target="_blank" rel="noopener noreferrer" className="btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 32px', borderRadius: '100px', border: '1px solid rgba(255,255,255,0.1)', textDecoration: 'none', fontWeight: 700 }}>
              💬 WhatsApp Us
            </a>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Services;
