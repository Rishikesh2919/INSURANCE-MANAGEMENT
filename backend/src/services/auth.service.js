const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const auditUtil = require("../utils/audit.util");

exports.register = async (userData) => {
  const { name, email, password, role = "customer" } = userData;
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    passwordHash: hashedPassword,
    role,
  });
  auditUtil.logAction("USER_REGISTERED", user._id, {
    role: user.role,
    email: user.email,
  });
  return user;
};

exports.loginUser = async (email, password) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "5h" }
  );
  auditUtil.logAction("USER_LOGGED_IN", user._id, { role: user.role });
  return { user, token };
};
