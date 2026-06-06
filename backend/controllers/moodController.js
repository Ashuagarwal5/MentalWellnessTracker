const MoodEntry = require('../models/MoodEntry');
const { checkAndUnlockBadges } = require('../utils/achievementEngine');

// Helper to calculate wellness score (0-100)
const calculateWellnessScore = (mood, stressLevel, energyLevel, sleepHours, studyHours, waterIntake) => {
  // 1. Mood Score
  let moodScore = 70; // Neutral default
  switch (mood) {
    case 'Happy': moodScore = 100; break;
    case 'Calm': moodScore = 90; break;
    case 'Neutral': moodScore = 70; break;
    case 'Sad': moodScore = 40; break;
    case 'Anxious': moodScore = 30; break;
    case 'Stressed': moodScore = 20; break;
    case 'Burned Out': moodScore = 10; break;
  }

  // 2. Sleep Score
  let sleepScore = 40;
  if (sleepHours >= 7 && sleepHours <= 9) {
    sleepScore = 100;
  } else if (sleepHours === 6 || sleepHours === 10) {
    sleepScore = 80;
  } else if (sleepHours === 5 || sleepHours === 11) {
    sleepScore = 60;
  }

  // 3. Stress Score (lower stress = higher score)
  const stressScore = (11 - stressLevel) * 10; // 1 -> 100, 10 -> 10

  // 4. Energy Score
  const energyScore = energyLevel * 10; // 10 -> 100, 1 -> 10

  // 5. Study Score (healthy balance 6-10 hours)
  let studyScore = 50;
  if (studyHours >= 6 && studyHours <= 10) {
    studyScore = 100;
  } else if ((studyHours >= 4 && studyHours < 6) || (studyHours > 10 && studyHours <= 12)) {
    studyScore = 80;
  } else if (studyHours === 0) {
    studyScore = 30;
  }

  // 6. Water Intake Score (target >= 2.5 liters)
  let waterScore = 40;
  if (waterIntake >= 2.5) {
    waterScore = 100;
  } else if (waterIntake >= 1.5) {
    waterScore = 70;
  }

  const average = (moodScore + sleepScore + stressScore + energyScore + studyScore + waterScore) / 6;
  return Math.round(average);
};

// Helper to determine burnout risk
const determineBurnoutRisk = (mood, stressLevel, sleepHours, studyHours, pastEntries) => {
  const isSevereMood = ['Stressed', 'Burned Out'].includes(mood);
  const isNegativeMood = ['Sad', 'Anxious', 'Stressed', 'Burned Out'].includes(mood);

  let avgStress = stressLevel;
  let avgSleep = sleepHours;
  let avgStudy = studyHours;

  if (pastEntries && pastEntries.length > 0) {
    const sumStress = pastEntries.reduce((sum, e) => sum + e.stressLevel, 0) + stressLevel;
    const sumSleep = pastEntries.reduce((sum, e) => sum + e.sleepHours, 0) + sleepHours;
    const sumStudy = pastEntries.reduce((sum, e) => sum + e.studyHours, 0) + studyHours;
    const count = pastEntries.length + 1;
    avgStress = sumStress / count;
    avgSleep = sumSleep / count;
    avgStudy = sumStudy / count;
  }

  // Risk conditions
  if (mood === 'Burned Out' || (avgStress >= 7.5 && avgSleep < 5.5) || (avgStress >= 7 && isSevereMood && avgSleep < 6)) {
    return 'High';
  } else if (isNegativeMood || avgStress >= 5 || avgSleep < 6.5 || avgStudy > 11) {
    return 'Medium';
  } else {
    return 'Low';
  }
};

// @desc    Create a daily mood check-in
// @route   POST /api/mood
// @access  Private
exports.createMoodEntry = async (req, res) => {
  try {
    const { mood, stressLevel, energyLevel, sleepHours, studyHours, waterIntake, notes, triggers } = req.body;

    // Fetch past entries to analyze trends (limit to last 4 entries)
    const pastEntries = await MoodEntry.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(4);

    const wellnessScore = calculateWellnessScore(mood, stressLevel, energyLevel, sleepHours, studyHours, waterIntake);
    const burnoutRisk = determineBurnoutRisk(mood, stressLevel, sleepHours, studyHours, pastEntries);

    const moodEntry = await MoodEntry.create({
      userId: req.user.id,
      mood,
      stressLevel,
      energyLevel,
      sleepHours,
      studyHours,
      waterIntake,
      notes,
      triggers: triggers || [],
      burnoutRisk,
      wellnessScore,
    });

    // Check and trigger achievements
    const newlyUnlockedBadges = await checkAndUnlockBadges(req.user.id);

    res.status(201).json({
      success: true,
      data: moodEntry,
      newBadges: newlyUnlockedBadges,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all mood entries for user
// @route   GET /api/mood
// @access  Private
exports.getMoodEntries = async (req, res) => {
  try {
    const entries = await MoodEntry.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: entries.length, data: entries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single mood entry by ID
// @route   GET /api/mood/:id
// @access  Private
exports.getMoodEntryById = async (req, res) => {
  try {
    const entry = await MoodEntry.findById(req.params.id);

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Mood entry not found' });
    }

    // Check ownership
    if (entry.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to access this entry' });
    }

    res.status(200).json({ success: true, data: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update mood entry
// @route   PUT /api/mood/:id
// @access  Private
exports.updateMoodEntry = async (req, res) => {
  try {
    const { mood, stressLevel, energyLevel, sleepHours, studyHours, waterIntake, notes, triggers } = req.body;
    let entry = await MoodEntry.findById(req.params.id);

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Mood entry not found' });
    }

    // Check ownership
    if (entry.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to modify this entry' });
    }

    // Fetch past entries excluding the current one
    const pastEntries = await MoodEntry.find({ userId: req.user.id, _id: { $ne: req.params.id } })
      .sort({ createdAt: -1 })
      .limit(4);

    // Recalculate
    const finalMood = mood || entry.mood;
    const finalStress = stressLevel !== undefined ? stressLevel : entry.stressLevel;
    const finalEnergy = energyLevel !== undefined ? energyLevel : entry.energyLevel;
    const finalSleep = sleepHours !== undefined ? sleepHours : entry.sleepHours;
    const finalStudy = studyHours !== undefined ? studyHours : entry.studyHours;
    const finalWater = waterIntake !== undefined ? waterIntake : entry.waterIntake;

    const wellnessScore = calculateWellnessScore(finalMood, finalStress, finalEnergy, finalSleep, finalStudy, finalWater);
    const burnoutRisk = determineBurnoutRisk(finalMood, finalStress, finalSleep, finalStudy, pastEntries);

    entry = await MoodEntry.findByIdAndUpdate(
      req.params.id,
      {
        mood: finalMood,
        stressLevel: finalStress,
        energyLevel: finalEnergy,
        sleepHours: finalSleep,
        studyHours: finalStudy,
        waterIntake: finalWater,
        notes: notes !== undefined ? notes : entry.notes,
        triggers: triggers !== undefined ? triggers : entry.triggers,
        burnoutRisk,
        wellnessScore,
      },
      { new: true, runValidators: true }
    );

    // Recheck badges
    const newlyUnlockedBadges = await checkAndUnlockBadges(req.user.id);

    res.status(200).json({
      success: true,
      data: entry,
      newBadges: newlyUnlockedBadges,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete mood entry
// @route   DELETE /api/mood/:id
// @access  Private
exports.deleteMoodEntry = async (req, res) => {
  try {
    const entry = await MoodEntry.findById(req.params.id);

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Mood entry not found' });
    }

    // Check ownership
    if (entry.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this entry' });
    }

    await MoodEntry.deleteOne({ _id: req.params.id });

    res.status(200).json({ success: true, message: 'Mood entry removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
