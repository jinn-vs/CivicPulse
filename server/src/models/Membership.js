/**
 * FILE:    civic_pulse/server/src/models/Membership.js
 * MODULE:  Volunteers
 * OWNER:   Member 4
 * PURPOSE: Links a user to an initiative: join or volunteer, approval status
 */

const mongoose = require('mongoose');

const membershipSchema = new mongoose.Schema(
  {
    initiative: { type: mongoose.Schema.Types.ObjectId, ref: 'Initiative', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['organizer', 'volunteer'], default: 'volunteer' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

// One user can have only ONE membership row per initiative.
// This is what stops duplicate joining, even if two clicks arrive together.
membershipSchema.index({ initiative: 1, user: 1 }, { unique: true });
membershipSchema.index({ user: 1 });

module.exports = mongoose.models.Membership || mongoose.model('Membership', membershipSchema);