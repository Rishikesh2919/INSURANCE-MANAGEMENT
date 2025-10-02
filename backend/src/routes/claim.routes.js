const express = require("express");
const router = express.Router();
const claimController = require("../controllers/claim.controller");
const { protect, authorize } = require("../middlewares/auth.middleware");
const { validateClaimSubmit } = require("../middlewares/validation.middleware");

router.post(
  "/",
  protect,
  authorize("customer"),
  validateClaimSubmit,
  claimController.submitClaim
);
router.get("/", protect, claimController.getClaims);
router.get("/:id", protect, claimController.getClaimDetails);
router.put(
  "/:id/status",
  protect,
  authorize("admin", "agent"),
  claimController.updateClaimStatus
);

module.exports = router;
