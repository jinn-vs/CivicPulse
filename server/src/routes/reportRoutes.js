/**
 * FILE:    civic_pulse/server/src/routes/reportRoutes.js
 * MODULE:  Moderation
 * OWNER:   Member 4
 * PURPOSE: URL paths for submitting reports
 */

const express = require('express');
const { createReport, myReports } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// You must be logged in to report anything or to see your own reports.
router.use(protect);

router.post('/', createReport);
router.get('/mine', myReports);

module.exports = router;
