const mongoose = require("mongoose")

const assetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String,  required: true },
  provider: { type: String, required: true },
  value: { type: Number, required: true },
  description: { type: String, default:"" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  isDelete: {
        type: Boolean,
        default: false,
    },
})
const Asset=mongoose.model("Asset", assetSchema);
module.exports = Asset
