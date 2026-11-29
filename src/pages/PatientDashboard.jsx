import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Sidebar } from '../components/common/Sidebar';
import { ToothMascot } from '../components/common/ToothMascot';
import { Modal } from '../components/common/Modal';
import { SymptomSummaryModal } from '../components/common/SymptomSummaryModal';
import { StatCounter } from '../components/common/StatCounter';
import {
  HeartPulse,
  Flame,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  MapPin,
  ChevronRight,
  PhoneCall,
  FileText,
  Droplets,
  Plus,
  Minus,
  Edit3,
  HelpCircle,
  Lightbulb,
  ShieldCheck,
  Video,
  Stethoscope,
  Printer,
  X
} from 'lucide-react';

export const PatientDashboard = () => {
  const { t } = useTranslation();
  const { user, token } = useAuth();
  const {
    dailyRoutine,
    toggleRoutineTask,
    updateWaterCups,
    appointmentNotes,
    setAppointmentNotes,
    addToast
  } = useApp();

  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [symptomSummaryModalOpen, setSymptomSummaryModalOpen] = useState(false);
  const [editNotesModalOpen, setEditNotesModalOpen] = useState(false);
  const [tempNotes, setTempNotes] = useState(appointmentNotes);
  const [viewPrescriptionModal, setViewPrescriptionModal] = useState(null);

  // Real backend appointments & prescriptions
  const [patientAppointments, setPatientAppointments] = useState([]);
  const [patientPrescriptions, setPatientPrescriptions] = useState([]);

  const navigate = useNavigate();

  const smileHealthScore = user?.healthScore ?? 0;

  // Fetch real appointments & prescriptions
  React.useEffect(() => {
    if (!token || token === 'demo-local-token') return;
    fetch('/api/patient/appointments/', {
      headers: { 'Authorization': `Token ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data?.appointments) setPatientAppointments(data.appointments);
      })
      .catch(() => {});

    fetch('/api/patient/prescriptions/', {
      headers: { 'Authorization': `Token ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data?.prescriptions) setPatientPrescriptions(data.prescriptions);
      })
      .catch(() => {});
  }, [token]);

  const handleCancelAppointment = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this consultation?')) return;
    try {
      const res = await fetch(`/api/patient/appointments/${bookingId}/cancel/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason: 'Cancelled by patient from portal' })
      });
      if (res.ok) {
        addToast({ title: 'Appointment Cancelled', message: 'The doctor has been notified.', type: 'info' });
        setPatientAppointments(prev => prev.map(a => a.id === bookingId ? { ...a, status: 'Cancelled' } : a));
      }
    } catch (e) {
      addToast({ title: 'Error', message: 'Unable to cancel appointment.', type: 'error' });
    }
  };

  const upcomingAppointments = [
    {
      id: 'apt-1',
      clinic: 'Apex Modern Dental & Maxillofacial Hospital',
      doctor: appointmentNotes?.dentistName || 'Dr. Evelyn Reed, DDS',
      type: '6-Month Comprehensive Oral Checkup & Scaling',
      date: appointmentNotes?.visitDate || 'Thursday, Nov 12, 2026',
      time: '10:30 AM',
      location: '450 Healthcare Boulevard, Suite 100',
      status: 'Confirmed'
    }
  ];

  const pastVisits = [
    { date: 'May 14, 2026', clinic: 'Apex Modern Dental', procedure: 'Deep Scaling & Tartar Debridement', doctor: 'Dr. Evelyn Reed' },
    { date: 'Dec 02, 2025', clinic: 'ClearAlign Studio', procedure: 'Digital 3D Orthodontic Scan', doctor: 'Dr. Sarah Lin' }
  ];

  const routineItems = [
    { key: 'morningBrush', label: t('patient.morningBrush', { defaultValue: 'Morning Brushing (2 Mins, Fluoride)' }), time: 'Morning' },
    { key: 'flossing', label: t('patient.flossing', { defaultValue: 'Interdental Flossing / Water Floss' }), time: 'Anytime' },
    { key: 'mouthwash', label: t('patient.mouthwash', { defaultValue: 'Antimicrobial / Fluoride Mouthwash' }), time: 'Midday' },
    { key: 'tongueClean', label: t('patient.tongueClean', { defaultValue: 'Tongue Cleaning with Scraper' }), time: 'Morning' },
    { key: 'nightBrush', label: t('patient.nightBrush', { defaultValue: 'Night Brushing & Spit without Rinsing' }), time: 'Evening' },
  ];

  const completedCount = routineItems.filter(item => dailyRoutine[item.key]).length;
  const routineProgress = Math.round((completedCount / routineItems.length) * 100);
  const waterCups = dailyRoutine.waterCups ?? 0;

  const handleSaveNotes = (e) => {
    e.preventDefault();
    setAppointmentNotes(tempNotes);
    setEditNotesModalOpen(false);
    addToast({ title: t('patient.notesSaved', { defaultValue: 'Appointment Notes Saved' }), message: 'Your preparation checklist has been updated.', type: 'success' });
  };

  return (
    <div className="dashboard-layout">
      <Sidebar currentRole="patient" />

      <main className="dashboard-content">
        {/* Welcome & Smile Score Top Section */}
        <div
          className="glass-panel"
          style={{
            padding: '2rem',
            borderRadius: '24px',
            marginBottom: '2rem',
            background: 'linear-gradient(135deg, rgba(240, 253, 250, 0.95) 0%, rgba(224, 242, 254, 0.85) 100%)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.75rem',
            position: 'relative'
          }}
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(6, 182, 212, 0.12)', padding: '4px 10px', borderRadius: '20px', marginBottom: '8px' }}>
              <Sparkles size={14} color="var(--turquoise-dark)" />
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--turquoise-dark)' }}>{t('patient.dashboardTitle', { defaultValue: 'Personal Oral Care Hub' })}</span>
            </div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: '6px', color: 'var(--text-main)' }}>
              {t('patient.welcomeBack', { defaultValue: 'Hello' })}, {user?.name ? user.name.split(' ')[0] : 'Patient'}! 🪥
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: 520, margin: 0 }}>
              {t('patient.myHealthSummary', { defaultValue: 'Your oral hygiene routine is on track.' })}
            </p>
          </div>

          {/* Smile Health Score Dial */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.25rem',
              background: 'var(--card-bg)',
              padding: '1.25rem 1.75rem',
              borderRadius: '20px',
              boxShadow: 'var(--shadow-md)',
              border: '1px solid var(--card-border)'
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: `conic-gradient(var(--teal-primary) ${smileHealthScore * 3.6}deg, var(--card-border) 0deg)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px var(--teal-glow)'
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: '50%',
                  background: 'var(--card-bg)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--teal-primary)', lineHeight: 1 }}>
                  {smileHealthScore}
                </span>
                <span style={{ fontSize: '0.62rem', fontWeight: 600, color: 'var(--text-muted)' }}>/100</span>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--teal-primary)', textTransform: 'uppercase' }}>
                My Smile Score
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
                Excellent Health
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Low cavity risk & firm gingival margins
              </div>
            </div>
          </div>
        </div>

        {/* 3 Callout Cards: Quadrant Timer, Symptom Summary Export & Emergency Triage */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
            gap: '1.25rem',
            marginBottom: '2rem'
          }}
        >
          {/* Card 1: 2-Min Timer */}
          <div
            className="glass-panel"
            style={{
              padding: '1.5rem',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 10px 25px rgba(13, 148, 136, 0.25)'
            }}
          >
            <div>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.25)', color: '#fff', marginBottom: '8px' }}>
                Guided Habit
              </span>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>
                2-Minute Quadrant Timer
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.9)', marginBottom: '1rem' }}>
                4 quadrants, 30s each with automated audio guides.
              </p>
            </div>
            <Link to="/planner" className="btn btn-secondary btn-sm" style={{ fontWeight: 700, color: '#0d9488', background: '#fff' }}>
              <Clock size={16} /> Start Timer Now
            </Link>
          </div>

          {/* Card 2: Symptom Summary Export */}
          <div
            className="glass-panel"
            style={{
              padding: '1.5rem',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 10px 25px rgba(2, 132, 199, 0.25)'
            }}
          >
            <div>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.25)', color: '#fff', marginBottom: '8px' }}>
                Dentist Visit Prep
              </span>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>
                Symptom Summary Export
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.9)', marginBottom: '1rem' }}>
                Generate a printable sheet with questions for your dentist.
              </p>
            </div>
            <button
              onClick={() => setSymptomSummaryModalOpen(true)}
              className="btn btn-secondary btn-sm"
              style={{ fontWeight: 700, color: '#0284c7', background: '#fff' }}
            >
              <FileText size={16} /> Prepare Summary
            </button>
          </div>

          {/* Card 3: Emergency Advice */}
          <div
            className="glass-panel"
            style={{
              padding: '1.5rem',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 10px 25px rgba(124, 58, 237, 0.25)'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <ShieldAlert size={18} color="#fff" />
                <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  Acute Triage
                </span>
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>
                Severe Dental Emergency?
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.9)', marginBottom: '1rem' }}>
                Avulsed tooth, rapid swelling, or uncontrolled bleeding.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setEmergencyModalOpen(true)}
                className="btn btn-secondary btn-sm"
                style={{ fontWeight: 700, color: '#7c3aed', background: '#fff' }}
              >
                Triage Guide
              </button>
              <Link to="/clinics?emergency=true" className="btn btn-ghost btn-sm" style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.4)' }}>
                24/7 Clinics
              </Link>
            </div>
          </div>
        </div>

        {/* 2-Column Grid: Daily Habits & Appointment Preparation */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '2rem', marginBottom: '2.5rem' }}>
          {/* Custom Oral Care Routine Checklist & Hydration Tracker */}
          <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Today’s Care Routine
                </h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {routineProgress}% completed for today
                </div>
              </div>
              <Link to="/planner" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--teal-primary)' }}>
                Manage Schedule
              </Link>
            </div>

            <div style={{ height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden', marginBottom: '1.25rem' }}>
              <div style={{ height: '100%', width: `${routineProgress}%`, background: 'var(--gradient-brand)', transition: 'width 0.4s' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              {routineItems.map(item => {
                const isChecked = !!dailyRoutine[item.key];
                return (
                  <div
                    key={item.key}
                    onClick={() => toggleRoutineTask(item.key)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      background: isChecked ? 'rgba(13, 148, 136, 0.08)' : 'var(--white)',
                      border: isChecked ? '1px solid rgba(13, 148, 136, 0.3)' : '1px solid var(--card-border)',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '6px',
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
                      <span style={{ fontSize: '0.9rem', fontWeight: isChecked ? 600 : 500, color: isChecked ? 'var(--teal-dark)' : 'var(--text-main)', textDecoration: isChecked ? 'line-through' : 'none' }}>
                        {item.label}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.time}</span>
                  </div>
                );
              })}
            </div>

            {/* Saliva Buffering Hydration Tracker */}
            <div style={{ padding: '12px 16px', background: '#f0f9ff', borderRadius: '14px', border: '1px solid #bae6fd' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Droplets size={16} color="#0284c7" />
                  <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0369a1' }}>Saliva Buffering Hydration</span>
                </div>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0284c7' }}>{waterCups} / 8 Cups</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: '#0369a1', margin: '0 0 10px', lineHeight: 1.35 }}>
                Optimal hydration maintains bicarbonate saliva production, buffering acidic cavity attacks naturally.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  onClick={() => updateWaterCups(-1)}
                  disabled={waterCups <= 0}
                  className="btn btn-secondary btn-sm"
                  style={{ width: 32, height: 32, padding: 0 }}
                >
                  <Minus size={14} />
                </button>
                <div style={{ flex: 1, display: 'flex', gap: '4px' }}>
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: 8,
                        borderRadius: 4,
                        background: i < waterCups ? '#0284c7' : '#e0f2fe'
                      }}
                    />
                  ))}
                </div>
                <button
                  onClick={() => updateWaterCups(1)}
                  disabled={waterCups >= 12}
                  className="btn btn-primary btn-sm"
                  style={{ width: 32, height: 32, padding: 0, background: '#0284c7', borderColor: '#0284c7' }}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Appointment Preparation & Notes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Upcoming Appointment Card */}
            <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  Upcoming Checkup
                </h3>
                <span className="badge badge-emerald">
                  {patientAppointments.length > 0 ? `${patientAppointments.length} Bookings` : 'Confirmed'}
                </span>
              </div>

              {/* Real Appointments from Backend */}
              {patientAppointments.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {patientAppointments.map(apt => (
                    <div
                      key={apt.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '14px',
                        background: '#f8fafc',
                        border: '1px solid var(--card-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                          {apt.doctor_name || 'Dr. Dental Specialist'}
                        </span>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background: apt.status === 'Confirmed' ? '#dcfce7' : apt.status === 'Pending' ? '#fef3c7' : '#fee2e2',
                          color: apt.status === 'Confirmed' ? '#15803d' : apt.status === 'Pending' ? '#b45309' : '#b91c1c'
                        }}>
                          {apt.status}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.82rem', color: 'var(--teal-dark)', fontWeight: 600 }}>
                        {apt.doctor_specialization || 'Comprehensive Dentistry'} • {apt.clinic_name || 'Dental Hospital'}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <Calendar size={14} /> {apt.appointment_date || apt.date} at <strong>{apt.time_slot || apt.time}</strong>
                      </div>

                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Reason: {apt.reason}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                        {apt.telehealth_room_url && (
                          <a
                            href={apt.telehealth_room_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-primary btn-sm"
                            style={{ flex: 1, fontSize: '0.76rem', padding: '6px 10px' }}
                          >
                            <Video size={13} /> Join Telehealth Call
                          </a>
                        )}
                        {apt.status !== 'Cancelled' && (
                          <button
                            onClick={() => handleCancelAppointment(apt.id)}
                            className="btn btn-ghost btn-sm"
                            style={{ fontSize: '0.76rem', padding: '6px 10px', color: '#ef4444' }}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                upcomingAppointments.map(apt => (
                  <div key={apt.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                      {apt.type}
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--teal-dark)', fontWeight: 600 }}>
                      {apt.clinic} • {apt.doctor}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <Calendar size={16} /> {apt.date} at {apt.time}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <MapPin size={16} /> {apt.location}
                    </div>

                    <div style={{ display: 'flex', gap: '8px', marginTop: '0.5rem' }}>
                      <button
                        onClick={() => addToast({ title: 'Reminder Set 🔔', message: 'SMS and calendar reminder scheduled.', type: 'info' })}
                        className="btn btn-secondary btn-sm"
                        style={{ flex: 1 }}
                      >
                        Add to Calendar
                      </button>
                      <Link to="/clinics" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                        Clinic Details
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* MY E-PRESCRIPTIONS CARD */}
            {patientPrescriptions.length > 0 && (
              <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '20px', border: '1px solid rgba(13, 148, 136, 0.25)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={18} color="var(--teal-primary)" />
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>
                      My Official E-Prescriptions
                    </h4>
                  </div>
                  <span className="badge badge-teal" style={{ fontSize: '0.72rem' }}>Verified Rx</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {patientPrescriptions.map(rx => (
                    <div
                      key={rx.id}
                      style={{
                        padding: '12px',
                        borderRadius: '12px',
                        background: '#f0fdfa',
                        border: '1px solid rgba(13, 148, 136, 0.2)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                          Rx #{rx.prescription_number}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          Issued by {rx.doctor_name} • {rx.clinic_name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--teal-dark)', fontWeight: 600 }}>
                          {rx.medications?.length || 0} Prescribed Medication(s)
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setViewPrescriptionModal(rx)}
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: '0.76rem', padding: '6px 12px', borderRadius: '8px' }}
                      >
                        <FileText size={13} /> View Rx
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Appointment Preparation Notes Card */}
            <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FileText size={16} color="var(--purple-primary)" />
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>
                    My Visit Preparation Notes
                  </h4>
                </div>
                <button
                  onClick={() => {
                    setTempNotes(appointmentNotes);
                    setEditNotesModalOpen(true);
                  }}
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '4px 8px', fontSize: '0.78rem', color: 'var(--purple-primary)' }}
                >
                  <Edit3 size={13} /> Edit Notes
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <div style={{ padding: '8px 12px', background: 'var(--off-white)', borderRadius: '10px' }}>
                  <strong style={{ color: 'var(--text-main)' }}>Main Concerns: </strong>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {appointmentNotes?.mainConcerns || 'No concerns recorded yet.'}
                  </span>
                </div>
                <div style={{ padding: '8px 12px', background: 'var(--off-white)', borderRadius: '10px' }}>
                  <strong style={{ color: 'var(--text-main)' }}>Medications / Allergies: </strong>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {appointmentNotes?.medications || 'None recorded.'}
                  </span>
                </div>
                {appointmentNotes?.questions?.length > 0 && (
                  <div style={{ padding: '8px 12px', background: 'var(--off-white)', borderRadius: '10px' }}>
                    <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '4px' }}>Questions for Doctor:</strong>
                    <ul style={{ margin: 0, paddingLeft: '1.1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {appointmentNotes.questions.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* General Prevention & Clinical Tips Section */}
        <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
            <Lightbulb size={20} color="var(--teal-primary)" />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
              Evidence-Based Oral Prevention Insights
            </h3>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1.25rem'
            }}
          >
            <div style={{ padding: '1.25rem', background: 'var(--off-white)', borderRadius: '16px' }}>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--teal-dark)', marginBottom: '4px' }}>
                Spit, Don’t Rinse
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45 }}>
                Rinsing immediately washes away concentrated fluoride. Spitting leaves a thin layer to remineralize enamel for hours.
              </p>
            </div>

            <div style={{ padding: '1.25rem', background: 'var(--off-white)', borderRadius: '16px' }}>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--teal-dark)', marginBottom: '4px' }}>
                30-Minute Acid Rule
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45 }}>
                Wait 30 minutes after citrus fruits, coffee, or wine before brushing to avoid scrubbing softened enamel away.
              </p>
            </div>

            <div style={{ padding: '1.25rem', background: 'var(--off-white)', borderRadius: '16px' }}>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--teal-dark)', marginBottom: '4px' }}>
                Xylitol Post-Snack Defense
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45 }}>
                Chewing 100% xylitol gum starves Streptococcus mutans bacteria and stimulates alkaline salivary flow.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Emergency Triage Modal */}
      <Modal
        isOpen={emergencyModalOpen}
        onClose={() => setEmergencyModalOpen(false)}
        title="Immediate Emergency Dental Guidance"
        maxWidth={620}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ padding: '1rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px' }}>
            <h4 style={{ color: '#991b1b', fontSize: '0.98rem', fontWeight: 700, marginBottom: '4px' }}>
              🚨 Knocked Out Tooth (Avulsion)
            </h4>
            <p style={{ color: '#7f1d1d', fontSize: '0.85rem', margin: 0, lineHeight: 1.5 }}>
              Handle only by the crown, never touch the root! Gently rinse with milk or saline if dirty. Place back into socket immediately, or transport in a cup of cold milk. <strong>See a dentist within 60 minutes for highest re-implantation success.</strong>
            </p>
          </div>

          <div style={{ padding: '1rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px' }}>
            <h4 style={{ color: '#92400e', fontSize: '0.98rem', fontWeight: 700, marginBottom: '4px' }}>
              ⚠️ Severe Throbbing Toothache
            </h4>
            <p style={{ color: '#78350f', fontSize: '0.85rem', margin: 0, lineHeight: 1.5 }}>
              Rinse mouth with warm water. Floss to remove lodged debris. Apply a cold compress to the cheek. Take OTC ibuprofen. <strong>Never place aspirin against the gums.</strong>
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '0.5rem' }}>
            <button
              onClick={() => { setEmergencyModalOpen(false); navigate('/chatbot?mode=patient'); }}
              className="btn btn-secondary"
            >
              Open DentiBot AI
            </button>
            <Link
              to="/clinics?emergency=true"
              onClick={() => setEmergencyModalOpen(false)}
              className="btn btn-primary"
            >
              Locate 24/7 Emergency Clinic
            </Link>
          </div>
        </div>
      </Modal>

      {/* Symptom Summary Modal */}
      <SymptomSummaryModal
        isOpen={symptomSummaryModalOpen}
        onClose={() => setSymptomSummaryModalOpen(false)}
        symptomQuery={appointmentNotes?.mainConcerns || 'Bleeding Gums & Cold Sensitivity'}
      />

      {/* Official E-Prescription Viewer Modal */}
      {viewPrescriptionModal && (
        <Modal
          isOpen={!!viewPrescriptionModal}
          onClose={() => setViewPrescriptionModal(null)}
          title={`Official Dental Prescription • ${viewPrescriptionModal.prescription_number}`}
          maxWidth={620}
        >
          <div style={{ padding: '0.5rem 0' }}>
            <div style={{ borderBottom: '2px solid var(--teal-primary)', paddingBottom: '12px', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                  {viewPrescriptionModal.clinic_name}
                </h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--teal-dark)', fontWeight: 600 }}>
                  {viewPrescriptionModal.doctor_name}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="badge badge-teal" style={{ fontSize: '0.78rem' }}>Rx Verified</span>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Code: <code>{viewPrescriptionModal.doctor_signature_code}</code>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <h5 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
                Prescribed Medications
              </h5>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(viewPrescriptionModal.medications || []).map((med, i) => (
                  <div key={i} style={{ padding: '10px 14px', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--card-border)' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                      {i + 1}. {med.name}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--teal-dark)', fontWeight: 600, marginTop: 2 }}>
                      Dosage: {med.dosage} • Frequency: {med.frequency} • Duration: {med.duration}
                    </div>
                    {med.instructions && (
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        Instructions: {med.instructions}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {viewPrescriptionModal.general_advice && (
              <div style={{ padding: '12px', background: 'rgba(13, 148, 136, 0.08)', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.84rem' }}>
                <strong>Clinical Advice:</strong> {viewPrescriptionModal.general_advice}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-secondary"
              >
                <Printer size={16} /> Print Prescription
              </button>
              <button
                type="button"
                onClick={() => setViewPrescriptionModal(null)}
                className="btn btn-primary"
              >
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Edit Appointment Notes Modal */}
      <Modal
        isOpen={editNotesModalOpen}
        onClose={() => setEditNotesModalOpen(false)}
        title="Edit Dental Visit Notes"
        maxWidth={540}
      >
        <form onSubmit={handleSaveNotes} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Dentist Name</label>
            <input
              type="text"
              value={tempNotes.dentistName}
              onChange={(e) => setTempNotes({ ...tempNotes, dentistName: e.target.value })}
              className="input-field"
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Primary Symptoms & Concerns</label>
            <textarea
              value={tempNotes.mainConcerns}
              onChange={(e) => setTempNotes({ ...tempNotes, mainConcerns: e.target.value })}
              className="input-field"
              rows={3}
              placeholder="e.g. Sensitivity to cold ice water, gum tenderness near lower right molar..."
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Current Medications & Known Allergies</label>
            <input
              type="text"
              value={tempNotes.medications}
              onChange={(e) => setTempNotes({ ...tempNotes, medications: e.target.value })}
              className="input-field"
              placeholder="e.g. Multivitamin daily, no known drug allergies"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setEditNotesModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Notes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
