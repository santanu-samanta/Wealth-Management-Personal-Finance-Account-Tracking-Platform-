const mongoose = require("mongoose");

const supportSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    subject: { type: String, required: true },
    query: { type: String, required: true },
    status: { type: String, enum: ["pending", "replied"], default: "pending" },
    reply: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
});
const Support=mongoose.model("Support", supportSchema);
module.exports = Support;
