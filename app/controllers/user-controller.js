const User=require("../models/user-model.js");
const Company = require("../models/company-model")
const jwt=require('jsonwebtoken')
const bcryptjs=require("bcryptjs")
const {userRegisterValidationSchema,userLoginValidationSchema}=require("../validations/user-validation.js")
const userCtrl={}

userCtrl.register = async (req, res) => {
    const body = req.body;
    const { error, value } = userRegisterValidationSchema.validate(body, {abortEarly: false});
    if(error){
        return res.status(400).json({error: error.details});
    }
    try{
        const emailExists = await User.findOne({email: value.email});
        if(emailExists){
            return res.status(400).json({error: 'Email already taken'})
        }
        if(value.role === 'admin'){
            const adminExists = await User.findOne({role: 'admin'});
            if(adminExists){
                return res.status(403).json({error: 'Admin account already exists'})
            }
        }
        const user = new User(value);
        const salt = await bcryptjs.genSalt();
        const hash = await bcryptjs.hash(user.password, salt);
        user.password = hash;
        await user.save();
        res.status(201).json(user);
    }catch(err){
        console.log(err);
        res.status(500).json({error: 'Something went wrong!!'})
    }
}
userCtrl.login = async (req, res) => {
    const body = req.body;
    const {error, value } = userLoginValidationSchema.validate(body, {abortEarly: false});
    if(error){
        return res.status(400).json({message: error.details})
    }
    const user = await User.findOne({email: value.email});
    if(!user){
        return res.status(401).json({error: 'Invalid email / password'});
    }
    const passwordMatch = await bcryptjs.compare(value.password, user.password);
    if(!passwordMatch){
        return res.status(401).json({error: 'Invalid email / password'})
    }
    const tokenData = {userId: user._id, role: user.role};
    const token = jwt.sign(tokenData, process.env.JWT_SECRET);
    res.json({token: token});
}
userCtrl.list = async (req, res) => {
  try {

    /* ================= ADMIN ================= */
    if (req.role === "admin") {
      const users = await User.find({ role: "user" })
        .populate("company", "companyName")
        .populate("site", "name")
        .select("-password");

      return res.status(200).json(users);
    }

    /* ================= COMPANY ================= */
    if (req.role === "company") {
      const company = await Company.findOne({ createdBy: req.userId });

      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      const users = await User.find({
        role: "user",
        $or: [
          { company: company._id },
          { company: null }
        ]
      })
        .populate("company", "companyName")
        .populate("site", "name")
        .select("-password");

      return res.status(200).json(users);
    }

    /* ================= OTHER ROLES ================= */
    return res.status(403).json({ error: "Forbidden" });

  } catch (err) {
    console.error("USER LIST ERROR:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
userCtrl.profile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    let company = null;

    if (user.role === "company") {
      company = await Company.findOne({ createdBy: user._id });
    }

    res.json({
      ...user.toObject(),
      company
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
userCtrl.show = async (req, res) => {
    try{
        const id = req.params.id;
        const user = await User.findById(id).select("-password");
        if(!user){
            return res.status(404).json({message: "user not found"})
        }
        res.json(user);
    }catch(err){
        console.log(err);
        res.status(500).json({error: "Something went wrong"})
    }
}
userCtrl.update=async(req,res)=>{
    try{
    const userId=req.userId;
    const updatedUser=await User.findByIdAndUpdate(userId,req.body,{new:true});
    res.json({message:"user details updated ",userCtrl:updatedUser})
  }catch(err){
    console.log(err);
    res.status(500).json({error: "Something went wrong"})    
  }
}
userCtrl.remove = async (req, res) => {
    try{
        const id = req.params.id;
        const user = await User.findByIdAndDelete(id);
        if(!user){
            return res.status(404).json({error: "user not found"})
        }
        res.json(user);
    }catch(err){
        console.log(err);
        res.status(500).json({error: "Something went wrong"})
    }
}

module.exports=userCtrl;