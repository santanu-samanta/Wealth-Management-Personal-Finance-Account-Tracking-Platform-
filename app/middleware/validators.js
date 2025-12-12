const Joi = require("joi");

// Auth Validators
const authValidators = {
    signup: {
        body: Joi.object({
            firstName: Joi.string().required().min(2).max(50).messages({
                "string.empty": "First name is required",
                "string.min": "First name must be at least 2 characters",
                "string.max": "First name cannot exceed 50 characters",
            }),
            lastName: Joi.string().required().min(2).max(50).messages({
                "string.empty": "Last name is required",
                "string.min": "Last name must be at least 2 characters",
                "string.max": "Last name cannot exceed 50 characters",
            }),
            email: Joi.string().required().email().messages({
                "string.empty": "Email is required",
                "string.email": "Please provide a valid email address",
            }),
            phone: Joi.string()
                .required()
                .pattern(/^\d{10,15}$/)
                .messages({
                    "string.empty": "Phone number is required",
                    "string.pattern.base": "Phone number must be 10-15 digits",
                }),
            password: Joi.string()
                .required()
                .min(8)
                .pattern(
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
                )
                .messages({
                    "string.empty": "Password is required",
                    "string.min": "Password must be at least 8 characters",
                    "string.pattern.base":
                        "Password must contain uppercase, lowercase, number, and special character (@$!%*?&)",
                }),
            confirmPassword: Joi.string()
                .required()
                .valid(Joi.ref("password"))
                .messages({
                    "any.only": "Passwords must match",
                }),
        }).required(),
    },
};

const authsignup = Joi.object({
    firstName: Joi.string().required().min(2).max(50).messages({
        "string.empty": "First name is required",
        "string.min": "First name must be at least 2 characters",
        "string.max": "First name cannot exceed 50 characters",
    }),
    lastName: Joi.string().required().min(2).max(50).messages({
        "string.empty": "Last name is required",
        "string.min": "Last name must be at least 2 characters",
        "string.max": "Last name cannot exceed 50 characters",
    }),
    email: Joi.string().required().messages({
        "string.empty": "Email is required",
        "string.email": "Please provide a valid email address",
    }),
    phone: Joi.string()
        .required()
        .pattern(/^\d{10,15}$/)
        .messages({
            "string.empty": "Phone number is required",
            "string.pattern.base": "Phone number must be 10-15 digits",
        }),
    password: Joi.string()
        .required()
        .min(8)
        .pattern(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
        )
        .messages({
            "string.empty": "Password is required",
            "string.min": "Password must be at least 8 characters",
            "string.pattern.base":
                "Password must contain uppercase, lowercase, number, and special character (@$!%*?&)",
        }),
    confirmPassword: Joi.string()
        .required()
        .valid(Joi.ref("password"))
        .messages({
            "any.only": "Passwords must match",
        }),
});
const login = Joi.object({
    email: Joi.string().required().email().messages({
        "string.empty": "Email is required",
        "string.email": "Please provide a valid email address",
    }),
    password: Joi.string().required().messages({
        "string.empty": "Password is required",
    }),
});

const forgotPassword = Joi.object({
    email: Joi.string().required().email().messages({
        "string.empty": "Email is required",
        "string.email": "Please provide a valid email address",
    }),
});

const resetPassword = Joi.object({
    token: Joi.string().required().messages({
        "string.empty": "Reset token is required",
    }),
    newPassword: Joi.string()
        .required()
        .min(8)
        .pattern(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
        )
        .messages({
            "string.empty": "New password is required",
            "string.min": "Password must be at least 8 characters",
            "string.pattern.base":
                "Password must contain uppercase, lowercase, number, and special character",
        }),
    confirmPassword: Joi.string()
        .required()
        .valid(Joi.ref("newPassword"))
        .messages({
            "any.only": "Passwords must match",
        }),
});
// Profile Validators
const profileValidators = {
    updateProfile: {
        body: Joi.object({
            firstName: Joi.string().required().min(2).max(50).messages({
                "string.empty": "First name is required",
                "string.min": "First name must be at least 2 characters",
            }),
            lastName: Joi.string().required().min(2).max(50).messages({
                "string.empty": "Last name is required",
                "string.min": "Last name must be at least 2 characters",
            }),
            email: Joi.string().required().email().messages({
                "string.empty": "Email is required",
                "string.email": "Invalid email format",
            }),
            phone: Joi.string()
                .required()
                .pattern(/^\d{10,15}$/)
                .messages({
                    "string.empty": "Phone number is required",
                    "string.pattern.base": "Phone number must be 10-15 digits",
                }),
        }).required(),
    },

    changePassword: {
        body: Joi.object({
            oldPassword: Joi.string().required().messages({
                "string.empty": "Current password is required",
            }),
            newPassword: Joi.string()
                .required()
                .min(8)
                .pattern(
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
                )
                .messages({
                    "string.empty": "New password is required",
                    "string.min": "Password must be at least 8 characters",
                    "string.pattern.base":
                        "Password must contain uppercase, lowercase, number, and special character",
                }),
            confirmPassword: Joi.string()
                .required()
                .valid(Joi.ref("newPassword"))
                .messages({
                    "any.only": "Passwords must match",
                }),
        }).required(),
    },
};

// Dashboard Validators
const dashboardValidators = {
    addAsset: {
        body: Joi.object({
            name: Joi.string().required().min(2).max(100).messages({
                "string.empty": "Asset name is required",
                "string.min": "Asset name must be at least 2 characters",
            }),
            type: Joi.string()
                .required()
                .valid(
                    "real_estate",
                    "stocks",
                    "crypto",
                    "savings",
                    "vehicle",
                    "jewelry",
                    "other"
                )
                .messages({
                    "string.empty": "Asset type is required",
                    "any.only": "Invalid asset type",
                }),
            value: Joi.number().required().positive().messages({
                "number.empty": "Asset value is required",
                "number.positive": "Asset value must be a positive number",
            }),
            description: Joi.string().max(500).messages({
                "string.max": "Description cannot exceed 500 characters",
            }),
        }).required(),
    },

    addDebt: {
        body: Joi.object({
            name: Joi.string().required().min(2).max(100).messages({
                "string.empty": "Debt name is required",
                "string.min": "Debt name must be at least 2 characters",
            }),
            type: Joi.string()
                .required()
                .valid(
                    "mortgage",
                    "car_loan",
                    "credit_card",
                    "personal_loan",
                    "student_loan",
                    "other"
                )
                .messages({
                    "string.empty": "Debt type is required",
                    "any.only": "Invalid debt type",
                }),
            amount: Joi.number().required().positive().messages({
                "number.empty": "Debt amount is required",
                "number.positive": "Debt amount must be a positive number",
            }),
            interestRate: Joi.number().min(0).max(100).messages({
                "number.min": "Interest rate cannot be negative",
                "number.max": "Interest rate cannot exceed 100%",
            }),
            description: Joi.string().max(500).messages({
                "string.max": "Description cannot exceed 500 characters",
            }),
        }).required(),
    },
};

// Admin Validators
const adminValidators = {
    login: {
        body: Joi.object({
            email: Joi.string().required().email().messages({
                "string.empty": "Email is required",
                "string.email": "Invalid email format",
            }),
            password: Joi.string().required().messages({
                "string.empty": "Password is required",
            }),
        }).required(),
    },

    editUser: {
        body: Joi.object({
            firstName: Joi.string().required().min(2).max(50),
            lastName: Joi.string().required().min(2).max(50),
            email: Joi.string().required().email(),
            phone: Joi.string().pattern(/^\d{10,15}$/),
            isBlocked: Joi.boolean(),
        }).required(),
    },

    createBlog: {
        body: Joi.object({
            title: Joi.string().required().min(5).max(200).messages({
                "string.empty": "Blog title is required",
                "string.min": "Title must be at least 5 characters",
                "string.max": "Title cannot exceed 200 characters",
            }),
            subject: Joi.string().required().min(5).max(100).messages({
                "string.empty": "Subject is required",
                "string.min": "Subject must be at least 5 characters",
            }),
            description: Joi.string().required().min(10).max(500).messages({
                "string.empty": "Description is required",
                "string.min": "Description must be at least 10 characters",
                "string.max": "Description cannot exceed 500 characters",
            }),
            content: Joi.string().required().min(20).messages({
                "string.empty": "Content is required",
                "string.min": "Content must be at least 20 characters",
            }),
            status: Joi.string()
                .valid("draft", "published", "archived")
                .messages({
                    "any.only": "Invalid blog status",
                }),
        }).required(),
    },

    createFAQ: {
        body: Joi.object({
            question: Joi.string().required().min(5).max(200).messages({
                "string.empty": "Question is required",
                "string.min": "Question must be at least 5 characters",
            }),
            answer: Joi.string().required().min(10).max(1000).messages({
                "string.empty": "Answer is required",
                "string.min": "Answer must be at least 10 characters",
            }),
            order: Joi.number().required().integer().min(0).messages({
                "number.integer": "Order must be a whole number",
                "number.min": "Order cannot be negative",
            }),
        }).required(),
    },

    createSubscription: {
        body: Joi.object({
            name: Joi.string().required().min(3).max(100).messages({
                "string.empty": "Plan name is required",
                "string.min": "Plan name must be at least 3 characters",
            }),
            description: Joi.string().required().min(10).max(500).messages({
                "string.empty": "Description is required",
                "string.min": "Description must be at least 10 characters",
            }),
            price: Joi.number().required().positive().messages({
                "number.empty": "Price is required",
                "number.positive": "Price must be greater than 0",
            }),
            duration: Joi.string()
                .required()
                .valid("monthly", "quarterly", "yearly")
                .messages({
                    "string.empty": "Duration is required",
                    "any.only": "Invalid duration",
                }),
            features: Joi.string().required().messages({
                "string.empty": "Features are required",
            }),
            status: Joi.string().valid("active", "inactive"),
        }).required(),
    },

    updateCMS: {
        body: Joi.object({
            slug: Joi.string().required().lowercase().messages({
                "string.empty": "Page slug is required",
            }),
            title: Joi.string().required().min(3).max(200).messages({
                "string.empty": "Title is required",
                "string.min": "Title must be at least 3 characters",
            }),
            content: Joi.string().required().min(10).messages({
                "string.empty": "Content is required",
                "string.min": "Content must be at least 10 characters",
            }),
        }).required(),
    },

    replySupport: {
        body: Joi.object({
            reply: Joi.string().required().min(5).max(1000).messages({
                "string.empty": "Reply is required",
                "string.min": "Reply must be at least 5 characters",
                "string.max": "Reply cannot exceed 1000 characters",
            }),
        }).required(),
    },
};

// Subscription Validators
const subscriptionValidators = {
    checkout: {
        body: Joi.object({
            planId: Joi.string().required().messages({
                "string.empty": "Plan ID is required",
            }),
            paymentMethod: Joi.string()
                .required()
                .valid("card", "bank_transfer")
                .messages({
                    "string.empty": "Payment method is required",
                    "any.only": "Invalid payment method",
                }),
        }).required(),
    },
};

// Validation Middleware
const validate = (schema) => {
    return (req, res, next) => {
        const data = {
            body: req.body,
            params: req.params,
            query: req.query,
        };

        const { error, value } = schema.validate(data, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            const errors = {};
            error.details.forEach((detail) => {
                const key = detail.path[0];
                if (!errors[key]) {
                    errors[key] = detail.message;
                }
            });

            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors,
            });
        }

        req.validatedData = value;
        next();
    };
};

const addAsset = Joi.object({
    name: Joi.string().required().min(2).max(100).messages({
        "string.empty": "Asset name is required",
        "string.min": "Asset name must be at least 2 characters",
    }),
    type: Joi.string()
        .required()
        .valid(
            "real_estate",
            "stocks",
            "crypto",
            "savings",
            "vehicle",
            "jewelry",
            "other"
        )
        .messages({
            "string.empty": "Asset type is required",
            "any.only": "Invalid asset type",
        }),
    value: Joi.number().required().positive().messages({
        "number.empty": "Asset value is required",
        "number.positive": "Asset value must be a positive number",
    }),
    description: Joi.string().max(500).messages({
        "string.max": "Description cannot exceed 500 characters",
    }),
});

const addDebt = Joi.object({
    name: Joi.string().required().min(2).max(100).messages({
        "string.empty": "Debt name is required",
        "string.min": "Debt name must be at least 2 characters",
    }),
    type: Joi.string()
        .required()
        .valid(
            "mortgage",
            "car_loan",
            "credit_card",
            "personal_loan",
            "student_loan",
            "other"
        )
        .messages({
            "string.empty": "Debt type is required",
            "any.only": "Invalid debt type",
        }),
    amount: Joi.number().required().positive().messages({
        "number.empty": "Debt amount is required",
        "number.positive": "Debt amount must be a positive number",
    }),
    interestRate: Joi.number().min(0).max(100).messages({
        "number.min": "Interest rate cannot be negative",
        "number.max": "Interest rate cannot exceed 100%",
    }),
    description: Joi.string().max(500).messages({
        "string.max": "Description cannot exceed 500 characters",
    }),
});



// Complete insurance suggestions as per your request
const insuranceSuggestions = {
  life_insurance: [
    "Aviva Life Insurance",
    "Royal London Life Insurance",
    "Legal & General Life Insurance",
    "Scottish Widows Life Insurance",
    "Liverpool Victoria Life Insurance",
    "Zurich Life Insurance",
    "Vitality Life Insurance",
    "Aegon Life Insurance",
    "Prudential Life Insurance",
    "Friends Life",
    "Sun Life Financial",
    "Canada Life"
  ],
  home_insurance: [
    "Admiral Home Insurance",
    "Direct Line Home Insurance",
    "Halifax Home Insurance",
    "Hastings Direct Home Insurance",
    "Liverpool Victoria Home Insurance",
    "Swinton Home Insurance",
    "Aviva Home Insurance",
    "Churchill Home Insurance",
    "More Than Home Insurance",
    "John Lewis Home Insurance",
    "Sainsbury's Home Insurance",
    "Tesco Home Insurance"
  ],
  health_insurance: [
    "Bupa Health Insurance",
    "AXA PPP Healthcare",
    "VitalityHealth Insurance",
    "Aviva Health Insurance",
    "WPA Health Insurance",
    "Freedom Health Insurance",
    "The Exeter Health Insurance",
    "CS Healthcare",
    "Benenden Health"
  ],
  car_insurance: [
    "Admiral Car Insurance",
    "Direct Line Car Insurance",
    "Churchill Car Insurance",
    "Aviva Car Insurance",
    "Hastings Direct Car Insurance",
    "LV= Car Insurance",
    "AA Car Insurance",
    "RAC Car Insurance",
    "More Than Car Insurance",
    "Esure Car Insurance"
  ],
  travel_insurance: [
    "Post Office Travel Insurance",
    "Aviva Travel Insurance",
    "Columbus Direct Travel Insurance",
    "InsureandGo Travel Insurance",
    "Staysure Travel Insurance",
    "AllClear Travel Insurance",
    "Coverwise Travel Insurance",
    "Alpha Travel Insurance"
  ],
  other: [
    "Pet Insurance",
    "Income Protection Insurance",
    "Critical Illness Cover",
    "Private Medical Insurance",
    "Dental Insurance",
    "Business Insurance",
    "Landlord Insurance",
    "Cycle Insurance"
  ]
};

// Common provider names extracted from all suggestions
const commonProviders = [];
Object.values(insuranceSuggestions).forEach(providers => {
  providers.forEach(provider => {
    const providerName = provider.split(' ')[0]; // Get first word
    if (!commonProviders.includes(providerName)) {
      commonProviders.push(providerName);
    }
  });
});

// Joi validation schema
const insuranceSchema = Joi.object({
  type: Joi.string()
    .required()
    .valid(
      'life_insurance',
      'home_insurance',
      'health_insurance',
      'car_insurance',
      'travel_insurance',
      'other'
    )
    .messages({
      "string.empty": "Insurance type is required",
      "any.only": "Invalid insurance type",
    }),
  provider: Joi.string()
    .required()
    .min(2)
    .max(100)
    .messages({
      "string.empty": "Insurance provider is required",
      "string.min": "Provider name must be at least 2 characters",
    }),
  policyNumber: Joi.string()
    .required()
    .min(3)
    .max(50)
    .messages({
      "string.empty": "Policy number is required",
      "string.min": "Policy number must be at least 3 characters",
    }),
  coverageAmount: Joi.number()
    .required()
    .positive()
    .messages({
      "number.empty": "Coverage amount is required",
      "number.positive": "Coverage amount must be a positive number",
    }),
  monthlyPremium: Joi.number()
    .required()
    .positive()
    .messages({
      "number.empty": "Monthly premium is required",
      "number.positive": "Monthly premium must be a positive number",
    }),
  startDate: Joi.date()
    .required()
    .messages({
      "date.base": "Start date is required",
    }),
  endDate: Joi.date()
    .required()
    .greater(Joi.ref('startDate'))
    .messages({
      "date.base": "End date is required",
      "date.greater": "End date must be after start date",
    }),
  beneficiary: Joi.string()
    .allow('')
    .max(100)
    .when('type', {
      is: 'life_insurance',
      then: Joi.required(),
      otherwise: Joi.optional()
    })
    .messages({
      "string.max": "Beneficiary name cannot exceed 100 characters",
      "string.empty": "Beneficiary is required for life insurance",
    }),
  propertyAddress: Joi.string()
    .allow('')
    .max(200)
    .when('type', {
      is: 'home_insurance',
      then: Joi.required(),
      otherwise: Joi.optional()
    })
    .messages({
      "string.max": "Property address cannot exceed 200 characters",
      "string.empty": "Property address is required for home insurance",
    }),
  notes: Joi.string()
    .allow('')
    .max(500)
    .messages({
      "string.max": "Notes cannot exceed 500 characters",
    }),
});

module.exports = {
    validate,
    authValidators,
    profileValidators,
    dashboardValidators,
    adminValidators,
    subscriptionValidators,
    authsignup,
    login,
    forgotPassword,
    resetPassword,
    addAsset,
    addDebt,
    insuranceSchema,
};
