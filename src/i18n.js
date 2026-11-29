import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enTranslation from './locales/en/translation.json';
import taTranslation from './locales/ta/translation.json';
import hiTranslation from './locales/hi/translation.json';

export const SUPPORTED_LANGUAGES = ['en', 'ta', 'hi'];

const getStoredLanguage = () => {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('denti_lang');
      if (stored && SUPPORTED_LANGUAGES.includes(stored)) return stored;
    }
  } catch (e) {
    /* ignore */
  }
  return 'en';
};

const initialLanguage = getStoredLanguage();

export const applyLanguageToDocument = (langCode) => {
  const normalized = SUPPORTED_LANGUAGES.includes(langCode) ? langCode : 'en';
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', normalized);
    document.documentElement.setAttribute('data-lang', normalized);
  }
  return normalized;
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslation },
      ta: { translation: taTranslation },
      hi: { translation: hiTranslation },
    },
    lng: initialLanguage,
    fallbackLng: 'en',
    supportedLngs: SUPPORTED_LANGUAGES,
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'denti_lang',
      caches: ['localStorage'],
    },
    react: {
      useSuspense: false,
    },
  });

// Keep <html> lang and data-lang synchronized
applyLanguageToDocument((i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2));

i18n.on('languageChanged', (lng) => {
  const normalized = (lng || 'en').slice(0, 2);
  applyLanguageToDocument(normalized);
  try {
    if (SUPPORTED_LANGUAGES.includes(normalized)) {
      localStorage.setItem('denti_lang', normalized);
    }
  } catch (e) {
    /* ignore storage errors */
  }
});

export default i18n;
