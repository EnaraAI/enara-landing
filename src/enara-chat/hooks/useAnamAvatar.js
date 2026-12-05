import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, AnamEvent } from "@anam-ai/js-sdk";
import { ENARA_API_BASE } from "../config.js";

const CLIENT_SESSION_STORAGE_KEY = "enara-anam-client-session-id";

const AZURE_SAMPLE_RATE = 16000;
const AZURE_BYTES_PER_SAMPLE = 2; // 16-bit mono PCM

// Cached across calls within a session so the second (and later) answer
// doesn't pay for a fresh token fetch + SDK import + connection setup —
// that setup cost was the main source of the avatar "speaking late".
let cachedSpeechSetup = null;

async function getSpeechSetup() {
  if (cachedSpeechSetup) return cachedSpeechSetup;
  const [tokenResponse, SpeechSDK] = await Promise.all([
    fetch(`${ENARA_API_BASE}/speech/token`, { method: "POST" }),
    import("microsoft-cognitiveservices-speech-sdk"),
  ]);
  if (!tokenResponse.ok) throw new Error(`Speech token request failed with status ${tokenResponse.status}`);
  const { token, region } = await tokenResponse.json();
  cachedSpeechSetup = { token, region, SpeechSDK };
  return cachedSpeechSetup;
}

// Called once right after the avatar connects so the setup above happens
// before the visitor has even asked anything, off the critical path.
function prewarmSpeechSetup() {
  getSpeechSetup().catch(() => {
    cachedSpeechSetup = null; // let the next real talk() retry from scratch
  });
}

// Feeds Azure-synthesized speech straight into Anam's audio-passthrough
// input so the avatar's lip movements are generated from the exact same
// audio the visitor hears, instead of a second, independently-timed pass
// through Anam's own voice. Requires the session to have been created with
// personaConfig.enableAudioPassthrough (see server/src/services/anamService.js).
// Throws if Azure Speech isn't configured/reachable — callers should fall
// back to the avatar's built-in voice in that case.
async function speakThroughAzure(client, text, { language, voice }) {
  const { token, region, SpeechSDK } = await getSpeechSetup();
  const speechConfig = SpeechSDK.SpeechConfig.fromAuthorizationToken(token, region);
  speechConfig.speechSynthesisLanguage = language;
  speechConfig.speechSynthesisVoiceName = voice;
  // Headerless raw PCM — exactly the encoding/rate/channel layout Anam's
  // audio-passthrough input expects, so chunks can be forwarded as-is.
  speechConfig.speechSynthesisOutputFormat = SpeechSDK.SpeechSynthesisOutputFormat.Raw16Khz16BitMonoPcm;

  const audioInputStream = client.createAgentAudioInputStream({
    encoding: "pcm_s16le",
    sampleRate: AZURE_SAMPLE_RATE,
    channels: 1,
  });

  // Azure generates audio far faster than it plays back, so `synthesizing`
  // events arrive in a burst rather than at speaking pace. Forwarding them
  // to Anam as fast as they arrive is what caused the mouth to drift out
  // of sync with the audio (Anam paces lip movement to when audio chunks
  // arrive, not just their total sample count). This queue re-times each
  // chunk's send to land at its real playback offset, so Anam receives
  // audio at roughly 1x speed — the same cadence a live mic would produce.
  const startedAt = performance.now();
  let playbackCursorMs = 0;
  let sendChain = Promise.resolve();

  const synthesizer = new SpeechSDK.SpeechSynthesizer(speechConfig, null);
  synthesizer.synthesizing = (_s, e) => {
    if (e.result.reason !== SpeechSDK.ResultReason.SynthesizingAudio || e.result.audioData.byteLength === 0) return;
    const chunk = e.result.audioData;
    const chunkDurationMs = (chunk.byteLength / AZURE_BYTES_PER_SAMPLE / AZURE_SAMPLE_RATE) * 1000;
    const sendAtMs = playbackCursorMs;
    playbackCursorMs += chunkDurationMs;

    sendChain = sendChain.then(async () => {
      const waitMs = startedAt + sendAtMs - performance.now();
      if (waitMs > 0) await new Promise((resolve) => setTimeout(resolve, waitMs));
      audioInputStream.sendAudioChunk(chunk);
    });
  };

  await new Promise((resolve, reject) => {
    synthesizer.speakTextAsync(
      text,
      () => {
        synthesizer.close();
        sendChain.then(() => audioInputStream.endSequence()).then(resolve, reject);
      },
      (err) => {
        synthesizer.close();
        audioInputStream.endSequence();
        reject(err);
      }
    );
  });
}

function getClientSessionId() {
  try {
    const existing = sessionStorage.getItem(CLIENT_SESSION_STORAGE_KEY);
    if (existing) return existing;
    const created = crypto.randomUUID();
    sessionStorage.setItem(CLIENT_SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return crypto.randomUUID();
  }
}

/**
 * Manages the Anam avatar session lifecycle on demand. Unlike a chat text
 * exchange (free, hits only our own backend + retrieval), an Anam session
 * is a live, billed WebRTC connection — so this hook never connects on
 * mount. A caller must explicitly call `connect()` (e.g. the user turning
 * on the avatar/voice toggle), and `disconnect()` tears the session down
 * immediately so cost doesn't accrue for a widget nobody is looking at.
 */
export function useAnamAvatar(videoElementId) {
  const [state, setState] = useState("disconnected"); // disconnected | connecting | connected | error | unavailable
  const [errorMessage, setErrorMessage] = useState(null);
  const clientSessionIdRef = useRef(getClientSessionId());
  const clientRef = useRef(null);
  const connectingRef = useRef(false);
  // Distinguishes the user pressing "off" from the SDK reporting the
  // connection dropped/never established, so a dropped connection surfaces
  // as an error (and clears clientRef so the toggle can retry) instead of
  // silently reverting to a quiet "off" that looks like nothing happened.
  const intentionalDisconnectRef = useRef(false);

  const connect = useCallback(async () => {
    if (connectingRef.current || clientRef.current) return;
    connectingRef.current = true;
    intentionalDisconnectRef.current = false;
    setState("connecting");
    setErrorMessage(null);

    try {
      const response = await fetch(`${ENARA_API_BASE}/avatar/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientSessionId: clientSessionIdRef.current }),
      });

      if (response.status === 503) {
        setState("unavailable");
        setErrorMessage("The avatar isn't configured in this environment yet.");
        return;
      }
      if (!response.ok) throw new Error(`Session request failed with status ${response.status}`);

      const { sessionToken } = await response.json();
      const client = createClient(sessionToken, { disableInputAudio: true });
      clientRef.current = client;

      client.addListener(AnamEvent.CONNECTION_ESTABLISHED, () => setState("connected"));
      client.addListener(AnamEvent.CONNECTION_CLOSED, () => {
        clientRef.current = null;
        if (intentionalDisconnectRef.current) {
          setState("disconnected");
        } else {
          setState("error");
          setErrorMessage("Lost the connection to the avatar. You can still chat by text.");
        }
      });

      await client.streamToVideoElement(videoElementId);
      prewarmSpeechSetup();
    } catch {
      setState("error");
      setErrorMessage("Couldn't connect to the avatar. You can still chat by text.");
      clientRef.current = null;
    } finally {
      connectingRef.current = false;
    }
  }, [videoElementId]);

  const disconnect = useCallback(() => {
    intentionalDisconnectRef.current = true;
    clientRef.current?.stopStreaming?.();
    clientRef.current = null;
    cachedSpeechSetup = null; // the Azure token (10min TTL) shouldn't outlive the session it was warmed for
    setState("disconnected");
  }, []);

  // `speech` (optional {language, voice}) selects Azure passthrough so the
  // avatar's lips sync to the real Azure audio; without it, or if Azure
  // synthesis fails, this falls back to Anam's own built-in voice so the
  // avatar never just goes silent.
  const talk = useCallback(async (text, speech) => {
    if (!clientRef.current || state !== "connected" || !text) return;
    const client = clientRef.current;

    if (speech?.language && speech?.voice) {
      try {
        await speakThroughAzure(client, text, speech);
        return;
      } catch {
        // Azure unavailable/failed — fall through to Anam's own voice below.
      }
    }

    try {
      await client.talk(text);
    } catch {
      // Non-fatal: the text answer is already on screen either way.
    }
  }, [state]);

  useEffect(() => disconnect, [disconnect]);

  return { state, errorMessage, connect, disconnect, talk };
}
