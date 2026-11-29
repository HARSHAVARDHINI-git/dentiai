import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp, languages } from '../context/AppContext';
import { ToothMascot } from '../components/common/ToothMascot';
import { Modal } from '../components/common/Modal';
import {
  User,
  Mail,
  Shield,
  Bell,
  Sun,
  Moon,
  Globe,
  Sliders,
  Download,
  CheckCircle2,
  Lock,
  Sparkles,
  UserCheck,
  UserPlus,
  Type,
  Contrast,
  Zap,
  Trash2,
  AlertTriangle
} from 'lucide-react';

export const ProfileSettingsPage = () => {
  const { user, isGuest, updateProfile, logout } = useAuth();
  const {
    language,
    setLanguage,
    theme,
    toggleTheme,
    fontSize,
    setFontSize,
    highContrast,
    toggleHighContrast,
    reducedMotion,
    toggleReducedMotion,
    addToast
  } = useApp();

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || (isGuest ? 'Guest User' : ''),
    email: user?.email || '',
    avatar: user?.avatar || '🌟'
  });

  const [notifications, setNotifications] = useState({
    brushingAlerts: true,
    clinicReminders: true,
    weeklyDigest: false,
    quizMilestones: true
  });

  const [deleteDataModalOpen, setDeleteDataModalOpen] = useState(false);

  const avatarOptions = ['🦷', '🎓', '🌟', '🛡️', '🦸‍♂️', '✨', '💖', '🔬'];

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile(formData);
    addToast({ title: 'Profile Updated', message: 'Your settings have been saved successfully.', type: 'success' });
  };

  const handleExportData = () => {
    const exportData = {
      profile: user,
      settings: { language, theme, fontSize, highContrast, reducedMotion, notifications },
      routine: localStorage.getItem('denti_routine'),
      challenges: localStorage.getItem('denti_challenges'),
      appointmentNotes: localStorage.getItem('denti_appointment_notes'),
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DentiAI_Health_Profile_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ title: 'Data Exported 📦', message: 'Health record saved as JSON file.', type: 'success' });
  };

  const handlePurgeAllData = () => {
    // Safely remove all denti_* localStorage entries
    const keysToRemove = [
      'denti_user',
      'denti_token',
      'denti_role',
      'denti_bookmarks',
      'denti_routine',
      'denti_challenges',
      'denti_appointment_notes',
      'denti_notifications',
      'denti_feedback_submissions',
      'denti_contrast',
      'denti_font_size',
      'denti_reduced_motion'
    ];
    keysToRemove.forEach(k => localStorage.removeItem(k));

    logout();
    setDeleteDataModalOpen(false);
    addToast({
      title: 'All Personal Data Purged 🗑️',
      message: 'All local session files and clinical records have been deleted securely.',
      type: 'info'
    });
    navigate('/');
  };

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container" style={{ maxWidth: 960 }}>
        {/* Guest Mode Upgrade Banner */}
        {isGuest && (
          <div
            style={{
              padding: '1rem 1.5rem',
              borderRadius: '16px',
              background: '#fffbeb',
              border: '1px solid #fde68a',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              marginBottom: '2rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <UserCheck size={20} color="#b45309" />
              <div>
                <strong style={{ color: '#92400e', fontSize: '0.92rem' }}>You are viewing settings in Guest Mode</strong>
                <div style={{ color: '#78350f', fontSize: '0.8rem' }}>Preferences and data will not sync across other devices without an account.</div>
              </div>
            </div>
            <Link to="/auth?mode=register" className="btn btn-primary btn-sm">
              <UserPlus size={15} />
              <span>Create Free Account</span>
            </Link>
          </div>
        )}

        {/* Header */}
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 3rem' }}>
          <span className="badge badge-purple" style={{ marginBottom: '0.75rem' }}>Account & Accessibility</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
            Profile & <span className="purple-gradient-text">Preferences</span>
          </h1>
          <p style={{ fontSize: '1.02rem', color: 'var(--text-muted)' }}>
            Configure your personal avatar, accessibility controls (font scale, high contrast, reduced motion), multilingual settings, and privacy options.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '2rem' }}>
          {/* Left Column: Personal Information & Avatar */}
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
              Personal Profile
            </h2>

            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Mascot Avatar Selector */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>
                  Choose Mascot Avatar
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {avatarOptions.map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setFormData({ ...formData, avatar: emoji })}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: '12px',
                        fontSize: '1.4rem',
                        border: formData.avatar === emoji ? '2px solid var(--teal-primary)' : '1px solid var(--card-border)',
                        background: formData.avatar === emoji ? 'var(--teal-subtle)' : 'var(--white)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    style={{ paddingLeft: '38px' }}
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-field"
                    style={{ paddingLeft: '38px' }}
                    required
                  />
                </div>
              </div>

              {/* Current Role Badge */}
              <div style={{ padding: '12px 16px', background: 'var(--off-white)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Active Platform Mode</span>
                  <div style={{ fontWeight: 800, color: 'var(--teal-dark)', textTransform: 'capitalize' }}>{user?.role || 'learner'} Experience</div>
                </div>
                <Link to="/role-select" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--teal-primary)' }}>Switch Role</Link>
              </div>

              <button type="submit" className="btn btn-primary" style={{ padding: '0.85rem', borderRadius: '12px', marginTop: '0.5rem' }}>
                Save Profile Changes
              </button>
            </form>
          </div>

          {/* Right Column: Preferences, Accessibility & Data Privacy */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Accessibility Controls Card */}
            <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
                <Sliders size={20} color="var(--purple-primary)" />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  Accessibility Settings
                </h2>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Font Size Adjustment */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Type size={16} color="var(--teal-primary)" />
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Font Size Scaling</span>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                      Current: {fontSize}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {[
                      { id: 'normal', label: 'Default (100%)' },
                      { id: 'medium', label: 'Medium (115%)' },
                      { id: 'large', label: 'Large (130%)' }
                    ].map(fs => (
                      <button
                        key={fs.id}
                        type="button"
                        onClick={() => {
                          setFontSize(fs.id);
                          addToast({ title: 'Font Size Updated', message: `Scaled to ${fs.label}.`, type: 'info' });
                        }}
                        style={{
                          flex: 1,
                          padding: '6px 8px',
                          borderRadius: '8px',
                          fontSize: '0.78rem',
                          fontWeight: fontSize === fs.id ? 700 : 500,
                          background: fontSize === fs.id ? 'var(--teal-primary)' : 'var(--off-white)',
                          color: fontSize === fs.id ? '#fff' : 'var(--text-main)',
                          border: '1px solid var(--card-border)',
                          cursor: 'pointer'
                        }}
                      >
                        {fs.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* High Contrast Toggle */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Contrast size={16} color="var(--purple-primary)" />
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>High Contrast Mode</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Enhances text borders and clinical contrast</div>
                  </div>
                  <button
                    onClick={toggleHighContrast}
                    className="btn btn-secondary btn-sm"
                    style={{
                      background: highContrast ? 'var(--purple-primary)' : undefined,
                      color: highContrast ? '#fff' : undefined
                    }}
                  >
                    {highContrast ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                {/* Reduced Motion Toggle */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Zap size={16} color="#f59e0b" />
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Reduced Motion</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Disables animations for patient comfort</div>
                  </div>
                  <button
                    onClick={toggleReducedMotion}
                    className="btn btn-secondary btn-sm"
                    style={{
                      background: reducedMotion ? '#f59e0b' : undefined,
                      color: reducedMotion ? '#fff' : undefined
                    }}
                  >
                    {reducedMotion ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                {/* Theme Selector */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Color Theme</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Toggle between light & dark interface</div>
                  </div>
                  <button onClick={toggleTheme} className="btn btn-secondary btn-sm">
                    {theme === 'dark' ? <Sun size={15} color="#fbbf24" /> : <Moon size={15} color="#64748b" />}
                    <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
                  </button>
                </div>

                {/* Language Preference */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Language</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Platform content and DentiBot translation</div>
                  </div>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="select-field"
                    style={{ width: 140, padding: '6px 10px', fontSize: '0.85rem' }}
                  >
                    {languages.map(l => (
                      <option key={l.code} value={l.code}>{l.flag} {l.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Data Export & Privacy Data Purge */}
            <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text-main)' }}>
                Data Privacy & Control
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
                Your oral health data belongs solely to you. You can export your clinical profile or completely delete all locally saved records at any time.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button onClick={handleExportData} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                  <Download size={16} />
                  <span>Export Complete Dental Record (JSON)</span>
                </button>

                <button
                  onClick={() => setDeleteDataModalOpen(true)}
                  className="btn btn-secondary"
                  style={{ width: '100%', justifyContent: 'center', color: '#ef4444', borderColor: '#fca5a5' }}
                >
                  <Trash2 size={16} />
                  <span>Delete All Saved User Data</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CONFIRM DATA PURGE MODAL */}
      <Modal
        isOpen={deleteDataModalOpen}
        onClose={() => setDeleteDataModalOpen(false)}
        title="Delete All Saved User Data?"
        maxWidth={480}
      >
        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
          <div style={{ width: 64, height: 64, borderRadius: '20px', background: '#fee2e2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
            <AlertTriangle size={32} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 8px' }}>
            Permanently Remove Clinical Data?
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '1.5rem' }}>
            This will permanently erase your daily brushing logs, habit streaks, appointment preparation notes, bookmark library, and notification configurations from this browser. This action cannot be undone.
          </p>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setDeleteDataModalOpen(false)}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handlePurgeAllData}
              className="btn btn-primary"
              style={{ flex: 1.2, background: '#ef4444', borderColor: '#ef4444' }}
            >
              Yes, Delete Everything
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
