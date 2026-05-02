const Company = require("../models/company-model");   // ✅ you need to import Company
const sendEmail = require("./emailHelper");

async function checkLowStockAlert(material) {
  try {
    // Find the company and its owner (createdBy user)
    const company = await Company.findById(material.company).populate("createdBy");
    const ownerEmail = company?.createdBy?.email;

    if (!ownerEmail) {
      console.log("⚠️ No company owner email found for", material.name);
      return;
    }

    console.log("Company owner found:", ownerEmail);

    // ✅ Only send email if stock <= minStock
    if (material.quantity <= material.minStock) {
      const subject = `⚠️ Low Stock Alert: ${material.name}`;
      const message = `
Material: ${material.name}
Current Stock: ${material.quantity}
Minimum Stock Needed: ${material.minStock}

Please arrange restock for this site.
`;

    await sendEmail(ownerEmail, subject, message);
    console.log(`📧 Email sent to COMPANY OWNER: ${ownerEmail}`);
    }
  } catch (err) {
    console.error("❌ Low Stock Alert Error:", err);
  }
}

module.exports = checkLowStockAlert;
