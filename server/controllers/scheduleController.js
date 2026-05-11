const Schedule = require('../models/Schedule');

// Helper to normalize date to midnight UTC for simple storage comparison
const normalizeDate = (dateInput) => {
  const date = dateInput ? new Date(dateInput) : new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

// @desc    Create a new schedule
// @route   POST /api/schedules
// @access  Private
const createSchedule = async (req, res) => {
  try {
    const { date, tasks } = req.body;
    
    if (!tasks || tasks.length === 0) {
      return res.status(400).json({ success: false, message: 'Please add at least one task' });
    }

    const scheduledDate = normalizeDate(date);

    // Check if schedule already exists for this date
    const existingSchedule = await Schedule.findOne({
      userId: req.user._id,
      date: scheduledDate
    });

    if (existingSchedule) {
      return res.status(400).json({ 
        success: false, 
        message: 'Schedule already exists for this date. Use update instead.' 
      });
    }

    const schedule = await Schedule.create({
      userId: req.user._id,
      date: scheduledDate,
      tasks
    });

    res.status(201).json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get today's schedule
// @route   GET /api/schedules/today
// @access  Private
const getTodaySchedule = async (req, res) => {
  try {
    const today = normalizeDate();
    const schedule = await Schedule.findOne({
      userId: req.user._id,
      date: today
    });

    if (!schedule) {
      return res.status(200).json({ success: true, data: null, message: 'No schedule found for today' });
    }

    res.json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all schedule history
// @route   GET /api/schedules
// @access  Private
const getScheduleHistory = async (req, res) => {
  try {
    const schedules = await Schedule.find({ userId: req.user._id }).sort({ date: -1 });
    res.json({ success: true, count: schedules.length, data: schedules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a specific task's status
// @route   PATCH /api/schedules/:scheduleId/tasks/:taskId
// @access  Private
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['Pending', 'Completed', 'Skipped', 'Snoozed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status update' });
    }

    const schedule = await Schedule.findOne({
      _id: req.params.scheduleId,
      userId: req.user._id
    });

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    const task = schedule.tasks.id(req.params.taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.status = status;
    if (status === 'Completed') {
      task.completedAt = new Date();
      
      // We could trigger user statistics here: Increment totalStudyHours
      const User = require('../models/User');
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { totalStudyHours: task.duration / 60 }
      });
    }

    await schedule.save();

    res.json({ success: true, data: schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createSchedule,
  getTodaySchedule,
  getScheduleHistory,
  updateTaskStatus
};
