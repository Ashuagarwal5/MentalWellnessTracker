const express = require('express');
const router = express.Router();
const {
  createMoodEntry,
  getMoodEntries,
  getMoodEntryById,
  updateMoodEntry,
  deleteMoodEntry,
} = require('../controllers/moodController');
const { protect } = require('../middleware/authMiddleware');
const { validateMood } = require('../middleware/validationMiddleware');

router.use(protect); // Secure all routes

router.route('/')
  .post(validateMood, createMoodEntry)
  .get(getMoodEntries);

router.route('/:id')
  .get(getMoodEntryById)
  .put(validateMood, updateMoodEntry)
  .delete(deleteMoodEntry);

module.exports = router;
