const Admin = require("../models/Admin");
const User = require("../models/User");
const Blog = require("../models/Blog");
const FAQ = require("../models/FAQ");
const Subscription = require("../models/Subscription");
const CMS = require("../models/CMS");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");
const AboutUs = require("../models/AboutUs");
const fs = require("fs");
const PrivacyPolicy = require("../models/privacypolicy");
const Support = require("../models/Support");
const transporter = require("../config/emailConfig");


const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const SubscriptionPlan = require("../models/Subscription");
const { generateTokens, setAdminCookies, logoutAdmin } = require("../middleware/auth");
const Asset = require("../models/Asset");
const Debt = require("../models/Debt");

// Validation middleware
const validateSubscriptionPlan = [
    body('name')
        .trim()
        .notEmpty().withMessage('Plan name is required')
        .isLength({ min: 2, max: 100 }).withMessage('Plan name must be between 2 and 100 characters'),

    body('price')
        .isFloat({ min: 0 }).withMessage('Price must be a positive number or zero')
        .custom((value, { req }) => {
            if (req.body.planType !== 'free' && value <= 0) {
                throw new Error('Price must be greater than 0 for paid plans');
            }
            return true;
        }),

    body('duration')
        .isInt({ min: 1, max: 3650 }).withMessage('Duration must be between 1 and 3650 days'),

    body('planType')
        .isIn(['free', 'pro', 'enterprise']).withMessage('Invalid plan type'),

    body('status')
        .optional()
        .isIn(['active', 'inactive']).withMessage('Invalid status'),

    body('description')
        .optional()
        .isLength({ max: 500 }).withMessage('Description must be less than 500 characters')
];

// Get all subscription plans (Render page)
exports.getSubscriptionPlans = async (req, res) => {
    try {
        const subscriptionPlans = await SubscriptionPlan.find().sort({ price: 1 });

        res.render('admin/subscriptions', {
            subscriptionPlans,
            title: 'Subscription Plan Management',
            success_mssg: req.query.success || null,
            error_mssg: req.query.error || null
        });
    } catch (error) {
        console.error('Error fetching subscription plans:', error);
        res.status(500).render('error', { message: error.message });
    }
};

// Get single subscription plan (API)
exports.getSubscriptionPlan = async (req, res) => {
    try {
        const planId = req.params.id;

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(planId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid plan ID'
            });
        }

        const subscriptionPlan = await SubscriptionPlan.findById(planId);

        if (!subscriptionPlan) {
            return res.status(404).json({
                success: false,
                message: 'Subscription plan not found'
            });
        }
        console.log(subscriptionPlan)
        res.json({
            success: true,
            subscriptionPlan
        });
    } catch (error) {
        console.error('Error fetching subscription plan:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Create single subscription plan (API)
exports.createSubscriptionPlan = [
    // validateSubscriptionPlan,
    async (req, res) => {
        try {
            // Check validation errors
            // const errors = validationResult(req);
            // if (!errors.isEmpty()) {
            //     return res.status(400).json({ 
            //         success: false, 
            //         errors: errors.array() 
            //     });
            // }

            const {
                name,
                description,
                price,
                duration,
                planType,
                features,
                status,
                isPopular
            } = req.body;

            // Convert features string to array
            let featuresArray = [];
            if (features && typeof features === 'string') {
                featuresArray = features
                    .split('\n')
                    .map(feature => feature.trim())
                    .filter(feature => feature.length > 0);
            } else if (Array.isArray(features)) {
                featuresArray = features;
            }

            // Create new subscription plan
            const newSubscriptionPlan = new SubscriptionPlan({
                name: name.trim(),
                description: description ? description.trim() : '',
                price: parseFloat(price) || 0,
                duration: parseInt(duration) || 30,
                planType: planType || 'pro',
                features: featuresArray,
                status: status || 'active',
                isPopular: isPopular || false
            });

            await newSubscriptionPlan.save();

            res.status(201).json({
                success: true,
                message: 'Subscription plan created successfully',
                subscriptionPlan: newSubscriptionPlan
            });
        } catch (error) {
            console.log('Create subscription plan error:', error);
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
];

// Add multiple subscription plans (Traditional form submission)
exports.addMultipleSubscriptionPlans = async (req, res) => {
    try {
        const subscriptions = req.body.subscriptions;

        console.log('Received subscriptions:', subscriptions);

        // Validate input
        if (!subscriptions || !Array.isArray(subscriptions) || subscriptions.length === 0) {
            return res.redirect(
                '/admin/subscriptions?error=Please add at least one subscription plan'
            );
        }

        // Process subscriptions
        const subscriptionsToSave = subscriptions.map((sub, index) => {
            // Convert features string to array
            let featuresArray = [];
            if (sub.features) {
                featuresArray = sub.features
                    .split('\n')
                    .map(feature => feature.trim())
                    .filter(feature => feature.length > 0);
            }

            return {
                name: sub.name?.trim() || '',
                description: sub.description?.trim() || '',
                price: parseFloat(sub.price) || 0,
                duration: parseInt(sub.duration) || 30,
                planType: sub.planType || 'pro',
                features: featuresArray,
                status: sub.status || 'active',
                isPopular: sub.isPopular || false
            };
        });

        // Filter out invalid subscriptions
        const validSubscriptions = subscriptionsToSave.filter(
            (sub) => sub.name && sub.price >= 0 && sub.duration > 0
        );

        console.log('Valid subscriptions to save:', validSubscriptions.length);

        if (validSubscriptions.length === 0) {
            return res.redirect(
                '/admin/subscriptions?error=Please fill in all required fields for at least one subscription plan'
            );
        }

        // Insert all valid subscriptions
        await SubscriptionPlan.insertMany(validSubscriptions);

        res.redirect(
            '/admin/subscriptions?success=' +
            validSubscriptions.length +
            ' subscription plan(s) added successfully'
        );
    } catch (error) {
        console.error('Error adding subscription plans:', error);
        res.redirect(
            '/admin/subscriptions?error=Failed to add subscription plans: ' +
            error.message
        );
    }
};

// Update subscription plan (API)
exports.updateSubscriptionPlan = [
    validateSubscriptionPlan,
    async (req, res) => {
        try {
            // Check validation errors
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }

            const { id } = req.params;
            const {
                name,
                description,
                price,
                duration,
                planType,
                features,
                status,
                isPopular
            } = req.body;

            // Validate ObjectId
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid plan ID'
                });
            }

            // Find subscription plan
            const subscriptionPlan = await SubscriptionPlan.findById(id);
            if (!subscriptionPlan) {
                return res.status(404).json({
                    success: false,
                    message: 'Subscription plan not found'
                });
            }

            // Convert features string to array
            let featuresArray = [];
            if (features && typeof features === 'string') {
                featuresArray = features
                    .split('\n')
                    .map(feature => feature.trim())
                    .filter(feature => feature.length > 0);
            } else if (Array.isArray(features)) {
                featuresArray = features;
            }

            // Update fields
            subscriptionPlan.name = name.trim();
            subscriptionPlan.description = description ? description.trim() : '';
            subscriptionPlan.price = parseFloat(price) || 0;
            subscriptionPlan.duration = parseInt(duration) || 30;
            subscriptionPlan.planType = planType || 'pro';
            subscriptionPlan.features = featuresArray;
            subscriptionPlan.status = status || 'active';
            subscriptionPlan.isPopular = isPopular || false;
            subscriptionPlan.updatedAt = Date.now();

            await subscriptionPlan.save();

            res.json({
                success: true,
                message: 'Subscription plan updated successfully',
                subscriptionPlan
            });
        } catch (error) {
            console.error('Update subscription plan error:', error);
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
];

// Update subscription plan (Traditional form submission)
exports.updateSubscriptionPlanTraditional = async (req, res) => {
    try {
        const subscriptionId = req.params.id;
        const { name, description, price, duration, planType, features, status, isPopular } = req.body;

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(subscriptionId)) {
            return res.redirect('/admin/subscriptions?error=Invalid plan ID');
        }

        // Find subscription plan
        const subscriptionPlan = await SubscriptionPlan.findById(subscriptionId);
        if (!subscriptionPlan) {
            return res.redirect('/admin/subscriptions?error=Subscription plan not found');
        }

        // Convert features string to array
        let featuresArray = [];
        if (features) {
            featuresArray = features
                .split('\n')
                .map(feature => feature.trim())
                .filter(feature => feature.length > 0);
        }

        // Update fields
        subscriptionPlan.name = name.trim();
        subscriptionPlan.description = description ? description.trim() : '';
        subscriptionPlan.price = parseFloat(price) || 0;
        subscriptionPlan.duration = parseInt(duration) || 30;
        subscriptionPlan.planType = planType || 'pro';
        subscriptionPlan.features = featuresArray;
        subscriptionPlan.status = status || 'active';
        subscriptionPlan.isPopular = isPopular || false;
        subscriptionPlan.updatedAt = Date.now();

        await subscriptionPlan.save();

        res.redirect('/admin/subscriptions?success=Subscription plan updated successfully');
    } catch (error) {
        console.error('Update subscription plan error:', error);
        res.redirect('/admin/subscriptions?error=Failed to update subscription plan: ' + error.message);
    }
};

// Delete subscription plan (API)
exports.deleteSubscriptionPlan = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid plan ID'
            });
        }

        const subscriptionPlan = await SubscriptionPlan.findById(id);
        if (!subscriptionPlan) {
            return res.status(404).json({
                success: false,
                message: 'Subscription plan not found'
            });
        }

        await SubscriptionPlan.findByIdAndDelete(id);

        res.json({
            success: true,
            message: 'Subscription plan deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting subscription plan:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete subscription plan (Traditional form submission)
exports.deleteSubscriptionPlanTraditional = async (req, res) => {
    try {
        const subscriptionId = req.params.id;

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(subscriptionId)) {
            return res.redirect('/admin/subscriptions?error=Invalid plan ID');
        }

        const subscriptionPlan = await SubscriptionPlan.findById(subscriptionId);
        if (!subscriptionPlan) {
            return res.redirect('/admin/subscriptions?error=Subscription plan not found');
        }

        await SubscriptionPlan.findByIdAndDelete(subscriptionId);

        res.redirect('/admin/subscriptions?success=Subscription plan deleted successfully');
    } catch (error) {
        console.error('Error deleting subscription plan:', error);
        res.redirect('/admin/subscriptions?error=Failed to delete subscription plan: ' + error.message);
    }
};

// Toggle subscription plan status
exports.toggleSubscriptionPlanStatus = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid plan ID'
            });
        }

        const subscriptionPlan = await SubscriptionPlan.findById(id);
        if (!subscriptionPlan) {
            return res.status(404).json({
                success: false,
                message: 'Subscription plan not found'
            });
        }

        // Toggle status
        subscriptionPlan.status = subscriptionPlan.status === 'active' ? 'inactive' : 'active';
        subscriptionPlan.updatedAt = Date.now();
        await subscriptionPlan.save();

        res.json({
            success: true,
            message: `Subscription plan ${subscriptionPlan.status === 'active' ? 'activated' : 'deactivated'}`,
            status: subscriptionPlan.status
        });
    } catch (error) {
        console.error('Toggle status error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Bulk update subscription plans
exports.bulkUpdateSubscriptionPlans = async (req, res) => {
    try {
        const { subscriptions } = req.body;

        if (!subscriptions || !Array.isArray(subscriptions)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid subscription plan data'
            });
        }

        const results = {
            updated: 0,
            created: 0,
            failed: 0,
            errors: []
        };

        for (const subscriptionData of subscriptions) {
            try {
                if (subscriptionData._id && subscriptionData._id !== 'new') {
                    // Validate ObjectId
                    if (!mongoose.Types.ObjectId.isValid(subscriptionData._id)) {
                        results.failed++;
                        results.errors.push(`Invalid plan ID: ${subscriptionData._id}`);
                        continue;
                    }

                    // Update existing subscription plan
                    const subscriptionPlan = await SubscriptionPlan.findById(subscriptionData._id);
                    if (subscriptionPlan) {
                        // Convert features if needed
                        let featuresArray = subscriptionData.features;
                        if (typeof subscriptionData.features === 'string') {
                            featuresArray = subscriptionData.features
                                .split('\n')
                                .map(feature => feature.trim())
                                .filter(feature => feature.length > 0);
                        } else if (Array.isArray(subscriptionData.features)) {
                            featuresArray = subscriptionData.features;
                        }

                        subscriptionPlan.name = subscriptionData.name;
                        subscriptionPlan.price = parseFloat(subscriptionData.price) || 0;
                        subscriptionPlan.duration = parseInt(subscriptionData.duration) || 30;
                        subscriptionPlan.description = subscriptionData.description || '';
                        subscriptionPlan.planType = subscriptionData.planType || 'pro';
                        subscriptionPlan.status = subscriptionData.status || 'active';
                        subscriptionPlan.isPopular = subscriptionData.isPopular || false;
                        subscriptionPlan.features = featuresArray || [];
                        subscriptionPlan.updatedAt = Date.now();

                        await subscriptionPlan.save();
                        results.updated++;
                    } else {
                        results.failed++;
                        results.errors.push(`Subscription plan ${subscriptionData._id} not found`);
                    }
                } else {
                    // Create new subscription plan
                    let featuresArray = subscriptionData.features || [];
                    if (typeof subscriptionData.features === 'string') {
                        featuresArray = subscriptionData.features
                            .split('\n')
                            .map(feature => feature.trim())
                            .filter(feature => feature.length > 0);
                    } else if (Array.isArray(subscriptionData.features)) {
                        featuresArray = subscriptionData.features;
                    }

                    const newSubscriptionPlan = new SubscriptionPlan({
                        name: subscriptionData.name,
                        price: parseFloat(subscriptionData.price) || 0,
                        duration: parseInt(subscriptionData.duration) || 30,
                        description: subscriptionData.description || '',
                        planType: subscriptionData.planType || 'pro',
                        status: subscriptionData.status || 'active',
                        isPopular: subscriptionData.isPopular || false,
                        features: featuresArray
                    });

                    await newSubscriptionPlan.save();
                    results.created++;
                }
            } catch (error) {
                results.failed++;
                results.errors.push(error.message);
            }
        }

        res.json({
            success: true,
            message: `Successfully updated ${results.updated}, created ${results.created}, failed ${results.failed}`,
            results
        });
    } catch (error) {
        console.error('Bulk update error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Search subscription plans
exports.searchSubscriptionPlans = async (req, res) => {
    try {
        const { query, status, planType } = req.query;

        let searchCriteria = {};

        if (query) {
            searchCriteria.$or = [
                { name: { $regex: query, $options: 'i' } },
                { description: { $regex: query, $options: 'i' } }
            ];
        }

        if (status && ['active', 'inactive'].includes(status)) {
            searchCriteria.status = status;
        }

        if (planType && ['free', 'pro', 'enterprise'].includes(planType)) {
            searchCriteria.planType = planType;
        }

        const subscriptionPlans = await SubscriptionPlan.find(searchCriteria).sort({ price: 1 });

        res.json({
            success: true,
            subscriptionPlans
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email) {
            req.flash("warning", "email is required");
            return res.redirect("/admin/login");
        }
        if (!password) {
            req.flash("warning", "password is required");
            return res.redirect("/admin/login");
        }
        const admin = await User.findOne({ email });
        if (admin.isDeleted) {
            req.flash("warning", `Invalid email`);
            return res.redirect("/admin/login");
        }
        if (!admin) {
            req.flash("warning", "Invalid credentials");
            return res.redirect("/admin/login");
        }
        const passwordcheck = await bcrypt.compare(password, admin.password);
        if (!passwordcheck) {
            req.flash("warning", `Invalid Password`);
            return res.redirect("/admin/login");
        }
        if (admin.isBlocked) {
            req.flash("warning", `Your account has been blocked`);
            return res.redirect("/admin/login");
        }
        if (!admin.isAdmin) {
            req.flash("warning", `Admin Only Login`);
            return res.redirect("/admin/login");
        }
        if (admin.isAdminDelete) {
            req.flash(
                "warning",
                `Your Account Delete By Admin Because You Do ${admin.adminDeleteRession}`
            );
            return res.redirect("/admin/login");
        }
        const tokens = generateTokens(admin);
        setAdminCookies(res, tokens);
        req.flash("success", `Login successful`);
        return res.redirect("/admin/dashboard");
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

exports.logout = (req, res) => {
    logoutAdmin(res);
    req.flash("success", "Logout successful");
    res.redirect("/admin/login");
};

// exports.dashboard = async (req, res) => {
//     try {
//         res.render("admin/dashboard");
//     } catch (error) {
//         res.status(500).render("error", { message: error.message });
//     }
// };
// controllers/adminDashboardController.js


// Get Dashboard Main Page
exports.getDashboard = async (req, res) => {
    try {
        // Get current date and calculate date ranges
        const now = new Date();
        const currentYear = now.getFullYear();
        
        // Get user registration data for current year
        const monthlyUserData = await getMonthlyUserData(currentYear);
        
        // Get subscription statistics
        const subscriptionStats = await getSubscriptionStats();
        
        // Get recent users (last 5)
        const recentUsers = await User.find({ isAdmin: false, isDeleted: false })
            .sort({ createdAt: -1 })
            .limit(5)
            .select('firstName lastName email createdAt subscription.status');
        
        // Get recent support tickets
        const recentSupport = await Support.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select('name email subject status createdAt');
        
        // Get total counts
        const stats = await getTotalCounts();

        res.render('admin/dashboard', {
            title: 'Admin Dashboard',
            monthlyUsers: monthlyUserData,
            subscriptionStats: subscriptionStats,
            recentUsers: recentUsers,
            recentSupport: recentSupport,
            stats: stats
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        req.flash('error_msg', 'Failed to load dashboard data');
        res.redirect('/admin');
    }
};

// Get Dashboard Statistics (API endpoint for AJAX)
exports.getDashboardStats = async (req, res) => {
    try {
        const { period = 'month' } = req.query;
        const now = new Date();
        let startDate;
        
        // Calculate start date based on period
        switch(period) {
            case 'week':
                startDate = new Date(now.setDate(now.getDate() - 7));
                break;
            case 'month':
                startDate = new Date(now.setMonth(now.getMonth() - 1));
                break;
            case 'year':
                startDate = new Date(now.setFullYear(now.getFullYear() - 1));
                break;
            default:
                startDate = new Date(now.setMonth(now.getMonth() - 1));
        }

        // Get user growth data for the selected period
        const userGrowth = await User.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate },
                    isAdmin: false,
                    isDeleted: false
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" },
                        week: { $week: "$createdAt" }
                    },
                    count: { $sum: 1 }
                }
            },
            { 
                $sort: { 
                    "_id.year": 1, 
                    "_id.month": period === 'month' ? 1 : 0,
                    "_id.week": period === 'week' ? 1 : 0
                } 
            }
        ]);

        // Format data for chart
        const formattedData = formatChartData(userGrowth, period);

        // Get real-time counts
        const stats = await getTotalCounts();
        
        // Get recent activities
        const recentUsers = await User.find({ isAdmin: false, isDeleted: false })
            .sort({ createdAt: -1 })
            .limit(5)
            .select('firstName lastName email createdAt subscription.status');
        
        const recentSupport = await Support.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select('name email subject status createdAt');

        // Get subscription distribution
        const subscriptionDistribution = await getSubscriptionStats();

        res.json({
            success: true,
            stats: stats,
            charts: {
                monthlyUsers: formattedData,
                subscriptionDistribution: subscriptionDistribution
            },
            recentActivities: {
                recentUsers: recentUsers,
                recentSupport: recentSupport
            }
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ success: false, error: 'Failed to load dashboard statistics' });
    }
};

// Helper Functions

async function getMonthlyUserData(year) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = [];
    
    for (let i = 0; i < 12; i++) {
        const startDate = new Date(year, i, 1);
        const endDate = new Date(year, i + 1, 0, 23, 59, 59, 999);
        
        const count = await User.countDocuments({
            createdAt: { $gte: startDate, $lte: endDate },
            isAdmin: false,
            isDeleted: false
        });
        
        monthlyData.push({
            month: months[i],
            count: count
        });
    }
    
    return monthlyData;
}

async function getSubscriptionStats() {
    const stats = await User.aggregate([
        { $match: { isAdmin: false, isDeleted: false } },
        {
            $group: {
                _id: "$subscription.status",
                count: { $sum: 1 }
            }
        }
    ]);
    
    // Format the data for chart
    const formattedStats = {
        active: 0,
        inactive: 0,
        expired: 0
    };
    
    stats.forEach(stat => {
        if (stat._id) {
            formattedStats[stat._id] = stat.count;
        } else {
            formattedStats.inactive = stat.count;
        }
    });
    
    return formattedStats;
}

async function getTotalCounts() {
    try {
        const [
            totalUsers,
            totalAssets,
            totalDebts,
            totalBlogs,
            pendingSupport,
            activeSubscriptions,
            totalFAQs,
            totalPrivacyPolicies
        ] = await Promise.all([
            User.countDocuments({ isAdmin: false, isDeleted: false }),
            Asset.countDocuments({ isDelete: false }),
            Debt.countDocuments(),
            Blog.countDocuments({ status: 'active' }),
            Support.countDocuments({ status: 'pending' }),
            User.countDocuments({ 'subscription.status': 'active' }),
            FAQ.countDocuments(),
            PrivacyPolicy.countDocuments()
        ]);

        // Get total asset value
        const totalAssetValueAgg = await Asset.aggregate([
            { $match: { isDelete: false } },
            { $group: { _id: null, total: { $sum: "$value" } } }
        ]);

        // Get total debt amount
        const totalDebtAmountAgg = await Debt.aggregate([
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);

        const totalAssetValue = totalAssetValueAgg[0]?.total || 0;
        const totalDebtAmount = totalDebtAmountAgg[0]?.total || 0;
        const netWorth = totalAssetValue - totalDebtAmount;

        // Get new users this month
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        
        const newUsersThisMonth = await User.countDocuments({
            createdAt: { $gte: startOfMonth, $lte: endOfMonth },
            isAdmin: false,
            isDeleted: false
        });

        // Get user growth percentage (compare with last month)
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
        
        const newUsersLastMonth = await User.countDocuments({
            createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
            isAdmin: false,
            isDeleted: false
        });

        const userGrowthPercentage = newUsersLastMonth > 0 
            ? (((newUsersThisMonth - newUsersLastMonth) / newUsersLastMonth) * 100).toFixed(1)
            : newUsersThisMonth > 0 ? 100 : 0;

        return {
            totalUsers,
            totalAssets,
            totalDebts,
            totalBlogs,
            pendingSupport,
            activeSubscriptions,
            totalFAQs,
            totalPrivacyPolicies,
            newUsersThisMonth,
            userGrowthPercentage,
            totalAssetValue,
            totalDebtAmount,
            netWorth
        };
    } catch (error) {
        console.error('Error getting total counts:', error);
        return {
            totalUsers: 0,
            totalAssets: 0,
            totalDebts: 0,
            totalBlogs: 0,
            pendingSupport: 0,
            activeSubscriptions: 0,
            totalFAQs: 0,
            totalPrivacyPolicies: 0,
            newUsersThisMonth: 0,
            userGrowthPercentage: 0,
            totalAssetValue: 0,
            totalDebtAmount: 0,
            netWorth: 0
        };
    }
}

function formatChartData(data, period) {
    if (period === 'week') {
        // Format weekly data
        const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const formatted = Array(7).fill(0);
        
        data.forEach(item => {
            const day = item._id.week % 7;
            formatted[day] += item.count;
        });
        
        return weekDays.map((day, index) => ({
            day: day,
            count: formatted[index]
        }));
    } else if (period === 'month') {
        // Format monthly data (last 30 days)
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const formatted = {};
        
        data.forEach(item => {
            const monthKey = `${months[item._id.month - 1]} ${item._id.year}`;
            if (!formatted[monthKey]) {
                formatted[monthKey] = 0;
            }
            formatted[monthKey] += item.count;
        });
        
        return Object.keys(formatted).map(key => ({
            month: key,
            count: formatted[key]
        }));
    } else {
        // Format yearly data
        const formatted = {};
        
        data.forEach(item => {
            const yearMonth = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
            if (!formatted[yearMonth]) {
                formatted[yearMonth] = 0;
            }
            formatted[yearMonth] += item.count;
        });
        
        return Object.keys(formatted).map(key => ({
            month: key,
            count: formatted[key]
        }));
    }
}

// Export Data (if needed)
exports.exportData = async (req, res) => {
    try {
        const { type } = req.params;
        
        let data;
        switch(type) {
            case 'users':
                data = await User.find({ isAdmin: false, isDeleted: false })
                    .select('-password')
                    .sort({ createdAt: -1 });
                break;
            case 'assets':
                data = await Asset.find({ isDelete: false })
                    .populate('user', 'firstName lastName email')
                    .sort({ createdAt: -1 });
                break;
            case 'debts':
                data = await Debt.find()
                    .populate('user', 'firstName lastName email')
                    .sort({ createdAt: -1 });
                break;
            default:
                return res.status(400).json({ success: false, error: 'Invalid export type' });
        }
        
        res.json({
            success: true,
            data: data,
            count: data.length,
            exportedAt: new Date()
        });
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ success: false, error: 'Failed to export data' });
    }
};
// User management controller
exports.users = async (req, res) => {
    try {
        const {
            search,
            status,
            verification,
            dateFrom,
            dateTo,
            page = 1,
            limit = 10,
            sort = "createdAt_desc",
        } = req.query;

        // Build query object
        let query = {
            isAdminDelete: false,
            isAdmin: false,
        };

        // Search functionality
        if (search) {
            const searchRegex = new RegExp(search, "i");
            query.$or = [
                { firstName: searchRegex },
                { lastName: searchRegex },
                { email: searchRegex },
                { phone: searchRegex },
            ];
        }

        // Status filter
        if (status === "blocked") {
            query.isBlocked = true;
        } else if (status === "active") {
            query.isBlocked = false;
        }

        // Verification filter
        if (verification === "verified") {
            query.isVerify = true;
        } else if (verification === "unverified") {
            query.isVerify = false;
        }

        // Date range filter
        if (dateFrom || dateTo) {
            query.createdAt = {};
            if (dateFrom) {
                query.createdAt.$gte = new Date(dateFrom);
            }
            if (dateTo) {
                query.createdAt.$lte = new Date(dateTo + "T23:59:59.999Z");
            }
        }

        // Parse sort parameter
        let sortQuery = {};
        switch (sort) {
            case "newest":
                sortQuery = { createdAt: -1 };
                break;
            case "oldest":
                sortQuery = { createdAt: 1 };
                break;
            case "name_asc":
                sortQuery = { firstName: 1 };
                break;
            case "name_desc":
                sortQuery = { firstName: -1 };
                break;
            default:
                sortQuery = { createdAt: -1 };
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Get total count
        const totalUsers = await User.countDocuments(query);

        // Get users with pagination
        const users = await User.find(query)
            .sort(sortQuery)
            .skip(skip)
            .limit(parseInt(limit));

        // Calculate total pages
        const totalPages = Math.ceil(totalUsers / limit);

        // Build query string for pagination links
        const queryParams = new URLSearchParams(req.query);
        queryParams.delete("page");
        const queryString = queryParams.toString()
            ? "&" + queryParams.toString()
            : "";

        res.render("admin/users", {
            users,
            currentPage: parseInt(page),
            totalPages,
            totalUsers,
            searchQuery: search || "",
            statusFilter: status || "",
            verificationFilter: verification || "",
            dateFrom: dateFrom || "",
            dateTo: dateTo || "",
            hasFilters: !!(
                search ||
                status ||
                verification ||
                dateFrom ||
                dateTo
            ),
            queryString,
            success_mssg: req.flash("success") || [],
            error_mssg: req.flash("error") || [],
            warning_mssg: req.flash("warning") || [],
        });
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).render("error", { message: error.message });
    }
};

// Get user for editing
exports.getUserForEdit = async (req, res) => {
    try {
        const userId = req.params.id;
        const user = await User.findById(userId);

        if (!user) {
            return res
                .status(404)
                .json({ success: false, message: "User not found" });
        }

        // Render edit form partial
        const html = `
            <div class="row">
                <div class="col-md-6">
                    <div class="form-group">
                        <label for="firstName">First Name</label>
                        <input type="text" class="form-control" id="firstName" name="firstName" 
                               value="${user.firstName}" required>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label for="lastName">Last Name</label>
                        <input type="text" class="form-control" id="lastName" name="lastName" 
                               value="${user.lastName}" required>
                    </div>
                </div>
            </div>
            
            <div class="form-group">
                <label for="email">Email Address</label>
                <input type="email" class="form-control" id="email" name="email" 
                       value="${user.email}" required>
            </div>
            
            <div class="form-group">
                <label for="phone">Phone Number</label>
                <input type="tel" class="form-control" id="phone" name="phone" 
                       value="${user.phone || ""}">
            </div>
            
            <div class="row">
                <div class="col-md-6">
                    <div class="form-group">
                        <label for="isVerify">Verification Status</label>
                        <select class="form-control" id="isVerify" name="isVerify">
                            <option value="true" ${user.isVerify ? "selected" : ""
            }>Verified</option>
                            <option value="false" ${!user.isVerify ? "selected" : ""
            }>Not Verified</option>
                        </select>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="form-group">
                        <label for="subscriptionStatus">Subscription Status</label>
                        <select class="form-control" id="subscriptionStatus" name="subscriptionStatus">
                            <option value="active" ${user.subscription?.status === "active"
                ? "selected"
                : ""
            }>Active</option>
                            <option value="inactive" ${user.subscription?.status !== "active"
                ? "selected"
                : ""
            }>Inactive</option>
                        </select>
                    </div>
                </div>
            </div>
        `;

        res.send(html);
    } catch (error) {
        console.error("Error getting user for edit:", error);
        res.status(500).send("Error loading user data");
    }
};

// Update user
exports.updateUser = async (req, res) => {
    try {
        const {
            userId,
            firstName,
            lastName,
            email,
            phone,
            isVerify,
            subscriptionStatus,
        } = req.body;

        // Validate required fields
        if (!firstName || !lastName || !email) {
            return res.status(400).json({
                success: false,
                message: "First name, last name, and email are required",
            });
        }

        // Check if email already exists for another user
        const existingUser = await User.findOne({
            email,
            _id: { $ne: userId },
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already exists for another user",
            });
        }

        const updateData = {
            firstName,
            lastName,
            email,
            phone,
            isVerify: isVerify === "true",
            "subscription.status": subscriptionStatus || "inactive",
            updatedAt: Date.now(),
        };

        const user = await User.findByIdAndUpdate(userId, updateData, {
            new: true,
            runValidators: true,
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        res.json({
            success: true,
            message: "User updated successfully",
            user,
        });
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({
            success: false,
            message: "Error updating user",
            error: error.message,
        });
    }
};

// Block/Unblock user
exports.toggleBlockUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const { action } = req.params; // 'block' or 'unblock'

        const isBlocked = action === "block";

        const user = await User.findByIdAndUpdate(
            userId,
            { isBlocked, updatedAt: Date.now() },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        res.json({
            success: true,
            message: `User ${action}ed successfully`,
            user,
        });
    } catch (error) {
        console.error("Error toggling user block:", error);
        res.status(500).json({
            success: false,
            message: "Error updating user status",
            error: error.message,
        });
    }
};

// Delete user (soft delete)
exports.deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const { reason } = req.body;

        if (!reason || reason.length < 10) {
            return res.status(400).json({
                success: false,
                message:
                    "Please provide a valid reason (minimum 10 characters)",
            });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            {
                isAdminDelete: true,
                adminDeleteReason: reason,
                deletedAt: Date.now(),
                updatedAt: Date.now(),
            },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        res.json({
            success: true,
            message: "User deleted successfully",
            user,
        });
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({
            success: false,
            message: "Error deleting user",
            error: error.message,
        });
    }
};

// Get user details for viewing
exports.getUserDetails = async (req, res) => {
    try {
        const userId = req.params.id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).send("User not found");
        }

        // Format dates
        const createdAt = new Date(user.createdAt).toLocaleString();
        const updatedAt = new Date(user.updatedAt).toLocaleString();

        const html = `
            <div class="row">
                <div class="col-md-4 text-center">
                    <div class="user-avatar mx-auto" style="width: 80px; height: 80px; font-size: 24px;">
                        ${user.firstName.charAt(0)}${user.lastName.charAt(0)}
                    </div>
                    <h5 class="mt-3">${user.firstName} ${user.lastName}</h5>
                    <div class="badge badge-${user.isBlocked ? "danger" : "success"
            }">
                        ${user.isBlocked ? "Blocked" : "Active"}
                    </div>
                </div>
                
                <div class="col-md-8">
                    <h6 class="border-bottom pb-2 mb-3">User Information</h6>
                    
                    <div class="row mb-2">
                        <div class="col-md-4 font-weight-bold">Email:</div>
                        <div class="col-md-8">${user.email}</div>
                    </div>
                    
                    <div class="row mb-2">
                        <div class="col-md-4 font-weight-bold">Phone:</div>
                        <div class="col-md-8">${user.phone || "N/A"}</div>
                    </div>
                    
                    <div class="row mb-2">
                        <div class="col-md-4 font-weight-bold">User ID:</div>
                        <div class="col-md-8"><small>${user._id}</small></div>
                    </div>
                    
                    <div class="row mb-2">
                        <div class="col-md-4 font-weight-bold">Verification:</div>
                        <div class="col-md-8">
                            <span class="badge badge-${user.isVerify ? "success" : "warning"
            }">
                                ${user.isVerify ? "Verified" : "Not Verified"}
                            </span>
                        </div>
                    </div>
                    
                    <div class="row mb-2">
                        <div class="col-md-4 font-weight-bold">Subscription:</div>
                        <div class="col-md-8">
                            <span class="badge badge-${user.subscription?.status === "active"
                ? "success"
                : "secondary"
            }">
                                ${user.subscription?.status || "Inactive"}
                            </span>
                        </div>
                    </div>
                    
                    <h6 class="border-bottom pb-2 mb-3 mt-4">Account Details</h6>
                    
                    <div class="row mb-2">
                        <div class="col-md-4 font-weight-bold">Created:</div>
                        <div class="col-md-8">${createdAt}</div>
                    </div>
                    
                    <div class="row mb-2">
                        <div class="col-md-4 font-weight-bold">Last Updated:</div>
                        <div class="col-md-8">${updatedAt}</div>
                    </div>
                    
                    ${user.adminDeleteReason
                ? `
                    <div class="row mb-2">
                        <div class="col-md-4 font-weight-bold text-danger">Delete Reason:</div>
                        <div class="col-md-8 text-danger">${user.adminDeleteReason}</div>
                    </div>
                    `
                : ""
            }
                </div>
            </div>
        `;

        res.send(html);
    } catch (error) {
        console.error("Error getting user details:", error);
        res.status(500).send("Error loading user details");
    }
};

// Export users to CSV
exports.exportUsers = async (req, res) => {
    try {
        const users = await User.find({ isAdminDelete: false, isAdmin: false });

        // Create CSV header
        let csv =
            "ID,First Name,Last Name,Email,Phone,Status,Verified,Subscription,Created At\n";

        // Add user data
        users.forEach((user) => {
            csv += `"${user._id}","${user.firstName}","${user.lastName}","${user.email
                }","${user.phone || ""}",`;
            csv += `"${user.isBlocked ? "Blocked" : "Active"}","${user.isVerify ? "Yes" : "No"
                }",`;
            csv += `"${user.subscription?.status || "Inactive"
                }","${user.createdAt.toISOString()}"\n`;
        });

        // Set response headers for file download
        res.header("Content-Type", "text/csv");
        res.attachment("users-export.csv");
        res.send(csv);
    } catch (error) {
        console.error("Error exporting users:", error);
        res.status(500).send("Error exporting users");
    }
};

exports.editUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ error: "User not found" });

        const { firstName, lastName, email, phone, isBlocked } =
            req.validatedData.body;

        const updated = await User.findByIdAndUpdate(
            req.params.id,
            {
                firstName,
                lastName,
                email,
                phone,
                isBlocked,
                updatedAt: new Date(),
            },
            { new: true }
        );

        res.json({
            success: true,
            message: "User updated successfully",
            user: updated,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.toggleBlockUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        user.isBlocked = !user.isBlocked;
        await user.save();
        res.json({
            success: true,
            message: `User ${user.isBlocked ? "blocked" : "unblocked"}`,
            user,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.blogs = async (req, res) => {
    try {
        const blogs = await Blog.find();
        res.render("admin/blogs", { blogs });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};
exports.editblogs = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        if (!blog) {
            return res.redirect("/admin/blogs?error=Blog not found");
        }

        res.render("admin/edit-blog", {
            blog: blog,
            title: "Edit Blog",
        });
    } catch (error) {
        console.error(error);
        res.redirect("/admin/blogs?error=Error loading blog");
    }
};
exports.createBlog = async (req, res) => {
    try {
        const blogsData = req.body.blogs || [];
        const savedBlogs = [];

        for (let i = 0; i < blogsData.length; i++) {
            const blogData = blogsData[i];

            // Handle file
            let coverImagePath = "";
            if (req.files) {
                // Find the file for this blog index
                const file = req.files.find((f) => {
                    const match = f.fieldname.match(
                        /blogs\[(\d+)\]\[coverImage\]/
                    );
                    return match && parseInt(match[1]) === i;
                });

                if (file) {
                    coverImagePath = `/uploads/images/${file.filename}`;
                }
            }

            // Create blog
            const blog = new Blog({
                title: blogData.title,
                subject: blogData.subject,
                description: blogData.description,
                content: blogData.content,
                coverImage: coverImagePath,
                status: blogData.status || "active",
                createdBy: req.user._id,
            });

            const savedBlog = await blog.save();
            savedBlogs.push(savedBlog);
        }
        return res.redirect(
            `/admin/blogs?success=' blog(s) added successfully'`
        );
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.editBlog = async (req, res) => {
    try {
        const { title, subject, description, content, status } =
            req.validatedData.body;
        const updated = await Blog.findByIdAndUpdate(
            req.params.id,
            {
                title,
                subject,
                description,
                content,
                status,
                updatedAt: new Date(),
            },
            { new: true }
        );
        res.json({
            success: true,
            message: "Blog updated successfully",
            blog: updated,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.updateBlog = async (req, res) => {
    try {
        const { title, subject, description, content, status } = req.body;
        const blogId = req.params.id;

        const updateData = {
            title: title.trim(),
            subject: subject.trim(),
            description: description.trim(),
            content: content || "",
            status: status || "active",
            updatedAt: Date.now(),
        };

        // Handle cover image update
        if (req.file) {
            updateData.coverImage = "/uploads/blogs/" + req.file.filename;

            // Delete old image if exists
            const oldBlog = await Blog.findById(blogId);
            if (oldBlog.coverImage) {
                const oldImagePath = "public" + oldBlog.coverImage;
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
            }
        }

        await Blog.findByIdAndUpdate(blogId, updateData);

        res.redirect("/admin/blogs?success=Blog updated successfully");
    } catch (error) {
        console.error(error);
        res.redirect("/admin/blogs?error=Failed to update blog");
    }
};
exports.deleteBlog = async (req, res) => {
    try {
        const blogId = req.params.id;
        const blog = await Blog.findById(blogId);

        if (!blog) {
            return res.redirect("/admin/blogs?error=Blog not found");
        }

        // Delete cover image if exists
        if (blog.coverImage) {
            const imagePath = "public" + blog.coverImage;
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        await Blog.findByIdAndDelete(blogId);

        res.redirect("/admin/blogs?success=Blog deleted successfully");
    } catch (error) {
        console.error(error);
        res.redirect("/admin/blogs?error=Failed to delete blog");
    }
};

exports.faqs = async (req, res) => {
    try {
        const faqs = await FAQ.find().sort("order");
        res.render("admin/faqs", { faqs });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};

exports.createFAQ = async (req, res) => {
    try {
        const { faqs } = req.body;

        console.log("Received FAQs:", faqs); // Debug log

        // Validate input
        if (!faqs || !Array.isArray(faqs) || faqs.length === 0) {
            return res.redirect(
                "/admin/faqs?error=Please add at least one FAQ"
            );
        }

        // Filter out empty entries
        const validFAQs = faqs.filter((faq) => {
            if (!faq) return false;
            const hasSection =
                faq.section_name && faq.section_name.trim() !== "";
            const hasQuestion = faq.question && faq.question.trim() !== "";
            const hasAnswer = faq.answer && faq.answer.trim() !== "";
            return hasSection && hasQuestion && hasAnswer;
        });

        console.log("Valid FAQs:", validFAQs.length); // Debug log

        if (validFAQs.length === 0) {
            return res.redirect(
                "/admin/faqs?error=Please fill in all fields for at least one FAQ"
            );
        }

        // Insert all valid FAQs
        await FAQ.insertMany(
            validFAQs.map((faq) => ({
                section_name: faq.section_name.trim(),
                question: faq.question.trim(),
                answer: faq.answer.trim(),
            }))
        );

        res.redirect(
            "/admin/faqs?success=" +
            validFAQs.length +
            " FAQ(s) added successfully"
        );
    } catch (error) {
        console.error("Error adding FAQs:", error);
        res.redirect("/admin/faqs?error=Failed to add FAQs. Please try again.");
    }
};

exports.editFAQ = async (req, res) => {
    try {
        const { question, answer, order } = req.validatedData.body;
        const updated = await FAQ.findByIdAndUpdate(
            req.params.id,
            { question, answer, order },
            { new: true }
        );
        res.json({
            success: true,
            message: "FAQ updated successfully",
            faq: updated,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteFAQ = async (req, res) => {
    try {
        await FAQ.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "FAQ deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// about us
exports.aboutus = async (req, res) => {
    try {
        const aboutUs = await AboutUs.find();
        res.render("admin/aboutus", { aboutUs });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};
exports.aboutusdata = async (req, res) => {
    try {
        const sections = req.body.sections;
        const files = req.files;

        // // Debug log
        // console.log("Body sections:", sections);
        // console.log("Files:", files);

        // Process each section with its image
        const sectionsToSave = [];

        if (sections && Array.isArray(sections)) {
            sections.forEach((section, index) => {
                let image = "";

                // Find corresponding image file
                // Files might come as an object with dynamic keys
                const fileFieldName = `sections[${index}][image]`;
                if (files && files[fileFieldName] && files[fileFieldName][0]) {
                    image =
                        "/uploads/images/" + files[fileFieldName][0].filename;
                }

                sectionsToSave.push({
                    section: section.section?.trim() || "",
                    title: section.title?.trim() || "",
                    content: section.content || "",
                    image: image,
                    order: parseInt(section.order) || 0,
                    icon: section.icon?.trim() || "",
                    isActive: section.isActive === "true",
                });
            });
        }

        // Save to database
        const data = await AboutUs.insertMany(sectionsToSave);

        return res.redirect(
            "/admin/about-us?success=Sections added successfully"
        );
    } catch (error) {
        console.error("Error in aboutusdata:", error);
        res.redirect("/admin/about-us-management?error=" + error.message);
    }
};
exports.editaboutusdata = async (req, res) => {
    try {
        const { section, title, content, order, icon, isActive } = req.body;
        const sectionId = req.params.id;

        const updateData = {
            section: section.trim(),
            title: title.trim(),
            content: content,
            order: parseInt(order) || 0,
            icon: icon?.trim() || "",
            isActive: isActive === "true",
            updatedAt: Date.now(),
        };

        // Handle image update
        if (req.file) {
            updateData.image = "/uploads/about-us/" + req.file.filename;

            // Delete old image if exists
            const oldSection = await AboutUs.findById(sectionId);
            if (oldSection.image) {
                const oldImagePath = "public" + oldSection.image;
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
            }
        }

        await AboutUs.findByIdAndUpdate(sectionId, updateData);

        res.redirect("/admin/about-us?success=Section updated successfully");
    } catch (error) {
        console.error(error);
        res.redirect("/admin/about-us?error=Failed to update section");
    }
};
exports.deleteaboutusdata = async (req, res) => {
    try {
        const sectionId = req.params.id;
        const section = await AboutUs.findById(sectionId);

        if (!section) {
            return res.redirect("/admin/about-us?error=Section not found");
        }

        // Delete image if exists
        if (section.image) {
            const imagePath = "public" + section.image;
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        await AboutUs.findByIdAndDelete(sectionId);

        res.redirect("/admin/about-us?success=Section deleted successfully");
    } catch (error) {
        console.error(error);
        res.redirect("/admin/about-us?error=Failed to delete section");
    }
};

exports.privacypolicy = async (req, res) => {
    try {
        const policies = await PrivacyPolicy.find();
        res.render("admin/privacypolicy", {
            policies,
            success_msg: "",
            error_msg: "",
        });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};

// Get all privacy policies
exports.getAllPolicies = async (req, res) => {
    try {
        const policies = await PrivacyPolicy.find().sort({ createdAt: -1 });

        // Get stats
        const stats = {
            total: await PrivacyPolicy.countDocuments(),
            published: await PrivacyPolicy.countDocuments({
                status: "published",
            }),
            drafts: await PrivacyPolicy.countDocuments({ status: "draft" }),
            archived: await PrivacyPolicy.countDocuments({
                status: "archived",
            }),
            languages: await PrivacyPolicy.distinct("language").then(
                (langs) => langs.length
            ),
        };

        res.render("admin/privacypolicy", {
            title: "Privacy Policy Management",
            policies,
            stats,
            success_mssg: req.flash("success"),
            error_mssg: req.flash("error"),
        });
    } catch (error) {
        console.error("Error fetching privacy policies:", error);
        req.flash("error", "Failed to load privacy policies");
        res.redirect("/admin/dashboard");
    }
};

// Show create form
exports.showCreateForm = (req, res) => {
    res.render("admin/privacy-policy-form", {
        title: "Create Privacy Policy",
        policy: null,
        user: req.user,
        success_mssg: req.flash("success"),
        error_mssg: req.flash("error"),
    });
};

// Show edit form
exports.showEditForm = async (req, res) => {
    try {
        const policy = await PrivacyPolicy.findById(req.params.id);

        if (!policy) {
            req.flash("error", "Privacy policy not found");
            return res.redirect("/admin/privacy-policy");
        }

        res.render("admin/privacy-policy-form", {
            title: "Edit Privacy Policy",
            policy,
            success_mssg: req.flash("success"),
            error_mssg: req.flash("error"),
        });
    } catch (error) {
        console.error("Error fetching privacy policy:", error);
        req.flash("error", "Failed to load privacy policy");
        res.redirect("/admin/privacy-policy");
    }
};

// Create new privacy policy
exports.createPolicy = async (req, res) => {
    try {
        console.log(req.body);
        const { policyType, title, content } = req.body;

        if (!policyType || !title || !content) {
            req.flash("warning", "All fields are required");
            return res.redirect("back");
        }

        await PrivacyPolicy.create({
            policyType,
            title,
            content,
        });

        req.flash("success", "Policy created successfully!");
        res.redirect("/admin/privacy-policy");
    } catch (error) {
        console.log("Create Policy Error:", error);
        req.flash("warning", "Internal server error");
        res.redirect("/admin/privacy-policy/create");
    }
};

// Update privacy policy
exports.getEditPolicy = async (req, res) => {
    try {
        const policy = await PrivacyPolicy.findById(req.params.id);

        // if (!policy) {
        //     req.flash("warning", "Policy not found");
        //     return res.redirect("/admin/privacy-policy/create");
        // }

        res.render("admin/privacy-policy-form", { policy });
    } catch (error) {
        console.log("Get Edit Error:", error);
        req.flash("danger", "Internal server error");
        res.redirect("back");
    }
};

// UPDATE POLICY
exports.updatePolicy = async (req, res) => {
    try {
        console.log("update", req.body);
        const { policyType, title, content } = req.body;

        await PrivacyPolicy.findByIdAndUpdate(req.params.id, {
            policyType,
            title,
            content,
        });

        req.flash("success", "Policy updated successfully!");
        res.redirect("/admin/privacy-policy");
    } catch (error) {
        console.log("Update Policy Error:", error);
        req.flash("danger", "Internal server error");
        res.redirect(`/admin/privacy-policy/edit/${req.params.id}`);
    }
};

// GET POLICY LIST PAGE
exports.listPolicies = async (req, res) => {
    try {
        const policies = await PrivacyPolicy.find().sort({ createdAt: -1 });
        res.render("admin/privacy-policy-list", { policies });
    } catch (error) {
        console.log("List Policies Error:", error);
        req.flash("danger", "Internal server error");
        res.redirect("back");
    }
};
// Delete privacy policy
exports.deletePolicy = async (req, res) => {
    try {
        const policy = await PrivacyPolicy.findByIdAndDelete(req.params.id);

        if (!policy) {
            req.flash("error", "Privacy policy not found");
            return res.redirect("/admin/privacy-policy");
        }

        req.flash("success", "Privacy policy deleted successfully");
        res.redirect("/admin/privacy-policy");
    } catch (error) {
        console.error("Error deleting privacy policy:", error);
        req.flash("error", "Failed to delete privacy policy");
        res.redirect("/admin/privacy-policy");
    }
};

// Get policy preview (for AJAX)
exports.getPreview = async (req, res) => {
    try {
        console.log(":hello");
        const policy = await PrivacyPolicy.findById(req.params.id);
        console.log(policy);
        if (!policy) {
            return res.status(404).json({
                success: false,
                message: "Policy not found",
            });
        }

        return res.json({
            success: true,
            policy: {
                title: policy.title,
                content: policy.content,
                lastUpdated: policy.updatedAt,
            },
        });
    } catch (error) {
        console.error("Error fetching policy preview:", error);
        res.status(500).json({
            success: false,
            message: "Failed to load preview",
        });
    }
};

exports.createSubscription = async (req, res) => {
    try {
        const { name, description, price, duration, features, status } =
            req.validatedData.body;
        const subscription = new Subscription({
            name,
            description,
            price,
            duration,
            features:
                typeof features === "string"
                    ? features.split(",").map((f) => f.trim())
                    : features,
            status,
        });
        await subscription.save();
        res.json({
            success: true,
            message: "Subscription plan created",
            subscription,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.editSubscription = async (req, res) => {
    try {
        const { name, description, price, duration, features, status } =
            req.validatedData.body;
        const updated = await Subscription.findByIdAndUpdate(
            req.params.id,
            {
                name,
                description,
                price,
                duration,
                features:
                    typeof features === "string"
                        ? features.split(",").map((f) => f.trim())
                        : features,
                status,
            },
            { new: true }
        );
        res.json({
            success: true,
            message: "Subscription plan updated",
            subscription: updated,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteSubscription = async (req, res) => {
    try {
        await Subscription.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Subscription plan deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.support = async (req, res) => {
    try {
        const {
            search,
            status,
            startDate,
            endDate,
            page = 1,
            limit = 5,
        } = req.query;

        // Build query
        let query = {};

        // Search functionality
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
                { subject: { $regex: search, $options: "i" } },
                { query: { $regex: search, $options: "i" } },
            ];
        }

        // Filter by status
        if (status && status !== "all") {
            query.status = status;
        }

        // Filter by date range
        if (startDate && endDate) {
            query.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate),
            };
        }

        // Pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Get total count for pagination
        const totalQueries = await Support.countDocuments(query);

        // Get queries with pagination
        const queries = await Support.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        // Calculate pagination info
        const totalPages = Math.ceil(totalQueries / limitNum);

        res.render("admin/support", {
            queries,
            currentPage: pageNum,
            totalPages,
            totalQueries,
            search: search || "",
            status: status || "all",
            startDate: startDate || "",
            endDate: endDate || "",
        });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};

// Update status and send email
exports.updateStatus = async (req, res) => {
    try {
        const { id, status, reply, email } = req.body;

        // Update the support query
        const updatedQuery = await Support.findByIdAndUpdate(
            id,
            {
                status,
                reply: reply || "",
                resolvedAt: status === "resolved" ? new Date() : null,
            },
            { new: true }
        );

        // Send email if resolved
        if (status === "resolved" && email) {
            await transporter.sendMail({
                from: `Support Team ${process.env.EMAIL_FROM}`,
                to: email,
                subject: "Your Query Has Been Resolved",
                html: `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <style>
                            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                            .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; border-radius: 5px; }
                            .header { background: #4e73df; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
                            .content { padding: 30px; background: white; }
                            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                            .btn { display: inline-block; padding: 10px 20px; background: #4e73df; color: white; text-decoration: none; border-radius: 5px; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="header">
                                <h2>Query Resolved</h2>
                            </div>
                            <div class="content">
                                <p>Dear ${updatedQuery.name},</p>
                                <p>Your support query regarding <strong>"${updatedQuery.subject
                    }"</strong> has been resolved.</p>
                                ${reply
                        ? `<p><strong>Admin Reply:</strong> ${reply}</p>`
                        : ""
                    }
                                <p>If you have any further questions, please don't hesitate to contact us.</p>
                                <p>Best regards,<br>Support Team</p>
                            </div>
                            <div class="footer">
                                <p>© ${new Date().getFullYear()} Your Company. All rights reserved.</p>
                            </div>
                        </div>
                    </body>
                    </html>
                `,
            });
        }

        res.json({
            success: true,
            message: "Status updated successfully",
            query: updatedQuery,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Bulk update status
exports.bulkUpdateStatus = async (req, res) => {
    try {
        const { ids, status, reply } = req.body;
        const str = "6932f085f5dddaf11bdc93e5,6932f076f5dddaf11bdc93e3";
        const arr = str.split(",");

        console.log(arr);
        console.log(status);
        console.log(reply);
        if (!arr || !Array.isArray(arr) || arr.length === 0) {
            return res
                .status(400)
                .json({ success: false, message: "No queries selected" });
        }

        // Update all selected queries
        const updates = arr.map(async (id) => {
            const query = await Support.findById(id);
            const updatedQuery = await Support.findByIdAndUpdate(
                id,
                {
                    status,
                    reply: reply || "",
                    resolvedAt: status === "resolved" ? new Date() : null,
                },
                { new: true }
            );

            // Send email if resolved
            if (status === "resolved" && query.email) {
                await transporter.sendMail({
                    from: `Support Team ${process.env.EMAIL_FROM}`,
                    to: query.email,
                    subject: "Your Query Has Been Resolved",
                    html: `
                        <!DOCTYPE html>
                        <html>
                        <head>
                            <style>
                                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                                .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; border-radius: 5px; }
                                .header { background: #4e73df; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
                                .content { padding: 30px; background: white; }
                                .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
                            </style>
                        </head>
                        <body>
                            <div class="container">
                                <div class="header">
                                    <h2>Query Resolved</h2>
                                </div>
                                <div class="content">
                                    <p>Dear ${query.name},</p>
                                    <p>Your support query regarding <strong>"${query.subject
                        }"</strong> has been resolved.</p>
                                    ${reply
                            ? `<p><strong>Admin Reply:</strong> ${reply}</p>`
                            : ""
                        }
                                    <p>If you have any further questions, please don't hesitate to contact us.</p>
                                    <p>Best regards,<br>Support Team</p>
                                </div>
                                <div class="footer">
                                    <p>© ${new Date().getFullYear()} Your Company. All rights reserved.</p>
                                </div>
                            </div>
                        </body>
                        </html>
                    `,
                });
            }

            return updatedQuery;
        });

        await Promise.all(updates);

        res.json({
            success: true,
            message: `${arr.length} queries updated successfully`,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// View query details
exports.viewQuery = async (req, res) => {
    try {
        const { id } = req.params;
        const query = await Support.findById(id);

        if (!query) {
            return res
                .status(404)
                .json({ success: false, message: "Query not found" });
        }

        res.json({ success: true, query });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.replySupport = async (req, res) => {
    try {
        const Support = require("../models/Support");
        const { reply } = req.validatedData.body;
        const updated = await Support.findByIdAndUpdate(
            req.params.id,
            { reply, status: "replied" },
            { new: true }
        );
        res.json({
            success: true,
            message: "Reply sent successfully",
            support: updated,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.cmsManagement = async (req, res) => {
    try {
        const pages = await CMS.find();
        res.render("admin/cms", { pages });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};

exports.updateCMS = async (req, res) => {
    try {
        const { slug, title, content } = req.validatedData.body;
        const updated = await CMS.findOneAndUpdate(
            { slug },
            { title, content },
            { new: true, upsert: true }
        );
        res.json({ success: true, message: "CMS page updated", page: updated });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
