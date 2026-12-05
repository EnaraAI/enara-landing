// Azure Speech is the ONLY speech provider in this system. This module only
// issues short-lived tokens and decides what text to send for TTS — it
// never calls any generative or translation API. STT audio itself is
// streamed browser-to-Azure directly using the token issued here; the
// backend does not proxy raw audio.

const AZURE_TOKEN_ENDPOINT_TEMPLATE =
  "https://{region}.api.cognitive.microsoft.com/sts/v1.0/issueToken";

export class AzureSpeechNotConfiguredError extends Error {
  constructor() {
    super("Azure Speech is not configured (AZURE_SPEECH_KEY / AZURE_SPEECH_REGION missing).");
    this.name = "AzureSpeechNotConfiguredError";
    this.code = "AZURE_SPEECH_NOT_CONFIGURED";
  }
}

export function isAzureSpeechConfigured() {
  return Boolean(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION);
}

/**
 * Issues a short-lived (10 minute) Azure Speech token for the browser SDK.
 * The subscription key itself never reaches the client. Throws
 * AzureSpeechNotConfiguredError if credentials are absent — callers must
 * surface this as a provider-unavailable state, not a fabricated token.
 */
export async function issueAzureSpeechToken() {
  if (!isAzureSpeechConfigured()) throw new AzureSpeechNotConfiguredError();

  const region = process.env.AZURE_SPEECH_REGION;
  const endpoint = AZURE_TOKEN_ENDPOINT_TEMPLATE.replace("{region}", region);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": process.env.AZURE_SPEECH_KEY,
      "Content-Length": "0",
    },
  });

  if (!response.ok) {
    const err = new Error(`Azure Speech token request failed with status ${response.status}`);
    err.code = "AZURE_SPEECH_TOKEN_FAILED";
    throw err;
  }

  const token = await response.text();
  return { token, region, expiresInSeconds: 600 };
}

// Defaults are male voices to match the avatar's presented appearance
// (enara-avatar-tutor.jpg) — override via env if the persona ever changes.
const VOICE_BY_LOCALE = {
  "en-US": process.env.AZURE_SPEECH_VOICE_EN || "en-US-GuyNeural",
  "ar-EG": process.env.AZURE_SPEECH_VOICE_AR_EG || "ar-EG-ShakirNeural",
};

export function voiceForLocale(locale) {
  return VOICE_BY_LOCALE[locale] || VOICE_BY_LOCALE["en-US"];
}

/**
 * Builds the payload the frontend hands to the Azure Speech SDK for TTS.
 * The caller (routes/enara.js) is responsible for making sure `text` is
 * always the approved stored answer variant — never raw user input and
 * never the Arabizi transcript (Arabizi has no native voice; its speech
 * counterpart is the ar_eg Arabic-script variant, resolved before this
 * function is called).
 */
export function buildSpeechPayload(text, locale) {
  return {
    language: locale,
    voice: voiceForLocale(locale),
    text,
  };
}
