import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { Layout } from '@/components/Layout';
import { ForgotPasswordPage, LoginPage, RegisterPage } from '@/pages/AuthPages';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { CoursesPage } from '@/pages/CoursesPage';
import { LessonDetailPage } from '@/pages/LessonDetailPage';
import { LibraryDetailPage } from '@/pages/LibraryDetailPage';
import { FinalAssessmentPage } from '@/pages/FinalAssessmentPage';
import { PlaygroundPage } from '@/pages/PlaygroundPage';
import { BugDetectivePage } from '@/pages/BugDetectivePage';
import { VisualizerPage } from '@/pages/VisualizerPage';
import { AITutorPage } from '@/pages/AITutorPage';
import { ChallengesPage } from '@/pages/ChallengesPage';
import { LearningDNAPage } from '@/pages/LearningDNAPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { AchievementsPage } from '@/pages/AchievementsPage';
import { CertificatesPage, CertificateVerifyPage } from '@/pages/CertificatesPage';
import { FriendsPage } from '@/pages/FriendsPage';
import { LiveInterviewPage } from '@/pages/LiveInterviewPage';
import { AdminPage } from '@/pages/AdminPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({
  children,
  adminOnly = false,
}) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF8F4] text-[#5B5E7B] text-sm font-semibold">
        <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white border border-[#EDE6FF] shadow-card">
          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#8B65F8] to-[#6540D7] animate-pulse" />
          <span>Initializing CodeBloom...</span>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/verify/:code" element={<CertificateVerifyPage />} />

            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<DashboardPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/assessments/:courseSlug" element={<FinalAssessmentPage />} />
              <Route path="/lessons/:slug" element={<LessonDetailPage />} />
              <Route path="/libraries/:slug" element={<LibraryDetailPage />} />
              <Route path="/playground" element={<PlaygroundPage />} />
              <Route path="/challenges" element={<ChallengesPage />} />
              <Route path="/bug-detective" element={<BugDetectivePage />} />
              <Route path="/visualizer" element={<VisualizerPage />} />
              <Route path="/ai-tutor" element={<AITutorPage />} />
              <Route path="/live-interview" element={<LiveInterviewPage />} />
              <Route path="/learning-dna" element={<LearningDNAPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/certificates" element={<CertificatesPage />} />
              <Route path="/friends" element={<FriendsPage />} />
              <Route path="/community" element={<Navigate to="/friends" replace />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
