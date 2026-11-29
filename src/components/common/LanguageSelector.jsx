import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp, languages } from '../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Globe, Check } from 'lucide-react';

export const LanguageSelector = ({ variant = 'dropdown', showNativeLabel = false }) => {
  const { t } = useTranslation();
  const { language, setLanguage, addToast } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLang = languages.find((l) => l.code === language) || languages[0];

  const handleSelect = (lang) => {
    setLanguage(lang.code);
    setOpen(false);
    addToast({
      title: t('profile.languageChanged'),
      message: lang.label,
      type: 'info',
    });
  };

  if (variant === 'cards') {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {languages.map((lang) => {
          const active = language === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleSelect(lang)}
              style={{
                flex: '1 1 130px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: '12px',
                border: active ? '2px solid var(--teal-primary)' : '1px solid var(--card-border)',
                background: active ? 'var(--teal-subtle)' : 'var(--card-bg, #fff)',
                color: active ? 'var(--teal-dark)' : 'var(--text-main)',
                fontWeight: active ? 700 : 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.15rem' }}>{lang.flag}</span>
                <span>{lang.label}</span>
              </span>
              {active && <Check size={16} color="var(--teal-primary)" />}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="btn btn-ghost btn-sm"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          border: '1px solid var(--card-border)',
          padding: '6px 10px',
          borderRadius: '10px',
        }}
        title={t('nav.changeLanguage')}
        aria-label={t('nav.changeLanguage')}
        aria-expanded={open}
      >
        <Globe size={15} color="var(--teal-primary)" />
        <span style={{ fontSize: '0.95rem' }}>{currentLang.flag}</span>
        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
          {showNativeLabel ? currentLang.nativeLabel : currentLang.code.toUpperCase()}
        </span>
        <ChevronDown size={14} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            style={{
              position: 'absolute',
              top: '110%',
              right: 0,
              minWidth: 185,
              background: 'var(--card-bg, #fff)',
              border: '1px solid var(--card-border)',
              borderRadius: '12px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
              padding: '6px',
              zIndex: 120,
            }}
          >
            {languages.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelect(lang)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    color: active ? 'var(--teal-primary)' : 'var(--text-main)',
                    fontWeight: active ? 700 : 500,
                    background: active ? 'var(--teal-subtle)' : 'transparent',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>{lang.flag}</span>
                    <span>{lang.label}</span>
                  </span>
                  {active && <Check size={14} color="var(--teal-primary)" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
