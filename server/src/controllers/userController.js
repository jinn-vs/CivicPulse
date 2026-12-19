/**
 * FILE:    civic_pulse/server/src/controllers/userController.js
 * MODULE:  Auth and Users
 * OWNER:   Member 2
 * PURPOSE: Profile view and edit, phone privacy logic
 */

const mongoose = require('mongoose');
const User = require('../models/User');

// Decides if the viewer may see the owner's phone number.
// viewer is undefined when the visitor is a guest.
function canSeePhone(owner, viewer) {
  if (owner.phonePrivacy === 'public') {
    return true;
  }
  if (!viewer) {
    return false; // guests only see public numbers
  }
  if (viewer._id.equals(owner._id)) {
    return true; // owners always see their own number
  }
  return owner.phonePrivacy === 'members'; // any logged-in member
}

// Builds the safe version of a user for the response.
// We add fields one by one, so private data can never leak by accident.
function toProfile(owner, viewer) {
  const isMe = Boolean(viewer) && viewer._id.equals(owner._id);

  const profile = {
    id: owner._id,
    name: owner.name,
    city: owner.city,
    bio: owner.bio,
    skills: owner.skills,
    profilePicture: owner.profilePicture,
    createdAt: owner.createdAt,
    isMe: isMe,
  };

  if (canSeePhone(owner, viewer)) {
    profile.phone = owner.phone;
  }

  // Email and privacy setting are only for the owner.
  if (isMe) {
    profile.email = owner.email;
    profile.phonePrivacy = owner.phonePrivacy;
    profile.role = owner.role;
  }

  return profile;
}

// GET /api/users/:id  (guests allowed)
async function getProfile(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    const owner = await User.findById(req.params.id);
    if (!owner || owner.status === 'suspended') {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: toProfile(owner, req.user) });
  } catch (error) {
    next(error);
  }
}

// PUT /api/users/me  (needs login)
async function updateMyProfile(req, res, next) {
  try {
    const body = req.body || {};
    const errors = {};
    const changes = {};

    // Only these fields can be changed. Anything else in the body is ignored.
    if (body.name !== undefined) {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (name.length < 2 || name.length > 60) {
        errors.name = 'Name must be between 2 and 60 characters';
      } else {
        changes.name = name;
      }
    }

    if (body.city !== undefined) {
      const city = typeof body.city === 'string' ? body.city.trim() : '';
      if (city.length < 2 || city.length > 60) {
        errors.city = 'City must be between 2 and 60 characters';
      } else {
        changes.city = city;
      }
    }

    if (body.bio !== undefined) {
      const bio = typeof body.bio === 'string' ? body.bio.trim() : null;
      if (bio === null || bio.length > 300) {
        errors.bio = 'Bio must be text of at most 300 characters';
      } else {
        changes.bio = bio;
      }
    }

    if (body.skills !== undefined) {
      const skills = body.skills;
      const skillsAreValid =
        Array.isArray(skills) &&
        skills.length <= 10 &&
        skills.every(function (skill) {
          return typeof skill === 'string' && skill.trim().length > 0 && skill.trim().length <= 30;
        });
      if (!skillsAreValid) {
        errors.skills = 'Skills must be a list of up to 10 items, each up to 30 characters';
      } else {
        changes.skills = skills.map(function (skill) {
          return skill.trim();
        });
      }
    }

    if (body.profilePicture !== undefined) {
      const picture = typeof body.profilePicture === 'string' ? body.profilePicture.trim() : null;
      if (picture === null || picture.length > 500 || (picture !== '' && !/^https?:\/\//.test(picture))) {
        errors.profilePicture = 'Profile picture must be an http(s) link';
      } else {
        changes.profilePicture = picture;
      }
    }

    if (body.phonePrivacy !== undefined) {
      if (!['private', 'members', 'public'].includes(body.phonePrivacy)) {
        errors.phonePrivacy = 'Phone privacy must be private, members or public';
      } else {
        changes.phonePrivacy = body.phonePrivacy;
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: errors });
    }

    // req.user comes from the login token, so a user can only edit themselves.
    const updated = await User.findByIdAndUpdate(req.user._id, changes, { new: true });

    res.json({ user: toProfile(updated, updated) });
  } catch (error) {
    next(error);
  }
}

module.exports = { getProfile, updateMyProfile };
