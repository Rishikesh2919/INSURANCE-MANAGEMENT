const express = require("express");
const router = express.Router();
const agentController = require("../controllers/agents.controller");
const { protect, authorize } = require("../middlewares/auth.middleware");
const {
  validateAgentCreate,
  validateAgentAssign,
  validateAgentUpdate,
  validateAgentStatus,
} = require("../middlewares/validation.middleware");

// Apply authentication and authorization middleware to all routes
router.use(protect, authorize("admin"));

// Agent CRUD operations
router.get("/", agentController.listAgents);
router.get("/:id", agentController.getAgentById);
router.post("/", validateAgentCreate, agentController.createAgent);
router.put("/:id", validateAgentUpdate, agentController.updateAgent);
router.delete("/:id", agentController.deleteAgent);

// Agent assignment operations
router.put("/:id/assign", validateAgentAssign, agentController.assignAgent);
router.put("/:id/unassign", validateAgentAssign, agentController.unassignAgent);

// Agent status and management
router.put(
  "/:id/status",
  validateAgentStatus,
  agentController.updateAgentStatus
);
router.get("/:id/assignments", agentController.getAgentAssignments);

module.exports = router;
