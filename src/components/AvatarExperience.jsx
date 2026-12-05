import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import Container from "./ui/Container.jsx";
import SectionHeading from "./ui/SectionHeading.jsx";
import Aperture from "./ui/Aperture.jsx";
import { avatarSection } from "../data/content.js";
import AvatarStage from "../enara-chat/components/AvatarStage.jsx";
import { useEnaraChat } from "../enara-chat/hooks/useEnaraChat.js";
import { useAzureSpeech } from "../enara-chat/hooks/useAzureSpeech.js";
import { STARTER_QUESTIONS } from "../enara-chat/hooks/useStarterQuestions.js";

// This is the one live ENARA tutor widget on the page. Text questions
// always hit the real retrieval backend (cheap, no avatar involved). The
// Anam avatar (AvatarStage) is opt-in and only speaks an answer when the
// visitor has turned it on — connecting Anam is a billed session, so it
// never starts just because someone typed a question. Voice INPUT is Azure
// Speech STT (see useAzureSpeech.js) — not the browser's native Web Speech
// API, which privacy-focused browsers like Brave block by default because
// it phones home to Google. Voice OUTPUT is Azure TTS piped through Anam's
// lip-sync when the avatar is live (see useAnamAvatar.js), or the free
// native speechSynthesis fallback when it isn't — either way it only runs
// when something is actually listening.

const MIC_ERROR_NOTICE = {
  "not-allowed": "Microphone access is blocked. Allow the mic permission for this site and try again.",
  "no-speech": "Didn't catch that — try again, or type your question instead.",
  unavailable: "Voice input isn't configured in this environment yet. Typing still works.",
  network: "Voice recognition couldn't reach its recognition service. Check your connection — typing still works.",
  "recognition-failed": "Couldn't hear that clearly — try again, or type your question instead.",
  aborted: "Voice input was interrupted — try again.",
};

export default function AvatarExperience() {
  const { messages, status, error, sendMessage } = useEnaraChat();
  const { status: azureMicStatus, listen, cancel: cancelListening } = useAzureSpeech();
  const [input, setInput] = useState("");
  const [voiceOut, setVoiceOut] = useState(false);
  const [micNotice, setMicNotice] = useState("");
  const timeoutRef = useRef(null);
  const logRef = useRef(null);
  const avatarRef = useRef(null);

  const speechSynthesisSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      cancelListening();
      if (speechSynthesisSupported) window.speechSynthesis.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, status]);

  async function ask(question) {
    const trimmed = question.trim();
    if (!trimmed || status === "sending") return;
    const avatarLive = avatarRef.current?.isConnected;
    // Only ask the backend for the speech payload (which costs an Azure
    // TTS call) when something is actually going to speak it.
    const responseMode = avatarLive || voiceOut ? "text_and_voice" : "text";
    const result = await sendMessage(trimmed, { responseMode });
    if (!result) return;

    // Prefer the live avatar lip-synced to real Azure audio; only fall
    // back to browser TTS when the avatar isn't connected, so the answer
    // is never spoken twice.
    if (avatarLive) {
      // result.speech.text is already the TTS-safe variant (e.g. Arabic
      // script instead of Arabizi's literal digits) — result.answer is
      // only what's shown on screen, never what should be spoken.
      avatarRef.current.talk(result.speech?.text || result.answer, result.speech);
    } else if (voiceOut && speechSynthesisSupported) {
      const utterance = new SpeechSynthesisUtterance(result.speech?.text || result.answer);
      if (result.speech?.language) utterance.lang = result.speech.language;
      utterance.rate = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  }

  function handleSend(e) {
    e?.preventDefault();
    const question = input.trim();
    if (!question) return;
    setInput("");
    ask(question);
  }

  async function handleMic() {
    if (azureMicStatus === "listening") {
      cancelListening();
      return;
    }

    setMicNotice("");
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    const { transcript, error: micError } = await listen();

    if (transcript) {
      ask(transcript);
      return;
    }
    if (!micError || micError === "aborted") return; // user-initiated stop — no notice needed

    console.error("[enara] speech recognition error:", micError);
    setMicNotice(MIC_ERROR_NOTICE[micError] || "Couldn't hear that clearly — try typing your question instead.");
    timeoutRef.current = setTimeout(() => setMicNotice(""), 6000);
  }

  return (
    <section id="avatar" className="relative overflow-hidden bg-ink py-20 sm:py-28">
      <Aperture className="pointer-events-none absolute -left-32 top-10 h-[500px] w-[500px] text-white" opacity={0.04} />
      <Container className="relative">
        <SectionHeading eyebrow={avatarSection.eyebrow} heading={avatarSection.heading} body={avatarSection.body} onDark />

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-5">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-card border border-white/10 bg-white/[0.04]">
              <AvatarStage ref={avatarRef} />

              <div className="flex items-center justify-center gap-3 border-t border-white/10 p-4">
                <button
                  type="button"
                  onClick={handleMic}
                  aria-pressed={azureMicStatus === "listening"}
                  aria-label={azureMicStatus === "listening" ? "Stop listening" : "Ask a question by voice"}
                  className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                    azureMicStatus === "listening" ? "bg-accent text-white" : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {azureMicStatus === "listening" ? (
                    <Mic className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <MicOff className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!speechSynthesisSupported) return;
                    if (voiceOut) window.speechSynthesis.cancel();
                    setVoiceOut((v) => !v);
                  }}
                  aria-pressed={voiceOut}
                  aria-label={voiceOut ? "Turn off spoken responses" : "Turn on spoken responses"}
                  disabled={!speechSynthesisSupported}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {voiceOut ? <Volume2 className="h-5 w-5" aria-hidden="true" /> : <VolumeX className="h-5 w-5" aria-hidden="true" />}
                </button>

                {status === "sending" && <Loader2 className="h-5 w-5 animate-spin text-white/70" aria-hidden="true" />}
              </div>
            </div>

            {micNotice && (
              <p role="status" className="mx-auto mt-4 max-w-sm text-center text-xs text-amber-300">
                {micNotice}
              </p>
            )}
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="flex h-full flex-col rounded-card border border-white/10 bg-white/[0.04]">
              <div
                ref={logRef}
                role="log"
                aria-live="polite"
                aria-label="Conversation with the Enara AI tutor"
                className="flex max-h-80 min-h-[220px] flex-col gap-3 overflow-y-auto p-5"
              >
                {messages.length === 0 && (
                  <div className="max-w-[85%] rounded-card rounded-tl-none border border-white/10 bg-white/5 px-4 py-3 text-sm leading-relaxed text-white/90">
                    Hi, I'm the Enara tutor. Ask me a question below.
                  </div>
                )}
                {messages.map((message, index) => (
                  <div key={index} className={message.role === "user" ? "ml-auto max-w-[85%]" : "max-w-[85%]"}>
                    <div
                      dir="auto"
                      className={`rounded-card px-4 py-3 text-sm leading-relaxed ${
                        message.role === "user"
                          ? "rounded-tr-none bg-primary text-white"
                          : "rounded-tl-none border border-white/10 bg-white/5 text-white/90"
                      }`}
                    >
                      {message.text}
                    </div>
                    {message.suggestedQuestions?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {message.suggestedQuestions.map((q) => (
                          <button
                            key={q.knowledgeId}
                            type="button"
                            onClick={() => ask(q.question)}
                            disabled={status === "sending"}
                            className="min-h-[36px] rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-accent hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {q.question}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {status === "sending" && (
                  <div className="flex items-center gap-1.5 rounded-card rounded-tl-none border border-white/10 bg-white/5 px-4 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60 [animation-delay:0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60 [animation-delay:0.3s]" />
                  </div>
                )}
                {error && <p role="alert" className="text-xs font-semibold text-red-400">{error}</p>}
              </div>

              <div className="border-t border-white/10 p-4">
                <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wide text-white/40">
                  Try asking
                </p>
                <div className="mb-4 flex flex-wrap gap-2">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => ask(q)}
                      disabled={status === "sending"}
                      className="min-h-[44px] rounded-full border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-white/80 transition-colors hover:border-accent hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <label htmlFor="avatar-question" className="sr-only">
                    Type a question for the Enara tutor
                  </label>
                  <input
                    id="avatar-question"
                    type="text"
                    dir="auto"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your question…"
                    className="min-h-[44px] flex-1 rounded border border-white/15 bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  />
                  <button
                    type="submit"
                    aria-label="Send question"
                    disabled={!input.trim() || status === "sending"}
                    className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded bg-primary text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
