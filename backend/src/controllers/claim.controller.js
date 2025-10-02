const claimService = require("../services/claim.service");
const { logAction } = require("../utils/audit.util");

exports.submitClaim = async (req, res) => {
  try {
    const userId = req.user.id;
    const claimData = req.body;

    if (
      !claimData.policyId ||
      !claimData.incidentDate ||
      !claimData.description ||
      !claimData.amount
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newClaim = await claimService.submitClaim(userId, claimData);

    // Log the claim submission action
    await logAction(
      "CLAIM_SUBMITTED",
      userId,
      {
        claimId: newClaim._id,
        policyId: claimData.policyId,
        amountClaimed: claimData.amount,
        incidentDate: claimData.incidentDate,
      },
      req
    );

    res.status(201).json(newClaim);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.getClaims = async (req, res) => {
  try {
    const claims = await claimService.getClaims(req.user);
    res.json(claims);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getClaimDetails = async (req, res) => {
  try {
    const claimId = req.params.id;
    const claim = await claimService.getClaimDetails(req.user, claimId);
    res.json(claim);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.updateClaimStatus = async (req, res) => {
  try {
    const claimId = req.params.id;
    const agentId = req.user.id;
    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const updatedClaim = await claimService.updateClaimStatus(
      claimId,
      { status, notes },
      agentId
    );

    // Log the claim status update action
    await logAction(
      "CLAIM_STATUS_UPDATED",
      agentId,
      {
        claimId: claimId,
        newStatus: status,
        notes: notes,
        previousStatus: updatedClaim.previousStatus || "UNKNOWN",
      },
      req
    );

    res.json(updatedClaim);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};
