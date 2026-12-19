/**
 * FILE:    civic_pulse/server/src/middleware/auth.js
 * MODULE:  Security
 * OWNER:   Member 3
 * PURPOSE: Verifies JWT token and attaches the logged-in user to the request
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// "protect" is the guard. Put it before any route that needs a logged-in user.
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';

    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Please log in to continue' });
    }

    const token = header.slice(7);
    let payload;

    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({ message: 'Your session is invalid or has expired. Please log in again' });
    }

    // Always load the user from the database, never trust role data from the token.
    const user = await User.findById(payload.userId);

    if (!user) {
      return res.status(401).json({ message: 'This account no longer exists' });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'This account has been suspended' });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

// "optionalAuth" is for pages guests can also open.
// With a valid token req.user is set. Without one, the visitor is treated as a guest.
async function optionalAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';

    if (header.startsWith('Bearer ')) {
      try {
        const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
        const user = await User.findById(payload.userId);
        if (user && user.status === 'active') {
          req.user = user;
        }
      } catch (error) {
        // A bad or expired token is simply treated as a guest here.
      }
    }

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { protect, optionalAuth };
