// Vercel serverless entry point (not used by enara.app, which runs
// server/src/index.js behind Caddy; the live-call caps assume that). Wraps the same Express app used for local
// dev (server/src/app.js) — nothing route-specific lives here. The
// knowledge base is loaded lazily on first invocation (see ensureReady)
// since serverless functions have no startup phase to hook into.
import { app, ensureReady } from "../server/src/app.js";

export default async function handler(req, res) {
  await ensureReady();
  return app(req, res);
}
