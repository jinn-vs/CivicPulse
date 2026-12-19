// FILE:    civic_pulse/client/src/components/NavBar.jsx
// MODULE:  Frontend Core
// OWNER:   Member 1
// PURPOSE: Top navigation bar. Shows different links for guests and logged-in users.

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="nav-brand">
          <span className="nav-logo" aria-hidden="true"></span>
          CivicPulse
        </Link>

        <nav className="nav-links">
          <Link to="/explore">Explore</Link>
          <Link to="/help">About</Link>

          {user ? (
            <>
              <Link to="/notifications">Notifications</Link>
              <Link to="/my/initiatives">My initiatives</Link>
              <Link to="/reports">Reports</Link>
              {user.role === 'admin' && <Link to="/admin">Admin</Link>}
              <Link to={'/profile/' + user.id} className="btn btn-ghost btn-sm">
                {user.name}
              </Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
