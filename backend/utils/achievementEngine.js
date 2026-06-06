const Achievement = require('../models/Achievement');
const MoodEntry = require('../models/MoodEntry');
const Journal = require('../models/Journal');

const BADGES = {
  FIRST_CHECKIN: {
    name: 'First Check-In',
    description: 'Began the mindfulness journey by completing the first mood entry.',
  },
  STREAK_3: {
    name: '3-Day Streak',
    description: 'Maintained consistency by logging daily wellness for 3 consecutive days.',
  },
  STREAK_7: {
    name: '7-Day Streak',
    description: 'Demonstrated high mindfulness commitment with a 7-day log streak.',
  },
  STREAK_30: {
    name: '30-Day Streak',
    description: 'Wellness Warrior! Completed a full 30-day daily check-in streak.',
  },
  JOURNAL_MASTER: {
    name: 'Journal Master',
    description: 'Deepened self-reflection by completing 5 or more journal reflections.',
  },
  STRESS_CHAMPION: {
    name: 'Stress Awareness Champion',
    description: 'Identified academic stress triggers in 3 or more mood logs.',
  },
  WELLNESS_WARRIOR: {
    name: 'Wellness Warrior',
    description: 'Achieved an Excellent wellness score (85+) on 3 separate days.',
  },
};

// Streak counter logic (returns current streak)
const checkStreak = (entries) => {
  if (!entries || entries.length === 0) return 0;

  const sorted = [...entries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const uniqueMidnights = [];
  const seenDates = new Set();

  for (let entry of sorted) {
    const d = new Date(entry.createdAt);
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

  if (diffDaysToday > 1) return 0;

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

// Check and unlock badges for a user
const checkAndUnlockBadges = async (userId) => {
  const unlockedBadges = [];

  try {
    const moodEntries = await MoodEntry.find({ userId });
    const totalCheckIns = moodEntries.length;
    const journalsCount = await Journal.countDocuments({ userId });

    // Fetch already unlocked badges
    const existingAchievements = await Achievement.find({ userId });
    const existingNames = new Set(existingAchievements.map((a) => a.badgeName));

    const unlock = async (badgeKey) => {
      const badge = BADGES[badgeKey];
      if (!existingNames.has(badge.name)) {
        const newAchievement = await Achievement.create({
          userId,
          badgeName: badge.name,
          badgeDescription: badge.description,
        });
        unlockedBadges.push(newAchievement);
      }
    };

    // 1. First Check-In
    if (totalCheckIns >= 1) {
      await unlock('FIRST_CHECKIN');
    }

    // 2. Streaks
    const streak = checkStreak(moodEntries);
    if (streak >= 3) await unlock('STREAK_3');
    if (streak >= 7) await unlock('STREAK_7');
    if (streak >= 30) await unlock('STREAK_30');

    // 3. Journal Master
    if (journalsCount >= 5) {
      await unlock('JOURNAL_MASTER');
    }

    // 4. Stress Awareness Champion
    const entriesWithTriggers = moodEntries.filter(
      (e) => e.triggers && e.triggers.length > 0
    ).length;
    if (entriesWithTriggers >= 3) {
      await unlock('STRESS_CHAMPION');
    }

    // 5. Wellness Warrior
    const excellentScoresCount = moodEntries.filter(
      (e) => e.wellnessScore >= 85
    ).length;
    if (excellentScoresCount >= 3) {
      await unlock('WELLNESS_WARRIOR');
    }
  } catch (error) {
    console.error('Error unlocking achievements:', error.message);
  }

  return unlockedBadges;
};

module.exports = { checkAndUnlockBadges, BADGES };
