const mongoose = require('mongoose');

const QuoteSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Please add quote text'],
    trim: true,
  },
  author: {
    type: String,
    default: 'Anonymous',
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Quote', QuoteSchema);
