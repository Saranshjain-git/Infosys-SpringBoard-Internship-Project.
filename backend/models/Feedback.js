const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    required: true,
    unique: true,
    default: () => `TCK-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Optional to allow anonymous or guest inquiries
  },
  name: {
    type: String, // Optional fallback name
    trim: true
  },
  email: {
    type: String, // Optional fallback email
    trim: true,
    lowercase: true
  },
  type: {
    type: String,
    enum: ['feedback', 'issue', 'help_desk', 'contact'],
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  issueType: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Resolved'],
    default: 'Open'
  },
  response: {
    type: String,
    default: ''
  },
  respondedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  respondedAt: {
    type: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
