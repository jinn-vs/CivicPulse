// FILE:    civic_pulse/client/src/api/discussion.js
// MODULE:  Discussion
// OWNER:   Member 1
// PURPOSE: Calls the initiative discussion endpoints (used with polling).

import api from './client';

// params can include: after (newest-only), before (older), limit
export async function listMessages(initiativeId, params) {
  const res = await api.get('/initiatives/' + initiativeId + '/messages', { params });
  return res.data; // { messages, hasMore }
}

export async function sendMessage(initiativeId, body) {
  const res = await api.post('/initiatives/' + initiativeId + '/messages', body);
  return res.data; // { message }
}
