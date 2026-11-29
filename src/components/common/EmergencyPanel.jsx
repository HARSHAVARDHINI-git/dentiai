import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  X,
  Phone,
  MapPin,
  Clock,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  MessageSquare
} from 'lucide-react';

export const EmergencyPanel = () => {
  const { isEmergencyPanelOpen, setIsEmergencyPanelOpen } = useApp();
  const navigate = useNavigate();

  if (!isEmergencyPanelOpen) return null;

  const emergencyProtocols = [
    {
      id: 'avulsion',
      title: 'Knocked-Out Permanent Tooth (Avulsion)',
      badge: 'Immediate Action: Under 60 Mins',
      color: '#ef4444',
      bg: '#fef2f2',
      border: '#fecaca',
      steps: [
        'Handle ONLY the smooth crown — NEVER touch, scrape, or disinfect the tooth root.',
        'If dirty, gently rinse with cold milk or saline for 5 seconds (never scrub with soap or alcohol).',
        'If possible, re-insert immediately into the socket and bite gently on a clean tissue.',
        'If re-insertion is impossible, immerse the tooth in cold cow milk, saline, or inside the cheek pouch.',
        'Reach an emergency dentist within 60 minutes for the highest re-implantation survival rate.'
      ]
    },
    {
      id: 'swelling',
      title: 'Rapid Facial / Submandibular Swelling (Airway Threat)',
      badge: 'Critical Hospital Emergency',
      color: '#b91c1c',
      bg: '#fff1f2',
      border: '#fecdd3',
      steps: [
        'WARNING: Rapid swelling of the lower jaw, floor of mouth, or neck can obstruct the airway (Ludwig’s Angina).',
        'If experiencing difficulty swallowing, high fever, or breathlessness, call emergency services (911) or go directly to a hospital emergency department immediately.',
        'Do not apply heat pads to the outside of the cheek (heat draws infection deeper into facial tissue spaces).'
      ]
    },
    {
      id: 'bleeding',
      title: 'Uncontrolled Oral Hemorrhage / Bleeding',
      badge: 'Trauma & Post-Extraction',
      color: '#c2410c',
      bg: '#fff7ed',
      border: '#ffedd5',
      steps: [
        'Fold a clean sterile gauze or a caffeinated black tea bag and place directly over the bleeding site.',
        'Bite down with continuous, firm pressure for 30 uninterrupted minutes without peeking.',
        'Tannic acid in black tea contracts blood vessels and aids clot formation.',
        'Keep head elevated. DO NOT rinse vigorously, spit, smoke, or use drinking straws.'
      ]
    },
    {
      id: 'throbbing',
      title: 'Acute Throbbing Toothache with Abscess',
      badge: 'Urgent Dental Care',
      color: '#d97706',
      bg: '#fffbeb',
      border: '#fef3c7',
      steps: [
        'Rinse thoroughly with warm salt water (1/2 teaspoon salt in 8 oz water) to debride debris.',
        'Take over-the-counter anti-inflammatories (ibuprofen or acetaminophen) according to packaging instructions.',
        'CRITICAL: NEVER place aspirin tablets directly on gum tissue; this causes severe chemical ulceration.',
        'Book an immediate appointment with a 24/7 dental clinic for root canal therapy or drainage.'
      ]
    }
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem'
      }}
      onClick={() => setIsEmergencyPanelOpen(false)}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        style={{
          background: 'var(--card-bg, #ffffff)',
          borderRadius: '24px',
          maxWidth: 780,
          width: '100%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.35)',
          border: '2px solid #ef4444',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Urgent Alert Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
            color: '#ffffff',
            padding: '1.25rem 1.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <AlertTriangle size={26} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', background: '#ffffff', color: '#b91c1c', padding: '2px 8px', borderRadius: '12px' }}>
                  Emergency Guidance
                </span>
                <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.9)' }}>Clinical Red Flag Triage</span>
              </div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '2px 0 0', color: '#ffffff' }}>
                Severe Dental Symptoms & Acute Protocols
              </h2>
            </div>
          </div>

          <button
            onClick={() => setIsEmergencyPanelOpen(false)}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              border: 'none',
              borderRadius: '50%',
              width: 36,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              cursor: 'pointer'
            }}
            title="Close Emergency Panel"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Quick Action Hotline Buttons */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.85rem'
            }}
          >
            <a
              href="tel:18003368911"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '14px',
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                borderLeft: '4px solid #ef4444',
                textDecoration: 'none'
              }}
            >
              <div style={{ width: 38, height: 38, borderRadius: '10px', background: '#ef4444', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Phone size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-main)' }}>1-800-DENT-911</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>24/7 Dental Emergency Hotline</div>
              </div>
            </a>

            <button
              onClick={() => {
                setIsEmergencyPanelOpen(false);
                navigate('/clinics?emergency=true');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '14px',
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                borderLeft: '4px solid var(--teal-primary)',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <div style={{ width: 38, height: 38, borderRadius: '10px', background: 'var(--teal-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MapPin size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-main)' }}>Locate 24/7 Clinics</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Find nearest emergency trauma unit</div>
              </div>
            </button>

            <button
              onClick={() => {
                setIsEmergencyPanelOpen(false);
                navigate('/chatbot?mode=patient');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '14px',
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                borderLeft: '4px solid var(--purple-primary)',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <div style={{ width: 38, height: 38, borderRadius: '10px', background: 'var(--purple-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MessageSquare size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-main)' }}>Patient AI Triage</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Evaluate urgent symptoms</div>
              </div>
            </button>
          </div>

          {/* Protocols List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {emergencyProtocols.map(proto => (
              <div
                key={proto.id}
                style={{
                  background: 'var(--card-bg)',
                  border: '1px solid var(--card-border)',
                  borderLeft: `5px solid ${proto.color}`,
                  borderRadius: '16px',
                  padding: '1.25rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: proto.color }}>
                    {proto.title}
                  </h3>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      background: proto.color,
                      color: '#ffffff',
                      padding: '3px 8px',
                      borderRadius: '10px'
                    }}
                  >
                    {proto.badge}
                  </span>
                </div>

                <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {proto.steps.map((st, i) => (
                    <li key={i} style={{ fontSize: '0.86rem', color: 'var(--text-body)', lineHeight: 1.5 }}>
                      {st}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Clinical Disclaimer */}
          <div
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: 'var(--off-white)',
              border: '1px solid var(--card-border)',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              lineHeight: 1.5
            }}
          >
            <strong>Medical Notice:</strong> Information in this emergency panel is designed for first-aid guidance in accordance with American Association of Endodontists (AAE) and WHO trauma guidelines. It does not replace immediate in-person assessment by a qualified dental surgeon or physician.
          </div>
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid var(--card-border)',
            background: 'var(--card-bg, #ffffff)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px'
          }}
        >
          <button
            onClick={() => setIsEmergencyPanelOpen(false)}
            className="btn btn-secondary"
          >
            Close Emergency Guide
          </button>
          <button
            onClick={() => {
              setIsEmergencyPanelOpen(false);
              navigate('/clinics?emergency=true');
            }}
            className="btn btn-primary"
            style={{ background: '#ef4444', borderColor: '#ef4444' }}
          >
            Find Immediate 24/7 Care
          </button>
        </div>
      </motion.div>
    </div>
  );
};
