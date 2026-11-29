import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { RealtimeProvider } from './context/RealtimeContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/ToastContainer';
import { ScrollToTop } from './components/common/ScrollToTop';

// Pages
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { RoleSelectPage } from './pages/RoleSelectPage';
import { LearnerDashboard } from './pages/LearnerDashboard';
import { PatientDashboard } from './pages/PatientDashboard';
import { DoctorDashboard } from './pages/DoctorDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AIChatbotPage } from './pages/AIChatbotPage';
import { LessonsPage } from './pages/LessonsPage';
import { QuizFlashcardsPage } from './pages/QuizFlashcardsPage';
import { ClinicFinderPage } from './pages/ClinicFinderPage';
import { PlannerPage } from './pages/PlannerPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { ChallengesPage } from './pages/ChallengesPage';
import { NotFoundPage } from './pages/NotFoundPage';

import { EmergencyPanel } from './components/common/EmergencyPanel';
import { SmartSearchModal } from './components/common/SmartSearchModal';
import { LeftSidebar } from './components/common/LeftSidebar';

export function App() {
  return (
    <AuthProvider>
      <RealtimeProvider>
        <AppProvider>
          <Router>
            <ScrollToTop />
            <div className="app-container">
              <Navbar />
              <div className="main-content">
                <Routes>
                  {/* 1. Landing Page */}
                  <Route path="/" element={<LandingPage />} />

                  {/* 2. Login & Registration */}
                  <Route path="/auth" element={<AuthPage />} />

                  {/* 3. Role Selection */}
                  <Route path="/role-select" element={<RoleSelectPage />} />

                  {/* 4. Learner Dashboard */}
                  <Route path="/dashboard/learner" element={<LearnerDashboard />} />

                  {/* 5. Patient Dashboard */}
                  <Route path="/dashboard/patient" element={<PatientDashboard />} />

                  {/* 5b. Doctor Dashboard */}
                  <Route path="/dashboard/doctor" element={<DoctorDashboard />} />

                {/* 6. AI Chatbot */}
                <Route path="/chatbot" element={<AIChatbotPage />} />

                {/* 7. Learning Lessons */}
                <Route path="/lessons" element={<LessonsPage />} />

                {/* 8. Quiz & Flashcards */}
                <Route path="/quizzes" element={<QuizFlashcardsPage />} />

                {/* 9. Hospital & Clinic Finder */}
                <Route path="/clinics" element={<ClinicFinderPage />} />

                {/* 10. Oral Care Planner & Reminders */}
                <Route path="/planner" element={<PlannerPage />} />

                {/* 11. Feedback */}
                <Route path="/feedback" element={<FeedbackPage />} />

                {/* 12. Profile & Settings */}
                <Route path="/profile" element={<ProfileSettingsPage />} />

                {/* 13. Admin Dashboard */}
                <Route path="/dashboard/admin" element={<AdminDashboard />} />

                {/* 14. Searchable Dental Glossary */}
                <Route path="/glossary" element={<GlossaryPage />} />

                {/* 15. Daily Oral Health Challenges */}
                <Route path="/challenges" element={<ChallengesPage />} />

                {/* Fallback & Redirects */}
                <Route path="/dashboard" element={<Navigate to="/role-select" replace />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </div>
            <Footer />
            <LeftSidebar />
            <ToastContainer />
            <EmergencyPanel />
            <SmartSearchModal />
          </div>
        </Router>
      </AppProvider>
    </RealtimeProvider>
  </AuthProvider>
  );
}

export default App;
