// FILE:    civic_pulse/client/src/components/ProtectedRoute.jsx
// MODULE:  Auth and Users
// OWNER:   Member 2
// PURPOSE: Wraps pages that need a login. Guests are sent to /login.
//          NOTE: this is only convenience. Real security is the backend token
//          check — hiding a page here does not protect the data behind it.

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

export default function ProtectedRoute({ children, adminOnly }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still checking the saved token? Show a spinner, do not redirect yet.
  if (loading) {
    return <Spinner />;
  }

  // Not logged in: go to login and remember where we were heading.
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Admin-only page opened by a normal user: show a friendly access-denied.
  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="container page">
        <div className="empty-state">
          <h3>Access denied</h3>
          <p className="muted">This page is for administrators only.</p>
        </div>
      </div>
    );
  }

  return children;
}
