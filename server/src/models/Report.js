/**
 * FILE:    civic_pulse/server/src/models/Report.js
 * MODULE:  Moderation
 * OWNER:   Member 4
 * PURPOSE: Report against an initiative, user, message or fundraising record
 */

const mongoose = require('mongoose');

// What kind of thing is being reported. "fundraising" means a suspicious
// campaign, and its targetId is the initiative that owns the campaign.
const TARGET_TYPES = ['initiative', 'user', 'message', 'fundraising'];

// Short reason chosen from a list, plus optional free-text details.
const REASONS = ['spam', 'scam', 'inappropriate', 'harassment', 'misinformation', 'other'];

// Where an admin can move the report to.
const STATUSES = ['pending', 'reviewed', 'resolved', 'rejected'];

const reportSchema = new mongoose.Schema(
  {
    // Who sent the report. Comes from the login token, never the body.
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    targetType: { type: String, enum: TARGET_TYPES, required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },

    reason: { type: String, enum: REASONS, required: true },
    details: { type: String, default: '', trim: true, maxlength: 1000 },

    status: { type: String, enum: STATUSES, default: 'pending' },

    // Filled in when an admin reviews it.
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    adminNote: { type: String, default: '', maxlength: 1000 },
  },
  { timestamps: true }
);

// For the admin list (newest pending first) and for the duplicate check.
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ reporter: 1, targetType: 1, targetId: 1 });

const Report = mongoose.models.Report || mongoose.model('Report', reportSchema);

Report.TARGET_TYPES = TARGET_TYPES;
Report.REASONS = REASONS;
Report.STATUSES = STATUSES;

module.exports = Report;
