import React, { useEffect } from 'react';
import { NavLink, useLocation, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  Award,
  Sparkles,
  Bot,
  MessageSquare,
  History,
  Trophy,
  Star,
  Settings,
  LogOut,
  X,
  HeartPulse,
  MapPin,
  Calendar,
  Clock,
  Shield,
  User,
  LogIn,
  UserCheck,
  ChevronRight,
  Flame,
  Stethoscope,
  FileText
} from 'lucide-react';

export const LeftSidebar = () => {
  const { t } = useTranslation();
  const { user, isGuest, isAdmin, logout, loginAsGuest } = useAuth();
  const { isSidebarOpen, setIsSidebarOpen, addToast } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  // Close sidebar on pressing Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen, setIsSidebarOpen]);

  // Lock body scroll when mobile sidebar is open
  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSidebarOpen]);

  const handleLogout = () => {
    logout();
    setIsSidebarOpen(false);
    addToast({ title: 'Signed Out', message: 'You have been safely signed out.', type: 'info' });
    navigate('/');
  };

  const handleGuestEntry = () => {
    loginAsGuest();
    setIsSidebarOpen(false);
    addToast({
      title: 'Entered as Guest 👤',
      message: 'Welcome! Choose your primary experience role to get started.',
      type: 'info'
    });
    navigate('/role-select');
  };

  const role = user?.role || 'learner';

  // LEARNER SIDEBAR NAVIGATION
  const learnerNavItems = [
    { label: t('nav.dashboard', { defaultValue: 'Dashboard' }), path: '/dashboard/learner', icon: LayoutDashboard },
    { label: t('nav.lessons', { defaultValue: 'Lessons' }), path: '/lessons', icon: BookOpen },
    { label: t('nav.quizCards', { defaultValue: 'Quiz & Cards' }), path: '/quizzes', icon: HelpCircle },
    { label: t('nav.challenges', { defaultValue: 'Daily Challenges' }), path: '/challenges', icon: Award },
    { label: t('nav.glossary', { defaultValue: 'Dental Glossary' }), path: '/glossary', icon: Sparkles },
    { label: t('nav.chatbot', { defaultValue: 'AI Chatbot' }), path: '/chatbot', icon: MessageSquare },
    { label: t('chatbot.chatHistory', { defaultValue: 'Chat History' }), path: '/chatbot', icon: History, state: { showHistory: true } },
    { label: t('learner.achievements', { defaultValue: 'Progress & Achievements' }), path: '/dashboard/learner', icon: Trophy, hash: '#achievements' },
    { label: t('roleSelect.adminFeatures.5', { defaultValue: 'Feedback' }), path: '/feedback', icon: Star },
    { label: t('nav.profile', { defaultValue: 'Settings' }), path: '/profile', icon: Settings }
  ];

  // PATIENT SIDEBAR NAVIGATION
  const patientNavItems = [
    { label: t('nav.dashboard', { defaultValue: 'Dashboard' }), path: '/dashboard/patient', icon: HeartPulse },
    { label: t('nav.chatbot', { defaultValue: 'AI Chatbot' }), path: '/chatbot', icon: MessageSquare },
    { label: t('patient.oralCareResources', { defaultValue: 'Oral Health Guidance' }), path: '/lessons', icon: BookOpen },
    { label: t('nav.clinics', { defaultValue: 'Clinic Finder' }), path: '/clinics', icon: MapPin },
    { label: t('nav.planner', { defaultValue: 'Oral Planner' }), path: '/planner', icon: Calendar },
    { label: t('patient.oralCareReminders', { defaultValue: 'Daily Reminders' }), path: '/planner', icon: Clock, hash: '#reminders' },
    { label: t('nav.glossary', { defaultValue: 'Dental Resources' }), path: '/glossary', icon: Sparkles },
    { label: t('roleSelect.adminFeatures.5', { defaultValue: 'Feedback' }), path: '/feedback', icon: Star },
    { label: t('nav.profile', { defaultValue: 'Settings' }), path: '/profile', icon: Settings }
  ];

  // DOCTOR SIDEBAR NAVIGATION
  const doctorNavItems = [
    { label: t('doctor.dashboardTitle', { defaultValue: 'Doctor Dashboard' }), path: '/dashboard/doctor', icon: LayoutDashboard },
    { label: t('doctor.appointmentCalendar', { defaultValue: 'Appointments Calendar' }), path: '/dashboard/doctor?tab=appointments', icon: Calendar },
    { label: t('doctor.walkInConsultation', { defaultValue: 'Walk-in Consultation' }), path: '/dashboard/doctor?tab=walkin', icon: Clock },
    { label: t('patient.myMedicalRecords', { defaultValue: 'Patient Dental Records' }), path: '/dashboard/doctor?tab=patients', icon: FileText },
    { label: t('doctor.clinicalNotes', { defaultValue: 'Clinical Notes & Rx' }), path: '/dashboard/doctor?tab=notes', icon: Stethoscope },
    { label: t('doctor.manageSlots', { defaultValue: 'Clinic Profile & Slots' }), path: '/dashboard/doctor?tab=slots', icon: MapPin },
    { label: t('doctor.analytics', { defaultValue: 'Practice Analytics' }), path: '/dashboard/doctor?tab=analytics', icon: Trophy },
    { label: t('nav.chatbot', { defaultValue: 'AI Clinical Assistant' }), path: '/chatbot', icon: MessageSquare },
    { label: t('nav.profile', { defaultValue: 'Settings' }), path: '/profile', icon: Settings }
  ];

  // ADMIN SIDEBAR NAVIGATION
  const adminNavItems = [
    { label: t('roleSelect.adminTitle', { defaultValue: 'Admin Dashboard' }), path: '/dashboard/admin', icon: LayoutDashboard },
    { label: t('roleSelect.adminFeatures.1', { defaultValue: 'Doctor Verification' }), path: '/dashboard/admin?tab=doctors', icon: Stethoscope },
    { label: t('roleSelect.adminFeatures.0', { defaultValue: 'User Directory' }), path: '/dashboard/admin?tab=users', icon: User },
    { label: t('roleSelect.adminFeatures.3', { defaultValue: 'Clinic Bookings' }), path: '/dashboard/admin?tab=bookings', icon: Calendar },
    { label: t('roleSelect.adminFeatures.2', { defaultValue: 'Real-time Telemetry' }), path: '/dashboard/admin?tab=telemetry', icon: Sparkles },
    { label: t('roleSelect.adminFeatures.5', { defaultValue: 'Platform Feedback' }), path: '/feedback', icon: Star },
    { label: t('nav.profile', { defaultValue: 'System Settings' }), path: '/profile', icon: Settings }
  ];

  // UNREGISTERED / GUEST WHO HAS NOT CHOSEN ROLE
  const guestUnselectedNavItems = [
    { label: t('roleSelect.roleSelectorScreen', { defaultValue: 'Role Selection' }), path: '/role-select', icon: Sparkles },
    { label: t('nav.lessons', { defaultValue: 'Learning Lessons' }), path: '/lessons', icon: BookOpen },
    { label: t('nav.quizCards', { defaultValue: 'Quiz & Flashcards' }), path: '/quizzes', icon: HelpCircle },
    { label: t('nav.chatbot', { defaultValue: 'AI Dental Chatbot' }), path: '/chatbot', icon: MessageSquare },
    { label: t('nav.clinics', { defaultValue: 'Nearby Clinics' }), path: '/clinics', icon: MapPin },
    { label: t('roleSelect.adminFeatures.5', { defaultValue: 'Feedback & Support' }), path: '/feedback', icon: Star }
  ];

  const navItems = !user
    ? guestUnselectedNavItems
    : isAdmin
    ? adminNavItems
    : role === 'doctor'
    ? doctorNavItems
    : role === 'patient'
    ? patientNavItems
    : learnerNavItems;

  return (
    <AnimatePresence>
      {isSidebarOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1200 }}>
          {/* Dark Translucent Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setIsSidebarOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(5px)',
              WebkitBackdropFilter: 'blur(5px)'
            }}
            aria-hidden="true"
          />

          {/* Animated Left Sidebar Drawer */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 240 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              bottom: 0,
              width: 320,
              maxWidth: '85vw',
              background: 'var(--card-bg, #ffffff)',
              borderRight: '1px solid var(--card-border, #e2e8f0)',
              boxShadow: '8px 0 32px rgba(15, 23, 42, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              zIndex: 1201,
              overflowY: 'auto'
            }}
            aria-label="Navigation Sidebar"
          >
            {/* Top Header */}
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1.25rem 1.25rem 1rem',
                  borderBottom: '1px solid var(--card-border, #e2e8f0)'
                }}
              >
                {/* Brand */}
                <Link
                  to="/"
                  onClick={() => setIsSidebarOpen(false)}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, #0d9488 0%, #7c3aed 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 10px rgba(13, 148, 136, 0.3)'
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2C7.5 2 4 4.5 4 8c0 2.2 1.3 4.2 2 6.5.8 2.6 1.8 7.5 4 7.5 1.5 0 1.5-3 2-3s.5 3 2 3c2.2 0 3.2-4.9 4-7.5.7-2.3 2-4.3 2-6.5 0-3.5-3.5-6-8-6z" />
                    </svg>
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-main)', lineHeight: 1.1 }}>
                      Denti<span style={{ color: 'var(--teal-primary)' }}>AI</span>
                    </div>
                    <div style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Smart Oral Health
                    </div>
                  </div>
                </Link>

                {/* Close Button */}
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="btn btn-ghost btn-sm"
                  style={{ width: 34, height: 34, padding: 0, borderRadius: '8px', border: '1px solid var(--card-border)' }}
                  aria-label="Close sidebar"
                  title="Close sidebar"
                >
                  <X size={18} color="var(--text-muted)" />
                </button>
              </div>

              {/* User Role & Login Status Card */}
              <div style={{ padding: '1rem 1.25rem 0.75rem' }}>
                {user ? (
                  <div
                    style={{
                      padding: '0.9rem',
                      borderRadius: '14px',
                      background: isGuest
                        ? 'linear-gradient(135deg, rgba(254, 243, 199, 0.6) 0%, rgba(240, 253, 250, 0.6) 100%)'
                        : 'linear-gradient(135deg, rgba(13, 148, 136, 0.08) 0%, rgba(124, 58, 237, 0.08) 100%)',
                      border: isGuest ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid rgba(13, 148, 136, 0.2)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: '10px',
                          background: isGuest ? '#d97706' : 'var(--gradient-brand)',
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.1rem',
                          fontWeight: 700,
                          flexShrink: 0
                        }}
                      >
                        {user.avatar || (isGuest ? '👤' : user.name.charAt(0))}
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            color: 'var(--text-main)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {isGuest ? 'Guest User' : user.name}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                          <span
                            className={isGuest ? 'badge badge-amber' : role === 'patient' ? 'badge badge-teal' : 'badge badge-purple'}
                            style={{ fontSize: '0.68rem', padding: '2px 8px' }}
                          >
                            {isAdmin ? '🛡️ Admin' : isGuest ? '👤 Guest Mode' : role === 'patient' ? '🦷 Patient Mode' : '🎓 Learner Mode'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Switch Role Quick Link */}
                    <div
                      style={{
                        marginTop: '0.75rem',
                        paddingTop: '0.65rem',
                        borderTop: '1px solid rgba(0, 0, 0, 0.06)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Experience:</span>
                      <Link
                        to="/role-select"
                        onClick={() => setIsSidebarOpen(false)}
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: 'var(--teal-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '2px'
                        }}
                      >
                        <span>Switch Role</span>
                        <ChevronRight size={13} />
                      </Link>
                    </div>
                  </div>
                ) : (
                  /* Unauthenticated Prompt */
                  <div
                    style={{
                      padding: '1rem',
                      borderRadius: '14px',
                      background: 'var(--gradient-card)',
                      border: '1px solid var(--card-border)'
                    }}
                  >
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                      Welcome to DentiAI ✨
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                      Choose an entry method to unlock interactive learning and patient care:
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <Link
                        to="/auth?mode=login"
                        onClick={() => setIsSidebarOpen(false)}
                        className="btn btn-primary btn-sm"
                        style={{ justifyContent: 'center', width: '100%', fontSize: '0.82rem', padding: '6px 12px' }}
                      >
                        <LogIn size={15} />
                        <span>Login with Email</span>
                      </Link>
                      <button
                        onClick={handleGuestEntry}
                        className="btn btn-secondary btn-sm"
                        style={{ justifyContent: 'center', width: '100%', fontSize: '0.82rem', padding: '6px 12px' }}
                      >
                        <UserCheck size={15} />
                        <span>Continue as Guest</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation Section Title */}
              <div
                style={{
                  padding: '0.6rem 1.25rem 0.4rem',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em'
                }}
              >
                {role === 'patient' ? 'Patient Care Menu' : role === 'admin' ? 'Administration' : 'Learner Menu'}
              </div>

              {/* Navigation Items List */}
              <nav style={{ padding: '0 0.75rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {navItems.map((item, idx) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path && (!item.hash || location.hash === item.hash);

                  return (
                    <Link
                      key={`${item.path}-${idx}`}
                      to={item.path}
                      onClick={() => setIsSidebarOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        padding: '9px 14px',
                        borderRadius: '10px',
                        textDecoration: 'none',
                        fontSize: '0.9rem',
                        fontWeight: isActive ? 700 : 500,
                        color: isActive ? 'var(--teal-primary)' : 'var(--text-main)',
                        background: isActive
                          ? 'linear-gradient(135deg, rgba(13, 148, 136, 0.12) 0%, rgba(124, 58, 237, 0.06) 100%)'
                          : 'transparent',
                        borderLeft: isActive ? '3px solid var(--teal-primary)' : '3px solid transparent',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Icon
                          size={18}
                          color={isActive ? 'var(--teal-primary)' : 'var(--text-muted)'}
                          style={{ flexShrink: 0 }}
                        />
                        <span>{item.label}</span>
                      </div>
                      {isActive && (
                        <div
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: 'var(--teal-primary)'
                          }}
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Footer Actions */}
            <div
              style={{
                padding: '1rem 1.25rem 1.5rem',
                borderTop: '1px solid var(--card-border, #e2e8f0)',
                background: 'var(--card-bg, #ffffff)'
              }}
            >
              {user ? (
                <button
                  onClick={handleLogout}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: '#fef2f2',
                    border: '1px solid #fee2e2',
                    color: '#ef4444',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  <LogOut size={17} color="#ef4444" />
                  <span>{isGuest ? 'Exit Guest Mode' : 'Sign Out'}</span>
                </button>
              ) : (
                <Link
                  to="/auth?mode=login"
                  onClick={() => setIsSidebarOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    background: 'var(--teal-subtle)',
                    border: '1px solid rgba(13, 148, 136, 0.25)',
                    color: 'var(--teal-primary)',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                    justifyContent: 'center'
                  }}
                >
                  <LogIn size={17} />
                  <span>Sign In / Register</span>
                </Link>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
