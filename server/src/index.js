// Server entry point, used both locally and in production: enara.app runs
// this as one long-lived Node process behind Caddy, which proxies /api/enara
// to it. The live-call caps and leads file rely on that (one process, local
// disk). api/[...path].js is an unused serverless wrapper kept from an
// earlier Vercel setup; it is not what serves enara.app.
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
