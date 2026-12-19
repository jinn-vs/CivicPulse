/**
 * FILE:    civic_pulse/server/src/controllers/reportController.js
 * MODULE:  Moderation
 * OWNER:   Member 4
 * PURPOSE: Submit reports, prevent duplicate reports
 */

const mongoose = require('mongoose');
const Report = require('../models/Report');
const Initiative = require('../models/Initiative');
const User = require('../models/User');
const Message = require('../models/Message');
const { asString } = require('../utils/queryHelpers');

// Checks that the reported thing actually exists, so we do not store junk reports.
// For "fundraising" the target is the initiative that runs the campaign.
async function targetExists(targetType, targetId, reporterId) {
  if (targetType === 'initiative' || targetType === 'fundraising') {
    const initiative = await Initiative.findById(targetId);
    return Boolean(initiative);
  }
  if (targetType === 'message') {
    const message = await Message.findById(targetId);
    return Boolean(message);
  }
  if (targetType === 'user') {
    if (reporterId.equals(targetId)) {
      return false; // you cannot report yourself
    }
    const user = await User.findById(targetId);
    return Boolean(user);
  }
  return false;
}

// POST /api/reports   (needs login)
async function createReport(req, res, next) {
  try {
    const body = req.body || {};
    const errors = {};

    if (!Report.TARGET_TYPES.includes(body.targetType)) {
      errors.targetType = 'Choose what you are reporting';
    }
    if (!mongoose.isValidObjectId(body.targetId)) {
      errors.targetId = 'Invalid target id';
    }
    if (!Report.REASONS.includes(body.reason)) {
      errors.reason = 'Choose a reason';
    }

    const details = asString(body.details);
    if (details.length > 1000) {
      errors.details = 'Details must be at most 1000 characters';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: errors });
    }

    // Make sure the thing being reported is real (and not yourself).
    const exists = await targetExists(body.targetType, body.targetId, req.user._id);
    if (!exists) {
      return res.status(404).json({ message: 'The item you are trying to report was not found' });
    }

    // Stop the same person filing the same pending report twice (double click, retry).
    const duplicate = await Report.findOne({
      reporter: req.user._id,
      targetType: body.targetType,
      targetId: body.targetId,
      status: 'pending',
    });
    if (duplicate) {
      return res.status(409).json({ message: 'You already have a pending report for this' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      targetType: body.targetType,
      targetId: body.targetId,
      reason: body.reason,
      details: details,
    });

    res.status(201).json({ report: report, message: 'Thank you. Your report has been sent for review' });
  } catch (error) {
    next(error);
  }
}

// GET /api/reports/mine   (the "Report Status" page)
async function myReports(req, res, next) {
  try {
    const reports = await Report.find({ reporter: req.user._id })
      .sort({ createdAt: -1 })
      .select('targetType reason status createdAt');

    res.json({ reports: reports });
  } catch (error) {
    next(error);
  }
}

module.exports = { createReport, myReports };
