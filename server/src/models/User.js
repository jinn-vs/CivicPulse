/**
 * FILE:    civic_pulse/server/src/models/User.js
 * MODULE:  Auth and Users
 * OWNER:   Member 4
 * PURPOSE: User schema: name, email, phone with privacy setting, role, status
 */

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true }, // stored as +923XXXXXXXXX
    passwordHash: { type: String, required: true }, // never the real password
    city: { type: String, required: true, trim: true, maxlength: 60 },
    bio: { type: String, default: '', maxlength: 300 },
    skills: { type: [String], default: [] },
    profilePicture: { type: String, default: '' },

    // Who can see the phone number. Private by default.
    phonePrivacy: { type: String, enum: ['private', 'members', 'public'], default: 'private' },

    // "organizer" is not stored here. The creator of an initiative is its organizer.
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
  },
  { timestamps: true }
);

// Whenever a user is converted to JSON for a response, remove the password hash.
userSchema.set('toJSON', {
  transform: function (doc, ret) {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

// The "mongoose.models.User ||" part avoids an error when the file reloads.
module.exports = mongoose.models.User || mongoose.model('User', userSchema);
