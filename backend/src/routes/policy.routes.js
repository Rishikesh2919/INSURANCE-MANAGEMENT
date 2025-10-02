const express = require("express");
const router = express.Router();
const policyController = require("../controllers/policy.controller");
const { protect, authorize } = require("../middlewares/auth.middleware");
const {
  validatePolicyCreate,
  validatePolicyPurchase,
} = require("../middlewares/validation.middleware");

router.get("/", policyController.getPolicies);
router.get("/:id", policyController.getPolicyDetails);
router.post(
  "/:id/purchase",
  protect,
  authorize("customer"),
  validatePolicyPurchase,
  policyController.purchasePolicy
);

router.post(
  "/create",
  protect,
  authorize("admin"),
  validatePolicyCreate,
  policyController.createPolicyProduct
);
router.delete(
  "/delete/:id",
  protect,
  authorize("admin"),
  policyController.deletePolicyProduct
);

module.exports = router;
