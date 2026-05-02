const Company = require("../models/company-model");
const User = require("../models/user-model");
const adminCtrl = {};

adminCtrl.pendingList = async (req, res) => {
  try {
    const companies = await Company.find({ approved: false });
    res.json(companies);
  } catch (err) {
    res.status(500).json({ error: "something went wrong" });
  }
};
adminCtrl.approveCompany = async (req, res) => {
  try {
    const companyId = req.params.id;

    const company = await Company.findById(companyId);

    if (!company) {
      return res.status(404).json({ error: "Company not found" });
    }

    if (company.approved) {
      return res.status(400).json({ error: "Company already approved" });
    }

    // ✅ 1. Approve company
    company.approved = true;
    await company.save();

    // ✅ 2. Approve the company owner (VERY IMPORTANT)
    await User.findByIdAndUpdate(company.createdBy, {
      approved: true
    });

    res.json({
      message: "Company approved successfully"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Something went wrong" });
  }
};

module.exports = adminCtrl;
