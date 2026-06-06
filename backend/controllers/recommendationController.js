const MoodEntry = require('../models/MoodEntry');
const Quote = require('../models/Quote');
const Resource = require('../models/Resource');

// @desc    Get personalized wellness recommendations
// @route   GET /api/recommendations
// @access  Private
exports.getRecommendations = async (req, res) => {
  try {
    // 1. Get latest mood check-in
    const latestEntry = await MoodEntry.findOne({ userId: req.user.id })
      .sort({ createdAt: -1 });

    let recommendations = [];
    let queryCategories = [];

    // Default recommendations if no logs yet
    if (!latestEntry) {
      recommendations.push({
        title: 'Start by tracking your mood',
        type: 'Mindfulness',
        description: 'Complete your first daily check-in to unlock personalized recommendations.',
      });
      queryCategories = ['Affirmation', 'Focus Tip'];
    } else {
      const { mood, stressLevel, sleepHours, studyHours, burnoutRisk } = latestEntry;

      // Rule-based logic
      if (burnoutRisk === 'High') {
        recommendations.push({
          title: 'High Burnout Warning: Immediate Study Break',
          type: 'Action',
          description: 'You are studying intensely under high stress. Take a complete 30-minute off-screen break. Try the Guided Box Breathing exercise.',
        });
        queryCategories.push('Breathing');
        queryCategories.push('Study Break');
      } else if (burnoutRisk === 'Medium') {
        recommendations.push({
          title: 'Prevent Burnout: Paced Study',
          type: 'Focus',
          description: 'Consider breaking your study sessions into 50-minute blocks with 10-minute active breaks in between.',
        });
        queryCategories.push('Study Break');
        queryCategories.push('Focus Tip');
      }

      if (stressLevel >= 7) {
        recommendations.push({
          title: 'Reduce Stress: Slow Down',
          type: 'Relaxation',
          description: 'Your stress indicator is high. Try doing a 4-7-8 deep breathing technique or taking a short walk.',
        });
        if (!queryCategories.includes('Breathing')) queryCategories.push('Breathing');
      }

      if (sleepHours < 6) {
        recommendations.push({
          title: 'Sleep Improvement: Wind Down',
          type: 'Sleep',
          description: 'Getting less than 6 hours of sleep impairs cognitive recall. Try a digital detox 30 minutes before bed tonight.',
        });
        queryCategories.push('Article');
      }

      if (studyHours > 10) {
        recommendations.push({
          title: 'Study-Life Balance: Active Recharge',
          type: 'Exercise',
          description: 'You have logged over 10 study hours. Spend at least 15 minutes stretching or talking to a friend to reset your mind.',
        });
        if (!queryCategories.includes('Study Break')) queryCategories.push('Study Break');
      }

      if (['Sad', 'Anxious', 'Burned Out'].includes(mood)) {
        recommendations.push({
          title: 'Emotional Support: Daily Affirmation',
          type: 'Mindset',
          description: 'It is okay to have tough days. Be kind to yourself. You are more than your exam scores.',
        });
        queryCategories.push('Affirmation');
      }
    }

    // Fallbacks
    if (recommendations.length === 0) {
      recommendations.push({
        title: 'Keep Up the Good Work!',
        type: 'General',
        description: 'Your wellness scores are balanced. Maintain your current sleep and hydration schedules.',
      });
      queryCategories.push('Focus Tip');
    }

    // 2. Fetch resources matching the active categories
    if (queryCategories.length === 0) {
      queryCategories = ['Breathing', 'Affirmation', 'Focus Tip'];
    }

    const matchedResources = await Resource.find({
      category: { $in: queryCategories },
    }).limit(3);

    // 3. Fetch a random quote
    const count = await Quote.countDocuments({});
    let randomQuote = {
      text: 'Believe you can and you are halfway there.',
      author: 'Theodore Roosevelt',
    };

    if (count > 0) {
      const randomIdx = Math.floor(Math.random() * count);
      const dbQuote = await Quote.findOne().skip(randomIdx);
      if (dbQuote) {
        randomQuote = {
          text: dbQuote.text,
          author: dbQuote.author,
        };
      }
    }

    res.status(200).json({
      success: true,
      recommendations,
      resources: matchedResources,
      quote: randomQuote,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
