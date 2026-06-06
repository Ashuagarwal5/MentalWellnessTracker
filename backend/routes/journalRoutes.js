const express = require('express');
const router = express.Router();
const {
  createJournal,
  getJournals,
  updateJournal,
  deleteJournal,
} = require('../controllers/journalController');
const { protect } = require('../middleware/authMiddleware');
const { validateJournal } = require('../middleware/validationMiddleware');

router.use(protect); // Secure all routes

router.route('/')
  .post(validateJournal, createJournal)
  .get(getJournals);

router.route('/:id')
  .put(validateJournal, updateJournal)
  .delete(deleteJournal);

module.exports = router;
