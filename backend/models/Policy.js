const mongoose = require('mongoose');

const policySchema = new mongoose.Schema({
  policyId: {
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
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    trim: true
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
  status: {
    type: String,
    enum: ['Draft', 'Pending', 'Published', 'Archived', 'Rejected'],
    default: 'Draft'
  },
  reviewComments: {
    type: String
  },
  reviewHistory: [{
    status: String,
    comments: String,
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedAt: { type: Date, default: Date.now }
  }],
  state: {
    type: String,
    default: 'National'
  },
  date: {
    type: Date,
    default: Date.now
  },
  eligibility: [{
    type: String
  }],
  benefits: {
    type: String,
    required: true
  },
  applicationProcess: {
    type: String,
    required: true
  },
  views: {
    type: Number,
    default: 0
  },
  applicationsCount: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

module.exports = mongoose.model('Policy', policySchema);
