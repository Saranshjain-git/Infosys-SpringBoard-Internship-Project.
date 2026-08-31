const mongoose = require('mongoose');

const policyVersionSchema = new mongoose.Schema({
  policy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Policy',
    required: true
  },
  version: {
    type: Number,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  ministry: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  state: {
    type: String,
    default: 'National'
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
  status: {
    type: String,
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('PolicyVersion', policyVersionSchema);
