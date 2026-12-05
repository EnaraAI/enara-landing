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
};

export function isProduction() {
  return env.nodeEnv === "production";
}
