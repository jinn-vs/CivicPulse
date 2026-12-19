/**
 * FILE:    civic_pulse/server/src/routes/initiativeRoutes.js
 * MODULE:  Initiatives
 * OWNER:   Member 3
 * PURPOSE: URL paths for initiatives and their members, messages, fundraising, updates
 *          (Volunteer task assignment was removed by team decision — volunteers
 *           coordinate through the discussion instead.)
 */

const express = require('express');
const {
  createInitiative,
  listInitiatives,
  getMyInitiatives,
  findSimilar,
  getInitiative,
  updateInitiative,
} = require('../controllers/initiativeController');
const {
  joinInitiative,
  leaveInitiative,
  listMembers,
  decideRequest,
} = require('../controllers/membershipController');
const { listMessages, sendMessage } = require('../controllers/messageController');
const { createUpdate, completeInitiative, listUpdates } = require('../controllers/updateController');
const {
  setGoal,
  getFundraising,
  addContribution,
  deleteContribution,
  addExpense,
  deleteExpense,
} = require('../controllers/fundraisingController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', listInitiatives);
router.post('/', protect, createInitiative);

// "/similar" and "/mine" must come BEFORE "/:id", otherwise Express treats them as an id.
router.get('/similar', findSimilar);
router.get('/mine', protect, getMyInitiatives);

router.get('/:id', optionalAuth, getInitiative);
router.put('/:id', protect, updateInitiative);

// Joining and members
router.post('/:id/join', protect, joinInitiative);
router.delete('/:id/join', protect, leaveInitiative);
router.get('/:id/members', protect, listMembers);
router.patch('/:id/members/:userId', protect, decideRequest);

// Discussion (members only)
router.get('/:id/messages', protect, listMessages);
router.post('/:id/messages', protect, sendMessage);

// Progress timeline (public to read, organizer to write) and completion
router.get('/:id/updates', optionalAuth, listUpdates);
router.post('/:id/updates', protect, createUpdate);
router.post('/:id/complete', protect, completeInitiative);

// Fundraising (organizer-reported only, CivicPulse never handles money).
// Reading is public for transparency; writing is organizer-only.
router.get('/:id/fundraising', optionalAuth, getFundraising);
router.put('/:id/fundraising', protect, setGoal);
router.post('/:id/contributions', protect, addContribution);
router.delete('/:id/contributions/:contributionId', protect, deleteContribution);
router.post('/:id/expenses', protect, addExpense);
router.delete('/:id/expenses/:expenseId', protect, deleteExpense);

module.exports = router;
