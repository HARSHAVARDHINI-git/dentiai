// Single source of truth: re-exports the separate locale JSON files for backward compatibility
import en from '../locales/en/translation.json';
import ta from '../locales/ta/translation.json';
import hi from '../locales/hi/translation.json';

export const translations = {
  en,
  ta,
  hi,
};
