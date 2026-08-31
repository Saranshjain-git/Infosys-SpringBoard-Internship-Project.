const mongoose = require('mongoose');

const searchHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Optional to track anonymous guest searches
  },
  query: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    trim: true
  },
  ipAddress: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model('SearchHistory', searchHistorySchema);
