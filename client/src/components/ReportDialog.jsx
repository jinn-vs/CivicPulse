// FILE:    civic_pulse/client/src/components/ReportDialog.jsx
// MODULE:  Moderation
// OWNER:   Member 4
// PURPOSE: A small pop-up to report an initiative, user or fundraising campaign.

import { useState } from 'react';
import { createReport } from '../api/reports';
import { apiError } from '../api/client';

const REASONS = [
  { value: 'spam', label: 'Spam' },
  { value: 'scam', label: 'Scam / fake fundraising' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'harassment', label: 'Harassment' },
  { value: 'misinformation', label: 'Misinformation' },
  { value: 'other', label: 'Other' },
];

export default function ReportDialog({ targetType, targetId, label, onClose }) {
  const [reason, setReason] = useState('spam');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await createReport({ targetType, targetId, reason, details });
      setDone(res.message || 'Report sent.');
    } catch (err) {
      setError(apiError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 50,
      }}
    >
      <div
        onClick={function (e) {
          e.stopPropagation();
        }}
        className="card"
        style={{ maxWidth: 440, width: '100%' }}
      >
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0 }}>Report {label || 'this'}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        {done ? (
          <p className="muted" style={{ marginTop: 16 }}>
            {done}
          </p>
        ) : (
          <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="field">
              <label htmlFor="reason">Reason</label>
              <select id="reason" value={reason} onChange={function (e) { setReason(e.target.value); }}>
                {REASONS.map(function (r) {
                  return (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="field">
              <label htmlFor="details">Details (optional)</label>
              <textarea id="details" value={details} onChange={function (e) { setDetails(e.target.value); }} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send report'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
