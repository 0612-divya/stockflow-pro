const Joi=require("joi");

const siteValidation=Joi.object({
    name:Joi.string().min(3).max(33).trim().required(),
    siteCode:Joi.string().trim().alphanum().required(),
    address:Joi.string().trim().required(),
    contactPerson:Joi.string()
    .pattern(/^[0-9]+$/)
  .min(10)
  .max(15)
  .required()
  .messages({
    "string.pattern.base": "Contact person must contain only numbers"
  }),
});
module.exports=siteValidation;