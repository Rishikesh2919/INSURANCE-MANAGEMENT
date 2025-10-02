const Claim = require('../models/Claim');
const UserPolicy = require('../models/UserPolicy');
const User = require('../models/User');

exports.submitClaim = async (userId, claimData) => {
    const { policyId, incidentDate, description, amount } = claimData;

    const userPolicy = await UserPolicy.findOne({_id: policyId, userId });
    if (!userPolicy) {
        throw new Error('Policy not found or does not belong to user');
    }
    if (userPolicy.status !== 'ACTIVE') {
        throw new Error('Claims can only be made on active policies');
    }
    const newClaim = new Claim({
        userId,
        userPolicyId: policyId,
        incidentDate : new Date(incidentDate),
        description,
        amountClaimed: amount,
        status: 'PENDING'
    });

    await newClaim.save();
    return newClaim;
};

exports.getClaims = async (user)=>{
    if(user.role === 'admin' || user.role === 'agent'){
        return Claim.find({}).populate('userId', 'name').populate('userPolicyId','premiumpaid'); 
    }
    else{
        return Claim.find({ userId: user.id }).populate('userPolicyId','premiumpaid');
    }
};  

exports.getClaimDetails = async (user, claimId) => {
    const claim = await Claim.findById(claimId).populate('userId', 'name email').populate('userPolicyId');
    if (!claim) {
        throw new Error('Claim not found');
    }
    if (user.role === 'customer' && claim.userId._id.toString() !== user.id) {
        throw new Error('Access denied');
    }
    return claim;
};

exports.updateClaimStatus = async (claimId, updateData, agentId) => {
    const { status, notes } = updateData

    const claim = await Claim.findById(claimId);
    if (!claim) {
        throw new Error('Claim not found');
    }

    claim.status = status;
    claim.decisionNotes = notes;
    claim.decidedByAgentId = agentId;
    await claim.save();

    return claim;
};