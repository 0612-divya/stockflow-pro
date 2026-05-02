const crypto = require("crypto");
const razorpay = require("../../config/razorpay");
const Subscription = require("../models/subscription-model.js");
const Company = require("../models/company-model.js");
const User = require("../models/user-model.js");
const { createOrderSchema, verifyPaymentSchema, renewSubscriptionSchema } = require("../validations/subscription-validation.js");

// Plan configuration
const PLANS = {
  basic: { 
    amount: 5000, 
    duration: 30,
    sitesLimit: 1
  },
  professional: { 
    amount: 15000, 
    duration: 90,
    sitesLimit: 5
  },
  enterprise: { 
    amount: 50000, 
    duration: 365,
    sitesLimit: 999
  }
};

const subscriptionCtrl = {};


subscriptionCtrl.createOrder = async (req, res) => {
  try {

    console.log("BODY:", req.body);
    console.log("USER ID:", req.userId);

    // Validate request
    const { error, value } = createOrderSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { planType } = value;

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const company = await Company.findOne({ createdBy: req.userId });

    if (!company) {
  return res.status(404).json({ error: "Company not found" });
    }

    const companyId = company._id;
    if (!companyId) {
      return res.status(404).json({ error: "Company not found for this user" });
    }

    // Validate company exists
    if (user.role !== "company") {
      const company = await Company.findById(companyId);
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }
    }

    // Check active subscription
    const activeSubscription = await Subscription.findOne({
      company: companyId,
      status: "success",
      endDate: { $gt: new Date() }
    });

    if (activeSubscription) {
      return res.status(400).json({
        error: "Company already has active subscription",
        expiresOn: activeSubscription.endDate
      });
    }

    // Check pending order
    const pendingOrder = await Subscription.findOne({
      company: companyId,
      status: "pending",
      createdAt: { $gt: new Date(Date.now() - 5 * 60 * 1000) }
    });

    if (pendingOrder) {
      // return the existing order info so the frontend can resume checkout
      const paise = pendingOrder.amount * 100;
      return res.status(400).json({ 
        error: "Payment already in progress",
        orderId: pendingOrder.razorpayOrderId,
        amount: paise,
        currency: pendingOrder.currency || "INR"
      });
    }

    const planDetails = PLANS[planType];

    if (!planDetails) {
      return res.status(400).json({ error: "Invalid plan type" });
    }

    const amountInPaise = planDetails.amount * 100;

    // Create Razorpay Order
    
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `sub_${Date.now()}_${Math.floor(Math.random()*100000)}`,
      payment_capture: 1
    });

    // Create subscription
    const subscription = await Subscription.create({
      company: companyId,
      plan: planType,
      amount: planDetails.amount,
      razorpayOrderId: order.id,
      status: "pending",
      sitesLimit: planDetails.sitesLimit
    });

    res.status(201).json({
      message: "Order created successfully",
      orderId: order.id,
      amount: amountInPaise,
      currency: "INR",
      subscriptionId: subscription._id,
      planType
    });

  } catch (err) {

    console.error("CREATE ORDER ERROR:", err);

    // Handle duplicate key error
    if (err.code === 11000) {
      return res.status(400).json({
        error: "Subscription already exists for this company"
      });
    }

    res.status(500).json({
      error: "Server error while creating order"
    });
  }
};
subscriptionCtrl.verifyPayment = async (req, res) => {
  try {
    // Validate request body using Joi
    const { error, value } = verifyPaymentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = value;
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    // For company role users, use their own _id as companyId if companyId not set
    const company = await Company.findOne({ createdBy: req.userId });

    if (!company) {
    return res.status(404).json({ error: "Company not found" });
    }

    const companyId = company._id;
    if (!companyId) {
      return res.status(404).json({ error: "Company not found for this user" });
    }

    // Generate and verify signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    if (generatedSignature !== razorpaySignature) {
      return res.status(400).json({ error: "Invalid signature - Payment verification failed. Unauthorized access attempt." });
    }

    // Find subscription
    const subscription = await Subscription.findOne({
      razorpayOrderId: razorpayOrderId,
      company: companyId
    });

    if (!subscription) {
      return res.status(404).json({ error: "Subscription order not found" });
    }

    // Check if already verified
    if (subscription.status === "success") {
      return res.status(400).json({ error: "This payment has already been verified" });
    }

    if (subscription.status === "failed") {
      return res.status(400).json({ error: "This payment has failed. Create a new order." });
    }

    subscription.razorpayPaymentId = razorpayPaymentId;
    subscription.razorpaySignature = razorpaySignature;
    subscription.status = "success";
    subscription.isActive = true;
    
    subscription.startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + PLANS[subscription.plan].duration);
    subscription.endDate = endDate;
    
    // Set sites limit based on plan
    subscription.sitesLimit = PLANS[subscription.plan].sitesLimit;

    await subscription.save();

    // UPDATE COMPANY SUBSCRIPTION STATUS (VERY IMPORTANT)
const companyToUpdate = await Company.findById(companyId);

if (companyToUpdate) {
  companyToUpdate.subscribed = true;
  await companyToUpdate.save();
}

    // Auto-approve company on successful payment (only if company role user)
    if (user.role !== 'company') {
      const company = await Company.findById(companyId);
      if (company && !company.approved) {
        company.approved = true;
        await company.save();
      }
    }

    res.status(200).json({
      message: "Payment verified successfully",
      subscription: {
        _id: subscription._id,
        plan: subscription.plan,
        status: subscription.status,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
        isActive: subscription.isActive
      }
    });
  } catch (err) {
    console.error("VERIFY PAYMENT ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
subscriptionCtrl.getSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Find company created by this user
    const company = await Company.findOne({ createdBy: req.userId });
 console.log("USER:", req.userId);
    console.log("COMPANY:", company?._id);
    if (!company) {
      return res.status(404).json({ error: "Company not found for this user" });
    }

    const companyId = company._id;

    // Find active subscription
    const subscription = await Subscription.findOne({
      company: companyId,
      status: "success",
      isActive: true,
      endDate: { $gt: new Date() }
    }).sort({ createdAt: -1 });
    console.log("SUBSCRIPTION:", subscription);

    if (!subscription) {
      // check pending payment
      const pending = await Subscription.findOne({
        company: companyId,
        status: "pending"
      }).sort({ createdAt: -1 });

      if (pending) {
        return res.status(200).json({
          message: "Pending payment",
          subscription: null,
          pending: {
            orderId: pending.razorpayOrderId,
            amount: pending.amount * 100,
            currency: pending.currency || "INR",
            plan: pending.plan
          },
          daysRemaining: 0,
          isExpired: true
        });
      }

      return res.status(200).json({
        message: "No active subscription",
        subscription: null,
        daysRemaining: 0,
        isExpired: true
      });
    }

    const daysRemaining = Math.ceil(
      (subscription.endDate - new Date()) / (1000 * 60 * 60 * 24)
    );

    res.status(200).json({
      message: "Subscription details fetched",
      subscription: {
        plan: subscription.plan,
        startDate: subscription.startDate,
        endDate: subscription.endDate,
        sitesLimit: subscription.sitesLimit
      },
      daysRemaining: daysRemaining > 0 ? daysRemaining : 0,
      isExpired: false
    });

  } catch (err) {
    console.error("GET SUBSCRIPTION ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
subscriptionCtrl.renewSubscription = async (req, res) => {
  try {
    // Validate request body using Joi
    const { error, value } = renewSubscriptionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { planType } = value;
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    // For company role users, use their own _id as companyId if companyId not set
    const companyId = user.companyId || (user.role === 'company' ? user._id : null);
    if (!companyId) {
      return res.status(404).json({ error: "Company not found for this user" });
    }

    // Check if subscription exists
    const currentSubscription = await Subscription.findOne({
      company: companyId,
      status: "success"
    }).sort({ createdAt: -1 });

    if (!currentSubscription) {
      return res.status(404).json({ error: "No existing subscription found. Please create a new subscription." });
    }

    // Check if still active (not expired)
    const isExpired = new Date() > currentSubscription.endDate;
    if (!isExpired) {
      const daysRemaining = Math.ceil((currentSubscription.endDate - new Date()) / (1000 * 60 * 60 * 24));
      return res.status(400).json({ 
        error: `Current subscription still active for ${daysRemaining} days. Renew after expiration.`,
        expiresOn: currentSubscription.endDate
      });
    }

    // Check for pending renewal payment
    const pendingRenewal = await Subscription.findOne({
      company: companyId,
      status: "pending",
      createdAt: { $gt: new Date(Date.now() - 5 * 60 * 1000) }
    });

    if (pendingRenewal) {
      const paise = pendingRenewal.amount * 100;
      return res.status(400).json({ 
        error: "Renewal payment already in progress",
        orderId: pendingRenewal.razorpayOrderId,
        amount: paise,
        currency: pendingRenewal.currency || "INR"
      });
    }

    const planDetails = PLANS[planType];
    const amountInPaise = planDetails.amount * 100;

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `renew_${Date.now()}_${Math.floor(Math.random()*100000)}`,
      payment_capture: 1
    });

    const subscription = await Subscription.create({
      company: companyId,
      plan: planType,
      amount: planDetails.amount,
      razorpayOrderId: order.id,
      status: "pending",
      sitesLimit: planDetails.sitesLimit  
    });

    res.status(201).json({
      message: "Renewal order created successfully",
      orderId: order.id,
      amount: amountInPaise,
      currency: "INR",
      subscriptionId: subscription._id,
      planType: planType
    });
  } catch (err) {
    console.error("RENEW SUBSCRIPTION ERROR:", err);
    if (err.code === 11000) {
      try {
        const existing = await Subscription.findOne({
          company: companyId,
          status: "pending"
        }).sort({ createdAt: -1 });
        if (existing) {
          const paise = existing.amount * 100;
          return res.status(400).json({
            error: "Renewal payment already in progress",
            orderId: existing.razorpayOrderId,
            amount: paise,
            currency: existing.currency || "INR"
          });
        }
      } catch (lookupErr) {
        console.error("Lookup error during duplicate renew", lookupErr);
      }
      return res.status(400).json({ error: "Subscription already exists for this company" });
    }
    res.status(500).json({ error: "Something went wrong" });
  }
};

module.exports = subscriptionCtrl;
