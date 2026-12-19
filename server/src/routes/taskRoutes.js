/**
 * FILE:    civic_pulse/server/src/routes/taskRoutes.js
 * MODULE:  Volunteers
 * OWNER:   Member 3
 * PURPOSE: URL path for the logged-in user's own assigned tasks
 */

const express = require('express');
const { myTasks } = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/mine', protect, myTasks);

module.exports = router;