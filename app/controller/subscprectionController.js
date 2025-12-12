const Subscription = require('../models/Subscription');

// Get all subscriptions
exports.getAllSubscriptions = async (req, res) => {
    try {
        const subscriptions = await Subscription.find().sort({ displayOrder: 1, price: 1 });
        res.render('admin/subscriptions', {
            subscriptions,
            title: 'Subscription Management',
            success_mssg: req.flash('success'),
            error_mssg: req.flash('error')
        });
    } catch (error) {
        console.error('Error fetching subscriptions:', error);
        req.flash('error', 'Failed to load subscriptions');
        res.redirect('/admin/dashboard');
    }
};

// Save subscription (works for both create and update)
exports.saveSubscription = async (req, res) => {
    try {
        const {
            subscriptionId,
            name,
            description,
            price,
            duration,
            features,
            status,
            isPopular,
            displayOrder
        } = req.body;

        // Validate required fields
        if (!name || !price || !duration) {
            return res.status(400).json({
                success: false,
                message: 'Name, price, and duration are required fields'
            });
        }

        // Convert features to array
        let featuresArray = [];
        if (features) {
            if (typeof features === 'string') {
                featuresArray = features
                    .split("\n")
                    .map(feature => feature.trim())
                    .filter(feature => feature.length > 0);
            } else if (Array.isArray(features)) {
                featuresArray = features;
            }
        }

        // Convert to numbers
        const priceNum = parseFloat(price);
        const durationNum = parseInt(duration);
        const orderNum = displayOrder ? parseInt(displayOrder) : 0;

        if (isNaN(priceNum) || priceNum < 0) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid price'
            });
        }

        if (isNaN(durationNum) || durationNum < 1) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid duration (minimum 1 day)'
            });
        }

        let subscription;
        let isUpdate = false;
        let message = '';

        if (subscriptionId && subscriptionId !== 'new') {
            // Update existing subscription
            isUpdate = true;
            subscription = await Subscription.findById(subscriptionId);

            if (!subscription) {
                return res.status(404).json({
                    success: false,
                    message: 'Subscription not found'
                });
            }

            // Check if name already exists (excluding current subscription)
            const existingWithName = await Subscription.findOne({
                name: name.trim(),
                _id: { $ne: subscriptionId }
            });

            if (existingWithName) {
                return res.status(400).json({
                    success: false,
                    message: 'A subscription with this name already exists'
                });
            }

            // Update fields
            subscription.name = name.trim();
            subscription.description = description?.trim() || '';
            subscription.price = priceNum;
            subscription.duration = durationNum;
            subscription.features = featuresArray;
            subscription.status = status || 'active';
            subscription.isPopular = isPopular === 'true' || isPopular === true;
            subscription.displayOrder = orderNum;

            await subscription.save();
            message = 'Subscription updated successfully';
        } else {
            // Create new subscription
            // Check if name already exists
            const existingWithName = await Subscription.findOne({ name: name.trim() });
            if (existingWithName) {
                return res.status(400).json({
                    success: false,
                    message: 'A subscription with this name already exists'
                });
            }

            subscription = new Subscription({
                name: name.trim(),
                description: description?.trim() || '',
                price: priceNum,
                duration: durationNum,
                features: featuresArray,
                status: status || 'active',
                isPopular: isPopular === 'true' || isPopular === true,
                displayOrder: orderNum
            });

            await subscription.save();
            message = 'Subscription created successfully';
        }

        res.json({
            success: true,
            message: message,
            subscription: subscription,
            isUpdate: isUpdate
        });

    } catch (error) {
        console.error('Error saving subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to save subscription: ' + error.message
        });
    }
};

// Bulk save subscriptions
exports.bulkSaveSubscriptions = async (req, res) => {
    try {
        const { subscriptions } = req.body;

        if (!subscriptions || !Array.isArray(subscriptions)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid subscription data'
            });
        }

        const results = {
            created: 0,
            updated: 0,
            failed: 0,
            errors: []
        };

        for (const subData of subscriptions) {
            try {
                // Validate required fields
                if (!subData.name || subData.price === undefined || !subData.duration) {
                    results.failed++;
                    results.errors.push(`Missing required fields for: ${subData.name || 'Unknown'}`);
                    continue;
                }

                // Convert features
                let featuresArray = [];
                if (subData.features) {
                    if (typeof subData.features === 'string') {
                        featuresArray = subData.features
                            .split("\n")
                            .map(feature => feature.trim())
                            .filter(feature => feature.length > 0);
                    } else if (Array.isArray(subData.features)) {
                        featuresArray = subData.features;
                    }
                }

                const priceNum = parseFloat(subData.price);
                const durationNum = parseInt(subData.duration);
                const orderNum = subData.displayOrder ? parseInt(subData.displayOrder) : 0;

                if (subData._id && subData._id !== 'new') {
                    // Update existing
                    const subscription = await Subscription.findById(subData._id);
                    if (subscription) {
                        // Check name uniqueness
                        const existingWithName = await Subscription.findOne({
                            name: subData.name.trim(),
                            _id: { $ne: subData._id }
                        });

                        if (existingWithName) {
                            results.failed++;
                            results.errors.push(`Name already exists: ${subData.name}`);
                            continue;
                        }

                        subscription.name = subData.name.trim();
                        subscription.description = subData.description?.trim() || '';
                        subscription.price = priceNum;
                        subscription.duration = durationNum;
                        subscription.features = featuresArray;
                        subscription.status = subData.status || 'active';
                        subscription.isPopular = subData.isPopular || false;
                        subscription.displayOrder = orderNum;

                        await subscription.save();
                        results.updated++;
                    } else {
                        results.failed++;
                        results.errors.push(`Subscription not found: ${subData._id}`);
                    }
                } else {
                    // Create new
                    // Check name uniqueness
                    const existingWithName = await Subscription.findOne({ name: subData.name.trim() });
                    if (existingWithName) {
                        results.failed++;
                        results.errors.push(`Name already exists: ${subData.name}`);
                        continue;
                    }

                    const newSubscription = new Subscription({
                        name: subData.name.trim(),
                        description: subData.description?.trim() || '',
                        price: priceNum,
                        duration: durationNum,
                        features: featuresArray,
                        status: subData.status || 'active',
                        isPopular: subData.isPopular || false,
                        displayOrder: orderNum
                    });

                    await newSubscription.save();
                    results.created++;
                }
            } catch (error) {
                results.failed++;
                results.errors.push(error.message);
            }
        }

        res.json({
            success: true,
            message: `Processed ${subscriptions.length} subscriptions`,
            results: results
        });

    } catch (error) {
        console.error('Bulk save error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to save subscriptions: ' + error.message
        });
    }
};

// Delete subscription
exports.deleteSubscription = async (req, res) => {
    try {
        const { id } = req.params;

        const subscription = await Subscription.findByIdAndDelete(id);
        
        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        res.json({
            success: true,
            message: 'Subscription deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete subscription: ' + error.message
        });
    }
};

// Get subscription by ID
exports.getSubscriptionById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const subscription = await Subscription.findById(id);
        
        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        res.json({
            success: true,
            subscription: subscription
        });

    } catch (error) {
        console.error('Error fetching subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch subscription'
        });
    }
};

// Update subscription status
exports.updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['active', 'inactive'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const subscription = await Subscription.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        res.json({
            success: true,
            message: 'Status updated successfully',
            subscription: subscription
        });

    } catch (error) {
        console.error('Error updating status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update status'
        });
    }
};

// Update display order
exports.updateDisplayOrder = async (req, res) => {
    try {
        const { orders } = req.body;

        if (!orders || !Array.isArray(orders)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order data'
            });
        }

        const bulkOps = orders.map(order => ({
            updateOne: {
                filter: { _id: order.id },
                update: { $set: { displayOrder: order.order } }
            }
        }));

        await Subscription.bulkWrite(bulkOps);

        res.json({
            success: true,
            message: 'Display order updated successfully'
        });

    } catch (error) {
        console.error('Error updating display order:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update display order'
        });
    }
};