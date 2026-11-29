import React, { useState } from 'react';
import { dentalGlossary } from '../data/groundedKnowledge';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  BookOpen,
  Volume2,
  VolumeX,
  Filter,
  Sparkles,
  ExternalLink,
  Layers,
  CheckCircle2
} from 'lucide-react';

export const GlossaryPage = () => {
  const { language, t, addToast } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeSpeechTerm, setActiveSpeechTerm] = useState(null);

  const categories = ['All', 'Anatomy', 'Disease', 'Etiology', 'Biochemistry', 'Prevention', 'Pathology'];

  const filteredTerms = dentalGlossary.filter(item => {
    const localized = item[language] || item;
    const matchesSearch = item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.definition.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (localized.term && localized.term.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSpeakTerm = (term, phoneticText) => {
    if (!('speechSynthesis' in window)) {
      addToast({ title: 'Audio Speech Unavailable', message: 'Your browser does not support Speech Synthesis audio.', type: 'warning' });
      return;
    }

    window.speechSynthesis.cancel();
    setActiveSpeechTerm(term);

    const utterance = new SpeechSynthesisUtterance(term);
    utterance.rate = 0.9;
    utterance.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-US';

    utterance.onend = () => setActiveSpeechTerm(null);
    utterance.onerror = () => setActiveSpeechTerm(null);

    window.speechSynthesis.speak(utterance);
    addToast({ title: 'Speaking Pronunciation', message: `Pronouncing: "${term}"`, type: 'info', duration: 2000 });
  };

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container" style={{ maxWidth: 1040 }}>
        {/* Top Header */}
        <div style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto 3rem' }}>
          <span className="badge badge-teal" style={{ marginBottom: '0.75rem' }}>
            {language === 'ta' ? 'அகராதி' : language === 'hi' ? 'दंत शब्दावली' : 'A-Z Clinical Terminology'}
          </span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
            {t('tools.glossaryTitle')}
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)' }}>
            {t('tools.glossarySubtitle')}
          </p>
        </div>

        {/* Search & Category Filter Controls */}
        <div
          className="glass-panel"
          style={{
            padding: '1.25rem 1.5rem',
            borderRadius: '20px',
            marginBottom: '2.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}
        >
          {/* Search Input */}
          <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
            <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('tools.searchGlossary')}
              className="input-field"
              style={{ paddingLeft: '38px', borderRadius: '12px' }}
            />
          </div>

          {/* Category Filter Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  fontWeight: selectedCategory === cat ? 700 : 500,
                  background: selectedCategory === cat ? 'var(--teal-primary)' : 'var(--white)',
                  color: selectedCategory === cat ? '#fff' : 'var(--text-muted)',
                  border: '1px solid var(--card-border)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Glossary Terms Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '1.75rem'
          }}
        >
          {filteredTerms.map((item, idx) => {
            const localized = item[language] || item;
            const isSpeaking = activeSpeechTerm === item.term;

            return (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                className="glass-panel"
                style={{
                  padding: '1.75rem',
                  borderRadius: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: 'var(--shadow-md)',
                  position: 'relative'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <span className="badge badge-purple" style={{ fontSize: '0.7rem', marginBottom: '6px' }}>
                        {item.category}
                      </span>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                        {language !== 'en' && localized.term ? localized.term : item.term}
                      </h3>
                      <div style={{ fontSize: '0.78rem', color: 'var(--teal-dark)', fontFamily: 'monospace', marginTop: '2px' }}>
                        {item.phonetic}
                      </div>
                    </div>

                    {/* Audio Pronunciation Button */}
                    <button
                      onClick={() => handleSpeakTerm(item.term, item.phonetic)}
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: '10px',
                        background: isSpeaking ? 'var(--teal-primary)' : 'var(--teal-subtle)',
                        color: isSpeaking ? '#fff' : 'var(--teal-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid rgba(13, 148, 136, 0.25)',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      title="Listen to pronunciation"
                    >
                      <Volume2 size={18} />
                    </button>
                  </div>

                  <p style={{ fontSize: '0.92rem', color: 'var(--text-main)', lineHeight: 1.6, margin: '10px 0 14px' }}>
                    {language !== 'en' && localized.definition ? localized.definition : item.definition}
                  </p>
                </div>

                {/* Clinical Significance Box */}
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: '12px',
                    background: 'var(--off-white)',
                    borderLeft: '3px solid var(--teal-primary)',
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                    lineHeight: 1.5
                  }}
                >
                  <strong style={{ color: 'var(--teal-dark)', display: 'block', textTransform: 'uppercase', fontSize: '0.7rem', marginBottom: '2px' }}>
                    {language === 'ta' ? 'மருத்துவ முக்கியத்துவம்' : language === 'hi' ? 'नैदानिक महत्व' : 'Clinical Significance'}
                  </strong>
                  {item.clinicalSignificance}
                </div>
              </motion.div>
            );
          })}
        </div>

        {filteredTerms.length === 0 && (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>
              No dental terms found matching "{searchQuery}".
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
