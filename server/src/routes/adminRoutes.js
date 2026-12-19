/**
 * FILE:    civic_pulse/server/src/routes/adminRoutes.js
 * MODULE:  Moderation
 * OWNER:   Member 4
 * PURPOSE: URL paths for admin only, protected by role check
 */

const express = require('express');
const {
  getStats,
  listReports,
  reviewReport,
  setInitiativeVisibility,
  setUserStatus,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');

const router = express.Router();

// EVERY admin route needs a logged-in user who is also an admin.
// This is the real security. Hiding the admin link in React is not enough.
router.use(protect, requireRole('admin'));

router.get('/stats', getStats);
router.get('/reports', listReports);
router.patch('/reports/:id', reviewReport);
router.patch('/initiatives/:id/visibility', setInitiativeVisibility);
router.patch('/users/:id/status', setUserStatus);

module.exports = router;
