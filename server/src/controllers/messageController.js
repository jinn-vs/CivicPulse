/**
 * FILE:    civic_pulse/server/src/controllers/messageController.js
 * MODULE:  Discussion
 * OWNER:   Member 3
 * PURPOSE: Send and fetch initiative messages for polling
 */

const mongoose = require('mongoose');
const Initiative = require('../models/Initiative');
const Membership = require('../models/Membership');
const Message = require('../models/Message');
const { notifyInitiativeMembers } = require('../utils/notify');
const { asString } = require('../utils/queryHelpers');

// Checks that the initiative exists and the user is allowed in its discussion.
// Returns { error } or { initiative, isOrganizer }.
async function checkDiscussionAccess(initiativeId, user) {
  if (!mongoose.isValidObjectId(initiativeId)) {
    return { error: { status: 400, message: 'Invalid initiative id' } };
  }

  const initiative = await Initiative.findById(initiativeId);
  if (!initiative || initiative.isHidden) {
    return { error: { status: 404, message: 'Initiative not found' } };
  }

  const isOrganizer = initiative.organizer.equals(user._id);
  if (!isOrganizer) {
    const membership = await Membership.findOne({ initiative: initiative._id, user: user._id, status: 'approved' });
    if (!membership) {
      return { error: { status: 403, message: 'Only members of this initiative can use its discussion' } };
    }
  }

  return { initiative: initiative, isOrganizer: isOrganizer };
}

// Turns a database message into the safe shape we send to the frontend.
function formatMessage(message, viewerId) {
  const sender = message.sender;
  return {
    id: message._id,
    text: message.text,
    isAnnouncement: message.isAnnouncement,
    createdAt: message.createdAt,
    sender: sender
      ? { id: sender._id, name: sender.name, profilePicture: sender.profilePicture }
      : { id: null, name: 'Deleted user', profilePicture: '' },
    isMine: Boolean(sender) && sender._id.equals(viewerId),
  };
}

// GET /api/initiatives/:id/messages
//   (no query)     -> the latest messages
//   ?after=<id>    -> only messages newer than that id (this is what polling uses)
//   ?before=<id>   -> older messages (for a "load earlier" button)
//   ?limit=30      -> how many (1 to 50)
async function listMessages(req, res, next) {
  try {
    const access = await checkDiscussionAccess(req.params.id, req.user);
    if (access.error) {
      return res.status(access.error.status).json({ message: access.error.message });
    }

    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 30, 1), 50);
    const after = asString(req.query.after);
    const before = asString(req.query.before);

    if ((after && !mongoose.isValidObjectId(after)) || (before && !mongoose.isValidObjectId(before))) {
      return res.status(400).json({ message: 'Invalid message id' });
    }

    const filter = { initiative: access.initiative._id, isHidden: false };
    let messages;
    let hasMore = false;

    if (after) {
      // Message ids grow over time, so "greater than" means "newer".
      filter._id = { $gt: after };
      messages = await Message.find(filter).sort({ _id: 1 }).limit(limit).populate('sender', 'name profilePicture');
    } else {
      if (before) {
        filter._id = { $lt: before };
      }
      // We ask for one extra to know if there are even older messages.
      const found = await Message.find(filter)
        .sort({ _id: -1 })
        .limit(limit + 1)
        .populate('sender', 'name profilePicture');
      hasMore = found.length > limit;
      messages = found.slice(0, limit).reverse(); // oldest first, like a chat
    }

    res.json({
      messages: messages.map(function (message) {
        return formatMessage(message, req.user._id);
      }),
      hasMore: hasMore,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/initiatives/:id/messages   body: { "text": "...", "isAnnouncement": false }
async function sendMessage(req, res, next) {
  try {
    const access = await checkDiscussionAccess(req.params.id, req.user);
    if (access.error) {
      return res.status(access.error.status).json({ message: access.error.message });
    }

    const body = req.body || {};
    const text = asString(body.text);

    if (text.length < 1 || text.length > 1000) {
      return res.status(400).json({
        message: 'Please fix the errors below',
        errors: { text: 'Message must be between 1 and 1000 characters' },
      });
    }

    const isAnnouncement = body.isAnnouncement === true;
    if (isAnnouncement && !access.isOrganizer) {
      return res.status(403).json({ message: 'Only the organizer can post announcements' });
    }

    // The sender is always the logged-in user. A "sender" field in the body is ignored.
    const message = await Message.create({
      initiative: access.initiative._id,
      sender: req.user._id,
      text: text,
      isAnnouncement: isAnnouncement,
    });

    if (isAnnouncement) {
      await notifyInitiativeMembers(
        access.initiative,
        req.user._id,
        'announcement',
        'Announcement in "' + access.initiative.title + '": ' + text.slice(0, 100)
      );
    }

    const saved = await Message.findById(message._id).populate('sender', 'name profilePicture');
    res.status(201).json({ message: formatMessage(saved, req.user._id) });
  } catch (error) {
    next(error);
  }
}

module.exports = { listMessages, sendMessage };