// FILE:    civic_pulse/client/src/pages/InitiativeDetailsPage.jsx
// MODULE:  Initiatives
// OWNER:   Member 1
// PURPOSE: Full view of one initiative: details, join/leave, and the member list.
//          Volunteer tasks, discussion, fundraising and progress are added in
//          later milestones; links to them appear here when ready.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getInitiative, joinInitiative, leaveInitiative, listMembers } from '../api/initiatives';
import { apiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { categoryLabel, statusLabel, statusBadgeClass } from '../constants';
import Spinner from '../components/Spinner';
import ReportDialog from '../components/ReportDialog';

export default function InitiativeDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [data, setData] = useState(null); // { initiative, isOrganizer, myMembership }
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [reporting, setReporting] = useState(false);

  function load() {
    setLoading(true);
    setError('');
    getInitiative(id)
      .then(function (result) {
        setData(result);
        // Members list is visible only to the organizer or an approved member.
        const canSeeMembers =
          result.isOrganizer || (result.myMembership && result.myMembership.status === 'approved');
        if (user && canSeeMembers) {
          return listMembers(id).then(function (m) {
            setMembers(m.members || []);
          });
        }
        setMembers([]);
      })
      .catch(function (err) {
        setError(apiError(err).message);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  useEffect(function () {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleJoin() {
    setBusy(true);
    setActionMsg('');
    try {
      const res = await joinInitiative(id);
      setActionMsg(res.message);
      load();
    } catch (err) {
      setActionMsg(apiError(err).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLeave() {
    setBusy(true);
    setActionMsg('');
    try {
      const res = await leaveInitiative(id);
      setActionMsg(res.message);
      load();
    } catch (err) {
      setActionMsg(apiError(err).message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <Spinner />;
  }
  if (error) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h3>Could not load this initiative</h3>
          <p className="muted">{error}</p>
          <Link to="/explore" className="btn btn-outline" style={{ marginTop: 12 }}>
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const i = data.initiative;
  const membership = data.myMembership;
  const isClosed = i.status === 'completed' || i.status === 'cancelled';

  // Decide which join/leave control to show.
  function renderMembershipAction() {
    if (data.isOrganizer) {
      return <span className="chip">You organize this</span>;
    }
    if (!user) {
      return (
        <Link to="/login" className="btn btn-primary">
          Log in to join
        </Link>
      );
    }
    if (membership && membership.status === 'approved') {
      return (
        <button className="btn btn-ghost" onClick={handleLeave} disabled={busy}>
          Leave initiative
        </button>
      );
    }
    if (membership && membership.status === 'pending') {
      return <span className="badge badge-planned">Request pending</span>;
    }
    if (membership && membership.status === 'rejected') {
      return <span className="muted">Your earlier request was not accepted.</span>;
    }
    if (isClosed) {
      return <span className="muted">This initiative is no longer accepting members.</span>;
    }
    return (
      <button className="btn btn-primary" onClick={handleJoin} disabled={busy}>
        {i.joinMode === 'approval' ? 'Request to join' : 'Join initiative'}
      </button>
    );
  }

  return (
    <div className="container page" style={{ maxWidth: 820 }}>
      <Link to="/explore" className="muted" style={{ fontSize: 14 }}>
        ← Back to Explore
      </Link>

      <div className="row" style={{ justifyContent: 'space-between', marginTop: 16, flexWrap: 'wrap', gap: 12 }}>
        <div className="row" style={{ gap: 10 }}>
          <span className="chip">{categoryLabel(i.category)}</span>
          <span className={statusBadgeClass(i.status)}>{statusLabel(i.status)}</span>
        </div>
        {data.isOrganizer && (
          <Link to={'/initiatives/' + i._id + '/edit'} className="btn btn-ghost btn-sm">
            Edit
          </Link>
        )}
      </div>

      <h1 style={{ marginTop: 14 }}>{i.title}</h1>
      <p className="muted" style={{ marginTop: -6 }}>
        {i.city}
        {i.organizer && i.organizer.name ? ' · Organized by ' + i.organizer.name : ''}
      </p>

      {i.coverImage ? (
        <img
          src={i.coverImage}
          alt=""
          style={{ width: '100%', borderRadius: 16, margin: '12px 0', maxHeight: 360, objectFit: 'cover' }}
          onError={function (e) {
            e.target.style.display = 'none'; // hide a broken image link gracefully
          }}
        />
      ) : null}

      <p style={{ whiteSpace: 'pre-wrap', marginTop: 16 }}>{i.description}</p>

      {actionMsg && (
        <div className="alert" style={{ background: 'var(--surface-soft)' }}>
          {actionMsg}
        </div>
      )}

      <div style={{ margin: '20px 0' }}>{renderMembershipAction()}</div>

      {/* What it needs */}
      {i.resources && (
        <div className="card" style={{ marginBottom: 20 }}>
          <p className="eyebrow">What it needs</p>
          <div className="grid-2">
            <div>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                Volunteers needed
              </p>
              <p style={{ margin: 0 }}>{i.resources.volunteersNeeded || 0}</p>
            </div>
            <div>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                Estimated budget
              </p>
              <p style={{ margin: 0 }}>
                {i.resources.estimatedBudget ? 'Rs ' + i.resources.estimatedBudget.toLocaleString() : '—'}
              </p>
            </div>
            {i.resources.materials ? (
              <div>
                <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                  Materials
                </p>
                <p style={{ margin: 0 }}>{i.resources.materials}</p>
              </div>
            ) : null}
            {i.resources.skills && i.resources.skills.length > 0 ? (
              <div>
                <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                  Skills
                </p>
                <p style={{ margin: 0 }}>{i.resources.skills.join(', ')}</p>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Members (organizer and approved members only) */}
      {members.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <p className="eyebrow">Members</p>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none' }}>
            {members.map(function (m) {
              return (
                <li key={m.userId} className="row" style={{ justifyContent: 'space-between', padding: '6px 0' }}>
                  <Link to={'/profile/' + m.userId}>{m.name}</Link>
                  <span className="muted" style={{ fontSize: 13 }}>
                    {m.role === 'organizer' ? 'Organizer' : 'Volunteer'} · {m.city}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Sections */}
      <div className="row" style={{ flexWrap: 'wrap', gap: 10 }}>
        <Link to={'/initiatives/' + i._id + '/updates'} className="btn btn-ghost btn-sm">
          Progress
        </Link>
        <Link to={'/initiatives/' + i._id + '/fundraising'} className="btn btn-ghost btn-sm">
          Fundraising
        </Link>
        {(data.isOrganizer || (membership && membership.status === 'approved')) && (
          <Link to={'/initiatives/' + i._id + '/discussion'} className="btn btn-ghost btn-sm">
            Discussion
          </Link>
        )}
        {user && !data.isOrganizer && (
          <button className="btn btn-danger btn-sm" onClick={function () { setReporting(true); }}>
            Report
          </button>
        )}
      </div>

      {reporting && (
        <ReportDialog
          targetType="initiative"
          targetId={i._id}
          label="this initiative"
          onClose={function () { setReporting(false); }}
        />
      )}
    </div>
  );
}
