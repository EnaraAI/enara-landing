// Anam is used strictly as the avatar presentation layer. This service only
// creates/reuses a session and hands the frontend a short-lived session
// token — the Anam API key never reaches the browser, and no unrestricted
// user prompt is ever forwarded to an Anam conversational model. The only
// text sent to Anam for presentation is the final, already-approved answer
// selected by local deterministic retrieval (see routes/enara.js).

import { isAzureSpeechConfigured } from "./azureSpeechService.js";

const ANAM_SESSION_ENDPOINT = "https://api.anam.ai/v1/auth/session-token";
const SESSION_TTL_MS = 10 * 60 * 1000;

export class AnamNotConfiguredError extends Error {
  constructor() {
    super("Anam is not configured (ANAM_API_KEY / ANAM_AVATAR_ID missing).");
    this.name = "AnamNotConfiguredError";
    this.code = "ANAM_NOT_CONFIGURED";
  }
}

// ANAM_VOICE_ID (one multilingual voice) wins; ANAM_VOICE_ID_EN is the older name.
function anamVoiceId() {
  return process.env.ANAM_VOICE_ID || process.env.ANAM_VOICE_ID_EN || undefined;
}

export function isAnamConfigured() {
  return Boolean(process.env.ANAM_API_KEY && process.env.ANAM_AVATAR_ID);
}

// One in-memory session per browser client (keyed by the caller-supplied
// clientSessionId, e.g. a value stored in sessionStorage), so a React
// re-render or hot-reload reuses the existing Anam session instead of
// creating a duplicate one. Expired entries are swept lazily.
const activeSessions = new Map();

function sweepExpired() {
  const now = Date.now();
  for (const [id, session] of activeSessions.entries()) {
    if (now > session.expiresAt) activeSessions.delete(id);
  }
}

export async function createOrReuseAnamSession(clientSessionId) {
  if (!isAnamConfigured()) throw new AnamNotConfiguredError();
  sweepExpired();

  const existing = activeSessions.get(clientSessionId);
  if (existing && Date.now() < existing.expiresAt - 30_000) {
    return existing;
  }

  const response = await fetch(ANAM_SESSION_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.ANAM_API_KEY}`,
      "Content-Type": "application/json",
    },
    // enableAudioPassthrough lets the client feed Azure-synthesized audio
    // directly into Anam for lip-sync, instead of Anam's own built-in
    // voice — that's how the avatar's mouth stays in sync with the exact
    // audio Azure produced rather than a second, independent TTS pass.
    // voiceId is Anam's own fallback voice, used only if Azure passthrough
    // is unavailable/fails mid-conversation — fixed to the English voice
    // at session creation (matching the avatar's presented gender) since
    // Anam has no per-utterance voice override; this is a known limit for
    // Arabic answers if Azure is ever down, not something to solve here.
    // Without Azure Speech there is no external audio to pass through, so the
    // session uses Anam's own voice (otherwise a passthrough session could stay
    // silent). ANAM_VOICE_ID should be a multilingual voice: answers are in
    // English or Egyptian Arabic and a session keeps one voice.
    body: JSON.stringify({
      // A complete persona (name and LLM mode) is required: sessions without
      // one are rejected by the provider as "legacy session tokens".
      // CUSTOMER_CLIENT_V1 keeps the provider's own LLM off: the avatar only
      // speaks the approved answers this site sends it with talk().
      personaConfig: {
        name: "Enara",
        llmId: "CUSTOMER_CLIENT_V1",
        avatarId: process.env.ANAM_AVATAR_ID,
        ...(isAzureSpeechConfigured() ? { enableAudioPassthrough: true } : {}),
        ...(anamVoiceId() ? { voiceId: anamVoiceId() } : {}),
      },
    }),
  });

  if (!response.ok) {
    const err = new Error(`Anam session request failed with status ${response.status}`);
    err.code = "ANAM_SESSION_FAILED";
    throw err;
  }

  const data = await response.json();
  const session = {
    sessionToken: data.sessionToken,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  activeSessions.set(clientSessionId, session);
  return session;
}

export function invalidateAnamSession(clientSessionId) {
  activeSessions.delete(clientSessionId);
}

// Test-only helper.
export function _resetAnamSessions() {
  activeSessions.clear();
}
