const Site = require("../models/site-model");
const siteValidation=require("../validations/site-validation.js")
const User = require("../models/user-model");
const Company = require("../models/company-model");
const Subscription = require("../models/subscription-model.js");
const siteCtrl={};

siteCtrl.create = async (req, res) => {
  try {
    const { error, value } = siteValidation.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    console.log("USER ID:", req.userId);

    // Get company
    const company = await Company.findOne({ createdBy: req.userId });
    console.log("COMPANY:", company);
    console.log("COMPANY ID:", company?._id);
    const errors = [];

    if (!company || !company.approved) {
      errors.push("Company not approved by admin");
    }

    let subscription = null;

    if (company) {
      subscription = await Subscription.findOne({
        company: company._id,
        status: "success",
        isActive: true,
        endDate: { $gt: new Date() }
      });
      console.log("SUBSCRIPTION FOUND:", subscription);
      if (!subscription) {
        errors.push("Active subscription required to create sites");
      }
    }

    if (errors.length) {
      const resp = { error: errors.join("; ") };

      if (errors.includes("Active subscription required to create sites")) {
        resp.message = "Please subscribe to a plan first";
      }

      return res.status(403).json(resp);
    }

    // ✅ Correct site count
   const siteCount = await Site.countDocuments({ company: company._id });

    if (siteCount >= subscription.sitesLimit) {
      return res.status(403).json({
        error: `Site limit reached for ${subscription.plan} plan`,
        currentSites: siteCount,
        limit: subscription.sitesLimit,
        message: `You have reached your ${subscription.sitesLimit} site limit. Upgrade your subscription to create more sites.`,
        planName: subscription.plan.toUpperCase()
      });
    }

    // ✅ Correct duplicate check
    const existingSite = await Site.findOne({
  siteCode: value.siteCode,
  company: company._id
    });

    if (existingSite) {
      return res.status(400).json({ error: "Site code already exists" });
    }

    // Create site
    const site = await Site.create({
      name: value.name,
      siteCode: value.siteCode,
      address: value.address,
      contactPerson: value.contactPerson,
      company: company._id,
      user: null
    });

    res.status(201).json({
      message: "Site created successfully",
      site
    });

  } catch (err) {
    console.error("SITE CREATE ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
siteCtrl.list=async(req,res)=>{
   try {
    if (req.role === "company") {
      const company = await Company.findOne({ createdBy: req.userId });
      if (!company) return res.status(404).json({ error: "Company not found" });

      const sites = await Site.find({ company: company._id });
      return res.json(sites);
    }

    // Admin can see all sites
    const sites = await Site.find();
    res.json(sites);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
}
siteCtrl.profile=async(req,res)=>{
    try {
    const company = await Company.findOne({ createdBy: req.userId });

    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }

    const sites = await Site.find({ company: company._id });

    res.json(sites);

  } catch (err) {
    console.log(err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
}
siteCtrl.show=async(req,res)=>{
   try{
      const id = req.params.id;
      const site = await Site.findById(id).select("-password");
      if(!site){
        return res.status(404).json({message: "site not found"})
      }
        res.json(site);
    }catch(err){
        console.log(err);
        res.status(500).json({error: "Something went wrong"})
    }
}
siteCtrl.update=async(req,res)=>{
    
    try{
    const siteId=req.params.id;
    const updatedSite=await Site.findByIdAndUpdate(siteId,req.body,{new:true});
    
    res.json({message:"site details updated ",updatedSite})
  }catch(err){
    console.log(err);
    res.status(500).json({error: "Something went wrong"})    
  }
}
siteCtrl.remove = async (req, res) => {
  try {
    const id = req.params.id;

    // Find site
    const site = await Site.findById(id);
    if (!site) {
      return res.status(404).json({ error: "site not found" });
    }

    // Update users 
    const result = await User.updateMany(
      { site: site._id },
      {
        $set: {
          site: null,
          company: null,
        },
      }
    );

    console.log("Users updated:", result);

    // Delete site
    await Site.findByIdAndDelete(id);

    res.json({
      message: "Site deleted",
      updatedUsers: result.modifiedCount,
    });

  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};
siteCtrl.assignUser = async (req, res) => {
  try {
    const { siteId, userId } = req.body;

    if (!siteId || !userId) {
      return res.status(400).json({ error: "Site ID and User ID are required" });
    }

    const site = await Site.findById(siteId);
    if (!site) return res.status(404).json({ error: "Site not found" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Site already has user
    if (site.user) {
      return res.status(400).json({ error: "This site already has a user assigned" });
    }

    // User already assigned somewhere
    if (user.site) {
      return res.status(400).json({ error: "User already assigned to another site" });
    }

    // ALWAYS assign company (overwrite allowed)
    user.company = site.company;

    // Assign user to site
    site.user = user._id;
    user.site = site._id;

    await site.save();
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User assigned successfully",
      site,
      user
    });

  } catch (err) {
    console.error("ASSIGN USER ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};

module.exports=siteCtrl;