// FILE:    civic_pulse/client/src/api/users.js
// MODULE:  Auth and Users
// OWNER:   Member 2
// PURPOSE: Calls the backend profile endpoints.

import api from './client';

export async function getProfile(id) {
  const res = await api.get('/users/' + id);
  return res.data.user; // profile object (phone only if allowed by privacy)
}

export async function updateMyProfile(changes) {
  const res = await api.put('/users/me', changes);
  return res.data.user;
}
