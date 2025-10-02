const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { protect } = require("../middlewares/auth.middleware");
const {
  validateAuthRegister,
  validateAuthLogin,
} = require("../middlewares/validation.middleware");

router.post("/register", validateAuthRegister, authController.register);
router.post("/login", validateAuthLogin, authController.login);
router.get("/me", protect, authController.getProfile);

module.exports = router;
