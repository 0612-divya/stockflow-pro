const Joi = require("joi");

const companyValidation = Joi.object({
  companyName: Joi.string().min(3).max(50).required().trim(),
  description:Joi.string().required().trim(),
  registrationNumber:Joi.string().required().trim(),
  address: Joi.string().required().trim(),
  contactNumber: Joi.string().min(10).max(15).required().trim()
});

module.exports = companyValidation;
