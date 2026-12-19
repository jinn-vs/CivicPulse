/**
 * FILE:    civic_pulse/server/src/routes/notificationRoutes.js
 * MODULE:  Notifications
 * OWNER:   Member 2
 * PURPOSE: URL paths for notifications
 */

const express = require('express');
const { listNotifications, markAsRead, markAllAsRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Every notification route needs a logged-in user
router.use(protect);

router.get('/', listNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);

module.exports = router;