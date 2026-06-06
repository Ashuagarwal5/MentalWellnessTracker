const User = require('../models/User');
const MoodEntry = require('../models/MoodEntry');
const Quote = require('../models/Quote');
const Resource = require('../models/Resource');

// @desc    Get Admin dashboard overview statistics
// @route   GET /api/admin/overview
// @access  Private/Admin
exports.getAdminOverview = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'student' });
    const totalMoodLogs = await MoodEntry.countDocuments({});
    
    // Aggregation for global scores
    const moodStats = await MoodEntry.aggregate([
      {
        $group: {
          _id: null,
          avgWellness: { $avg: '$wellnessScore' },
          avgStress: { $avg: '$stressLevel' },
          avgSleep: { $avg: '$sleepHours' },
        },
      },
    ]);

    // Exam Type distribution
    const examDistribution = await User.aggregate([
      { $match: { role: 'student' } },
      {
        $group: {
          _id: '$examType',
          count: { $sum: 1 },
        },
      },
    ]);

    // Format distributions
    const examStats = examDistribution.map((item) => ({
      name: item._id,
      value: item.count,
    }));

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalMoodLogs,
        avgWellnessScore: moodStats.length > 0 ? Math.round(moodStats[0].avgWellness) : 0,
        avgStressLevel: moodStats.length > 0 ? Number(moodStats[0].avgStress.toFixed(1)) : 0,
        avgSleepHours: moodStats.length > 0 ? Number(moodStats[0].avgSleep.toFixed(1)) : 0,
        examStats,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a quote
// @route   POST /api/admin/quotes
// @access  Private/Admin
exports.createQuote = async (req, res) => {
  try {
    const { text, author } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: 'Please provide quote text' });
    }

    const quote = await Quote.create({ text, author });
    res.status(201).json({ success: true, data: quote });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all quotes
// @route   GET /api/admin/quotes
// @access  Private/Admin
exports.getQuotes = async (req, res) => {
  try {
    const quotes = await Quote.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: quotes.length, data: quotes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete quote
// @route   DELETE /api/admin/quotes/:id
// @access  Private/Admin
exports.deleteQuote = async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id);
    if (!quote) {
      return res.status(404).json({ success: false, message: 'Quote not found' });
    }
    await Quote.deleteOne({ _id: req.params.id });
    res.status(200).json({ success: true, message: 'Quote removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a resource
// @route   POST /api/admin/resources
// @access  Private/Admin
exports.createResource = async (req, res) => {
  try {
    const { title, category, content, duration } = req.body;
    if (!title || !category || !content) {
      return res.status(400).json({ success: false, message: 'Title, category and content are required' });
    }

    const resource = await Resource.create({ title, category, content, duration });
    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get resources (admin route)
// @route   GET /api/admin/resources
// @access  Private/Admin
exports.getResources = async (req, res) => {
  try {
    const resources = await Resource.find({}).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: resources.length, data: resources });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete resource
// @route   DELETE /api/admin/resources/:id
// @access  Private/Admin
exports.deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ success: false, message: 'Resource not found' });
    }
    await Resource.deleteOne({ _id: req.params.id });
    res.status(200).json({ success: true, message: 'Resource removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student alerts/critical report list
// @route   GET /api/admin/reports
// @access  Private/Admin
exports.getReports = async (req, res) => {
  try {
    // Users with high stress levels (>= 7) or high burnout risk in their latest entry
    const criticalLogs = await MoodEntry.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$userId',
          latestEntry: { $first: '$$ROOT' },
        },
      },
      {
        $match: {
          $or: [
            { 'latestEntry.burnoutRisk': 'High' },
            { 'latestEntry.stressLevel': { $gte: 7 } },
          ],
        },
      },
    ]);

    // Populate user info
    const alerts = [];
    for (let log of criticalLogs) {
      const user = await User.findById(log._id);
      if (user) {
        alerts.push({
          userId: user._id,
          userName: user.fullName,
          email: user.email,
          examType: user.examType,
          latestMood: log.latestEntry.mood,
          stressLevel: log.latestEntry.stressLevel,
          burnoutRisk: log.latestEntry.burnoutRisk,
          loggedAt: log.latestEntry.createdAt,
        });
      }
    }

    res.status(200).json({ success: true, data: alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
