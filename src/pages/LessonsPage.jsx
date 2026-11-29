import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { mockLessons, dentalAnatomyParts } from '../data/mockData';
import { Modal } from '../components/common/Modal';
import { ToothMascot } from '../components/common/ToothMascot';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Search,
  Bookmark,
  CheckCircle2,
  Clock,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ArrowRight,
  ArrowLeft,
  Layers,
  ChevronRight,
  Star
} from 'lucide-react';

export const LessonsPage = () => {
  const [searchParams] = useSearchParams();
  const initialLessonId = searchParams.get('id');

  const { bookmarks, toggleBookmark, addToast } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedAnatomy, setSelectedAnatomy] = useState(dentalAnatomyParts[0]);

  // Reader Modal State
  const [activeLesson, setActiveLesson] = useState(
    initialLessonId ? mockLessons.find(l => l.id === initialLessonId) || null : null
  );
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState(1);

  const categories = ['All', 'Pediatric Dental Care', 'Orthodontics & Braces', 'Gum Health & Periodontics', 'Cavities & Prevention'];

  const getAnatomyTheme = (id) => {
    if (id === 'enamel') return { text: 'var(--anatomy-enamel)', bg: 'var(--anatomy-enamel-bg)', border: 'var(--anatomy-enamel)' };
    if (id === 'dentin') return { text: 'var(--anatomy-dentin)', bg: 'var(--anatomy-dentin-bg)', border: 'var(--anatomy-dentin)' };
    return { text: 'var(--anatomy-pulp)', bg: 'var(--anatomy-pulp-bg)', border: 'var(--anatomy-pulp)' };
  };

  const filteredLessons = mockLessons.filter(lesson => {
    const matchesCategory = selectedCategory === 'All' || lesson.category === selectedCategory;
    const matchesSearch = lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          lesson.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenLesson = (lesson) => {
    setActiveLesson(lesson);
    setCurrentStepIdx(0);
    setIsPlayingAudio(false);
  };

  const handleCompleteLesson = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
    addToast({
      title: 'Lesson Completed! 🎓',
      message: `You earned +${activeLesson.xp} XP and unlocked ${activeLesson.badge}!`,
      type: 'success'
    });
    setActiveLesson(null);
  };

  const toggleAudio = () => {
    setIsPlayingAudio(!isPlayingAudio);
    if (!isPlayingAudio) {
      addToast({ title: 'Audio Narration Active', message: `Playing audio narration at ${audioSpeed}x speed.`, type: 'info' });
    }
  };

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container">
        {/* Top Header */}
        <div style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto 3rem' }}>
          <span className="badge badge-teal" style={{ marginBottom: '0.75rem' }}>Evidence-Based Curriculum</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
            Interactive Oral Health <span className="gradient-text">Lessons</span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)' }}>
            Explore peer-reviewed dental knowledge, clinical disease prevention, and our interactive 3D tooth cross-section explorer.
          </p>
        </div>

        {/* INTERACTIVE DENTAL ANATOMY EXPLORER */}
        <div
          className="glass-panel"
          style={{
            padding: '2rem',
            borderRadius: '24px',
            marginBottom: '3.5rem',
            background: 'var(--anatomy-panel-bg)',
            border: '1px solid var(--card-border)',
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
            <Layers size={22} color="var(--teal-primary)" />
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
              Interactive Dental Anatomy Explorer
            </h2>
            <span className="badge badge-purple">Click Layers to Inspect</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem',
              alignItems: 'center'
            }}
          >
            {/* Layer Selection Pills & Visual */}
            <div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                A natural human tooth consists of calcified hard tissues protecting an inner living pulp core:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {dentalAnatomyParts.map((part) => {
                  const isSelected = selectedAnatomy.id === part.id;
                  const partColors = getAnatomyTheme(part.id);
                  return (
                    <button
                      key={part.id}
                      onClick={() => setSelectedAnatomy(part)}
                      style={{
                        padding: '12px 16px',
                        borderRadius: '14px',
                        border: isSelected ? `2px solid ${partColors.border}` : '1px solid var(--card-border)',
                        background: isSelected ? partColors.bg : 'var(--anatomy-pill-bg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        textAlign: 'left',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: 14, height: 14, borderRadius: '50%', background: partColors.text }} />
                        <span style={{ fontWeight: isSelected ? 800 : 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                          {part.name}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{part.layer}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layer Detailed Deep Dive Card */}
            <motion.div
              key={selectedAnatomy.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              style={{
                background: 'var(--anatomy-card-bg)',
                padding: '2rem',
                borderRadius: '20px',
                border: `2px solid ${getAnatomyTheme(selectedAnatomy.id).border}`,
                boxShadow: 'var(--shadow-lg)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: getAnatomyTheme(selectedAnatomy.id).text, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {selectedAnatomy.layer}
                  </span>
                  <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', margin: '4px 0 0' }}>
                    {selectedAnatomy.name}
                  </h3>
                </div>
                <div style={{ padding: '6px 12px', borderRadius: '10px', background: getAnatomyTheme(selectedAnatomy.id).bg, color: getAnatomyTheme(selectedAnatomy.id).text, fontWeight: 700, fontSize: '0.8rem', border: `1px solid ${getAnatomyTheme(selectedAnatomy.id).border}` }}>
                  {selectedAnatomy.composition}
                </div>
              </div>

              <p style={{ fontSize: '0.95rem', color: 'var(--text-body)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                {selectedAnatomy.description}
              </p>

              <div style={{ padding: '12px 16px', background: 'var(--anatomy-note-bg)', borderRadius: '12px', border: '1px solid var(--card-border)', borderLeftWidth: '4px', borderLeftColor: getAnatomyTheme(selectedAnatomy.id).border }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px', letterSpacing: '0.04em' }}>
                  Clinical Note
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-body)', lineHeight: 1.5 }}>
                  {selectedAnatomy.clinicalNote}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* LESSON MODULES LISTING */}
        <div>
          {/* Controls: Search & Category Filter Pills */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              marginBottom: '2rem'
            }}
          >
            {/* Category Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '12px',
                    fontSize: '0.85rem',
                    fontWeight: selectedCategory === cat ? 700 : 500,
                    background: selectedCategory === cat ? 'var(--teal-primary)' : 'var(--card-bg)',
                    color: selectedCategory === cat ? '#ffffff' : 'var(--text-muted)',
                    border: '1px solid var(--card-border)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: selectedCategory === cat ? '0 4px 12px var(--teal-glow)' : 'none'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div style={{ position: 'relative', width: 260 }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics..."
                className="input-field"
                style={{ paddingLeft: '36px', paddingRight: '12px', fontSize: '0.85rem' }}
              />
            </div>
          </div>

          {/* Lessons Cards Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '1.75rem'
            }}
          >
            {filteredLessons.map(lesson => {
              const isSaved = bookmarks.includes(lesson.id);
              return (
                <div
                  key={lesson.id}
                  className="glass-panel"
                  style={{
                    borderRadius: '20px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: 'var(--shadow-md)',
                    transition: 'all 0.3s'
                  }}
                >
                  <div>
                    {/* Lesson Banner Image */}
                    <div style={{ position: 'relative', height: 160, overflow: 'hidden' }}>
                      <img
                        src={lesson.image}
                        alt={lesson.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <button
                        onClick={() => toggleBookmark(lesson.id)}
                        style={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: 'rgba(255, 255, 255, 0.9)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
                          color: isSaved ? '#f59e0b' : '#64748b'
                        }}
                        title={isSaved ? 'Remove bookmark' : 'Bookmark lesson'}
                      >
                        <Bookmark size={18} fill={isSaved ? '#f59e0b' : 'none'} />
                      </button>

                      <div style={{ position: 'absolute', bottom: 12, left: 12 }}>
                        <span className="badge badge-teal" style={{ background: 'rgba(13, 148, 136, 0.95)', color: '#fff' }}>
                          {lesson.category}
                        </span>
                      </div>
                    </div>

                    {/* Lesson Text Body */}
                    <div style={{ padding: '1.5rem 1.5rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Clock size={13} /> {lesson.duration}
                        </span>
                        <span>•</span>
                        <span>{lesson.level}</span>
                        <span>•</span>
                        <span style={{ color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '2px', fontWeight: 600 }}>
                          <Star size={13} fill="#f59e0b" /> {lesson.rating}
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)', lineHeight: 1.3 }}>
                        {lesson.title}
                      </h3>
                      <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
                        {lesson.summary}
                      </p>
                    </div>
                  </div>

                  {/* Lesson Card Footer */}
                  <div
                    style={{
                      padding: '1rem 1.5rem 1.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTop: '1px solid var(--card-border)'
                    }}
                  >
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--purple-primary)' }}>
                      +{lesson.xp} XP
                    </span>
                    <button
                      onClick={() => handleOpenLesson(lesson)}
                      className="btn btn-primary btn-sm"
                      style={{ borderRadius: '10px' }}
                    >
                      <span>Read Module</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* STEP-BY-STEP INTERACTIVE LESSON VIEWER MODAL */}
      {activeLesson && (
        <Modal
          isOpen={!!activeLesson}
          onClose={() => setActiveLesson(null)}
          title={activeLesson.title}
          maxWidth={700}
        >
          <div>
            {/* Top Step Progress Bar */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                <span>Step {currentStepIdx + 1} of {activeLesson.steps.length}: {activeLesson.steps[currentStepIdx].title}</span>
                <span>{Math.round(((currentStepIdx + 1) / activeLesson.steps.length) * 100)}% Complete</span>
              </div>
              <div style={{ height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${((currentStepIdx + 1) / activeLesson.steps.length) * 100}%`,
                    background: 'var(--gradient-brand)',
                    transition: 'width 0.3s ease'
                  }}
                />
              </div>
            </div>

            {/* Audio Narration Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 14px',
                background: 'var(--teal-subtle)',
                borderRadius: '12px',
                marginBottom: '1.5rem',
                border: '1px solid rgba(13, 148, 136, 0.2)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={toggleAudio}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: 'var(--teal-primary)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {isPlayingAudio ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--teal-dark)' }}>
                  {isPlayingAudio ? 'Audio Narration Playing...' : 'Listen to Step Narration'}
                </span>
              </div>
              <button
                onClick={() => setAudioSpeed(audioSpeed === 1 ? 1.5 : 1)}
                style={{ fontSize: '0.78rem', fontWeight: 700, padding: '4px 8px', borderRadius: '6px', background: 'var(--card-bg)', border: '1px solid var(--card-border)', color: 'var(--teal-dark)' }}
              >
                {audioSpeed}x
              </button>
            </div>

            {/* Current Step Content */}
            <motion.div
              key={currentStepIdx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              style={{ minHeight: 180 }}
            >
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.85rem' }}>
                {activeLesson.steps[currentStepIdx].title}
              </h4>
              <p style={{ fontSize: '0.96rem', color: 'var(--text-body)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                {activeLesson.steps[currentStepIdx].content}
              </p>

              {/* Clinical Dental Tip Callout */}
              <div
                style={{
                  padding: '12px 16px',
                  background: 'var(--teal-subtle)',
                  borderRadius: '12px',
                  border: '1px solid var(--card-border)',
                  borderLeft: '4px solid var(--teal-primary)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px'
                }}
              >
                <Sparkles size={18} color="var(--teal-primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--teal-primary)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Clinical Practice Tip
                  </strong>
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-body)' }}>
                    {activeLesson.steps[currentStepIdx].tip}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Modal Navigation Buttons */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '2rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--card-border)'
              }}
            >
              <button
                disabled={currentStepIdx === 0}
                onClick={() => setCurrentStepIdx(prev => Math.max(0, prev - 1))}
                className="btn btn-secondary btn-sm"
                style={{ opacity: currentStepIdx === 0 ? 0.5 : 1 }}
              >
                <ArrowLeft size={16} />
                <span>Previous Step</span>
              </button>

              {currentStepIdx < activeLesson.steps.length - 1 ? (
                <button
                  onClick={() => setCurrentStepIdx(prev => prev + 1)}
                  className="btn btn-primary btn-sm"
                >
                  <span>Next Step</span>
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  onClick={handleCompleteLesson}
                  className="btn btn-primary btn-sm"
                  style={{ background: 'linear-gradient(135deg, #10b981 0%, #0d9488 100%)' }}
                >
                  <CheckCircle2 size={16} />
                  <span>Complete & Claim {activeLesson.xp} XP</span>
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
