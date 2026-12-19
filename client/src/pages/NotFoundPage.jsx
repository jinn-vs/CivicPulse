// FILE:    civic_pulse/client/src/pages/NotFoundPage.jsx
// MODULE:  Frontend Core
// OWNER:   Member 1
// PURPOSE: 404 page for any address that does not exist.

import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container page">
      <div className="empty-state">
        <p className="eyebrow">Error 404</p>
        <h3>Page not found</h3>
        <p className="muted">The page you were looking for does not exist or may have moved.</p>
        <Link to="/" className="btn btn-outline" style={{ marginTop: 12 }}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
