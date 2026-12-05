// Local/long-running dev entry point. Production (Vercel) uses
// api/[...path].js at the repo root instead, which imports { app,
// ensureReady } directly and never calls listen().
import { app, ensureReady } from "./app.js";
import { env } from "./config/env.js";

async function start() {
  try {
    await ensureReady();
  } catch (err) {
    console.error("[enara] FATAL: could not load knowledge base at startup.", err.message);
    console.error("[enara] Run `npm run knowledge:build` first.");
    process.exit(1);
  }

  app.listen(env.port, () => {
    console.log(`[enara] chat server listening on port ${env.port}`);
  });
}

start();

export { app };
