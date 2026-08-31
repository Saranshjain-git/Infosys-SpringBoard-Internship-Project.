const mongoose = require('mongoose');

const schemeSchema = new mongoose.Schema({
  schemeId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  policy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Policy'
  },
  ministry: {
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    required: true,
    trim: true
  },
  departmentRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['Draft', 'Pending', 'Published', 'Rejected', 'Open', 'Closed'],
    default: 'Draft'
  },
  reviewComments: {
    type: String,
    default: ''
  },
  reviewHistory: [{
    status: String,
    comments: String,
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedAt: { type: Date, default: Date.now }
  }],
  deadline: {
    type: String, // String to support values like 'Ongoing' or date string
    required: true
  },
  benefit: {
    type: String,
    required: true
  },
  applicantsCount: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

module.exports = mongoose.model('Scheme', schemeSchema);
