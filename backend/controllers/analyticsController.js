const MoodEntry = require('../models/MoodEntry');
const Journal = require('../models/Journal');
const User = require('../models/User');

// Helper to format Date to 'MMM DD'
const formatDate = (date) => {
  const d = new Date(date);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}`;
};

// Map mood string to integer value for charts
const getMoodValue = (mood) => {
  switch (mood) {
    case 'Happy': return 7;
    case 'Calm': return 6;
    case 'Neutral': return 5;
    case 'Sad': return 4;
    case 'Anxious': return 3;
    case 'Stressed': return 2;
    case 'Burned Out': return 1;
    default: return 4;
  }
};

// @desc    Get dashboard metrics summary
// @route   GET /api/analytics/dashboard
// @access  Private
exports.getDashboardAnalytics = async (req, res) => {
  try {
    const entries = await MoodEntry.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const latestEntry = entries[0];

    // Defaults if no entries logged yet
    let stats = {
      todayMood: 'Not Logged',
      wellnessScore: 0,
      stressIndicator: 0,
      burnoutRiskStatus: 'Low',
      studyBalanceScore: 0,
      checkInStreak: 0,
    };

    if (latestEntry) {
      // Study Balance calculation: target is 6-10 hours of study with 7-9 hours of sleep
      // Penalty for over-studying (> 12 hours) or under-studying (0 hours)
      let balance = 100;
      if (latestEntry.studyHours > 12) balance -= (latestEntry.studyHours - 12) * 10;
      if (latestEntry.studyHours < 4) balance -= (4 - latestEntry.studyHours) * 15;
      if (latestEntry.sleepHours < 7) balance -= (7 - latestEntry.sleepHours) * 10;
      balance = Math.max(0, Math.min(100, Math.round(balance)));

      stats = {
        todayMood: latestEntry.mood,
        wellnessScore: latestEntry.wellnessScore,
        stressIndicator: latestEntry.stressLevel,
        burnoutRiskStatus: latestEntry.burnoutRisk,
        studyBalanceScore: balance,
      };
    }

    // Get streak
    const userProfileResponse = await User.findById(req.user.id);
    // Let's count streak
    let streak = 0;
    if (entries.length > 0) {
      const uniqueMidnights = [];
      const seenDates = new Set();
      for (let entry of entries) {
        const d = new Date(entry.createdAt);
        const dateStr = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        if (!seenDates.has(dateStr)) {
          seenDates.add(dateStr);
          uniqueMidnights.push(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
        }
      }
      const today = new Date();
      const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const diffTimeToday = todayMidnight - uniqueMidnights[0];
      const diffDaysToday = Math.floor(diffTimeToday / (1000 * 60 * 60 * 24));

      if (diffDaysToday <= 1) {
        streak = 1;
        for (let i = 0; i < uniqueMidnights.length - 1; i++) {
          const diff = uniqueMidnights[i] - uniqueMidnights[i + 1];
          const diffDays = Math.round(diff / (1000 * 60 * 60 * 24));
          if (diffDays === 1) {
            streak++;
          } else {
            break;
          }
        }
      }
    }
    stats.checkInStreak = streak;

    // Get recent journal entry
    const recentJournal = await Journal.findOne({ userId: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      stats,
      recentJournal: recentJournal || null,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get mood trend analytics
// @route   GET /api/analytics/mood
// @access  Private
exports.getMoodAnalytics = async (req, res) => {
  try {
    const entries = await MoodEntry.find({ userId: req.user.id })
      .sort({ createdAt: 1 })
      .limit(30);

    const moodTrends = entries.map((entry) => ({
      id: entry._id,
      date: formatDate(entry.createdAt),
      mood: entry.mood,
      value: getMoodValue(entry.mood),
      wellnessScore: entry.wellnessScore,
    }));

    res.status(200).json({ success: true, data: moodTrends });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get stress level trends
// @route   GET /api/analytics/stress
// @access  Private
exports.getStressAnalytics = async (req, res) => {
  try {
    const entries = await MoodEntry.find({ userId: req.user.id })
      .sort({ createdAt: 1 })
      .limit(30);

    const stressData = entries.map((entry) => ({
      id: entry._id,
      date: formatDate(entry.createdAt),
      stressLevel: entry.stressLevel,
      energyLevel: entry.energyLevel,
      wellnessScore: entry.wellnessScore,
    }));

    res.status(200).json({ success: true, data: stressData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get sleep vs mood trends
// @route   GET /api/analytics/sleep
// @access  Private
exports.getSleepAnalytics = async (req, res) => {
  try {
    const entries = await MoodEntry.find({ userId: req.user.id })
      .sort({ createdAt: 1 })
      .limit(30);

    const sleepData = entries.map((entry) => ({
      id: entry._id,
      date: formatDate(entry.createdAt),
      sleepHours: entry.sleepHours,
      studyHours: entry.studyHours,
      wellnessScore: entry.wellnessScore,
      moodValue: getMoodValue(entry.mood),
    }));

    res.status(200).json({ success: true, data: sleepData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get stress trigger counts
// @route   GET /api/analytics/triggers
// @access  Private
exports.getTriggerAnalytics = async (req, res) => {
  try {
    const entries = await MoodEntry.find({ userId: req.user.id });
    const triggerCounts = {};

    entries.forEach((entry) => {
      if (entry.triggers && entry.triggers.length > 0) {
        entry.triggers.forEach((trigger) => {
          triggerCounts[trigger] = (triggerCounts[trigger] || 0) + 1;
        });
      }
    });

    const triggerData = Object.keys(triggerCounts).map((key) => ({
      name: key,
      count: triggerCounts[key],
    })).sort((a, b) => b.count - a.count);

    res.status(200).json({ success: true, data: triggerData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
