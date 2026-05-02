const Joi = require("joi");

const createOrderSchema = Joi.object({
  planType: Joi.string()
    .trim()
    .valid("basic", "professional", "enterprise")
    .required()
});

const verifyPaymentSchema = Joi.object({
  razorpayOrderId: Joi.string()
    .trim()
    .required(),
  razorpayPaymentId: Joi.string()
    .trim()
    .required(),
  razorpaySignature: Joi.string()
    .trim()
    .required()
});

const renewSubscriptionSchema = Joi.object({
  planType: Joi.string()
    .trim()
    .valid("basic", "professional", "enterprise")
    .required()
});

module.exports = {
  createOrderSchema,
  verifyPaymentSchema,
  renewSubscriptionSchema
};