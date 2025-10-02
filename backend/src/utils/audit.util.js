const AuditLog = require("../models/AuditLog");

exports.logAction = async (action, actorId, details, req) => {
  const clientIp = req && req.ip ? req.ip : "unknown";

  try {
    console.log("Logging action:", action, "for actor:", actorId);
    const newLog = new AuditLog({
      action,
      actorId,
      details: details || {},
      ip: clientIp,
      timestamp: new Date(),
    });
    await newLog.save();
    console.log("Audit log saved successfully:", newLog._id);
  } catch (error) {
    console.error("Failed to log action:", error);
  }
};
