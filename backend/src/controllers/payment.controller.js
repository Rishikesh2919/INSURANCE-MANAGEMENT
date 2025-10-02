const paymentService = require("../services/payment.service");
const { logAction } = require("../utils/audit.util");

exports.recordPayment = async (req, res) => {
  try {
    const userId = req.user.id;
    const paymentData = req.body;

    if (
      !paymentData.policyId ||
      !paymentData.amount ||
      !paymentData.method ||
      !paymentData.reference
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newPayment = await paymentService.recordPayment(userId, paymentData);

    // Log the payment recording action
    await logAction(
      "PAYMENT_RECORDED",
      userId,
      {
        paymentId: newPayment._id,
        policyId: paymentData.policyId,
        amount: paymentData.amount,
        method: paymentData.method,
        reference: paymentData.reference,
      },
      req
    );

    res.status(201).json(newPayment);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.getUserPayments = async (req, res) => {
  try {
    const userId = req.user.id;
    const payments = await paymentService.getUserPayments(userId);
    res.json(payments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
