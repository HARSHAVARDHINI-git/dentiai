import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { ToothMascot } from '../components/common/ToothMascot';
import { Modal } from '../components/common/Modal';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Info,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2
} from 'lucide-react';

export const AuthPage = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  // Entry Option selection: 'email' (Option A) vs 'guest' (Option B)
  const [entryOption, setEntryOption] = useState('email'); // 'email' | 'guest'
  const [emailSubMode, setEmailSubMode] = useState(initialMode); // 'login' | 'register'

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    isDoctorRegister: false,
    qualification: 'BDS, MDS',
    specialization: 'General Dentistry',
    license_number: '',
    experience_years: 5,
    phone: '',
    clinic_name: '',
    clinic_address: '',
    city: 'Metro City',
    consultation_fee: 50
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Forgot Password Modal
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [isForgotLoading, setIsForgotLoading] = useState(false);

  const { loginWithEmail, registerWithEmail, registerDoctor, loginAsGuest } = useAuth();
  const { addToast } = useApp();
  const navigate = useNavigate();

  // Password strength calculation
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: 'None', color: '#cbd5e1' };
    let score = 0;
    if (pass.length >= 6) score += 25;
    if (/[A-Z]/.test(pass)) score += 25;
    if (/[0-9]/.test(pass)) score += 25;
    if (/[^A-Za-z0-9]/.test(pass)) score += 25;

    if (score <= 25) return { score, label: 'Weak', color: '#ef4444' };
    if (score <= 50) return { score, label: 'Fair', color: '#f59e0b' };
    if (score <= 75) return { score, label: 'Good', color: '#06b6d4' };
    return { score, label: 'Strong', color: '#10b981' };
  };

  const strength = getPasswordStrength(formData.password);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear field-specific error as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (emailSubMode === 'register' && !formData.name.trim()) {
      newErrors.name = 'Please provide your full name.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email address (e.g. name@domain.com).';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    if (emailSubMode === 'register') {
      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Confirm your password.';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match.';
      }

      if (formData.isDoctorRegister) {
        if (!formData.license_number.trim()) {
          newErrors.license_number = 'Medical Registration / License number is required for doctor verification.';
        }
        if (!formData.phone.trim()) {
          newErrors.phone = 'Professional contact number is required.';
        }
        if (!formData.clinic_name.trim()) {
          newErrors.clinic_name = 'Clinic or hospital practice name is required.';
        }
        if (!formData.clinic_address.trim()) {
          newErrors.clinic_address = 'Practice street address is required.';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // OPTION A SUBMISSION
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      addToast({ title: 'Validation Needed', message: 'Please review the highlighted fields below.', type: 'warning' });
      return;
    }

    setIsLoading(true);
    try {
      if (emailSubMode === 'login') {
        const loggedUser = await loginWithEmail(formData.email, formData.password);
        addToast({ title: 'Welcome Back! 👋', message: 'Signed in securely.', type: 'success' });
        if (loggedUser?.role === 'doctor') {
          navigate('/dashboard/doctor');
          return;
        }
      } else {
        if (formData.isDoctorRegister) {
          await registerDoctor({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            qualification: formData.qualification,
            specialization: formData.specialization,
            license_number: formData.license_number,
            experience_years: parseInt(formData.experience_years, 10) || 5,
            phone: formData.phone,
            clinic_name: formData.clinic_name,
            clinic_address: formData.clinic_address,
            city: formData.city || 'Metro City',
            consultation_fee: parseInt(formData.consultation_fee, 10) || 50
          });
          addToast({
            title: 'Doctor Account Created! 👨‍⚕️',
            message: 'Application registered. Your profile is undergoing verification by administration.',
            type: 'success'
          });
          navigate('/dashboard/doctor');
          return;
        } else {
          await registerWithEmail({
            name: formData.name,
            email: formData.email,
            password: formData.password
          });
          addToast({ title: 'Account Created! 🎉', message: 'Welcome to DentiAI! Please select your role.', type: 'success' });
        }
      }
      navigate('/role-select');
    } catch (err) {
      addToast({ title: 'Authentication Error', message: err.message || 'Failed to process request. Please try again.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  // OPTION B: GUEST LOGIN SUBMISSION
  const handleGuestSubmit = () => {
    loginAsGuest();
    addToast({
      title: 'Entered as Guest 👤',
      message: 'Welcome! You can explore all features. Select your role to get started.',
      type: 'info'
    });
    // Immediately leads to Role Selection
    navigate('/role-select');
  };

  // Forgot Password
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!forgotEmail.trim() || !emailRegex.test(forgotEmail.trim())) {
      addToast({ title: 'Invalid Email', message: 'Please enter a valid email address to receive password instructions.', type: 'error' });
      return;
    }

    setIsForgotLoading(true);
    setTimeout(() => {
      setIsForgotLoading(false);
      setForgotSuccess(true);
      addToast({ title: 'Reset Link Sent 📬', message: `Password reset instructions sent to ${forgotEmail}.`, type: 'success' });
    }, 800);
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 72px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1rem' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: 620,
          padding: '2.5rem 2rem',
          borderRadius: 24,
          boxShadow: '0 20px 45px -10px rgba(13, 148, 136, 0.15), 0 0 35px rgba(124, 58, 237, 0.08)'
        }}
      >
        {/* Header with Mascot */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <ToothMascot mood={entryOption === 'guest' ? 'happy' : emailSubMode === 'register' ? 'celebrating' : 'thinking'} size={105} />
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginTop: '0.75rem', color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Welcome to <span className="gradient-text">DentiAI</span>
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', maxWidth: 440, margin: '4px auto 0' }}>
            Choose an entry option below to access the smart oral health platform.
          </p>
        </div>

        {/* MAIN TWO ENTRY OPTIONS SELECTOR */}
        <div
          role="tablist"
          aria-label="Authentication Options"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px',
            background: 'rgba(13, 148, 136, 0.08)',
            padding: '6px',
            borderRadius: '16px',
            marginBottom: '2rem',
            border: '1px solid rgba(13, 148, 136, 0.15)'
          }}
        >
          {/* Option A Tab */}
          <button
            type="button"
            role="tab"
            aria-selected={entryOption === 'email'}
            onClick={() => setEntryOption('email')}
            style={{
              padding: '12px 14px',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.92rem',
              color: entryOption === 'email' ? 'var(--teal-primary)' : 'var(--text-muted)',
              background: entryOption === 'email' ? 'var(--card-bg)' : 'transparent',
              boxShadow: entryOption === 'email' ? '0 4px 12px rgba(13, 148, 136, 0.15)' : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s',
              cursor: 'pointer'
            }}
          >
            <Mail size={18} color={entryOption === 'email' ? 'var(--teal-primary)' : '#94a3b8'} />
            <span>Option A: With Email</span>
          </button>

          {/* Option B Tab */}
          <button
            type="button"
            role="tab"
            aria-selected={entryOption === 'guest'}
            onClick={() => setEntryOption('guest')}
            style={{
              padding: '12px 14px',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.92rem',
              color: entryOption === 'guest' ? 'var(--purple-primary)' : 'var(--text-muted)',
              background: entryOption === 'guest' ? 'var(--card-bg)' : 'transparent',
              boxShadow: entryOption === 'guest' ? '0 4px 12px rgba(124, 58, 237, 0.15)' : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'all 0.2s',
              cursor: 'pointer'
            }}
          >
            <UserCheck size={18} color={entryOption === 'guest' ? 'var(--purple-primary)' : '#94a3b8'} />
            <span>Option B: As Guest</span>
          </button>
        </div>

        {/* OPTION A: CONTINUE WITH EMAIL */}
        {entryOption === 'email' && (
          <motion.div
            key="email-view"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.25 }}
          >
            {/* Email Sub-Tabs: Sign In vs Register */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <div style={{ display: 'inline-flex', background: 'var(--off-white)', padding: '4px', borderRadius: '10px', border: '1px solid var(--card-border)' }}>
                <button
                  type="button"
                  onClick={() => { setEmailSubMode('login'); setErrors({}); }}
                  style={{
                    padding: '6px 18px',
                    borderRadius: '8px',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    color: emailSubMode === 'login' ? 'var(--teal-primary)' : 'var(--text-muted)',
                    background: emailSubMode === 'login' ? 'var(--card-bg)' : 'transparent',
                    boxShadow: emailSubMode === 'login' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                    cursor: 'pointer'
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setEmailSubMode('register'); setErrors({}); }}
                  style={{
                    padding: '6px 18px',
                    borderRadius: '8px',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    color: emailSubMode === 'register' ? 'var(--teal-primary)' : 'var(--text-muted)',
                    background: emailSubMode === 'register' ? 'var(--card-bg)' : 'transparent',
                    boxShadow: emailSubMode === 'register' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                    cursor: 'pointer'
                  }}
                >
                  Create Account
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleEmailSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {/* Full Name (Registration only) */}
              {emailSubMode === 'register' && (
                <div>
                  <label htmlFor="auth-name" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
                    Full Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                      id="auth-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g. Dr. Harsha Vardhini"
                      className="input-field"
                      style={{ paddingLeft: '38px', borderColor: errors.name ? '#ef4444' : undefined }}
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                    />
                  </div>
                  {errors.name && (
                    <span id="name-error" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#ef4444', marginTop: 4 }}>
                      <AlertCircle size={14} /> {errors.name}
                    </span>
                  )}
                </div>
              )}

              {/* Email Input */}
              <div>
                <label htmlFor="auth-email" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
                  Email Address <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    id="auth-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="name@example.com"
                    className="input-field"
                    style={{ paddingLeft: '38px', borderColor: errors.email ? '#ef4444' : undefined }}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                  />
                </div>
                {errors.email && (
                  <span id="email-error" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#ef4444', marginTop: 4 }}>
                    <AlertCircle size={14} /> {errors.email}
                  </span>
                )}
              </div>

              {/* Password Input */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <label htmlFor="auth-password" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    Password <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  {emailSubMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => { setForgotSuccess(false); setForgotModalOpen(true); }}
                      style={{ fontSize: '0.8rem', color: 'var(--teal-primary)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="••••••••"
                    className="input-field"
                    style={{ paddingLeft: '38px', paddingRight: '40px', borderColor: errors.password ? '#ef4444' : undefined }}
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? 'password-error' : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', padding: 4 }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <span id="password-error" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#ef4444', marginTop: 4 }}>
                    <AlertCircle size={14} /> {errors.password}
                  </span>
                )}

                {/* Password Strength Meter (Registration) */}
                {emailSubMode === 'register' && formData.password && (
                  <div style={{ marginTop: '8px' }}>
                    <div style={{ height: 4, background: '#e2e8f0', borderRadius: 2, overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${strength.score}%`,
                          background: strength.color,
                          transition: 'width 0.3s ease'
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      <span>Password strength: <strong style={{ color: strength.color }}>{strength.label}</strong></span>
                      <span>Min 6 chars</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password (Registration only) */}
              {emailSubMode === 'register' && (
                <div>
                  <label htmlFor="auth-confirm-password" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-main)' }}>
                    Confirm Password <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input
                      id="auth-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                      className="input-field"
                      style={{ paddingLeft: '38px', paddingRight: '40px', borderColor: errors.confirmPassword ? '#ef4444' : undefined }}
                      aria-invalid={!!errors.confirmPassword}
                      aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', padding: 4 }}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <span id="confirm-password-error" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#ef4444', marginTop: 4 }}>
                      <AlertCircle size={14} /> {errors.confirmPassword}
                    </span>
                  )}
                </div>
              )}

              {/* DOCTOR REGISTRATION TOGGLE & FIELDS */}
              {emailSubMode === 'register' && (
                <div style={{ padding: '12px 16px', background: 'rgba(6, 182, 212, 0.08)', borderRadius: '14px', border: '1px solid rgba(6, 182, 212, 0.25)' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData.isDoctorRegister}
                      onChange={(e) => setFormData(prev => ({ ...prev, isDoctorRegister: e.target.checked }))}
                      style={{ width: 18, height: 18, accentColor: 'var(--teal-primary)' }}
                    />
                    <div>
                      <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)', display: 'block' }}>
                        Register as Dental Doctor / Clinical Practitioner 👨‍⚕️
                      </span>
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        Create an official doctor practice profile to accept appointments, issue e-prescriptions, and manage dental records.
                      </span>
                    </div>
                  </label>

                  {formData.isDoctorRegister && (
                    <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 4 }}>
                          Medical Registration / License Number *
                        </label>
                        <input
                          type="text"
                          name="license_number"
                          value={formData.license_number}
                          onChange={handleInputChange}
                          placeholder="e.g. DENT-REG-84729"
                          className="input-field"
                          style={{ fontSize: '0.85rem', borderColor: errors.license_number ? '#ef4444' : undefined }}
                        />
                        {errors.license_number && <span style={{ color: '#ef4444', fontSize: '0.74rem' }}>{errors.license_number}</span>}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 4 }}>
                            Qualification
                          </label>
                          <input
                            type="text"
                            name="qualification"
                            value={formData.qualification}
                            onChange={handleInputChange}
                            placeholder="e.g. BDS, MDS"
                            className="input-field"
                            style={{ fontSize: '0.85rem' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 4 }}>
                            Specialization
                          </label>
                          <select
                            name="specialization"
                            value={formData.specialization}
                            onChange={handleInputChange}
                            className="input-field"
                            style={{ fontSize: '0.85rem' }}
                          >
                            <option value="General Dentistry">General Dentistry</option>
                            <option value="Orthodontics">Orthodontics & Braces</option>
                            <option value="Endodontics">Endodontics (Root Canal)</option>
                            <option value="Periodontics">Periodontics (Gum Disease)</option>
                            <option value="Pediatric Dentistry">Pediatric Dentistry</option>
                            <option value="Oral & Maxillofacial Surgery">Oral Surgery</option>
                            <option value="Cosmetic Dentistry">Cosmetic Dentistry</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 4 }}>
                            Clinic / Hospital Name *
                          </label>
                          <input
                            type="text"
                            name="clinic_name"
                            value={formData.clinic_name}
                            onChange={handleInputChange}
                            placeholder="e.g. Apex Smile Care"
                            className="input-field"
                            style={{ fontSize: '0.85rem', borderColor: errors.clinic_name ? '#ef4444' : undefined }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 4 }}>
                            Consultation Fee ($)
                          </label>
                          <input
                            type="number"
                            name="consultation_fee"
                            value={formData.consultation_fee}
                            onChange={handleInputChange}
                            placeholder="50"
                            className="input-field"
                            style={{ fontSize: '0.85rem' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-main)', display: 'block', marginBottom: 4 }}>
                          Clinic Address & Phone Number *
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '10px' }}>
                          <input
                            type="text"
                            name="clinic_address"
                            value={formData.clinic_address}
                            onChange={handleInputChange}
                            placeholder="e.g. 104 Health St, Metro City"
                            className="input-field"
                            style={{ fontSize: '0.85rem', borderColor: errors.clinic_address ? '#ef4444' : undefined }}
                          />
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="e.g. +1 555-019-2831"
                            className="input-field"
                            style={{ fontSize: '0.85rem', borderColor: errors.phone ? '#ef4444' : undefined }}
                          />
                        </div>
                        {errors.phone && <span style={{ color: '#ef4444', fontSize: '0.74rem' }}>{errors.phone}</span>}
                      </div>

                      <div style={{ padding: '8px 12px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '8px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                        <span style={{ fontSize: '0.74rem', color: '#b45309', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Info size={14} /> Doctor accounts undergo administrative credential verification before being publicly listed.
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem', borderRadius: '14px' }}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>{emailSubMode === 'login' ? 'Sign In & Select Role' : 'Create Account & Continue'}</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

          </motion.div>
        )}

        {/* OPTION B: CONTINUE AS GUEST */}
        {entryOption === 'guest' && (
          <motion.div
            key="guest-view"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.25 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
          >
            {/* Informational Guest Card */}
            <div
              style={{
                padding: '1.5rem',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(245, 243, 255, 0.9) 0%, rgba(240, 253, 250, 0.8) 100%)',
                border: '1px solid rgba(124, 58, 237, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'var(--purple-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <UserCheck size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                    Guest Exploration Mode
                  </h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--purple-dark)', fontWeight: 600 }}>
                    Instant access • No email or password needed
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.6 }}>
                You can immediately access all core features:
                <ul style={{ margin: '8px 0 0 20px', display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  <li>Both <strong>Learner</strong> and <strong>Patient</strong> experiences</li>
                  <li>Interactive 3D dental anatomy explorer & clinical lessons</li>
                  <li>2-Minute guided brushing quadrant coach & timers</li>
                  <li>Dental hospital & emergency clinic finder</li>
                  <li>Submit reviews and public feedback</li>
                </ul>
              </div>

              {/* Guest persistence notice */}
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: '10px',
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}
              >
                <Info size={16} color="#d97706" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: '0.78rem', color: '#92400e', lineHeight: 1.45 }}>
                  <strong>Notice on Persistence:</strong> In Guest Mode, detailed chat consultations and custom saved streaks may not persist after your browser session ends. You can upgrade to a full account anytime from the top navigation bar.
                </div>
              </div>
            </div>

            {/* Launch Guest Button */}
            <button
              type="button"
              onClick={handleGuestSubmit}
              className="btn btn-purple"
              style={{ width: '100%', padding: '0.9rem', borderRadius: '14px', fontSize: '1rem' }}
            >
              <UserCheck size={18} />
              <span>Continue as Guest & Select Role</span>
              <ArrowRight size={18} />
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Prefer to save your progress permanently?{' '}
              <button
                type="button"
                onClick={() => { setEntryOption('email'); setEmailSubMode('register'); }}
                style={{ color: 'var(--teal-primary)', fontWeight: 700, textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Create an Account
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* FORGOT PASSWORD MODAL */}
      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Reset Account Password"
      >
        {!forgotSuccess ? (
          <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
              Enter your registered email address below. We'll send a secure one-time password reset link to verify your identity.
            </p>

            <div>
              <label htmlFor="forgot-email" style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Email Address
              </label>
              <input
                id="forgot-email"
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="name@example.com"
                className="input-field"
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setForgotModalOpen(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={isForgotLoading} className="btn btn-primary">
                {isForgotLoading ? 'Sending link...' : 'Send Reset Link'}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <div style={{ width: 50, height: 50, borderRadius: '50%', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <CheckCircle2 size={28} />
            </div>
            <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
              Reset Link Dispatched
            </h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Please check your inbox at <strong>{forgotEmail}</strong> and follow the link to establish a new password.
            </p>
            <button onClick={() => setForgotModalOpen(false)} className="btn btn-primary" style={{ width: '100%' }}>
              Return to Sign In
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};
