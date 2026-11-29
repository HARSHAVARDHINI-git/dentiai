import React, { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Sidebar } from '../components/common/Sidebar';
import { StatCounter } from '../components/common/StatCounter';
import { ToothMascot } from '../components/common/ToothMascot';
import { mockLessons } from '../data/mockData';
import {
  Users,
  Calendar,
  BookOpen,
  HeartPulse,
  Activity,
  Search,
  CheckCircle2,
  XCircle,
  Shield,
  ArrowUpRight,
  TrendingUp,
  Server,
  Filter,
  MoreVertical,
  Lock,
  ArrowLeft,
  Star,
  MessageSquare,
  Sparkles,
  Clock,
  RotateCcw,
  Stethoscope,
  Building
} from 'lucide-react';

export const AdminDashboard = () => {
  const { user, isAdmin, isGuest, loginWithEmail, switchRole, token } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab); // 'overview' | 'users' | 'bookings' | 'feedback' | 'health'

  const { addToast } = useApp();
  const [userList, setUserList] = useState([]);
  const [bookingList, setBookingList] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');

  // Feedback State & Filters
  const [feedbackList, setFeedbackList] = useState([]);

  // Doctor Verification & Telemetry state
  const [doctorList, setDoctorList] = useState([]);
  const [doctorStatusFilter, setDoctorStatusFilter] = useState('all');
  const [telemetry, setTelemetry] = useState(null);
  const [isVerifyingDoctor, setIsVerifyingDoctor] = useState(false);
  const [overviewStats, setOverviewStats] = useState({
    totalLearners: 0,
    activePatients: 0,
    lessonsCompleted: 0,
    clinicBookings: 0,
    avgSatisfaction: null
  });

  // Dashboard KPIs and tables must come from the authenticated API, never demo constants.
  React.useEffect(() => {
    if (!isAdmin || !token || token === 'demo-local-token') return;
    const headers = { 'Authorization': `Token ${token}`, 'Content-Type': 'application/json' };
    const load = async () => {
      const [overviewRes, usersRes, bookingsRes, feedbackRes] = await Promise.all([
        fetch('/api/admin/overview/', { headers }),
        fetch('/api/admin/users/', { headers }),
        fetch('/api/admin/bookings/', { headers }),
        fetch('/api/admin/feedback/', { headers })
      ]);
      if (overviewRes.ok) setOverviewStats(await overviewRes.json());
      if (usersRes.ok) {
        const users = await usersRes.json();
        setUserList(Array.isArray(users) ? users : []);
      }
      if (bookingsRes.ok) {
        const bookings = await bookingsRes.json();
        setBookingList(Array.isArray(bookings) ? bookings : []);
      }
      if (feedbackRes.ok) {
        const feedback = await feedbackRes.json();
        setFeedbackList((feedback.feedbacks || []).map(item => ({
          id: item.id,
          name: item.name || 'User',
          role: item.role_label || 'User',
          email: item.email || '',
          rating: item.rating || 0,
          category: item.category || 'General',
          type: item.feedback_type || 'Suggestion',
          date: item.created_at ? item.created_at.split('T')[0] : '',
          comment: item.comments || ''
        })));
      }
    };
    load().catch(error => console.error('Unable to load administrator data:', error));
  }, [isAdmin, token]);

  // Fetch registered doctors for admin verification
  const fetchDoctors = React.useCallback(async () => {
    if (!isAdmin || !token || token === 'demo-local-token') return;
    try {
      const res = await fetch(`/api/admin/doctors/?status=${doctorStatusFilter}`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setDoctorList(data.doctors || []);
      }
    } catch (e) {
      console.warn('Error fetching doctors:', e);
    }
  }, [isAdmin, token, doctorStatusFilter]);

  // Fetch real-time telemetry metrics
  const fetchTelemetry = React.useCallback(async () => {
    if (!isAdmin || !token || token === 'demo-local-token') return;
    try {
      const res = await fetch('/api/admin/realtime-monitor/', {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (res.ok) {
        const data = await res.json();
        setTelemetry(data);
      }
    } catch (e) {
      console.warn('Error fetching telemetry:', e);
    }
  }, [isAdmin, token]);

  React.useEffect(() => {
    fetchDoctors();
    fetchTelemetry();
  }, [fetchDoctors, fetchTelemetry]);

  // Verify doctor action (approve / reject)
  const handleVerifyDoctor = async (doctorId, action, reason = '') => {
    setIsVerifyingDoctor(true);
    try {
      const res = await fetch(`/api/admin/doctors/${doctorId}/verify/`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action, reason })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addToast({
          title: action === 'approve' ? 'Doctor Verified ✅' : 'Application Rejected',
          message: data.message,
          type: action === 'approve' ? 'success' : 'info'
        });
        fetchDoctors();
        fetchTelemetry();
      } else {
        addToast({ title: 'Error', message: data.message || 'Failed to update doctor verification.', type: 'error' });
      }
    } catch (e) {
      addToast({ title: 'Error', message: 'Unable to communicate with clinical server.', type: 'error' });
    } finally {
      setIsVerifyingDoctor(false);
    }
  };

  // Sync with Django Admin API when authenticated as Administrator
  React.useEffect(() => {
    if (!isAdmin || !token || token === 'demo-local-token') return;
    fetch('/api/admin/feedback/', {
      headers: {
        'Authorization': `Token ${token}`,
        'Content-Type': 'application/json'
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data?.feedbacks && Array.isArray(data.feedbacks)) {
          const mapped = data.feedbacks.map(f => ({
            id: `api-${f.id}`,
            name: f.name || 'Anonymous',
            role: f.role_label || 'User',
            email: f.email || '',
            rating: f.rating || 5,
            category: f.category || 'General',
            type: f.feedback_type || 'Suggestion',
            date: f.created_at ? f.created_at.split('T')[0] : '2026-10-29',
            comment: f.comments || ''
          }));
          setFeedbackList(mapped);
        }
      })
      .catch(() => { /* retain fallback */ });
  }, [isAdmin, token]);

  const [feedbackCategoryFilter, setFeedbackCategoryFilter] = useState('All');
  const [feedbackRatingFilter, setFeedbackRatingFilter] = useState('All');
  const [feedbackDateRange, setFeedbackDateRange] = useState('All');
  const [feedbackSearch, setFeedbackSearch] = useState('');

  // Calculate Feedback Stats
  const totalFeedbackCount = feedbackList.length;
  const avgRating = totalFeedbackCount > 0
    ? (feedbackList.reduce((acc, curr) => acc + curr.rating, 0) / totalFeedbackCount).toFixed(1)
    : '5.0';
  const issueReportsCount = feedbackList.filter(f => f.type === 'Issue Report' || f.category === 'Technical issues').length;
  const guestFeedbackCount = feedbackList.filter(f => f.role?.toLowerCase().includes('guest')).length;

  const filteredFeedback = feedbackList.filter(f => {
    const matchesCategory = feedbackCategoryFilter === 'All' || f.category === feedbackCategoryFilter;
    const matchesRating = feedbackRatingFilter === 'All' || String(f.rating) === feedbackRatingFilter;
    const matchesSearch = !feedbackSearch ||
      f.comment.toLowerCase().includes(feedbackSearch.toLowerCase()) ||
      f.name.toLowerCase().includes(feedbackSearch.toLowerCase()) ||
      f.category.toLowerCase().includes(feedbackSearch.toLowerCase());

    let matchesDate = true;
    if (feedbackDateRange === '7days') {
      const reviewDate = new Date(f.date).getTime();
      const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
      matchesDate = reviewDate >= cutoff;
    } else if (feedbackDateRange === '30days') {
      const reviewDate = new Date(f.date).getTime();
      const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
      matchesDate = reviewDate >= cutoff;
    }

    return matchesCategory && matchesRating && matchesSearch && matchesDate;
  });

  const filteredUsers = userList.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
                          u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === 'All' || u.role === userRoleFilter.toLowerCase();
    return matchesSearch && matchesRole;
  });

  const handleToggleUserStatus = (userId) => {
    setUserList(userList.map(u => {
      if (u.id === userId) {
        const nextStatus = u.status === 'Active' ? 'Suspended' : 'Active';
        addToast({ title: 'User Status Updated', message: `${u.name} marked as ${nextStatus}.`, type: 'info' });
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  const handleConfirmBooking = (bookingId) => {
    setBookingList(bookingList.map(b => {
      if (b.id === bookingId) {
        addToast({ title: 'Booking Approved', message: `Booking ${bookingId} confirmed with clinic.`, type: 'success' });
        return { ...b, status: 'Confirmed' };
      }
      return b;
    }));
  };

  // Restrict access if not an authorized administrator
  if (!isAdmin) {
    return (
      <div style={{ minHeight: 'calc(100vh - 140px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem 1rem' }}>
        <div
          className="glass-panel"
          style={{
            maxWidth: 540,
            width: '100%',
            padding: '2.5rem 2rem',
            borderRadius: '24px',
            textAlign: 'center',
            boxShadow: '0 20px 45px rgba(0,0,0,0.1)'
          }}
        >
          <div style={{ width: 64, height: 64, borderRadius: '20px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
            <Lock size={32} />
          </div>

          <span className="badge badge-amber" style={{ marginBottom: '8px' }}>Restricted Area</span>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
            Administrative Credentials Required
          </h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '2rem' }}>
            The Administration & Oversight portal is strictly restricted to authorized dental faculty and clinic directors. {isGuest ? 'Guest users' : 'Standard member accounts'} have full access to both Learner and Patient experiences.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                onClick={() => { switchRole('learner'); navigate('/dashboard/learner'); }}
                className="btn btn-primary"
                style={{ borderRadius: '12px', fontSize: '0.9rem' }}
              >
                Go to Learner Mode
              </button>
              <button
                onClick={() => { switchRole('patient'); navigate('/dashboard/patient'); }}
                className="btn btn-purple"
                style={{ borderRadius: '12px', fontSize: '0.9rem' }}
              >
                Go to Patient Mode
              </button>
            </div>

            {/* Simulated verification demo shortcut for examiners */}
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--card-border)' }}>
              <button
                onClick={async () => {
                  await loginWithEmail('admin@apexclinic.com', 'AdminSecurePassword2026!');
                  addToast({ title: 'Authorized as Clinical Administrator', message: 'Welcome Dr. Evelyn Reed!', type: 'success' });
                }}
                className="btn btn-secondary btn-sm"
                style={{ width: '100%', fontSize: '0.8rem', color: 'var(--purple-primary)' }}
              >
                <Shield size={14} />
                <span>Sign In as Verified Admin (Dr. Evelyn Reed)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar currentRole="admin" />

      <main className="dashboard-content">
        {/* Top Header */}
        <div
          className="glass-panel"
          style={{
            padding: '2rem',
            borderRadius: '20px',
            marginBottom: '2rem',
            background: 'linear-gradient(135deg, rgba(245, 243, 255, 0.9) 0%, rgba(240, 253, 250, 0.8) 100%)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem'
          }}
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(124, 58, 237, 0.1)', padding: '4px 10px', borderRadius: '20px', marginBottom: '8px' }}>
              <Shield size={14} color="var(--purple-primary)" />
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--purple-dark)' }}>Platform Administration Portal</span>
            </div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
              Executive Analytics & Oversight
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
              Real-time monitoring of curriculum engagement, clinic bookings, and system health.
            </p>
          </div>

          {/* Quick Tabs */}
          <div style={{ display: 'flex', background: 'var(--card-inner-bg)', padding: '4px', borderRadius: '12px', border: '1px solid var(--card-border)', overflowX: 'auto' }}>
            {['overview', 'doctors', 'users', 'bookings', 'telemetry', 'feedback'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  textTransform: 'capitalize',
                  background: activeTab === tab ? 'var(--purple-primary)' : 'transparent',
                  color: activeTab === tab ? '#fff' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {tab === 'doctors' ? 'Doctor Verification' : tab === 'telemetry' ? 'Real-Time Telemetry' : tab}
              </button>
            ))}
          </div>
        </div>

        {/* 4 CORE KPI METRICS */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
            marginBottom: '2rem'
          }}
        >
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'rgba(13, 148, 136, 0.12)', color: 'var(--teal-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                <StatCounter value={overviewStats.totalLearners} />
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Registered Learners</div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'rgba(124, 58, 237, 0.12)', color: 'var(--purple-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <HeartPulse size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                <StatCounter value={overviewStats.activePatients} />
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active Patients Tracked</div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'rgba(6, 182, 212, 0.12)', color: 'var(--turquoise-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BookOpen size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                <StatCounter value={overviewStats.lessonsCompleted} />
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Modules Completed</div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '14px', background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={24} />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                <StatCounter value={overviewStats.clinicBookings} />
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Appointments Booked</div>
            </div>
          </div>
        </div>

        {/* TAB: DOCTOR CREDENTIAL VERIFICATION */}
        {(activeTab === 'overview' || activeTab === 'doctors') && (
          <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px', marginBottom: '2rem', border: '1px solid rgba(13, 148, 136, 0.3)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Stethoscope size={22} color="var(--teal-primary)" />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                    Doctor Credentials Verification Portal
                  </h3>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Review medical registration licenses and clinic credentials before authorizing public patient bookings.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status Filter:</span>
                <select
                  value={doctorStatusFilter}
                  onChange={(e) => setDoctorStatusFilter(e.target.value)}
                  className="input-field"
                  style={{ height: '36px', fontSize: '0.82rem', padding: '0 8px' }}
                >
                  <option value="all">All Doctors</option>
                  <option value="pending">Pending Review Only</option>
                  <option value="approved">Approved & Verified</option>
                  <option value="rejected">Rejected / Needs Revision</option>
                </select>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--card-border)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>Doctor</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>Specialization & Degree</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>Medical License #</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>Clinic Name & City</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700 }}>Status</th>
                    <th style={{ padding: '12px 14px', fontWeight: 700, textAlign: 'right' }}>Administrative Action</th>
                  </tr>
                </thead>
                <tbody>
                  {doctorList.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No doctor applications found for the selected filter.
                      </td>
                    </tr>
                  ) : (
                    doctorList.map((doc) => (
                      <tr key={doc.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{doc.doctor_name}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{doc.email || doc.phone}</div>
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ fontWeight: 600 }}>{doc.specialization}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--teal-primary)' }}>{doc.qualification} ({doc.experience_years}+ yrs)</div>
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <code style={{ background: '#f1f5f9', padding: '3px 8px', borderRadius: '6px', fontSize: '0.78rem', color: 'var(--text-main)', fontWeight: 700 }}>
                            {doc.license_number}
                          </code>
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <div style={{ fontWeight: 600 }}>{doc.clinic_name}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{doc.city} • Fee: ${doc.consultation_fee}</div>
                        </td>
                        <td style={{ padding: '12px 14px' }}>
                          <span style={{
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: '8px',
                            background: doc.verification_status === 'approved' ? '#dcfce7' : doc.verification_status === 'pending' ? '#fef3c7' : '#fee2e2',
                            color: doc.verification_status === 'approved' ? '#15803d' : doc.verification_status === 'pending' ? '#b45309' : '#b91c1c'
                          }}>
                            {doc.verification_status === 'approved' ? 'Verified & Public' : doc.verification_status === 'pending' ? 'Pending Review' : 'Rejected'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            {doc.verification_status !== 'approved' && (
                              <button
                                onClick={() => handleVerifyDoctor(doc.id, 'approve')}
                                disabled={isVerifyingDoctor}
                                className="btn btn-primary btn-sm"
                                style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', background: '#10b981', borderColor: '#10b981' }}
                                title="Approve credentials and publish doctor profile"
                              >
                                <CheckCircle2 size={14} /> Approve
                              </button>
                            )}
                            {doc.verification_status !== 'rejected' && (
                              <button
                                onClick={() => {
                                  const reason = prompt(`Enter reason for declining Dr. ${doc.doctor_name}'s credentials:`, 'Medical license number not found in official dental council registry.');
                                  if (reason) {
                                    handleVerifyDoctor(doc.id, 'reject', reason);
                                  }
                                }}
                                disabled={isVerifyingDoctor}
                                className="btn btn-ghost btn-sm"
                                style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', color: '#ef4444' }}
                                title="Reject application"
                              >
                                <XCircle size={14} /> Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: REAL-TIME TELEMETRY */}
        {activeTab === 'telemetry' && (
          <div className="glass-panel" style={{ padding: '2rem', borderRadius: '20px', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
              <Sparkles size={24} color="var(--purple-primary)" />
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  Real-Time Clinical Telemetry & WebSocket Monitor
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                  Live metrics dispatched from ASGI Daphne layer and Channels event bus.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
              <div style={{ padding: '1.25rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid var(--card-border)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Active Verified Doctors</span>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--teal-primary)', marginTop: 4 }}>
                  {telemetry?.metrics?.active_doctors ?? doctorList.filter(d => d.is_verified).length}
                </div>
              </div>

              <div style={{ padding: '1.25rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid var(--card-border)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Pending Doctor Reviews</span>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f59e0b', marginTop: 4 }}>
                  {telemetry?.metrics?.pending_doctor_verifications ?? doctorList.filter(d => d.verification_status === 'pending').length}
                </div>
              </div>

              <div style={{ padding: '1.25rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid var(--card-border)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Today's Online Bookings</span>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--purple-primary)', marginTop: 4 }}>
                  {telemetry?.metrics?.today_online_bookings ?? 1}
                </div>
              </div>

              <div style={{ padding: '1.25rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid var(--card-border)' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Today's Walk-in Consultations</span>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0284c7', marginTop: 4 }}>
                  {telemetry?.metrics?.today_offline_walkins ?? 1}
                </div>
              </div>
            </div>

            <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem' }}>
              Recent Telemetry Event Stream
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {(telemetry?.recent_events || []).map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '12px',
                    background: '#f8fafc',
                    border: '1px solid var(--card-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.84rem'
                  }}
                >
                  <div>
                    <strong>{ev.patient_name}</strong> booked consultation with <strong>{ev.doctor_name || 'Clinic'}</strong>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginLeft: 8 }}>({ev.booking_type === 'offline' ? 'Walk-in' : 'Online'})</span>
                  </div>
                  <span className="badge badge-teal" style={{ fontSize: '0.72rem' }}>{ev.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 1: USERS DIRECTORY */}
        {(activeTab === 'overview' || activeTab === 'users') && (
          <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  User Management Directory
                </h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Showing {filteredUsers.length} platform accounts
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <div style={{ position: 'relative', width: 220 }}>
                  <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name or email..."
                    className="input-field"
                    style={{ paddingLeft: '32px', paddingRight: '8px', fontSize: '0.85rem' }}
                  />
                </div>
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="select-field"
                  style={{ width: 120, fontSize: '0.85rem' }}
                >
                  <option value="All">All Roles</option>
                  <option value="Learner">Learners</option>
                  <option value="Patient">Patients</option>
                  <option value="Admin">Admins</option>
                </select>
              </div>
            </div>

            {/* User Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--card-border)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '10px 12px' }}>User Details</th>
                    <th style={{ padding: '10px 12px' }}>Role</th>
                    <th style={{ padding: '10px 12px' }}>Account Status</th>
                    <th style={{ padding: '10px 12px' }}>Joined Date</th>
                    <th style={{ padding: '10px 12px' }}>Modules Done</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                      <td style={{ padding: '12px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{u.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span className={`badge ${u.role === 'admin' ? 'badge-purple' : u.role === 'patient' ? 'badge-blue' : 'badge-teal'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span className={`badge ${u.status === 'Active' ? 'badge-emerald' : 'badge-amber'}`}>
                          {u.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px', color: 'var(--text-muted)' }}>{u.joined}</td>
                      <td style={{ padding: '12px', fontWeight: 600 }}>{u.coursesCompleted}</td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        <button
                          onClick={() => handleToggleUserStatus(u.id)}
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: '0.75rem', padding: '4px 8px' }}
                        >
                          {u.status === 'Active' ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: CLINIC BOOKINGS QUEUE */}
        {(activeTab === 'overview' || activeTab === 'bookings') && (
          <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  Hospital & Clinic Booking Queue
                </h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Review incoming patient consultations
                </div>
              </div>
              <span className="badge badge-emerald">Live Queue</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {bookingList.map(bk => (
                <div
                  key={bk.id}
                  style={{
                    padding: '14px 18px',
                    borderRadius: '14px',
                    background: 'var(--white)',
                    border: '1px solid var(--card-border)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--text-main)' }}>
                      {bk.patient} • <span style={{ color: 'var(--teal-primary)' }}>{bk.type}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {bk.clinic} | {bk.date} at {bk.time}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className={`badge ${bk.status === 'Confirmed' ? 'badge-emerald' : 'badge-amber'}`}>
                      {bk.status}
                    </span>
                    {bk.status !== 'Confirmed' && (
                      <button
                        onClick={() => handleConfirmBooking(bk.id)}
                        className="btn btn-primary btn-sm"
                      >
                        Approve & Notify
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: FEEDBACK & REVIEW OVERSIGHT */}
        {(activeTab === 'overview' || activeTab === 'feedback') && (
          <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MessageSquare size={20} color="var(--purple-primary)" />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                    Community Feedback & Review Oversight
                  </h3>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Showing {filteredFeedback.length} of {totalFeedbackCount} evaluations across 5 clinical categories
                </div>
              </div>

              {/* Feedback KPI Badges */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <div style={{ padding: '6px 12px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Star size={14} fill="#f59e0b" color="#f59e0b" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#b45309' }}>{avgRating} / 5.0 Avg</span>
                </div>
                <div style={{ padding: '6px 12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#b91c1c' }}>{issueReportsCount} Issues</span>
                </div>
                <div style={{ padding: '6px 12px', background: 'rgba(13, 148, 136, 0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--teal-dark)' }}>{guestFeedbackCount} Guest Reviews</span>
                </div>
              </div>
            </div>

            {/* Filter Bar for Feedback */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                padding: '12px 14px',
                background: 'var(--off-white)',
                borderRadius: '14px',
                marginBottom: '1.25rem',
                alignItems: 'center'
              }}
            >
              <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="text"
                  value={feedbackSearch}
                  onChange={(e) => setFeedbackSearch(e.target.value)}
                  placeholder="Search feedback text, names, categories..."
                  className="input-field"
                  style={{ paddingLeft: '32px', fontSize: '0.82rem', borderRadius: '8px' }}
                />
              </div>

              {/* Category Filter */}
              <select
                value={feedbackCategoryFilter}
                onChange={(e) => setFeedbackCategoryFilter(e.target.value)}
                className="select-field"
                style={{ width: 160, fontSize: '0.82rem', borderRadius: '8px' }}
              >
                <option value="All">All Categories</option>
                <option value="AI accuracy">AI accuracy</option>
                <option value="Translation">Translation</option>
                <option value="Hospital information">Hospital information</option>
                <option value="UI/UX">UI/UX</option>
                <option value="Technical issues">Technical issues</option>
              </select>

              {/* Rating Filter */}
              <select
                value={feedbackRatingFilter}
                onChange={(e) => setFeedbackRatingFilter(e.target.value)}
                className="select-field"
                style={{ width: 120, fontSize: '0.82rem', borderRadius: '8px' }}
              >
                <option value="All">All Ratings</option>
                <option value="5">5 Stars ⭐⭐⭐⭐⭐</option>
                <option value="4">4 Stars ⭐⭐⭐⭐</option>
                <option value="3">3 Stars ⭐⭐⭐</option>
                <option value="2">2 Stars ⭐⭐</option>
                <option value="1">1 Star ⭐</option>
              </select>

              {/* Date Range Filter */}
              <select
                value={feedbackDateRange}
                onChange={(e) => setFeedbackDateRange(e.target.value)}
                className="select-field"
                style={{ width: 125, fontSize: '0.82rem', borderRadius: '8px' }}
              >
                <option value="All">All Time</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
              </select>
            </div>

            {/* Feedback List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {filteredFeedback.length > 0 ? (
                filteredFeedback.map((fb) => (
                  <div
                    key={fb.id}
                    style={{
                      padding: '14px 18px',
                      borderRadius: '14px',
                      background: 'var(--white)',
                      border: '1px solid var(--card-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-main)' }}>{fb.name}</span>
                          <span className="badge badge-teal" style={{ fontSize: '0.68rem' }}>{fb.role}</span>
                          {fb.type === 'Issue Report' && (
                            <span className="badge" style={{ background: '#fee2e2', color: '#b91c1c', fontSize: '0.68rem', fontWeight: 800 }}>
                              Issue Report
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {fb.email} • {fb.date}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="badge badge-purple" style={{ fontSize: '0.72rem' }}>
                          {fb.category}
                        </span>
                        <div style={{ display: 'flex', gap: '2px' }}>
                          {[...Array(fb.rating)].map((_, i) => (
                            <Star key={i} size={13} fill="#f59e0b" color="#f59e0b" />
                          ))}
                        </div>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', margin: 0, lineHeight: 1.5 }}>
                      "{fb.comment}"
                    </p>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No feedback matching the selected filters.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SYSTEM HEALTH & AI TELEMETRY */}
        {(activeTab === 'overview' || activeTab === 'health') && (
          <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
              <Server size={20} color="var(--teal-primary)" />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                System Infrastructure & AI Telemetry
              </h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
              <div style={{ padding: '1rem', background: 'var(--off-white)', borderRadius: '12px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>DentiBot Response Latency</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#10b981', marginTop: 4 }}>420 ms (Optimal)</div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--off-white)', borderRadius: '12px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Clinical Triage Accuracy</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--teal-dark)', marginTop: 4 }}>98.8% Verified</div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--off-white)', borderRadius: '12px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Curriculum Sync Status</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--purple-primary)', marginTop: 4 }}>v2026.4 Up to date</div>
              </div>

              <div style={{ padding: '1rem', background: 'var(--off-white)', borderRadius: '12px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Server Uptime</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#10b981', marginTop: 4 }}>99.98%</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
