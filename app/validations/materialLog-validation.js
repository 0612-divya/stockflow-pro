const Joi=require("joi");

const materialLogValidation=Joi.object({
    quantity:Joi.number().required().min(1),
    previousStock:Joi.number().required(),
    newStock:Joi.number().required(),
    date:Joi.date().default(()=>new Date(), "current date")
});

module.exports=materialLogValidation;