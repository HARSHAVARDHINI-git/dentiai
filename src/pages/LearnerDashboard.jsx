import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Sidebar } from '../components/common/Sidebar';
import { ToothMascot } from '../components/common/ToothMascot';
import { StatCounter } from '../components/common/StatCounter';
import { MythFactCards } from '../components/common/MythFactCards';
import { mockLessons } from '../data/mockData';
import { mockDailyChallenges } from '../data/groundedKnowledge';
import { motion } from 'framer-motion';
import {
  Flame,
  Award,
  BookOpen,
  Clock,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Sparkles,
  PlayCircle,
  HelpCircle,
  Bookmark,
  Download,
  Trash2,
  Calendar,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

export const LearnerDashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { bookmarks, toggleBookmark, dailyChallenges, addToast } = useApp();

  // Progress metrics
  const totalCourses = mockLessons.length;
  const completedCourses = 2;
  const overallProgress = Math.round((completedCourses / totalCourses) * 100);
  const dailyGoalXP = 200;
  const todayXP = 160;

  // Bookmarked lessons
  const bookmarkedLessons = mockLessons.filter(l => (bookmarks || []).includes(l.id));

  // Daily Challenge status
  const completedChallengesCount = Object.values(dailyChallenges || {}).filter(Boolean).length;

  const badges = [
    { title: 'Enamel Defender', icon: '🛡️', desc: 'Completed Cavity Prevention Module', unlocked: true },
    { title: '7-Day Streak Master', icon: '🔥', desc: 'Maintained 7 consecutive active study days', unlocked: true },
    { title: 'Quiz Whiz', icon: '🎯', desc: 'Scored 100% on Periodontics Board Test', unlocked: true },
    { title: 'Ortho Specialist', icon: '🦷', desc: 'Complete Orthodontics Care Course', unlocked: false },
    { title: 'Master of Anatomy', icon: '🔬', desc: 'Explore all 5 dental layers in 3D', unlocked: false }
  ];

  const recentQuizResults = [
    { title: 'Periodontal Disease & Biofilm Quiz', score: '5/5', percentage: 100, date: 'Yesterday', difficulty: 'Medium' },
    { title: 'Pediatric Fluoride Guidelines Quiz', score: '4/5', percentage: 80, date: '3 days ago', difficulty: 'Easy' },
    { title: 'Orthodontic Brackets Care Challenge', score: '4/5', percentage: 80, date: 'Last week', difficulty: 'Hard' }
  ];

  // Download / Print Learner Progress Report
  const handleDownloadReport = () => {
    const reportText = `================================================================
DENTIAI SMART ORAL HEALTH EDUCATION PLATFORM
OFFICIAL LEARNER PROGRESS REPORT & CLINICAL TRANSCRIPT
================================================================
Date Generated: ${new Date().toLocaleDateString()}
Student Name:   ${user?.name || 'Not provided'}
Account Email:  ${user?.email || 'Not provided'}
Academic Tier:  Level ${user?.level || 1} • Dental Scholar
Active Streak:  ${user?.streakDays || 0} Consecutive Days
Daily Goal:     ${todayXP} / ${dailyGoalXP} XP Earned Today

----------------------------------------------------------------
1. CURRICULUM MASTERY & MODULE COMPLETION:
- Completed Modules: ${completedCourses} of ${totalCourses} (${overallProgress}%)
${mockLessons.slice(0, completedCourses).map((l, i) => `  * [COMPLETED] ${l.title} (${l.duration}, +${l.xp} XP)`).join('\n')}
${mockLessons.slice(completedCourses).map((l, i) => `  * [IN PROGRESS] ${l.title} (${l.duration})`).join('\n')}

----------------------------------------------------------------
2. BOARD QUIZ EVALUATIONS:
- Average Quiz Accuracy: 86.6%
${recentQuizResults.map(q => `  * ${q.title} - Score: ${q.score} (${q.percentage}%) [${q.date}]`).join('\n')}

----------------------------------------------------------------
3. DAILY 7-DAY ORAL HEALTH CHALLENGES:
- Habit Compliance: ${completedChallengesCount} of 7 Active Days Completed
- Saliva Buffering, Interdental Care, and Spit-Don't-Rinse Protocols Logged

----------------------------------------------------------------
4. SAVED FAVORITE LESSONS:
${bookmarkedLessons.length > 0 ? bookmarkedLessons.map(b => `  * ${b.title} (${b.category})`).join('\n') : '  * No lessons bookmarked'}

----------------------------------------------------------------
5. EARNED COMPETENCY BADGES:
${badges.filter(b => b.unlocked).map(b => `  * ${b.icon} ${b.title}: ${b.desc}`).join('\n')}

CLINICAL STATEMENT:
Curriculum verified in alignment with American Dental Association (ADA)
and World Health Organization (WHO) oral prevention standards.
================================================================`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DentiAI_Learner_Transcript_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({
      title: 'Progress Report Downloaded! 📄',
      message: 'Your official learning transcript has been saved.',
      type: 'success'
    });
  };

  return (
    <div className="dashboard-layout">
      <Sidebar currentRole="learner" />

      <main className="dashboard-content">
        {/* Welcome Header */}
        <div
          className="glass-panel"
          style={{
            padding: '2rem',
            borderRadius: '20px',
            marginBottom: '2rem',
            background: 'var(--gradient-card)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(13, 148, 136, 0.1)', padding: '4px 10px', borderRadius: '20px', marginBottom: '8px' }}>
              <Sparkles size={14} color="var(--teal-primary)" />
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--teal-dark)' }}>
                {t('roles.learner', { defaultValue: 'Learner' })} {t('learner.currentLevel', { defaultValue: 'Level' })} {user?.level || 1} • {t('learner.scholar', { defaultValue: 'Dental Scholar' })}
              </span>
            </div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: '6px', color: 'var(--text-main)' }}>
              {t('learner.welcomeBack', { defaultValue: 'Welcome back' })}, {user?.name ? user.name.split(' ')[0] : 'Scholar'}! 👋
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: 520, margin: 0 }}>
              {t('learner.streakNotePre', { defaultValue: "You're on a" })}{' '}
              <strong style={{ color: '#f59e0b' }}>
                {user?.streakDays || 1}-{t('common.days', { defaultValue: 'day' })} {t('learner.streakDays', { defaultValue: 'streak' })}
              </strong>! {t('learner.streakGoalMessage', { defaultValue: "Complete today's recommended module to hit your daily goal." })}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={handleDownloadReport}
              className="btn btn-secondary"
              style={{ padding: '0.75rem 1.25rem', borderRadius: '12px' }}
              title={t('learner.downloadReport', { defaultValue: 'Download Progress Report' })}
            >
              <Download size={16} />
              <span>{t('learner.downloadReport', { defaultValue: 'Progress Report' })}</span>
            </button>
            <Link to="/lessons" className="btn btn-primary" style={{ padding: '0.75rem 1.4rem', borderRadius: '12px' }}>
              <PlayCircle size={18} />
              <span>{t('learner.continueLearning', { defaultValue: 'Continue Learning' })}</span>
            </Link>
          </div>
        </div>

        {/* 4 Top KPI Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
            marginBottom: '2rem'
          }}
        >
          {/* Card 1: Streak */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Flame size={26} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                <StatCounter value={user?.streakDays || 1} suffix={` ${t('common.days', { defaultValue: 'Days' })}`} />
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('learner.streakDays', { defaultValue: 'Daily Study Streak' })}</div>
            </div>
          </div>

          {/* Card 2: Overall Progress */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'rgba(13, 148, 136, 0.12)', color: 'var(--teal-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BookOpen size={26} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                <StatCounter value={overallProgress} suffix="%" />
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>{t('learner.overallProgress', { defaultValue: 'Curriculum Completed' })}</div>
              <div style={{ height: 5, background: 'var(--card-border)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${overallProgress}%`, background: 'var(--teal-primary)' }} />
              </div>
            </div>
          </div>

          {/* Card 3: Daily XP Goal */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'rgba(124, 58, 237, 0.12)', color: 'var(--purple-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={26} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {todayXP} / {dailyGoalXP} <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>XP</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>{t('learner.todaysGoal', { defaultValue: 'Daily Target' })} (80%)</div>
              <div style={{ height: 5, background: 'var(--card-border)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${(todayXP / dailyGoalXP) * 100}%`, background: 'var(--purple-primary)' }} />
              </div>
            </div>
          </div>

          {/* Card 4: Study Time */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'rgba(6, 182, 212, 0.12)', color: 'var(--turquoise-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={26} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                <StatCounter value={42} suffix={` ${t('common.hrs', { defaultValue: 'hrs' })}`} />
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('learner.studyTime', { defaultValue: 'Total Study Hours' })}</div>
            </div>
          </div>
        </div>

        {/* 2-Column Section: Recommended Lessons & Recent Quizzes */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem', marginBottom: '2.5rem' }}>
          {/* Ongoing & Recommended Lessons */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {t('learner.recommendedModules', { defaultValue: 'Recommended Modules' })}
              </h3>
              <Link to="/lessons" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--teal-primary)' }}>
                {t('common.viewAll', { defaultValue: 'View All' })} ({totalCourses})
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {mockLessons.slice(0, 2).map((lesson) => (
                <div
                  key={lesson.id}
                  className="glass-panel"
                  style={{
                    padding: '1.25rem',
                    borderRadius: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem'
                  }}
                >
                  <img
                    src={lesson.image}
                    alt={lesson.title}
                    style={{ width: 70, height: 70, borderRadius: '12px', objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <span className="badge badge-teal" style={{ fontSize: '0.68rem', padding: '2px 6px' }}>{lesson.category}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>• {lesson.duration}</span>
                    </div>
                    <h4 style={{ fontSize: '0.98rem', fontWeight: 700, margin: '0 0 4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {lesson.title}
                    </h4>
                    <div style={{ fontSize: '0.78rem', color: 'var(--teal-primary)', fontWeight: 600 }}>
                      +{lesson.xp} XP {t('learner.uponCompletion', { defaultValue: 'upon completion' })}
                    </div>
                  </div>
                  <Link
                    to={`/lessons?id=${lesson.id}`}
                    className="btn btn-secondary btn-sm"
                    style={{ borderRadius: '10px' }}
                  >
                    {t('learner.continueCourse', { defaultValue: 'Resume' })}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Quiz Performance */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {t('learner.recentQuizzes', { defaultValue: 'Recent Quiz Performance' })}
              </h3>
              <Link to="/quizzes" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--purple-primary)' }}>
                {t('learner.takeNewQuiz', { defaultValue: 'Take New Quiz' })}
              </Link>
            </div>

            <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {recentQuizResults.map((q, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingBottom: idx < recentQuizResults.length - 1 ? '0.75rem' : 0,
                      borderBottom: idx < recentQuizResults.length - 1 ? '1px solid var(--card-border)' : 'none'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '2px' }}>
                        {q.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {t('learner.difficulty', { defaultValue: 'Difficulty' })}: {q.difficulty} • {q.date}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span className="badge badge-emerald" style={{ fontSize: '0.8rem' }}>
                        {q.score} ({q.percentage}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Saved Favorites & Daily Challenge Highlight */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '2.5rem' }}>
          {/* Saved Favorite Lessons */}
          <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bookmark size={18} color="var(--teal-primary)" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  {t('learner.bookmarkedLessons', { defaultValue: 'Saved Favorites' })} ({bookmarkedLessons.length})
                </h3>
              </div>
              <Link to="/lessons" style={{ fontSize: '0.82rem', color: 'var(--teal-primary)', fontWeight: 600 }}>
                {t('common.learnMore', { defaultValue: 'Explore More' })}
              </Link>
            </div>

            {bookmarkedLessons.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {bookmarkedLessons.map(lesson => (
                  <div
                    key={lesson.id}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '12px',
                      background: 'var(--white)',
                      border: '1px solid var(--card-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px'
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {lesson.title}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {lesson.category} • {lesson.duration}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Link
                        to={`/lessons?id=${lesson.id}`}
                        className="btn btn-primary btn-sm"
                        style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      >
                        {t('learner.viewLesson', { defaultValue: 'Read' })}
                      </Link>
                      <button
                        onClick={() => toggleBookmark(lesson.id)}
                        style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                        title={t('learner.removeBookmark', { defaultValue: 'Remove from favorites' })}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {t('learner.noBookmarks', { defaultValue: 'No favorite lessons saved yet.' })}
              </div>
            )}
          </div>

          {/* 7-Day Oral Health Challenge Card */}
          <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={18} color="var(--purple-primary)" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  {t('learner.dailyChallenges', { defaultValue: '7-Day Habit Challenge' })}
                </h3>
              </div>
              <span className="badge badge-purple" style={{ fontSize: '0.75rem' }}>
                {completedChallengesCount} / 7 {t('common.done', { defaultValue: 'Completed' })}
              </span>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              {t('learner.challengeDesc', { defaultValue: 'Build lifelong dental protection through daily clinical habits including tongue scraping, xylitol chewing, and quadrant brushing.' })}
            </p>

            <div style={{ display: 'flex', gap: '6px', marginBottom: '1.25rem' }}>
              {[1, 2, 3, 4, 5, 6, 7].map(day => {
                const isDone = !!dailyChallenges[`c${day}`];
                return (
                  <div
                    key={day}
                    style={{
                      flex: 1,
                      textAlign: 'center',
                      padding: '8px 2px',
                      borderRadius: '10px',
                      background: isDone ? 'var(--teal-primary)' : 'var(--off-white)',
                      color: isDone ? '#fff' : 'var(--text-muted)',
                      fontSize: '0.75rem',
                      fontWeight: 700
                    }}
                  >
                    D{day}
                  </div>
                );
              })}
            </div>

            <Link
              to="/challenges"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {t('learner.viewAllChallenges', { defaultValue: 'Open Daily Challenges Hub' })} <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Dental Myth vs Fact Feature Section */}
        <MythFactCards
          title={t('challenges.mythVsFact', { defaultValue: 'Dental Myth vs. Clinical Fact' })}
          subtitle={t('challenges.mythSubtitle', { defaultValue: 'Explore the scientific evidence behind common oral health misconceptions.' })}
        />

        {/* Badges & Achievements Grid */}
        <div style={{ marginTop: '2.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem', color: 'var(--text-main)' }}>
            {t('learner.achievements', { defaultValue: 'Badges & Clinical Masteries' })}
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.25rem'
            }}
          >
            {badges.map((b, idx) => (
              <div
                key={idx}
                className="glass-panel"
                style={{
                  padding: '1.25rem',
                  borderRadius: '16px',
                  textAlign: 'center',
                  opacity: b.unlocked ? 1 : 0.5,
                  border: b.unlocked ? '1px solid rgba(13, 148, 136, 0.3)' : '1px dashed #cbd5e1'
                }}
              >
                <div style={{ fontSize: '2.2rem', marginBottom: '8px' }}>{b.icon}</div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '4px', color: 'var(--text-main)' }}>
                  {b.title}
                </h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>
                  {b.desc}
                </p>
                <div style={{ marginTop: '8px' }}>
                  <span className={`badge ${b.unlocked ? 'badge-teal' : 'badge-amber'}`} style={{ fontSize: '0.65rem' }}>
                    {b.unlocked ? t('learner.unlocked', { defaultValue: 'Unlocked' }) : t('common.loading', { defaultValue: 'In Progress' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
