import { sendError } from "../utils/response.js";

const buckets = new Map();

export const rateLimit = ({ windowMs = 60_000, max = 120 } = {}) => (req, res, next) => {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, v] of buckets.entries()) {
      if (now > v.resetAt) buckets.delete(k);
    }
  }

  const key = `${req.ip}:${req.baseUrl}`;
  const entry = buckets.get(key);

  if (!entry || now > entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return next();
  }

  entry.count += 1;
  if (entry.count > max) {
    return sendError(res, 429, "Too many requests. Please try again shortly.");
  }
  next();
};
