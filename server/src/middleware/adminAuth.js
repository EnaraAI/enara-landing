import { createHash, timingSafeEqual } from "node:crypto";
import { env } from "../config/env.js";

const digest = (value) => createHash("sha256").update(String(value)).digest();

// Guards the admin endpoints (knowledge rebuild, leads). Requires ENARA_ADMIN_TOKEN to be
// set — if it's not configured, the route is refused entirely rather than
// left open, since an unauthenticated rebuild trigger would let anyone
// force a rebuild (a denial-of-service / knowledge-poisoning vector).
export function requireAdmin(req, res, next) {
  if (!env.adminToken) {
    return res.status(503).json({
      error: { code: "ADMIN_NOT_CONFIGURED", message: "Administrative operations are disabled: ENARA_ADMIN_TOKEN is not set." },
      correlationId: req.correlationId,
    });
  }

  const provided = req.headers["x-admin-token"];
  // Compare fixed-length digests so the check takes the same time whatever was sent.
  if (typeof provided !== "string" || !timingSafeEqual(digest(provided), digest(env.adminToken))) {
    return res.status(401).json({
      error: { code: "UNAUTHORIZED", message: "A valid x-admin-token header is required." },
      correlationId: req.correlationId,
    });
  }

  res.setHeader("Cache-Control", "no-store");
  next();
}
