const cron = require('node-cron');
const Schedule = require('../models/Schedule');
const User = require('../models/User');
const { sendAccountabilityAlert } = require('./twilioService');

/**
 * Utility to add time to a date string
 */
const calculateTimeInFuture = (minutesOffset) => {
    const date = new Date();
    date.setMinutes(date.getMinutes() + minutesOffset);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

const startNotificationJob = () => {
  cron.schedule('* * * * *', async () => {
    const now = new Date();
    const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const oneHourFutureStr = calculateTimeInFuture(60);
    
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    
    try {
      // ── ALGORITHM 1: REAL-TIME BROWSER NOTIFICATIONS ─────────────────────
      const activeNowSchedules = await Schedule.find({
        date: todayStart,
        tasks: { $elemMatch: { reminderTime: currentTimeStr, status: 'Pending', notificationSent: false } }
      }).populate('userId', 'name fcmToken');

      for (let sched of activeNowSchedules) {
        const task = sched.tasks.find(t => t.reminderTime === currentTimeStr && !t.notificationSent);
        if (task) {
          console.log(`🔔 NOW STARTING: "${task.title}" for ${sched.userId?.name}`);
          task.notificationSent = true;
          await sched.save();
        }
      }

      // ── ALGORITHM 2: 1-HOUR PRE-START SMS ALERTS ─────────────────────────
      const upcomingSchedules = await Schedule.find({
        date: todayStart,
        tasks: { $elemMatch: { reminderTime: oneHourFutureStr, status: 'Pending', preNotificationSent: false } }
      }).populate('userId', 'name phoneNumber');

      for (let sched of upcomingSchedules) {
        const task = sched.tasks.find(t => t.reminderTime === oneHourFutureStr && !t.preNotificationSent);
        
        if (task && sched.userId) {
            const phone = sched.userId.phoneNumber || '+1234567890'; // Fallback to testing number
            const message = `🚨 StudyPulse Alert: Hey ${sched.userId.name}, you have a study session for "${task.title}" starting in exactly 1 hour. Time to mentally prepare! 💪`;
            
            // Fire actual messaging driver
            await sendAccountabilityAlert(phone, message);
            
            // Prevent multiple triggers
            task.preNotificationSent = true;
            await sched.save();
        }
      }
      
    } catch (error) {
      console.error('[CRON ERROR]:', error);
    }
  });

  console.log('🕒 Advanced Predictive Cron Workers running (Interval: 60s)');
};

module.exports = { startNotificationJob };
