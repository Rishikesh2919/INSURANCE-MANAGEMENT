const mongoose = require("mongoose");

/**
 * Create database indexes for better performance
 * This should be called after database connection
 */
exports.createIndexes = async () => {
  try {
    // User collection indexes
    await mongoose.connection.db
      .collection("users")
      .createIndex({ email: 1 }, { unique: true });
    await mongoose.connection.db.collection("users").createIndex({ role: 1 });
    await mongoose.connection.db
      .collection("users")
      .createIndex({ createdAt: 1 });

    // PolicyProduct collection indexes
    await mongoose.connection.db
      .collection("policyproducts")
      .createIndex({ code: 1 }, { unique: true });
    await mongoose.connection.db
      .collection("policyproducts")
      .createIndex({ createdAt: 1 });

    // UserPolicy collection indexes
    await mongoose.connection.db
      .collection("userpolicies")
      .createIndex({ userId: 1 });
    await mongoose.connection.db
      .collection("userpolicies")
      .createIndex({ policyProductId: 1 });
    await mongoose.connection.db
      .collection("userpolicies")
      .createIndex({ assignedAgentId: 1 });
    await mongoose.connection.db
      .collection("userpolicies")
      .createIndex({ status: 1 });
    await mongoose.connection.db
      .collection("userpolicies")
      .createIndex({ createdAt: 1 });

    // Claim collection indexes
    await mongoose.connection.db
      .collection("claims")
      .createIndex({ userId: 1 });
    await mongoose.connection.db
      .collection("claims")
      .createIndex({ userPolicyId: 1 });
    await mongoose.connection.db
      .collection("claims")
      .createIndex({ status: 1 });
    await mongoose.connection.db
      .collection("claims")
      .createIndex({ assignedAgentId: 1 });
    await mongoose.connection.db
      .collection("claims")
      .createIndex({ createdAt: 1 });

    // Payment collection indexes
    await mongoose.connection.db
      .collection("payments")
      .createIndex({ userId: 1 });
    await mongoose.connection.db
      .collection("payments")
      .createIndex({ userPolicyId: 1 });
    await mongoose.connection.db
      .collection("payments")
      .createIndex({ reference: 1 }, { unique: true });
    await mongoose.connection.db
      .collection("payments")
      .createIndex({ createdAt: 1 });

    // AuditLog collection indexes
    await mongoose.connection.db
      .collection("auditlogs")
      .createIndex({ actorId: 1 });
    await mongoose.connection.db
      .collection("auditlogs")
      .createIndex({ action: 1 });
    await mongoose.connection.db
      .collection("auditlogs")
      .createIndex({ timestamp: -1 });

    console.log("Database indexes created successfully");
  } catch (error) {
    console.error("Error creating database indexes:", error);
  }
};

/**
 * Generate a unique reference for payments
 */
exports.generatePaymentReference = () => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `PAY_${timestamp}_${random}`.toUpperCase();
};
