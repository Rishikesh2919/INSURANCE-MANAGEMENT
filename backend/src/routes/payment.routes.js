const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/payment.controller");
const { protect, authorize } = require("../middlewares/auth.middleware");
const {
  validatePaymentRecord,
} = require("../middlewares/validation.middleware");

router.post(
  "/",
  protect,
  validatePaymentRecord,
  paymentController.recordPayment
);
router.get("/user", protect, paymentController.getUserPayments);

module.exports = router;
