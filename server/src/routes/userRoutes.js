/**
 * FILE:    civic_pulse/server/src/routes/userRoutes.js
 * MODULE:  Auth and Users
 * OWNER:   Member 2
 * PURPOSE: URL paths for user profiles and settings
 */

const express = require('express');
const { getProfile, updateMyProfile } = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.put('/me', protect, updateMyProfile);
router.get('/:id', optionalAuth, getProfile);

module.exports = router;
