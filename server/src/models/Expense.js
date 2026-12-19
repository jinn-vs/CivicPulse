/**
 * FILE:    civic_pulse/server/src/models/Expense.js
 * MODULE:  Fundraising
 * OWNER:   Member 4
 * PURPOSE: Organizer-entered expense record with optional receipt
 */

const mongoose = require('mongoose');

// Also organizer-reported. It records how collected money was spent, again
// entered by hand by the organizer. CivicPulse does not verify any of this.
const expenseSchema = new mongoose.Schema(
  {
    initiative: { type: mongoose.Schema.Types.ObjectId, ref: 'Initiative', required: true },

    amount: { type: Number, required: true, min: 1 }, // PKR

    purpose: { type: String, required: true, trim: true, maxlength: 300 },

    date: { type: Date, default: Date.now },

    // Optional receipt/photo. We store only a link (http/https), never the file itself,
    // so the free database stays small. The image lives on the image host (Cloudinary).
    receiptImage: { type: String, default: '', trim: true, maxlength: 500 },

    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

expenseSchema.index({ initiative: 1, date: -1 });

module.exports = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);
