const MaterialLog=require("../models/materialLog-model.js");
const Site=require("../models/site-model.js");
const Material = require("../models/material-model.js");
const Company = require("../models/company-model");
const User = require("../models/user-model.js");
materialLogCtrl={};


materialLogCtrl.getLogsByMaterial = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    let filter = {};

    // USER ROLE
    if (user.role === "user") {
      filter.site = user.site;
    }

    // COMPANY ROLE
    if (user.role === "company") {

      const company = await Company.findOne({ createdBy: user._id });

      if (!company) {
        return res.status(200).json({
          success: true,
          role: user.role,
          count: 0,
          logs: []
        });
      }

      filter.company = company._id;  
    }

    // ADMIN ROLE
    if (user.role === "admin") {
      filter = {};
    }

    const logs = await MaterialLog.find(filter)
      .populate("material", "name")
      .populate("site", "name")
      .populate("user", "name")
      .populate("company", "companyName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      role: user.role,
      count: logs.length,
      logs
    });

  } catch (err) {
    console.error("LOG ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};


module.exports=materialLogCtrl;