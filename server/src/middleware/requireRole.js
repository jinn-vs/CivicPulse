/**
 * FILE:    civic_pulse/server/src/middleware/requireRole.js
 * MODULE:  Security
 * OWNER:   Member 3
 * PURPOSE: Allows a route only for given roles such as admin
 */

// Example: router.get('/stats', protect, requireRole('admin'), getStats)
// It must come AFTER "protect", because it reads req.user.
function requireRole(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to do this' });
    }
    next();
  };
}

module.exports = { requireRole };
