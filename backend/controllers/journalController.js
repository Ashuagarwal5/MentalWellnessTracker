const Journal = require('../models/Journal');
const { checkAndUnlockBadges } = require('../utils/achievementEngine');

// @desc    Create a new journal entry
// @route   POST /api/journal
// @access  Private
exports.createJournal = async (req, res) => {
  try {
    const { gratitude, stressReason, achievements, tomorrowGoal } = req.body;

    const journal = await Journal.create({
      userId: req.user.id,
      gratitude,
      stressReason,
      achievements,
      tomorrowGoal,
    });

    // Check achievements (e.g. Journal Master for >= 5 journals)
    const newlyUnlockedBadges = await checkAndUnlockBadges(req.user.id);

    res.status(201).json({
      success: true,
      data: journal,
      newBadges: newlyUnlockedBadges,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all journal entries for user (with search and date filter)
// @route   GET /api/journal
// @access  Private
exports.getJournals = async (req, res) => {
  try {
    const { search, startDate, endDate } = req.query;
    const query = { userId: req.user.id };

    // Text search filter
    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [
        { gratitude: regex },
        { stressReason: regex },
        { achievements: regex },
        { tomorrowGoal: regex },
      ];
    }

    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    const journals = await Journal.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: journals.length,
      data: journals,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a journal entry
// @route   PUT /api/journal/:id
// @access  Private
exports.updateJournal = async (req, res) => {
  try {
    const { gratitude, stressReason, achievements, tomorrowGoal } = req.body;
    let journal = await Journal.findById(req.params.id);

    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal entry not found' });
    }

    // Check ownership
    if (journal.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to edit this journal' });
    }

    journal = await Journal.findByIdAndUpdate(
      req.params.id,
      {
        gratitude: gratitude || journal.gratitude,
        stressReason: stressReason || journal.stressReason,
        achievements: achievements || journal.achievements,
        tomorrowGoal: tomorrowGoal || journal.tomorrowGoal,
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: journal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a journal entry
// @route   DELETE /api/journal/:id
// @access  Private
exports.deleteJournal = async (req, res) => {
  try {
    const journal = await Journal.findById(req.params.id);

    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal entry not found' });
    }

    // Check ownership
    if (journal.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this journal' });
    }

    await Journal.deleteOne({ _id: req.params.id });

    res.status(200).json({ success: true, message: 'Journal entry removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
