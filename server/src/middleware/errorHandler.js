// Structured error responses. Never leaks stack traces, provider error
// bodies, or internal file paths to the client — those go to server logs
// only, tagged with the correlation ID so they can be cross-referenced.

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: "No such route." },
    correlationId: req.correlationId,
  });
}

export function errorHandler(err, req, res, _next) {
  const correlationId = req.correlationId || "unknown";
  console.error(JSON.stringify({ correlationId, route: req.originalUrl, errorCode: err.code || "INTERNAL_ERROR", errorName: err.name, message: err.message }));

  if (err.name === "ZodError") {
    return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Invalid request." }, correlationId });
  }

  const providerCodes = new Set([
    "AZURE_SPEECH_NOT_CONFIGURED",
    "AZURE_SPEECH_TOKEN_FAILED",
    "ANAM_NOT_CONFIGURED",
    "ANAM_SESSION_FAILED",
  ]);
  if (providerCodes.has(err.code)) {
    return res.status(503).json({
      error: { code: err.code, message: "A required voice/avatar provider is currently unavailable." },
      correlationId,
    });
  }

  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Something went wrong processing this request." },
    correlationId,
  });
}
