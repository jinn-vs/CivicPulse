// FILE:    civic_pulse/client/src/App.jsx
// MODULE:  Frontend Core
// OWNER:   Member 1
// PURPOSE: The page layout (nav + footer) and all the app's routes.

import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HelpPage from './pages/HelpPage';
import NotFoundPage from './pages/NotFoundPage';
import ExplorePage from './pages/ExplorePage';
import InitiativeDetailsPage from './pages/InitiativeDetailsPage';
import InitiativeFormPage from './pages/InitiativeFormPage';
import DiscussionPage from './pages/DiscussionPage';
import FundraisingPage from './pages/FundraisingPage';
import ProgressPage from './pages/ProgressPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import MyInitiativesPage from './pages/MyInitiativesPage';
import NotificationsPage from './pages/NotificationsPage';
import MyReportsPage from './pages/MyReportsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <NavBar />

      <main style={{ flex: 1 }}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/initiatives/:id" element={<InitiativeDetailsPage />} />
          <Route path="/initiatives/:id/fundraising" element={<FundraisingPage />} />
          <Route path="/initiatives/:id/updates" element={<ProgressPage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />

          {/* Needs login */}
          <Route
            path="/initiatives/new"
            element={
              <ProtectedRoute>
                <InitiativeFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/initiatives/:id/edit"
            element={
              <ProtectedRoute>
                <InitiativeFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/initiatives/:id/discussion"
            element={
              <ProtectedRoute>
                <DiscussionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my/initiatives"
            element={
              <ProtectedRoute>
                <MyInitiativesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <MyReportsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin only */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
