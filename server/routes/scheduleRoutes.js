const express = require('express');
const router = express.Router();
const {
  createSchedule,
  getTodaySchedule,
  getScheduleHistory,
  updateTaskStatus
} = require('../controllers/scheduleController');
const { protect } = require('../middleware/authMiddleware');

// All schedule routes are protected
router.use(protect);

router.route('/')
  .post(createSchedule)
  .get(getScheduleHistory);

router.get('/today', getTodaySchedule);

router.patch('/:scheduleId/tasks/:taskId', updateTaskStatus);

module.exports = router;
