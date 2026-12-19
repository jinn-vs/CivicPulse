// FILE:    civic_pulse/client/src/api/initiatives.js
// MODULE:  Initiatives
// OWNER:   Member 1
// PURPOSE: Calls the backend initiative and membership endpoints.

import api from './client';

// ---- Initiatives ----
export async function listInitiatives(params) {
  const res = await api.get('/initiatives', { params });
  return res.data; // { initiatives, page, totalPages, total }
}

export async function getInitiative(id) {
  const res = await api.get('/initiatives/' + id);
  return res.data; // { initiative, isOrganizer, myMembership }
}

export async function createInitiative(body) {
  const res = await api.post('/initiatives', body);
  return res.data; // { initiative }
}

export async function updateInitiative(id, body) {
  const res = await api.put('/initiatives/' + id, body);
  return res.data; // { initiative }
}

export async function findSimilar(params) {
  const res = await api.get('/initiatives/similar', { params });
  return res.data; // { initiatives }
}

// ---- Membership (join / leave / members) ----
export async function joinInitiative(id) {
  const res = await api.post('/initiatives/' + id + '/join');
  return res.data; // { status, message }
}

export async function leaveInitiative(id) {
  const res = await api.delete('/initiatives/' + id + '/join');
  return res.data; // { message }
}

export async function listMembers(id, params) {
  const res = await api.get('/initiatives/' + id + '/members', { params });
  return res.data; // { members }
}
