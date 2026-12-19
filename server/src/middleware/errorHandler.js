/**
 * FILE:    civic_pulse/server/src/middleware/errorHandler.js
 * MODULE:  Backend Core
 * OWNER:   Member 3
 * PURPOSE: Central place that formats all errors, hides stack traces in production
 */

// Runs when no route matched the request (404).
function notFound(req, res, next) {
  res.status(404).json({ message: 'Route not found: ' + req.method + ' ' + req.originalUrl });
}

// Runs when any route calls next(error) or throws an error.
function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  // Log the real error on the server only.
  console.error(error.message);

  res.status(statusCode).json({
    message: statusCode === 500 && isProduction ? 'Something went wrong on the server' : error.message,
  });
}

module.exports = { notFound, errorHandler };
