/**
 * FILE:    civic_pulse/server/src/models/Task.js
 * MODULE:  Volunteers
 * OWNER:   Member 4
 * PURPOSE: Volunteer task schema: title, assignee, To Do or In Progress or Completed
 */

const mongoose = require('mongoose');

const STATUSES = ['todo', 'in-progress', 'completed'];

const taskSchema = new mongoose.Schema(
  {
    initiative: { type: mongoose.Schema.Types.ObjectId, ref: 'Initiative', required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: '', trim: true, maxlength: 500 },
    status: { type: String, enum: STATUSES, default: 'todo' },

    // The volunteer this task is given to. null means nobody yet.
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

taskSchema.index({ initiative: 1, createdAt: -1 });
taskSchema.index({ assignedTo: 1 });

const Task = mongoose.models.Task || mongoose.model('Task', taskSchema);

Task.STATUSES = STATUSES;

module.exports = Task;