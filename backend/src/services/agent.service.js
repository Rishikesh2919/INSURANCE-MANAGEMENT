const User = require("../models/User");
const UserPolicy = require("../models/UserPolicy");
const Claim = require("../models/Claim");

exports.listAgents = async () => {
  return User.find({ role: "agent" }).select("-passwordHash");
};

exports.createAgent = async (userData) => {
  console.log("Agent service - received data:", userData);

  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    console.log("User already exists with email:", userData.email);
    throw new Error("User with this email already exists");
  }

  if (!userData.password || !userData.name || !userData.email) {
    console.log("Missing required fields:", {
      password: !!userData.password,
      name: !!userData.name,
      email: !!userData.email,
    });
    throw new Error("name, email and password are required");
  }

  const bcrypt = require("bcryptjs");
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  console.log("Password hashed successfully");

  const newAgent = new User({
    name: userData.name,
    email: userData.email,
    passwordHash: hashedPassword,
    role: "agent",
  });

  console.log("Saving new agent to database...");
  await newAgent.save();
  console.log("Agent saved successfully:", newAgent._id);

  return newAgent;
};

exports.getAgentById = async (agentId) => {
  const agent = await User.findOne({ _id: agentId, role: "agent" }).select(
    "-passwordHash"
  );
  return agent;
};

exports.updateAgent = async (agentId, updateData) => {
  const agent = await User.findOneAndUpdate(
    { _id: agentId, role: "agent" },
    updateData,
    { new: true, runValidators: true }
  ).select("-passwordHash");

  if (!agent) {
    throw new Error("Agent not found");
  }

  return agent;
};

exports.deleteAgent = async (agentId) => {
  const agent = await User.findOneAndDelete({ _id: agentId, role: "agent" });
  if (!agent) {
    throw new Error("Agent not found");
  }
  return agent;
};

exports.assignAgent = async (agentId, resourceType, resourceId) => {
  const agent = await User.findOne({ _id: agentId, role: "agent" });
  if (!agent) {
    throw new Error("Agent not found");
  }
  if (resourceType === "policy") {
    const policy = await UserPolicy.findByIdAndUpdate(
      resourceId,
      { assignedAgentId: agentId },
      { new: true }
    );
    if (!policy) {
      throw new Error("Policy not found");
    }
    return policy;
  }

  if (resourceType === "claim") {
    const claim = await Claim.findByIdAndUpdate(
      resourceId,
      { assignedAgentId: agentId },
      { new: true }
    );
    if (!claim) {
      throw new Error("Claim not found");
    }
    return claim;
  }

  throw new Error("Invalid resource type");
};

exports.unassignAgent = async (agentId, resourceType, resourceId) => {
  const agent = await User.findOne({ _id: agentId, role: "agent" });
  if (!agent) {
    throw new Error("Agent not found");
  }

  if (resourceType === "policy") {
    const policy = await UserPolicy.findByIdAndUpdate(
      resourceId,
      { $unset: { assignedAgentId: 1 } },
      { new: true }
    );
    if (!policy) {
      throw new Error("Policy not found");
    }
    return policy;
  }

  if (resourceType === "claim") {
    const claim = await Claim.findByIdAndUpdate(
      resourceId,
      { $unset: { assignedAgentId: 1 } },
      { new: true }
    );
    if (!claim) {
      throw new Error("Claim not found");
    }
    return claim;
  }

  throw new Error("Invalid resource type");
};

exports.updateAgentStatus = async (agentId, status) => {
  const agent = await User.findOneAndUpdate(
    { _id: agentId, role: "agent" },
    { status },
    { new: true }
  ).select("-passwordHash");

  if (!agent) {
    throw new Error("Agent not found");
  }

  return agent;
};

exports.getAgentAssignments = async (agentId) => {
  const agent = await User.findOne({ _id: agentId, role: "agent" });
  if (!agent) {
    throw new Error("Agent not found");
  }

  const [policies, claims] = await Promise.all([
    UserPolicy.find({ assignedAgentId: agentId }).populate(
      "userId",
      "name email"
    ),
    Claim.find({ assignedAgentId: agentId }).populate("userId", "name email"),
  ]);

  return {
    agent: { _id: agent._id, name: agent.name, email: agent.email },
    assignedPolicies: policies,
    assignedClaims: claims,
  };
};
