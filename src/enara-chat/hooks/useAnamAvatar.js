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

// Client-side fallbacks; the server sends the real values with each session.
const DEFAULT_MAX_CALL_SECONDS = 180;
const DEFAULT_IDLE_SECONDS = 30;

export const LIVE_CALL_LIMIT_CODES = [
  "LIVE_CALL_MONTHLY_LIMIT",
  "LIVE_CALL_DAILY_LIMIT",
  "LIVE_CALL_EMAIL_LIMIT",
  "LIVE_CALL_IP_LIMIT",
];
export const LIVE_CALL_BUSY = "LIVE_CALL_BUSY";

// Tells the server this tab's call is over so the single live slot frees for
// the next visitor. keepalive lets it finish even while the page unloads.
function reportCallEnded(callId) {
  if (!callId) return;
  fetch(`${ENARA_API_BASE}/avatar/session/end`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callId }),
    keepalive: true,
  }).catch(() => {});
}

/**
 * Manages the Anam avatar session lifecycle on demand. Unlike a chat text
 * exchange (free, hits only our own backend + retrieval), an Anam session
 * is a live, billed WebRTC connection — so this hook never connects on
 * mount. A caller must explicitly call `connect(lead)` with the visitor's
 * email details (the server refuses a session without them and enforces
 * the caps), and `disconnect()` tears the session down immediately.
 * A call also ends on its own after maxCallSeconds, or after idleSeconds
 * with no question asked and nothing being said (see noteActivity()).
 *
 * `issue` explains a non-live state for the UI to word in its own language:
 * unavailable | connectFailed | connectionLost | invalidLead | LIVE_CALL_BUSY
 * | one of LIVE_CALL_LIMIT_CODES | endedTimeLimit | endedIdle.
 */
export function useAnamAvatar(videoElementId) {
  const [state, setState] = useState("disconnected"); // disconnected | connecting | connected | error | unavailable | limited | busy
  const [issue, setIssue] = useState(null);
  const clientSessionIdRef = useRef(getClientSessionId());
  const clientRef = useRef(null);
  const connectingRef = useRef(false);
  // Distinguishes the user pressing "off" from the SDK reporting the
  // connection dropped/never established, so a dropped connection surfaces
  // as an error (and clears clientRef so the toggle can retry) instead of
  // silently reverting to a quiet "off" that looks like nothing happened.
  const intentionalDisconnectRef = useRef(false);
  const limitsRef = useRef({ maxCallSeconds: DEFAULT_MAX_CALL_SECONDS, idleSeconds: DEFAULT_IDLE_SECONDS });
  const callIdRef = useRef(null);
  const maxTimerRef = useRef(null);
  const idleTimerRef = useRef(null);
  const speakingRef = useRef(0);

  const clearTimers = useCallback(() => {
    clearTimeout(maxTimerRef.current);
    clearTimeout(idleTimerRef.current);
    maxTimerRef.current = null;
    idleTimerRef.current = null;
  }, []);

  const endCall = useCallback(() => {
    reportCallEnded(callIdRef.current);
    callIdRef.current = null;
  }, []);

  const disconnect = useCallback((reason) => {
    intentionalDisconnectRef.current = true;
    clearTimers();
    endCall();
    speakingRef.current = 0;
    clientRef.current?.stopStreaming?.();
    clientRef.current = null;
    cachedSpeechSetup = null; // the Azure token (10min TTL) shouldn't outlive the session it was warmed for
    setState("disconnected");
    setIssue(typeof reason === "string" ? reason : null);
  }, [clearTimers, endCall]);

  // Restarts the idle countdown. Called when the visitor asks or types and
  // around everything the avatar says, so a long answer never counts as idle.
  const noteActivity = useCallback(() => {
    if (!clientRef.current) return;
    clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      if (speakingRef.current > 0) return noteActivity();
      disconnect("endedIdle");
    }, limitsRef.current.idleSeconds * 1000);
  }, [disconnect]);

  const connect = useCallback(async (lead) => {
    if (connectingRef.current || clientRef.current) return;
    connectingRef.current = true;
    intentionalDisconnectRef.current = false;
    setState("connecting");
    setIssue(null);

    try {
      const response = await fetch(`${ENARA_API_BASE}/avatar/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientSessionId: clientSessionIdRef.current, ...lead }),
      });

      if (response.status === 503) {
        setState("unavailable");
        setIssue("unavailable");
        return;
      }
      if (response.status === 429 || response.status === 400) {
        const code = await response.json().then((b) => b?.error?.code, () => null);
        if (code === LIVE_CALL_BUSY) {
          setState("busy");
          setIssue(code);
          return;
        }
        if (LIVE_CALL_LIMIT_CODES.includes(code)) {
          setState("limited");
          setIssue(code);
          return;
        }
        if (response.status === 400) {
          setState("error");
          setIssue("invalidLead");
          return;
        }
      }
      if (!response.ok) throw new Error(`Session request failed with status ${response.status}`);

      const { sessionToken, callId, maxCallSeconds, idleSeconds } = await response.json();
      callIdRef.current = callId || null;
      limitsRef.current = {
        maxCallSeconds: maxCallSeconds || DEFAULT_MAX_CALL_SECONDS,
        idleSeconds: idleSeconds || DEFAULT_IDLE_SECONDS,
      };
      const client = createClient(sessionToken, { disableInputAudio: true });
      clientRef.current = client;

      client.addListener(AnamEvent.CONNECTION_ESTABLISHED, () => {
        setState("connected");
        // The server also tells Anam to end the session at this length.
        clearTimeout(maxTimerRef.current);
        maxTimerRef.current = setTimeout(() => disconnect("endedTimeLimit"), limitsRef.current.maxCallSeconds * 1000);
        noteActivity();
      });
      // Fires as the avatar's speech streams, so a long answer keeps the call alive.
      client.addListener(AnamEvent.MESSAGE_STREAM_EVENT_RECEIVED, () => noteActivity());
      client.addListener(AnamEvent.CONNECTION_CLOSED, () => {
        clientRef.current = null;
        clearTimers();
        endCall();
        if (intentionalDisconnectRef.current) return;
        setState("error");
        setIssue("connectionLost");
      });

      await client.streamToVideoElement(videoElementId);
      prewarmSpeechSetup();
    } catch {
      clearTimers();
      endCall();
      setState("error");
      setIssue("connectFailed");
      clientRef.current = null;
    } finally {
      connectingRef.current = false;
    }
  }, [videoElementId, disconnect, noteActivity, clearTimers, endCall]);

  // `speech` (optional {language, voice}) selects Azure passthrough so the
  // avatar's lips sync to the real Azure audio; without it, or if Azure
  // synthesis fails, this falls back to Anam's own built-in voice so the
  // avatar never just goes silent.
  const talk = useCallback(async (text, speech) => {
    if (!clientRef.current || state !== "connected" || !text) return;
    const client = clientRef.current;
    speakingRef.current += 1;
    noteActivity();

    try {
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
    } finally {
      // talk() resolves once the text is handed over, not when the avatar is
      // done saying it, so hold the "speaking" flag for a rough spoken length.
      const estimatedSpeechMs = Math.min(60_000, text.length * 70);
      setTimeout(() => {
        speakingRef.current = Math.max(0, speakingRef.current - 1);
        noteActivity();
      }, estimatedSpeechMs);
    }
  }, [state, noteActivity]);

  // Closing or leaving the tab mid-call frees the live slot right away.
  useEffect(() => {
    const onPageHide = () => endCall();
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, [endCall]);

  useEffect(() => () => disconnect(), [disconnect]);

  return { state, issue, connect, disconnect, talk, noteActivity };
}
