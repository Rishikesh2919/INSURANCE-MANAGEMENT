// Lightweight field validators per route without external deps

function requireFields(required) {
  return (req, res, next) => {
    const missing = [];
    for (const field of required) {
      const value = field.includes(".")
        ? field.split(".").reduce((o, k) => (o ? o[k] : undefined), req)
        : req.body[field];
      if (value === undefined || value === null || value === "")
        missing.push(field);
    }
    if (missing.length) {
      return res
        .status(400)
        .json({ message: `Missing required fields: ${missing.join(", ")}` });
    }
    next();
  };
}

exports.validateAuthRegister = requireFields(["name", "email", "password"]);
exports.validateAuthLogin = requireFields(["email", "password"]);

exports.validatePolicyCreate = requireFields([
  "code",
  "title",
  "description",
  "premium",
  "termMonths",
  "minSumInsured",
]);
exports.validatePolicyPurchase = (req, res, next) => {
  const { termMonths, nominee } = req.body || {};
  if (!termMonths)
    return res.status(400).json({ message: "termMonths is required" });
  if (!nominee || !nominee.name || !nominee.relation) {
    return res
      .status(400)
      .json({ message: "nominee.name and nominee.relation are required" });
  }
  next();
};

exports.validatePolicyCancel = (req, res, next) => next();

exports.validateClaimSubmit = requireFields([
  "policyId",
  "incidentDate",
  "description",
  "amount",
]);
exports.validateClaimUpdateStatus = requireFields([]);

exports.validatePaymentRecord = requireFields([
  "policyId",
  "amount",
  "method",
  "reference",
]);

exports.validateAgentCreate = requireFields(["name", "email", "password"]);
exports.validateAgentAssign = requireFields(["resourceType", "resourceId"]);
exports.validateAgentUpdate = requireFields([]); // Optional fields for update
exports.validateAgentStatus = requireFields(["status"]);
