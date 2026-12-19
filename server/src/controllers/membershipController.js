/**
 * FILE:    civic_pulse/server/src/controllers/membershipController.js
 * MODULE:  Volunteers
 * OWNER:   Member 3
 * PURPOSE: Join, approve or reject, list members
 */

const mongoose = require('mongoose');
const Initiative = require('../models/Initiative');
const Membership = require('../models/Membership');
const { notifyUser } = require('../utils/notify');

// POST /api/initiatives/:id/join
async function joinInitiative(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid initiative id' });
    }

    const initiative = await Initiative.findById(req.params.id);
    if (!initiative || initiative.isHidden) {
      return res.status(404).json({ message: 'Initiative not found' });
    }
    if (initiative.status === 'completed' || initiative.status === 'cancelled') {
      return res.status(400).json({ message: 'This initiative is no longer accepting members' });
    }

    // Duplicate join check
    const existing = await Membership.findOne({ initiative: initiative._id, user: req.user._id });
    if (existing) {
      const messages = {
        approved: 'You are already a member of this initiative',
        pending: 'Your request is already waiting for the organizer',
        rejected: 'Your earlier request was not accepted by the organizer',
      };
      return res.status(409).json({ message: messages[existing.status] });
    }

    // open initiatives accept immediately, approval ones wait for the organizer
    const status = initiative.joinMode === 'open' ? 'approved' : 'pending';

    await Membership.create({
      initiative: initiative._id,
      user: req.user._id,
      role: 'volunteer',
      status: status,
    });

    if (status === 'approved') {
      await Initiative.findByIdAndUpdate(initiative._id, { $inc: { memberCount: 1 } });
    }

    res.status(201).json({
      status: status,
      message: status === 'approved' ? 'You joined this initiative' : 'Request sent. The organizer will review it',
    });
  } catch (error) {
    // 11000 = the unique index caught a double join
    if (error.code === 11000) {
      return res.status(409).json({ message: 'You have already joined or requested this initiative' });
    }
    next(error);
  }
}

// DELETE /api/initiatives/:id/join  (leave or cancel a request)
async function leaveInitiative(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid initiative id' });
    }

    const membership = await Membership.findOne({ initiative: req.params.id, user: req.user._id });
    if (!membership) {
      return res.status(404).json({ message: 'You are not part of this initiative' });
    }
    if (membership.role === 'organizer') {
      return res.status(400).json({ message: 'The organizer cannot leave. Cancel the initiative instead' });
    }
    if (membership.status === 'rejected') {
      return res.status(400).json({ message: 'Nothing to cancel' });
    }

    await membership.deleteOne();

    if (membership.status === 'approved') {
      await Initiative.findByIdAndUpdate(req.params.id, { $inc: { memberCount: -1 } });
    }

    res.json({ message: 'You left this initiative' });
  } catch (error) {
    next(error);
  }
}

// GET /api/initiatives/:id/members?status=pending
// Members see the approved list. Only the organizer can see pending requests.
// Phone numbers are never included here. People contact each other through in-app messages.
async function listMembers(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid initiative id' });
    }

    const initiative = await Initiative.findById(req.params.id);
    if (!initiative || initiative.isHidden) {
      return res.status(404).json({ message: 'Initiative not found' });
    }

    const isOrganizer = initiative.organizer.equals(req.user._id);
    const myMembership = await Membership.findOne({ initiative: initiative._id, user: req.user._id });
    const isApprovedMember = Boolean(myMembership) && myMembership.status === 'approved';

    if (!isOrganizer && !isApprovedMember) {
      return res.status(403).json({ message: 'Only members of this initiative can see the member list' });
    }

    const wantsPending = req.query.status === 'pending';
    if (wantsPending && !isOrganizer) {
      return res.status(403).json({ message: 'Only the organizer can see join requests' });
    }

    const memberships = await Membership.find({
      initiative: initiative._id,
      status: wantsPending ? 'pending' : 'approved',
    })
      .sort({ createdAt: 1 })
      .populate('user', 'name city profilePicture');

    const members = memberships
      .filter(function (membership) {
        return membership.user; // skip if the user account no longer exists
      })
      .map(function (membership) {
        return {
          userId: membership.user._id,
          name: membership.user.name,
          city: membership.user.city,
          profilePicture: membership.user.profilePicture,
          role: membership.role,
          status: membership.status,
          joinedAt: membership.createdAt,
        };
      });

    res.json({ members: members });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/initiatives/:id/members/:userId   body: { "decision": "approve" | "reject" }
async function decideRequest(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.params.userId)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const initiative = await Initiative.findById(req.params.id);
    if (!initiative) {
      return res.status(404).json({ message: 'Initiative not found' });
    }
    if (!initiative.organizer.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the organizer can review join requests' });
    }

    const decision = req.body ? req.body.decision : undefined;
    if (decision !== 'approve' && decision !== 'reject') {
      return res.status(400).json({ message: 'Decision must be approve or reject' });
    }

    const membership = await Membership.findOne({
      initiative: initiative._id,
      user: req.params.userId,
      status: 'pending',
    });
    if (!membership) {
      return res.status(404).json({ message: 'No pending request from this user' });
    }

    membership.status = decision === 'approve' ? 'approved' : 'rejected';
    await membership.save();

    if (decision === 'approve') {
      await Initiative.findByIdAndUpdate(initiative._id, { $inc: { memberCount: 1 } });
    }

        // Tell the user what the organizer decided
    await notifyUser(
      membership.user,
      decision === 'approve' ? 'join-approved' : 'join-rejected',
      decision === 'approve'
        ? 'Your request to join "' + initiative.title + '" was accepted'
        : 'Your request to join "' + initiative.title + '" was not accepted',
      '/initiatives/' + initiative._id
    );

    res.json({ message: decision === 'approve' ? 'Request approved' : 'Request rejected' });
  } catch (error) {
    next(error);
  }
}

module.exports = { joinInitiative, leaveInitiative, listMembers, decideRequest };