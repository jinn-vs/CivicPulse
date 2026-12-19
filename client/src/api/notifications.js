// FILE:    civic_pulse/client/src/api/notifications.js
// MODULE:  Notifications
// OWNER:   Member 2
// PURPOSE: Calls the notification endpoints.

import api from './client';

export async function listNotifications(params) {
  const res = await api.get('/notifications', { params });
  return res.data; // { notifications, unreadCount, page, totalPages }
}

export async function markAsRead(id) {
  const res = await api.patch('/notifications/' + id + '/read');
  return res.data;
}

export async function markAllAsRead() {
  const res = await api.patch('/notifications/read-all');
  return res.data;
}
