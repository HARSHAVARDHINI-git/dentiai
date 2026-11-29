import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { mockLessons } from '../../data/mockData';
import { dentalGlossary, mockDailyChallenges } from '../../data/groundedKnowledge';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  BookOpen,
  Sparkles,
  MapPin,
  Calendar,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export const SmartSearchModal = () => {
  const { isSearchOpen, setIsSearchOpen } = useApp();
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All'); // 'All' | 'Lessons' | 'Glossary' | 'Clinics' | 'Challenges'
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery('');
      setSelectedFilter('All');
    }
  }, [isSearchOpen]);

  // Handle Esc key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  if (!isSearchOpen) return null;

  const q = query.trim().toLowerCase();

  // Search through Lessons
  const lessonResults = mockLessons
    .filter(l => !q || l.title.toLowerCase().includes(q) || l.summary.toLowerCase().includes(q) || l.category.toLowerCase().includes(q))
    .map(l => ({
      id: l.id,
      type: 'Lessons',
      title: l.title,
      subtitle: `${l.category} • ${l.duration}`,
      badge: `${l.xp} XP`,
      link: `/lessons?id=${l.id}`,
      icon: BookOpen
    }));

  // Search through Glossary
  const glossaryResults = dentalGlossary
    .filter(g => !q || g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q) || g.category.toLowerCase().includes(q))
    .map(g => ({
      id: g.id,
      type: 'Glossary',
      title: g.term,
      subtitle: `${g.category} • ${g.pronunciation}`,
      badge: 'Glossary',
      link: `/glossary?q=${encodeURIComponent(g.term)}`,
      icon: Sparkles
    }));

  // Clinic results are shown only by the live verified directory page.
  const clinicResults = [];

  // Search through Challenges
  const challengeResults = mockDailyChallenges
    .filter(ch => !q || ch.title?.toLowerCase().includes(q) || ch.instruction?.toLowerCase().includes(q) || ch.tip?.toLowerCase().includes(q))
    .map(ch => ({
      id: ch.id,
      type: 'Challenges',
      title: `Day ${ch.day}: ${ch.title}`,
      subtitle: ch.instruction || ch.tip,
      badge: `+${ch.xp} XP`,
      link: `/challenges`,
      icon: Calendar
    }));

  let allResults = [];
  if (selectedFilter === 'All' || selectedFilter === 'Lessons') allResults.push(...lessonResults);
  if (selectedFilter === 'All' || selectedFilter === 'Glossary') allResults.push(...glossaryResults);
  if (selectedFilter === 'All' || selectedFilter === 'Clinics') allResults.push(...clinicResults);
  if (selectedFilter === 'All' || selectedFilter === 'Challenges') allResults.push(...challengeResults);

  const popularSearches = ['Cavity Prevention', 'Bleeding Gums', '24/7 Emergency', 'Fluoride', 'Invisalign', 'Enamel'];

  const handleSelectResult = (link) => {
    setIsSearchOpen(false);
    navigate(link);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '3rem 1.25rem 1.25rem'
      }}
      onClick={() => setIsSearchOpen(false)}
    >
      <motion.div
        initial={{ opacity: 0, y: -15, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -15, scale: 0.98 }}
        style={{
          background: 'var(--card-bg, #ffffff)',
          borderRadius: '24px',
          maxWidth: 680,
          width: '100%',
          maxHeight: '82vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25)',
          border: '1px solid var(--card-border)',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header Bar */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid var(--card-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <Search size={22} color="var(--teal-primary)" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lessons, clinical glossary, hospitals, challenges..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: '1.1rem',
              fontWeight: 600,
              color: 'var(--text-main)'
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '4px'
              }}
            >
              <X size={18} />
            </button>
          )}
          <span style={{ fontSize: '0.72rem', background: 'var(--off-white)', border: '1px solid var(--card-border)', padding: '2px 8px', borderRadius: '6px', color: 'var(--text-muted)', fontWeight: 600 }}>
            ESC
          </span>
        </div>

        {/* Filter Pills */}
        <div
          style={{
            padding: '8px 1.5rem',
            borderBottom: '1px solid var(--card-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto'
          }}
        >
          {['All', 'Lessons', 'Glossary', 'Clinics', 'Challenges'].map(filter => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              style={{
                padding: '5px 12px',
                borderRadius: '16px',
                fontSize: '0.8rem',
                fontWeight: selectedFilter === filter ? 700 : 500,
                border: selectedFilter === filter ? '1px solid var(--teal-primary)' : '1px solid var(--card-border)',
                background: selectedFilter === filter ? 'var(--teal-subtle)' : 'transparent',
                color: selectedFilter === filter ? 'var(--teal-primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Search Results List */}
        <div style={{ padding: '1rem 1.5rem', overflowY: 'auto', flex: 1 }}>
          {allResults.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px' }}>
                Found {allResults.length} matching resources
              </div>

              {allResults.slice(0, 15).map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={`${item.type}-${item.id}-${idx}`}
                    onClick={() => handleSelectResult(item.link)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '12px',
                      background: 'var(--off-white)',
                      border: '1px solid transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.15s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--teal-primary)';
                      e.currentTarget.style.background = 'var(--teal-subtle)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'transparent';
                      e.currentTarget.style.background = 'var(--off-white)';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '10px',
                          background: item.type === 'Lessons' ? 'rgba(13, 148, 136, 0.15)' :
                                      item.type === 'Clinics' ? 'rgba(239, 68, 68, 0.15)' :
                                      item.type === 'Challenges' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(124, 58, 237, 0.15)',
                          color: item.type === 'Lessons' ? 'var(--teal-primary)' :
                                 item.type === 'Clinics' ? '#ef4444' :
                                 item.type === 'Challenges' ? '#f59e0b' : 'var(--purple-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <Icon size={18} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <span className="badge badge-teal" style={{ fontSize: '0.7rem' }}>
                        {item.badge}
                      </span>
                      <ArrowRight size={14} color="var(--text-muted)" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🔍</div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-main)' }}>
                No matching results found
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: 360, margin: '0 auto 1.5rem' }}>
                Try adjusting your search query or explore one of the popular topics below:
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
                {popularSearches.map(ps => (
                  <button
                    key={ps}
                    onClick={() => setQuery(ps)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      background: 'var(--off-white)',
                      border: '1px solid var(--card-border)',
                      fontSize: '0.8rem',
                      color: 'var(--teal-primary)',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {ps}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div
          style={{
            padding: '10px 1.5rem',
            borderTop: '1px solid var(--card-border)',
            background: 'var(--off-white)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.75rem',
            color: 'var(--text-muted)'
          }}
        >
          <span>Quick search powered by DentiAI Grounded Knowledge Base</span>
          <span>Press <strong>ESC</strong> to exit</span>
        </div>
      </motion.div>
    </div>
  );
};
