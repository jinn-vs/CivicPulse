// FILE:    civic_pulse/client/src/api/admin.js
// MODULE:  Moderation
// OWNER:   Member 4
// PURPOSE: Calls the admin-only endpoints.

import api from './client';

export async function getStats() {
  const res = await api.get('/admin/stats');
  return res.data.stats;
}

export async function listReports(params) {
  const res = await api.get('/admin/reports', { params });
  return res.data; // { reports, page, totalPages, total }
}

export async function reviewReport(id, body) {
  const res = await api.patch('/admin/reports/' + id, body);
  return res.data; // { report }
}

export async function setInitiativeVisibility(id, hide) {
  const res = await api.patch('/admin/initiatives/' + id + '/visibility', { hide });
  return res.data;
}

export async function setUserStatus(id, suspend) {
  const res = await api.patch('/admin/users/' + id + '/status', { suspend });
  return res.data;
}
