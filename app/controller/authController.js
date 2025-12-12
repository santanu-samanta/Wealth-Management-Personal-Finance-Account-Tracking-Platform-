const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");
const {
    authValidators,
    authsignup,
    login,
} = require("../middleware/validators");
const User = require("../models/User");
const { passwordhash } = require("../helper/passwordhash");
const verifyemail = require("../helper/verifyemail");
const { generateTokens, setUserCookies, logoutUser } = require("../middleware/auth");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});


exports.signup = async (req, res) => {
    try {
        const { error, value } = authsignup.validate(req.body);

        if (error) {
            const messages = error.details.map((d) => d.message);
            req.flash("warning", messages);
            return res.redirect("/signup");
        }

        const { firstName, lastName, email, phone, password } = value;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            req.flash("warning", "Email already registered");
            return res.redirect("/signup");
        }

        const passhash = await passwordhash(password);
        const user = new User({
            firstName,
            lastName,
            email,
            phone,
            password: passhash,
        });
        const usersavedata = await user.save();

        if (usersavedata) {
            const emaildeata = await verifyemail(email);
            if (emaildeata) {
                req.flash("success", "User Register And Verify email Send ");
                return res.redirect("/subscription");
            }
            req.flash("warning", "User Register And Verify email not Send ");
            return res.redirect("/subscription");
        }

        req.flash("error", "Server Error");
        return res.redirect("/signup");
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

exports.emailVerify = async (req, res) => {
    try {
        console.log("hello");
        const user = req.user;

        const usereesistchack = await User.findOne({ email: user.email });
        if (!usereesistchack) {
            req.flash("warning", "User Not Exist In our System");
            return res.redirect("/signup");
        }
        if (usereesistchack.isVerify) {
            req.flash("warning", "User Already Verified");
            return res.redirect("/login");
        }
        const verifyemail = await User.findByIdAndUpdate(usereesistchack._id, {
            isVerify: true,
        });
        if (verifyemail) {
            req.flash("success", "Email Verify successfully Login!");
            return res.redirect("/login");
        }
        req.flash("warning", "Email Not Verify");
        return res.redirect("/login");
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { error, value } = login.validate(req.body);

        if (error) {
            const messages = error.details.map((d) => d.message);
            req.flash("warning", messages);
            return res.redirect("/login");
        }

        const { email, password } = value;
        const user = await User.findOne({ email });

        // Validation checks
        if (!user) {
            req.flash("warning", `Invalid email or password`);
            return res.redirect("/login");
        }

        if (user.isDeleted) {
            req.flash("warning", `Account not found`);
            return res.redirect("/login");
        }

        const passwordcheck = await bcrypt.compare(password, user.password);
        if (!passwordcheck) {
            req.flash("warning", `Invalid email or password`);
            return res.redirect("/login");
        }

        if (user.isBlocked) {
            req.flash("warning", `Your account has been blocked`);
            return res.redirect("/login");
        }

        if (user.isAdminDelete) {
            req.flash(
                "warning",
                `Your Account Delete By Admin Because You Do ${user.adminDeleteRession}`
            );
            return res.redirect("/login");
        }

        if (user.isAdmin) {
            req.flash("warning", `Admin login at /admin/login`);
            return res.redirect("/login");
        }

        // Generate tokens
        const tokens = generateTokens(user);

        // Set cookies based on user type
        if (user.isAdmin) {
            req.flash("warning", `Only User can Login`);
            return res.redirect("/login");
        }
        setUserCookies(res, tokens);
        req.flash("success", `Login successful`);
        return res.redirect("/dashboard");
    } catch (error) {
        console.error("Login error:", error);
        req.flash("warning", "Login failed. Please try again.");
        return res.redirect("/login");
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.validatedData.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const resetToken = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET || "jwt-secret",
            { expiresIn: "1h" }
        );
        const resetLink = `${process.env.APP_URL || "http://localhost:3000"
            }/reset-password?token=${resetToken}`;

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Password Reset Link",
            html: `<p>Click <a href="${resetLink}">here</a> to reset your password</p>`,
        });

        res.json({ success: true, message: "Reset link sent to your email" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.validatedData.body;

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || "jwt-secret"
        );
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        user.password = newPassword;
        await user.save();

        res.json({ success: true, message: "Password updated successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.profile = async (req, res) => {
    try {
        const userdetails = req.user;
        const userdata = await User.findById(userdetails.id);
        // console.log(userdata);
        return res.render("auth/user-profile", {
            user: userdata,
        });
    } catch (error) {
        console.log(error);
    }
};
exports.updateProfile = async (req, res) => {
    try {
        const {
            userId,
            firstName,
            lastName,
            email,
            phone,
            currentPassword,
            newPassword,
        } = req.body;

        // Find user
        const user = await User.findById(userId);
        if (!user) {
            return res.redirect("/profile?error=User not found");
        }

        // Check if email is being changed and if it's already taken
        if (email !== user.email) {
            const existingUser = await User.findOne({
                email,
                _id: { $ne: userId },
            });
            if (existingUser) {
                return res.redirect("/profile?error=Email already taken");
            }
        }

        // Update basic info
        user.firstName = firstName;
        user.lastName = lastName;
        user.email = email;
        user.phone = phone || "";

        // Update password if provided
        if (newPassword && newPassword.trim() !== "") {
            if (!currentPassword) {
                return res.redirect(
                    "/profile?error=Current password is required to change password"
                );
            }

            // Verify current password
            const isMatch = await bcrypt.compare(
                currentPassword,
                user.password
            );
            if (!isMatch) {
                return res.redirect(
                    "/profile?error=Current password is incorrect"
                );
            }

            // Hash new password
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(newPassword, salt);
        }

        // Save changes
        await user.save();

        // Send verification email if email changed
        if (email !== user.email) {
            // Add your email verification logic here
            // sendVerificationEmail(user);
        }

        res.redirect("/profile?success=Profile updated successfully");
    } catch (error) {
        console.error("Profile update error:", error);
        res.redirect("/profile?error=Failed to update profile");
    }
};
exports.updatePassword = async (req, res) => {
    try {
        const userdetails = req.user;
        const userdata = await User.findById(userdetails.id);
        // console.log(userdata);
        return res.render("auth/update-password", {
            user: userdata,
        });
    } catch (error) {
        console.log(error);
    }
};
exports.logout = (req, res) => {
    try {
          logoutUser(res);
        req.flash("success", "Logout successful");

        // res.clearCookie("userToken", {
        //     httpOnly: true,
        //     // sameSite: "strict",
        //     // secure: true,
        // });

        return res.redirect("/");
    } catch (error) {
        console.log(error);
    }
};
