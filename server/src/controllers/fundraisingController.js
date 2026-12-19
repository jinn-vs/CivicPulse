/**
 * FILE:    civic_pulse/server/src/controllers/fundraisingController.js
 * MODULE:  Fundraising
 * OWNER:   Member 4
 * PURPOSE: Fundraising goal, contributions, expenses and totals
 *
 * RULE FOR THE WHOLE FILE: CivicPulse does not collect, hold or move money.
 * Everything here is "organizer-reported" only. We never mark anything verified
 * and we never store bank or card details.
 */

const mongoose = require('mongoose');
const Initiative = require('../models/Initiative');
const Contribution = require('../models/Contribution');
const Expense = require('../models/Expense');
const { asString } = require('../utils/queryHelpers');

// ---- small helpers ---------------------------------------------------------

// Turns user input into a safe money amount, or null if it is not valid.
function parseAmount(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000000) {
    return null;
  }
  // Keep at most 2 decimals and avoid floating point noise like 99.99999999
  return Math.round(amount * 100) / 100;
}

// Reads an initiative by the :id in the URL. Sends the 400/404 response itself
// and returns null when something is wrong, so each route stays short.
async function loadVisibleInitiative(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ message: 'Invalid initiative id' });
    return null;
  }
  const initiative = await Initiative.findById(req.params.id);
  if (!initiative || initiative.isHidden) {
    res.status(404).json({ message: 'Initiative not found' });
    return null;
  }
  return initiative;
}

// Adds up a list of {amount} records. Rounds to 2 decimals.
function sumAmounts(records) {
  const total = records.reduce(function (running, record) {
    return running + record.amount;
  }, 0);
  return Math.round(total * 100) / 100;
}

// =============================================================================
// PUT /api/initiatives/:id/fundraising   (organizer only)
// Create or update the fundraising goal. Required: targetAmount, purpose.
// =============================================================================
async function setGoal(req, res, next) {
  try {
    const initiative = await loadVisibleInitiative(req, res);
    if (!initiative) {
      return;
    }

    // Ownership check on the server. Hiding the button in React is not security.
    if (!initiative.organizer.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the organizer can set the fundraising goal' });
    }

    const body = req.body || {};
    const errors = {};

    const targetAmount = parseAmount(body.targetAmount);
    if (targetAmount === null) {
      errors.targetAmount = 'Target amount must be a positive number in PKR';
    }

    const purpose = asString(body.purpose);
    if (purpose.length < 3 || purpose.length > 500) {
      errors.purpose = 'Purpose must be between 3 and 500 characters';
    }

    const costBreakdown = asString(body.costBreakdown);
    if (costBreakdown.length > 1000) {
      errors.costBreakdown = 'Cost breakdown must be at most 1000 characters';
    }

    // Dates are optional. An empty value clears the date.
    let startDate = null;
    if (body.startDate !== undefined && body.startDate !== null && body.startDate !== '') {
      startDate = new Date(body.startDate);
      if (Number.isNaN(startDate.getTime())) {
        errors.startDate = 'Enter a valid start date';
      }
    }

    let endDate = null;
    if (body.endDate !== undefined && body.endDate !== null && body.endDate !== '') {
      endDate = new Date(body.endDate);
      if (Number.isNaN(endDate.getTime())) {
        errors.endDate = 'Enter a valid end date';
      }
    }

    if (startDate && endDate && endDate < startDate) {
      errors.endDate = 'End date cannot be before the start date';
    }

    // Collection status is optional, defaults to "open".
    let status = 'open';
    if (body.status !== undefined) {
      if (!['open', 'closed'].includes(body.status)) {
        errors.status = 'Collection status must be open or closed';
      } else {
        status = body.status;
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: errors });
    }

    initiative.fundraising = {
      enabled: true,
      targetAmount: targetAmount,
      purpose: purpose,
      costBreakdown: costBreakdown,
      startDate: startDate,
      endDate: endDate,
      status: status,
    };
    await initiative.save();

    res.json({ fundraising: initiative.fundraising });
  } catch (error) {
    next(error);
  }
}

// =============================================================================
// GET /api/initiatives/:id/fundraising   (guests allowed, for transparency)
// Returns the goal, the records and the organizer-reported totals.
// =============================================================================
async function getFundraising(req, res, next) {
  try {
    const initiative = await loadVisibleInitiative(req, res);
    if (!initiative) {
      return;
    }

    if (!initiative.fundraising || !initiative.fundraising.enabled) {
      // No goal yet. Return an empty, clearly-disabled shape.
      return res.json({
        enabled: false,
        goal: null,
        contributions: [],
        expenses: [],
        totals: { collected: 0, spent: 0, remainingToTarget: 0, balance: 0 },
      });
    }

    const contributionDocs = await Contribution.find({ initiative: initiative._id }).sort({ date: -1 });
    const expenseDocs = await Expense.find({ initiative: initiative._id }).sort({ date: -1 });

    // Hide the donor name when the donor asked to stay anonymous.
    const contributions = contributionDocs.map(function (c) {
      return {
        id: c._id,
        amount: c.amount,
        date: c.date,
        note: c.note,
        donor: c.donorDisplay === 'anonymous' || !c.donorName ? 'Anonymous' : c.donorName,
        createdAt: c.createdAt,
      };
    });

    const expenses = expenseDocs.map(function (e) {
      return {
        id: e._id,
        amount: e.amount,
        purpose: e.purpose,
        date: e.date,
        receiptImage: e.receiptImage,
        createdAt: e.createdAt,
      };
    });

    const collected = sumAmounts(contributionDocs);
    const spent = sumAmounts(expenseDocs);
    const target = initiative.fundraising.targetAmount;

    res.json({
      enabled: true,
      goal: initiative.fundraising,
      contributions: contributions,
      expenses: expenses,
      // All of these are the organizer's own reported figures, not verified by us.
      totals: {
        collected: collected,
        spent: spent,
        remainingToTarget: Math.max(Math.round((target - collected) * 100) / 100, 0),
        balance: Math.round((collected - spent) * 100) / 100, // money the organizer says is still in hand
      },
    });
  } catch (error) {
    next(error);
  }
}

// =============================================================================
// POST /api/initiatives/:id/contributions   (organizer only)
// Add one organizer-reported contribution record.
// =============================================================================
async function addContribution(req, res, next) {
  try {
    const initiative = await loadVisibleInitiative(req, res);
    if (!initiative) {
      return;
    }
    if (!initiative.organizer.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the organizer can add contribution records' });
    }
    if (!initiative.fundraising || !initiative.fundraising.enabled) {
      return res.status(400).json({ message: 'Set a fundraising goal before adding contributions' });
    }

    const body = req.body || {};
    const errors = {};

    const amount = parseAmount(body.amount);
    if (amount === null) {
      errors.amount = 'Amount must be a positive number in PKR';
    }

    const note = asString(body.note);
    if (note.length > 300) {
      errors.note = 'Note must be at most 300 characters';
    }

    let donorDisplay = 'name';
    if (body.donorDisplay !== undefined) {
      if (!['name', 'anonymous'].includes(body.donorDisplay)) {
        errors.donorDisplay = 'Donor display must be name or anonymous';
      } else {
        donorDisplay = body.donorDisplay;
      }
    }

    const donorName = asString(body.donorName);
    if (donorName.length > 60) {
      errors.donorName = 'Donor name must be at most 60 characters';
    }

    let date = Date.now();
    if (body.date !== undefined && body.date !== null && body.date !== '') {
      const parsed = new Date(body.date);
      if (Number.isNaN(parsed.getTime())) {
        errors.date = 'Enter a valid date';
      } else {
        date = parsed;
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: errors });
    }

    const contribution = await Contribution.create({
      initiative: initiative._id,
      amount: amount,
      note: note,
      donorDisplay: donorDisplay,
      donorName: donorDisplay === 'anonymous' ? '' : donorName,
      date: date,
      recordedBy: req.user._id,
    });

    res.status(201).json({ contribution: contribution });
  } catch (error) {
    next(error);
  }
}

// =============================================================================
// DELETE /api/initiatives/:id/contributions/:contributionId   (organizer only)
// =============================================================================
async function deleteContribution(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.params.contributionId)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const initiative = await Initiative.findById(req.params.id);
    if (!initiative) {
      return res.status(404).json({ message: 'Initiative not found' });
    }
    if (!initiative.organizer.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the organizer can delete contribution records' });
    }

    // Match on BOTH ids so one initiative can never delete another's record.
    const contribution = await Contribution.findOneAndDelete({
      _id: req.params.contributionId,
      initiative: initiative._id,
    });
    if (!contribution) {
      return res.status(404).json({ message: 'Contribution record not found' });
    }

    res.json({ message: 'Contribution record deleted' });
  } catch (error) {
    next(error);
  }
}

// =============================================================================
// POST /api/initiatives/:id/expenses   (organizer only)
// =============================================================================
async function addExpense(req, res, next) {
  try {
    const initiative = await loadVisibleInitiative(req, res);
    if (!initiative) {
      return;
    }
    if (!initiative.organizer.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the organizer can add expense records' });
    }
    if (!initiative.fundraising || !initiative.fundraising.enabled) {
      return res.status(400).json({ message: 'Set a fundraising goal before adding expenses' });
    }

    const body = req.body || {};
    const errors = {};

    const amount = parseAmount(body.amount);
    if (amount === null) {
      errors.amount = 'Amount must be a positive number in PKR';
    }

    const purpose = asString(body.purpose);
    if (purpose.length < 3 || purpose.length > 300) {
      errors.purpose = 'Purpose must be between 3 and 300 characters';
    }

    // Optional receipt link. We only store an http(s) link, never a file.
    const receiptImage = asString(body.receiptImage);
    if (receiptImage.length > 500 || (receiptImage !== '' && !/^https?:\/\//.test(receiptImage))) {
      errors.receiptImage = 'Receipt image must be an http(s) link';
    }

    let date = Date.now();
    if (body.date !== undefined && body.date !== null && body.date !== '') {
      const parsed = new Date(body.date);
      if (Number.isNaN(parsed.getTime())) {
        errors.date = 'Enter a valid date';
      } else {
        date = parsed;
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: errors });
    }

    const expense = await Expense.create({
      initiative: initiative._id,
      amount: amount,
      purpose: purpose,
      receiptImage: receiptImage,
      date: date,
      recordedBy: req.user._id,
    });

    res.status(201).json({ expense: expense });
  } catch (error) {
    next(error);
  }
}

// =============================================================================
// DELETE /api/initiatives/:id/expenses/:expenseId   (organizer only)
// =============================================================================
async function deleteExpense(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.params.expenseId)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const initiative = await Initiative.findById(req.params.id);
    if (!initiative) {
      return res.status(404).json({ message: 'Initiative not found' });
    }
    if (!initiative.organizer.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the organizer can delete expense records' });
    }

    const expense = await Expense.findOneAndDelete({
      _id: req.params.expenseId,
      initiative: initiative._id,
    });
    if (!expense) {
      return res.status(404).json({ message: 'Expense record not found' });
    }

    res.json({ message: 'Expense record deleted' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  setGoal,
  getFundraising,
  addContribution,
  deleteContribution,
  addExpense,
  deleteExpense,
};
