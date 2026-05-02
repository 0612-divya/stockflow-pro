const Joi =require("joi")

const userRegisterValidationSchema=Joi.object({
    
  role: Joi.string().valid("admin", "company", "user").trim().required(),
  email: Joi.string().email().lowercase().required().trim(),
  password: Joi.string().min(6).max(77).required().trim(),
  name: Joi.string().min(2).max(121).required().trim(),
 
});

const userLoginValidationSchema=Joi.object({
    email:Joi.string().email().trim().required().lowercase(),
    password:Joi.string().trim().required().min(6).max(111),
})
module.exports={
    userRegisterValidationSchema,
    userLoginValidationSchema
}