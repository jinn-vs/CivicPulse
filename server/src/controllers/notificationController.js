/**
 * FILE:    civic_pulse/server/src/controllers/notificationController.js
 * MODULE:  Notifications
 * OWNER:   Member 2
 * PURPOSE: List notifications, mark as read
 */

const mongoose = require('mongoose');
const Notification = require('../models/Notification');

// GET /api/notifications?page=1&limit=15
async function listNotifications(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 15, 1), 50);

    // Always filtered by the logged-in user, so nobody can read another person's notifications.
    const filter = { user: req.user._id };

    const total = await Notification.countDocuments(filter);
    const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      notifications: notifications,
      unreadCount: unreadCount,
      page: page,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/notifications/:id/read
async function markAsRead(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid notification id' });
    }

    // The "user" in the filter means you can only update your own notification.
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json({ notification: notification });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/notifications/read-all
async function markAllAsRead(req, res, next) {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
}

module.exports = { listNotifications, markAsRead, markAllAsRead };