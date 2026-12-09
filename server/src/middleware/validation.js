import { z } from "zod";
import { env } from "../config/env.js";

export const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(env.maxMessageLength),
  conversationId: z.string().uuid().optional(),
  preferredLanguage: z.enum(["auto", "en", "ar_eg", "arabizi", "code_switch"]).optional().default("auto"),
  responseMode: z.enum(["text", "text_and_voice"]).optional().default("text"),
});

export const retrieveRequestSchema = z.object({
  message: z.string().trim().min(1).max(env.maxMessageLength),
  topK: z.number().int().min(1).max(10).optional(),
});

// A live avatar call is only opened for a visitor who left an email and
// agreed to be contacted; the browser form is a convenience, this is the gate.
export const avatarSessionRequestSchema = z.object({
  clientSessionId: z.string().min(1).max(128).optional(),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  org: z.string().trim().max(200).optional().default(""),
  consent: z.literal(true),
  language: z.enum(["en", "ar"]).optional().default("en"),
});

export const avatarSessionEndSchema = z.object({
  callId: z.string().regex(/^[0-9a-f]{32}$/),
});

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Request body failed validation.",
          issues: result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
        },
        correlationId: req.correlationId,
      });
    }
    req.validatedBody = result.data;
    next();
  };
}
