import React from 'react';
import { Link } from 'react-router-dom';
import { PhoneCall, ShieldCheck, Heart, Sparkles, Mail, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer
      style={{
        background: 'linear-gradient(180deg, rgba(240, 253, 250, 0.4) 0%, rgba(15, 23, 42, 0.95) 100%)',
        color: '#e2e8f0',
        paddingTop: '4rem',
        paddingBottom: '2.5rem',
        borderTop: '1px solid rgba(13, 148, 136, 0.2)',
        marginTop: 'auto'
      }}
    >
      <div className="container">
        {/* Top Emergency Assistance Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(13, 148, 136, 0.85) 0%, rgba(124, 58, 237, 0.85) 100%)',
            backdropFilter: 'blur(10px)',
            borderRadius: '16px',
            padding: '1.25rem 2rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '3rem',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PhoneCall size={22} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#fff' }}>24/7 Dental Emergency Care Hotline</div>
              <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.85)' }}>Toll-free national dental triage and acute trauma guidance</div>
            </div>
          </div>
          <a
            href="tel:18005553684"
            className="btn btn-secondary"
            style={{ color: '#0d9488', fontWeight: 700, background: '#fff' }}
          >
            1-800-DENT-AI (336-824)
          </a>
        </div>

        {/* Links Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2.5rem',
            marginBottom: '3rem'
          }}
        >
          {/* Brand info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  background: 'var(--gradient-brand)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Sparkles size={18} color="#fff" />
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>DentiAI Platform</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              Next-generation interactive dental health education and personalized patient care powered by evidence-based dental intelligence.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#14b8a6' }}>
              <ShieldCheck size={16} /> ADA & Peer-Reviewed Curriculum
            </div>
          </div>

          {/* Quick Learning Links */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Education & Tools</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li><Link to="/lessons" style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Oral Health Lessons</Link></li>
              <li><Link to="/quizzes" style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Interactive Flashcards & Quiz</Link></li>
              <li><Link to="/planner" style={{ color: '#94a3b8', fontSize: '0.88rem' }}>2-Min Brushing Routine Timer</Link></li>
              <li><Link to="/chatbot" style={{ color: '#94a3b8', fontSize: '0.88rem' }}>DentiBot AI Symptom Checker</Link></li>
              <li><Link to="/clinics" style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Find Dental Clinics & Hospitals</Link></li>
            </ul>
          </div>

          {/* User Portals */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Portals & Roles</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <li><Link to="/role-select" style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Role Selection (Learner/Patient)</Link></li>
              <li><Link to="/dashboard/learner" style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Learner Dashboard</Link></li>
              <li><Link to="/dashboard/patient" style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Patient Dashboard</Link></li>
              <li><Link to="/dashboard/admin" style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Admin Analytics Portal</Link></li>
              <li><Link to="/feedback" style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Submit Platform Feedback</Link></li>
            </ul>
          </div>

          {/* Newsletter / Stay in Touch */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Stay Informed</h4>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1rem' }}>
              Get weekly clinical oral health tips, fluoride guides, and preventive hygiene updates.
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="email"
                placeholder="Enter your email"
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  color: '#fff',
                  fontSize: '0.85rem',
                  flex: 1
                }}
              />
              <button
                className="btn btn-primary btn-sm"
                onClick={() => alert('Thank you for subscribing to DentiAI Oral Health Newsletter!')}
              >
                Join
              </button>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            fontSize: '0.82rem',
            color: '#64748b'
          }}
        >
          <div>
            © 2026 AI-Based Smart Oral Health Education Platform. All clinical content verified for educational use.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link to="/feedback" style={{ color: '#64748b' }}>Privacy Policy</Link>
            <Link to="/feedback" style={{ color: '#64748b' }}>Terms of Service</Link>
            <Link to="/feedback" style={{ color: '#64748b' }}>Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
