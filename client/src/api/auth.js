// FILE:    civic_pulse/client/src/api/auth.js
// MODULE:  Auth and Users
// OWNER:   Member 2
// PURPOSE: Functions that call the backend auth endpoints.

import api from './client';

// Each function returns response.data, so pages get a plain object back.
export async function registerUser(form) {
  const res = await api.post('/auth/register', form);
  return res.data; // { token, user }
}

export async function loginUser(email, password) {
  const res = await api.post('/auth/login', { email, password });
  return res.data; // { token, user }
}

export async function fetchMe() {
  const res = await api.get('/auth/me');
  return res.data.user; // { user }
}
