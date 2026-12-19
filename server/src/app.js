/**
 * FILE:    civic_pulse/server/src/app.js
 * MODULE:  Backend Core
 * OWNER:   Member 3
 * PURPOSE: Builds the Express app: middleware, CORS, routes, error handler
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const initiativeRoutes = require('./routes/initiativeRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const reportRoutes = require('./routes/reportRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// CORS: which website addresses are allowed to call this API.
// CLIENT_URL can hold more than one address, separated by commas.
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(function (url) {
    return url.trim();
  })
  .filter(Boolean);

// We are "in development" unless NODE_ENV is set to production (Vercel sets it).
const isDevelopment = process.env.NODE_ENV !== 'production';

// We decide per-request so we can also allow SAME-ORIGIN automatically. That is
// needed when the frontend and the API are served from the same domain on Vercel
// (single-project deploy) — there is then no cross-origin call and no CORS worry.
app.use(
  cors(function (req, callback) {
    const origin = req.header('Origin');
    let allowed = false;

    if (!origin) {
      allowed = true; // tools like Postman, or same-origin requests with no Origin header
    } else if (allowedOrigins.includes(origin)) {
      allowed = true; // addresses listed in CLIENT_URL
    } else if (isDevelopment && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
      allowed = true; // any localhost port while developing
    } else {
      // Same-origin: the request's own host matches the Origin's host.
      try {
        if (req.headers.host && new URL(origin).host === req.headers.host) {
          allowed = true;
        }
      } catch (error) {
        allowed = false;
      }
    }

    callback(null, { origin: allowed });
  })
);

// Lets us read JSON sent in the request body (limited to 1 MB).
app.use(express.json({ limit: '1mb' }));

// Make sure the database is connected before any /api route runs.
app.use('/api', async function (req, res, next) {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Health check: reports the REAL database connection state.
// mongoose.connection.readyState === 1 means "connected".
app.get('/api/health', function (req, res) {
  res.json({
    status: 'ok',
    app: 'CivicPulse API',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    time: new Date().toISOString(),
  });
});

// Feature routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/initiatives', initiativeRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
