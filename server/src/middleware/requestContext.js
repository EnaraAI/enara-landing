import { nanoid } from "nanoid";

// Attaches a correlation ID to every request for structured logging and
// client-side error correlation, without leaking anything sensitive.
export function requestContext(req, res, next) {
  req.correlationId = req.headers["x-correlation-id"] || nanoid(12);
  res.setHeader("x-correlation-id", req.correlationId);
  req.startedAt = Date.now();
  next();
}

export function safeLog(req, message, extra = {}) {
  // Never log message bodies, tokens, or audio — only shape/metadata.
  const { conversationId, ...safeExtra } = extra;
  console.log(
    JSON.stringify({
      correlationId: req.correlationId,
      route: req.originalUrl,
      conversationIdPresent: Boolean(conversationId),
      ...safeExtra,
      ts: new Date().toISOString(),
    })
  );
}
