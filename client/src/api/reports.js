// FILE:    civic_pulse/client/src/api/reports.js
// MODULE:  Moderation
// OWNER:   Member 4
// PURPOSE: Calls the report endpoints.

import api from './client';

export async function createReport(body) {
  const res = await api.post('/reports', body);
  return res.data; // { report, message }
}

export async function myReports() {
  const res = await api.get('/reports/mine');
  return res.data; // { reports }
}
