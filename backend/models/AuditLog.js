const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  user: {
    type: String, // Username or email as fallback, e.g. "System" or "Rajesh Kumar"
    required: true
  },
  role: {
    type: String,
    required: true
  },
  action: {
    type: String,
    required: true,
    trim: true
  },
  resource: {
    type: String,
    required: true,
    trim: true
  },
  ip: {
    type: String,
    default: '127.0.0.1'
  },
  severity: {
    type: String,
    enum: ['info', 'warning', 'success', 'error'],
    default: 'info'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', auditLogSchema);
