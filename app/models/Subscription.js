const mongoose = require('mongoose');

const subscriptionPlanSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100
    },
    description: { 
        type: String,
        trim: true,
        maxlength: 500
    },
    price: { 
        type: Number, 
        required: true,
        min: 0,
        max: 10000
    },
    duration: { 
        type: Number, 
        required: true,
        min: 1,
        max: 3650,
        default: 30 
    }, // in days
    features: [{ 
        type: String,
        trim: true,
        maxlength: 100
    }],
    planType: { 
        type: String, 
        enum: ['free', 'pro', 'enterprise'], 
        default: 'pro' 
    },
    status: { 
        type: String, 
        enum: ['active', 'inactive'], 
        default: 'active' 
    },
    isPopular: { 
        type: Boolean, 
        default: false 
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    },
    updatedAt: { 
        type: Date, 
        default: Date.now 
    }
});



const SubscriptionPlan = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
module.exports = SubscriptionPlan;