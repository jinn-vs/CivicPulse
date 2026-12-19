/**
 * FILE:    civic_pulse/server/src/controllers/updateController.js
 * MODULE:  Progress
 * OWNER:   Member 3
 * PURPOSE: Post progress updates, mark initiative completed
 */

const mongoose = require('mongoose');
const Initiative = require('../models/Initiative');
const ProgressUpdate = require('../models/ProgressUpdate');
const { notifyInitiativeMembers } = require('../utils/notify');
const { asString } = require('../utils/queryHelpers');

// Checks an optional list of image links (up to 4).
function parseImages(input) {
  if (input === undefined) {
    return { value: [] };
  }

  const isValid =
    Array.isArray(input) &&
    input.length <= 4 &&
    input.every(function (link) {
      return typeof link === 'string' && link.trim().length <= 500 && /^https?:\/\//.test(link.trim());
    });

  if (!isValid) {
    return { error: 'Images must be a list of up to 4 http(s) links' };
  }

  return {
    value: input.map(function (link) {
      return link.trim();
    }),
  };
}

// Loads an initiative that the logged-in user organizes.
// Returns { error } or { initiative }.
async function loadMyInitiative(initiativeId, user) {
  if (!mongoose.isValidObjectId(initiativeId)) {
    return { error: { status: 400, message: 'Invalid initiative id' } };
  }

  const initiative = await Initiative.findById(initiativeId);
  if (!initiative) {
    return { error: { status: 404, message: 'Initiative not found' } };
  }
  if (!initiative.organizer.equals(user._id)) {
    return { error: { status: 403, message: 'Only the organizer can do this' } };
  }
  if (initiative.isHidden) {
    return { error: { status: 403, message: 'This initiative has been hidden by a moderator' } };
  }

  return { initiative: initiative };
}

// Validates text + images shared by "post update" and "mark completed".
function parseUpdateBody(body, minTextLength) {
  const data = body || {};
  const errors = {};

  const text = asString(data.text);
  if (text.length < minTextLength || text.length > 1000) {
    errors.text = 'Text must be between ' + minTextLength + ' and 1000 characters';
  }

  const images = parseImages(data.images);
  if (images.error) {
    errors.images = images.error;
  }

  return { errors: errors, text: text, images: images.value };
}

// POST /api/initiatives/:id/updates  (organizer only)
async function createUpdate(req, res, next) {
  try {
    const access = await loadMyInitiative(req.params.id, req.user);
    if (access.error) {
      return res.status(access.error.status).json({ message: access.error.message });
    }
    const initiative = access.initiative;

    if (initiative.status === 'completed' || initiative.status === 'cancelled') {
      return res.status(400).json({ message: 'Updates cannot be added to a closed initiative' });
    }

    const parsed = parseUpdateBody(req.body, 5);
    if (Object.keys(parsed.errors).length > 0) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: parsed.errors });
    }

    const update = await ProgressUpdate.create({
      initiative: initiative._id,
      author: req.user._id,
      type: 'progress',
      text: parsed.text,
      images: parsed.images,
    });

    await notifyInitiativeMembers(
      initiative,
      req.user._id,
      'progress-update',
      'New progress update in "' + initiative.title + '"'
    );

    res.status(201).json({ update: update });
  } catch (error) {
    next(error);
  }
}

// POST /api/initiatives/:id/complete  (organizer only)
// Marks the initiative as completed and saves a completion note with optional images.
// This is the organizer's own claim. CivicPulse does not verify the real-world result.
async function completeInitiative(req, res, next) {
  try {
    const access = await loadMyInitiative(req.params.id, req.user);
    if (access.error) {
      return res.status(access.error.status).json({ message: access.error.message });
    }
    const initiative = access.initiative;

    if (initiative.status === 'completed') {
      return res.status(400).json({ message: 'This initiative is already marked as completed' });
    }
    if (initiative.status === 'cancelled') {
      return res.status(400).json({ message: 'A cancelled initiative cannot be completed' });
    }

    const parsed = parseUpdateBody(req.body, 10);
    if (Object.keys(parsed.errors).length > 0) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: parsed.errors });
    }

    initiative.status = 'completed';
    await initiative.save();

    const update = await ProgressUpdate.create({
      initiative: initiative._id,
      author: req.user._id,
      type: 'completion',
      text: parsed.text,
      images: parsed.images,
    });

    await notifyInitiativeMembers(
      initiative,
      req.user._id,
      'progress-update',
      'The organizer marked "' + initiative.title + '" as completed'
    );

    res.status(201).json({ initiative: initiative, update: update });
  } catch (error) {
    next(error);
  }
}

// GET /api/initiatives/:id/updates?page=1  (public timeline, newest first)
async function listUpdates(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid initiative id' });
    }

    const initiative = await Initiative.findById(req.params.id);
    if (!initiative) {
      return res.status(404).json({ message: 'Initiative not found' });
    }

    // Hidden initiatives are visible only to the organizer and admins.
    const viewer = req.user;
    const isOrganizer = Boolean(viewer) && initiative.organizer.equals(viewer._id);
    const isAdmin = Boolean(viewer) && viewer.role === 'admin';
    if (initiative.isHidden && !isOrganizer && !isAdmin) {
      return res.status(404).json({ message: 'Initiative not found' });
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 30);

    const total = await ProgressUpdate.countDocuments({ initiative: initiative._id });
    const updates = await ProgressUpdate.find({ initiative: initiative._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', 'name');

    res.json({
      updates: updates,
      page: page,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { createUpdate, completeInitiative, listUpdates };