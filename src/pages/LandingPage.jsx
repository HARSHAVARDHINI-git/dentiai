import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { ToothMascot } from '../components/common/ToothMascot';
import { FloatingDentalIcons } from '../components/common/FloatingDentalIcons';
import { StatCounter } from '../components/common/StatCounter';
import { mockLessons, mockTestimonials, mockFaqs } from '../data/mockData';
import {
  Sparkles,
  ArrowRight,
  Brain,
  HeartPulse,
  Globe2,
  MapPin,
  CheckCircle,
  ShieldCheck,
  Star,
  Users,
  Award,
  ChevronRight,
  BookOpen,
  Clock,
  Mail,
  UserCheck
} from 'lucide-react';

export const LandingPage = () => {
  const { user, loginAsGuest } = useAuth();
  const { addToast, t } = useApp();
  const navigate = useNavigate();

  const handleGuestEntry = () => {
    loginAsGuest();
    addToast({
      title: 'Entered as Guest 👤',
      message: 'Welcome to DentiAI! Please select your role to proceed.',
      type: 'info'
    });
    navigate('/role-select');
  };
  const features = [
    {
      icon: Brain,
      title: t('landing.feature1Title'),
      description: t('landing.feature1Desc'),
      tag: t('landing.feature1Tag'),
      color: '#0d9488',
      link: '/lessons'
    },
    {
      icon: HeartPulse,
      title: t('landing.feature2Title'),
      description: t('landing.feature2Desc'),
      tag: t('landing.feature2Tag'),
      color: '#06b6d4',
      link: '/planner'
    },
    {
      icon: Globe2,
      title: t('landing.feature3Title'),
      description: t('landing.feature3Desc'),
      tag: t('landing.feature3Tag'),
      color: '#7c3aed',
      link: '/chatbot'
    },
    {
      icon: MapPin,
      title: t('landing.feature4Title'),
      description: t('landing.feature4Desc'),
      tag: t('landing.feature4Tag'),
      color: '#38bdf8',
      link: '/clinics'
    }
  ];

  const steps = [
    {
      step: '01',
      title: t('landing.step1Title'),
      description: t('landing.step1Desc')
    },
    {
      step: '02',
      title: t('landing.step2Title'),
      description: t('landing.step2Desc')
    },
    {
      step: '03',
      title: t('landing.step3Title'),
      description: t('landing.step3Desc')
    }
  ];

  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      <FloatingDentalIcons />

      {/* HERO SECTION */}
      <section
        style={{
          position: 'relative',
          padding: '4.5rem 0 5rem',
          background: 'linear-gradient(180deg, rgba(240, 253, 250, 0.6) 0%, rgba(224, 242, 254, 0.4) 50%, transparent 100%)'
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              alignItems: 'center',
              gap: '3.5rem'
            }}
          >
            {/* Left Hero Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
            >
              {/* Badge */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(13, 148, 136, 0.1)',
                  border: '1px solid rgba(13, 148, 136, 0.25)',
                  padding: '6px 14px',
                  borderRadius: '9999px',
                  marginBottom: '1.5rem'
                }}
              >
                <Sparkles size={16} color="var(--teal-primary)" />
                <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--teal-dark)' }}>
                  {t('landing.heroBadge', { defaultValue: 'Next-Gen Dental Intelligence & Education' })}
                </span>
              </div>

              {/* Headings */}
              <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)', fontWeight: 800, marginBottom: '1.25rem', lineHeight: 1.15 }}>
                {t('landing.heroHeadingPre', { defaultValue: 'AI-Based Smart Oral Health' })}{' '}
                <span className="gradient-text">{t('landing.heroHeadingHighlight', { defaultValue: 'Education Platform' })}</span>
              </h1>

              {/* Tagline */}
              <p style={{ fontSize: 'clamp(1.15rem, 2.5vw, 1.45rem)', fontWeight: 600, color: 'var(--purple-primary)', marginBottom: '1.25rem' }}>
                {t('tagline', { defaultValue: 'Learn Better. Care Smarter. Smile Brighter.' })}
              </p>

              <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', lineHeight: 1.65, marginBottom: '2rem', maxWidth: 540 }}>
                {t('landing.heroDescription', { defaultValue: 'Empowering learners, students, and patients with interactive 3D dental anatomy, clinical flashcard mastery, 2-minute brushing coaching, and 24/7 AI-guided symptom triage.' })}
              </p>

              {/* PROMINENT INITIAL ENTRY OPTIONS */}
              {user ? (
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <Link
                      to={user.role === 'patient' ? '/dashboard/patient' : '/dashboard/learner'}
                      className="btn btn-primary btn-lg"
                      style={{
                        padding: '0.85rem 1.6rem',
                        fontSize: '1rem',
                        fontWeight: 700,
                        borderRadius: '14px',
                        boxShadow: '0 6px 20px rgba(13, 148, 136, 0.3)'
                      }}
                    >
                      <span>{t('landing.openDashboard', { role: t('roles.' + user.role, { defaultValue: user.role }), defaultValue: `Open ${user.role} Dashboard` })}</span>
                      <ArrowRight size={18} />
                    </Link>
                    <Link
                      to="/role-select"
                      className="btn btn-secondary btn-lg"
                      style={{
                        padding: '0.85rem 1.4rem',
                        fontSize: '0.98rem',
                        borderRadius: '14px',
                        border: '1px solid var(--card-border)'
                      }}
                    >
                      <Sparkles size={17} color="var(--purple-primary)" />
                      <span>{t('nav.switchRole', { defaultValue: 'Switch Role' })}</span>
                    </Link>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {t('landing.signedInAs', { defaultValue: 'Signed in as' })} <strong style={{ color: 'var(--text-main)' }}>{user.name}</strong> ({user.isGuest ? t('nav.guestSession', { defaultValue: 'Guest Session' }) : `${t('roles.' + user.role, { defaultValue: user.role })} mode`})
                  </div>
                </div>
              ) : (
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', marginBottom: '0.85rem' }}>
                    {/* ENTRY OPTION 1: Login with Email */}
                    <Link
                      to="/auth?mode=login"
                      className="btn btn-primary btn-lg"
                      style={{
                        padding: '0.9rem 1.75rem',
                        fontSize: '1.02rem',
                        fontWeight: 700,
                        borderRadius: '14px',
                        boxShadow: '0 6px 20px rgba(13, 148, 136, 0.35)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <Mail size={19} />
                      <span>{t('landing.loginWithEmail', { defaultValue: 'Login with Email' })}</span>
                      <ArrowRight size={17} />
                    </Link>

                    {/* ENTRY OPTION 2: Continue as Guest */}
                    <button
                      onClick={handleGuestEntry}
                      className="btn btn-secondary btn-lg"
                      style={{
                        padding: '0.9rem 1.75rem',
                        fontSize: '1.02rem',
                        fontWeight: 700,
                        borderRadius: '14px',
                        border: '1.5px solid var(--card-border)',
                        background: 'var(--card-bg)',
                        color: 'var(--text-main)',
                        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.05)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                      }}
                    >
                      <UserCheck size={19} color="var(--teal-primary)" />
                      <span>{t('landing.continueAsGuest', { defaultValue: 'Continue as Guest' })}</span>
                    </button>

                    <a
                      href="#features"
                      style={{
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: 'var(--text-muted)',
                        padding: '0.5rem 0.8rem',
                        textDecoration: 'none'
                      }}
                    >
                      {t('landing.exploreFeatures', { defaultValue: 'Explore Features ↓' })}
                    </a>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '18px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <CheckCircle size={14} color="#10b981" /> {t('landing.guestBullet1', { defaultValue: 'No password required for guest' })}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <CheckCircle size={14} color="#10b981" /> {t('landing.guestBullet2', { defaultValue: 'Choose Learner or Patient role next' })}
                    </span>
                  </div>
                </div>
              )}

              {/* Social Proof Stats */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2rem',
                  marginTop: '2.5rem',
                  paddingTop: '1.5rem',
                  borderTop: '1px solid var(--card-border)'
                }}
              >
                <div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--teal-dark)' }}>
                    <StatCounter value={45890} suffix="+" />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('landing.lessonsCompletedStat', { defaultValue: 'Lessons Completed' })}</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--purple-primary)' }}>
                    <StatCounter value={98} suffix="%" />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('landing.gingivitisStat', { defaultValue: 'Gingivitis Prevention' })}</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--turquoise-dark)' }}>
                    <StatCounter value={24} suffix="/7" />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('landing.aiTriageStat', { defaultValue: 'AI Triage Access' })}</div>
                </div>
              </div>
            </motion.div>

            {/* Right Hero Mascot & Card Stage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}
            >
              <div
                className="glass-panel"
                style={{
                  position: 'relative',
                  padding: '2.5rem',
                  borderRadius: '28px',
                  background: 'var(--gradient-card)',
                  boxShadow: '0 20px 40px -10px rgba(13, 148, 136, 0.2), 0 0 30px rgba(124, 58, 237, 0.1)',
                  textAlign: 'center',
                  maxWidth: 420,
                  width: '100%'
                }}
              >
                {/* Mascot */}
                <div style={{ margin: '0 auto 1.5rem' }}>
                  <ToothMascot mood="brushing" size={170} />
                </div>

                <div
                  style={{
                    display: 'inline-block',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    background: 'var(--teal-subtle)',
                    color: 'var(--teal-primary)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    marginBottom: '8px'
                  }}
                >
                  {t('landing.meetSparky', { defaultValue: 'Meet Sparky • Your Smart Oral Health Guide' })}
                </div>

                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '6px' }}>
                  {t('landing.sparkyQuestion', { defaultValue: '"Ready for your 2-minute brushing routine?"' })}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                  {t('landing.sparkyDesc', { defaultValue: 'Keep your enamel strong and earn daily streak points with interactive quadrant tracking.' })}
                </p>

                <Link
                  to="/planner"
                  className="btn btn-primary"
                  style={{ width: '100%', borderRadius: '12px', padding: '0.75rem' }}
                >
                  <Clock size={16} />
                  <span>{t('landing.start2MinTimer', { defaultValue: 'Start 2-Min Quadrant Timer' })}</span>
                </Link>

                {/* Floating mini pill cards */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    position: 'absolute',
                    top: '-15px',
                    right: '-20px',
                    background: 'var(--card-bg)',
                    padding: '8px 14px',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-md)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    border: '1px solid var(--card-border)'
                  }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981' }} />
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)' }}>{t('landing.fluorideActive', { defaultValue: 'Fluoride Defense Active' })}</span>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    position: 'absolute',
                    bottom: '-15px',
                    left: '-20px',
                    background: 'var(--card-bg)',
                    padding: '8px 14px',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-md)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    border: '1px solid var(--card-border)'
                  }}
                >
                  <ShieldCheck size={18} color="var(--purple-primary)" />
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)' }}>{t('landing.peerReviewedData', { defaultValue: 'Peer-Reviewed Data' })}</span>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CORE FEATURES SECTION */}
      <section id="features" style={{ padding: '5rem 0', position: 'relative' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 650, margin: '0 auto 3.5rem' }}>
            <span className="badge badge-teal" style={{ marginBottom: '0.75rem' }}>{t('landing.coreBadge', { defaultValue: 'Core Capabilities' })}</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 800, marginBottom: '1rem' }}>
              {t('landing.fourPillarsTitle', { defaultValue: 'Four Pillars of' })}{' '}
              <span className="gradient-text">{t('landing.fourPillarsHighlight', { defaultValue: 'Oral Health Excellence' })}</span>
            </h2>
            <p style={{ fontSize: '1.02rem', color: 'var(--text-muted)' }}>
              {t('landing.fourPillarsDesc', { defaultValue: 'Engineered for learners mastering dental science and individuals seeking the highest standard of preventive daily oral care.' })}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1.75rem'
            }}
          >
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={idx}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className="glass-panel"
                  style={{
                    padding: '2rem 1.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  <div>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: '14px',
                        background: `${feat.color}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: feat.color,
                        marginBottom: '1.25rem'
                      }}
                    >
                      <Icon size={26} />
                    </div>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: feat.color
                      }}
                    >
                      {feat.tag}
                    </span>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '6px 0 10px', color: 'var(--text-main)' }}>
                      {feat.title}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                      {feat.description}
                    </p>
                  </div>

                  <Link
                    to={feat.link}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginTop: '1.5rem',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      color: feat.color
                    }}
                  >
                    <span>{t('landing.launchFeature', { defaultValue: 'Launch Feature' })}</span>
                    <ChevronRight size={16} />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section
        style={{
          padding: '5rem 0',
          background: 'linear-gradient(135deg, rgba(240, 253, 250, 0.5) 0%, rgba(245, 243, 255, 0.5) 100%)',
          borderTop: '1px solid var(--card-border)',
          borderBottom: '1px solid var(--card-border)'
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 3.5rem' }}>
            <span className="badge badge-purple" style={{ marginBottom: '0.75rem' }}>{t('landing.workflowBadge', { defaultValue: 'Simple Workflow' })}</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 800, marginBottom: '1rem' }}>
              {t('landing.howItWorksPre', { defaultValue: 'How It' })}{' '}
              <span className="purple-gradient-text">{t('landing.howItWorksHighlight', { defaultValue: 'Works' })}</span>
            </h2>
            <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
              {t('landing.howItWorksDesc', { defaultValue: 'From initial knowledge assessment to daily habit mastery and 24/7 clinic connectivity.' })}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2rem'
            }}
          >
            {steps.map((st, i) => (
              <div
                key={i}
                className="glass-panel"
                style={{
                  padding: '2rem',
                  position: 'relative',
                  borderTop: '4px solid var(--teal-primary)'
                }}
              >
                <div
                  style={{
                    fontSize: '2.5rem',
                    fontWeight: 900,
                    color: 'rgba(13, 148, 136, 0.2)',
                    marginBottom: '0.5rem',
                    lineHeight: 1
                  }}
                >
                  {st.step}
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-main)' }}>
                  {st.title}
                </h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  {st.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SAMPLE TESTIMONIALS SECTION */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 3.5rem' }}>
            <span className="badge badge-blue" style={{ marginBottom: '0.75rem' }}>{t('landing.storiesBadge', { defaultValue: 'Community Stories' })}</span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 800, marginBottom: '1rem' }}>
              {t('landing.trustedHeading', { defaultValue: 'Trusted by Students, Families & Patients' })}
            </h2>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              {t('landing.trustedDesc', { defaultValue: 'Read verified feedback and real transformations from our community.' })}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.75rem'
            }}
          >
            {mockTestimonials.map(t => (
              <div
                key={t.id}
                className="glass-panel"
                style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ display: 'flex', gap: '3px', marginBottom: '1rem', color: '#f59e0b' }}>
                    {[...Array(t.rating)].map((_, idx) => (
                      <Star key={idx} size={16} fill="#f59e0b" />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.92rem', color: 'var(--text-main)', fontStyle: 'italic', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                    "{t.text}"
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src={t.avatar}
                    alt={t.name}
                    style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--teal-primary)' }}
                  />
                  <div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>{t.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section style={{ padding: '4rem 0 6rem', background: 'var(--off-white)' }}>
        <div className="container" style={{ maxWidth: 840 }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="badge badge-teal" style={{ marginBottom: '0.5rem' }}>{t('landing.gotQuestions', { defaultValue: 'Got Questions?' })}</span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>{t('landing.faqsHeading', { defaultValue: 'Oral Health Education FAQs' })}</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {mockFaqs.map((faq, i) => (
              <div key={i} className="glass-panel" style={{ padding: '1.5rem 1.75rem' }}>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
                  {faq.q}
                </h4>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
