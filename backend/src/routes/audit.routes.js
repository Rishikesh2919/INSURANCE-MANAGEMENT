const express = require("express");
const router = express.Router();
const auditController = require("../controllers/audit.controller");
const { protect, authorize } = require("../middlewares/auth.middleware");

router.get("/", protect, authorize("admin"), auditController.getAuditLogs);

module.exports = router;
