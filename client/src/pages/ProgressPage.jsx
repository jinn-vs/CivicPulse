// FILE:    civic_pulse/client/src/pages/ProgressPage.jsx
// MODULE:  Progress
// OWNER:   Member 1
// PURPOSE: Progress timeline (public to read). The organizer can post updates and
//          mark the initiative completed with a short note. CivicPulse does not
//          verify the real-world outcome — completion is the organizer's claim.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getInitiative } from '../api/initiatives';
import { listUpdates, createUpdate, completeInitiative } from '../api/progress';
import { apiError } from '../api/client';
import Spinner from '../components/Spinner';

export default function ProgressPage() {
  const { id } = useParams();
  const [initiative, setInitiative] = useState(null);
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [updateText, setUpdateText] = useState('');
  const [completeText, setCompleteText] = useState('');

  function reload() {
    setLoading(true);
    setError('');
    getInitiative(id)
      .then(function (d) {
        setInitiative(d.initiative);
        setIsOrganizer(d.isOrganizer);
        return listUpdates(id);
      })
      .then(function (res) {
        setUpdates(res.updates);
      })
      .catch(function (err) {
        setError(apiError(err).message);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  useEffect(reload, [id]);

  async function postUpdate(event) {
    event.preventDefault();
    setMsg('');
    try {
      await createUpdate(id, { text: updateText });
      setUpdateText('');
      reload();
    } catch (err) {
      setMsg(apiError(err).message);
    }
  }

  async function markCompleted(event) {
    event.preventDefault();
    setMsg('');
    if (!window.confirm('Mark this initiative as completed? This records your completion note.')) {
      return;
    }
    try {
      await completeInitiative(id, { text: completeText });
      setCompleteText('');
      reload();
    } catch (err) {
      setMsg(apiError(err).message);
    }
  }

  if (loading) {
    return <Spinner />;
  }
  if (error) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h3>Could not load progress</h3>
          <p className="muted">{error}</p>
        </div>
      </div>
    );
  }

  const isClosed = initiative.status === 'completed' || initiative.status === 'cancelled';

  return (
    <div className="container page" style={{ maxWidth: 720 }}>
      <Link to={'/initiatives/' + id} className="muted" style={{ fontSize: 14 }}>
        ← Back to initiative
      </Link>
      <h1 style={{ fontSize: 28, marginTop: 12 }}>Progress</h1>
      <p className="muted" style={{ marginTop: -8 }}>{initiative.title}</p>

      {msg && <div className="alert alert-error">{msg}</div>}

      {/* Organizer tools */}
      {isOrganizer && !isClosed && (
        <div className="card" style={{ marginBottom: 20 }}>
          <form onSubmit={postUpdate}>
            <h3 style={{ fontSize: 18, marginTop: 0 }}>Post a progress update</h3>
            <div className="field">
              <textarea value={updateText} onChange={function (e) { setUpdateText(e.target.value); }}
                placeholder="What happened? (at least 5 characters)" />
            </div>
            <button type="submit" className="btn btn-primary">Post update</button>
          </form>

          <hr style={{ border: 'none', borderTop: '1px solid var(--hairline)', margin: '20px 0' }} />

          <form onSubmit={markCompleted}>
            <h3 style={{ fontSize: 18, marginTop: 0 }}>Mark as completed</h3>
            <div className="field">
              <textarea value={completeText} onChange={function (e) { setCompleteText(e.target.value); }}
                placeholder="Completion note (at least 10 characters)" />
            </div>
            <button type="submit" className="btn btn-outline">Mark initiative completed</button>
          </form>
        </div>
      )}

      {/* Timeline */}
      {updates.length === 0 ? (
        <div className="empty-state">
          <h3>No updates yet</h3>
          <p className="muted">Progress updates will appear here.</p>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {updates.map(function (u) {
            return (
              <li key={u._id} className="card" style={{ marginBottom: 12 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  {u.type === 'completion' ? (
                    <span className="badge badge-completed">Organizer marked completed</span>
                  ) : (
                    <span className="chip">Update</span>
                  )}
                  <span className="muted" style={{ fontSize: 12 }}>{new Date(u.createdAt).toLocaleString()}</span>
                </div>
                <p style={{ margin: '10px 0 0', whiteSpace: 'pre-wrap' }}>{u.text}</p>
                {u.images && u.images.length > 0 && (
                  <div className="row" style={{ flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                    {u.images.map(function (img, idx) {
                      return (
                        <img key={idx} src={img} alt="" style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 12 }}
                          onError={function (e) { e.target.style.display = 'none'; }} />
                      );
                    })}
                  </div>
                )}
                <p className="muted" style={{ margin: '8px 0 0', fontSize: 12 }}>
                  by {u.author ? u.author.name : 'Organizer'}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
