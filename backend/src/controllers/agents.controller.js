const agentService = require("../services/agent.service");
const { logAction } = require("../utils/audit.util");

exports.listAgents = async (req, res) => {
  try {
    const agents = await agentService.listAgents();
    res.json(agents);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.createAgent = async (req, res) => {
  try {
    console.log("Creating agent with data:", req.body);
    console.log("Request user:", req.user);

    const newAgent = await agentService.createAgent(req.body);
    console.log("Agent created successfully:", newAgent);

    // Log the agent creation action
    await logAction(
      "AGENT_CREATED",
      req.user.id,
      {
        agentId: newAgent._id,
        agentName: newAgent.name,
        agentEmail: newAgent.email,
      },
      req
    );

    res.status(201).json({
      message: "Agent created successfully",
      user: {
        _id: newAgent._id,
        name: newAgent.name,
        email: newAgent.email,
        role: newAgent.role,
      },
    });
  } catch (error) {
    console.error("Error creating agent:", error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.getAgentById = async (req, res) => {
  try {
    const agentId = req.params.id;
    const agent = await agentService.getAgentById(agentId);
    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }
    res.json(agent);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateAgent = async (req, res) => {
  try {
    const agentId = req.params.id;
    const updateData = req.body;
    const updatedAgent = await agentService.updateAgent(agentId, updateData);
    res.json(updatedAgent);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.deleteAgent = async (req, res) => {
  try {
    const agentId = req.params.id;
    await agentService.deleteAgent(agentId);
    res.json({ message: "Agent deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.assignAgent = async (req, res) => {
  try {
    const agentId = req.params.id;
    const { resourceType, resourceId } = req.body;

    if (!resourceType || !resourceId) {
      return res
        .status(400)
        .json({ message: "Resource type and ID are required" });
    }

    const updatedResource = await agentService.assignAgent(
      agentId,
      resourceType,
      resourceId
    );
    res.json({
      message: `${resourceType} assigned to agent successfully ${agentId}`,
      data: updatedResource,
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.unassignAgent = async (req, res) => {
  try {
    const agentId = req.params.id;
    const { resourceType, resourceId } = req.body;

    if (!resourceType || !resourceId) {
      return res
        .status(400)
        .json({ message: "Resource type and ID are required" });
    }

    const updatedResource = await agentService.unassignAgent(
      agentId,
      resourceType,
      resourceId
    );
    res.json({
      message: `${resourceType} unassigned from agent successfully`,
      data: updatedResource,
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.updateAgentStatus = async (req, res) => {
  try {
    const agentId = req.params.id;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const updatedAgent = await agentService.updateAgentStatus(agentId, status);
    res.json(updatedAgent);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message || "Server error" });
  }
};

exports.getAgentAssignments = async (req, res) => {
  try {
    const agentId = req.params.id;
    const assignments = await agentService.getAgentAssignments(agentId);
    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
