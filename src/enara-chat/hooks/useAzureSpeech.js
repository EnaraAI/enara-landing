import { useCallback, useRef, useState } from "react";
import { ENARA_API_BASE } from "../config.js";

// Mirrors enara-avatar-adapter's AZURE_CANDIDATE_LANGUAGES — Egyptian
// Arabic and English cover ENARA's actual supported conversation
// languages; Azure's continuous language-ID picks between them per
// utterance, so the visitor doesn't have to pick a mic language up front.
const CANDIDATE_LANGUAGES = ["en-US", "ar-EG"];

async function fetchSpeechToken() {
  const response = await fetch(`${ENARA_API_BASE}/speech/token`, { method: "POST" });
  if (response.status === 503) {
    const err = new Error("Azure Speech isn't configured in this environment.");
    err.code = "AZURE_SPEECH_NOT_CONFIGURED";
    throw err;
  }
  if (!response.ok) throw new Error(`Speech token request failed with status ${response.status}`);
  return response.json(); // { token, region, expiresInSeconds }
}

/**
 * Browser-mic speech-to-text via Azure Speech, replacing the Web Speech
 * API (window.SpeechRecognition) this previously used. The Web Speech API
 * sends audio to Google's own recognition service to transcribe it, which
 * privacy-focused browsers (Brave Shields, by default) block outright as a
 * tracker — a real, recurring failure for visitors on those browsers.
 * Azure STT instead streams mic audio directly from the browser to Azure
 * using a short-lived token issued by our own backend (see
 * server/src/services/azureSpeechService.js); no audio or subscription key
 * ever passes through our backend, and it isn't subject to that block.
 *
 * One recognizer per `listen()` call (single-utterance, like the old
 * SpeechRecognition flow) rather than continuous recognition, so the mic
 * button's start/stop behavior stays the same as before.
 */
export function useAzureSpeech() {
  const [status, setStatus] = useState("idle"); // idle | listening | error | unavailable
  const recognizerRef = useRef(null);

  const cancel = useCallback(() => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.close();
      } catch {
        // already closed/closing — nothing to do
      }
      recognizerRef.current = null;
    }
    setStatus("idle");
  }, []);

  const listen = useCallback(() => {
    if (recognizerRef.current) {
      cancel();
      return Promise.resolve({ transcript: null, error: "aborted" });
    }

    setStatus("listening");

    return new Promise((resolve) => {
      (async () => {
        let SpeechSDK;
        let recognizer;
        try {
          const [tokenInfo, sdkModule] = await Promise.all([
            fetchSpeechToken(),
            import("microsoft-cognitiveservices-speech-sdk"),
          ]);
          SpeechSDK = sdkModule;

          const speechConfig = SpeechSDK.SpeechConfig.fromAuthorizationToken(tokenInfo.token, tokenInfo.region);
          const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
          const autoDetectConfig = SpeechSDK.AutoDetectSourceLanguageConfig.fromLanguages(CANDIDATE_LANGUAGES);
          recognizer = SpeechSDK.SpeechRecognizer.FromConfig(speechConfig, autoDetectConfig, audioConfig);
          recognizerRef.current = recognizer;
        } catch (err) {
          recognizerRef.current = null;
          if (err?.code === "AZURE_SPEECH_NOT_CONFIGURED") {
            setStatus("unavailable");
            resolve({ transcript: null, error: "unavailable" });
          } else {
            setStatus("error");
            resolve({ transcript: null, error: "network" });
          }
          return;
        }

        recognizer.recognizeOnceAsync(
          (result) => {
            recognizer.close();
            if (recognizerRef.current === recognizer) recognizerRef.current = null;

            switch (result.reason) {
              case SpeechSDK.ResultReason.RecognizedSpeech:
                setStatus("idle");
                resolve({ transcript: result.text, error: null });
                break;
              case SpeechSDK.ResultReason.NoMatch:
                setStatus("idle");
                resolve({ transcript: null, error: "no-speech" });
                break;
              case SpeechSDK.ResultReason.Canceled: {
                const cancellation = SpeechSDK.CancellationDetails.fromResult(result);
                const isPermissionIssue = /permission|notallowed|microphone/i.test(cancellation.errorDetails || "");
                setStatus("error");
                resolve({ transcript: null, error: isPermissionIssue ? "not-allowed" : "network" });
                break;
              }
              default:
                setStatus("error");
                resolve({ transcript: null, error: "recognition-failed" });
            }
          },
          () => {
            recognizer.close();
            if (recognizerRef.current === recognizer) recognizerRef.current = null;
            setStatus("error");
            resolve({ transcript: null, error: "network" });
          }
        );
      })();
    });
  }, [cancel]);

  return { status, listen, cancel };
}
