const mongoose = require("mongoose");

const privacyPolicySchema = new mongoose.Schema(
    {
        policyType: {
            type: String,
            enum: ["privacypolicy", "datapolicy", "termsandconditions"],
            required: true,
            trim: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        content: {
            type: String, // HTML content from Quill
            required: true,
        },
    },
    { timestamps: true }
);

const PrivacyPolicy = mongoose.model("PrivacyPolicy", privacyPolicySchema);

module.exports = PrivacyPolicy;
