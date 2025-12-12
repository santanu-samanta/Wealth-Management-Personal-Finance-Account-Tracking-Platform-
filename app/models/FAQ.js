const mongoose = require("mongoose");

const faqSchema = new mongoose.Schema({
    section_name: { type: String, required: true },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});
const FAQ = mongoose.model("FAQ", faqSchema);
module.exports = FAQ;
