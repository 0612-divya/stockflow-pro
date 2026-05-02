const MaterialLog = require("../models/materialLog-model");
const Material = require("../models/material-model");

const createMaterialLog = async ({
  material,
  site,
  user,
  action,
  quantity,
  previousStock,
  newStock,
  reason
}) => {
  try {
    // Get full material document
    const materialDoc = await Material.findById(
      material?._id || material
    );

    if (!materialDoc) {
      console.log("❌ Material not found for logging");
      return;
    }

    // Safety check
    if (!materialDoc.company) {
      console.log("❌ Material has no company assigned");
      return;
    }

    await MaterialLog.create({
      material: materialDoc._id,
      materialName: materialDoc.name,
      materialCode: materialDoc.materialCode,
      site,
      user,
      company: materialDoc.company, 
      action,
      quantity,
      previousStock,
      newStock,
      reason
    });

    console.log("✅ Material log created:", action);

  } catch (err) {
    console.error("❌ MATERIAL LOG ERROR:", err.message);
  }
};

module.exports = { createMaterialLog };


