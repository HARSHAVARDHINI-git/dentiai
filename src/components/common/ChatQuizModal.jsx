import React, { useState } from 'react';
import { Modal } from './Modal';
import confetti from 'canvas-confetti';
import { CheckCircle2, XCircle, Award, RefreshCw, ArrowRight, Sparkles } from 'lucide-react';

export const ChatQuizModal = ({ isOpen, onClose, topic = 'Dental Care' }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Dynamic mini-quiz questions based on discussion topic
  const questions = [
    {
      q: `At what critical pH does dental enamel begin to demineralize?`,
      options: ['pH 7.0 (Neutral)', 'pH 6.5 (Mild Acid)', 'pH 5.5 (Critical Acid)', 'pH 3.0 (Severe Acid)'],
      correct: 2,
      explanation: 'At pH 5.5, the oral environment becomes under-saturated with calcium and phosphate, causing hydroxyapatite crystals in enamel to dissolve.'
    },
    {
      q: `How does fluoride help protect enamel against bacterial acid?`,
      options: [
        'It physically replaces teeth with plastic',
        'It transforms hydroxyapatite into acid-resistant Fluorapatite',
        'It bleaches out dark stains immediately',
        'It permanently stops saliva production'
      ],
      correct: 1,
      explanation: 'Fluoride ions incorporate into enamel crystal lattices, creating Fluorapatite, which resists dissolution down to pH 4.5.'
    },
    {
      q: `What is the hallmark symptom that distinguishes active gingivitis?`,
      options: [
        'Bleeding gums upon brushing or probing',
        'Severe jaw bone loss',
        'Sudden third molar eruption',
        'Loss of taste sensations'
      ],
      correct: 0,
      explanation: 'Healthy gums never bleed. Bleeding upon gentle brushing or flossing indicates mucosal capillary inflammation (gingivitis).'
    }
  ];

  const handleSelect = (idx) => {
    if (isAnswered) return;
    setSelectedOpt(idx);
    setIsAnswered(true);

    if (idx === questions[currentIdx].correct) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOpt(null);
      setIsAnswered(false);
    } else {
      setFinished(true);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    }
  };

  const reset = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setIsAnswered(false);
    setScore(0);
    setFinished(false);
  };

  const q = questions[currentIdx];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Topic Quiz: ${topic}`} maxWidth={580}>
      {!finished ? (
        <div>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--teal-primary)' }}>
              Question {currentIdx + 1} of {questions.length}
            </span>
            <span className="badge badge-teal">Active Recall</span>
          </div>

          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1.5rem', lineHeight: 1.4 }}>
            {q.q}
          </h3>

          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {q.options.map((opt, i) => {
              let style = {
                padding: '12px 16px',
                borderRadius: '12px',
                border: '1px solid var(--card-border)',
                background: 'var(--card-bg)',
                color: 'var(--text-main)',
                fontSize: '0.9rem',
                fontWeight: 600,
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: isAnswered ? 'default' : 'pointer',
                transition: 'all 0.2s'
              };

              if (isAnswered) {
                if (i === q.correct) {
                  style.border = '2px solid #10b981';
                  style.background = 'var(--success-subtle)';
                  style.color = 'var(--success)';
                } else if (i === selectedOpt) {
                  style.border = '2px solid #ef4444';
                  style.background = 'var(--error-subtle)';
                  style.color = 'var(--error)';
                }
              }

              return (
                <button key={i} disabled={isAnswered} onClick={() => handleSelect(i)} style={style}>
                  <span>{opt}</span>
                  {isAnswered && i === q.correct && <CheckCircle2 size={18} color="#10b981" />}
                  {isAnswered && i === selectedOpt && i !== q.correct && <XCircle size={18} color="#ef4444" />}
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {isAnswered && (
            <div style={{ padding: '12px 14px', borderRadius: '12px', background: 'var(--card-inner-bg)', border: '1px solid var(--card-border)', fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '1.5rem' }}>
              <strong>Clinical Rationale:</strong> {q.explanation}
            </div>
          )}

          {isAnswered && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={handleNext} className="btn btn-primary btn-sm">
                <span>{currentIdx < questions.length - 1 ? 'Next Question' : 'View Results'}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🎓</div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px' }}>
            Concept Quiz Completed!
          </h3>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            You scored <strong style={{ color: 'var(--teal-primary)' }}>{score}</strong> out of <strong>{questions.length}</strong>!
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={reset} className="btn btn-secondary" style={{ flex: 1 }}>
              <RefreshCw size={15} /> Try Again
            </button>
            <button onClick={onClose} className="btn btn-primary" style={{ flex: 1 }}>
              Back to Chat
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};
