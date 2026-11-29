import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  Clock,
  Sparkles,
  Calendar,
  MapPin,
  MessageSquare,
  Award,
  Users,
  Settings,
  ShieldCheck,
  HeartPulse,
  Flame,
  ChevronRight
} from 'lucide-react';

export const Sidebar = ({ currentRole }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const role = currentRole || user?.role || 'learner';

  const learnerItems = [
    { label: t('nav.dashboard', { defaultValue: 'Dashboard' }), path: '/dashboard/learner', icon: LayoutDashboard },
    { label: t('nav.lessons', { defaultValue: 'Lessons' }), path: '/lessons', icon: BookOpen },
    { label: t('nav.quizCards', { defaultValue: 'Quiz & Cards' }), path: '/quizzes', icon: HelpCircle },
    { label: t('nav.challenges', { defaultValue: 'Daily Challenges' }), path: '/challenges', icon: Award },
    { label: t('nav.glossary', { defaultValue: 'Dental Glossary' }), path: '/glossary', icon: Sparkles },
    { label: t('nav.chatbot', { defaultValue: 'AI Chatbot' }), path: '/chatbot', icon: MessageSquare },
    { label: t('chatbot.chatHistory', { defaultValue: 'Chat History' }), path: '/chatbot', icon: Clock },
    { label: t('learner.achievements', { defaultValue: 'Progress & Achievements' }), path: '/dashboard/learner', icon: Award },
    { label: t('roleSelect.adminFeatures.5', { defaultValue: 'Feedback' }), path: '/feedback', icon: MessageSquare },
    { label: t('nav.profile', { defaultValue: 'Settings' }), path: '/profile', icon: Settings }
  ];

  const patientItems = [
    { label: t('nav.dashboard', { defaultValue: 'Dashboard' }), path: '/dashboard/patient', icon: HeartPulse },
    { label: t('nav.chatbot', { defaultValue: 'AI Chatbot' }), path: '/chatbot', icon: MessageSquare },
    { label: t('patient.oralCareResources', { defaultValue: 'Oral Health Guidance' }), path: '/lessons', icon: BookOpen },
    { label: t('nav.clinics', { defaultValue: 'Clinic Finder' }), path: '/clinics', icon: MapPin },
    { label: t('nav.planner', { defaultValue: 'Oral Planner' }), path: '/planner', icon: Calendar },
    { label: t('patient.oralCareReminders', { defaultValue: 'Daily Reminders' }), path: '/planner', icon: Clock },
    { label: t('nav.glossary', { defaultValue: 'Dental Resources' }), path: '/glossary', icon: Sparkles },
    { label: t('roleSelect.adminFeatures.5', { defaultValue: 'Feedback' }), path: '/feedback', icon: MessageSquare },
    { label: t('nav.profile', { defaultValue: 'Settings' }), path: '/profile', icon: Settings }
  ];

  const adminItems = [
    { label: t('roleSelect.adminTitle', { defaultValue: 'Admin Dashboard' }), path: '/dashboard/admin', icon: LayoutDashboard },
    { label: t('roleSelect.adminFeatures.0', { defaultValue: 'User Management' }), path: '/dashboard/admin?tab=users', icon: Users },
    { label: t('roleSelect.adminFeatures.3', { defaultValue: 'Clinic Bookings' }), path: '/dashboard/admin?tab=bookings', icon: Calendar },
    { label: t('roleSelect.adminFeatures.5', { defaultValue: 'Feedback Logs' }), path: '/feedback', icon: MessageSquare },
    { label: t('nav.profile', { defaultValue: 'Platform Settings' }), path: '/profile', icon: Settings }
  ];

  const menuItems = role === 'admin' ? adminItems : role === 'patient' ? patientItems : learnerItems;

  return (
    <aside
      style={{
        width: 260,
        flexShrink: 0,
        background: 'var(--card-bg, #ffffff)',
        borderRight: '1px solid var(--card-border, #e2e8f0)',
        padding: '1.5rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '1rem'
      }}
      className="dashboard-sidebar"
    >
      <div>
        {/* User Mini Profile Badge */}
        <div
          style={{
            padding: '1rem',
            background: 'linear-gradient(135deg, rgba(13, 148, 136, 0.08) 0%, rgba(124, 58, 237, 0.08) 100%)',
            borderRadius: '14px',
            border: '1px solid rgba(13, 148, 136, 0.15)',
            marginBottom: '1.5rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '12px',
                background: 'var(--gradient-brand)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                boxShadow: '0 4px 10px rgba(13, 148, 136, 0.25)'
              }}
            >
              {user?.avatar || '🦷'}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name || 'Welcome Member'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                <span className={`badge ${role === 'admin' ? 'badge-purple' : role === 'patient' ? 'badge-blue' : 'badge-teal'}`}>
                  {t('roles.' + role, { defaultValue: role })}
                </span>
                {role === 'learner' && (
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '2px' }}>
                    <Flame size={12} fill="#f59e0b" /> {user?.streakDays || 9}d
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0 8px 6px' }}>
            {t('roles.' + role, { defaultValue: role.toUpperCase() })} {t('common.menu', { defaultValue: 'MENU' })}
          </div>
          {menuItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={idx}
                to={item.path}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                end={item.path.indexOf('?') === -1}
              >
                <Icon size={18} />
                <span style={{ flex: 1 }}>{item.label}</span>
                <ChevronRight size={14} opacity={0.6} />
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Role Switcher Shortcut */}
      <div
        style={{
          padding: '0.85rem 1rem',
          borderRadius: '12px',
          background: 'var(--off-white)',
          border: '1px solid var(--card-border)',
          textAlign: 'center'
        }}
      >
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
          {t('roleSelect.viewingAs', { defaultValue: 'Viewing as' })} <strong>{t('roles.' + role, { defaultValue: role })}</strong>
        </div>
        <NavLink
          to="/role-select"
          className="btn btn-secondary btn-sm"
          style={{ width: '100%', fontSize: '0.8rem', padding: '5px 10px' }}
        >
          {t('roleSelect.switchExperience', { defaultValue: 'Change Mode' })}
        </NavLink>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .dashboard-sidebar {
            width: 100% !important;
            border-right: none !important;
            border-bottom: 1px solid var(--card-border) !important;
          }
        }
      `}</style>
    </aside>
  );
};
