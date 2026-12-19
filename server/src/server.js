/**
 * FILE:    civic_pulse/server/src/server.js
 * MODULE:  Backend Core
 * OWNER:   Member 3
 * PURPOSE: Starts the local server after the database connects
 */

require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(function () {
    console.log('MongoDB connected');
    app.listen(PORT, function () {
      console.log('Server running on http://localhost:' + PORT);
    });
  })
  .catch(function (error) {
    console.error('MongoDB connection failed: ' + error.message);
    process.exit(1);
  });
