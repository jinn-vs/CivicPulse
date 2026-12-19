/**
 * FILE:    civic_pulse/server/src/controllers/adminController.js
 * MODULE:  Moderation
 * OWNER:   Member 4
 * PURPOSE: Admin stats, review reports, hide initiative, suspend user
 *
 * NOTE: every route in adminRoutes.js runs "protect" then "requireRole('admin')",
 * so inside this file we can assume req.user is a logged-in admin. We still never
 * trust ids from the body for the admin's own identity.
 */

const mongoose = require('mongoose');
const User = require('../models/User');
const Initiative = require('../models/Initiative');
const Membership = require('../models/Membership');
const Report = require('../models/Report');
const AdminAction = require('../models/AdminAction');
const { asString } = require('../utils/queryHelpers');

// Writes one row to the audit log. Never breaks the main action if it fails.
async function logAction(adminId, action, targetType, targetId, note) {
  try {
    await AdminAction.create({
      admin: adminId,
      action: action,
      targetType: targetType,
      targetId: targetId,
      note: (note || '').slice(0, 1000),
    });
  } catch (error) {
    console.error('Could not write admin action log: ' + error.message);
  }
}

// GET /api/admin/stats
async function getStats(req, res, next) {
  try {
    const users = await User.countDocuments({});
    const initiatives = await Initiative.countDocuments({});
    const activeInitiatives = await Initiative.countDocuments({ status: 'active' });
    const volunteers = await Membership.countDocuments({ role: 'volunteer', status: 'approved' });
    const pendingReports = await Report.countDocuments({ status: 'pending' });

    res.json({
      stats: {
        users: users,
        initiatives: initiatives,
        activeInitiatives: activeInitiatives,
        volunteers: volunteers,
        pendingReports: pendingReports,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/admin/reports?status=&page=&limit=
async function listReports(req, res, next) {
  try {
    const filter = {};
    const status = asString(req.query.status);
    if (status) {
      if (!Report.STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Unknown report status' });
      }
      filter.status = status;
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

    const total = await Report.countDocuments(filter);
    const reports = await Report.find(filter)
      .sort({ status: 1, createdAt: -1 }) // pending first, then newest
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('reporter', 'name city')
      .populate('reviewedBy', 'name');

    res.json({
      reports: reports,
      page: page,
      totalPages: Math.max(Math.ceil(total / limit), 1),
      total: total,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/admin/reports/:id   body: { decision: "reviewed"|"resolved"|"rejected", note? }
async function reviewReport(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid report id' });
    }

    const decision = req.body ? req.body.decision : undefined;
    if (!['reviewed', 'resolved', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be reviewed, resolved or rejected' });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    report.status = decision;
    report.reviewedBy = req.user._id;
    report.adminNote = asString(req.body.note).slice(0, 1000);
    await report.save();

    await logAction(req.user._id, 'review-report', 'report', report._id, decision);

    res.json({ report: report });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/admin/initiatives/:id/visibility   body: { hide: true|false }
async function setInitiativeVisibility(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid initiative id' });
    }
    if (typeof req.body.hide !== 'boolean') {
      return res.status(400).json({ message: 'Field "hide" must be true or false' });
    }

    const initiative = await Initiative.findById(req.params.id);
    if (!initiative) {
      return res.status(404).json({ message: 'Initiative not found' });
    }

    initiative.isHidden = req.body.hide;
    await initiative.save();

    await logAction(
      req.user._id,
      req.body.hide ? 'hide-initiative' : 'unhide-initiative',
      'initiative',
      initiative._id,
      asString(req.body.note)
    );

    res.json({ message: req.body.hide ? 'Initiative hidden' : 'Initiative is visible again', isHidden: initiative.isHidden });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/admin/users/:id/status   body: { suspend: true|false }
async function setUserStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }
    if (typeof req.body.suspend !== 'boolean') {
      return res.status(400).json({ message: 'Field "suspend" must be true or false' });
    }

    // An admin cannot suspend themselves or another admin.
    if (req.user._id.equals(req.params.id)) {
      return res.status(400).json({ message: 'You cannot change your own account status' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'You cannot suspend another admin' });
    }

    user.status = req.body.suspend ? 'suspended' : 'active';
    await user.save();

    await logAction(
      req.user._id,
      req.body.suspend ? 'suspend-user' : 'reactivate-user',
      'user',
      user._id,
      asString(req.body.note)
    );

    res.json({ message: req.body.suspend ? 'User suspended' : 'User reactivated', status: user.status });
  } catch (error) {
    next(error);
  }
}

module.exports = { getStats, listReports, reviewReport, setInitiativeVisibility, setUserStatus };
