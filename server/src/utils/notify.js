/**
 * FILE:    civic_pulse/server/src/utils/notify.js
 * MODULE:  Notifications
 * OWNER:   Member 2
 * PURPOSE: Helper that creates a notification for a user
 */

const Notification = require('../models/Notification');
const Membership = require('../models/Membership');

// Creates one notification. If something goes wrong we only log it,
// because a failed notification should never break the main action.
async function notifyUser(userId, type, message, link) {
  try {
    await Notification.create({
      user: userId,
      type: type,
      message: message.slice(0, 200),
      link: link || '',
    });
  } catch (error) {
    console.error('Could not create notification: ' + error.message);
  }
}

// Sends the same notification to every approved member of an initiative,
// except one user (usually the person who did the action).
async function notifyInitiativeMembers(initiative, exceptUserId, type, message) {
  try {
    const memberships = await Membership.find({ initiative: initiative._id, status: 'approved' }).select('user');

    const notifications = memberships
      .filter(function (membership) {
        return !membership.user.equals(exceptUserId);
      })
      .map(function (membership) {
        return {
          user: membership.user,
          type: type,
          message: message.slice(0, 200),
          link: '/initiatives/' + initiative._id,
        };
      });

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }
  } catch (error) {
    console.error('Could not notify members: ' + error.message);
  }
}

module.exports = { notifyUser, notifyInitiativeMembers };