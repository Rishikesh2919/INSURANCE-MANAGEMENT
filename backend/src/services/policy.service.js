const PolicyProduct = require('../models/PolicyProduct')
const UserPolicy = require('../models/UserPolicy');
const User = require('../models/User');

exports.getPolicyProducts = async () => {
    return PolicyProduct.find({});
}

exports.getPolicyProductDetails = async (policyProductId)=>{
    return PolicyProduct.findById(policyProductId);
}

exports.purchasePolicy = async (userId, policyProductId, purchaseData)=>{
    const {  termMonths, nominee } = purchaseData;
    const policyProduct = await PolicyProduct.findById(policyProductId);
    if(!policyProduct) {
        throw new Error('Policy product not found');
    }
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + termMonths);

    const userPolicy = await UserPolicy.create({
        userId,
        policyProductId,
        startDate : startDate,
        endDate,
        premiumPaid: policyProduct.premium,
        nominee,
        status: 'ACTIVE'
    });

    await userPolicy.save()
    return userPolicy;
}

exports.getUserPolicies = async (userId) => {
    return UserPolicy.find({ userId }).populate('policyProductId')
}

 exports.cancelPolicy = async (userId, userPolicyId) => {
    const userPolicy = await UserPolicy.findOne({ _id: userPolicyId, userId });
    if (!userPolicy) {
        throw new Error('Policy not found');
    }

    if (userPolicy.status !== 'ACTIVE') {

        throw new Error('Only active policies can be cancelled');
    }
    userPolicy.status = 'CANCELLED';
    await userPolicy.save();
    return userPolicy;
}

exports.createPolicyProduct = async (policyData) => {
    try {
        const policyProduct = new PolicyProduct(policyData);
        await policyProduct.save();
        return policyProduct;
    } catch (error) {
        throw new Error('Error creating policy product');       
    }
};

exports.deletePolicyProduct = async (policyProductId) => {
    try{
        const result = await PolicyProduct.findByIdAndDelete(policyProductId);
        if(!result){
            throw new Error('Policy product not found');
        }
        return result;
    } catch (error) {
        throw new Error('Error deleting policy product');
    }
};