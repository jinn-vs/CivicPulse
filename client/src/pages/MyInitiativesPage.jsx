// FILE:    civic_pulse/client/src/pages/MyInitiativesPage.jsx
// MODULE:  Initiatives
// OWNER:   Member 1
// PURPOSE: The initiatives I organize and the ones I have joined.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { apiError } from '../api/client';
import InitiativeCard from '../components/InitiativeCard';
import Spinner from '../components/Spinner';

export default function MyInitiativesPage() {
  const [data, setData] = useState({ organized: [], joined: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(function () {
    api
      .get('/initiatives/mine')
      .then(function (res) {
        setData(res.data);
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
  if (error) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <p className="eyebrow">My initiatives</p>
          <h1 style={{ fontSize: 28, margin: 0 }}>Your initiatives</h1>
        </div>
        <Link to="/initiatives/new" className="btn btn-primary">Start an initiative</Link>
      </div>

      <h2 style={{ fontSize: 22, marginTop: 28 }}>Organized by you</h2>
      {data.organized.length === 0 ? (
        <p className="muted">You have not created any initiatives yet.</p>
      ) : (
        <div className="grid-2">
          {data.organized.map(function (i) {
            return <InitiativeCard key={i._id} initiative={i} />;
          })}
        </div>
      )}

      <h2 style={{ fontSize: 22, marginTop: 32 }}>Joined as a volunteer</h2>
      {data.joined.length === 0 ? (
        <p className="muted">You have not joined any initiatives yet.</p>
      ) : (
        <div className="grid-2">
          {data.joined.map(function (i) {
            return <InitiativeCard key={i._id} initiative={i} />;
          })}
        </div>
      )}
    </div>
  );
}
