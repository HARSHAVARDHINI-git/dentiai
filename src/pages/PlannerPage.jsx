import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ToothMascot } from '../components/common/ToothMascot';
import { Modal } from '../components/common/Modal';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Bell,
  Plus,
  Trash2,
  Download,
  Calendar,
  Sparkles,
  Flame,
  Award,
  ShieldCheck
} from 'lucide-react';

export const PlannerPage = () => {
  const { dailyRoutine, toggleRoutineTask, addToast } = useApp();

  // 2-Minute Quadrant Timer State
  const TOTAL_TIME = 120; // 2 minutes
  const [timerSeconds, setTimerSeconds] = useState(TOTAL_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [currentQuadrant, setCurrentQuadrant] = useState(1); // 1 to 4

  // Reminders Schedule State
  const [reminders, setReminders] = useState([
    { id: 'rem-1', title: 'Morning Fluoride Brushing', time: '07:30 AM', frequency: 'Daily', active: true },
    { id: 'rem-2', title: 'Midday Water Floss / Rinse', time: '01:30 PM', frequency: 'Weekdays', active: true },
    { id: 'rem-3', title: 'Night Brushing & Spit Don’t Rinse', time: '10:15 PM', frequency: 'Daily', active: true },
    { id: 'rem-4', title: 'Replace Toothbrush Head', time: '09:00 AM', frequency: 'Every 3 Months', active: false }
  ]);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [newReminder, setNewReminder] = useState({ title: '', time: '08:00 AM', frequency: 'Daily' });

  // Summary Report Modal
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);

  // Quadrant Calculation (30 sec each)
  useEffect(() => {
    const elapsed = TOTAL_TIME - timerSeconds;
    if (elapsed < 30) setCurrentQuadrant(1);
    else if (elapsed < 60) setCurrentQuadrant(2);
    else if (elapsed < 90) setCurrentQuadrant(3);
    else setCurrentQuadrant(4);
  }, [timerSeconds]);

  // Timer Tick
  useEffect(() => {
    let interval = null;
    if (isRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isRunning) {
      setIsRunning(false);
      confetti({
        particleCount: 100,
        spread: 75,
        origin: { y: 0.6 }
      });
      addToast({
        title: 'Brushing Complete! 🌟🪥',
        message: 'Great job! You achieved the full 2-minute ADA recommended brushing session.',
        type: 'success',
        duration: 5000
      });
    }
    return () => clearInterval(interval);
  }, [isRunning, timerSeconds, addToast]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimerSeconds(TOTAL_TIME);
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const quadrantDetails = [
    { q: 1, name: 'Upper Right', instruction: 'Angle bristles 45° along gumline. Clean outer, inner & chewing surfaces.' },
    { q: 2, name: 'Upper Left', instruction: 'Gentle circular strokes. Ensure rear molar back surfaces are reached.' },
    { q: 3, name: 'Lower Left', instruction: 'Brush along the lingual (tongue-side) margin with soft vibratory motion.' },
    { q: 4, name: 'Lower Right', instruction: 'Clean biting grooves and finish with gentle tongue brushing.' }
  ];

  const handleAddReminder = (e) => {
    e.preventDefault();
    if (!newReminder.title.trim()) return;

    setReminders([
      ...reminders,
      { id: Date.now().toString(), title: newReminder.title, time: newReminder.time, frequency: newReminder.frequency, active: true }
    ]);
    setNewReminder({ title: '', time: '08:00 AM', frequency: 'Daily' });
    setReminderModalOpen(false);
    addToast({ title: 'Reminder Scheduled', message: 'Oral health notification added.', type: 'success' });
  };

  const deleteReminder = (id) => {
    setReminders(reminders.filter(r => r.id !== id));
    addToast({ title: 'Reminder Removed', type: 'info' });
  };

  const toggleReminderActive = (id) => {
    setReminders(reminders.map(r => r.id === id ? { ...r, active: !r.active } : r));
  };

  const handleDownloadSummary = () => {
    const text = `========================================================
DENTIAI ORAL HEALTH PLANNER & HABIT REPORT
Generated: ${new Date().toLocaleDateString()}
========================================================

DAILY HABIT CHECKLIST:
- Morning Fluoride Brushing: ${dailyRoutine.morningBrush ? 'COMPLETED' : 'PENDING'}
- Night Brushing (No rinse): ${dailyRoutine.nightBrush ? 'COMPLETED' : 'PENDING'}
- Interdental Flossing: ${dailyRoutine.flossing ? 'COMPLETED' : 'PENDING'}
- Antimicrobial Mouthwash: ${dailyRoutine.mouthwash ? 'COMPLETED' : 'PENDING'}
- Tongue Scraper Hygiene: ${dailyRoutine.tongueClean ? 'COMPLETED' : 'PENDING'}

ACTIVE SCHEDULED REMINDERS:
${reminders.filter(r => r.active).map(r => `* [${r.time}] ${r.title} (${r.frequency})`).join('\n')}

CLINICAL RECOMMENDATION:
- Minimum 2 minutes per session twice daily.
- Replace brush every 90 days.
========================================================`;

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Oral_Care_Summary_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ title: 'Report Downloaded', message: 'Summary report saved.', type: 'success' });
  };

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container" style={{ maxWidth: 1080 }}>
        {/* Top Header */}
        <div style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto 3rem' }}>
          <span className="badge badge-teal" style={{ marginBottom: '0.75rem' }}>Daily Habit Optimization</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
            Oral Care <span className="gradient-text">Planner & Reminders</span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)' }}>
            Elevate your daily dental routine with our 2-minute 4-quadrant brushing coach and smart hygiene schedule.
          </p>
        </div>

        {/* 2-MINUTE GUIDED BRUSHING QUADRANT COACH */}
        <div
          className="glass-panel"
          style={{
            padding: '2.5rem 2rem',
            borderRadius: '24px',
            marginBottom: '3rem',
            background: 'var(--gradient-card)',
            border: '2px solid rgba(13, 148, 136, 0.25)',
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span className="badge badge-teal" style={{ marginBottom: '8px' }}>
              Guided 2-Minute Coach
            </span>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
              Interactive Quadrant Brushing Timer
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Spend exactly 30 seconds on each quadrant for optimal plaque removal without gum damage.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2.5rem',
              alignItems: 'center'
            }}
          >
            {/* Left: Big Digital Countdown & Controls */}
            <div style={{ textAlign: 'center' }}>
              {/* Circular Timer Display */}
              <div
                style={{
                  width: 200,
                  height: 200,
                  borderRadius: '50%',
                  margin: '0 auto 1.5rem',
                  background: `conic-gradient(var(--teal-primary) ${(timerSeconds / TOTAL_TIME) * 360}deg, var(--card-border) 0deg)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 10px 25px var(--teal-glow)'
                }}
              >
                <div
                  style={{
                    width: 170,
                    height: 170,
                    borderRadius: '50%',
                    background: 'var(--card-bg)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <span style={{ fontSize: '2.8rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1 }}>
                    {formatTimer(timerSeconds)}
                  </span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--teal-primary)', marginTop: '4px' }}>
                    {isRunning ? `Focus on Quadrant ${currentQuadrant}` : timerSeconds === 0 ? 'Done! 🌟' : 'Ready'}
                  </span>
                </div>
              </div>

              {/* Timer Buttons */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                <button
                  onClick={toggleTimer}
                  className="btn btn-primary"
                  style={{ padding: '0.75rem 1.75rem', borderRadius: '14px', fontSize: '1rem' }}
                >
                  {isRunning ? <Pause size={18} /> : <Play size={18} />}
                  <span>{isRunning ? 'Pause' : 'Start Brushing'}</span>
                </button>
                <button
                  onClick={resetTimer}
                  className="btn btn-secondary"
                  style={{ borderRadius: '14px' }}
                >
                  <RotateCcw size={18} />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Right: 4 Quadrant Interactive Grid Guide */}
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '12px', textAlign: 'center' }}>
                MOUTH QUADRANT PROGRESSION (30s EACH)
              </div>

              <div className="quadrant-grid">
                {quadrantDetails.map(q => {
                  const isActive = isRunning && currentQuadrant === q.q;
                  const isDone = (TOTAL_TIME - timerSeconds) >= q.q * 30;

                  return (
                    <div
                      key={q.q}
                      className={`quadrant-box ${isActive ? 'active' : ''}`}
                      style={{
                        background: isDone ? '#ecfdf5' : isActive ? 'var(--teal-subtle)' : '#ffffff',
                        borderColor: isDone ? '#10b981' : isActive ? 'var(--teal-primary)' : 'var(--card-border)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 800, fontSize: '0.82rem', color: isDone ? '#065f46' : 'var(--text-main)' }}>
                          Q{q.q}: {q.name}
                        </span>
                        {isDone && <CheckCircle2 size={14} color="#10b981" />}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.35 }}>
                        {q.instruction}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Tip: Spit out foam after 2 minutes, but <strong>do not rinse with water</strong> to let fluoride soak into enamel.
              </div>
            </div>
          </div>
        </div>

        {/* 2-COLUMN SECTION: DAILY CHECKLIST & NOTIFICATION REMINDERS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '2rem' }}>
          {/* Daily Routine Habits Checklist */}
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Daily Oral Hygiene Checklist
                </h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Click to log your daily habits
                </div>
              </div>
              <span className="badge badge-emerald">Daily Streak Active</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[
                { key: 'morningBrush', title: 'Morning Brushing', desc: '2 minutes with fluoride paste' },
                { key: 'flossing', title: 'Interdental Flossing', desc: 'Once daily before bedtime' },
                { key: 'mouthwash', title: 'Antimicrobial Rinse', desc: 'Alcohol-free fluoride mouthwash' },
                { key: 'tongueClean', title: 'Tongue Scraping', desc: 'Removes volatile sulfur compounds' },
                { key: 'nightBrush', title: 'Evening Brushing', desc: 'Crucial defense against overnight bacteria' }
              ].map(item => {
                const isChecked = !!dailyRoutine[item.key];
                return (
                  <div
                    key={item.key}
                    onClick={() => toggleRoutineTask(item.key)}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '14px',
                      background: isChecked ? 'rgba(13, 148, 136, 0.08)' : 'var(--white)',
                      border: isChecked ? '1px solid rgba(13, 148, 136, 0.3)' : '1px solid var(--card-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '7px',
                          border: isChecked ? 'none' : '2px solid #94a3b8',
                          background: isChecked ? 'var(--teal-primary)' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#fff'
                        }}
                      >
                        {isChecked && <CheckCircle2 size={16} />}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: isChecked ? 'var(--teal-dark)' : 'var(--text-main)', textDecoration: isChecked ? 'line-through' : 'none' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {item.desc}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--card-border)' }}>
              <button
                onClick={handleDownloadSummary}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                <Download size={16} />
                <span>Download Routine Summary (TXT)</span>
              </button>
            </div>
          </div>

          {/* Scheduled Reminders */}
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Smart Reminders
                </h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Push and calendar schedule
                </div>
              </div>
              <button
                onClick={() => setReminderModalOpen(true)}
                className="btn btn-primary btn-sm"
              >
                <Plus size={16} />
                <span>Add Reminder</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {reminders.map(rem => (
                <div
                  key={rem.id}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '14px',
                    background: 'var(--white)',
                    border: '1px solid var(--card-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '10px', background: rem.active ? 'var(--teal-subtle)' : '#f1f5f9', color: rem.active ? 'var(--teal-primary)' : '#94a3b8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Bell size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        {rem.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {rem.time} • {rem.frequency}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      onClick={() => toggleReminderActive(rem.id)}
                      style={{ fontSize: '0.75rem', fontWeight: 700, color: rem.active ? 'var(--teal-primary)' : '#94a3b8' }}
                    >
                      {rem.active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      onClick={() => deleteReminder(rem.id)}
                      style={{ color: '#ef4444', padding: '4px' }}
                      title="Delete reminder"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ADD REMINDER MODAL */}
      <Modal
        isOpen={reminderModalOpen}
        onClose={() => setReminderModalOpen(false)}
        title="Schedule New Oral Reminder"
      >
        <form onSubmit={handleAddReminder} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Reminder Title</label>
            <input
              type="text"
              value={newReminder.title}
              onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
              placeholder="e.g. Night Flossing Alert"
              className="input-field"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Preferred Time</label>
              <input
                type="text"
                value={newReminder.time}
                onChange={(e) => setNewReminder({ ...newReminder, time: e.target.value })}
                className="input-field"
                placeholder="e.g. 08:30 PM"
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Frequency</label>
              <select
                value={newReminder.frequency}
                onChange={(e) => setNewReminder({ ...newReminder, frequency: e.target.value })}
                className="select-field"
              >
                <option>Daily</option>
                <option>Twice Daily</option>
                <option>Weekdays</option>
                <option>Every 3 Months</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setReminderModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Schedule Notification
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
