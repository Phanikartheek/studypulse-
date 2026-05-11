const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true // One aggregate document per user, or time-series per day/week?
  },
  dailyCompletion: {
    type: Map,
    of: Number // date string => completion percentage (0-100)
  },
  weeklyHours: {
    type: Number,
    default: 0
  },
  consistencyScore: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Analytics', AnalyticsSchema);
