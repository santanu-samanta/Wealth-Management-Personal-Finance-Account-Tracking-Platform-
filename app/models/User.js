const mongoose = require("mongoose");
const schema = mongoose.Schema;
const userSchema = new schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    profileImage: { type: String },
    subscription: {
        plan: { type: mongoose.Schema.Types.ObjectId, ref: "Subscription" },
        status: {
            type: String,
            enum: ["active", "inactive", "expired"],
            default: "inactive",
        },
        expiryDate: Date,
        stripeId: String,
    },
    isBlocked: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    isAdmin: {
        type: Boolean,
        default: false,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
    isVerify: {
        type: Boolean,
        default: false,
    },
    isAdminDelete: {
        type: Boolean,
        default: false,
    },
    adminDeleteRession: {
        type: String,
        default: "",
    },
    lastLogin: { type: Date }, 
    loginCount: { type: Number, default: 0 }, 
});

const User = mongoose.model("User", userSchema);
module.exports = User;
