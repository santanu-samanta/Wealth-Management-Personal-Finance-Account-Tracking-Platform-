// app.js or routes/subscription.js

const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay (add your keys in .env)
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Process subscription form
router.post('/process-subscription', async (req, res) => {
    const { plan, amount } = req.body;
    const userId = req.session.userId; // Assuming you have user session
    
    // If free plan, directly activate it
    if (plan === 'free' || amount === '0') {
        // Save free subscription to database
        // For example: await Subscription.create({ userId, plan: 'free', status: 'active' });
        
        return res.redirect('/subscription-success?plan=free');
    }
    
    // For paid plans, create Razorpay order
    try {
        const order = await razorpay.orders.create({
            amount: amount, // in paise
            currency: 'INR',
            receipt: `receipt_${Date.now()}`,
            notes: {
                plan: plan,
                userId: userId
            }
        });
        
        // Save order details to database (optional)
        // await Order.create({ orderId: order.id, userId, amount, plan, status: 'created' });
        
        // Render payment page with Razorpay details
        res.render('payment', {
            key: process.env.RAZORPAY_KEY_ID,
            order: order,
            user: req.user || { name: 'User', email: 'user@example.com' }
        });
        
    } catch (error) {
        console.error('Error creating Razorpay order:', error);
        res.redirect('/subscription?error=payment_failed');
    }
});

// Verify payment (Razorpay webhook or callback)
router.post('/verify-payment', async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest('hex');
    
    if (expectedSignature === razorpay_signature) {
        // Payment successful
        // Update database with subscription details
        // await Subscription.create({
        //     userId: req.session.userId,
        //     plan: req.body.plan,
        //     paymentId: razorpay_payment_id,
        //     orderId: razorpay_order_id,
        //     status: 'active'
        // });
        
        // Redirect to success page
        return res.redirect('/subscription-success');
    } else {
        // Payment verification failed
        return res.redirect('/payment-failed');
    }
});

// Payment page
router.get('/payment', (req, res) => {
    res.render('payment', {
        key: process.env.RAZORPAY_KEY_ID,
        order: req.session.order,
        user: req.user
    });
});

// Success page
router.get('/subscription-success', (req, res) => {
    const { plan, payment_id, order_id } = req.query;
    
    res.render('success', {
        plan: plan || 'pro',
        paymentId: payment_id,
        orderId: order_id,
        date: new Date().toLocaleDateString()
    });
});

// Cancel page (already exists)
router.get('/payment-cancelled', (req, res) => {
    res.render('cancel');
});

module.exports = router;