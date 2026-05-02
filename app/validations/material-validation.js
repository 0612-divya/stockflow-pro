const Joi=require("joi");

const materialValidation=Joi.object({
    name:Joi.string().trim().min(2).max(88).required(),
    materialCode:Joi.string().trim().required(),
    unit:Joi.string().trim().required(),
    quantity:Joi.number().required(),
    minStock:Joi.number().min(1).required(),
});

module.exports=materialValidation;