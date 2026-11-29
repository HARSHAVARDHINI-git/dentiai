import React from 'react';
import { Link } from 'react-router-dom';
import { ToothMascot } from '../components/common/ToothMascot';
import { Home, ArrowLeft } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div style={{ minHeight: 'calc(100vh - 140px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1rem', textAlign: 'center' }}>
      <div className="glass-panel" style={{ padding: '3rem 2rem', borderRadius: '24px', maxWidth: 480, width: '100%' }}>
        <ToothMascot mood="hurting" size={120} />
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginTop: '1rem', color: 'var(--text-main)' }}>
          404 - Page Not Found
        </h1>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', margin: '0.75rem 0 2rem' }}>
          Oops! Looks like this tooth has wandered away from the arch. Let’s get you back to safety.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={18} />
            <span>Go Home</span>
          </Link>
          <Link to="/lessons" className="btn btn-secondary">
            <span>Explore Lessons</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
