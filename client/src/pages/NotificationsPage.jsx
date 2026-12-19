// FILE:    civic_pulse/client/src/pages/NotificationsPage.jsx
// MODULE:  Notifications
// OWNER:   Member 2
// PURPOSE: Shows the logged-in user's in-app notifications with read/unread state.

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { listNotifications, markAsRead, markAllAsRead } from '../api/notifications';
import { apiError } from '../api/client';
import Spinner from '../components/Spinner';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function load() {
    setLoading(true);
    setError('');
    listNotifications({ limit: 30 })
      .then(function (res) {
        setItems(res.notifications);
        setUnread(res.unreadCount);
      })
      .catch(function (err) {
        setError(apiError(err).message);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  useEffect(load, []);

  async function openNotification(n) {
    if (!n.isRead) {
      try {
        await markAsRead(n._id);
      } catch (err) {
        // not fatal
      }
    }
    if (n.link) {
      navigate(n.link);
    } else {
      load();
    }
  }

  async function handleMarkAll() {
    try {
      await markAllAsRead();
      load();
    } catch (err) {
      setError(apiError(err).message);
    }
  }

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="container page" style={{ maxWidth: 640 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <p className="eyebrow">Notifications</p>
          <h1 style={{ fontSize: 28, margin: 0 }}>
            Notifications {unread > 0 ? <span className="muted">({unread} unread)</span> : null}
          </h1>
        </div>
        {unread > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={handleMarkAll}>
            Mark all read
          </button>
        )}
      </div>

      {error && <div className="alert alert-error" style={{ marginTop: 16 }}>{error}</div>}

      {items.length === 0 ? (
        <div className="empty-state">
          <h3>No notifications</h3>
          <p className="muted">You are all caught up.</p>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0' }}>
          {items.map(function (n) {
            return (
              <li
                key={n._id}
                onClick={function () { openNotification(n); }}
                role="button"
                tabIndex={0}
                onKeyDown={function (e) { if (e.key === 'Enter') openNotification(n); }}
                style={{
                  cursor: 'pointer',
                  padding: '12px 14px',
                  marginBottom: 8,
                  borderRadius: 12,
                  border: '1px solid var(--hairline)',
                  background: n.isRead ? 'var(--surface)' : 'var(--surface-soft)',
                }}
              >
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span>{n.message}</span>
                  {!n.isRead && <span className="badge badge-active">New</span>}
                </div>
                <span className="muted" style={{ fontSize: 12 }}>{new Date(n.createdAt).toLocaleString()}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
