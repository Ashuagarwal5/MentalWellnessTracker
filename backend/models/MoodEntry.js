const mongoose = require('mongoose');

const MoodEntrySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  mood: {
    type: String,
    required: [true, 'Please add a mood value'],
    enum: [
      'Happy',
      'Calm',
      'Neutral',
      'Sad',
      'Stressed',
      'Anxious',
      'Burned Out',
    ],
  },
  stressLevel: {
    type: Number,
    required: [true, 'Please add a stress level (1-10)'],
    min: 1,
    max: 10,
  },
  energyLevel: {
    type: Number,
    required: [true, 'Please add an energy level (1-10)'],
    min: 1,
    max: 10,
  },
  sleepHours: {
    type: Number,
    required: [true, 'Please add sleep hours'],
    min: 0,
    max: 24,
  },
  studyHours: {
    type: Number,
    required: [true, 'Please add study hours'],
    min: 0,
    max: 24,
  },
  waterIntake: {
    type: Number,
    required: [true, 'Please add water intake in liters'],
    min: 0,
  },
  notes: {
    type: String,
    trim: true,
  },
  triggers: [{
    type: String,
    enum: [
      'Exam Pressure',
      'Low Mock Scores',
      'Family Expectations',
      'Social Media',
      'Peer Comparison',
      'Lack of Sleep',
      'Time Management',
      'Result Anxiety',
      'Academic Backlogs',
    ],
  }],
  burnoutRisk: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: true,
  },
  wellnessScore: {
    type: Number,
    min: 0,
    max: 100,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('MoodEntry', MoodEntrySchema);
