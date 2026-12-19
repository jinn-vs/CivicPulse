// FILE:    civic_pulse/client/src/pages/AdminDashboardPage.jsx
// MODULE:  Moderation
// OWNER:   Member 4
// PURPOSE: Admin-only dashboard: platform stats, review reports, and take
//          moderation actions (hide an initiative, suspend a user).
//          The page is also guarded on the backend by requireRole('admin').

import { useEffect, useState } from 'react';
import { getStats, listReports, reviewReport, setInitiativeVisibility, setUserStatus } from '../api/admin';
import { apiError } from '../api/client';
import Spinner from '../components/Spinner';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  function loadReports(filter) {
    const params = filter ? { status: filter } : {};
    return listReports(params).then(function (res) {
      setReports(res.reports);
    });
  }

  useEffect(
    function () {
      setLoading(true);
      setError('');
      Promise.all([getStats().then(setStats), loadReports(statusFilter)])
        .catch(function (err) {
          setError(apiError(err).message);
        })
        .finally(function () {
          setLoading(false);
        });
    },
    [statusFilter]
  );

  async function decide(reportId, decision) {
    setMsg('');
    try {
      await reviewReport(reportId, { decision });
      await loadReports(statusFilter);
      setMsg('Report marked ' + decision + '.');
    } catch (err) {
      setMsg(apiError(err).message);
    }
  }

  async function hideTarget(targetId) {
    if (!window.confirm('Hide this initiative from everyone?')) return;
    setMsg('');
    try {
      await setInitiativeVisibility(targetId, true);
      setMsg('Initiative hidden.');
    } catch (err) {
      setMsg(apiError(err).message);
    }
  }

  async function suspendTarget(targetId) {
    if (!window.confirm('Suspend this user?')) return;
    setMsg('');
    try {
      await setUserStatus(targetId, true);
      setMsg('User suspended.');
    } catch (err) {
      setMsg(apiError(err).message);
    }
  }

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="container page">
      <p className="eyebrow">Admin</p>
      <h1 style={{ fontSize: 28 }}>Dashboard</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {msg && <div className="alert" style={{ background: 'var(--surface-soft)' }}>{msg}</div>}

      {/* Stats */}
      {stats && (
        <div className="grid-2" style={{ marginTop: 16 }}>
          {[
            ['Users', stats.users],
            ['Initiatives', stats.initiatives],
            ['Active initiatives', stats.activeInitiatives],
            ['Volunteers', stats.volunteers],
            ['Pending reports', stats.pendingReports],
          ].map(function (pair) {
            return (
              <div key={pair[0]} className="card">
                <p className="muted" style={{ margin: 0, fontSize: 13 }}>{pair[0]}</p>
                <h2 style={{ margin: '4px 0 0' }}>{pair[1]}</h2>
              </div>
            );
          })}
        </div>
      )}

      {/* Reports */}
      <div className="row" style={{ justifyContent: 'space-between', marginTop: 32 }}>
        <h2 style={{ fontSize: 22, margin: 0 }}>Reports</h2>
        <select value={statusFilter} onChange={function (e) { setStatusFilter(e.target.value); }} style={{ width: 'auto' }}>
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {reports.length === 0 ? (
        <p className="muted" style={{ marginTop: 16 }}>No reports in this view.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0' }}>
          {reports.map(function (r) {
            return (
              <li key={r._id} className="card" style={{ marginBottom: 12 }}>
                <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <strong style={{ fontWeight: 500 }}>{r.targetType}</strong> · {r.reason}
                    <div className="muted" style={{ fontSize: 13 }}>
                      by {r.reporter ? r.reporter.name : 'unknown'} · {new Date(r.createdAt).toLocaleDateString()} · status: {r.status}
                    </div>
                    {r.details && <p style={{ margin: '8px 0 0' }}>{r.details}</p>}
                  </div>
                </div>

                <div className="row" style={{ flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                  <button className="btn btn-ghost btn-sm" onClick={function () { decide(r._id, 'reviewed'); }}>Mark reviewed</button>
                  <button className="btn btn-ghost btn-sm" onClick={function () { decide(r._id, 'resolved'); }}>Resolve</button>
                  <button className="btn btn-ghost btn-sm" onClick={function () { decide(r._id, 'rejected'); }}>Reject</button>

                  {(r.targetType === 'initiative' || r.targetType === 'fundraising') && (
                    <button className="btn btn-danger btn-sm" onClick={function () { hideTarget(r.targetId); }}>Hide initiative</button>
                  )}
                  {r.targetType === 'user' && (
                    <button className="btn btn-danger btn-sm" onClick={function () { suspendTarget(r.targetId); }}>Suspend user</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
