// FILE:    civic_pulse/client/src/pages/ExplorePage.jsx
// MODULE:  Initiatives
// OWNER:   Member 1
// PURPOSE: Browse initiatives with search, filters, sorting and pagination.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listInitiatives } from '../api/initiatives';
import { apiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES, STATUSES } from '../constants';
import InitiativeCard from '../components/InitiativeCard';
import Spinner from '../components/Spinner';

export default function ExplorePage() {
  const { user } = useAuth();

  // Text inputs that are only applied when the user presses "Search".
  const [qInput, setQInput] = useState('');
  const [cityInput, setCityInput] = useState('');

  // The filters actually sent to the backend.
  const [filters, setFilters] = useState({ q: '', city: '', category: '', status: '', sort: 'newest', page: 1 });

  const [data, setData] = useState({ initiatives: [], page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Re-fetch whenever the applied filters change.
  useEffect(
    function () {
      setLoading(true);
      setError('');
      listInitiatives(filters)
        .then(function (result) {
          setData(result);
        })
        .catch(function (err) {
          setError(apiError(err).message);
        })
        .finally(function () {
          setLoading(false);
        });
    },
    [filters]
  );

  // Pressing "Search" applies the text inputs and resets to page 1.
  function handleSearch(event) {
    event.preventDefault();
    setFilters(function (old) {
      return { ...old, q: qInput.trim(), city: cityInput.trim(), page: 1 };
    });
  }

  // Dropdowns apply immediately.
  function setFilter(name, value) {
    setFilters(function (old) {
      return { ...old, [name]: value, page: 1 };
    });
  }

  function goToPage(page) {
    setFilters(function (old) {
      return { ...old, page: page };
    });
  }

  return (
    <div className="container page">
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p className="eyebrow">Explore</p>
          <h1 style={{ fontSize: 32, margin: 0 }}>Community initiatives</h1>
        </div>
        {user && (
          <Link to="/initiatives/new" className="btn btn-primary">
            Start an initiative
          </Link>
        )}
      </div>

      {/* Filter bar */}
      <form onSubmit={handleSearch} style={{ margin: '24px 0' }}>
        <div className="row" style={{ flexWrap: 'wrap', gap: 12 }}>
          <input
            placeholder="Search by title or keyword"
            value={qInput}
            onChange={function (e) {
              setQInput(e.target.value);
            }}
            style={{ flex: '1 1 220px' }}
          />
          <input
            placeholder="City or area"
            value={cityInput}
            onChange={function (e) {
              setCityInput(e.target.value);
            }}
            style={{ flex: '1 1 160px' }}
          />
          <button type="submit" className="btn btn-ghost">
            Search
          </button>
        </div>

        <div className="row" style={{ flexWrap: 'wrap', gap: 12, marginTop: 12 }}>
          <select
            value={filters.category}
            onChange={function (e) {
              setFilter('category', e.target.value);
            }}
          >
            <option value="">All categories</option>
            {CATEGORIES.map(function (c) {
              return (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              );
            })}
          </select>

          <select
            value={filters.status}
            onChange={function (e) {
              setFilter('status', e.target.value);
            }}
          >
            <option value="">Any status</option>
            {STATUSES.map(function (s) {
              return (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              );
            })}
          </select>

          <select
            value={filters.sort}
            onChange={function (e) {
              setFilter('sort', e.target.value);
            }}
          >
            <option value="newest">Newest</option>
            <option value="active">Most active</option>
          </select>
        </div>
      </form>

      {/* Results */}
      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : data.initiatives.length === 0 ? (
        <div className="empty-state">
          <h3>No initiatives found</h3>
          <p className="muted">Try a different search, or start the first one in your area.</p>
          {user && (
            <Link to="/initiatives/new" className="btn btn-outline" style={{ marginTop: 12 }}>
              Start an initiative
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="grid-2">
            {data.initiatives.map(function (initiative) {
              return <InitiativeCard key={initiative._id} initiative={initiative} />;
            })}
          </div>

          {/* Pagination */}
          {data.totalPages > 1 && (
            <div className="row" style={{ justifyContent: 'center', gap: 16, marginTop: 32 }}>
              <button
                className="btn btn-ghost btn-sm"
                disabled={data.page <= 1}
                onClick={function () {
                  goToPage(data.page - 1);
                }}
              >
                ← Previous
              </button>
              <span className="muted" style={{ fontSize: 14 }}>
                Page {data.page} of {data.totalPages}
              </span>
              <button
                className="btn btn-ghost btn-sm"
                disabled={data.page >= data.totalPages}
                onClick={function () {
                  goToPage(data.page + 1);
                }}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
