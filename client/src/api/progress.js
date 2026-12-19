// FILE:    civic_pulse/client/src/api/progress.js
// MODULE:  Progress
// OWNER:   Member 1
// PURPOSE: Calls the progress-update and completion endpoints.

import api from './client';

export async function listUpdates(initiativeId, params) {
  const res = await api.get('/initiatives/' + initiativeId + '/updates', { params });
  return res.data; // { updates, page, totalPages }
}

export async function createUpdate(initiativeId, body) {
  const res = await api.post('/initiatives/' + initiativeId + '/updates', body);
  return res.data; // { update }
}

export async function completeInitiative(initiativeId, body) {
  const res = await api.post('/initiatives/' + initiativeId + '/complete', body);
  return res.data; // { initiative, update }
}
