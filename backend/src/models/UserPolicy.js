const mongoose = require("mongoose");
const UserPolicySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  policyProductId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PolicyProduct",
    required: true,
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  premiumPaid: { type: Number, required: true },
  status: {
    type: String,
    enum: ["ACTIVE", "EXPIRED", "CANCELLED"],
    default: "ACTIVE",
  },
  assignedAgentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  nominee: { type: Object, default: { name: "", relation: "" } },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("UserPolicy", UserPolicySchema);
