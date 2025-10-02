const express = require("express");
const router = express.Router();
const policyController = require("../controllers/policy.controller");
const { protect, authorize } = require("../middlewares/auth.middleware");

// User policy routes - accessible to all authenticated users
router.get("/", protect, policyController.getUserPolicies);
router.put(
  "/:id/cancel",
  protect,
  authorize("customer"),
  policyController.cancelPolicy
);

module.exports = router;
