/**
 * FILE:    civic_pulse/server/src/models/AdminAction.js
 * MODULE:  Moderation
 * OWNER:   Member 4
 * PURPOSE: Log of important admin actions
 */

const mongoose = require('mongoose');

// A simple audit trail. Every time an admin hides something or suspends a user,
// we write one row here so there is a record of who did what.
const ACTIONS = [
  'hide-initiative',
  'unhide-initiative',
  'suspend-user',
  'reactivate-user',
  'review-report',
];

const adminActionSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, enum: ACTIONS, required: true },

    // What the action was about.
    targetType: { type: String, enum: ['initiative', 'user', 'report'], required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },

    note: { type: String, default: '', maxlength: 1000 },
  },
  { timestamps: true }
);

adminActionSchema.index({ createdAt: -1 });

const AdminAction = mongoose.models.AdminAction || mongoose.model('AdminAction', adminActionSchema);

AdminAction.ACTIONS = ACTIONS;

module.exports = AdminAction;
