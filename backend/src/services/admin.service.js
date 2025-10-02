const User = require("../models/User");
const UserPolicy = require("../models/UserPolicy");
const Claim = require("../models/Claim");
const Payment = require("../models/Payment");

exports.getSummary = async () => {
  const userCount = await User.countDocuments({});
  const policiesSold = await UserPolicy.countDocuments({});
  const claimsPending = await Claim.countDocuments({ status: "PENDING" });
  const totalClaims = await Claim.countDocuments({});
  const totalPayments = await Payment.aggregate([
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  const totalRevenue = await Payment.aggregate([
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  return {
    totalUsers: userCount,
    totalPolicies: policiesSold,
    pendingClaims: claimsPending,
    totalClaims: totalClaims,
    totalPayments: totalPayments[0] ? totalPayments[0].total : 0,
    totalRevenue: totalRevenue[0] ? totalRevenue[0].total : 0,
  };
};
