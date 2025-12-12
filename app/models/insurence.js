const mongoose = require("mongoose");

const insuranceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: { 
    type: String, 
    required: true,
    enum: [
      'life_insurance',
      'home_insurance', 
      'health_insurance',
      'car_insurance',
      'travel_insurance',
      'other'
    ]
  },
  provider: { 
    type: String, 
    required: true
  },
  policyNumber: { type: String, required: true },
  coverageAmount: { type: Number, required: true },
  monthlyPremium: { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  beneficiary: { type: String, default: "" },
  propertyAddress: { type: String, default: "" },
  notes: { type: String, default: "", maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Insurance = mongoose.model("Insurance", insuranceSchema);
module.exports = Insurance;