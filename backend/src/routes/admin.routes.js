const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const auditController = require("../controllers/audit.controller");
const { protect, authorize } = require("../middlewares/auth.middleware");

router.use(protect, authorize("admin"));

router.get("/summary", adminController.getSummary);
router.get("/audit", auditController.getAuditLogs);
router.get("/audit/test", auditController.testAuditLogs);

module.exports = router;
