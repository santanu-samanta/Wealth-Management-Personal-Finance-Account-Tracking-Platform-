const express = require("express");
const homeController = require("../controller/homeController");
const authController = require("../controller/authController");
const dashboardController = require("../controller/dashboardController");
const subscriptionController = require("../controller/subscriptionController");
const profileController = require("../controller/profileController");
const { authenticateUser,chackloginornot } = require("../middleware/auth");
const multer = require("multer");
const {
    validate,
    authValidators,
    profileValidators,
    dashboardValidators,
    subscriptionValidators,
} = require("../middleware/validators");
const uploadImage = require("../helper/uplodeimage");
const User = require("../models/User");





const router = express.Router();



// referesh token 

// If you need a refresh token endpoint for API calls
router.post("/refresh-token", async (req, res) => {
    try {
        const refreshToken = req.cookies.userRefreshToken || req.body.refreshToken;
        
        if (!refreshToken) {
            return res.status(401).json({ error: "Refresh token required" });
        }

        const decoded = verifyToken(
            refreshToken,
            process.env.JWT_REFRESH_SECRET || "WEBSKITTER_REFRESH_SECRET"
        );

        if (!decoded) {
            return res.status(403).json({ error: "Invalid refresh token" });
        }

        const user = await User.findById(decoded.id);
        
        if (!user || user.isBlocked || user.isDeleted) {
            return res.status(403).json({ error: "User not found or blocked" });
        }

        const newAccessToken = jwt.sign(
            {
                id: user._id,
                email: user.email,
                phone: user.phone,
                isVerify: user.isVerify,
                isAdmin: user.isAdmin,
            },
            process.env.JWT_SECRET || "WEBSKITTERFINALPROJECT",
            { expiresIn: "15m" }
        );

        res.cookie("userAccessToken", newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 15 * 60 * 1000
        });

        res.json({ accessToken: newAccessToken });
    } catch (error) {
        console.error("Refresh token error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});


// Public Routes
router.get("/",chackloginornot,homeController.index);
router.get("/about",chackloginornot, homeController.about);
router.get("/support", chackloginornot,homeController.support);
// router.post("/support-data", homeController.supportdata);
router.get("/privacy-policy", chackloginornot,homeController.privacypolicy);
router.get("/terms-and-conditions",chackloginornot, homeController.tamsandconditions);
router.get("/data-policy", chackloginornot,homeController.dataprivacy);
router.post("/support", chackloginornot,homeController.support);
router.get("/blogs",chackloginornot, homeController.blogs);
router.get("/blog/:id",chackloginornot, homeController.blogDetail);
router.get("/faqs", chackloginornot,homeController.faqs);

// user auth routers
router.get("/login", chackloginornot, (req, res) => res.render("auth/login",{user:req.user,page:'login'}));
router.get("/signup", chackloginornot, (req, res) => res.render("auth/signup",{user:req.user,page:'sigup'}));
router.get("/emailverify/:token", authenticateUser, authController.emailVerify);
router.get("/forgot-password", (req, res) =>
    res.render("auth/forgot-password")
);

router.post("/auth/signup", authController.signup);
router.post("/auth/login", authController.login);
router.post("/auth/forgot-password", authController.forgotPassword);
router.post("/auth/reset-password", authController.resetPassword);
router.get("/logout", authController.logout);
router.get("/profile", authenticateUser, authController.profile);
router.get("/update-password", authenticateUser, authController.updatePassword);

// Protected Routes
router.get("/dashboard", authenticateUser, dashboardController.dashboard);




// assest
router.get("/add-assets", authenticateUser, dashboardController.addAssets);
router.post("/add/assets", authenticateUser, dashboardController.addAsset);
router.get(
    "/assets-details",
    authenticateUser,
    dashboardController.getAllAssets
);
// router.get('/assets', authMiddleware, assetController.getAllAssets);
router.delete(
    "/delete-asset/:id",
    authenticateUser,
    dashboardController.deleteAsset
);
router.get(
    "/edit-asset/:id",
    authenticateUser,
    dashboardController.showEditAssetForm
);
router.post(
    "/update-asset/:id",
    authenticateUser,
    dashboardController.updateAsset
);
router.get(
    "/api/asset/:id",
    authenticateUser,
    dashboardController.getAssetById
);





// Debt routes
router.get('/debts', authenticateUser, dashboardController.getAllDebts);
router.get('/debts/add', authenticateUser, dashboardController.showAddForm);
router.post('/debts/add', authenticateUser, dashboardController.addDebt);
router.get('/debts/:id/edit', authenticateUser, dashboardController.showEditDebtForm);
router.post('/debts/:id/edit', authenticateUser, dashboardController.updateDebt);
router.post('/debts/:id/delete', authenticateUser, dashboardController.deleteDebt);
router.get('/debts/stats', authenticateUser, dashboardController.getDebtStats);
router.get('/debts/search', authenticateUser, dashboardController.searchDebts);
router.get('/debts/:id', authenticateUser, dashboardController.getDebtById);
router.get('/api/debts/:id',  authenticateUser, dashboardController.getDebtById);
router.get('/api/statistics',  authenticateUser, dashboardController.getDebtStatistics);
router.get('/export/:format', authenticateUser, dashboardController.exportDebts);




// insurence
router.get(
    "/add-insurance",
    authenticateUser,
    dashboardController.showAddInsuranceForm
);
router.get(
    '/edit/insurance/:id',
    authenticateUser,
    dashboardController.editInsuranceForm
);
router.get('/insurances', authenticateUser, dashboardController.getAllInsurances);
// In your routes file
// router.get('/insurances', authenticateUser, dashboardController.getAllInsurances);
router.get('/insurances/export', authenticateUser, dashboardController.exportInsurances);
// router.get('/api/insurance/:id', authenticateUser, dashboardController.getInsuranceById);
// router.delete('/delete/insurance/:id', authenticateUser, dashboardController.deleteInsurance);
router.post('/add/insurances', authenticateUser, dashboardController.createInsurance);
router.post('/edit-insurances/:id', authenticateUser, dashboardController.createInsurance);





// Utility routes
router.get('/utilities', authenticateUser, dashboardController.utiltyesdetails);
router.get('/api/utilities/:id', authenticateUser, dashboardController.getUtilityDetails);
router.get('/utilities/:id/download', authenticateUser, dashboardController.downloadUtility);
router.get('/utilities/add', authenticateUser, dashboardController.showAddForm);
router.post('/utilities/add', authenticateUser, dashboardController.createUtility);
router.get('/utilities/:id/edit', authenticateUser, dashboardController.showEditForm);
router.post('/utilities/:id/edit', authenticateUser, dashboardController.updateUtility);
router.post('/utilities/:id/delete', authenticateUser, dashboardController.deleteUtility);






// transizations routes
router.get("/transition/addfrom", (req, res) => res.render("dashboard/transition/add"));









// subscreptions
router.get("/subscription", chackloginornot,(req, res) => res.render("subscription/plans",{user:req.user}));
router.post("/subscription/plans", subscriptionController.subscriptionPage);
router.post(
    "/checkout",
    authenticateUser,
    validate({ body: subscriptionValidators.checkout.body }),
    subscriptionController.checkout
);
router.get(
    "/payment/success",
    authenticateUser,
    subscriptionController.paymentSuccess
);






// Profile Management Routes
router.get("/profile", authenticateUser, profileController.profile);
router.get("/delete-profile", authenticateUser, profileController.deleteprofile);
router.post("/delete-profile", authenticateUser, profileController.deleteprofiledata);
router.post(
    "/profile/update",
    authenticateUser,
    profileController.updateProfile
);
router.post(
    "/profile/upload-image",
    authenticateUser,
    uploadImage.single("profileImage"),
    profileController.uploadProfileImage
);
router.post(
    "/profile/change-password",
    authenticateUser,
    profileController.changePassword
);

module.exports = router;
