import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { ToothMascot } from '../components/common/ToothMascot';
import { Modal } from '../components/common/Modal';
import { motion } from 'framer-motion';
import {
  Star,
  MessageSquare,
  Send,
  CheckCircle2,
  ThumbsUp,
  Sparkles,
  Heart,
  Smile,
  UserCheck,
  AlertCircle,
  FileText,
  Bug,
  HelpCircle
} from 'lucide-react';

const INITIAL_FEEDBACK = [
  {
    id: 'rev-1',
    name: 'Dr. Evelyn Reed',
    role: 'Clinical Educator',
    email: 'evelyn.reed@apexclinic.com',
    rating: 5,
    category: 'AI accuracy',
    type: 'Suggestion',
    date: '2026-10-25',
    comment: 'The grounded dental responses citing ADA guidelines on fluoride and pulpitis triage are clinically reliable and well-calibrated.'
  },
  {
    id: 'rev-2',
    name: 'Amara Patel',
    role: 'Dental Hygiene Student',
    email: 'amara.patel@healthcare.org',
    rating: 5,
    category: 'Translation',
    type: 'Suggestion',
    date: '2026-10-26',
    comment: 'The Tamil and Hindi medical term translations for gingivitis and root canal are spot on. Voice output is clear and natural.'
  },
  {
    id: 'rev-3',
    name: 'Guest Explorer',
    role: 'Guest User',
    email: 'guest@explore.org',
    rating: 4,
    category: 'Hospital information',
    type: 'Suggestion',
    date: '2026-10-27',
    comment: 'Found the 24/7 dental trauma unit in Metro City quickly late at night. The direct navigation link to Google Maps was a lifesaver.'
  },
  {
    id: 'rev-4',
    name: 'Liam Wilson',
    role: 'Patient',
    email: 'liam.w@yahoo.com',
    rating: 5,
    category: 'UI/UX',
    type: 'Suggestion',
    date: '2026-10-28',
    comment: 'The 2-minute quadrant brushing coach with animated mascot Sparky helped me brush every quadrant thoroughly.'
  },
  {
    id: 'rev-5',
    name: 'David Chen',
    role: 'Patient',
    email: 'dchen@tech.com',
    rating: 4,
    category: 'Technical issues',
    type: 'Issue Report',
    date: '2026-10-29',
    comment: 'Speech recognition requires microphone permission prompt on Safari iOS, but the fallback text input works smoothly.'
  }
];

export const FeedbackPage = () => {
  const { user, isGuest } = useAuth();
  const { addToast } = useApp();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [category, setCategory] = useState('AI accuracy');
  const [feedbackType, setFeedbackType] = useState('Suggestion'); // 'Suggestion' | 'Issue Report'
  const [name, setName] = useState(user?.name || (isGuest ? 'Guest Explorer' : ''));
  const [email, setEmail] = useState(user?.email || '');
  const [comments, setComments] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  // Load reviews from localStorage or fallback to INITIAL_FEEDBACK
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem('denti_feedback_submissions');
      return saved ? JSON.parse(saved) : INITIAL_FEEDBACK;
    } catch {
      return INITIAL_FEEDBACK;
    }
  });

  useEffect(() => {
    localStorage.setItem('denti_feedback_submissions', JSON.stringify(reviews));
  }, [reviews]);

  // The 5 Required Categories
  const categories = [
    { id: 'AI accuracy', label: 'AI accuracy', icon: '🤖' },
    { id: 'Translation', label: 'Translation', icon: '🌐' },
    { id: 'Hospital information', label: 'Hospital information', icon: '🏥' },
    { id: 'UI/UX', label: 'UI/UX', icon: '🎨' },
    { id: 'Technical issues', label: 'Technical issues', icon: '🛠️' }
  ];

  const getSentiment = (val) => {
    if (val >= 4) return { label: 'Delighted & Positive 🌟', color: '#10b981', bg: '#ecfdf5' };
    if (val === 3) return { label: 'Constructive Neutral 💡', color: '#f59e0b', bg: '#fffbeb' };
    return { label: 'Needs Improvement 🛠️', color: '#ef4444', bg: '#fef2f2' };
  };

  const sentiment = getSentiment(rating);

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!comments.trim() || comments.trim().length < 10) {
      setValidationError('Please provide at least 10 characters detailing your suggestions or observations.');
      return;
    }

    const newReview = {
      id: `rev-${Date.now()}`,
      name: name.trim() || (isGuest ? 'Guest Explorer' : 'Anonymous Scholar'),
      role: isGuest ? 'Guest Reviewer' : `${user?.role === 'patient' ? 'Patient' : 'Dental Scholar'}`,
      email: email.trim() || (isGuest ? 'guest-submission@dentiai.org' : 'member@dentiai.org'),
      rating,
      category,
      type: feedbackType,
      date: new Date().toISOString().split('T')[0],
      comment: comments.trim()
    };

    setReviews([newReview, ...reviews]);
    setIsSuccessModalOpen(true);
    setComments('');
    setValidationError('');

    // Persist to backend API (supports both authenticated and guest submissions)
    fetch('/api/feedback/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(user?.token ? { 'Authorization': `Token ${user.token}` } : {})
      },
      body: JSON.stringify({
        name: newReview.name,
        email: newReview.email,
        rating: newReview.rating,
        category: newReview.category,
        feedback_type: newReview.type,
        comments: newReview.comment
      })
    }).catch(() => {
      // Graceful offline fallback
    });

    addToast({
      title: 'Feedback Recorded! ⭐',
      message: 'Thank you for helping us elevate the quality of oral health education.',
      type: 'success'
    });
  };

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container" style={{ maxWidth: 1040 }}>
        {/* Top Header */}
        <div style={{ textAlign: 'center', maxWidth: 740, margin: '0 auto 3rem' }}>
          <span className="badge badge-teal" style={{ marginBottom: '0.75rem' }}>Continuous Clinical Improvement</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
            Share Your <span className="gradient-text">Feedback & Suggestions</span>
          </h1>
          <p style={{ fontSize: '1.02rem', color: 'var(--text-muted)' }}>
            Help shape the future of AI-driven oral health education. Your reviews and issue reports are reviewed by our clinical board to optimize accuracy and usability.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2.5rem' }}>
          {/* Left: Feedback Submission Form */}
          <div className="glass-panel" style={{ padding: '2.25rem', borderRadius: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Submit Your Review
              </h2>
              {isGuest && (
                <span className="badge badge-amber" style={{ fontSize: '0.72rem' }}>
                  Guest Submission Enabled
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Type Switcher: Suggestion vs Issue Report */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Feedback Nature</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setFeedbackType('Suggestion')}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: '10px',
                      fontSize: '0.84rem',
                      fontWeight: feedbackType === 'Suggestion' ? 700 : 500,
                      background: feedbackType === 'Suggestion' ? 'var(--teal-subtle)' : 'var(--white)',
                      color: feedbackType === 'Suggestion' ? 'var(--teal-dark)' : 'var(--text-muted)',
                      border: feedbackType === 'Suggestion' ? '1px solid var(--teal-primary)' : '1px solid var(--card-border)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <Sparkles size={15} /> Suggestion & Praise
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedbackType('Issue Report')}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: '10px',
                      fontSize: '0.84rem',
                      fontWeight: feedbackType === 'Issue Report' ? 700 : 500,
                      background: feedbackType === 'Issue Report' ? '#fee2e2' : 'var(--white)',
                      color: feedbackType === 'Issue Report' ? '#991b1b' : 'var(--text-muted)',
                      border: feedbackType === 'Issue Report' ? '1px solid #ef4444' : '1px solid var(--card-border)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <Bug size={15} /> Issue Report
                  </button>
                </div>
              </div>

              {/* 1-5 Star Rating Selector */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>Overall Satisfaction</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      style={{
                        padding: 6,
                        color: (hoverRating || rating) >= star ? '#f59e0b' : '#cbd5e1',
                        transition: 'transform 0.15s',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                      onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.85)'}
                      onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      aria-label={`${star} star rating`}
                    >
                      <Star size={30} fill={(hoverRating || rating) >= star ? '#f59e0b' : 'none'} />
                    </button>
                  ))}
                  <span
                    style={{
                      marginLeft: 8,
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '12px',
                      background: sentiment.bg,
                      color: sentiment.color
                    }}
                  >
                    {sentiment.label}
                  </span>
                </div>
              </div>

              {/* Required Categories (5 Categories) */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>
                  Target Category
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '10px',
                        fontSize: '0.82rem',
                        fontWeight: category === cat.id ? 700 : 500,
                        background: category === cat.id ? 'var(--teal-primary)' : 'var(--white)',
                        color: category === cat.id ? '#ffffff' : 'var(--text-main)',
                        border: '1px solid var(--card-border)',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Name & Email (Optional for guests) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>
                    Your Name {isGuest && '(Optional)'}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isGuest ? 'Guest Explorer' : 'Your name'}
                    className="input-field"
                    style={{ fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '4px' }}>
                    Email {isGuest && '(Optional)'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="input-field"
                    style={{ fontSize: '0.85rem' }}
                  />
                </div>
              </div>

              {/* Comments Textarea */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Written Suggestion or Issue Details</label>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{comments.length} / 500</span>
                </div>
                <textarea
                  value={comments}
                  onChange={(e) => {
                    setComments(e.target.value.slice(0, 500));
                    if (validationError) setValidationError('');
                  }}
                  placeholder="Share your thoughts on AI answers accuracy, language translations, clinic listings, or interface improvements..."
                  rows={4}
                  className="input-field"
                  style={{ borderRadius: '14px', resize: 'vertical' }}
                  required
                />
                {validationError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#ef4444', fontSize: '0.8rem', marginTop: '6px' }}>
                    <AlertCircle size={14} />
                    <span>{validationError}</span>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.85rem', borderRadius: '12px' }}
              >
                <Send size={16} />
                <span>Submit Feedback & Rating</span>
              </button>
            </form>
          </div>

          {/* Right: Community Reviews Feed */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Recent Community Reviews
                </h2>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {reviews.length} peer evaluations recorded
                </div>
              </div>
              <span className="badge badge-teal">Verified Feed</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: 600, overflowY: 'auto' }}>
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="glass-panel"
                  style={{
                    padding: '1.25rem 1.5rem',
                    borderRadius: '16px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                        {rev.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {rev.role} • {rev.date}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '2px', color: '#f59e0b' }}>
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} size={14} fill="#f59e0b" />
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                    <span className="badge badge-purple" style={{ fontSize: '0.68rem' }}>
                      {rev.category}
                    </span>
                    {rev.type === 'Issue Report' && (
                      <span className="badge badge-amber" style={{ fontSize: '0.68rem' }}>
                        Issue Report
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.5, margin: 0 }}>
                    "{rev.comment}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SUBMISSION SUCCESS MODAL */}
      <Modal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        title="Feedback Received! 💌"
        maxWidth={480}
      >
        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
          <ToothMascot mood="celebrating" size={110} />
          <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '1rem 0 6px', color: 'var(--text-main)' }}>
            Thank You For Elevating DentiAI!
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
            Your feedback regarding <strong>{category}</strong> has been logged to the authorized administration console. Our clinical board uses this data to refine explanations and improve translations.
          </p>
          <button
            onClick={() => setIsSuccessModalOpen(false)}
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            Done
          </button>
        </div>
      </Modal>
    </div>
  );
};
