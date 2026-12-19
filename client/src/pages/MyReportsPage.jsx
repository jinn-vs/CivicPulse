// FILE:    civic_pulse/client/src/pages/MyReportsPage.jsx
// MODULE:  Moderation
// OWNER:   Member 4
// PURPOSE: Shows the status of reports the logged-in user has submitted.

import { useEffect, useState } from 'react';
import { myReports } from '../api/reports';
import { apiError } from '../api/client';
import Spinner from '../components/Spinner';

function statusBadge(status) {
  if (status === 'resolved') return 'badge badge-active';
  if (status === 'rejected') return 'badge badge-cancelled';
  if (status === 'reviewed') return 'badge badge-completed';
  return 'badge badge-planned'; // pending
}

export default function MyReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(function () {
    myReports()
      .then(function (res) {
        setReports(res.reports);
      })
      .catch(function (err) {
        setError(apiError(err).message);
      })
      .finally(function () {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="container page" style={{ maxWidth: 640 }}>
      <p className="eyebrow">Reports</p>
      <h1 style={{ fontSize: 28 }}>Your reports</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {reports.length === 0 ? (
        <div className="empty-state">
          <h3>No reports</h3>
          <p className="muted">You have not reported anything.</p>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0' }}>
          {reports.map(function (r) {
            return (
              <li key={r._id} className="row" style={{ justifyContent: 'space-between', borderBottom: '1px solid var(--hairline)', padding: '12px 0' }}>
                <span>
                  {r.targetType} · <span className="muted">{r.reason}</span>
                  <br />
                  <span className="muted" style={{ fontSize: 12 }}>{new Date(r.createdAt).toLocaleDateString()}</span>
                </span>
                <span className={statusBadge(r.status)}>{r.status}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
