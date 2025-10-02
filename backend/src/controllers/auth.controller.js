const authService = require("../services/auth.service");
const User = require("../models/User");
const { logAction } = require("../utils/audit.util");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await authService.register({ name, email, password, role });

    // Log the registration action
    await logAction(
      "USER_REGISTER",
      user._id,
      {
        email: user.email,
        role: user.role,
        name: user.name,
      },
      req
    );

    return res
      .status(201)
      .json({
        message: "User registered successfully",
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide email and password" });
    }

    const { user, token } = await authService.loginUser(email, password);

    // Log the login action
    await logAction(
      "USER_LOGIN",
      user._id,
      {
        email: user.email,
        role: user.role,
      },
      req
    );

    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    return res
      .status(401)
      .json({ message: error.message || "Invalid email or password" });
  }
};

exports.getProfile = async (req, res) => {
  res.json({ user: req.user });
};
