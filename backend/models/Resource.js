const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a resource title'],
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: ['Breathing', 'Affirmation', 'Study Break', 'Focus Tip', 'Article'],
  },
  content: {
    type: String,
    required: [true, 'Please add content text or description'],
    trim: true,
  },
  duration: {
    type: String, // e.g. "5 mins", "10 mins"
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Resource', ResourceSchema);
