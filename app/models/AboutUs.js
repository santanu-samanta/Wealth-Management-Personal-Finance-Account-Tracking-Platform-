const mongoose = require("mongoose");

const aboutUsSchema = new mongoose.Schema({
    section: { type: String, required: true }, // e.g., "mission", "vision", "history"
    title: { type: String, required: true },
    content: { type: String, required: true },
    image: { type: String, default:''},
    order: { type: Number, default: 0 },
    icon: { type: String }, // FontAwesome icon class
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const AboutUs = mongoose.model("AboutUs", aboutUsSchema);
module.exports = AboutUs;