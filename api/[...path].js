// Vercel serverless entry point. Wraps the same Express app used for local
// dev (server/src/app.js) — nothing route-specific lives here. The
// knowledge base is loaded lazily on first invocation (see ensureReady)
// since serverless functions have no startup phase to hook into.
import { app, ensureReady } from "../server/src/app.js";

export default async function handler(req, res) {
  await ensureReady();
  return app(req, res);
}
