const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
    required: true
  },
  plan: {
    type: String,
    enum: ["basic", "professional", "enterprise"],
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: "INR"
  },
  razorpayOrderId: {
    type: String,
    unique: true,
    sparse: true
  },
  razorpayPaymentId: {
    type: String,
    unique: true,
    sparse: true
  },
  razorpaySignature: String,
  status: {
    type: String,
    enum: ["pending", "success", "failed"],
    default: "pending"
  },
  paymentMethod: {
    type: String,
    default: "razorpay"
  },
  startDate: Date,
  endDate: Date,
  isActive: {
    type: Boolean,
    default: false
  },
  sitesLimit: {
    type: Number,
    default: 1
  }
}, { timestamps: true });

// Index for finding active subscriptions
subscriptionSchema.index({ company: 1, status: 1, endDate: 1 });
// Index for finding pending orders
subscriptionSchema.index({ company: 1, status: 1, createdAt: 1 });

const Subscription = mongoose.model("Subscription", subscriptionSchema);
module.exports = Subscription;
