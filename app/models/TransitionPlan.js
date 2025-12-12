// models/TransitionPlan.js
const mongoose = require("mongoose");

const transitionPlanSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    executors: [
        {
            name: {
                type: String,
                required: true,
            },
            email: {
                type: String,
                required: true,
                lowercase: true,
            },
            phone: {
                type: String,
                required: true,
            },
            relationship: {
                type: String,
                default: "Not specified",
            },
            status: {
                type: String,
                enum: ["pending", "accepted", "rejected"],
                default: "pending",
            },
            accessLevel: {
                type: String,
                enum: ["requested", "granted", "revoked"],
                default: "requested",
            },
            invitationSent: {
                type: Boolean,
                default: false,
            },
            invitationSentDate: Date,
            accessGrantedDate: Date,
        },
    ],
    beneficiaries: [
        {
            name: {
                type: String,
                required: true,
            },
            email: {
                type: String,
                required: true,
                lowercase: true,
            },
            phone: {
                type: String,
                required: true,
            },
            allocation: {
                type: String,
                default: "Not specified",
            },
            status: {
                type: String,
                enum: ["active", "inactive"],
                default: "active",
            },
            notificationSent: {
                type: Boolean,
                default: false,
            },
        },
    ],
    status: {
        type: String,
        enum: ["draft", "active", "suspended"],
        default: "draft",
    },
    lastUpdated: {
        type: Date,
        default: Date.now,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});
const TransitionPlan = mongoose.model("TransitionPlan", transitionPlanSchema);
module.exports = TransitionPlan;
