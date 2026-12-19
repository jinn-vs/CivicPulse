/**
 * FILE:    civic_pulse/server/src/models/Message.js
 * MODULE:  Discussion
 * OWNER:   Member 4
 * PURPOSE: Initiative chat message schema, sender comes from the token
 */

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    initiative: { type: mongoose.Schema.Types.ObjectId, ref: 'Initiative', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },

    // Only the organizer can post announcements
    isAnnouncement: { type: Boolean, default: false },

    // Used later by moderation to hide a reported message
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

messageSchema.index({ initiative: 1, _id: -1 });

module.exports = mongoose.models.Message || mongoose.model('Message', messageSchema);