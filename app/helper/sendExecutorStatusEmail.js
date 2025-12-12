const transporter = require("../config/emailConfig");

const sendExecutorStatusEmail = async ({
    ownerName,
    ownerEmail,
    executorName,
    executorEmail,
    status,   // "accepted" or "rejected"
}) => {
    try {
        const subject =
            status === "accepted"
                ? "Executor Accepted Your Invitation"
                : "Executor Rejected Your Invitation";

        const message =
            status === "accepted"
                ? `${executorName} has accepted your invitation and now has permission to access your transition plan.`
                : `${executorName} has rejected your invitation and will not be able to access your transition plan.`;

        const htmlTemplate = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <title>Executor Response</title>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px; color: #333; }
                .container { max-width: 600px; margin: auto; padding: 25px; background: #fff; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                h2 { margin-bottom: 15px; }
                p { font-size: 15px; line-height: 1.6; }
                .status { 
                    font-weight: bold; 
                    color: ${status === "accepted" ? "#0a8a2a" : "#c40000"}; 
                }
                .footer { font-size: 12px; margin-top: 20px; color: #888; text-align: center; }
            </style>
        </head>
        <body>
            <div class="container">
                <h2>Hello ${ownerName},</h2>
                <p>Your executor <strong>${executorName} (${executorEmail})</strong> has 
                    <span class="status">${status.toUpperCase()}</span> your invitation.</p>

                <p>${message}</p>

                ${
                    status === "accepted"
                        ? `<p>You may now grant additional permissions from your Placerly Transition Plan dashboard.</p>`
                        : `<p>You can resend the invitation anytime from your Placerly Transition Plan dashboard.</p>`
                }

                <p>Best regards,<br><strong>Placerly Team</strong></p>

                <div class="footer">
                    Placerly | Kolkata | India | support@placerly.com
                </div>
            </div>
        </body>
        </html>
        `;

        return await transporter.sendMail({
            from: `Placerly ${process.env.EMAIL_FROM}`,
            to: ownerEmail,
            subject,
            html: htmlTemplate,
        });
    } catch (error) {
        console.error("Error sending executor status email:", error);
    }
};

module.exports = sendExecutorStatusEmail;
