const transporter = require("../config/emailConfig");
const TransitionPlan = require("../models/TransitionPlan");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

const sendExecutorInvitationEmail = async (
    executor,
    accountOwnerName,
    ownerEmail
) => {
    try {
        const usereesistchack = await User.findOne({ email: ownerEmail });

        const token = jwt.sign(
            {
                executor: executor,
                ownemail: usereesistchack.email || ownerEmail,
            },
            process.env.JWT_SECRET || "WEBSKITTERFINALPROJECT",
            { expiresIn: "24h" }
        );
       
        const invitationLink = `${process.env.BACKEND_URL}/transition/executors/accept/${token}`;

        const emailContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Executor Invitation - Transition Planning</title>
    <style>
        body { margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f6f8; color: #333; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); padding: 30px; }
        .header { background: linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; margin: -30px -30px 30px -30px; }
        h1 { font-size: 24px; margin-bottom: 16px; color: #4361ee; }
        h2 { color: white; margin: 0; }
        p { font-size: 16px; line-height: 1.5; margin-bottom: 16px; }
        .btn { display: inline-block; background: linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%); color: #fff !important; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: bold; font-size: 16px; border: none; cursor: pointer; }
        .btn:hover { opacity: 0.9; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(67, 97, 238, 0.3); }
        .info-box { background: rgba(67, 97, 238, 0.1); border-left: 4px solid #4361ee; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .footer { font-size: 12px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
        @media only screen and (max-width: 620px) {
            .container { width: 90% !important; padding: 20px !important; }
            h1 { font-size: 20px !important; }
            .btn { font-size: 14px !important; padding: 12px 24px !important; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Executor Invitation</h2>
        </div>
        
        <h1>You've Been Designated as an Executor</h1>
        
        <p>Hello <strong>${executor.name}</strong>,</p>
        
        <p><strong>${accountOwnerName}</strong> (${ownerEmail}) has designated you as an executor for their financial transition planning.</p>
        
        <div class="info-box">
            <p><strong>Your Role:</strong> As an executor, you are authorized to request access to ${accountOwnerName}'s financial accounts according to their instructions or in case of emergency.</p>
            <p><strong>Next Steps:</strong> Click the button below to review and accept this designation. Once accepted, you can request access to the accounts.</p>
        </div>
        
        <p style="text-align:center;">
            <a href="${invitationLink}" class="btn" target="_blank" rel="noopener">Review Executor Invitation</a>
        </p>
        
        <p>If the button above doesn't work, copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #4361ee;">${invitationLink}</p>
        
        <p><strong>Important Information:</strong></p>
        <ul>
            <li>This invitation is valid for 30 days</li>
            <li>You will need to create an account (if you don't have one) to accept the invitation</li>
            <li>Access to accounts requires ${accountOwnerName}'s approval</li>
            <li>You can decline this invitation at any time</li>
        </ul>
        
        <p>If you have any questions or believe this invitation was sent in error, please contact ${accountOwnerName} directly.</p>
        
        <p>Best regards,<br /><strong>Transition Planning Team</strong></p>
        
        <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} Financial Transition Planning. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`;

        const emailInfo = await transporter.sendMail({
            from: `Transition Planning <${process.env.EMAIL_FROM}>`,
            to: executor.email,
            subject: `Executor Invitation from ${accountOwnerName}`,
            html: emailContent,
        });

        return emailInfo;
    } catch (error) {
        console.error("Error sending executor invitation email:", error);
        throw error;
    }
};

// Helper function to send beneficiary notification email
const sendBeneficiaryNotificationEmail = async (
    beneficiary,
    accountOwnerName,
    ownerEmail
) => {
    try {
        const usereesistchack = await User.findOne({ email: ownerEmail });

        const token = jwt.sign(
            {
                beneficiary: beneficiary,
                ownemail: usereesistchack.email || ownerEmail,
            },
            process.env.JWT_SECRET || "WEBSKITTERFINALPROJECT",
            { expiresIn: "1h" }
        );
        const notificationLink = `${process.env.BACKEND_URL}/transition/executors/accept/${token}`;

        const emailContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Beneficiary Designation - Transition Planning</title>
    <style>
        body { margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f6f8; color: #333; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); padding: 30px; }
        .header { background: linear-gradient(135deg, #f72585 0%, #b5179e 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; margin: -30px -30px 30px -30px; }
        h1 { font-size: 24px; margin-bottom: 16px; color: #f72585; }
        h2 { color: white; margin: 0; }
        p { font-size: 16px; line-height: 1.5; margin-bottom: 16px; }
        .info-box { background: rgba(247, 37, 133, 0.1); border-left: 4px solid #f72585; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .allocation-box { background: #f8f9fa; border: 2px solid #e9ecef; padding: 15px; margin: 20px 0; border-radius: 6px; text-align: center; }
        .allocation-amount { font-size: 28px; font-weight: bold; color: #f72585; }
        .footer { font-size: 12px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
        @media only screen and (max-width: 620px) {
            .container { width: 90% !important; padding: 20px !important; }
            h1 { font-size: 20px !important; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Beneficiary Designation</h2>
        </div>
        
        <h1>You've Been Designated as a Beneficiary</h1>
        
        <p>Hello <strong>${beneficiary.name}</strong>,</p>
        
        <p><strong>${accountOwnerName}</strong> (${ownerEmail}) has designated you as a beneficiary in their transition planning.</p>
        
        <div class="info-box">
            <p><strong>Your Designation:</strong> As a beneficiary, you are designated to receive benefits from ${accountOwnerName}'s financial accounts according to their transition plan.</p>
            <p>This designation means that you will be notified and may receive distributions from these accounts under specific circumstances outlined in the plan.</p>
        </div>
        
        ${
            beneficiary.allocation && beneficiary.allocation !== "Not specified"
                ? `
        <div class="allocation-box">
            <p><strong>Your Allocation:</strong></p>
            <div class="allocation-amount">${beneficiary.allocation}%</div>
            <p>of designated assets</p>
        </div>
        `
                : ""
        }
        
        <p><strong>Important Information:</strong></p>
        <ul>
            <li>This is a notification of your designation as a beneficiary</li>
            <li>No action is required from you at this time</li>
            <li>You will be contacted if any distributions are to be made</li>
            <li>Designations can be updated by ${accountOwnerName} at any time</li>
        </ul>
        
        <p>For more details about your designation, you can:</p>
        <p><a href="${notificationLink}" style="color: #f72585; text-decoration: none;">View Beneficiary Details →</a></p>
        
        <p>If you have any questions about this designation, please contact ${accountOwnerName} directly.</p>
        
        <p>Best regards,<br /><strong>Transition Planning Team</strong></p>
        
        <div class="footer">
            <p>This is an automated notification. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} Financial Transition Planning. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`;

        const emailInfo = await transporter.sendMail({
            from: `Transition Planning <${process.env.EMAIL_FROM}>`,
            to: beneficiary.email,
            subject: `Beneficiary Designation from ${accountOwnerName}`,
            html: emailContent,
        });

        return emailInfo;
    } catch (error) {
        console.error("Error sending beneficiary notification email:", error);
        throw error;
    }
};

// Helper function to send executor removal notification
const sendExecutorRemovalEmail = async (
    executor,
    accountOwnerName,
    ownerEmail
) => {
    try {
        const emailContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Executor Designation Removed - Transition Planning</title>
    <style>
        body { margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f6f8; color: #333; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); padding: 30px; }
        .header { background: #6c757d; color: white; padding: 20px; border-radius: 8px 8px 0 0; margin: -30px -30px 30px -30px; }
        h1 { font-size: 24px; margin-bottom: 16px; color: #6c757d; }
        h2 { color: white; margin: 0; }
        p { font-size: 16px; line-height: 1.5; margin-bottom: 16px; }
        .info-box { background: #f8f9fa; border-left: 4px solid #6c757d; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .footer { font-size: 12px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
        @media only screen and (max-width: 620px) {
            .container { width: 90% !important; padding: 20px !important; }
            h1 { font-size: 20px !important; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Executor Designation Removed</h2>
        </div>
        
        <h1>Executor Designation Update</h1>
        
        <p>Hello <strong>${executor.name}</strong>,</p>
        
        <p>This email is to inform you that <strong>${accountOwnerName}</strong> (${ownerEmail}) has removed you as an executor from their transition planning.</p>
        
        <div class="info-box">
            <p><strong>Effective immediately:</strong></p>
            <ul>
                <li>Your executor designation has been removed</li>
                <li>Any pending access requests have been revoked</li>
                <li>You no longer have executor privileges for ${accountOwnerName}'s accounts</li>
            </ul>
        </div>
        
        <p>If you have any questions about this change, please contact ${accountOwnerName} directly.</p>
        
        <p>Thank you for your previous involvement in ${accountOwnerName}'s transition planning.</p>
        
        <p>Best regards,<br /><strong>Transition Planning Team</strong></p>
        
        <div class="footer">
            <p>This is an automated notification. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} Financial Transition Planning. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`;

        const emailInfo = await transporter.sendMail({
            from: `Transition Planning <${process.env.EMAIL_FROM}>`,
            to: executor.email,
            subject: `Executor Designation Removed by ${accountOwnerName}`,
            html: emailContent,
        });

        return emailInfo;
    } catch (error) {
        console.error("Error sending executor removal email:", error);
        throw error;
    }
};

// Helper function to send beneficiary removal notification
const sendBeneficiaryRemovalEmail = async (
    beneficiary,
    accountOwnerName,
    ownerEmail
) => {
    try {
        const emailContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Beneficiary Designation Removed - Transition Planning</title>
    <style>
        body { margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f6f8; color: #333; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); padding: 30px; }
        .header { background: #6c757d; color: white; padding: 20px; border-radius: 8px 8px 0 0; margin: -30px -30px 30px -30px; }
        h1 { font-size: 24px; margin-bottom: 16px; color: #6c757d; }
        h2 { color: white; margin: 0; }
        p { font-size: 16px; line-height: 1.5; margin-bottom: 16px; }
        .info-box { background: #f8f9fa; border-left: 4px solid #6c757d; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .footer { font-size: 12px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
        @media only screen and (max-width: 620px) {
            .container { width: 90% !important; padding: 20px !important; }
            h1 { font-size: 20px !important; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>Beneficiary Designation Removed</h2>
        </div>
        
        <h1>Beneficiary Designation Update</h1>
        
        <p>Hello <strong>${beneficiary.name}</strong>,</p>
        
        <p>This email is to inform you that <strong>${accountOwnerName}</strong> (${ownerEmail}) has removed you as a beneficiary from their transition planning.</p>
        
        <div class="info-box">
            <p><strong>Effective immediately:</strong></p>
            <ul>
                <li>Your beneficiary designation has been removed</li>
                <li>You are no longer designated to receive benefits from ${accountOwnerName}'s accounts</li>
                <li>Any previous allocations to you have been revoked</li>
            </ul>
        </div>
        
        <p>If you have any questions about this change, please contact ${accountOwnerName} directly.</p>
        
        <p>Thank you for your previous involvement in ${accountOwnerName}'s transition planning.</p>
        
        <p>Best regards,<br /><strong>Transition Planning Team</strong></p>
        
        <div class="footer">
            <p>This is an automated notification. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} Financial Transition Planning. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`;

        const emailInfo = await transporter.sendMail({
            from: `Transition Planning <${process.env.EMAIL_FROM}>`,
            to: beneficiary.email,
            subject: `Beneficiary Designation Removed by ${accountOwnerName}`,
            html: emailContent,
        });

        return emailInfo;
    } catch (error) {
        console.error("Error sending beneficiary removal email:", error);
        throw error;
    }
};

// POST update executor status
exports.updateExecutorStatus = async (req, res) => {
    try {
        const { executorId, status, accessLevel } = req.body;

        const transitionPlan = await TransitionPlan.findById(req.user.id);

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        const executor = transitionPlan.executors.id(executorId);

        if (!executor) {
            return res.status(404).json({
                success: false,
                message: "Executor not found",
            });
        }

        if (status) {
            executor.status = status;
        }

        if (accessLevel) {
            executor.accessLevel = accessLevel;
            if (accessLevel === "granted") {
                executor.accessGrantedDate = new Date();
            }
        }

        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        res.json({
            success: true,
            message: "Executor status updated successfully",
        });
    } catch (error) {
        console.error("Error updating executor status:", error);
        res.status(500).json({
            success: false,
            message: "Error updating executor status",
            error: error.message,
        });
    }
};
// get ExecutorStatus
exports.getExecutorStatus = async (req, res) => {
    try {
        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        const executor = transitionPlan.executors.id(executorId);

        if (!executor) {
            return res.status(404).json({
                success: false,
                message: "Executor not found",
            });
        }

        if (status) {
            executor.status = status;
        }

        if (accessLevel) {
            executor.accessLevel = accessLevel;
            if (accessLevel === "granted") {
                executor.accessGrantedDate = new Date();
            }
        }

        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        res.json({
            success: true,
            message: "Executor status updated successfully",
        });
    } catch (error) {
        console.error("Error updating executor status:", error);
        res.status(500).json({
            success: false,
            message: "Error updating executor status",
            error: error.message,
        });
    }
};

// POST save draft
exports.saveDraft = async (req, res) => {
    try {
        const { executors, beneficiaries } = req.body;

        let transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            transitionPlan = new TransitionPlan({
                userId: req.user.id,
                executors: [],
                beneficiaries: [],
                status: "draft",
            });
        }

        // Update executors if provided
        if (executors) {
            transitionPlan.executors = JSON.parse(executors).map(
                (executor) => ({
                    ...executor,
                    email: executor.email.toLowerCase(),
                    invitationSent: executor.invitationSent || false,
                })
            );
        }

        // Update beneficiaries if provided
        if (beneficiaries) {
            transitionPlan.beneficiaries = JSON.parse(beneficiaries).map(
                (beneficiary) => ({
                    ...beneficiary,
                    email: beneficiary.email.toLowerCase(),
                    notificationSent: beneficiary.notificationSent || false,
                })
            );
        }

        transitionPlan.status = "draft";
        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        res.json({
            success: true,
            message: "Draft saved successfully",
            planId: transitionPlan._id,
        });
    } catch (error) {
        console.error("Error saving draft:", error);
        res.status(500).json({
            success: false,
            message: "Error saving draft",
            error: error.message,
        });
    }
};

// POST finalize transition plan with bulk emails
exports.finalizeTransition = async (req, res) => {
    try {
        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            req.flash("error_mssg", "Transition plan not found");
            return res.redirect("/transition");
        }

        if (
            transitionPlan.executors.length === 0 &&
            transitionPlan.beneficiaries.length === 0
        ) {
            req.flash(
                "warning_mssg",
                "Please add at least one executor or beneficiary before finalizing"
            );
            return res.redirect("/transition");
        }

        const accountOwnerName = `${req.user.firstName} ${req.user.lastName}`;
        const emailErrors = [];

        // Send invitation emails to all pending executors
        for (const executor of transitionPlan.executors) {
            if (!executor.invitationSent) {
                try {
                    await sendExecutorInvitationEmail(
                        executor,
                        accountOwnerName,
                        req.user.email
                    );
                    executor.invitationSent = true;
                    executor.invitationSentDate = new Date();
                } catch (emailError) {
                    console.error(
                        `Failed to send invitation to ${executor.email}:`,
                        emailError
                    );
                    emailErrors.push(
                        `executor ${executor.name} (${executor.email})`
                    );
                }
            }
        }

        // Send notification emails to beneficiaries
        for (const beneficiary of transitionPlan.beneficiaries) {
            if (!beneficiary.notificationSent) {
                try {
                    await sendBeneficiaryNotificationEmail(
                        beneficiary,
                        accountOwnerName,
                        req.user.email
                    );
                    beneficiary.notificationSent = true;
                } catch (emailError) {
                    console.error(
                        `Failed to send notification to ${beneficiary.email}:`,
                        emailError
                    );
                    emailErrors.push(
                        `beneficiary ${beneficiary.name} (${beneficiary.email})`
                    );
                }
            }
        }

        // Update plan status
        transitionPlan.status = "active";
        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        // Prepare success message
        let successMessage = "Transition plan activated successfully. ";

        if (emailErrors.length === 0) {
            successMessage +=
                "All invitations and notifications have been sent.";
        } else {
            successMessage += `Invitations and notifications sent, but failed for: ${emailErrors.join(
                ", "
            )}.`;
            req.flash("warning_mssg", successMessage);
        }

        req.flash("success_mssg", successMessage);
        res.redirect("/dashboard");
    } catch (error) {
        console.error("Error finalizing transition plan:", error);
        req.flash("error_mssg", "Error finalizing transition plan");
        res.redirect("/transition");
    }
};

// GET transition plan data (for AJAX calls)
exports.getTransitionPlan = async (req, res) => {
    try {
        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        res.json({
            success: true,
            data: {
                executors: transitionPlan.executors,
                beneficiaries: transitionPlan.beneficiaries,
                status: transitionPlan.status,
                lastUpdated: transitionPlan.lastUpdated,
            },
        });
    } catch (error) {
        console.error("Error getting transition plan:", error);
        res.status(500).json({
            success: false,
            message: "Error retrieving transition plan",
            error: error.message,
        });
    }
};

// GET transition planning page
exports.getTransitionPage = async (req, res) => {
    try {
        let transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            transitionPlan = new TransitionPlan({
                userId: req.user.id,
                executors: [],
                beneficiaries: [],
                status: "draft",
            });
            await transitionPlan.save();
        }

        res.render("transition", {
            title: "Transition Planning",
            executors: transitionPlan.executors,
            beneficiaries: transitionPlan.beneficiaries,
            planStatus: transitionPlan.status,
            user: req.user,
        });
    } catch (error) {
        console.error("Error loading transition plan:", error);
        req.flash("error_mssg", "Error loading transition planning page");
        res.redirect("/dashboard");
    }
};

// POST add executor
exports.addExecutor = async (req, res) => {
    try {
        const { name, email, phone, relationship } = req.body;

        if (!name || !email || !phone) {
            return res.status(400).json({
                success: false,
                message: "Name, email, and phone are required",
            });
        }

        let transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });
        const userdetaisl = await User.findById(req.user.id);
        if (!transitionPlan) {
            transitionPlan = new TransitionPlan({
                userId: req.user.id,
                executors: [],
                beneficiaries: [],
                status: "draft",
            });
        }

        const existingExecutor = transitionPlan.executors.find(
            (executor) => executor.email.toLowerCase() === email.toLowerCase()
        );

        if (existingExecutor) {
            return res.status(400).json({
                success: false,
                message: "An executor with this email already exists",
            });
        }

        const newExecutor = {
            name,
            email: email.toLowerCase(),
            phone,
            relationship: relationship || "Not specified",
            status: "pending",
            accessLevel: "requested",
            invitationSent: false,
        };

        transitionPlan.executors.push(newExecutor);
        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        // Send email (same as before)
        try {
            const accountOwnerName = `${req.user.firstName} ${req.user.lastName}`;
            await sendExecutorInvitationEmail(
                newExecutor,
                userdetaisl.firstName +" "+ userdetaisl.lastName,
                userdetaisl.email
            );

            const executorIndex = transitionPlan.executors.length - 1;
            transitionPlan.executors[executorIndex].invitationSent = true;
            transitionPlan.executors[executorIndex].invitationSentDate =
                new Date();
            await transitionPlan.save();
        } catch (emailError) {
            console.error("Failed to send invitation email:", emailError);
        }

        res.json({
            success: true,
            message: "Executor added successfully",
        });
    } catch (error) {
        console.error("Error adding executor:", error);
        res.status(500).json({
            success: false,
            message: "Error adding executor",
            error: error.message,
        });
    }
};

// PUT update executor
exports.updateExecutor = async (req, res) => {
    try {
        const { executorId } = req.params;
        const { name, email, phone, relationship, status, accessLevel } =
            req.body;

        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        const executor = transitionPlan.executors.id(executorId);

        if (!executor) {
            return res.status(404).json({
                success: false,
                message: "Executor not found",
            });
        }

        // Check if email is being changed and if it already exists
        if (email && email.toLowerCase() !== executor.email.toLowerCase()) {
            const existingExecutor = transitionPlan.executors.find(
                (e) =>
                    e.email.toLowerCase() === email.toLowerCase() &&
                    e._id.toString() !== executorId
            );

            if (existingExecutor) {
                return res.status(400).json({
                    success: false,
                    message: "Another executor with this email already exists",
                });
            }
            executor.email = email.toLowerCase();
        }

        // Update fields if provided
        if (name) executor.name = name;
        if (phone) executor.phone = phone;
        if (relationship !== undefined) executor.relationship = relationship;
        if (status) executor.status = status;
        if (accessLevel) {
            executor.accessLevel = accessLevel;
            if (accessLevel === "granted") {
                executor.accessGrantedDate = new Date();
            }
        }

        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        res.json({
            success: true,
            message: "Executor updated successfully",
            data: executor,
        });
    } catch (error) {
        console.error("Error updating executor:", error);
        res.status(500).json({
            success: false,
            message: "Error updating executor",
            error: error.message,
        });
    }
};

// GET executor data for editing
exports.getExecutorForEdit = async (req, res) => {
    try {
        const { executorId } = req.params;

        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        const executor = transitionPlan.executors.id(executorId);

        if (!executor) {
            return res.status(404).json({
                success: false,
                message: "Executor not found",
            });
        }

        res.json({
            success: true,
            data: executor,
        });
    } catch (error) {
        console.error("Error getting executor:", error);
        res.status(500).json({
            success: false,
            message: "Error getting executor data",
            error: error.message,
        });
    }
};

// POST add beneficiary
exports.addBeneficiary = async (req, res) => {
    try {
        const { name, email, phone, allocation } = req.body;

        if (!name || !email || !phone) {
            return res.status(400).json({
                success: false,
                message: "Name, email, and phone are required",
            });
        }

        let transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });
        const userdetaisl = await User.findById(req.user.id);
        if (!transitionPlan) {
            transitionPlan = new TransitionPlan({
                userId: req.user.id,
                executors: [],
                beneficiaries: [],
                status: "draft",
            });
        }

        const existingBeneficiary = transitionPlan.beneficiaries.find(
            (beneficiary) =>
                beneficiary.email.toLowerCase() === email.toLowerCase()
        );

        if (existingBeneficiary) {
            return res.status(400).json({
                success: false,
                message: "A beneficiary with this email already exists",
            });
        }

        const newBeneficiary = {
            name,
            email: email.toLowerCase(),
            phone,
            allocation: allocation || "Not specified",
            status: "active",
            notificationSent: false,
        };

        transitionPlan.beneficiaries.push(newBeneficiary);
        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        // Send email (same as before)
        try {
            const accountOwnerName = `${userdetaisl.firstName} ${userdetaisl.lastName}`;
            await sendBeneficiaryNotificationEmail(
                newBeneficiary,
                userdetaisl.firstName + userdetaisl.lastName,
                userdetaisl.email
            );
            const beneficiaryIndex = transitionPlan.beneficiaries.length - 1;
            transitionPlan.beneficiaries[
                beneficiaryIndex
            ].notificationSent = true;
            await transitionPlan.save();
        } catch (emailError) {
            console.error("Failed to send notification email:", emailError);
        }

        res.json({
            success: true,
            message: "Beneficiary added successfully",
        });
    } catch (error) {
        console.error("Error adding beneficiary:", error);
        res.status(500).json({
            success: false,
            message: "Error adding beneficiary",
            error: error.message,
        });
    }
};

// PUT update beneficiary
exports.updateBeneficiary = async (req, res) => {
    try {
        const { beneficiaryId } = req.params;
        const { name, email, phone, allocation, status } = req.body;

        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        const beneficiary = transitionPlan.beneficiaries.id(beneficiaryId);

        if (!beneficiary) {
            return res.status(404).json({
                success: false,
                message: "Beneficiary not found",
            });
        }

        // Check if email is being changed and if it already exists
        if (email && email.toLowerCase() !== beneficiary.email.toLowerCase()) {
            const existingBeneficiary = transitionPlan.beneficiaries.find(
                (b) =>
                    b.email.toLowerCase() === email.toLowerCase() &&
                    b._id.toString() !== beneficiaryId
            );

            if (existingBeneficiary) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Another beneficiary with this email already exists",
                });
            }
            beneficiary.email = email.toLowerCase();
        }

        // Update fields if provided
        if (name) beneficiary.name = name;
        if (phone) beneficiary.phone = phone;
        if (allocation !== undefined) beneficiary.allocation = allocation;
        if (status) beneficiary.status = status;

        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        res.json({
            success: true,
            message: "Beneficiary updated successfully",
            data: beneficiary,
        });
    } catch (error) {
        console.error("Error updating beneficiary:", error);
        res.status(500).json({
            success: false,
            message: "Error updating beneficiary",
            error: error.message,
        });
    }
};

// GET beneficiary data for editing
exports.getBeneficiaryForEdit = async (req, res) => {
    try {
        const { beneficiaryId } = req.params;

        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        const beneficiary = transitionPlan.beneficiaries.id(beneficiaryId);

        if (!beneficiary) {
            return res.status(404).json({
                success: false,
                message: "Beneficiary not found",
            });
        }

        res.json({
            success: true,
            data: beneficiary,
        });
    } catch (error) {
        console.error("Error getting beneficiary:", error);
        res.status(500).json({
            success: false,
            message: "Error getting beneficiary data",
            error: error.message,
        });
    }
};

// DELETE remove executor
exports.removeExecutor = async (req, res) => {
    try {
        const { executorId } = req.params;

        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        const executorIndex = transitionPlan.executors.findIndex(
            (executor) => executor._id.toString() === executorId
        );

        if (executorIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Executor not found",
            });
        }

        const executorToRemove = transitionPlan.executors[executorIndex];

        // Send removal email if executor was invited
        if (executorToRemove.invitationSent) {
            try {
                const accountOwnerName = `${req.user.firstName} ${req.user.lastName}`;
                await sendExecutorRemovalEmail(
                    executorToRemove,
                    accountOwnerName,
                    req.user.email
                );
            } catch (emailError) {
                console.error("Failed to send removal email:", emailError);
            }
        }

        transitionPlan.executors.splice(executorIndex, 1);
        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        res.json({
            success: true,
            message: "Executor removed successfully",
        });
    } catch (error) {
        console.error("Error removing executor:", error);
        res.status(500).json({
            success: false,
            message: "Error removing executor",
            error: error.message,
        });
    }
};

// DELETE remove beneficiary
exports.removeBeneficiary = async (req, res) => {
    try {
        const { beneficiaryId } = req.params;

        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        const beneficiaryIndex = transitionPlan.beneficiaries.findIndex(
            (beneficiary) => beneficiary._id.toString() === beneficiaryId
        );

        if (beneficiaryIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Beneficiary not found",
            });
        }

        const beneficiaryToRemove =
            transitionPlan.beneficiaries[beneficiaryIndex];

        // Send removal email if beneficiary was notified
        if (beneficiaryToRemove.notificationSent) {
            try {
                const accountOwnerName = `${req.user.firstName} ${req.user.lastName}`;
                await sendBeneficiaryRemovalEmail(
                    beneficiaryToRemove,
                    accountOwnerName,
                    req.user.email
                );
            } catch (emailError) {
                console.error("Failed to send removal email:", emailError);
            }
        }

        transitionPlan.beneficiaries.splice(beneficiaryIndex, 1);
        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        res.json({
            success: true,
            message: "Beneficiary removed successfully",
        });
    } catch (error) {
        console.error("Error removing beneficiary:", error);
        res.status(500).json({
            success: false,
            message: "Error removing beneficiary",
            error: error.message,
        });
    }
};

// POST resend executor invitation
exports.resendExecutorInvitation = async (req, res) => {
    try {
        const { executorId } = req.params;

        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });
        const userdata = await User.findById(req.user.id);

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        const executor = transitionPlan.executors.id(executorId);

        if (!executor) {
            return res.status(404).json({
                success: false,
                message: "Executor not found",
            });
        }

        // Resend invitation email
        const accountOwnerName = `${req.user.firstName} ${req.user.lastName}`;
        await sendExecutorInvitationEmail(
            executor,
            userdata.firstName +" "+ userdata.lastName,
            userdata.email
        );

        // Update invitation sent status
        executor.invitationSent = true;
        executor.invitationSentDate = new Date();
        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        res.json({
            success: true,
            message: "Invitation resent successfully",
        });
    } catch (error) {
        console.error("Error resending invitation:", error);
        res.status(500).json({
            success: false,
            message: "Error resending invitation",
            error: error.message,
        });
    }
};

// POST resend beneficiary notification
exports.resendBeneficiaryNotification = async (req, res) => {
    try {
        const { beneficiaryId } = req.params;

        const transitionPlan = await TransitionPlan.findOne({
            userId: req.user.id,
        });

        if (!transitionPlan) {
            return res.status(404).json({
                success: false,
                message: "Transition plan not found",
            });
        }

        const beneficiary = transitionPlan.beneficiaries.id(beneficiaryId);

        if (!beneficiary) {
            return res.status(404).json({
                success: false,
                message: "Beneficiary not found",
            });
        }

        // Resend notification email
        const accountOwnerName = `${req.user.firstName} ${req.user.lastName}`;
        await sendBeneficiaryNotificationEmail(
            beneficiary,
            accountOwnerName,
            req.user.email
        );

        // Update notification sent status
        beneficiary.notificationSent = true;
        transitionPlan.lastUpdated = Date.now();
        await transitionPlan.save();

        res.json({
            success: true,
            message: "Notification resent successfully",
        });
    } catch (error) {
        console.error("Error resending notification:", error);
        res.status(500).json({
            success: false,
            message: "Error resending notification",
            error: error.message,
        });
    }
};

// get ExecutorStatus
exports.getExecutoracceptstatus = async (req, res) => {
    try {
        const token = req.user.token;
        const user = req.user;
        const query=req.query;
        // console.log(user)
        const userdata = await User.findOne({ email: user.ownemail });
        // console.log(userdata)
        const transitionPlan = await TransitionPlan.findOne({
            userId: userdata._id,
        });
        let statusupdate;
        if(query==="accepted"){
            statusupdate=await TransitionPlan.findByIdAndUpdate(transitionPlan._id,
             {
                $set: {
                    "executors.$[exec].status": "accepted",
                    "executors.$[exec].accessGrantedDate": new Date(),
                }
            },
            {
                new: true,
               
            }
        )
        // sendemail
        req.flash("success"," your accepted")
        }else if(query==="rejected"){
            statusupdate=await TransitionPlan.findByIdAndUpdate(transitionPlan._id,
             {
                $set: {
                    "executors.$[exec].status": "rejected",
                    "executors.$[exec].accessGrantedDate": new Date(),
                }
            },
            {
                new: true,
               
            }
        )
        req.flash("success"," your rejected")
        // sendemail
        }
         
        
        return res.redirect("/");
    } catch (error) {
        console.error("Error updating executor status:", error);
        res.status(500).json({
            success: false,
            message: "Error updating executor status",
            error: error.message,
        });
    }
};
// get ExecutorStatus
exports.getExecutoraccept = async (req, res) => {
    try {
        const token = req.user.token;
        const user = req.user;
        //  const userdata = await User.findOne({ email: user.ownemail });
        // console.log(userdata)
        const udata = await User.findOne({
            email: user.ownemail,
        });
        console.log(udata)
        const userData={
                        name: udata.firstName+" "+udata.lastName,
                        email:user.ownemail,
                        phone:udata.phone,
                        relationship:user.executor.status,
        }
        return res.render("dashboard/transition/executoraccept", { token ,userData});
    } catch (error) {
        console.log("Error updating executor status:", error);
        res.status(500).json({
            success: false,
            message: "Error updating executor status",
            error: error.message,
        });
    }
};
