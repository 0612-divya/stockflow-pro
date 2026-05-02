const Material=require("../models/material-model.js");
const Site=require("../models/site-model.js")
const User=require("../models/user-model.js")
const Company=require("../models/company-model.js")
const Subscription=require("../models/subscription-model.js")
const materialValidation=require("../validations/material-validation.js");
const {createMaterialLog}  = require("../helpers/materialLogHelper");
const checkLowStockAlert=require("../helpers/checkLowStockAlert.js")
const cloudinary = require("../../config/cloudinary");

const materialCtrl={};

materialCtrl.create = async (req, res) => {
  try {
    const { name, materialCode, unit, quantity, minStock } = req.body;

    // Validation
    const { error } = materialValidation.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // Logged-in user
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Ensure user has site
    if (!user.site) {
      return res.status(403).json({
        error: "User is not assigned to any site"
      });
    }

    // Get site
    const site = await Site.findById(user.site);
    if (!site) {
      return res.status(404).json({ error: "Site not found" });
    }

    // Ensure user has company
    if (!user.company) {
      return res.status(403).json({
        error: "User does not belong to a company"
      });
    }

    // Check company approval
    const company = await Company.findById(user.company);
    if (!company || !company.approved) {
      return res.status(403).json({
        error: "Company not approved by admin"
      });
    }

    // Check subscription
    const subscription = await Subscription.findOne({
      company: user.company,
      status: "success",
      endDate: { $gt: new Date() }
    });

    if (!subscription) {
      return res.status(403).json({
        error: "Active subscription required to create materials"
      });
    }

    // Ensure image file is uploaded
    if (!req.file) {
      return res.status(400).json({ error: "Image file is required (field name: image)" });
    }

    // Material data
    const materialData = {
      name,
      materialCode,
      unit,
      quantity: Number(quantity),
      minStock: Number(minStock),
      site: site._id,
      company: user.company
    };

    // Image Upload (Cloudinary)
    const url = req.file.path || req.file.secure_url || req.file.url;
    const public_id = req.file.filename || req.file.public_id || req.file.publicId || "";
    if (!url) {
      return res.status(500).json({ error: "Image upload succeeded but URL not returned" });
    }
    materialData.image = { url, public_id };

    // Create material
    const material = await Material.create(materialData);

    // Create Material Log
    await createMaterialLog({
      material: material._id,
      site: site._id,
      user: user._id,
      action: "add",
      quantity: material.quantity,
      previousStock: 0,
      newStock: material.quantity,
      reason: `Material added by ${user.name}`
    });

    return res.status(201).json({
      message: "Material created successfully",
      material
    });

  } catch (err) {

    console.error("❌ MATERIAL CREATE ERROR:", err);

    return res.status(500).json({
      error: err.message || "Something went wrong"
    });

  }
};
materialCtrl.list = async (req, res) => {
  try {

    // ================= USER =================
    if (req.role === "user") {

      const user = await User.findById(req.userId);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.site) {
        return res.status(400).json({ error: "User not assigned to site" });
      }

      const materials = await Material.find({
        site: user.site,
        company: user.company
      });

      return res.status(200).json({
        count: materials.length,
        materials
      });
    }
    // ================= COMPANY =================
  if (req.role === "company") {

  const company = await Company.findOne({ createdBy: req.userId });

  if (!company) {
    return res.status(404).json({ error: "Company not found" });
  }

  const materials = await Material.find({
    company: company._id
  });

  return res.status(200).json({
    count: materials.length,
    materials
  });
  }

    // ================= ADMIN =================
    if (req.role === "admin") {

      const materials = await Material.find();

      return res.status(200).json({
        count: materials.length,
        materials
      });
    }

    // ================= INVALID ROLE =================
    return res.status(403).json({ error: "Unauthorized access" });

  } catch (err) {
    console.error("MATERIAL LIST ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
materialCtrl.show = async (req, res) => {
  try {
    //  Only user can view material
    if (req.role !== "user") {
      return res.status(403).json({ error: "Only users can view materials" });
    }

    const materialId = req.params.materialId;
    if (!materialId) {
      return res.status(400).json({ error: "Material id is required" });
    }

    //  Find logged-in user
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    //  Find material
    const material = await Material.findById(materialId)
      .populate("site", "name siteCode")
      .populate("company", "name");

    if (!material) {
      return res.status(404).json({ error: "Material not found" });
    }

    //  Check site assignment
    if (!user.site || !user.site.equals(material.site._id)) {
      return res.status(403).json({ error: "You are not assigned to this site" });
    }

    // Check company match
    if (!user.company.equals(material.company._id)) {
      return res.status(403).json({ error: "This material does not belong to your company" });
    }

    //  Success
    res.status(200).json({
      message: "Material details fetched successfully",
      material
    });

  } catch (err) {
    console.error("MATERIAL SHOW ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
materialCtrl.update = async (req, res) => {
  try {
    const { materialId } = req.params;

    // Find logged-in user
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Find the material
    const material = await Material.findById(materialId);
    if (!material) return res.status(404).json({ error: "Material not found" });

    // Ensure user belongs to the same company
    if (!material.company.equals(user.company)) {
      return res.status(403).json({ error: "Material does not belong to your company" });
    }
    // If you want users to only update their assigned site:
    if (user.role === "user") {
      if (!user.site || !material.site.equals(user.site)) {
        return res.status(403).json({ error: "Not assigned to this site" });
      }
    }

    const previousStock = material.quantity;

    // Delete old image if new one uploaded
    if (req.file && material.image?.public_id) {
      try {
        await cloudinary.uploader.destroy(material.image.public_id);
      } catch (err) {
        console.error("Cloudinary delete error:", err);
      }
    }

    // 6️⃣ Update fields safely
    if (req.body.name) material.name = req.body.name;
    if (req.body.materialCode) material.materialCode = req.body.materialCode;
    if (req.body.unit) material.unit = req.body.unit;
    if (req.body.minStock) material.minStock = req.body.minStock;
    if (req.body.quantity !== undefined) material.quantity = req.body.quantity;

    if (req.file) {
      material.image = {
        url: req.file.path,
        public_id: req.file.filename
      };
    }

    await material.save();

    const newStock = material.quantity;
    const stockDifference = newStock - previousStock;

    // Log the update
    await createMaterialLog({
      material,
      site: material.site,
      user: user._id,
      company: user.company, 
      action: "update",
      quantity: stockDifference,
      previousStock,
      newStock,
      reason: `Material updated by ${user.name}`
    });

    res.status(200).json({
      message: "Material updated successfully",
      material
    });

  } catch (err) {
    console.error("MATERIAL UPDATE ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
materialCtrl.restock = async (req, res) => {
  try {
    const { materialId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity <= 0)
      return res.status(400).json({ error: "Quantity must be > 0" });

    const user = await User.findById(req.userId);
    // ✅ populate company and site to make email alert work
    const material = await Material.findById(materialId)//.populate("company")
      .populate("company") // must populate company
      .populate("site");   // must populate site

    if (!user || !material)
      return res.status(404).json({ error: "User or Material not found" });

    const previousStock = material.quantity;
    material.quantity += quantity;
    await material.save();

    // Log restock
    await createMaterialLog({
      material,
      site: material.site._id,
      user: user._id,
      company: user.company, 
      action: "restock",
      quantity,
      previousStock,
      newStock: material.quantity,
      reason: `Restocked by ${user.name}`
    });

    // ✅ trigger low stock check
    await checkLowStockAlert(material);

    res.status(200).json({ message: "Material restocked successfully", material });
  } catch (err) {
    console.error("MATERIAL RESTOCK ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};  
materialCtrl.usestock = async (req, res) => {
  try {
    const { materialId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity <= 0)
      return res.status(400).json({ error: "Quantity must be > 0" });

    const user = await User.findById(req.userId);
    const material = await Material.findById(materialId)
      .populate("company") 
      .populate("site");   

    if (!user || !material)
      return res.status(404).json({ error: "User or Material not found" });

    if (material.quantity < quantity)
      return res.status(400).json({ error: "Not enough stock" });

    const previousStock = material.quantity;
    material.quantity -= quantity;
    await material.save();

    // MaterialLog creation
    await createMaterialLog({
      material,
      site: material.site._id,
      user: user._id,
      company: user.company, 
      action: "use",
      quantity,
      previousStock,
      newStock: material.quantity,
      reason: `Used by ${user.name}`
    });

    // ✅ trigger low stock check
    await checkLowStockAlert(material);

    res.status(200).json({
      success: true,
      message: "Material used successfully",
      materialId: material._id,
      remainingStock: material.quantity
    });

  } catch (err) {
    console.error("USE STOCK ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
};
materialCtrl.remove = async (req, res) => {
  try {
    const { materialId } = req.params;
    const user = await User.findById(req.userId);
    const material = await Material.findById(materialId);
    if (!user || !material) return res.status(404).json({ error: "User or Material not found" });

    // Authorization
    if (!material.site.equals(user.site))
      return res.status(403).json({ error: "Not assigned to this site" });
    if (!material.company.equals(user.company))
      return res.status(403).json({ error: "Material does not belong to your company" });

    // Log deletion
    await createMaterialLog({
      material,
      site: material.site,
      user: user._id,
      company: user.company, 
      action: "delete",
      quantity: material.quantity,
      previousStock: material.quantity,
      newStock: 0,
      reason: `Deleted by ${user.name}`
    });

    // Delete image from Cloudinary if it exists
    if (material.image && material.image.public_id) {
      try {
        await cloudinary.uploader.destroy(material.image.public_id);
      } catch (err) {
        console.error("Cloudinary delete error:", err);
      }
    }

    // Delete the material
    await material.deleteOne(); 

    res.status(200).json({ message: "Material deleted successfully", material });
  } catch (err) {
    console.error("MATERIAL DELETE ERROR:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
}

module.exports=materialCtrl;