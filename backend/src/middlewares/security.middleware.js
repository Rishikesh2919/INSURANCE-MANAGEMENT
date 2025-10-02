// Minimal security hardening without external dependencies

let windowRequests = 0;
let windowStart = Date.now();
const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQ = parseInt(process.env.RATE_LIMIT_PER_MIN || "120", 10);

exports.securityHeaders = (req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "0");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=()");
  next();
};

exports.rateLimiter = (req, res, next) => {
  const now = Date.now();
  if (now - windowStart > WINDOW_MS) {
    windowStart = now;
    windowRequests = 0;
  }
  windowRequests += 1;
  if (windowRequests > MAX_REQ) {
    return res.status(429).json({ message: "Too many requests, slow down" });
  }
  next();
};
