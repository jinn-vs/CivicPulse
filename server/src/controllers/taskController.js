/**
 * FILE:    civic_pulse/server/src/controllers/taskController.js
 * MODULE:  Volunteers
 * OWNER:   Member 3
 * PURPOSE: Create, assign and update volunteer tasks
 */

const mongoose = require('mongoose');
const Initiative = require('../models/Initiative');
const Membership = require('../models/Membership');
const Task = require('../models/Task');
const { notifyUser } = require('../utils/notify');
const { asString } = require('../utils/queryHelpers');

const STATUS_LABELS = { todo: 'To Do', 'in-progress': 'In Progress', completed: 'Completed' };

// True if this user is an approved member of the initiative (organizer included).
async function isApprovedMember(initiativeId, userId) {
  const membership = await Membership.findOne({ initiative: initiativeId, user: userId, status: 'approved' });
  return Boolean(membership);
}

// POST /api/initiatives/:id/tasks  (organizer only)
async function createTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid initiative id' });
    }

    const initiative = await Initiative.findById(req.params.id);
    if (!initiative || initiative.isHidden) {
      return res.status(404).json({ message: 'Initiative not found' });
    }
    if (!initiative.organizer.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the organizer can create tasks' });
    }
    if (initiative.status === 'completed' || initiative.status === 'cancelled') {
      return res.status(400).json({ message: 'Tasks cannot be added to a closed initiative' });
    }

    const body = req.body || {};
    const errors = {};

    const title = asString(body.title);
    if (title.length < 3 || title.length > 100) {
      errors.title = 'Task title must be between 3 and 100 characters';
    }

    const description = asString(body.description);
    if (description.length > 500) {
      errors.description = 'Description must be at most 500 characters';
    }

    // The task can be given to someone right away, or later
    let assignedTo = null;
    if (body.assignedTo !== undefined && body.assignedTo !== null && body.assignedTo !== '') {
      if (!mongoose.isValidObjectId(body.assignedTo)) {
        errors.assignedTo = 'Invalid volunteer id';
      } else if (!(await isApprovedMember(initiative._id, body.assignedTo))) {
        errors.assignedTo = 'You can only assign tasks to members who joined this initiative';
      } else {
        assignedTo = body.assignedTo;
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: errors });
    }

    const task = await Task.create({
      initiative: initiative._id,
      title: title,
      description: description,
      assignedTo: assignedTo,
      createdBy: req.user._id,
    });

    if (assignedTo && !req.user._id.equals(assignedTo)) {
      await notifyUser(
        assignedTo,
        'task-assigned',
        'New task in "' + initiative.title + '": ' + title,
        '/initiatives/' + initiative._id
      );
    }

    res.status(201).json({ task: task });
  } catch (error) {
    next(error);
  }
}

// GET /api/initiatives/:id/tasks  (members only)
async function listTasks(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid initiative id' });
    }

    const initiative = await Initiative.findById(req.params.id);
    if (!initiative || initiative.isHidden) {
      return res.status(404).json({ message: 'Initiative not found' });
    }

    const isOrganizer = initiative.organizer.equals(req.user._id);
    if (!isOrganizer && !(await isApprovedMember(initiative._id, req.user._id))) {
      return res.status(403).json({ message: 'Only members of this initiative can see its tasks' });
    }

    const tasks = await Task.find({ initiative: initiative._id })
      .sort({ createdAt: -1 })
      .populate('assignedTo', 'name');

    res.json({ tasks: tasks });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/initiatives/:id/tasks/:taskId
// Organizer can change everything. The assigned volunteer can change only the status.
async function updateTask(req, res, next) {
  try {
    const initiativeId = req.params.id;
    const taskId = req.params.taskId;

    if (!mongoose.isValidObjectId(initiativeId) || !mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const task = await Task.findOne({ _id: taskId, initiative: initiativeId });
    const initiative = await Initiative.findById(initiativeId);
    if (!task || !initiative || initiative.isHidden) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const isOrganizer = initiative.organizer.equals(req.user._id);
    const isAssignee = Boolean(task.assignedTo) && task.assignedTo.equals(req.user._id);

    if (!isOrganizer && !isAssignee) {
      return res.status(403).json({ message: 'You cannot change this task' });
    }

    const body = req.body || {};
    const errors = {};
    const oldStatus = task.status;
    let assigneeChanged = false;

    // Status: allowed for both organizer and assignee
    if (body.status !== undefined) {
      if (!Task.STATUSES.includes(body.status)) {
        errors.status = 'Status must be todo, in-progress or completed';
      } else {
        task.status = body.status;
      }
    }

    // Everything below is for the organizer only. For a volunteer these fields are ignored.
    if (isOrganizer) {
      if (body.title !== undefined) {
        const title = asString(body.title);
        if (title.length < 3 || title.length > 100) {
          errors.title = 'Task title must be between 3 and 100 characters';
        } else {
          task.title = title;
        }
      }

      if (body.description !== undefined) {
        const description = asString(body.description);
        if (description.length > 500) {
          errors.description = 'Description must be at most 500 characters';
        } else {
          task.description = description;
        }
      }

      if (body.assignedTo !== undefined) {
        if (body.assignedTo === null || body.assignedTo === '') {
          task.assignedTo = null; // unassign
          assigneeChanged = true;
        } else if (!mongoose.isValidObjectId(body.assignedTo)) {
          errors.assignedTo = 'Invalid volunteer id';
        } else if (!(await isApprovedMember(initiative._id, body.assignedTo))) {
          errors.assignedTo = 'You can only assign tasks to members who joined this initiative';
        } else {
          assigneeChanged = !task.assignedTo || !task.assignedTo.equals(body.assignedTo);
          task.assignedTo = body.assignedTo;
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: 'Please fix the errors below', errors: errors });
    }

    await task.save();

    const link = '/initiatives/' + initiative._id;

    // Tell the new assignee
    if (assigneeChanged && task.assignedTo && !req.user._id.equals(task.assignedTo)) {
      await notifyUser(
        task.assignedTo,
        'task-assigned',
        'New task in "' + initiative.title + '": ' + task.title,
        link
      );
    }

    // Tell the other person when the status changes
    if (!assigneeChanged && task.status !== oldStatus) {
      const statusText = '"' + task.title + '" is now ' + STATUS_LABELS[task.status];

      if (isAssignee && !isOrganizer) {
        await notifyUser(initiative.organizer, 'task-updated', req.user.name + ' updated a task: ' + statusText, link);
      } else if (isOrganizer && task.assignedTo && !req.user._id.equals(task.assignedTo)) {
        await notifyUser(task.assignedTo, 'task-updated', 'Task update in "' + initiative.title + '": ' + statusText, link);
      }
    }

    res.json({ task: task });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/initiatives/:id/tasks/:taskId  (organizer only)
async function deleteTask(req, res, next) {
  try {
    const initiativeId = req.params.id;
    const taskId = req.params.taskId;

    if (!mongoose.isValidObjectId(initiativeId) || !mongoose.isValidObjectId(taskId)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const initiative = await Initiative.findById(initiativeId);
    if (!initiative) {
      return res.status(404).json({ message: 'Initiative not found' });
    }
    if (!initiative.organizer.equals(req.user._id)) {
      return res.status(403).json({ message: 'Only the organizer can delete tasks' });
    }

    const task = await Task.findOneAndDelete({ _id: taskId, initiative: initiativeId });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
}

// GET /api/tasks/mine  (the "My Volunteer Tasks" page)
async function myTasks(req, res, next) {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .sort({ createdAt: -1 })
      .populate('initiative', 'title status isHidden');

    const visibleTasks = tasks
      .filter(function (task) {
        return task.initiative && !task.initiative.isHidden;
      })
      .map(function (task) {
        return {
          id: task._id,
          title: task.title,
          description: task.description,
          status: task.status,
          updatedAt: task.updatedAt,
          initiative: { id: task.initiative._id, title: task.initiative.title, status: task.initiative.status },
        };
      });

    res.json({ tasks: visibleTasks });
  } catch (error) {
    next(error);
  }
}

module.exports = { createTask, listTasks, updateTask, deleteTask, myTasks };