// FILE:    civic_pulse/client/src/api/fundraising.js
// MODULE:  Fundraising
// OWNER:   Member 1
// PURPOSE: Calls the organizer-reported fundraising endpoints.

import api from './client';

export async function getFundraising(initiativeId) {
  const res = await api.get('/initiatives/' + initiativeId + '/fundraising');
  return res.data; // { enabled, goal, contributions, expenses, totals }
}

export async function setGoal(initiativeId, body) {
  const res = await api.put('/initiatives/' + initiativeId + '/fundraising', body);
  return res.data; // { fundraising }
}

export async function addContribution(initiativeId, body) {
  const res = await api.post('/initiatives/' + initiativeId + '/contributions', body);
  return res.data; // { contribution }
}

export async function deleteContribution(initiativeId, contributionId) {
  const res = await api.delete('/initiatives/' + initiativeId + '/contributions/' + contributionId);
  return res.data;
}

export async function addExpense(initiativeId, body) {
  const res = await api.post('/initiatives/' + initiativeId + '/expenses', body);
  return res.data; // { expense }
}

export async function deleteExpense(initiativeId, expenseId) {
  const res = await api.delete('/initiatives/' + initiativeId + '/expenses/' + expenseId);
  return res.data;
}
