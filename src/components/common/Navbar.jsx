import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useApp, languages } from '../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Menu,
  X,
  Globe,
  Sun,
  Moon,
  User,
  LogOut,
  ChevronDown,
  BookOpen,
  HelpCircle,
  MapPin,
  Calendar,
  MessageSquare,
  Shield,
  GraduationCap,
  Activity,
  HeartPulse,
  UserCheck,
  Info,
  UserPlus,
  Award,
  Search,
  Bell,
  AlertTriangle
} from 'lucide-react';

export const Navbar = () => {
  const { t } = useTranslation();
  const { user, isGuest, isAdmin, isDoctor, logout, switchRole, loginAsGuest } = useAuth();
  const {
    theme,
    toggleTheme,
    addToast,
    setIsSearchOpen,
    setIsEmergencyPanelOpen,
    setIsSidebarOpen,
    notifications,
    markNotificationAsRead,
    clearAllNotifications,
    language,
    setLanguage
  } = useApp();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [showGuestInfoModal, setShowGuestInfoModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentLang = languages.find(l => l.code === language) || languages[0];

  const handleGuestNavEntry = () => {
    loginAsGuest();
    addToast({
      title: t('nav.enteredAsGuest'),
      message: t('nav.enteredAsGuestMsg'),
      type: 'info'
    });
    navigate('/role-select');
  };

  const unreadNotifsCount = (notifications || []).filter(n => !n.read).length;

  const navLinks = [
    { label: t('nav.lessons'), path: '/lessons', icon: BookOpen },
    { label: t('nav.quizCards'), path: '/quizzes', icon: HelpCircle },
    { label: t('nav.clinics'), path: '/clinics', icon: MapPin },
    { label: t('nav.planner'), path: '/planner', icon: Calendar },
    { label: t('nav.challenges'), path: '/challenges', icon: Award },
    { label: t('nav.glossary'), path: '/glossary', icon: Sparkles },
    { label: t('nav.chatbot'), path: '/chatbot', icon: MessageSquare },
  ];

  const handleLogout = () => {
    logout();
    addToast({ title: t('nav.signedOutTitle'), message: t('nav.signedOutMsg'), type: 'info' });
    navigate('/');
    setUserDropdownOpen(false);
  };

  const handleQuickSwitch = (targetRole) => {
    const res = switchRole(targetRole);
    if (res?.success === false) {
      addToast({ title: t('nav.accessRestricted'), message: res.reason, type: 'warning' });
    } else {
      addToast({
        title: t('nav.roleSwitched'),
        message: t('nav.roleSwitchedMsg', { role: t(`roles.${targetRole}`, { defaultValue: targetRole.toUpperCase() }) }),
        type: 'info'
      });
      setUserDropdownOpen(false);
      navigate(
        targetRole === 'patient'
          ? '/dashboard/patient'
          : targetRole === 'admin'
          ? '/dashboard/admin'
          : targetRole === 'doctor'
          ? '/dashboard/doctor'
          : '/dashboard/learner'
      );
    }
  };

  return (
    <header className="navbar-header">
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
        {/* Left Side: Hamburger Menu Toggle + Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Hamburger Menu Toggle Icon */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            style={{
              width: 40,
              height: 40,
              padding: 0,
              borderRadius: '11px',
              border: '1px solid var(--card-border)',
              background: 'var(--card-bg, #ffffff)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-main)',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              transition: 'all 0.15s ease'
            }}
            title="Open Navigation Menu"
            aria-label="Open Navigation Menu"
          >
            <Menu size={22} color="var(--text-main)" />
          </button>

          {/* Brand Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #0d9488 0%, #7c3aed 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(13, 148, 136, 0.3)'
              }}
            >
              {/* Tooth SVG Icon */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2C7.5 2 4 4.5 4 8c0 2.2 1.3 4.2 2 6.5.8 2.6 1.8 7.5 4 7.5 1.5 0 1.5-3 2-3s.5 3 2 3c2.2 0 3.2-4.9 4-7.5.7-2.3 2-4.3 2-6.5 0-3.5-3.5-6-8-6z" />
              </svg>
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-main)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                Denti<span style={{ color: 'var(--teal-primary)' }}>AI</span>
              </div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Smart Oral Health
              </div>
            </div>
          </Link>
        </div>

        {/* Right Action Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Smart Search Button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="btn btn-ghost btn-sm"
            style={{ width: 36, height: 36, padding: 0, borderRadius: '10px', border: '1px solid var(--card-border)' }}
            title="Search lessons, glossary, clinics... (Click to search)"
            aria-label="Smart Search"
          >
            <Search size={17} color="var(--teal-primary)" />
          </button>

          {/* Emergency Guidance Button */}
          <button
            onClick={() => setIsEmergencyPanelOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 10px',
              borderRadius: '10px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#ef4444',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 700
            }}
            title="Emergency Dental Guidance"
            aria-label="Emergency Dental Guidance"
          >
            <AlertTriangle size={15} color="#ef4444" />
            <span style={{ display: 'none' }} className="emergency-nav-label">Emergency</span>
          </button>

          {/* Notification Center Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              className="btn btn-ghost btn-sm"
              style={{ position: 'relative', width: 36, height: 36, padding: 0, borderRadius: '10px', border: '1px solid var(--card-border)' }}
              title="Notification Center"
              aria-label="Notification Center"
            >
              <Bell size={17} color={unreadNotifsCount > 0 ? 'var(--teal-primary)' : 'var(--text-muted)'} />
              {unreadNotifsCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -3,
                    right: -3,
                    width: 17,
                    height: 17,
                    borderRadius: '50%',
                    background: '#ef4444',
                    color: '#ffffff',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid var(--card-bg, #fff)'
                  }}
                >
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  style={{
                    position: 'absolute',
                    top: '110%',
                    right: 0,
                    width: 320,
                    background: 'var(--card-bg, #fff)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '16px',
                    boxShadow: '0 15px 35px rgba(0,0,0,0.15)',
                    padding: '12px',
                    zIndex: 110
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid var(--card-border)', marginBottom: '8px' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Bell size={15} color="var(--teal-primary)" />
                      <span>Reminders & Alerts</span>
                    </div>
                    {notifications?.length > 0 && (
                      <button
                        onClick={() => {
                          clearAllNotifications();
                          setNotifDropdownOpen(false);
                        }}
                        style={{ background: 'transparent', border: 'none', fontSize: '0.72rem', color: '#ef4444', cursor: 'pointer', fontWeight: 600 }}
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: 280, overflowY: 'auto' }}>
                    {notifications && notifications.length > 0 ? (
                      notifications.map(notif => (
                        <div
                          key={notif.id}
                          onClick={() => markNotificationAsRead(notif.id)}
                          style={{
                            padding: '8px 10px',
                            borderRadius: '10px',
                            background: notif.read ? 'transparent' : 'var(--teal-subtle)',
                            border: '1px solid var(--card-border)',
                            cursor: 'pointer',
                            transition: 'background 0.2s'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.82rem', color: notif.read ? 'var(--text-main)' : 'var(--teal-dark)' }}>
                              {notif.title}
                            </span>
                            {!notif.read && (
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--teal-primary)' }} />
                            )}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.35, marginBottom: '4px' }}>
                            {notif.message}
                          </div>
                          <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                            {notif.time}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                        No active alerts or reminders
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* SMALL GUEST MODE INDICATOR IF IN GUEST SESSION */}
          {user && isGuest && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#fef3c7',
                border: '1px solid #fde68a',
                padding: '4px 10px',
                borderRadius: '20px',
                cursor: 'pointer'
              }}
              onClick={() => setShowGuestInfoModal(true)}
              title="Guest Mode details (Click to learn more or create account)"
            >
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#d97706' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#92400e' }}>
                Guest Mode
              </span>
              <Info size={13} color="#b45309" />
            </div>
          )}

          {/* Language Selector Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="btn btn-ghost btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid var(--card-border)', padding: '6px 10px', borderRadius: '10px' }}
              title="Change Language"
            >
              <span style={{ fontSize: '1rem' }}>{currentLang.flag}</span>
              <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{currentLang.code.toUpperCase()}</span>
              <ChevronDown size={14} />
            </button>

            <AnimatePresence>
              {langDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  style={{
                    position: 'absolute',
                    top: '110%',
                    right: 0,
                    width: 160,
                    background: 'var(--card-bg, #fff)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                    padding: '6px',
                    zIndex: 100
                  }}
                >
                  {languages.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        setLangDropdownOpen(false);
                        addToast({ title: 'Language Updated', message: `Switched to ${lang.label}.`, type: 'info' });
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        color: language === lang.code ? 'var(--teal-primary)' : 'var(--text-main)',
                        fontWeight: language === lang.code ? 700 : 500,
                        background: language === lang.code ? 'var(--teal-subtle)' : 'transparent',
                        textAlign: 'left'
                      }}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="btn btn-ghost btn-sm"
            style={{ width: 36, height: 36, padding: 0, borderRadius: '10px', border: '1px solid var(--card-border)' }}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={17} color="#fbbf24" /> : <Moon size={17} color="#64748b" />}
          </button>

          {/* User Logged In Menu */}
          {user ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 10px 4px 6px',
                  borderRadius: '12px',
                  border: isGuest ? '1px solid #fde68a' : '1px solid rgba(13, 148, 136, 0.3)',
                  background: isGuest ? '#fffbeb' : 'var(--teal-subtle)',
                  cursor: 'pointer'
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '10px',
                    background: isGuest ? '#d97706' : 'var(--teal-primary)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.9rem'
                  }}
                >
                  {user.avatar || (isGuest ? '👤' : user.name.charAt(0))}
                </div>
                <div style={{ textAlign: 'left', display: 'none' }} className="user-name-text">
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.1 }}>
                    {isGuest ? 'Guest User' : user.name.split(' ')[0]}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: isGuest ? '#b45309' : 'var(--teal-dark)', textTransform: 'capitalize' }}>
                    {isGuest ? 'Guest Session' : `${user.role || 'Member'}`}
                  </div>
                </div>
                <ChevronDown size={14} color="var(--teal-dark)" />
              </button>

              <AnimatePresence>
                {userDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    style={{
                      position: 'absolute',
                      top: '110%',
                      right: 0,
                      width: 240,
                      background: 'var(--card-bg, #fff)',
                      border: '1px solid var(--card-border)',
                      borderRadius: '16px',
                      boxShadow: '0 15px 35px rgba(0,0,0,0.14)',
                      padding: '8px',
                      zIndex: 100
                    }}
                  >
                    <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--card-border)', marginBottom: 6 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                        {isGuest ? 'Guest User' : user.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {isGuest ? 'Progress not synced' : user.email}
                      </div>

                      {/* Upgrade Prompt for Guests */}
                      {isGuest && (
                        <Link
                          to="/auth?mode=register"
                          onClick={() => setUserDropdownOpen(false)}
                          className="btn btn-primary btn-sm"
                          style={{ width: '100%', marginTop: '8px', fontSize: '0.78rem', padding: '5px' }}
                        >
                          <UserPlus size={14} /> Create Free Account
                        </Link>
                      )}
                    </div>

                    {/* Navigation items */}
                    <Link
                      to={user.role === 'patient' ? '/dashboard/patient' : user.role === 'admin' ? '/dashboard/admin' : '/dashboard/learner'}
                      onClick={() => setUserDropdownOpen(false)}
                      className="sidebar-link"
                      style={{ padding: '8px 12px' }}
                    >
                      <Activity size={16} />
                      <span>Active Dashboard ({user.role || 'learner'})</span>
                    </Link>

                    {/* Quick Role Switch Actions */}
                    <div style={{ padding: '4px 12px 2px', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Switch Experience Mode
                    </div>
                    <button
                      onClick={() => handleQuickSwitch('learner')}
                      className="sidebar-link"
                      style={{ width: '100%', textAlign: 'left', padding: '6px 12px', background: user.role === 'learner' ? 'var(--teal-subtle)' : 'transparent' }}
                    >
                      <GraduationCap size={15} color="var(--teal-primary)" />
                      <span style={{ fontWeight: user.role === 'learner' ? 700 : 500 }}>Learner Mode</span>
                    </button>
                    <button
                      onClick={() => handleQuickSwitch('patient')}
                      className="sidebar-link"
                      style={{ width: '100%', textAlign: 'left', padding: '6px 12px', background: user.role === 'patient' ? 'var(--purple-subtle)' : 'transparent' }}
                    >
                      <HeartPulse size={15} color="var(--purple-primary)" />
                      <span style={{ fontWeight: user.role === 'patient' ? 700 : 500 }}>Patient Mode</span>
                    </button>

                    {/* Admin Dashboard (Only visible to authorized administrators) */}
                    {isAdmin && (
                      <button
                        onClick={() => handleQuickSwitch('admin')}
                        className="sidebar-link"
                        style={{ width: '100%', textAlign: 'left', padding: '6px 12px' }}
                      >
                        <Shield size={15} color="#0f172a" />
                        <span>Admin Console</span>
                      </button>
                    )}

                    <div style={{ height: 1, background: 'var(--card-border)', margin: '6px 0' }} />

                    <Link
                      to="/role-select"
                      onClick={() => setUserDropdownOpen(false)}
                      className="sidebar-link"
                      style={{ padding: '6px 12px' }}
                    >
                      <Sparkles size={16} />
                      <span>Role Selector Screen</span>
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="sidebar-link"
                      style={{ padding: '6px 12px' }}
                    >
                      <User size={16} />
                      <span>Profile & Settings</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="sidebar-link"
                      style={{ width: '100%', color: '#ef4444', padding: '8px 12px', textAlign: 'left' }}
                    >
                      <LogOut size={16} />
                      <span>{isGuest ? 'Exit Guest Mode' : 'Sign Out'}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Link
                to="/auth?mode=login"
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '0.84rem', fontWeight: 600, padding: '6px 12px' }}
              >
                Login with Email
              </Link>
              <button
                onClick={handleGuestNavEntry}
                className="btn btn-primary btn-sm"
                style={{ fontSize: '0.84rem', fontWeight: 700, padding: '6px 14px' }}
              >
                Continue as Guest
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Guest Mode Info Dialog */}
      {showGuestInfoModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
          onClick={() => setShowGuestInfoModal(false)}
        >
          <div
            style={{
              background: 'var(--card-bg)',
              border: '1px solid var(--card-border)',
              borderRadius: '20px',
              padding: '2rem',
              maxWidth: 480,
              width: '100%',
              boxShadow: 'var(--shadow-xl)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
              <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'var(--warning-subtle)', color: 'var(--warning)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UserCheck size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>Guest Mode Active</h3>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Temporary exploration session</div>
              </div>
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-body)', lineHeight: 1.6, marginBottom: '1rem' }}>
              You are exploring DentiAI without an account. You have full access to interactive lessons, quizzes, 2-minute brushing timer, and clinic finder.
            </p>
            <div style={{ padding: '10px 14px', background: 'var(--card-inner-bg)', borderRadius: '10px', border: '1px solid var(--card-border)', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              ⚠️ Chat conversations with DentiBot and saved streaks may not persist after you close this browser.
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setShowGuestInfoModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                Continue as Guest
              </button>
              <Link
                to="/auth?mode=register"
                onClick={() => setShowGuestInfoModal(false)}
                className="btn btn-primary"
                style={{ flex: 1.2 }}
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Styles for Navbar Labels */}
      <style>{`
        @media (min-width: 900px) {
          .user-name-text { display: block !important; }
        }
        @media (min-width: 640px) {
          .emergency-nav-label { display: inline !important; }
        }
      `}</style>
    </header>
  );
};
