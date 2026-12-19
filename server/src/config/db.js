/**
 * FILE:    civic_pulse/server/src/config/db.js
 * MODULE:  Database
 * OWNER:   Member 4
 * PURPOSE: Connects to MongoDB Atlas with a reusable connection
 */

const mongoose = require('mongoose');

// Vercel runs the code as short "serverless" calls. We keep the connection
// in a global variable so each call reuses it instead of reconnecting.
const cache = global.mongooseCache || (global.mongooseCache = { connection: null, promise: null });

async function connectDB() {
  if (cache.connection) {
    return cache.connection;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Check your .env file.');
  }

  try {
    if (!cache.promise) {
      cache.promise = mongoose.connect(process.env.MONGODB_URI);
    }
    cache.connection = await cache.promise;
    return cache.connection;
  } catch (error) {
    cache.promise = null; // allow a retry on the next request
    throw error;
  }
}

module.exports = connectDB;
