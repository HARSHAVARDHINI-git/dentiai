import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { ToothMascot } from '../components/common/ToothMascot';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  HeartPulse,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Info,
  Shield,
  BookOpen,
  HelpCircle,
  Clock,
  MapPin,
  MessageSquare,
  Award,
  Stethoscope,
  Calendar,
  FileText,
  Video
} from 'lucide-react';

export const RoleSelectPage = () => {
  const { user, isGuest, isAdmin, isDoctor, switchRole, loginAsGuest } = useAuth();
  const { addToast } = useApp();
  const navigate = useNavigate();

  const [hoveredRole, setHoveredRole] = useState(null);

  const handleSelectRole = async (role) => {
    if (!user) {
      await loginAsGuest();
    }
    await switchRole(role);
    addToast({
      title: role === 'learner' ? 'Welcome, Learner! 🎓' : role === 'doctor' ? 'Welcome, Doctor! 👨‍⚕️' : 'Welcome, Patient! 🪥',
      message: role === 'learner'
        ? 'Your educational dashboard and AI tutor are ready.'
        : role === 'doctor'
        ? 'Your clinical practice dashboard and appointments schedule are ready.'
        : 'Your care routine planner and clinic finder are ready.',
      type: 'success'
    });

    if (role === 'learner') {
      navigate('/dashboard/learner');
    } else if (role === 'patient') {
      navigate('/dashboard/patient');
    } else if (role === 'doctor') {
      navigate('/dashboard/doctor');
    } else {
      navigate('/dashboard/admin');
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 72px)', padding: '3.5rem 1rem 5rem', position: 'relative' }}>
      <div className="container" style={{ maxWidth: 1040 }}>
        {/* Guest Banner if entered without account */}
        {isGuest && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: '10px 18px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(245, 243, 255, 0.95) 0%, rgba(240, 253, 250, 0.95) 100%)',
              border: '1px solid rgba(124, 58, 237, 0.25)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              marginBottom: '2.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="badge badge-purple" style={{ fontSize: '0.75rem' }}>Guest Mode</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                Exploring without an account. Chat history and saved streaks will be temporary.
              </span>
            </div>
            <Link
              to="/auth?mode=register"
              className="btn btn-primary btn-sm"
              style={{ fontSize: '0.78rem', padding: '5px 12px', borderRadius: '8px' }}
            >
              Create Free Account
            </Link>
          </motion.div>
        )}

        {/* Top Header */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <ToothMascot
              mood={hoveredRole === 'learner' ? 'thinking' : hoveredRole === 'patient' ? 'brushing' : 'happy'}
              size={125}
            />
          </div>
          <span className="badge badge-teal" style={{ marginBottom: '0.75rem' }}>Step 2 of 2 • Role Customization</span>
          <h1 style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3rem)', fontWeight: 800, marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            How will you use <span className="gradient-text">DentiAI?</span>
          </h1>
          <p style={{ fontSize: '1.08rem', color: 'var(--text-muted)', maxWidth: 640, margin: '0 auto' }}>
            Select your primary experience below. Your role configures the personalized dashboard and AI chatbot mode. You can switch at any time.
          </p>
        </div>

        {/* TWO PRIMARY ANIMATED ROLE CARDS */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
            gap: '2.5rem',
            marginBottom: '3rem'
          }}
        >
          {/* CARD 1: I'M A LEARNER */}
          <motion.div
            whileHover={{ y: -8, scale: 1.01 }}
            transition={{ duration: 0.25 }}
            onMouseEnter={() => setHoveredRole('learner')}
            onMouseLeave={() => setHoveredRole(null)}
            className="glass-panel"
            style={{
              padding: '2.5rem 2.25rem',
              borderRadius: '26px',
              border: '2px solid rgba(13, 148, 136, 0.3)',
              background: 'var(--role-card-learner)',
              boxShadow: '0 20px 40px -10px rgba(13, 148, 136, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'pointer',
              position: 'relative'
            }}
            onClick={() => handleSelectRole('learner')}
          >
            <div>
              {/* Role Icon Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: '18px',
                    background: 'linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 20px rgba(13, 148, 136, 0.25)'
                  }}
                >
                  <GraduationCap size={34} />
                </div>
                <span className="badge badge-teal" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                  Education & Mastery
                </span>
              </div>

              {/* Title & Tagline */}
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.65rem', color: 'var(--text-main)', letterSpacing: '-0.01em' }}>
                1. I'M A LEARNER
              </h2>
              <p style={{ fontSize: '0.96rem', color: 'var(--teal-dark)', fontWeight: 600, lineHeight: 1.5, marginBottom: '1.5rem' }}>
                For users who want to learn about oral health, dental anatomy, and clinical concepts.
              </p>

              {/* Feature Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '2rem' }}>
                {[
                  { text: 'Educational AI chatbot with concept tutor mode', icon: MessageSquare },
                  { text: 'Learning modules & 3D dental anatomy explorer', icon: BookOpen },
                  { text: 'Quizzes with timed clinical board challenges', icon: HelpCircle },
                  { text: 'Interactive 3D flashcards with active recall', icon: Sparkles },
                  { text: 'Progress tracking, study time & achievements', icon: Award }
                ].map((f, idx) => {
                  const Icon = f.icon;
                  return (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      <CheckCircle2 size={18} color="var(--teal-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 500 }}>
                        {f.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Launch CTA */}
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', borderRadius: '16px' }}
              onClick={(e) => { e.stopPropagation(); handleSelectRole('learner'); }}
            >
              <span>Continue as Learner</span>
              <ArrowRight size={18} />
            </button>
          </motion.div>

          {/* CARD 2: I'M A PATIENT */}
          <motion.div
            whileHover={{ y: -8, scale: 1.01 }}
            transition={{ duration: 0.25 }}
            onMouseEnter={() => setHoveredRole('patient')}
            onMouseLeave={() => setHoveredRole(null)}
            className="glass-panel"
            style={{
              padding: '2.5rem 2.25rem',
              borderRadius: '26px',
              border: '2px solid rgba(124, 58, 237, 0.3)',
              background: 'var(--role-card-patient)',
              boxShadow: '0 20px 40px -10px rgba(124, 58, 237, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'pointer',
              position: 'relative'
            }}
            onClick={() => handleSelectRole('patient')}
          >
            <div>
              {/* Role Icon Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: '18px',
                    background: 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 20px rgba(124, 58, 237, 0.25)'
                  }}
                >
                  <HeartPulse size={34} />
                </div>
                <span className="badge badge-purple" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                  Preventive Patient Care
                </span>
              </div>

              {/* Title & Tagline */}
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.65rem', color: 'var(--text-main)', letterSpacing: '-0.01em' }}>
                2. I'M A PATIENT
              </h2>
              <p style={{ fontSize: '0.96rem', color: 'var(--purple-dark)', fontWeight: 600, lineHeight: 1.5, marginBottom: '1.5rem' }}>
                For users seeking general oral health information, habit tracking, and dental care.
              </p>

              {/* Feature Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '2rem' }}>
                {[
                  { text: 'Patient AI chatbot for symptom & emergency triage', icon: MessageSquare },
                  { text: 'Symptom information & toothache guidance', icon: Info },
                  { text: 'Nearby dental hospital & 24/7 clinic finder', icon: MapPin },
                  { text: 'Oral care planner with 2-minute quadrant timer', icon: Clock },
                  { text: 'Reminders and appointment preparation checklists', icon: Sparkles }
                ].map((f, idx) => {
                  const Icon = f.icon;
                  return (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      <CheckCircle2 size={18} color="var(--purple-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 500 }}>
                        {f.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Launch CTA */}
            <button
              type="button"
              className="btn btn-purple btn-lg"
              style={{ width: '100%', borderRadius: '16px' }}
              onClick={(e) => { e.stopPropagation(); handleSelectRole('patient'); }}
            >
              <span>Continue as Patient</span>
              <ArrowRight size={18} />
            </button>
          </motion.div>

          {/* CARD 3: I'M A DOCTOR */}
          <motion.div
            whileHover={{ y: -8, scale: 1.01 }}
            transition={{ duration: 0.25 }}
            onMouseEnter={() => setHoveredRole('doctor')}
            onMouseLeave={() => setHoveredRole(null)}
            className="glass-panel"
            style={{
              padding: '2.5rem 2.25rem',
              borderRadius: '26px',
              border: '2px solid rgba(6, 182, 212, 0.35)',
              background: 'var(--role-card-doctor)',
              boxShadow: '0 20px 40px -10px rgba(6, 182, 212, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'pointer',
              position: 'relative'
            }}
            onClick={() => handleSelectRole('doctor')}
          >
            <div>
              {/* Role Icon Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: '18px',
                    background: 'linear-gradient(135deg, #0284c7 0%, #0d9488 100%)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 20px rgba(2, 132, 199, 0.25)'
                  }}
                >
                  <Stethoscope size={34} />
                </div>
                <span className="badge badge-teal" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                  Doctor Practice Portal
                </span>
              </div>

              {/* Title & Tagline */}
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.65rem', color: 'var(--text-main)', letterSpacing: '-0.01em' }}>
                3. I'M A DOCTOR
              </h2>
              <p style={{ fontSize: '0.96rem', color: '#0369a1', fontWeight: 600, lineHeight: 1.5, marginBottom: '1.5rem' }}>
                For licensed dentists & dental surgeons managing appointments, patients, and clinical treatments.
              </p>

              {/* Feature Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginBottom: '2rem' }}>
                {[
                  { text: 'Appointment calendar & walk-in offline bookings', icon: Calendar },
                  { text: 'Digital dental records with 32-teeth interactive chart', icon: FileText },
                  { text: 'Official e-prescriptions with digital verification code', icon: Sparkles },
                  { text: 'Live telehealth video consultations & direct chat', icon: Video },
                  { text: 'Clinic management, available slots & practice analytics', icon: Stethoscope }
                ].map((f, idx) => {
                  const Icon = f.icon;
                  return (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      <CheckCircle2 size={18} color="#0284c7" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 500 }}>
                        {f.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Launch CTA */}
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{
                width: '100%',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #0284c7 0%, #0d9488 100%)',
                borderColor: '#0284c7'
              }}
              onClick={(e) => { e.stopPropagation(); handleSelectRole('doctor'); }}
            >
              <span>Continue as Doctor</span>
              <ArrowRight size={18} />
            </button>
          </motion.div>
        </div>

        {/* Administrative Portal Footer if Admin */}
        {isAdmin && (
          <div
            className="glass-panel"
            style={{
              padding: '1.25rem 1.75rem',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'var(--card-glass)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Shield size={20} color="var(--purple-primary)" />
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Authorized Clinical Administrator Access Detected
              </span>
            </div>
            <button
              onClick={() => handleSelectRole('admin')}
              className="btn btn-secondary btn-sm"
              style={{ fontWeight: 700 }}
            >
              Launch Admin Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
