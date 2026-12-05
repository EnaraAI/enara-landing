import { env } from "../config/env.js";

// Guards the knowledge-rebuild endpoint. Requires ENARA_ADMIN_TOKEN to be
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
  if (provided !== env.adminToken) {
    return res.status(401).json({
      error: { code: "UNAUTHORIZED", message: "A valid x-admin-token header is required." },
      correlationId: req.correlationId,
    });
  }

  next();
}
