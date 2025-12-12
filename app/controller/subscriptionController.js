const Subscription = require("../models/Subscription")
const User = require("../models/User")
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)

exports.subscriptionPage = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({ status: "active" })
    res.render("subscription/plans", { subscriptions, user: req.session.userId })
  } catch (error) {
    res.status(500).render("error", { message: error.message })
  }
}

exports.checkout = async (req, res) => {
  try {
    const { planId } = req.body
    const plan = await Subscription.findById(planId)
    const user = await User.findById(req.user._id)

    if (!plan) {
      return res.status(404).json({ error: "Plan not found" })
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "gbp",
            product_data: {
              name: plan.name,
              description: plan.description,
            },
            unit_amount: Math.round(plan.price * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.APP_URL || "http://localhost:3000"}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.APP_URL || "http://localhost:3000"}/subscription`,
      customer_email: user.email,
      metadata: {
        userId: req.user._id.toString(),
        planId: planId.toString(),
      },
    })

    res.json({ success: true, sessionId: session.id })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

exports.paymentSuccess = async (req, res) => {
  try {
    const { session_id } = req.query
    const session = await stripe.checkout.sessions.retrieve(session_id)

    if (session.payment_status === "paid") {
      const { userId, planId } = session.metadata
      const plan = await Subscription.findById(planId)

      await User.updateOne(
        { _id: userId },
        {
          "subscription.plan": planId,
          "subscription.status": "active",
          "subscription.stripeId": session.customer,
          "subscription.expiryDate": new Date(Date.now() + plan.duration * 24 * 60 * 60 * 1000),
        },
      )

      return res.render("payment/success", { message: "Payment successful! Your subscription is now active." })
    }

    res.status(400).render("error", { message: "Payment could not be verified" })
  } catch (error) {
    res.status(500).render("error", { message: error.message })
  }
}
