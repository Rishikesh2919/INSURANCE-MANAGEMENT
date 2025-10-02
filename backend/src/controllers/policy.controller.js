const policyService = require("../services/policy.service");
const UserPolicy = require("../models/UserPolicy");
const { logAction } = require("../utils/audit.util");

exports.getPolicies = async (req, res) => {
  try {
    const policies = await policyService.getPolicyProducts();
    res.json(policies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getPolicyDetails = async (req, res) => {
  try {
    const policy = await policyService.getPolicyProductDetails(req.params.id);
    if (!policy) {
      return res.status(404).json({ message: "Policy not found" });
    }
    res.json(policy);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.purchasePolicy = async (req, res) => {
  try {
    const userId = req.user.id;
    const policyProductId = req.params.id;
    const purchaseData = req.body;

    const userPolicy = await policyService.purchasePolicy(
      userId,
      policyProductId,
      purchaseData
    );

    // Log the policy purchase action
    await logAction(
      "POLICY_PURCHASED",
      userId,
      {
        policyId: policyProductId,
        userPolicyId: userPolicy._id,
        premiumPaid: userPolicy.premiumPaid,
        nominee: userPolicy.nominee,
      },
      req
    );

    res.status(201).json(userPolicy);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.getUserPolicies = async (req, res) => {
  try {
    const userId = req.user.id;
    const policies = await policyService.getUserPolicies(userId);
    res.json(policies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.cancelPolicy = async (req, res) => {
  try {
    const userId = req.user.id;
    const userPolicyId = req.params.id;

    const cancelledPolicy = await policyService.cancelPolicy(
      userId,
      userPolicyId
    );
    res.json(cancelledPolicy);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.createPolicyProduct = async (req, res) => {
  try {
    const policyData = req.body;
    if (!policyData.code || !policyData.description || !policyData.premium) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const newPolicyProduct =
      await policyService.createPolicyProduct(policyData);

    // Log the policy creation action
    await logAction(
      "POLICY_CREATED",
      req.user.id,
      {
        policyId: newPolicyProduct._id,
        code: newPolicyProduct.code,
        title: newPolicyProduct.title,
        premium: newPolicyProduct.premium,
      },
      req
    );

    res.status(201).json(newPolicyProduct);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.deletePolicyProduct = async (req, res) => {
  try {
    const policyProductId = req.params.id;
    await policyService.deletePolicyProduct(policyProductId);
    res.json({ message: "Policy product deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};
