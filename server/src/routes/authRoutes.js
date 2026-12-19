/**
 * FILE:    civic_pulse/server/src/routes/authRoutes.js
 * MODULE:  Auth and Users
 * OWNER:   Member 2
 * PURPOSE: URL paths for register, login, me
 */

const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

module.exports = router;
