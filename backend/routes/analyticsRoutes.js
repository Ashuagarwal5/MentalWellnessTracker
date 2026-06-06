const express = require('express');
const router = express.Router();
const {
  getDashboardAnalytics,
  getMoodAnalytics,
  getStressAnalytics,
  getSleepAnalytics,
  getTriggerAnalytics,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/dashboard', getDashboardAnalytics);
router.get('/mood', getMoodAnalytics);
router.get('/stress', getStressAnalytics);
router.get('/sleep', getSleepAnalytics);
router.get('/triggers', getTriggerAnalytics);

module.exports = router;
