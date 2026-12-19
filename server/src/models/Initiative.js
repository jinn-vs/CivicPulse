/**
 * FILE:    civic_pulse/server/src/models/Initiative.js
 * MODULE:  Initiatives
 * OWNER:   Member 4
 * PURPOSE: Initiative schema: title, category, area, status, resources, fundraising goal
 */

const mongoose = require('mongoose');

const CATEGORIES = ['cleanliness', 'environment', 'education', 'community-support', 'public-space', 'other'];
const STATUSES = ['planned', 'active', 'completed', 'cancelled'];

const initiativeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, enum: CATEGORIES, required: true },
    city: { type: String, required: true, trim: true, maxlength: 60 }, // city or area

    // Optional map pin
    location: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
    },

    coverImage: { type: String, default: '' }, // image link

    // What the initiative needs
    resources: {
      volunteersNeeded: { type: Number, default: 0, min: 0 },
      materials: { type: String, default: '', maxlength: 500 },
      skills: { type: [String], default: [] },
      estimatedBudget: { type: Number, default: 0, min: 0 }, // PKR
    },

    targetDate: { type: Date, default: null },
    status: { type: String, enum: STATUSES, default: 'planned' },

    // open = anyone can join, approval = organizer must accept the request
    joinMode: { type: String, enum: ['open', 'approval'], default: 'open' },

    // -------------------------------------------------------------------------
    // Fundraising GOAL (one goal per initiative, so it lives here on the
    // initiative itself). The actual contribution and expense records are stored
    // in their own collections (Contribution, Expense) because there can be many.
    //
    // CivicPulse NEVER collects or holds money. These are only the organizer's
    // own reported figures. Nothing here is verified by the platform.
    // -------------------------------------------------------------------------
    fundraising: {
      enabled: { type: Boolean, default: false }, // false until the organizer opens a goal
      targetAmount: { type: Number, default: 0, min: 0 }, // PKR
      purpose: { type: String, default: '', maxlength: 500 },
      costBreakdown: { type: String, default: '', maxlength: 1000 },
      startDate: { type: Date, default: null },
      endDate: { type: Date, default: null },
      // open = still collecting, closed = organizer stopped collecting
      status: { type: String, enum: ['open', 'closed'], default: 'open' },
    },

    // The organizer is whoever created the initiative
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // Number of approved members (including the organizer). Used for "most active" sorting.
    memberCount: { type: Number, default: 1 },

    // Set to true by an admin to hide the initiative from everyone
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

initiativeSchema.index({ category: 1, city: 1, status: 1 });
initiativeSchema.index({ createdAt: -1 });

const Initiative = mongoose.models.Initiative || mongoose.model('Initiative', initiativeSchema);

// Other files use these lists for validation
Initiative.CATEGORIES = CATEGORIES;
Initiative.STATUSES = STATUSES;

module.exports = Initiative;
