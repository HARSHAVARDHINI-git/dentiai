import React, { useState, useEffect } from 'react';
import { mockFlashcards, mockQuizQuestions } from '../data/mockData';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HelpCircle,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Award,
  RefreshCw,
  Layers,
  BookOpen
} from 'lucide-react';

export const QuizFlashcardsPage = () => {
  const { addToast } = useApp();
  const [activeTab, setActiveTab] = useState('flashcards'); // 'flashcards' | 'quiz'

  // Flashcards State
  const [flashcards, setFlashcards] = useState(mockFlashcards);
  const [currentFcIndex, setCurrentFcIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState([]);

  // Quiz State
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [quizQuestions, setQuizQuestions] = useState(mockQuizQuestions);
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [userAnswers, setUserAnswers] = useState([]);

  // Filter quiz questions
  useEffect(() => {
    if (difficultyFilter === 'All') {
      setQuizQuestions(mockQuizQuestions);
    } else {
      setQuizQuestions(mockQuizQuestions.filter(q => q.difficulty === difficultyFilter));
    }
    resetQuiz();
  }, [difficultyFilter]);

  // Quiz Timer Countdown
  useEffect(() => {
    if (activeTab !== 'quiz' || quizFinished || isAnswerSubmitted) return;

    if (timeLeft <= 0) {
      handleOptionSelect(-1); // Time out
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [activeTab, timeLeft, isAnswerSubmitted, quizFinished]);

  // Handle Flashcard Flip
  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNextCard = () => {
    setIsFlipped(false);
    setCurrentFcIndex((prev) => (prev + 1) % flashcards.length);
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setCurrentFcIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
  };

  const handleShuffleCards = () => {
    setIsFlipped(false);
    const shuffled = [...flashcards].sort(() => Math.random() - 0.5);
    setFlashcards(shuffled);
    setCurrentFcIndex(0);
    addToast({ title: 'Flashcards Shuffled', type: 'info' });
  };

  const markMastered = (cardId) => {
    if (!masteredCards.includes(cardId)) {
      setMasteredCards([...masteredCards, cardId]);
      addToast({ title: 'Marked as Mastered! 🌟', type: 'success' });
    }
    handleNextCard();
  };

  // Quiz Logic
  const handleOptionSelect = (optionIdx) => {
    if (isAnswerSubmitted) return;

    setSelectedOption(optionIdx);
    setIsAnswerSubmitted(true);

    const currentQ = quizQuestions[currentQuizIdx];
    const isCorrect = optionIdx === currentQ.correctAnswer;

    if (isCorrect) {
      setScore(prev => prev + 1);
    }

    setUserAnswers(prev => [
      ...prev,
      {
        question: currentQ.question,
        userChoice: optionIdx,
        correctChoice: currentQ.correctAnswer,
        explanation: currentQ.explanation,
        isCorrect
      }
    ]);
  };

  const handleNextQuestion = () => {
    if (currentQuizIdx < quizQuestions.length - 1) {
      setCurrentQuizIdx(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
      setTimeLeft(30);
    } else {
      setQuizFinished(true);
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.5 }
      });
      addToast({
        title: 'Quiz Completed! 🎉',
        message: `You scored ${score + (selectedOption === quizQuestions[currentQuizIdx].correctAnswer ? 1 : 0)} / ${quizQuestions.length}!`,
        type: 'success'
      });
    }
  };

  const resetQuiz = () => {
    setCurrentQuizIdx(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setScore(0);
    setQuizFinished(false);
    setTimeLeft(30);
    setUserAnswers([]);
  };

  const currentCard = flashcards[currentFcIndex];
  const currentQ = quizQuestions[currentQuizIdx];

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container" style={{ maxWidth: 860 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className="badge badge-purple" style={{ marginBottom: '0.75rem' }}>Knowledge Assessment</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
            Oral Health <span className="purple-gradient-text">Quiz & Flashcards</span>
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
            Practice active recall with 3D interactive flashcards or challenge yourself with clinical timed tests.
          </p>

          {/* Mode Switch Tabs */}
          <div
            style={{
              display: 'inline-flex',
              background: 'rgba(124, 58, 237, 0.08)',
              padding: '6px',
              borderRadius: '16px',
              marginTop: '1.5rem',
              border: '1px solid rgba(124, 58, 237, 0.2)'
            }}
          >
            <button
              onClick={() => setActiveTab('flashcards')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 24px',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '0.92rem',
                color: activeTab === 'flashcards' ? '#fff' : 'var(--text-muted)',
                background: activeTab === 'flashcards' ? 'var(--gradient-purple)' : 'transparent',
                boxShadow: activeTab === 'flashcards' ? '0 4px 12px var(--purple-glow)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              <Layers size={18} />
              <span>3D Flashcards ({flashcards.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('quiz')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 24px',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '0.92rem',
                color: activeTab === 'quiz' ? '#fff' : 'var(--text-muted)',
                background: activeTab === 'quiz' ? 'var(--gradient-purple)' : 'transparent',
                boxShadow: activeTab === 'quiz' ? '0 4px 12px var(--purple-glow)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              <HelpCircle size={18} />
              <span>Timed Board Quiz</span>
            </button>
          </div>
        </div>

        {/* TAB 1: 3D FLASHCARDS */}
        {activeTab === 'flashcards' && (
          <div>
            {/* Flashcard Stats & Shuffle Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                Card {currentFcIndex + 1} of {flashcards.length} • Mastered: {masteredCards.length}
              </div>
              <button onClick={handleShuffleCards} className="btn btn-secondary btn-sm">
                <Shuffle size={15} />
                <span>Shuffle Deck</span>
              </button>
            </div>

            {/* 3D Interactive Flip Card */}
            <div className="flashcard-perspective" style={{ marginBottom: '2rem' }}>
              <div
                className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`}
                onClick={handleFlip}
                title="Click anywhere to flip"
              >
                {/* Front Face */}
                <div className="flashcard-face" style={{ background: 'var(--card-bg, #ffffff)' }}>
                  <span className="badge badge-teal" style={{ marginBottom: '1rem' }}>
                    {currentCard.category}
                  </span>
                  <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-main)', lineHeight: 1.4, maxWidth: 540 }}>
                    {currentCard.front}
                  </div>
                  <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-light)' }}>
                    <RotateCw size={14} />
                    <span>Click card to reveal answer</span>
                  </div>
                </div>

                {/* Back Face */}
                <div className="flashcard-face flashcard-back">
                  <span className="badge badge-purple" style={{ marginBottom: '1rem' }}>
                    Clinical Answer & Explanation
                  </span>
                  <div style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.6, maxWidth: 540 }}>
                    {currentCard.back}
                  </div>
                  <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-light)' }}>
                    <RotateCw size={14} />
                    <span>Click card to flip back</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Controls Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <button
                onClick={handlePrevCard}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                <ChevronLeft size={18} />
                <span>Previous</span>
              </button>

              <button
                onClick={() => markMastered(currentCard.id)}
                className="btn btn-primary"
                style={{ flex: 1.4, background: 'linear-gradient(135deg, #10b981 0%, #0d9488 100%)' }}
              >
                <CheckCircle2 size={18} />
                <span>I Know This! (Mastered)</span>
              </button>

              <button
                onClick={handleNextCard}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                <span>Next</span>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: TIMED BOARD QUIZ */}
        {activeTab === 'quiz' && (
          <div>
            {!quizFinished ? (
              <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '24px' }}>
                {/* Difficulty Filters & Header */}
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--card-border)' }}>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      Question {currentQuizIdx + 1} of {quizQuestions.length} • Difficulty: {currentQ?.difficulty}
                    </span>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '2px 0 0', color: 'var(--text-main)' }}>
                      {currentQ?.category}
                    </h3>
                  </div>

                  {/* 30s Countdown Timer */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 14px',
                      borderRadius: '20px',
                      background: timeLeft <= 5 ? '#fef2f2' : 'var(--teal-subtle)',
                      color: timeLeft <= 5 ? '#ef4444' : 'var(--teal-dark)',
                      fontWeight: 800,
                      fontSize: '0.9rem',
                      border: timeLeft <= 5 ? '1px solid #fca5a5' : '1px solid rgba(13, 148, 136, 0.2)'
                    }}
                  >
                    <Clock size={16} />
                    <span>{timeLeft}s</span>
                  </div>
                </div>

                {/* Question Prompt */}
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.4, marginBottom: '1.75rem' }}>
                  {currentQ?.question}
                </h2>

                {/* Multiple Choice Options */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '2rem' }}>
                  {currentQ?.options.map((option, idx) => {
                    let optionStyle = {
                      padding: '1rem 1.25rem',
                      borderRadius: '14px',
                      border: '1px solid var(--card-border)',
                      background: 'var(--white)',
                      color: 'var(--text-main)',
                      fontSize: '0.95rem',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      cursor: isAnswerSubmitted ? 'default' : 'pointer',
                      transition: 'all 0.2s'
                    };

                    if (isAnswerSubmitted) {
                      if (idx === currentQ.correctAnswer) {
                        optionStyle.border = '2px solid #10b981';
                        optionStyle.background = 'var(--success-subtle)';
                        optionStyle.color = 'var(--success)';
                      } else if (idx === selectedOption) {
                        optionStyle.border = '2px solid #ef4444';
                        optionStyle.background = 'var(--error-subtle)';
                        optionStyle.color = 'var(--error)';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={isAnswerSubmitted}
                        onClick={() => handleOptionSelect(idx)}
                        style={optionStyle}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: '8px',
                              background: 'rgba(0,0,0,0.06)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.82rem',
                              fontWeight: 700
                            }}
                          >
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{option}</span>
                        </div>

                        {isAnswerSubmitted && idx === currentQ.correctAnswer && (
                          <CheckCircle2 size={20} color="#10b981" />
                        )}
                        {isAnswerSubmitted && idx === selectedOption && idx !== currentQ.correctAnswer && (
                          <XCircle size={20} color="#ef4444" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Card upon submit */}
                {isAnswerSubmitted && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      padding: '1.25rem',
                      borderRadius: '14px',
                      background: selectedOption === currentQ.correctAnswer ? 'var(--success-subtle)' : 'var(--warning-subtle)',
                      border: selectedOption === currentQ.correctAnswer ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)',
                      marginBottom: '1.5rem'
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: selectedOption === currentQ.correctAnswer ? 'var(--success)' : 'var(--warning)', marginBottom: '4px' }}>
                      {selectedOption === currentQ.correctAnswer ? '🎉 Correct Answer!' : '💡 Clinical Explanation:'}
                    </div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-body)', margin: 0, lineHeight: 1.5 }}>
                      {currentQ.explanation}
                    </p>
                  </motion.div>
                )}

                {/* Next Question Button */}
                {isAnswerSubmitted && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={handleNextQuestion} className="btn btn-primary">
                      <span>{currentQuizIdx < quizQuestions.length - 1 ? 'Next Question' : 'View Final Score'}</span>
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Quiz Finished Summary */
              <div className="glass-panel" style={{ padding: '3rem 2rem', borderRadius: '24px', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏆</div>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                  Quiz Completed!
                </h2>
                <p style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                  You scored <strong style={{ color: 'var(--teal-primary)', fontSize: '1.3rem' }}>{score}</strong> out of <strong style={{ fontSize: '1.3rem' }}>{quizQuestions.length}</strong> ({Math.round((score / quizQuestions.length) * 100)}%)
                </p>

                {/* Answers Review Table */}
                <div style={{ textAlign: 'left', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Detailed Answer Review:
                  </h3>
                  {userAnswers.map((ans, i) => (
                    <div key={i} style={{ padding: '1rem', borderRadius: '12px', background: ans.isCorrect ? '#ecfdf5' : '#fef2f2', border: ans.isCorrect ? '1px solid #a7f3d0' : '1px solid #fecaca' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                        {ans.isCorrect ? <CheckCircle2 size={16} color="#10b981" /> : <XCircle size={16} color="#ef4444" />}
                        <span>{ans.question}</span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: 24 }}>
                        {ans.explanation}
                      </div>
                    </div>
                  ))}
                </div>

                <button onClick={resetQuiz} className="btn btn-primary" style={{ padding: '0.85rem 2rem' }}>
                  <RefreshCw size={18} />
                  <span>Try Again</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
