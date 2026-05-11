const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['Coding', 'Theory', 'Language', 'Machine Learning', 'GenAI/RAG', 'Other'],
    default: 'Other'
  },
  reminderTime: {
    type: String,
    required: [true, 'Reminder time is required (HH:mm)']
  },
  duration: {
    type: Number, // in minutes
    required: [true, 'Duration is required']
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Skipped', 'Snoozed'],
    default: 'Pending'
  },
  completedAt: {
    type: Date,
    default: null
  },
  notificationSent: {
    type: Boolean,
    default: false
  },
  preNotificationSent: {
    type: Boolean,
    default: false
  }
});

const ScheduleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true
  },
  tasks: [TaskSchema]
}, {
  timestamps: true
});

// Ensure unique schedule per user per day
ScheduleSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Schedule', ScheduleSchema);
