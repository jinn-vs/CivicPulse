/**
 * FILE:    civic_pulse/server/src/models/ProgressUpdate.js
 * MODULE:  Progress
 * OWNER:   Member 4
 * PURPOSE: Progress timeline post with optional images
 */

const mongoose = require('mongoose');

const progressUpdateSchema = new mongoose.Schema(
  {
    initiative: { type: mongoose.Schema.Types.ObjectId, ref: 'Initiative', required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // "progress" = normal update, "completion" = the organizer marked the initiative completed
    type: { type: String, enum: ['progress', 'completion'], default: 'progress' },

    text: { type: String, required: true, trim: true, maxlength: 1000 },
    images: { type: [String], default: [] }, // image links, up to 4
  },
  { timestamps: true }
);

progressUpdateSchema.index({ initiative: 1, createdAt: -1 });

module.exports = mongoose.models.ProgressUpdate || mongoose.model('ProgressUpdate', progressUpdateSchema);