import React from 'react';
import { dailyOralChallenges } from '../data/groundedKnowledge';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { ToothMascot } from '../components/common/ToothMascot';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  Flame,
  Award,
  CheckCircle2,
  Circle,
  Sparkles,
  ShieldCheck,
  Calendar,
  Clock,
  ArrowRight
} from 'lucide-react';

export const ChallengesPage = () => {
  const { language, t, dailyChallenges, toggleDailyChallenge, addToast } = useApp();
  const { user } = useAuth();

  const completedCount = Object.values(dailyChallenges).filter(Boolean).length;
  const totalCount = dailyOralChallenges.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  const handleToggle = (id, challengeTitle, xp) => {
    const isNowDone = !dailyChallenges[id];
    toggleDailyChallenge(id);

    if (isNowDone) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
      addToast({
        title: 'Challenge Completed! 🔥',
        message: `+${xp} XP gained for completing "${challengeTitle}"!`,
        type: 'success'
      });
    }
  };

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container" style={{ maxWidth: 960 }}>
        {/* Top Header */}
        <div style={{ textAlign: 'center', maxWidth: 700, margin: '0 auto 3rem' }}>
          <span className="badge badge-teal" style={{ marginBottom: '0.75rem' }}>
            {language === 'ta' ? 'பழக்கவழக்க பயிற்சி' : language === 'hi' ? 'दैनिक आदतें' : '7-Day Habit Formation'}
          </span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
            {t('tools.challengesTitle')}
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)' }}>
            {t('tools.challengesSubtitle')}
          </p>
        </div>

        {/* Challenge Progress Status Banner */}
        <div
          className="glass-panel"
          style={{
            padding: '2rem',
            borderRadius: '24px',
            marginBottom: '3rem',
            background: 'linear-gradient(135deg, rgba(240, 253, 250, 0.95) 0%, rgba(245, 243, 255, 0.85) 100%)',
            border: '2px solid rgba(13, 148, 136, 0.25)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem'
          }}
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(245, 158, 11, 0.15)', padding: '4px 10px', borderRadius: '20px', marginBottom: '8px' }}>
              <Flame size={14} color="#f59e0b" fill="#f59e0b" />
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#b45309' }}>
                {user?.streakDays || 9} Days Continuous Streak
              </span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
              {completedCount} of {totalCount} Challenges Completed
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
              Complete all 7 challenges to unlock the <strong>Master of Prevention</strong> gold badge!
            </p>
          </div>

          {/* Progress Bar & Dial */}
          <div style={{ minWidth: 200, flex: 1, maxWidth: 300 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, color: 'var(--teal-dark)', marginBottom: '6px' }}>
              <span>Habit Mastery</span>
              <span>{progressPercent}%</span>
            </div>
            <div style={{ height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${progressPercent}%`,
                  background: 'var(--gradient-brand)',
                  transition: 'width 0.4s ease'
                }}
              />
            </div>
          </div>
        </div>

        {/* 7 Daily Challenges List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {dailyOralChallenges.map((item) => {
            const isDone = !!dailyChallenges[item.id];
            const localized = item[language] || item;

            return (
              <motion.div
                key={item.id}
                whileHover={{ scale: 1.01 }}
                onClick={() => handleToggle(item.id, localized.title || item.title, item.xp)}
                className="glass-panel"
                style={{
                  padding: '1.5rem 1.75rem',
                  borderRadius: '20px',
                  border: isDone ? '2px solid #10b981' : '1px solid var(--card-border)',
                  background: isDone ? '#ecfdf5' : 'var(--white)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1.25rem',
                  cursor: 'pointer',
                  transition: 'all 0.25s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flex: 1 }}>
                  {/* Checkbox Icon */}
                  <div style={{ marginTop: 2 }}>
                    {isDone ? (
                      <CheckCircle2 size={26} color="#10b981" />
                    ) : (
                      <Circle size={26} color="#94a3b8" />
                    )}
                  </div>

                  {/* Challenge Text */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="badge badge-teal" style={{ fontSize: '0.68rem' }}>
                        Day {item.day}
                      </span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f59e0b' }}>
                        +{item.xp} XP
                      </span>
                    </div>

                    <h3
                      style={{
                        fontSize: '1.15rem',
                        fontWeight: 700,
                        margin: '0 0 6px',
                        color: isDone ? '#065f46' : 'var(--text-main)',
                        textDecoration: isDone ? 'line-through' : 'none'
                      }}
                    >
                      {language !== 'en' && localized.title ? localized.title : item.title}
                    </h3>

                    <p style={{ fontSize: '0.88rem', color: isDone ? '#047857' : 'var(--text-muted)', lineHeight: 1.5, margin: '0 0 8px' }}>
                      {language !== 'en' && localized.instruction ? localized.instruction : item.instruction}
                    </p>

                    {/* Scientific Tip */}
                    <div style={{ fontSize: '0.78rem', color: isDone ? '#065f46' : 'var(--teal-dark)', fontWeight: 600 }}>
                      💡 {language !== 'en' && localized.tip ? localized.tip : item.tip}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', display: 'none' }} className="challenge-status-text">
                  <span className={`badge ${isDone ? 'badge-emerald' : 'badge-amber'}`}>
                    {isDone ? (language === 'ta' ? 'முடிந்தது' : language === 'hi' ? 'पूर्ण' : 'Completed') : (language === 'ta' ? 'செய்க' : language === 'hi' ? 'बाकी है' : 'To Do')}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        <style>{`
          @media (min-width: 600px) {
            .challenge-status-text { display: block !important; }
          }
        `}</style>
      </div>
    </div>
  );
};
