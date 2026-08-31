const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    enum: ['citizen', 'government', 'admin']
  },
  permissions: [{
    type: String,
    required: true
  }],
  description: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model('Role', roleSchema);
