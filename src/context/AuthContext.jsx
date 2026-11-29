import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import i18n, { SUPPORTED_LANGUAGES } from '../i18n';

const AuthContext = createContext();

function syncBackendLanguageToI18n(langCode, isGuest = false) {
  if (!isGuest && langCode && SUPPORTED_LANGUAGES.includes(langCode)) {
    const current = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);
    if (current !== langCode) {
      i18n.changeLanguage(langCode);
    }
    localStorage.setItem('denti_lang', langCode);
  }
}

/**
 * Formats a Django User API object or offline session object into
 * a standardized frontend user representation.
 */
function formatUserData(data, fallbackToken = null) {
  if (!data) return null;
  const raw = data.user || data;
  const token = data.token || fallbackToken || localStorage.getItem('denti_token') || null;
  const doctorProfile = data.doctor_profile || data.doctorProfile || raw.doctor_profile || null;

  const fullName = [raw.first_name, raw.last_name].filter(Boolean).join(' ') ||
    raw.name ||
    (raw.username && !raw.username.startsWith('guest_') ? raw.username : '') ||
    (raw.is_guest || raw.isGuest ? 'Guest User' : 'Learner');

  const role = raw.role || 'learner';
  const isAdmin = role === 'admin';
  const isDoctor = role === 'doctor' || Boolean(raw.isDoctor);
  const isGuest = Boolean(raw.is_guest ?? raw.isGuest ?? false);

  let avatar = raw.avatar;
  if (!avatar) {
    if (isAdmin) avatar = '🛡️';
    else if (isDoctor) avatar = '👨‍⚕️';
    else if (role === 'patient') avatar = '🦷';
    else if (isGuest) avatar = '👤';
    else avatar = '🌟';
  }

  return {
    id: raw.id || null,
    name: fullName,
    email: raw.email || '',
    role,
    avatar,
    isGuest,
    isAdmin,
    isDoctor,
    doctorProfile,
    phone: raw.phone || '',
    preferredLanguage: raw.preferred_language || raw.preferredLanguage || 'en',
    healthScore: raw.health_score ?? raw.healthScore ?? 0,
    streakDays: raw.streak_days ?? raw.streakDays ?? 0,
    xp: raw.xp ?? 0,
    level: raw.level ?? 1,
    joinedDate: raw.date_joined
      ? new Date(raw.date_joined).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : (raw.joinedDate || 'October 2026'),
    isLoggedIn: true,
    token
  };
}

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('denti_token') || null);

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('denti_user_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        delete parsed.password;
        return parsed;
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Keep session in storage (excluding passwords)
  useEffect(() => {
    if (user) {
      const sanitizedUser = { ...user };
      delete sanitizedUser.password;
      localStorage.setItem('denti_user_session', JSON.stringify(sanitizedUser));
    } else {
      localStorage.removeItem('denti_user_session');
    }
  }, [user]);

  // Synchronize token state with localStorage
  useEffect(() => {
    if (token) {
      localStorage.setItem('denti_token', token);
    } else {
      localStorage.removeItem('denti_token');
    }
  }, [token]);

  // Optionally verify active session with backend /api/auth/me/
  useEffect(() => {
    if (!token) return;
    const verifySession = async () => {
      try {
        const res = await fetch('/api/auth/me/', {
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            const formatted = formatUserData(data.user, token);
            setUser(prev => ({
              ...prev,
              ...formatted
            }));
            syncBackendLanguageToI18n(formatted.preferredLanguage, formatted.isGuest);
          }
        }
      } catch (e) {
        // Backend offline or unreachable: retain local cached session
      }
    };
    verifySession();
  }, [token]);

  // OPTION A: Email login
  const loginWithEmail = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Try real backend login endpoint
    try {
      const response = await fetch('/api/auth/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          setToken(data.token);
          const formatted = formatUserData(data, data.token);
          setUser(formatted);
          syncBackendLanguageToI18n(formatted.preferredLanguage, formatted.isGuest);
          return formatted;
        }
      } else {
        const errData = await response.json().catch(() => ({}));
        if (errData?.message) {
          throw new Error(errData.message);
        }
      }
    } catch (err) {
      // If it's a known server error (like invalid password), rethrow it
      if (err.message && !err.message.includes('fetch') && !err.message.includes('network')) {
        throw err;
      }
      // If backend is offline or network error, proceed with local fallback
      console.warn('[DentiAI Auth] Backend offline, using client session fallback.');
    }

    throw new Error('Unable to connect to the DentiAI server. Please check that the backend is running and try again.');

  };

  // OPTION A: Email registration
  const registerWithEmail = async ({ name, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Try real backend registration endpoint
    const activeLang = (i18n.resolvedLanguage || i18n.language || localStorage.getItem('denti_lang') || 'en').slice(0, 2);
    const prefLang = SUPPORTED_LANGUAGES.includes(activeLang) ? activeLang : 'en';
    try {
      const response = await fetch('/api/auth/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email: normalizedEmail, password, preferred_language: prefLang })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          setToken(data.token);
          const formatted = formatUserData(data, data.token);
          setUser(formatted);
          syncBackendLanguageToI18n(formatted.preferredLanguage, formatted.isGuest);
          return formatted;
        }
      } else {
        const errData = await response.json().catch(() => ({}));
        const msg = errData?.message || (errData?.errors ? Object.values(errData.errors).flat().join(' ') : null);
        if (msg) {
          throw new Error(msg);
        }
      }
    } catch (err) {
      if (err.message && !err.message.includes('fetch') && !err.message.includes('network')) {
        throw err;
      }
      console.warn('[DentiAI Auth] Backend offline, using client registration fallback.');
    }

    throw new Error('Unable to connect to the DentiAI server. Registration was not completed. Please try again.');

  };

  // OPTION B: Guest login
  const loginAsGuest = async () => {
    // 1. Try real backend guest endpoint
    try {
      const response = await fetch('/api/auth/guest/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          setToken(data.token);
          const formatted = formatUserData(data, data.token);
          setUser(formatted);
          syncBackendLanguageToI18n(formatted.preferredLanguage, formatted.isGuest);
          return formatted;
        }
      }
    } catch (e) {
      console.warn('[DentiAI Auth] Backend offline, using guest local fallback.');
    }

    // 2. Offline / Demo fallback
    const guestUser = {
      name: 'Guest User',
      email: '',
      role: 'learner',
      avatar: '👤',
      isGuest: true,
      isAdmin: false,
      healthScore: 75,
      streakDays: 1,
      xp: 50,
      level: 1,
      joinedDate: 'Today',
      isLoggedIn: true,
      token: null
    };

    setUser(guestUser);
    return guestUser;
  };

  const logout = async () => {
    if (token && token !== 'demo-local-token') {
      try {
        await fetch('/api/auth/logout/', {
          method: 'POST',
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json'
          }
        });
      } catch (e) {
        /* ignore network error on logout */
      }
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem('denti_token');
    localStorage.removeItem('denti_user_session');
  };

  const switchRole = async (newRole) => {
    if (!user) return { success: false };

    // Security guard: Restrict admin role to authorized administrators only
    if (newRole === 'admin' && !user.isAdmin) {
      return { success: false, reason: 'Administrative access requires authorized clinical credentials.' };
    }

    if (!token || user.isGuest) {
      return { success: false, reason: 'Sign in to your account before changing roles.' };
    }

    try {
      const response = await fetch('/api/auth/switch-role/', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ role: newRole })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.user) {
        return { success: false, reason: data.message || 'The server did not authorize this role change.' };
      }
      const formatted = formatUserData(data, token);
      setUser(formatted);
      return { success: true, user: formatted };
    } catch {
      return { success: false, reason: 'Unable to reach the server. Your role was not changed.' };
    }
  };

  const registerDoctor = async (doctorData) => {
    const activeLang = (i18n.resolvedLanguage || i18n.language || localStorage.getItem('denti_lang') || 'en').slice(0, 2);
    const prefLang = SUPPORTED_LANGUAGES.includes(activeLang) ? activeLang : 'en';
    try {
      const response = await fetch('/api/auth/register-doctor/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...doctorData, preferred_language: prefLang })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          setToken(data.token);
          const formatted = formatUserData(data, data.token);
          setUser(formatted);
          syncBackendLanguageToI18n(formatted.preferredLanguage, formatted.isGuest);
          return formatted;
        }
      } else {
        const errData = await response.json().catch(() => ({}));
        const msg = errData?.message || (errData?.errors ? Object.values(errData.errors).flat().join(' ') : null);
        if (msg) throw new Error(msg);
      }
    } catch (err) {
      if (err.message && !err.message.includes('fetch') && !err.message.includes('network')) {
        throw err;
      }
      console.warn('[DentiAI Auth] Backend offline, using demo doctor registration fallback.');
    }

    throw new Error('Unable to connect to the DentiAI server. Doctor registration was not completed. Please try again.');

  };

  const updateProfile = async (fields) => {
    const safeFields = { ...fields };
    delete safeFields.password;

    if (token && token !== 'demo-local-token') {
      try {
        await fetch('/api/auth/profile/', {
          method: 'PATCH',
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(safeFields)
        });
      } catch (e) {
        /* ignore network error */
      }
    }

    setUser((prev) => ({ ...prev, ...safeFields }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isGuest: !!user?.isGuest,
        isAdmin: !!user?.isAdmin,
        isDoctor: !!user?.isDoctor || user?.role === 'doctor',
        doctorProfile: user?.doctorProfile,
        login: loginWithEmail,
        loginWithEmail,
        register: registerWithEmail,
        registerWithEmail,
        registerDoctor,
        loginAsGuest,
        logout,
        switchRole,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
