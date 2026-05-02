const Company = require('../models/company-model');
const companyValidation=require("../validations/company-validation.js");
const companyCtrl = {};

companyCtrl.create = async (req, res) => {
  try {
    // validate
    const { error, value } = companyValidation.validate(req.body, {
      abortEarly: false
    });

    if (error) {
      return res.status(400).json({errors: error.details.map(e => e.message)});
    }

    // allow only ONE company per user
    const existingCompany = await Company.findOne({ createdBy: req.userId  });

    if (existingCompany) {
      return res.status(400).json({ error: "Company already created" });
     }

    // create company
    const company = new Company({  ...value,createdBy: req.userId });

    await company.save();
    res.status(201).json(company);

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
companyCtrl.companyList=async(req,res)=>{
  try{
    const companies=await Company.find();
    res.json(companies);
   }catch(err){
    console.log(err.message);
    res.status(500).json({ error: "something went wrong" });
  }   
}
companyCtrl.profile = async (req, res) => {
  try {
    if (req.role !== "company") {
      return res.status(403).json({ error: "Access denied" });
    }

    const company = await Company.findOne({
      createdBy: req.userId
    });

    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }

    res.json(company);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
companyCtrl.show=async(req,res)=>{
  
  try{
      const id = req.params.id;
      const company = await Company.findById(id).select("-password");
      if(!company){
        return res.status(404).json({message: "company not found"})
      }
        res.json(company);
    }catch(err){
        console.log(err);
        res.status(500).json({error: "Something went wrong"})
    }
}
companyCtrl.update = async (req, res) => {
  try {
    const company = await Company.findOneAndUpdate(
      { createdBy: req.userId },   
      req.body,                   
      { new: true }
    );

    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }

    res.status(200).json({
      message: "Company updated successfully",
      company
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
companyCtrl.remove=async(req,res)=>{
  
   try{
        const id = req.params.id;
        const company = await Company.findByIdAndDelete(id);
        if(!company){
            return res.status(404).json({error: "company not found"})
        }
        res.json({message:"company deleted succefully",company});
    }catch(err){
        
        res.status(500).json({error: "Something went wrong"})
    }
}
  
module.exports = companyCtrl;
