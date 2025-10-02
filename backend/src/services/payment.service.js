const Payment = require("../models/Payment");
const UserPolicy = require("../models/UserPolicy");
const { generatePaymentReference } = require("../utils/database.util");

exports.recordPayment = async (userId, paymentData) => {
  const { policyId, amount, method, reference } = paymentData;
  const userPolicy = await UserPolicy.findOne({ _id: policyId, userId });
  if (!userPolicy) {
    throw new Error("Policy not found or does not belong to user");
  }

  // Use provided reference or generate one
  const paymentReference = reference || generatePaymentReference();

  const newPayment = new Payment({
    userId,
    userPolicyId: policyId,
    amount,
    method,
    reference: paymentReference,
  });
  await newPayment.save();
  return newPayment;
};
exports.getUserPayments = async (userId) => {
  return Payment.find({ userId }).populate("userPolicyId");
};
