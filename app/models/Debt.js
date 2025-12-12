// models/Debt.js
const mongoose = require("mongoose");

const debtSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  type: { 
    type: String, 
    enum: [
      "mortgage", 
      "car_loan", 
      "credit_card", 
      "personal_loan", 
      "student_loan", 
      "other"
    ], 
    required: true 
  },
  name: { 
    type: String, 
    required: true,
    trim: true 
  },
  provider: { 
    type: String, 
    required: true,
    trim: true 
  },
  amount: { 
    type: Number, 
    required: true,
    min: 0.01
  },
  interestRate: { 
    type: Number, 
    min: 0,
    max: 100,
    default: 0
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  accountNumber: { 
    type: String,
    trim: true
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: { 
    type: Date, 
    default: Date.now 
  }
});



const Debt = mongoose.model("Debt", debtSchema);
module.exports = Debt;