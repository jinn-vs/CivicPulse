// FILE:    civic_pulse/client/src/pages/ProfilePage.jsx
// MODULE:  Auth and Users
// OWNER:   Member 2
// PURPOSE: View a user's public profile. Phone is shown only if their privacy
//          setting allows it (the backend decides, not this page).

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProfile } from '../api/users';
import { apiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import ReportDialog from '../components/ReportDialog';

export default function ProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reporting, setReporting] = useState(false);

  useEffect(
    function () {
      setLoading(true);
      setError('');
      getProfile(id)
        .then(function (p) {
          setProfile(p);
        })
        .catch(function (err) {
          setError(apiError(err).message);
        })
        .finally(function () {
          setLoading(false);
        });
    },
    [id]
  );

  if (loading) {
    return <Spinner />;
  }
  if (error) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h3>Profile not found</h3>
          <p className="muted">{error}</p>
        </div>
      </div>
    );
  }

  const isMe = profile.isMe;
  const canReport = user && !isMe;

  return (
    <div className="container page" style={{ maxWidth: 640 }}>
      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 28, margin: 0 }}>{profile.name}</h1>
            <p className="muted" style={{ margin: '4px 0 0' }}>{profile.city}</p>
          </div>
          {isMe && (
            <Link to="/settings" className="btn btn-ghost btn-sm">
              Edit profile
            </Link>
          )}
        </div>

        {profile.bio && <p style={{ marginTop: 16 }}>{profile.bio}</p>}

        {profile.skills && profile.skills.length > 0 && (
          <div className="row" style={{ flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {profile.skills.map(function (s) {
              return (
                <span key={s} className="chip" style={{ textTransform: 'none', fontFamily: 'var(--font-sans)' }}>
                  {s}
                </span>
              );
            })}
          </div>
        )}

        {profile.phone && (
          <p className="muted" style={{ marginTop: 16 }}>
            Phone: <span style={{ color: 'var(--ink)' }}>{profile.phone}</span>
          </p>
        )}
        {isMe && (
          <p className="muted" style={{ marginTop: 4, fontSize: 13 }}>
            Email: {profile.email} · Phone visibility: {profile.phonePrivacy}
          </p>
        )}
      </div>

      {canReport && (
        <button className="btn btn-danger btn-sm" style={{ marginTop: 16 }} onClick={function () { setReporting(true); }}>
          Report this user
        </button>
      )}

      {reporting && (
        <ReportDialog
          targetType="user"
          targetId={id}
          label="this user"
          onClose={function () { setReporting(false); }}
        />
      )}
    </div>
  );
}
