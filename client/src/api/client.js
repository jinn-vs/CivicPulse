// FILE:    civic_pulse/client/src/api/client.js
// MODULE:  Frontend Core
// OWNER:   Member 1
// PURPOSE: One axios instance for the whole app. Adds the login token to every
//          request and keeps the backend address in one place.

import axios from 'axios';

// Where the backend lives.
// - Local development: http://localhost:5000/api
// - Single-project Vercel deploy: "/api" (same domain, so no CORS at all)
// - You can override with VITE_API_URL (e.g. a separate backend URL + /api).
const baseURL =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

const api = axios.create({ baseURL });

// The key we use in the browser's localStorage to remember the token.
export const TOKEN_KEY = 'civicpulse_token';

// Before every request, attach the token (if we have one) as a Bearer header.
api.interceptors.request.use(function (config) {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

// Turns any axios error into a friendly { message, errors } object for pages.
export function apiError(err) {
  // No response means the request never reached the server
  // (backend not running, wrong port, or blocked by CORS).
  if (!err.response) {
    return {
      message: 'Could not reach the server. Make sure the backend is running on http://localhost:5000.',
      errors: {},
    };
  }
  const data = err.response.data || {};
  return {
    message: data.message || 'Something went wrong. Please try again.',
    errors: data.errors || {},
  };
}

export default api;
