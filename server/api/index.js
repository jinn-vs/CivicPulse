/**
 * FILE:    civic_pulse/server/api/index.js
 * MODULE:  Deployment
 * OWNER:   Member 4
 * PURPOSE: Vercel entry point, exports the Express app as a serverless function
 */

// Vercel does not call app.listen(). It just needs the app itself.
module.exports = require('../src/app');
