import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { useRealtime } from '../context/RealtimeContext';
import { ToothMascot } from '../components/common/ToothMascot';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Stethoscope,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  FileText,
  Video,
  DollarSign,
  TrendingUp,
  Plus,
  Trash2,
  Edit3,
  Search,
  Filter,
  AlertCircle,
  Building,
  Star,
  Sparkles,
  Phone,
  Mail,
  ChevronRight,
  Printer,
  ShieldCheck,
  RefreshCw,
  Send,
  MessageSquare
} from 'lucide-react';

// Universal Numbering System 1 to 32
const ADULT_TEETH_UPPER = [
  { id: 1, name: 'Third Molar (Wisdom)', pos: 'Upper Right' },
  { id: 2, name: 'Second Molar', pos: 'Upper Right' },
  { id: 3, name: 'First Molar', pos: 'Upper Right' },
  { id: 4, name: 'Second Premolar', pos: 'Upper Right' },
  { id: 5, name: 'First Premolar', pos: 'Upper Right' },
  { id: 6, name: 'Canine (Cuspid)', pos: 'Upper Right' },
  { id: 7, name: 'Lateral Incisor', pos: 'Upper Right' },
  { id: 8, name: 'Central Incisor', pos: 'Upper Right' },
  { id: 9, name: 'Central Incisor', pos: 'Upper Left' },
  { id: 10, name: 'Lateral Incisor', pos: 'Upper Left' },
  { id: 11, name: 'Canine (Cuspid)', pos: 'Upper Left' },
  { id: 12, name: 'First Premolar', pos: 'Upper Left' },
  { id: 13, name: 'Second Premolar', pos: 'Upper Left' },
  { id: 14, name: 'First Molar', pos: 'Upper Left' },
  { id: 15, name: 'Second Molar', pos: 'Upper Left' },
  { id: 16, name: 'Third Molar (Wisdom)', pos: 'Upper Left' },
];

const ADULT_TEETH_LOWER = [
  { id: 32, name: 'Third Molar (Wisdom)', pos: 'Lower Right' },
  { id: 31, name: 'Second Molar', pos: 'Lower Right' },
  { id: 30, name: 'First Molar', pos: 'Lower Right' },
  { id: 29, name: 'Second Premolar', pos: 'Lower Right' },
  { id: 28, name: 'First Premolar', pos: 'Lower Right' },
  { id: 27, name: 'Canine (Cuspid)', pos: 'Lower Right' },
  { id: 26, name: 'Lateral Incisor', pos: 'Lower Right' },
  { id: 25, name: 'Central Incisor', pos: 'Lower Right' },
  { id: 24, name: 'Central Incisor', pos: 'Lower Left' },
  { id: 23, name: 'Lateral Incisor', pos: 'Lower Left' },
  { id: 22, name: 'Canine (Cuspid)', pos: 'Lower Left' },
  { id: 21, name: 'First Premolar', pos: 'Lower Left' },
  { id: 20, name: 'Second Premolar', pos: 'Lower Left' },
  { id: 19, name: 'First Molar', pos: 'Lower Left' },
  { id: 18, name: 'Second Molar', pos: 'Lower Left' },
  { id: 17, name: 'Third Molar (Wisdom)', pos: 'Lower Left' },
];

const TOOTH_CONDITIONS = {
  healthy: { label: 'Healthy', color: '#10b981', bg: 'rgba(16, 185, 129, 0.15)' },
  cavity: { label: 'Cavity / Caries', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)' },
  filling: { label: 'Restoration / Filling', color: '#0284c7', bg: 'rgba(2, 132, 199, 0.15)' },
  crown: { label: 'Crown / Prosthetic', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.15)' },
  missing: { label: 'Missing / Extracted', color: '#64748b', bg: 'rgba(100, 116, 139, 0.15)' },
  implant: { label: 'Dental Implant', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.15)' }
};

export const DoctorDashboard = () => {
  const { user, token, isDoctor } = useAuth();
  const { addToast } = useApp();
  const { dashboardSignal, isConnected } = useRealtime();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeTab = searchParams.get('tab') || 'overview';
  const setActiveTab = (tab) => setSearchParams({ tab });

  // Data states
  const [overview, setOverview] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [slots, setSlots] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [appointmentFilter, setAppointmentFilter] = useState('All');
  const [bookingTypeFilter, setBookingTypeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Action States
  const [rescheduleModal, setRescheduleModal] = useState({ open: false, booking: null, date: '', time: '' });
  const [rejectModal, setRejectModal] = useState({ open: false, booking: null, reason: '' });
  const [prescriptionModal, setPrescriptionModal] = useState({ open: false, booking: null });

  // Walk-in booking form
  const [walkinForm, setWalkinForm] = useState({
    patient_name: '',
    phone: '',
    appointment_date: new Date().toISOString().split('T')[0],
    time_slot: '10:00 AM',
    reason: 'Walk-in Consultation / Dental Examination',
    fee: 50,
    is_paid: true
  });
  const [isSubmittingWalkin, setIsSubmittingWalkin] = useState(false);

  // Dental Record state for selected patient
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [dentalRecord, setDentalRecord] = useState({
    blood_group: 'O+',
    allergies: '',
    medical_conditions: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    teeth_chart: {}
  });
  const [selectedTooth, setSelectedTooth] = useState(null);
  const [isSavingRecord, setIsSavingRecord] = useState(false);

  // Clinical Notes & Prescription Form for selected booking
  const [selectedBookingForNote, setSelectedBookingForNote] = useState(null);
  const [noteForm, setNoteForm] = useState({
    chief_complaint: '',
    diagnosis: '',
    clinical_examination: '',
    treatment_plan: '',
    procedure_performed: '',
    follow_up_date: ''
  });
  const [rxList, setRxList] = useState([
    { name: '', dosage: '', frequency: '', duration: '', instructions: '' }
  ]);
  const [generalAdvice, setGeneralAdvice] = useState('Rinse with warm salt water. Avoid extreme hot/cold food.');
  const [savedPrescription, setSavedPrescription] = useState(null);

  // Fetch Dashboard Overview
  const fetchOverview = useCallback(async () => {
    if (!token || token === 'demo-local-token') {
      // Fallback demo data
      setOverview({
        doctor: {
          doctor_name: user?.name || 'Dr. Marcus Sterling',
          specialization: 'Orthodontics & Dentofacial Orthopedics',
          qualification: 'BDS, MDS',
          license_number: 'DENT-REG-98421',
          clinic_name: 'Apex Dental & Maxillofacial Hospital',
          consultation_fee: 75,
          is_verified: true,
          verification_status: 'approved',
          rating: 4.95
        },
        kpis: {
          total_patients: 42,
          today_appointments: 4,
          pending_appointments: 1,
          confirmed_appointments: 3,
          completed_appointments: 38,
          total_revenue: 3150,
          rating: 4.95,
          verification_status: 'approved',
          is_verified: true
        },
        today_schedule: [],
        recent_appointments: []
      });
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/doctor/overview/', {
        headers: { 'Authorization': `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOverview(data);
        if (data.doctor) setProfile(data.doctor);
      }
    } catch (e) {
      console.warn('Overview fetch error:', e);
    } finally {
      setIsLoading(false);
    }
  }, [token, user]);

  // Fetch Appointments
  const fetchAppointments = useCallback(async () => {
    if (!token || token === 'demo-local-token') return;
    try {
      const res = await fetch('/api/doctor/appointments/', {
        headers: { 'Authorization': `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
      }
    } catch (e) {
      console.warn('Appointments fetch error:', e);
    }
  }, [token]);

  // Fetch Patients
  const fetchPatients = useCallback(async () => {
    if (!token || token === 'demo-local-token') return;
    try {
      const res = await fetch('/api/doctor/patients/', {
        headers: { 'Authorization': `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPatients(data.patients || []);
        if (data.patients?.length > 0 && !selectedPatientId) {
          const firstWithId = data.patients.find(p => p.id);
          if (firstWithId) {
            setSelectedPatientId(firstWithId.id);
          }
        }
      }
    } catch (e) {
      console.warn('Patients fetch error:', e);
    }
  }, [token, selectedPatientId]);

  // Fetch Slots
  const fetchSlots = useCallback(async () => {
    if (!token || token === 'demo-local-token') return;
    try {
      const res = await fetch('/api/doctor/slots/', {
        headers: { 'Authorization': `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSlots(data.slots || []);
      }
    } catch (e) {
      console.warn('Slots fetch error:', e);
    }
  }, [token]);

  // Fetch Analytics
  const fetchAnalytics = useCallback(async () => {
    if (!token || token === 'demo-local-token') return;
    try {
      const res = await fetch('/api/doctor/analytics/', {
        headers: { 'Authorization': `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data.analytics);
      }
    } catch (e) {
      console.warn('Analytics fetch error:', e);
    }
  }, [token]);

  // Load patient dental record
  const fetchDentalRecord = useCallback(async (patientId) => {
    if (!token || !patientId) return;
    try {
      const res = await fetch(`/api/doctor/patients/${patientId}/record/`, {
        headers: { 'Authorization': `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.record) {
          setDentalRecord({
            blood_group: data.record.blood_group || 'O+',
            allergies: data.record.allergies || '',
            medical_conditions: data.record.medical_conditions || '',
            emergency_contact_name: data.record.emergency_contact_name || '',
            emergency_contact_phone: data.record.emergency_contact_phone || '',
            teeth_chart: data.record.teeth_chart || {}
          });
        }
      }
    } catch (e) {
      console.warn('Dental record fetch error:', e);
    }
  }, [token]);

  useEffect(() => {
    fetchOverview();
    fetchAppointments();
    fetchPatients();
    fetchSlots();
    fetchAnalytics();
  }, [fetchOverview, fetchAppointments, fetchPatients, fetchSlots, fetchAnalytics, dashboardSignal]);

  useEffect(() => {
    if (selectedPatientId) {
      fetchDentalRecord(selectedPatientId);
    }
  }, [selectedPatientId, fetchDentalRecord]);

  // Handle Appointment Action (Accept, Reject, Cancel, Reschedule, Complete)
  const handleAppointmentAction = async (bookingId, action, extra = {}) => {
    try {
      const res = await fetch(`/api/doctor/appointments/${bookingId}/action/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action, ...extra })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addToast({
          title: `Appointment ${action.toUpperCase()}`,
          message: data.message,
          type: 'success'
        });
        fetchOverview();
        fetchAppointments();
      } else {
        addToast({ title: 'Action Failed', message: data.message || 'Error updating appointment.', type: 'error' });
      }
    } catch (e) {
      addToast({ title: 'Network Error', message: 'Unable to communicate with clinical server.', type: 'error' });
    }
  };

  // Submit Offline Walk-in Consultation
  const handleWalkinSubmit = async (e) => {
    e.preventDefault();
    if (!walkinForm.patient_name || !walkinForm.phone) {
      addToast({ title: 'Validation Needed', message: 'Patient name and contact number are required.', type: 'warning' });
      return;
    }

    setIsSubmittingWalkin(true);
    try {
      const res = await fetch('/api/doctor/appointments/offline/', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(walkinForm)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addToast({
          title: 'Walk-in Recorded 🎉',
          message: `Consultation confirmed for ${walkinForm.patient_name}. Slot locked live.`,
          type: 'success'
        });
        setWalkinForm({
          patient_name: '',
          phone: '',
          appointment_date: new Date().toISOString().split('T')[0],
          time_slot: '10:00 AM',
          reason: 'Walk-in Consultation / Dental Examination',
          fee: overview?.doctor?.consultation_fee || 50,
          is_paid: true
        });
        fetchOverview();
        fetchAppointments();
        fetchPatients();
        setActiveTab('appointments');
      } else {
        addToast({ title: 'Conflict / Error', message: data.message || 'Failed to record walk-in booking.', type: 'error' });
      }
    } catch (e) {
      addToast({ title: 'Connection Error', message: 'Unable to record walk-in consultation.', type: 'error' });
    } finally {
      setIsSubmittingWalkin(false);
    }
  };

  // Save Dental Record with Interactive Teeth Chart
  const handleSaveDentalRecord = async () => {
    if (!selectedPatientId) return;
    setIsSavingRecord(true);
    try {
      const res = await fetch(`/api/doctor/patients/${selectedPatientId}/record/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dentalRecord)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addToast({
          title: 'Record Saved 🦷',
          message: 'Patient digital dental record and teeth chart updated.',
          type: 'success'
        });
      } else {
        addToast({ title: 'Save Failed', message: data.message || 'Error saving record.', type: 'error' });
      }
    } catch (e) {
      addToast({ title: 'Error', message: 'Unable to save dental record.', type: 'error' });
    } finally {
      setIsSavingRecord(false);
    }
  };

  // Update a single tooth condition in odontogram
  const updateToothCondition = (toothId, condition, notes = '') => {
    setDentalRecord(prev => ({
      ...prev,
      teeth_chart: {
        ...prev.teeth_chart,
        [toothId]: { condition, notes: notes || TOOTH_CONDITIONS[condition].label }
      }
    }));
  };

  // Save Clinical Note & E-Prescription
  const handleSaveClinicalNoteAndRx = async (e) => {
    e.preventDefault();
    if (!selectedBookingForNote) {
      addToast({ title: 'No Booking Selected', message: 'Please select an appointment first.', type: 'warning' });
      return;
    }

    try {
      // 1. Save Clinical Note
      const noteRes = await fetch(`/api/doctor/appointments/${selectedBookingForNote.id}/notes/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(noteForm)
      });

      // 2. Filter active medications
      const validMeds = rxList.filter(m => m.name.trim().length > 0);

      let rxData = null;
      if (validMeds.length > 0) {
        const rxRes = await fetch(`/api/doctor/appointments/${selectedBookingForNote.id}/prescription/`, {
          method: 'POST',
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            medications: validMeds,
            general_advice: generalAdvice
          })
        });
        if (rxRes.ok) {
          const rxJson = await rxRes.json();
          rxData = rxJson.prescription;
          setSavedPrescription(rxData);
        }
      }

      if (noteRes.ok) {
        addToast({
          title: 'Consultation Recorded ✅',
          message: 'Clinical examination notes saved and digital prescription generated.',
          type: 'success'
        });
        fetchAppointments();
      }
    } catch (e) {
      addToast({ title: 'Error', message: 'Unable to save clinical notes.', type: 'error' });
    }
  };

  // Render Odontogram Teeth Row
  const renderTeethRow = (teethList, title) => (
    <div style={{ marginBottom: '1.25rem' }}>
      <h5 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {title}
      </h5>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(16, 1fr)', gap: '6px', overflowX: 'auto', paddingBottom: '6px' }}>
        {teethList.map(tooth => {
          const status = dentalRecord.teeth_chart[tooth.id]?.condition || 'healthy';
          const cfg = TOOTH_CONDITIONS[status] || TOOTH_CONDITIONS.healthy;
          const isSelected = selectedTooth?.id === tooth.id;

          return (
            <button
              key={tooth.id}
              type="button"
              onClick={() => setSelectedTooth(tooth)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px 4px',
                borderRadius: '10px',
                background: isSelected ? 'var(--teal-primary)' : cfg.bg,
                border: isSelected ? '2px solid var(--teal-dark)' : `1.5px solid ${cfg.color}`,
                color: isSelected ? '#ffffff' : 'var(--text-main)',
                cursor: 'pointer',
                transition: 'all 0.15s',
                minWidth: '40px'
              }}
              title={`Tooth #${tooth.id}: ${tooth.name} (${cfg.label})`}
            >
              <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>#{tooth.id}</span>
              <span style={{ fontSize: '0.62rem', fontWeight: 600, opacity: 0.85 }}>{status.slice(0, 4)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: 'calc(100vh - 72px)', background: 'linear-gradient(180deg, #f0fdfa 0%, #f8fafc 100%)', padding: '2rem 1rem 4rem' }}>
      <div className="container" style={{ maxWidth: 1280 }}>
        
        {/* DOCTOR BANNER & HEADER */}
        <div
          className="glass-panel"
          style={{
            padding: '2rem',
            borderRadius: '24px',
            marginBottom: '2rem',
            background: 'var(--gradient-card)',
            border: '1px solid rgba(13, 148, 136, 0.25)',
            boxShadow: '0 20px 40px -15px rgba(13, 148, 136, 0.12)'
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: '20px',
                  background: 'linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 10px 25px rgba(13, 148, 136, 0.3)'
                }}
              >
                <Stethoscope size={38} />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
                    {overview?.doctor?.doctor_name || user?.name || 'Dr. Marcus Sterling'}
                  </h1>
                  
                  {overview?.doctor?.is_verified ? (
                    <span className="badge badge-teal" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem' }}>
                      <ShieldCheck size={14} /> Verified Practitioner
                    </span>
                  ) : (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', background: '#fef3c7', color: '#b45309', padding: '4px 10px', borderRadius: '8px', fontWeight: 700 }}>
                      <AlertCircle size={14} /> Verification Pending Admin Review
                    </span>
                  )}

                  {isConnected && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '3px 8px', borderRadius: '6px', fontWeight: 600 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} /> Live Realtime
                    </span>
                  )}
                </div>

                <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {overview?.doctor?.specialization || 'Orthodontics & Dentofacial Orthopedics'} • {overview?.doctor?.qualification || 'BDS, MDS'} • License #{overview?.doctor?.license_number || 'DENT-REG-98421'}
                </p>

                <p style={{ fontSize: '0.84rem', color: 'var(--teal-dark)', fontWeight: 600, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Building size={14} /> {overview?.doctor?.clinic_name || 'Apex Dental & Maxillofacial Hospital'} • Fee: ${overview?.doctor?.consultation_fee || 75}
                </p>
              </div>
            </div>

            {/* Quick Header Actions */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setActiveTab('walkin')}
                className="btn btn-primary"
                style={{ borderRadius: '12px', fontSize: '0.88rem' }}
              >
                <Plus size={16} /> Record Walk-in
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('notes')}
                className="btn btn-secondary"
                style={{ borderRadius: '12px', fontSize: '0.88rem' }}
              >
                <FileText size={16} /> Issue E-Prescription
              </button>
              <button
                type="button"
                onClick={() => { fetchOverview(); fetchAppointments(); }}
                className="btn btn-ghost"
                style={{ borderRadius: '12px', padding: '8px' }}
                title="Refresh real-time data"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div
          role="tablist"
          style={{
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '10px',
            marginBottom: '2rem',
            borderBottom: '1px solid rgba(13, 148, 136, 0.15)'
          }}
        >
          {[
            { id: 'overview', label: 'Practice Overview', icon: TrendingUp },
            { id: 'appointments', label: 'Appointments Calendar', icon: Calendar },
            { id: 'walkin', label: 'Record Walk-in Patient', icon: Plus },
            { id: 'patients', label: 'Dental Records & Odontogram', icon: Users },
            { id: 'notes', label: 'Clinical Notes & Rx', icon: FileText },
            { id: 'slots', label: 'Schedule & Slots', icon: Clock },
            { id: 'analytics', label: 'Practice Analytics', icon: Star },
            { id: 'telehealth', label: 'Telehealth Room', icon: Video },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 18px',
                  borderRadius: '12px',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  background: isActive ? 'var(--teal-primary)' : 'rgba(255, 255, 255, 0.8)',
                  color: isActive ? '#ffffff' : 'var(--text-main)',
                  border: isActive ? '1px solid var(--teal-primary)' : '1px solid var(--card-border)',
                  boxShadow: isActive ? '0 4px 14px rgba(13, 148, 136, 0.25)' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {/* KPI STAT CARDS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
              {[
                { label: "Today's Consultations", value: overview?.kpis?.today_appointments || 0, icon: Calendar, color: '#0d9488', sub: 'Scheduled today' },
                { label: 'Pending Approval', value: overview?.kpis?.pending_appointments || 0, icon: Clock, color: '#f59e0b', sub: 'Awaiting doctor action' },
                { label: 'Confirmed Bookings', value: overview?.kpis?.confirmed_appointments || 0, icon: CheckCircle2, color: '#10b981', sub: 'Online & walk-in' },
                { label: 'Total Patients', value: overview?.kpis?.total_patients || 0, icon: Users, color: '#0284c7', sub: 'Treated at practice' },
                { label: 'Revenue ($)', value: `$${overview?.kpis?.total_revenue || 0}`, icon: DollarSign, color: '#8b5cf6', sub: 'Total consultations' },
                { label: 'Patient Rating', value: `${overview?.kpis?.rating ?? 'Not rated'}`, icon: Star, color: '#ec4899', sub: 'Verified reviews' },
              ].map((kpi, idx) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={idx}
                    className="glass-panel"
                    style={{
                      padding: '1.5rem',
                      borderRadius: '18px',
                      background: 'var(--card-bg)',
                      border: '1px solid var(--card-border)',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.04)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>{kpi.label}</span>
                      <div style={{ padding: '8px', borderRadius: '10px', background: `${kpi.color}15`, color: kpi.color }}>
                        <Icon size={18} />
                      </div>
                    </div>
                    <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
                      {kpi.value}
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                      {kpi.sub}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* TWO COLUMNS: TODAY'S SCHEDULE + QUICK ACTIONS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem' }}>
              {/* Today's Appointments Timeline */}
              <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px', background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Today's Consultations Timeline
                  </h3>
                  <button
                    onClick={() => setActiveTab('appointments')}
                    style={{ fontSize: '0.82rem', color: 'var(--teal-primary)', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    View All &rarr;
                  </button>
                </div>

                {overview?.today_schedule?.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
                    <Calendar size={36} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
                    <p style={{ fontSize: '0.9rem' }}>No more consultations scheduled for today.</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('walkin')}
                      className="btn btn-secondary btn-sm"
                      style={{ marginTop: '1rem', borderRadius: '8px' }}
                    >
                      <Plus size={14} /> Record Walk-in Patient
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {overview?.today_schedule?.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          padding: '12px 16px',
                          borderRadius: '14px',
                          background: item.booking_type === 'offline' ? 'rgba(2, 132, 199, 0.05)' : 'rgba(13, 148, 136, 0.05)',
                          border: item.booking_type === 'offline' ? '1px solid rgba(2, 132, 199, 0.2)' : '1px solid rgba(13, 148, 136, 0.2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--teal-primary)', background: 'var(--card-bg)', padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--card-border)' }}>
                            {item.time_slot || item.time}
                          </span>
                          <div>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                              {item.patient_name}
                            </h4>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {item.reason} • <span style={{ fontWeight: 600 }}>{item.booking_type === 'offline' ? 'Walk-in' : 'Online'}</span>
                            </p>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '6px' }}>
                          {item.telehealth_room_url && (
                            <button
                              onClick={() => { setActiveTab('telehealth'); }}
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '6px 10px', borderRadius: '8px', fontSize: '0.75rem' }}
                            >
                              <Video size={14} /> Video
                            </button>
                          )}
                          <button
                            onClick={() => { setSelectedBookingForNote(item); setActiveTab('notes'); }}
                            className="btn btn-primary btn-sm"
                            style={{ padding: '6px 10px', borderRadius: '8px', fontSize: '0.75rem' }}
                          >
                            <FileText size={14} /> Notes
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Practice Information & Setup */}
              <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px', background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1.25rem' }}>
                  Practice Profile & Working Hours
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.88rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--card-border)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Clinic Location</span>
                    <strong style={{ color: 'var(--text-main)' }}>{overview?.doctor?.clinic_name}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--card-border)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Working Hours</span>
                    <strong style={{ color: 'var(--text-main)' }}>{overview?.doctor?.working_hours || '09:00 AM - 05:00 PM'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--card-border)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Standard Consultation Fee</span>
                    <strong style={{ color: 'var(--teal-primary)' }}>${overview?.doctor?.consultation_fee || 75}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--card-border)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Telehealth Video Consultation</span>
                    <span className="badge badge-teal" style={{ fontSize: '0.75rem' }}>Active & Enabled</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Medical Registration Verification</span>
                    <span style={{ color: overview?.doctor?.is_verified ? '#10b981' : '#b45309', fontWeight: 700 }}>
                      {overview?.doctor?.is_verified ? 'Approved by Admin' : 'Review in Progress'}
                    </span>
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setActiveTab('slots')}
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1, borderRadius: '10px' }}
                  >
                    <Clock size={16} /> Manage Time Slots
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('patients')}
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1, borderRadius: '10px' }}
                  >
                    <Users size={16} /> Patient Records
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: APPOINTMENTS MANAGEMENT */}
        {activeTab === 'appointments' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {/* Filter Controls */}
            <div
              className="glass-panel"
              style={{
                padding: '1.25rem 1.5rem',
                borderRadius: '16px',
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                marginBottom: '1.5rem',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by patient, phone..."
                    className="input-field"
                    style={{ paddingLeft: '36px', height: '38px', fontSize: '0.85rem', width: '220px' }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status:</span>
                  <select
                    value={appointmentFilter}
                    onChange={(e) => setAppointmentFilter(e.target.value)}
                    className="input-field"
                    style={{ height: '38px', fontSize: '0.82rem', padding: '0 8px' }}
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Type:</span>
                  <select
                    value={bookingTypeFilter}
                    onChange={(e) => setBookingTypeFilter(e.target.value)}
                    className="input-field"
                    style={{ height: '38px', fontSize: '0.82rem', padding: '0 8px' }}
                  >
                    <option value="All">All Types</option>
                    <option value="online">Online Booking</option>
                    <option value="offline">Walk-in (Offline)</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('walkin')}
                className="btn btn-primary btn-sm"
                style={{ borderRadius: '10px' }}
              >
                <Plus size={16} /> New Walk-in Consultation
              </button>
            </div>

            {/* Appointments List Table */}
            <div className="glass-panel" style={{ borderRadius: '20px', background: 'var(--card-bg)', border: '1px solid var(--card-border)', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--card-border)', color: 'var(--text-muted)' }}>
                      <th style={{ padding: '14px 18px', fontWeight: 700 }}>Patient</th>
                      <th style={{ padding: '14px 18px', fontWeight: 700 }}>Date & Slot</th>
                      <th style={{ padding: '14px 18px', fontWeight: 700 }}>Type</th>
                      <th style={{ padding: '14px 18px', fontWeight: 700 }}>Reason / Concern</th>
                      <th style={{ padding: '14px 18px', fontWeight: 700 }}>Status</th>
                      <th style={{ padding: '14px 18px', fontWeight: 700 }}>Fee</th>
                      <th style={{ padding: '14px 18px', fontWeight: 700, textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments
                      .filter(a => appointmentFilter === 'All' || a.status === appointmentFilter)
                      .filter(a => bookingTypeFilter === 'All' || a.booking_type === bookingTypeFilter)
                      .filter(a => !searchQuery || a.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) || a.phone.includes(searchQuery))
                      .map((item) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '14px 18px' }}>
                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{item.patient_name}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.phone}</div>
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <div style={{ fontWeight: 600 }}>{item.appointment_date || item.date}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--teal-primary)', fontWeight: 700 }}>{item.time_slot || item.time}</div>
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <span style={{
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: '6px',
                              background: item.booking_type === 'offline' ? 'rgba(2, 132, 199, 0.1)' : 'rgba(13, 148, 136, 0.1)',
                              color: item.booking_type === 'offline' ? '#0284c7' : '#0d9488'
                            }}>
                              {item.booking_type === 'offline' ? 'Walk-in' : 'Online'}
                            </span>
                          </td>
                          <td style={{ padding: '14px 18px', maxWidth: '240px' }}>
                            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.reason}</div>
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <span style={{
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              padding: '4px 10px',
                              borderRadius: '8px',
                              background: item.status === 'Confirmed' ? '#dcfce7' : item.status === 'Pending' ? '#fef3c7' : item.status === 'Completed' ? '#e0e7ff' : '#fee2e2',
                              color: item.status === 'Confirmed' ? '#15803d' : item.status === 'Pending' ? '#b45309' : item.status === 'Completed' ? '#4338ca' : '#b91c1c'
                            }}>
                              {item.status}
                            </span>
                          </td>
                          <td style={{ padding: '14px 18px', fontWeight: 700, color: 'var(--text-main)' }}>
                            ${item.fee || 50}
                          </td>
                          <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              {item.status === 'Pending' && (
                                <>
                                  <button
                                    onClick={() => handleAppointmentAction(item.id, 'accept')}
                                    className="btn btn-primary btn-sm"
                                    style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '0.74rem' }}
                                    title="Accept Appointment"
                                  >
                                    Accept
                                  </button>
                                  <button
                                    onClick={() => setRejectModal({ open: true, booking: item, reason: '' })}
                                    className="btn btn-ghost btn-sm"
                                    style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '0.74rem', color: '#ef4444' }}
                                    title="Reject Appointment"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}

                              {item.status === 'Confirmed' && (
                                <>
                                  <button
                                    onClick={() => handleAppointmentAction(item.id, 'complete')}
                                    className="btn btn-secondary btn-sm"
                                    style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '0.74rem' }}
                                    title="Mark Completed"
                                  >
                                    Complete
                                  </button>
                                  <button
                                    onClick={() => setRescheduleModal({ open: true, booking: item, date: item.appointment_date || item.date, time: item.time_slot || item.time })}
                                    className="btn btn-ghost btn-sm"
                                    style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '0.74rem' }}
                                    title="Reschedule"
                                  >
                                    Reschedule
                                  </button>
                                </>
                              )}

                              <button
                                onClick={() => { setSelectedBookingForNote(item); setActiveTab('notes'); }}
                                className="btn btn-ghost btn-sm"
                                style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '0.74rem' }}
                                title="Clinical Notes & Rx"
                              >
                                Notes
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: WALK-IN / OFFLINE CONSULTATION BOOKING */}
        {activeTab === 'walkin' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 720, margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '24px', background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
                <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(13, 148, 136, 0.1)', color: 'var(--teal-primary)' }}>
                  <Plus size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    Record Walk-in Patient Consultation
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Offline desk registration. Automatically validates doctor schedule and locks slot live over WebSockets.
                  </p>
                </div>
              </div>

              <form onSubmit={handleWalkinSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                      Patient Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={walkinForm.patient_name}
                      onChange={(e) => setWalkinForm({ ...walkinForm, patient_name: e.target.value })}
                      placeholder="e.g. Michael Ross"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                      Patient Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={walkinForm.phone}
                      onChange={(e) => setWalkinForm({ ...walkinForm, phone: e.target.value })}
                      placeholder="e.g. +1 555-019-3382"
                      className="input-field"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                      Appointment Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={walkinForm.appointment_date}
                      onChange={(e) => setWalkinForm({ ...walkinForm, appointment_date: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                      Time Slot *
                    </label>
                    <select
                      value={walkinForm.time_slot}
                      onChange={(e) => setWalkinForm({ ...walkinForm, time_slot: e.target.value })}
                      className="input-field"
                    >
                      {["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                    Chief Complaint / Consultation Reason *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={walkinForm.reason}
                    onChange={(e) => setWalkinForm({ ...walkinForm, reason: e.target.value })}
                    placeholder="e.g. Sudden severe toothache on lower left molar, sensitivity to hot food..."
                    className="input-field"
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'center' }}>
                  <div>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                      Consultation Fee ($)
                    </label>
                    <input
                      type="number"
                      value={walkinForm.fee}
                      onChange={(e) => setWalkinForm({ ...walkinForm, fee: parseInt(e.target.value, 10) || 0 })}
                      className="input-field"
                    />
                  </div>

                  <div style={{ paddingTop: '1.25rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600 }}>
                      <input
                        type="checkbox"
                        checked={walkinForm.is_paid}
                        onChange={(e) => setWalkinForm({ ...walkinForm, is_paid: e.target.checked })}
                        style={{ width: 18, height: 18, accentColor: 'var(--teal-primary)' }}
                      />
                      <span>Fee Collected at Clinic Desk (Paid)</span>
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingWalkin}
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', borderRadius: '14px', marginTop: '0.75rem' }}
                >
                  <CheckCircle2 size={18} />
                  <span>{isSubmittingWalkin ? 'Recording & Locking Slot...' : 'Confirm Walk-in Consultation'}</span>
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {/* TAB 4: PATIENTS & INTERACTIVE 32-TEETH ODONTOGRAM */}
        {activeTab === 'patients' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '2rem', alignItems: 'start' }}>
              {/* Patient Selector List */}
              <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '20px', background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem' }}>
                  Patients Directory
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '550px', overflowY: 'auto' }}>
                  {patients.map(p => (
                    <button
                      key={p.id || p.phone}
                      type="button"
                      onClick={() => { if (p.id) setSelectedPatientId(p.id); }}
                      style={{
                        padding: '12px',
                        borderRadius: '12px',
                        textAlign: 'left',
                        background: selectedPatientId === p.id ? 'rgba(13, 148, 136, 0.1)' : '#f8fafc',
                        border: selectedPatientId === p.id ? '1.5px solid var(--teal-primary)' : '1px solid transparent',
                        cursor: p.id ? 'pointer' : 'default',
                        transition: 'all 0.15s'
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>{p.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{p.phone}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--teal-dark)', fontWeight: 600, marginTop: '4px' }}>
                        {p.total_visits} Visit(s) • Last: {p.last_visit}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Digital Dental Record & Interactive Chart */}
              <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px', background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
                      Digital Dental Record & Interactive Odontogram
                    </h3>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      Click any tooth in the adult dentition to record restorative status, caries, crowns, or implants.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveDentalRecord}
                    disabled={isSavingRecord}
                    className="btn btn-primary"
                    style={{ borderRadius: '12px' }}
                  >
                    <CheckCircle2 size={16} /> {isSavingRecord ? 'Saving...' : 'Save Dental Record'}
                  </button>
                </div>

                {/* Medical History & Allergies */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.75rem', padding: '1rem', background: '#f8fafc', borderRadius: '16px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Blood Group</label>
                    <input
                      type="text"
                      value={dentalRecord.blood_group}
                      onChange={(e) => setDentalRecord({ ...dentalRecord, blood_group: e.target.value })}
                      placeholder="e.g. O+"
                      className="input-field"
                      style={{ fontSize: '0.85rem', height: '36px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Known Drug Allergies</label>
                    <input
                      type="text"
                      value={dentalRecord.allergies}
                      onChange={(e) => setDentalRecord({ ...dentalRecord, allergies: e.target.value })}
                      placeholder="e.g. Penicillin, Latex"
                      className="input-field"
                      style={{ fontSize: '0.85rem', height: '36px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Medical Conditions</label>
                    <input
                      type="text"
                      value={dentalRecord.medical_conditions}
                      onChange={(e) => setDentalRecord({ ...dentalRecord, medical_conditions: e.target.value })}
                      placeholder="e.g. Diabetes Type 2"
                      className="input-field"
                      style={{ fontSize: '0.85rem', height: '36px' }}
                    />
                  </div>
                </div>

                {/* ODONTOGRAM COLOR LEGEND */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '1.5rem', padding: '8px 12px', background: '#f1f5f9', borderRadius: '12px' }}>
                  {Object.entries(TOOTH_CONDITIONS).map(([key, val]) => (
                    <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', fontWeight: 600 }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: val.color }} />
                      <span style={{ color: 'var(--text-main)' }}>{val.label}</span>
                    </div>
                  ))}
                </div>

                {/* ODONTOGRAM ARCHES */}
                <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '1.25rem', marginBottom: '1.5rem' }}>
                  {renderTeethRow(ADULT_TEETH_UPPER, 'Upper Maxillary Arch (Teeth #1 – #16)')}
                  <div style={{ borderTop: '2px dashed #cbd5e1', margin: '1rem 0' }} />
                  {renderTeethRow(ADULT_TEETH_LOWER, 'Lower Mandibular Arch (Teeth #17 – #32)')}
                </div>

                {/* Selected Tooth Editor Drawer */}
                {selectedTooth && (
                  <div style={{ padding: '1.25rem', background: 'rgba(13, 148, 136, 0.08)', borderRadius: '16px', border: '1px solid rgba(13, 148, 136, 0.25)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)' }}>
                        Editing Tooth #{selectedTooth.id}: {selectedTooth.name} ({selectedTooth.pos})
                      </h4>
                      <button
                        type="button"
                        onClick={() => setSelectedTooth(null)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-muted)' }}
                      >
                        ✕ Close
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                      {Object.entries(TOOTH_CONDITIONS).map(([key, val]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => updateToothCondition(selectedTooth.id, key)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            background: dentalRecord.teeth_chart[selectedTooth.id]?.condition === key ? val.color : '#ffffff',
                            color: dentalRecord.teeth_chart[selectedTooth.id]?.condition === key ? '#ffffff' : 'var(--text-main)',
                            border: `1px solid ${val.color}`,
                            cursor: 'pointer'
                          }}
                        >
                          {val.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 5: CLINICAL NOTES & E-PRESCRIPTIONS */}
        {activeTab === 'notes' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 900, margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '24px', background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(13, 148, 136, 0.1)', color: 'var(--teal-primary)' }}>
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
                      Clinical Examination Notes & Official E-Prescription
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Record diagnosis, treatment performed, and generate digital signed prescription.
                    </p>
                  </div>
                </div>
              </div>

              {/* Consultation Selector */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                  Select Consultation Appointment *
                </label>
                <select
                  value={selectedBookingForNote?.id || ''}
                  onChange={(e) => {
                    const b = appointments.find(x => x.id === parseInt(e.target.value, 10));
                    setSelectedBookingForNote(b);
                    if (b) {
                      setNoteForm(prev => ({ ...prev, chief_complaint: b.reason }));
                    }
                  }}
                  className="input-field"
                >
                  <option value="">-- Choose an appointment to document --</option>
                  {appointments.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.patient_name} • {a.appointment_date || a.date} at {a.time_slot || a.time} ({a.status})
                    </option>
                  ))}
                </select>
              </div>

              <form onSubmit={handleSaveClinicalNoteAndRx} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                      Chief Complaint
                    </label>
                    <textarea
                      rows={2}
                      value={noteForm.chief_complaint}
                      onChange={(e) => setNoteForm({ ...noteForm, chief_complaint: e.target.value })}
                      placeholder="Patient's primary symptom or concern..."
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                      Clinical Diagnosis *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={noteForm.diagnosis}
                      onChange={(e) => setNoteForm({ ...noteForm, diagnosis: e.target.value })}
                      placeholder="e.g. Reversible pulpitis on tooth #14, localized marginal gingivitis..."
                      className="input-field"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                      Clinical Examination Findings
                    </label>
                    <textarea
                      rows={2}
                      value={noteForm.clinical_examination}
                      onChange={(e) => setNoteForm({ ...noteForm, clinical_examination: e.target.value })}
                      placeholder="Probing depth, mucosal appearance, mobility..."
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 6 }}>
                      Procedure Performed & Treatment Plan
                    </label>
                    <textarea
                      rows={2}
                      value={noteForm.procedure_performed}
                      onChange={(e) => setNoteForm({ ...noteForm, procedure_performed: e.target.value })}
                      placeholder="Cavity prep, composite restoration, fluoride varnish..."
                      className="input-field"
                    />
                  </div>
                </div>

                {/* E-PRESCRIPTION DRUG FORM */}
                <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Sparkles size={18} color="var(--teal-primary)" /> Electronic Prescription (Rx)
                    </h4>
                    <button
                      type="button"
                      onClick={() => setRxList([...rxList, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }])}
                      className="btn btn-secondary btn-sm"
                      style={{ borderRadius: '8px' }}
                    >
                      <Plus size={14} /> Add Medication
                    </button>
                  </div>

                  {rxList.map((med, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 30px', gap: '8px', alignItems: 'center', marginBottom: '10px' }}>
                      <input
                        type="text"
                        placeholder="Drug name (e.g. Amoxicillin 500mg)"
                        value={med.name}
                        onChange={(e) => {
                          const updated = [...rxList];
                          updated[idx].name = e.target.value;
                          setRxList(updated);
                        }}
                        className="input-field"
                        style={{ fontSize: '0.82rem', height: '36px' }}
                      />
                      <input
                        type="text"
                        placeholder="Dosage (1 tab)"
                        value={med.dosage}
                        onChange={(e) => {
                          const updated = [...rxList];
                          updated[idx].dosage = e.target.value;
                          setRxList(updated);
                        }}
                        className="input-field"
                        style={{ fontSize: '0.82rem', height: '36px' }}
                      />
                      <input
                        type="text"
                        placeholder="Frequency (TDS / 8h)"
                        value={med.frequency}
                        onChange={(e) => {
                          const updated = [...rxList];
                          updated[idx].frequency = e.target.value;
                          setRxList(updated);
                        }}
                        className="input-field"
                        style={{ fontSize: '0.82rem', height: '36px' }}
                      />
                      <input
                        type="text"
                        placeholder="Duration (5 days)"
                        value={med.duration}
                        onChange={(e) => {
                          const updated = [...rxList];
                          updated[idx].duration = e.target.value;
                          setRxList(updated);
                        }}
                        className="input-field"
                        style={{ fontSize: '0.82rem', height: '36px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setRxList(rxList.filter((_, i) => i !== idx))}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                        title="Remove medication"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}

                  <div style={{ marginTop: '1rem' }}>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 4 }}>
                      General Advice & Home Care Instructions
                    </label>
                    <input
                      type="text"
                      value={generalAdvice}
                      onChange={(e) => setGeneralAdvice(e.target.value)}
                      placeholder="e.g. Maintain soft diet for 48 hours; rinse with warm salt water."
                      className="input-field"
                      style={{ fontSize: '0.85rem' }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', borderRadius: '14px', marginTop: '1rem' }}
                >
                  <CheckCircle2 size={18} /> Save Clinical Notes & Issue Official E-Prescription
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {/* TAB 6: SCHEDULE & AVAILABLE TIME SLOTS */}
        {activeTab === 'slots' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 840, margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '24px', background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    Doctor Availability Schedule & Slots
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Configure the time slots patients can select for online appointments.
                  </p>
                </div>
              </div>

              {/* Standard Active Days */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '2rem' }}>
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                  <span
                    key={day}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '10px',
                      background: 'rgba(13, 148, 136, 0.1)',
                      color: 'var(--teal-primary)',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      border: '1px solid rgba(13, 148, 136, 0.25)'
                    }}
                  >
                    ✓ {day}
                  </span>
                ))}
              </div>

              {/* Active Slots Grid */}
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem' }}>
                Standard Consultation Slots (30 Minutes)
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px', marginBottom: '2rem' }}>
                {["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"].map(t => (
                  <div
                    key={t}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '12px',
                      background: '#f8fafc',
                      border: '1px solid var(--card-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontWeight: 700,
                      fontSize: '0.88rem'
                    }}
                  >
                    <span>{t}</span>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 7: PRACTICE ANALYTICS */}
        {activeTab === 'analytics' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
              <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px', background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1.25rem' }}>
                  Consultation Channel Distribution
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 4 }}>
                      <span>Online Appointments</span>
                      <strong>{analytics?.online_appointments || 24} ({Math.round(((analytics?.online_appointments || 24) / (analytics?.total_appointments || 42)) * 100)}%)</strong>
                    </div>
                    <div style={{ height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: '58%', background: 'var(--teal-primary)' }} />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 4 }}>
                      <span>Walk-in (Offline) Consultations</span>
                      <strong>{analytics?.offline_walkins || 18} ({Math.round(((analytics?.offline_walkins || 18) / (analytics?.total_appointments || 42)) * 100)}%)</strong>
                    </div>
                    <div style={{ height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: '42%', background: '#0284c7' }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px', background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1.25rem' }}>
                  Consultation Completion Rate
                </h3>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--teal-primary)' }}>
                  94.8%
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Out of {analytics?.total_appointments || 42} total bookings, 94.8% were confirmed and completed without cancellation.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 8: TELEHEALTH VIDEO CONSULTATION ROOM */}
        {activeTab === 'telehealth' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 1040, margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px', background: 'var(--card-bg)', border: '1px solid var(--card-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Video size={24} color="var(--teal-primary)" /> Secure Dental Telehealth Room
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    End-to-end encrypted video consultation for pre-appointment dental assessments and post-op follow-ups.
                  </p>
                </div>
                <span className="badge badge-teal" style={{ fontSize: '0.8rem' }}>HD Video • Active Call</span>
              </div>

              {/* Video Mock Viewport */}
              <div style={{ height: '420px', background: '#0f172a', borderRadius: '20px', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center', color: '#ffffff' }}>
                  <ToothMascot mood="happy" size={90} />
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: '1rem' }}>
                    Telehealth Consultation Connected
                  </h4>
                  <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                    Patient: Robert Chen • Room: dentiai-ortho-889
                  </p>
                </div>

                {/* Self View Floating Camera */}
                <div style={{ position: 'absolute', bottom: '16px', right: '16px', width: '140px', height: '95px', background: '#1e293b', borderRadius: '12px', border: '2px solid var(--teal-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.72rem' }}>
                  Doctor Camera
                </div>
              </div>

              {/* Video Control Bar */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', marginTop: '1.5rem' }}>
                <button className="btn btn-secondary" style={{ borderRadius: '12px' }}>
                  Microphone On
                </button>
                <button className="btn btn-secondary" style={{ borderRadius: '12px' }}>
                  Camera On
                </button>
                <button
                  onClick={() => { setActiveTab('notes'); }}
                  className="btn btn-primary"
                  style={{ borderRadius: '12px' }}
                >
                  <FileText size={16} /> Open Clinical Notes
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
};
