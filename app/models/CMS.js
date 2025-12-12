const mongoose = require("mongoose")

const cmsSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
})

module.exports = mongoose.model("CMS", cmsSchema)
