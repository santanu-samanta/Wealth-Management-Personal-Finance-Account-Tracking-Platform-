const User = require("../models/User");
const multer = require("multer");
const path = require("path");
const bcrypt = require("bcryptjs");
const { passwordhash } = require("../helper/passwordhash");

exports.profile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate(
            "subscription.plan"
        );
        res.render("profile/index", { user });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};
exports.deleteprofile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.render("auth/delete-profile", { user });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};
exports.deleteprofiledata = async (req, res) => {
    try {
        const userId = req.user.id;
        const { confirmEmail } = req.body;

        // Find user
        const user = await User.findById(userId);

        if (!user) {
            req.flash("warning", "User not found");
            return res.redirect("/delete-profile");
        }

        // Verify email matches
        if (user.email !== confirmEmail) {
            req.flash("warning", "Email Not Found");
            return res.redirect("/delete-profile");
        }

        // Delete user (you might want to soft delete instead)
        await User.findByIdAndUpdate(userId, {
            isDeleted: true,
        });

        // Optional: Log the user out by clearing session
        res.clearCookie("userToken", {
            httpOnly: true,
            // sameSite: "strict",
            // secure: true,
        });
        req.flash("success", "Account deleted successfully");
        return res.redirect("/");
    } catch (error) {
        console.log(error);
        req.flash("error", "Error");
        return res.redirect("/delete-profile");
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { firstName, lastName, email, phone } = req.body;
        const existingEmail = await User.findOne({
            email,
            _id: { $ne: req.user._id },
        });

        if (!existingEmail) {
            req.flash("warning", "User not  exist");
            return res.redirect("/profile");
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { firstName, lastName, email, phone, updatedAt: new Date() },
            { new: true }
        );
        req.flash("success", "Profile updated successfully");
        return res.redirect("/profile");
    } catch (error) {
        console.log(error);
        req.flash("error", "Error");
        return res.redirect("/profile");
    }
};

exports.uploadProfileImage = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { firstName, lastName, email, phone, updatedAt: new Date() },
            { new: true }
        );
        if (!req.file) {
            req.flash("warning", "No file uploaded");
            return res.redirect("/profile");
        }

        const profileImage = `/uploads/profiles/${req.file.filename}`;
        await User.findByIdAndUpdate(req.user.id, {
            profileImage: profileImage,
        });
        req.flash("success", "Profile image updated");
        return res.redirect("/profile");
    } catch (error) {
        console.log(error);
        req.flash("error", "Error");
        return res.redirect("/profile");
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;

        const user = await User.findById(req.user.id);
        const passwordcompaare = await bcrypt.compare(
            oldPassword,
            user.password
        );
        if (!passwordcompaare) {
            req.flash("warning", "Increct Old Password");
            return res.redirect("/update-password");
        }
        const hashpassword = await passwordhash(newPassword);
        const updatepassword = await User.findByIdAndUpdate(user._id, {
            password: hashpassword,
        });

        req.flash("success", "Password changed successfully");
        return res.redirect("/update-password");
    } catch (error) {
        console.log(error);
        req.flash("error", "Error");
        return res.redirect("/update-password");
    }
};
