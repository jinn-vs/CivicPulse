// FILE:    civic_pulse/client/src/pages/DiscussionPage.jsx
// MODULE:  Discussion
// OWNER:   Member 1
// PURPOSE: Initiative discussion using POLLING (no websockets, so it works on
//          Vercel). It fetches the latest messages, then every few seconds asks
//          only for messages newer than the last one it has.

import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { listMessages, sendMessage } from '../api/discussion';
import { getInitiative } from '../api/initiatives';
import { apiError } from '../api/client';
import Spinner from '../components/Spinner';

const POLL_MS = 5000; // how often we check for new messages

export default function DiscussionPage() {
  const { id } = useParams();
  const [initiative, setInitiative] = useState(null);
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [text, setText] = useState('');
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  // Keep the id of the newest message we have, so polling only asks for newer ones.
  const lastIdRef = useRef(null);

  // Initial load: initiative info + first batch of messages.
  useEffect(
    function () {
      let active = true;
      setLoading(true);
      setError('');
      getInitiative(id)
        .then(function (data) {
          if (!active) return null;
          setInitiative(data.initiative);
          setIsOrganizer(data.isOrganizer);
          return listMessages(id, { limit: 30 });
        })
        .then(function (res) {
          if (!active || !res) return;
          setMessages(res.messages);
          if (res.messages.length > 0) {
            lastIdRef.current = res.messages[res.messages.length - 1].id;
          }
        })
        .catch(function (err) {
          if (active) setError(apiError(err).message);
        })
        .finally(function () {
          if (active) setLoading(false);
        });
      return function () {
        active = false;
      };
    },
    [id]
  );

  // Polling: every POLL_MS, fetch only messages newer than the last one.
  useEffect(
    function () {
      if (error) {
        return undefined; // do not poll if we could not even open the discussion
      }
      const timer = setInterval(function () {
        const after = lastIdRef.current;
        listMessages(id, after ? { after: after } : { limit: 30 })
          .then(function (res) {
            if (res.messages.length > 0) {
              setMessages(function (old) {
                return old.concat(res.messages);
              });
              lastIdRef.current = res.messages[res.messages.length - 1].id;
            }
          })
          .catch(function () {
            // Ignore a single failed poll; the next one will try again.
          });
      }, POLL_MS);
      return function () {
        clearInterval(timer);
      };
    },
    [id, error]
  );

  async function handleSend(event) {
    event.preventDefault();
    if (text.trim().length === 0) {
      setSendError('Type a message first');
      return;
    }
    setSendError('');
    setSending(true);
    try {
      const res = await sendMessage(id, { text: text.trim(), isAnnouncement: isAnnouncement });
      setMessages(function (old) {
        return old.concat(res.message);
      });
      lastIdRef.current = res.message.id;
      setText('');
      setIsAnnouncement(false);
    } catch (err) {
      setSendError(apiError(err).message);
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return <Spinner />;
  }
  if (error) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h3>Discussion unavailable</h3>
          <p className="muted">{error}</p>
          <Link to={'/initiatives/' + id} className="btn btn-outline" style={{ marginTop: 12 }}>
            Back to initiative
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page" style={{ maxWidth: 720 }}>
      <Link to={'/initiatives/' + id} className="muted" style={{ fontSize: 14 }}>
        ← Back to initiative
      </Link>
      <h1 style={{ fontSize: 28, marginTop: 12 }}>Discussion</h1>
      <p className="muted" style={{ marginTop: -8 }}>{initiative.title}</p>
      <p className="muted" style={{ fontSize: 13 }}>
        New messages appear automatically every few seconds.
      </p>

      <div className="card" style={{ marginTop: 16 }}>
        {messages.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>No messages yet. Start the conversation.</p>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {messages.map(function (m) {
              return (
                <li
                  key={m.id}
                  style={{
                    padding: '10px 12px',
                    marginBottom: 8,
                    borderRadius: 12,
                    background: m.isAnnouncement ? 'var(--status-planned-bg)' : 'var(--surface-soft)',
                  }}
                >
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <strong style={{ fontWeight: 500, fontSize: 14 }}>
                      {m.sender.name}
                      {m.isAnnouncement ? ' · Announcement' : ''}
                    </strong>
                    <span className="muted" style={{ fontSize: 12 }}>
                      {new Date(m.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>{m.text}</p>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <form onSubmit={handleSend} style={{ marginTop: 16 }}>
        {sendError && <div className="alert alert-error">{sendError}</div>}
        <div className="field">
          <textarea
            value={text}
            onChange={function (e) { setText(e.target.value); }}
            placeholder="Write a message…"
            maxLength={1000}
            style={{ minHeight: 70 }}
          />
        </div>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          {isOrganizer ? (
            <label className="row" style={{ gap: 6, fontSize: 14 }}>
              <input
                type="checkbox"
                checked={isAnnouncement}
                onChange={function (e) { setIsAnnouncement(e.target.checked); }}
                style={{ width: 'auto' }}
              />
              Post as announcement
            </label>
          ) : (
            <span />
          )}
          <button type="submit" className="btn btn-primary" disabled={sending}>
            {sending ? 'Sending…' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
}
