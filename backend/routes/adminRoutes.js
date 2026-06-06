const express = require('express');
const router = express.Router();
const {
  getAdminOverview,
  createQuote,
  getQuotes,
  deleteQuote,
  createResource,
  getResources,
  deleteResource,
  getReports,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/overview', getAdminOverview);

router.route('/quotes')
  .post(createQuote)
  .get(getQuotes);

router.delete('/quotes/:id', deleteQuote);

router.route('/resources')
  .post(createResource)
  .get(getResources);

router.delete('/resources/:id', deleteResource);

router.get('/reports', getReports);

module.exports = router;
