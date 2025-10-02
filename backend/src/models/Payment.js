const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  userPolicyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "UserPolicy",
    required: true,
  },
  amount: { type: Number, required: true },
  method: {
    type: String,
    enum: ["CARD", "NETBANKING", "OFFLINE", "SIMULATED"],
    required: true,
  },
  reference: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Payment", PaymentSchema);
