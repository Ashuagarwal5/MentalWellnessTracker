const mongoose = require('mongoose');

const JournalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  gratitude: {
    type: String,
    required: [true, 'Please add what you are grateful for'],
    trim: true,
  },
  stressReason: {
    type: String,
    required: [true, 'Please add what stressed you today'],
    trim: true,
  },
  achievements: {
    type: String,
    required: [true, 'Please add what went well today'],
    trim: true,
  },
  tomorrowGoal: {
    type: String,
    required: [true, "Please add tomorrow's goals"],
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Journal', JournalSchema);
