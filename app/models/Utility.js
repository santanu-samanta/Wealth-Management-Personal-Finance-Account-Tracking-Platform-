const mongoose = require('mongoose');

const utilitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  utilityType: {
    type: String,
    enum: ['energy', 'water', 'other'],
    required: true
  },
  provider: {
    type: String,
    required: true
  },
  accountNumber: {
    type: String,
    required: true
  },
  accountHolder: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  addedDate: {
    type: Date,
    default: Date.now
  },
  billingAddress: {
    street: String,
    city: String,
    postcode: String,
    country: {
      type: String,
      default: 'UK'
    }
  },
  billingDay: {
    type: Number,
    min: 1,
    max: 31
  },
  averageMonthlyBill: {
    type: Number,
    min: 0
  },
  // New metadata field for additional information
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});



const Utility = mongoose.model('Utility', utilitySchema);
module.exports = Utility;