const auditService = require("../services/audit.service");
const AuditLog = require("../models/AuditLog");

exports.getAuditLogs = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;

    // Validate limit parameter
    if (limit < 1 || limit > 1000) {
      return res.status(400).json({
        message: "Limit must be between 1 and 1000",
      });
    }

    const logs = await auditService.getAuditLogs(limit);
    console.log("Found audit logs:", logs.length);
    res.json(logs);
  } catch (error) {
    console.error("Error fetching audit logs:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching audit logs",
      error: error.message,
    });
  }
};

// Test endpoint to check if audit logs are working
exports.testAuditLogs = async (req, res) => {
  try {
    // Check if AuditLog model is working
    const totalCount = await AuditLog.countDocuments();
    const sampleLogs = await AuditLog.find({}).limit(5).lean();

    res.json({
      success: true,
      message: "Audit logs test successful",
      totalCount,
      sampleLogs,
    });
  } catch (error) {
    console.error("Error in audit logs test:", error);
    res.status(500).json({
      success: false,
      message: "Audit logs test failed",
      error: error.message,
    });
  }
};
