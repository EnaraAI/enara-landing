// Central env var access. No prohibited-provider variables are read here —
// only Anam, Azure Speech, and ENARA's own retrieval/security settings.

export const env = {
  port: Number(process.env.PORT ?? 8787),
  corsOrigins: (
    process.env.ENARA_CORS_ORIGINS ||
    "https://enara.app,https://enara-avatar-adapter.onrender.com,http://localhost:5173"
  )
    .split(",")
    .map((s) => s.trim()),
  maxMessageLength: Number(process.env.ENARA_MAX_MESSAGE_LENGTH ?? 500),
  adminToken: process.env.ENARA_ADMIN_TOKEN || null,
  knowledgePath:
    process.env.ENARA_KNOWLEDGE_PATH || "./data/knowledge/knowledge-base.json",
  indexPath:
    process.env.ENARA_INDEX_PATH || "./data/knowledge/retrieval-index.json",
  ragTopK: Number(process.env.RAG_TOP_K ?? 5),
  nodeEnv: process.env.NODE_ENV || "development",
  // Production runs as one long-lived Node process behind Caddy, so the
  // client IP comes from the X-Forwarded-For entry Caddy appends (one hop).
  trustProxy: parseTrustProxy(process.env.ENARA_TRUST_PROXY ?? "1"),
  liveCall: {
    // The Anam Free plan has 30 session minutes a month, so the main cap is
    // a monthly budget of calls (calendar month, Africa/Cairo), plus a small
    // daily cap so one day can't spend it all, plus per email and per IP a day.
    monthlyCap: nonNegativeInt(process.env.ENARA_LIVE_CALL_MONTHLY_CAP, 10),
    dailyCap: nonNegativeInt(process.env.ENARA_LIVE_CALL_DAILY_CAP, 3),
    perEmailCap: nonNegativeInt(process.env.ENARA_LIVE_CALL_PER_EMAIL_CAP, 2),
    perIpCap: nonNegativeInt(process.env.ENARA_LIVE_CALL_PER_IP_CAP, 2),
    maxSeconds: nonNegativeInt(process.env.ENARA_LIVE_CALL_MAX_SECONDS, 180),
    idleSeconds: nonNegativeInt(process.env.ENARA_LIVE_CALL_IDLE_SECONDS, 30),
    // Relative paths resolve from the server/ directory. Point the leads
    // file outside the deploy checkout so a fresh deploy can't wipe it.
    leadsPath: process.env.ENARA_LEADS_PATH || "./data/runtime/leads.jsonl",
    countersPath: process.env.ENARA_LIVE_CALL_COUNTERS_PATH || "./data/runtime/live-call-counters.json",
  },
};

function nonNegativeInt(raw, fallback) {
  if (raw === undefined || raw === "") return fallback;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 ? n : fallback;
}

function parseTrustProxy(raw) {
  if (raw === "false" || raw === "0") return false;
  if (raw === "true") return true;
  const n = Number(raw);
  return Number.isInteger(n) ? n : raw;
}

export function isProduction() {
  return env.nodeEnv === "production";
}
