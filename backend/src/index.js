const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const { createIndexes } = require("./utils/database.util");

dotenv.config();

const app = express();
app.use(cors());
const allowedOrigins = (process.env.CORS_ORIGINS || "*")
  .split(",")
  .map((o) => o.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
const {
  securityHeaders,
  rateLimiter,
} = require("./middlewares/security.middleware");
app.use(securityHeaders);
app.use(rateLimiter);

const authRoutes = require("./routes/auth.routes");
const policyRoutes = require("./routes/policy.routes");
const claimRoutes = require("./routes/claim.routes");
const userPolicyRoutes = require("./routes/userPolicy.routes");
const paymentRoutes = require("./routes/payment.routes");
const adminRoutes = require("./routes/admin.routes");
const agentRoutes = require("./routes/agent.routes");
const auditRoutes = require("./routes/audit.routes");

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/policies", policyRoutes);
app.use("/api/v1/claims", claimRoutes);
app.use("/api/v1/user/policies", userPolicyRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/agents", agentRoutes);
app.use("/api/v1/audit", auditRoutes);

const PORT = process.env.PORT || 4000;
const MONGODB_URL = process.env.MONGODB_URL;

mongoose
  .connect(MONGODB_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(async () => {
    console.log("MongoDB connected");
    await createIndexes();
  })
  .catch((err) => console.log("Not Connected", err));

app.get("/", (req, res) => {
  res.send({ message: "API is running..." });
});

// centralized error handling
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ message: err.message || "Server error" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
