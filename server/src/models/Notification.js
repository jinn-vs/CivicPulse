/**
 * FILE:    civic_pulse/server/src/models/Notification.js
 * MODULE:  Notifications
 * OWNER:   Member 4
 * PURPOSE: In-app notification with read or unread flag
 */

const mongoose = require('mongoose');

const TYPES = [
  'join-approved',
  'join-rejected',
  'announcement',
  'task-assigned',
  'task-updated',
  'progress-update',
  'message',
];

const notificationSchema = new mongoose.Schema(
  {
    // The person who receives this notification
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: TYPES, required: true },
    message: { type: String, required: true, maxlength: 200 },

    // Frontend page to open when the notification is clicked, e.g. /initiatives/<id>
    link: { type: String, default: '', maxlength: 200 },

    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, createdAt: -1 });

const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

Notification.TYPES = TYPES;

module.exports = Notification;