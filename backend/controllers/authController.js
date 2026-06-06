const User = require('../models/User');
const MoodEntry = require('../models/MoodEntry');
const Journal = require('../models/Journal');
const Achievement = require('../models/Achievement');
const jwt = require('jsonwebtoken');

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Send response with token cookie
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  const options = {
    expires: new Date(
      Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  };

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        examType: user.examType,
        avatar: user.avatar,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
};

// Streak Calculation Helper
const calculateStreak = (entries) => {
  if (!entries || entries.length === 0) return 0;

  // Sort descending by date
  const sorted = [...entries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const uniqueMidnights = [];
  const seenDates = new Set();

  for (let entry of sorted) {
    const d = new Date(entry.createdAt);
    // Year-Month-Date unique string
    const dateStr = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    if (!seenDates.has(dateStr)) {
      seenDates.add(dateStr);
      uniqueMidnights.push(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
    }
  }

  if (uniqueMidnights.length === 0) return 0;

  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffTimeToday = todayMidnight - uniqueMidnights[0];
  const diffDaysToday = Math.floor(diffTimeToday / (1000 * 60 * 60 * 24));

  // If the last check-in was more than 1 day ago, streak is broken
  if (diffDaysToday > 1) {
    return 0;
  }

  let streak = 1;
  for (let i = 0; i < uniqueMidnights.length - 1; i++) {
    const diff = uniqueMidnights[i] - uniqueMidnights[i + 1];
    const diffDays = Math.round(diff / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res) => {
  try {
    const { fullName, email, password, examType } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already registered with this email' });
    }

    // Determine role (first registered user in empty DB can be admin, or default to student)
    const count = await User.countDocuments({});
    const role = count === 0 ? 'admin' : 'student';

    const user = await User.create({
      fullName,
      email: email.toLowerCase(),
      password,
      examType,
      role,
    });

    sendTokenResponse(user, 201, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Log in user
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    // Check for user
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Set cookie duration based on rememberMe
    const expireTime = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const token = generateToken(user._id);

    const options = {
      expires: new Date(Date.now() + expireTime),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
    };

    res
      .status(200)
      .cookie('token', token, options)
      .json({
        success: true,
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          examType: user.examType,
          avatar: user.avatar,
          role: user.role,
          createdAt: user.createdAt,
        },
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user profile and statistics
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Compute wellness stats
    const moodEntries = await MoodEntry.find({ userId: user._id });
    const journalEntries = await Journal.countDocuments({ userId: user._id });
    const badges = await Achievement.find({ userId: user._id });

    const streak = calculateStreak(moodEntries);

    let avgWellnessScore = 0;
    let avgStressLevel = 0;
    let avgSleepHours = 0;

    if (moodEntries.length > 0) {
      const totalWellness = moodEntries.reduce((sum, entry) => sum + entry.wellnessScore, 0);
      const totalStress = moodEntries.reduce((sum, entry) => sum + entry.stressLevel, 0);
      const totalSleep = moodEntries.reduce((sum, entry) => sum + entry.sleepHours, 0);

      avgWellnessScore = Math.round(totalWellness / moodEntries.length);
      avgStressLevel = Number((totalStress / moodEntries.length).toFixed(1));
      avgSleepHours = Number((totalSleep / moodEntries.length).toFixed(1));
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        examType: user.examType,
        avatar: user.avatar,
        role: user.role,
        createdAt: user.createdAt,
      },
      stats: {
        checkInStreak: streak,
        totalCheckIns: moodEntries.length,
        totalJournals: journalEntries,
        unlockedBadges: badges.length,
        badges: badges,
        avgWellnessScore,
        avgStressLevel,
        avgSleepHours,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { fullName, examType } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (fullName) {
      user.fullName = fullName;
      // Re-generate avatar using new name
      user.avatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}`;
    }
    if (examType) user.examType = examType;

    await user.save();

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        examType: user.examType,
        avatar: user.avatar,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
