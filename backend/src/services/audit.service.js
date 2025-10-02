const AuditLog = require("../models/AuditLog");

exports.getAuditLogs = async (limit = 50) => {
  try {
    const logs = await AuditLog.find({})
      .sort({ timestamp: -1 })
      .limit(limit)
      .populate("actorId", "name email role")
      .lean(); // Use lean() for better performance

    return logs;
  } catch (error) {
    console.error("Error in audit service:", error);
    throw new Error("Failed to fetch audit logs");
  }
};
