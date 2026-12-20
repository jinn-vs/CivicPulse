// FILE:    civic_pulse/client/src/pages/FundraisingPage.jsx
// MODULE:  Fundraising
// OWNER:   Member 1
// PURPOSE: Shows the ORGANIZER-REPORTED fundraising record for an initiative.
//          Reading is public. Only the organizer can set the goal and add
//          contribution/expense records. CivicPulse never handles money.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getInitiative } from '../api/initiatives';
import {
  getFundraising,
  setGoal,
  addContribution,
  deleteContribution,
  addExpense,
  deleteExpense,
} from '../api/fundraising';
import { apiError } from '../api/client';
import Spinner from '../components/Spinner';
import ImageUpload from '../components/ImageUpload';

function money(n) {
  return 'Rs ' + Number(n || 0).toLocaleString();
}

export default function FundraisingPage() {
  const { id } = useParams();
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [title, setTitle] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  // Forms
  const [goalForm, setGoalForm] = useState({ targetAmount: '', purpose: '', costBreakdown: '' });
  const [contribForm, setContribForm] = useState({ amount: '', donorName: '', donorDisplay: 'name', note: '' });
  const [expenseForm, setExpenseForm] = useState({ amount: '', purpose: '', receiptImage: '' });

  function reload() {
    setLoading(true);
    setError('');
    getInitiative(id)
      .then(function (d) {
        setIsOrganizer(d.isOrganizer);
        setTitle(d.initiative.title);
        return getFundraising(id);
      })
      .then(function (f) {
        setData(f);
        if (f.goal) {
          setGoalForm({
            targetAmount: String(f.goal.targetAmount || ''),
            purpose: f.goal.purpose || '',
            costBreakdown: f.goal.costBreakdown || '',
          });
        }
      })
      .catch(function (err) {
        setError(apiError(err).message);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  useEffect(reload, [id]);

  async function saveGoal(event) {
    event.preventDefault();
    setMsg('');
    try {
      await setGoal(id, {
        targetAmount: Number(goalForm.targetAmount),
        purpose: goalForm.purpose,
        costBreakdown: goalForm.costBreakdown,
      });
      reload();
    } catch (err) {
      setMsg(apiError(err).message);
    }
  }

  async function saveContribution(event) {
    event.preventDefault();
    setMsg('');
    try {
      await addContribution(id, {
        amount: Number(contribForm.amount),
        donorName: contribForm.donorName,
        donorDisplay: contribForm.donorDisplay,
        note: contribForm.note,
      });
      setContribForm({ amount: '', donorName: '', donorDisplay: 'name', note: '' });
      reload();
    } catch (err) {
      setMsg(apiError(err).message);
    }
  }

  async function saveExpense(event) {
    event.preventDefault();
    setMsg('');
    try {
      await addExpense(id, {
        amount: Number(expenseForm.amount),
        purpose: expenseForm.purpose,
        receiptImage: expenseForm.receiptImage.trim(),
      });
      setExpenseForm({ amount: '', purpose: '', receiptImage: '' });
      reload();
    } catch (err) {
      setMsg(apiError(err).message);
    }
  }

  async function removeContribution(cid) {
    try {
      await deleteContribution(id, cid);
      reload();
    } catch (err) {
      setMsg(apiError(err).message);
    }
  }

  async function removeExpense(eid) {
    try {
      await deleteExpense(id, eid);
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
          <h3>Could not load fundraising</h3>
          <p className="muted">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container page" style={{ maxWidth: 760 }}>
      <Link to={'/initiatives/' + id} className="muted" style={{ fontSize: 14 }}>
        ← Back to initiative
      </Link>
      <h1 style={{ fontSize: 28, marginTop: 12 }}>Fundraising</h1>
      <p className="muted" style={{ marginTop: -8 }}>{title}</p>

      {/* The required honesty disclaimer, always visible */}
      <div className="alert" style={{ background: 'var(--surface-soft)', color: 'var(--ink-muted)' }}>
        These figures are <strong style={{ color: 'var(--ink-heading)', fontWeight: 500 }}>organizer-reported</strong>.
        CivicPulse does not collect, hold or verify any money. Citizens arrange collection directly among themselves.
      </div>

      {msg && <div className="alert alert-error">{msg}</div>}

      {!data.enabled ? (
        <div className="empty-state">
          <h3>No fundraising goal yet</h3>
          <p className="muted">
            {isOrganizer ? 'Set a goal below to start keeping an organizer-reported record.' : 'The organizer has not added a fundraising goal.'}
          </p>
        </div>
      ) : (
        <>
          {/* Totals */}
          <div className="grid-2" style={{ marginTop: 16 }}>
            <div className="card">
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>Target</p>
              <h3 style={{ margin: '4px 0 0' }}>{money(data.goal.targetAmount)}</h3>
            </div>
            <div className="card">
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>Organizer-reported collected</p>
              <h3 style={{ margin: '4px 0 0' }}>{money(data.totals.collected)}</h3>
            </div>
            <div className="card">
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>Expenses recorded</p>
              <h3 style={{ margin: '4px 0 0' }}>{money(data.totals.spent)}</h3>
            </div>
            <div className="card">
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>Remaining to target</p>
              <h3 style={{ margin: '4px 0 0' }}>{money(data.totals.remainingToTarget)}</h3>
            </div>
          </div>

          {data.goal.purpose && (
            <p style={{ marginTop: 16 }}>
              <strong style={{ fontWeight: 500 }}>Purpose:</strong> {data.goal.purpose}
            </p>
          )}

          {/* Contributions */}
          <h3 style={{ marginTop: 24, fontSize: 18 }}>Contributions ({data.contributions.length})</h3>
          {data.contributions.length === 0 ? (
            <p className="muted">None recorded yet.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {data.contributions.map(function (c) {
                return (
                  <li key={c.id} className="row" style={{ justifyContent: 'space-between', borderBottom: '1px solid var(--hairline)', padding: '8px 0' }}>
                    <span>{money(c.amount)} <span className="muted">· {c.donor}</span>{c.note ? <span className="muted"> · {c.note}</span> : null}</span>
                    {isOrganizer && (
                      <button className="btn btn-danger btn-sm" onClick={function () { removeContribution(c.id); }}>Delete</button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {/* Expenses */}
          <h3 style={{ marginTop: 24, fontSize: 18 }}>Expenses ({data.expenses.length})</h3>
          {data.expenses.length === 0 ? (
            <p className="muted">None recorded yet.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {data.expenses.map(function (e) {
                return (
                  <li key={e.id} className="row" style={{ justifyContent: 'space-between', borderBottom: '1px solid var(--hairline)', padding: '8px 0' }}>
                    <span>{money(e.amount)} <span className="muted">· {e.purpose}</span>{e.receiptImage ? <span className="muted"> · <a href={e.receiptImage} target="_blank" rel="noreferrer">receipt</a></span> : null}</span>
                    {isOrganizer && (
                      <button className="btn btn-danger btn-sm" onClick={function () { removeExpense(e.id); }}>Delete</button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {/* Organizer forms */}
      {isOrganizer && (
        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: 22 }}>Organizer tools</h2>

          <form onSubmit={saveGoal} className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 18, marginTop: 0 }}>{data.enabled ? 'Update goal' : 'Set a goal'}</h3>
            <div className="field">
              <label>Target amount (PKR)</label>
              <input type="number" min="1" value={goalForm.targetAmount}
                onChange={function (e) { setGoalForm({ ...goalForm, targetAmount: e.target.value }); }} />
            </div>
            <div className="field">
              <label>Purpose</label>
              <input value={goalForm.purpose}
                onChange={function (e) { setGoalForm({ ...goalForm, purpose: e.target.value }); }} />
            </div>
            <div className="field">
              <label>Cost breakdown (optional)</label>
              <textarea value={goalForm.costBreakdown}
                onChange={function (e) { setGoalForm({ ...goalForm, costBreakdown: e.target.value }); }} />
            </div>
            <button type="submit" className="btn btn-primary">{data.enabled ? 'Save goal' : 'Create goal'}</button>
          </form>

          {data.enabled && (
            <>
              <form onSubmit={saveContribution} className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ fontSize: 18, marginTop: 0 }}>Add a contribution record</h3>
                <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
                  <div className="field" style={{ flex: 1 }}>
                    <label>Amount (PKR)</label>
                    <input type="number" min="1" value={contribForm.amount}
                      onChange={function (e) { setContribForm({ ...contribForm, amount: e.target.value }); }} />
                  </div>
                  <div className="field" style={{ flex: 1 }}>
                    <label>Donor name (optional)</label>
                    <input value={contribForm.donorName}
                      onChange={function (e) { setContribForm({ ...contribForm, donorName: e.target.value }); }} />
                  </div>
                </div>
                <label className="row" style={{ gap: 6, fontSize: 14, marginBottom: 12 }}>
                  <input type="checkbox" style={{ width: 'auto' }}
                    checked={contribForm.donorDisplay === 'anonymous'}
                    onChange={function (e) { setContribForm({ ...contribForm, donorDisplay: e.target.checked ? 'anonymous' : 'name' }); }} />
                  Show this donor as anonymous
                </label>
                <div className="field">
                  <label>Note (optional)</label>
                  <input value={contribForm.note}
                    onChange={function (e) { setContribForm({ ...contribForm, note: e.target.value }); }} />
                </div>
                <button type="submit" className="btn btn-primary">Add contribution</button>
              </form>

              <form onSubmit={saveExpense} className="card">
                <h3 style={{ fontSize: 18, marginTop: 0 }}>Add an expense record</h3>
                <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
                  <div className="field" style={{ flex: 1 }}>
                    <label>Amount (PKR)</label>
                    <input type="number" min="1" value={expenseForm.amount}
                      onChange={function (e) { setExpenseForm({ ...expenseForm, amount: e.target.value }); }} />
                  </div>
                  <div className="field" style={{ flex: 1 }}>
                    <label>Purpose</label>
                    <input value={expenseForm.purpose}
                      onChange={function (e) { setExpenseForm({ ...expenseForm, purpose: e.target.value }); }} />
                  </div>
                </div>
                <div className="field">
                  <ImageUpload
                    label="Receipt photo (optional)"
                    value={expenseForm.receiptImage}
                    onChange={function (url) { setExpenseForm({ ...expenseForm, receiptImage: url }); }}
                  />
                </div>
                <button type="submit" className="btn btn-primary">Add expense</button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}
