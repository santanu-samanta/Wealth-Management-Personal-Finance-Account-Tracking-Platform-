const express = require("express");
const { validate, adminValidators } = require("../middleware/validators");
const adminController = require("../controller/adminController");
const { authenticateAdmin } = require("../middleware/auth");
const uploadImage = require("../helper/uplodeimage");

const router = express.Router();

router.get("/login", (req, res) => res.render("admin/login"));
router.post("/login", adminController.login);
router.get("/logout", adminController.logout);

// Protected Admin Routes
// router.get("/dashboard", authenticateAdmin, adminController.dashboard);
// Dashboard Routes
router.get('/dashboard', authenticateAdmin, adminController.getDashboard);
router.get('/dashboard/stats', authenticateAdmin, adminController.getDashboardStats);
router.get('/export/:type', authenticateAdmin, adminController.exportData);



router.get("/blogs", authenticateAdmin, adminController.blogs);
router.get("/edit-blog/:id", authenticateAdmin, adminController.editblogs);
router.post(
    "/add-multiple-blogs",
    uploadImage.any(),
    authenticateAdmin,
    adminController.createBlog
);
router.post(
    "/update-blog/:id",
    uploadImage.any(),
    authenticateAdmin,
    adminController.updateBlog
);
router.post("/delete-blog/:id", authenticateAdmin, adminController.deleteBlog);

router.get("/faqs", authenticateAdmin, adminController.faqs);
router.post("/add-multiple-faqs", authenticateAdmin, adminController.createFAQ);





// router.get("/subscriptions", authenticateAdmin, adminController.subscriptions);
// router.post(
//     "/add-multiple-subscriptions",
//     authenticateAdmin,
//     adminController.addsubscriptions
// );
// router.post(
//     "/update-subscription/:id",
//     authenticateAdmin,
//     adminController.editsubscriptions
// );
// router.post(
//     "/delete-subscription/:id",
//     authenticateAdmin,
//     adminController.deletesubscriptions
// );

router.get("/about-us", authenticateAdmin, adminController.aboutus);
router.post(
    "/add-multiple-about-us",
    uploadImage.fields([
        { name: "sections[0][image]" },
        { name: "sections[1][image]" },
    ]),
    authenticateAdmin,
    adminController.aboutusdata
);
router.post(
    "/update-about-us/:id",
    uploadImage.single("image"),
    authenticateAdmin,
    adminController.editaboutusdata
);
router.post(
    "/delete-about-us/:id",
    uploadImage.single("image"),
    authenticateAdmin,
    adminController.deleteaboutusdata
);

// router.get("/privacy-policy", authenticateAdmin, adminController.privacypolicy);
// routes/privacyPolicyRoutes.js




// GET all privacy policies
router.get('/privacy-policy', authenticateAdmin, adminController.getAllPolicies);

// GET create form
router.get('/privacy-policy/create', authenticateAdmin, adminController.showCreateForm);
router.post('/privacy-policy/create', authenticateAdmin, adminController.createPolicy);
router.post('/privacy-policy/update/:id', authenticateAdmin, adminController.updatePolicy);
// GET edit form
router.get('/privacy-policy/edit/:id', authenticateAdmin, adminController.getEditPolicy);
// router.get('/privacy-policy/list', authenticateAdmin, adminController.showEditForm);




// DELETE policy
router.post('/privacy-policy/:id', authenticateAdmin, adminController.deletePolicy);


// GET policy preview (AJAX)
router.get('/privacy-policy/:id/preview', authenticateAdmin, adminController.getPreview);



// User management routes
router.get("/users", authenticateAdmin, adminController.users);
// router.get('users/:id',authenticateAdmin, adminController.getUserDetails);
// router.post('users/block/:id', authenticateAdmin,adminController.blockUser);
// router.post('users/unblock/:id',authenticateAdmin, adminController.unblockUser);
// router.post('users/delete/:id',authenticateAdmin, adminController.deleteUser);
// router.get('users/export', authenticateAdmin,adminController.exportUsers);
router.get("/users", authenticateAdmin, adminController.users);
router.get(
    "/users/:id/edit",
    authenticateAdmin,
    adminController.getUserForEdit
);
router.post("/users/update", authenticateAdmin, adminController.updateUser);
router.post(
    "/users/:id/block",
    authenticateAdmin,
    adminController.toggleBlockUser
);
router.post(
    "/users/:id/unblock",
    authenticateAdmin,
    adminController.toggleBlockUser
);
router.post("/users/:id/delete", authenticateAdmin, adminController.deleteUser);
router.get(
    "/users/:id/view",
    authenticateAdmin,
    adminController.getUserDetails
);
router.get("/users/export", authenticateAdmin, adminController.exportUsers);

router.put(
    "/users/:id",
    authenticateAdmin,
    validate({ body: adminValidators.editUser.body }),
    adminController.editUser
);

router.patch(
    "/users/:id/toggle-block",
    authenticateAdmin,
    adminController.toggleBlockUser
);

router.put(
    "/blogs/:id",
    authenticateAdmin,
    validate({ body: adminValidators.createBlog.body }),
    adminController.editBlog
);
router.delete("/blogs/:id", authenticateAdmin, adminController.deleteBlog);

router.put(
    "/faqs/:id",
    authenticateAdmin,
    validate({ body: adminValidators.createFAQ.body }),
    adminController.editFAQ
);
router.delete("/faqs/:id", authenticateAdmin, adminController.deleteFAQ);

// router.post(
//     "/subscriptions",
//     authenticateAdmin,
//     validate({ body: adminValidators.createSubscription.body }),
//     adminController.createSubscription
// );
// router.put(
//     "/subscriptions/:id",
//     authenticateAdmin,
//     validate({ body: adminValidators.createSubscription.body }),
//     adminController.editSubscription
// );
// router.delete(
//     "/subscriptions/:id",
//     authenticateAdmin,
//     adminController.deleteSubscription
// );
// Get all subscription plans (Render page)
router.get('/subscriptions', authenticateAdmin, adminController.getSubscriptionPlans);

// Get single subscription plan (API)
router.get('/subscription-plans/:id', authenticateAdmin, adminController.getSubscriptionPlan);

// Create single subscription plan (API)
router.post('/subscription-plans/create', authenticateAdmin, adminController.createSubscriptionPlan);

// Add multiple subscription plans (Traditional form submission)
router.post('/add-multiple-subscriptions', authenticateAdmin, adminController.addMultipleSubscriptionPlans);

// Update subscription plan (API)
router.put('/subscription-plans/:id', authenticateAdmin, adminController.updateSubscriptionPlan);

// Update subscription plan (Traditional form submission)
router.post('/update-subscription/:id', authenticateAdmin, adminController.updateSubscriptionPlanTraditional);

// Delete subscription plan (API)
router.delete('/subscription-plans/:id', authenticateAdmin, adminController.deleteSubscriptionPlan);

// Delete subscription plan (Traditional form submission)
router.post('/delete-subscription/:id', authenticateAdmin, adminController.deleteSubscriptionPlanTraditional);

// Toggle subscription plan status
router.put('/subscription-plans/:id/toggle-status', authenticateAdmin, adminController.toggleSubscriptionPlanStatus);

// Bulk update subscription plans
router.post('/bulk-update-subscriptions', authenticateAdmin, adminController.bulkUpdateSubscriptionPlans);
// router.get("/support", authenticateAdmin, adminController.support);
// router.post(
//     "/support/:id/reply",
//     authenticateAdmin,
//     validate({ body: adminValidators.replySupport.body }),
//     adminController.replySupport
// );
// Support routes
router.get('/support', authenticateAdmin, adminController.support);
router.get('/support/view/:id', authenticateAdmin, adminController.viewQuery);
router.post('/support/update-status', authenticateAdmin, adminController.updateStatus);
router.post('/support/bulk-update', authenticateAdmin, adminController.bulkUpdateStatus);

router.get("/cms", authenticateAdmin, adminController.cmsManagement);
router.post(
    "/cms",
    authenticateAdmin,
    validate({ body: adminValidators.updateCMS.body }),
    adminController.updateCMS
);

module.exports = router;
