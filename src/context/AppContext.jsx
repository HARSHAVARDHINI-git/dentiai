import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext';
import { SUPPORTED_LANGUAGES, applyLanguageToDocument } from '../i18n';

const AppContext = createContext();

export const languages = [
  { code: 'en', label: 'English', nativeLabel: 'English', flag: '🇬🇧', speechLang: 'en-US' },
  { code: 'ta', label: 'தமிழ் (Tamil)', nativeLabel: 'தமிழ்', flag: '🇮🇳', speechLang: 'ta-IN' },
  { code: 'hi', label: 'हिन्दी (Hindi)', nativeLabel: 'हिन्दी', flag: '🇮🇳', speechLang: 'hi-IN' },
];

export const AppProvider = ({ children }) => {
  const { t: i18nT, i18n } = useTranslation();
  const auth = useAuth();
  const syncReady = useRef(false);
  const authToken = auth?.token || null;
  const isAuthenticated = Boolean(authToken && auth?.user && !auth?.isGuest);

  const apiRequest = useCallback(async (path, method = 'GET', body = undefined) => {
    if (!authToken) throw new Error('Authentication required');
    const response = await fetch(path, {
      method,
      headers: {
        'Authorization': `Token ${authToken}`,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {})
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || data.error || `Request failed (${response.status})`);
    return data;
  }, [authToken]);
  const [language, setLangState] = useState(() => {
    const saved = localStorage.getItem('denti_lang') || (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);
    return SUPPORTED_LANGUAGES.includes(saved) ? saved : 'en';
  });

  useEffect(() => {
    const handleLangChanged = (lng) => {
      const code = (lng || 'en').slice(0, 2);
      setLangState(SUPPORTED_LANGUAGES.includes(code) ? code : 'en');
    };
    i18n.on('languageChanged', handleLangChanged);
    return () => {
      i18n.off('languageChanged', handleLangChanged);
    };
  }, [i18n]);

  const setLanguage = useCallback((langCode) => {
    const normalized = SUPPORTED_LANGUAGES.includes(langCode) ? langCode : 'en';
    setLangState(normalized);
    i18n.changeLanguage(normalized);
    applyLanguageToDocument(normalized);
    localStorage.setItem('denti_lang', normalized);

    if (auth?.user && !auth?.isGuest && auth?.updateProfile) {
      auth.updateProfile({ preferred_language: normalized });
    }
  }, [i18n, auth]);

  const [theme, setTheme] = useState(() => localStorage.getItem('denti_theme') || 'light');
  const [reducedMotion, setReducedMotion] = useState(() => localStorage.getItem('denti_reduced_motion') === 'true');
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('denti_font_size') || 'normal');
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('denti_contrast') === 'high');

  // Modals for Unified Search, Emergency Guidance & Animated Left Sidebar
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isEmergencyPanelOpen, setIsEmergencyPanelOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [toasts, setToasts] = useState([]);

  // Bookmarked / Favorite lessons
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('denti_bookmarks')) || [];
    } catch {
      return [];
    }
  });

  // Daily Routine checklist
  const [dailyRoutine, setDailyRoutine] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('denti_routine')) || {
        morningBrush: false,
        nightBrush: false,
        flossing: false,
        mouthwash: false,
        tongueClean: false,
        waterCups: 0
      };
    } catch {
      return { morningBrush: false, nightBrush: false, flossing: false, mouthwash: false, tongueClean: false, waterCups: 0 };
    }
  });

  // Daily Oral Health Challenges State
  const [dailyChallenges, setDailyChallenges] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('denti_challenges')) || {
        c1: false, c2: false, c3: false, c4: false, c5: false, c6: false, c7: false
      };
    } catch {
      return { c1: false, c2: false, c3: false, c4: false, c5: false, c6: false, c7: false };
    }
  });

  // Appointment Preparation Notes for Patient
  const [appointmentNotes, setAppointmentNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('denti_appointment_notes')) || {
        dentistName: '',
        visitDate: '',
        mainConcerns: '',
        medications: '',
        questions: []
      };
    } catch {
      return { dentistName: '', visitDate: '', mainConcerns: '', medications: '', questions: [] };
    }
  });

  // Notification Center
  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('denti_notifications')) || [];
    } catch {
      return [];
    }
  });

  // Hydrate user-owned application data from the backend after authentication.
  // localStorage remains only a local cache/preferences store; authenticated data
  // is reloaded from the server so it follows the user across devices.
  useEffect(() => {
    let cancelled = false;
    syncReady.current = false;
    if (!isAuthenticated) {
      setBookmarks([]);
      setDailyRoutine({ morningBrush: false, nightBrush: false, flossing: false, mouthwash: false, tongueClean: false, waterCups: 0 });
      setAppointmentNotes({ dentistName: '', visitDate: '', mainConcerns: '', medications: '', questions: [] });
      setNotifications([]);
      return undefined;
    }

    // Clear the previous account's private state before loading the new account.
    setBookmarks([]);
    setDailyRoutine({ morningBrush: false, nightBrush: false, flossing: false, mouthwash: false, tongueClean: false, waterCups: 0 });
    setAppointmentNotes({ dentistName: '', visitDate: '', mainConcerns: '', medications: '', questions: [] });
    setNotifications([]);

    (async () => {
      try {
        const [routine, notes, saved, inbox] = await Promise.all([
          apiRequest('/api/routine/'),
          apiRequest('/api/appointments/notes/'),
          apiRequest('/api/bookmarks/'),
          apiRequest('/api/notifications/')
        ]);
        if (cancelled) return;
        setDailyRoutine({
          morningBrush: Boolean(routine.morning_brush),
          nightBrush: Boolean(routine.night_brush),
          flossing: Boolean(routine.flossing),
          mouthwash: Boolean(routine.mouthwash),
          tongueClean: Boolean(routine.tongue_clean),
          waterCups: Number(routine.water_cups || 0)
        });
        setAppointmentNotes({
          dentistName: notes.dentist_name || '',
          visitDate: notes.visit_date || '',
          mainConcerns: notes.main_concerns || '',
          medications: notes.medications || '',
          questions: Array.isArray(notes.questions) ? notes.questions : []
        });
        setBookmarks(Array.isArray(saved.bookmarks) ? saved.bookmarks : []);
        setNotifications(Array.isArray(inbox.notifications) ? inbox.notifications.map(n => ({
          id: n.id, title: n.title, message: n.message, type: n.notification_type,
          link: n.link, read: Boolean(n.is_read), createdAt: n.created_at
        })) : []);
      } catch (error) {
        console.error('Could not hydrate DentiAI account data:', error);
        addToast({ title: 'Sync unavailable', message: 'Your account data could not be refreshed. Check your connection and try again.', type: 'error' });
      } finally {
        if (!cancelled) syncReady.current = true;
      }
    })();
    return () => { cancelled = true; };
  }, [isAuthenticated, apiRequest]);

  // Apply Theme & Accessibility settings to HTML element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('denti_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', fontSize);
    localStorage.setItem('denti_font_size', fontSize);
  }, [fontSize]);

  useEffect(() => {
    if (highContrast) {
      document.documentElement.setAttribute('data-contrast', 'high');
    } else {
      document.documentElement.removeAttribute('data-contrast');
    }
    localStorage.setItem('denti_contrast', highContrast ? 'high' : 'normal');
  }, [highContrast]);

  useEffect(() => {
    applyLanguageToDocument(language);
  }, [language]);

  useEffect(() => {
    if (reducedMotion) {
      document.body.classList.add('reduced-motion');
    } else {
      document.body.classList.remove('reduced-motion');
    }
    localStorage.setItem('denti_reduced_motion', String(reducedMotion));
  }, [reducedMotion]);

  useEffect(() => {
    localStorage.setItem('denti_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('denti_routine', JSON.stringify(dailyRoutine));
  }, [dailyRoutine]);

  useEffect(() => {
    localStorage.setItem('denti_challenges', JSON.stringify(dailyChallenges));
  }, [dailyChallenges]);

  useEffect(() => {
    localStorage.setItem('denti_appointment_notes', JSON.stringify(appointmentNotes));
  }, [appointmentNotes]);

  useEffect(() => {
    localStorage.setItem('denti_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Centralized i18next translation helper
  const t = useCallback((path, options) => {
    return i18nT(path, { returnObjects: true, lng: language, ...(options || {}) });
  }, [i18nT, language]);

  const toggleBookmark = async (lessonId) => {
    if (isAuthenticated && syncReady.current) {
      try {
        const result = await apiRequest('/api/bookmarks/', 'POST', { resource_type: 'lesson', resource_id: String(lessonId) });
        setBookmarks(prev => result.bookmarked ? [...new Set([...prev, lessonId])] : prev.filter(id => String(id) !== String(lessonId)));
        addToast({ title: result.bookmarked ? 'Saved to Favorites' : 'Bookmark Removed', message: result.message || '', type: 'success' });
        return;
      } catch (error) {
        addToast({ title: 'Could not save bookmark', message: error.message, type: 'error' });
        return;
      }
    }
    setBookmarks(prev => {
      const exists = prev.includes(lessonId);
      if (exists) {
        addToast({ title: 'Bookmark Removed', message: 'Lesson removed from your saved list.', type: 'info' });
        return prev.filter(id => id !== lessonId);
      }
      addToast({ title: 'Saved to Favorites! ⭐', message: 'Lesson added to your library.', type: 'success' });
      return [...prev, lessonId];
    });
  };

  // Persist routine and appointment preparation changes after server hydration.
  // Debouncing avoids sending a request for every keystroke in the notes form.
  useEffect(() => {
    if (!isAuthenticated || !syncReady.current) return undefined;
    const timer = setTimeout(() => {
      apiRequest('/api/routine/', 'POST', {
        morning_brush: dailyRoutine.morningBrush, night_brush: dailyRoutine.nightBrush,
        flossing: dailyRoutine.flossing, mouthwash: dailyRoutine.mouthwash,
        tongue_clean: dailyRoutine.tongueClean, water_cups: dailyRoutine.waterCups
      }).catch(error => console.error('Routine sync failed:', error));
    }, 250);
    return () => clearTimeout(timer);
  }, [dailyRoutine, isAuthenticated, apiRequest]);

  useEffect(() => {
    if (!isAuthenticated || !syncReady.current) return undefined;
    const timer = setTimeout(() => {
      apiRequest('/api/appointments/notes/', 'POST', {
        dentist_name: appointmentNotes.dentistName || '', visit_date: appointmentNotes.visitDate || '',
        main_concerns: appointmentNotes.mainConcerns || '', medications: appointmentNotes.medications || '',
        questions: Array.isArray(appointmentNotes.questions) ? appointmentNotes.questions : []
      }).catch(error => console.error('Appointment notes sync failed:', error));
    }, 400);
    return () => clearTimeout(timer);
  }, [appointmentNotes, isAuthenticated, apiRequest]);

  const toggleRoutineTask = (key) => {
    setDailyRoutine(prev => {
      const next = { ...prev, [key]: !prev[key] };
      if (next[key]) addToast({ title: 'Routine Step Completed!', message: 'Great job staying consistent!', type: 'success' });
      return next;
    });
  };

  const updateWaterCups = (increment) => {
    setDailyRoutine(prev => {
      const updated = Math.max(0, Math.min(12, (prev.waterCups || 0) + increment));
      if (updated === 8) addToast({ title: 'Hydration Goal Reached! 💧', message: '8 cups of water completed today.', type: 'success' });
      return { ...prev, waterCups: updated };
    });
  };

  const saveAppointmentNotes = (nextOrUpdater) => {
    setAppointmentNotes(prev => typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater);
  };

  const toggleDailyChallenge = (challengeId) => {
    setDailyChallenges(prev => {
      const updated = !prev[challengeId];
      if (updated) {
        addToast({ title: 'Oral Challenge Completed! 🏆', message: 'Streak +1 and XP gained for today.', type: 'success' });
      }
      return { ...prev, [challengeId]: updated };
    });
  };

  const markNotificationAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    if (isAuthenticated && syncReady.current) {
      apiRequest('/api/notifications/mark-read/', 'POST', { notification_id: id })
        .catch(error => console.error('Notification read-state sync failed:', error));
    }
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    addToast({ title: 'Notifications Cleared', type: 'info' });
  };

  const addToast = ({ title, message, type = 'info', duration = 3500 }) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 5);
    setToasts(prev => [...prev, { id, title, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const toggleReducedMotion = () => {
    setReducedMotion(prev => !prev);
  };

  const toggleHighContrast = () => {
    setHighContrast(prev => !prev);
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        theme,
        toggleTheme,
        fontSize,
        setFontSize,
        highContrast,
        toggleHighContrast,
        reducedMotion,
        toggleReducedMotion,
        isSearchOpen,
        setIsSearchOpen,
        isEmergencyPanelOpen,
        setIsEmergencyPanelOpen,
        isSidebarOpen,
        setIsSidebarOpen,
        toasts,
        addToast,
        removeToast,
        bookmarks,
        toggleBookmark,
        dailyRoutine,
        toggleRoutineTask,
        updateWaterCups,
        dailyChallenges,
        toggleDailyChallenge,
        appointmentNotes,
        setAppointmentNotes: saveAppointmentNotes,
        notifications,
        markNotificationAsRead,
        clearAllNotifications
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
