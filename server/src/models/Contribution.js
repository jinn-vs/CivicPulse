/**
 * FILE:    civic_pulse/server/src/models/Contribution.js
 * MODULE:  Fundraising
 * OWNER:   Member 4
 * PURPOSE: Organizer-reported collection record, not platform money
 */

const mongoose = require('mongoose');

// IMPORTANT: CivicPulse never touches money. This is only a note the ORGANIZER
// types in after they have confirmed a contribution with the donor directly,
// outside the platform. We store no bank details and no donor contact details.
const contributionSchema = new mongoose.Schema(
  {
    initiative: { type: mongoose.Schema.Types.ObjectId, ref: 'Initiative', required: true },

    amount: { type: Number, required: true, min: 1 }, // PKR

    // When the organizer says the money was collected (not when it was typed in).
    date: { type: Date, default: Date.now },

    note: { type: String, default: '', trim: true, maxlength: 300 },

    // The donor may ask to stay anonymous. "name" shows donorName, "anonymous" hides it.
    donorDisplay: { type: String, enum: ['name', 'anonymous'], default: 'name' },

    // Just a label the organizer types, NOT a user account and NOT a contact detail.
    donorName: { type: String, default: '', trim: true, maxlength: 60 },

    // Which organizer entered this record. Comes from the login token, never the body.
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

contributionSchema.index({ initiative: 1, date: -1 });

module.exports = mongoose.models.Contribution || mongoose.model('Contribution', contributionSchema);
