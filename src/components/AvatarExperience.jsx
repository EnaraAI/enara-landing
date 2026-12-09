import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import { Link } from "../router.jsx";
import Container from "./ui/Container.jsx";
import SectionHeading from "./ui/SectionHeading.jsx";
import { useContent } from "../data/index.js";
import AvatarStage from "../enara-chat/components/AvatarStage.jsx";
import { useEnaraChat } from "../enara-chat/hooks/useEnaraChat.js";
import { useAzureSpeech } from "../enara-chat/hooks/useAzureSpeech.js";
import { LIVE_CALL_BUSY, LIVE_CALL_LIMIT_CODES } from "../enara-chat/hooks/useAnamAvatar.js";

// The live avatar call opens only after the visitor leaves an email (the
// server enforces this and the caps too). The email is remembered for this
// tab only, so a second call in the same tab doesn't ask again.
const LEAD_STORAGE_KEY = "enara-live-call-lead";
const CALL_MINUTES = 3;
const IDLE_SECONDS = 30;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readStoredLead() {
  try {
    const lead = JSON.parse(sessionStorage.getItem(LEAD_STORAGE_KEY) || "null");
    return lead && typeof lead.email === "string" && EMAIL_PATTERN.test(lead.email) ? lead : null;
  } catch {
    return null;
  }
}

function storeLead(lead) {
  try {
    if (lead) sessionStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(lead));
    else sessionStorage.removeItem(LEAD_STORAGE_KEY);
  } catch {
    // Private mode or blocked storage: the form simply asks again next time.
  }
}

const fill = (text) => text.replace("{minutes}", CALL_MINUTES).replace("{seconds}", IDLE_SECONDS);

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

export default function AvatarExperience() {
  const { avatarSection, ui, lang } = useContent();
  const t = ui.avatar;
  const lc = avatarSection.liveCall;
  const { messages, status, error, sendMessage } = useEnaraChat();
  const { status: azureMicStatus, listen, cancel: cancelListening } = useAzureSpeech();
  const [input, setInput] = useState("");
  const [voiceOut, setVoiceOut] = useState(false);
  const [micNotice, setMicNotice] = useState("");
  const timeoutRef = useRef(null);
  const logRef = useRef(null);
  const avatarRef = useRef(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [gateEmail, setGateEmail] = useState("");
  const [gateOrg, setGateOrg] = useState("");
  const [gateConsent, setGateConsent] = useState(false);
  const [gateError, setGateError] = useState("");
  const [avatarStatus, setAvatarStatus] = useState({ state: "disconnected", issue: null });
  const emailInputRef = useRef(null);

  const handleAvatarStatus = useCallback((next) => {
    setAvatarStatus(next);
    if (next.issue === "invalidLead") storeLead(null);
  }, []);

  function startCall(lead) {
    avatarRef.current?.connect({ email: lead.email, org: lead.org || "", consent: true, language: lang === "ar" ? "ar" : "en" });
  }

  function handleTurnOn() {
    const stored = readStoredLead();
    if (stored) {
      startCall(stored);
      return;
    }
    setGateError("");
    setGateOpen(true);
  }

  function handleGateSubmit(e) {
    e.preventDefault();
    const email = gateEmail.trim();
    if (!EMAIL_PATTERN.test(email)) {
      setGateError(lc.invalidEmail);
      emailInputRef.current?.focus();
      return;
    }
    if (!gateConsent) {
      setGateError(lc.consentRequired);
      return;
    }
    const lead = { email, org: gateOrg.trim() };
    storeLead(lead);
    setGateOpen(false);
    setGateError("");
    startCall(lead);
  }

  useEffect(() => {
    if (gateOpen) emailInputRef.current?.focus();
  }, [gateOpen]);

  const issue = avatarStatus.issue;
  const capReached = LIVE_CALL_LIMIT_CODES.includes(issue);
  const callNotice = capReached || issue === LIVE_CALL_BUSY || issue === "endedTimeLimit" || issue === "endedIdle" ? issue : null;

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
    if (avatarLive) avatarRef.current.noteActivity();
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
    setMicNotice(t.micErrors[micError] || t.micErrors.fallback);
    timeoutRef.current = setTimeout(() => setMicNotice(""), 6000);
  }

  return (
    <section id="avatar" className="scroll-mt-20 bg-white pb-24 sm:pb-32">
      <Container className="max-w-[1360px]">
        <div className="rounded-panel bg-navy px-5 py-14 sm:rounded-stage sm:px-12 sm:py-20">
        <SectionHeading eyebrow={avatarSection.eyebrow} heading={avatarSection.heading} body={avatarSection.body} onDark />

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-5">
            <div className="relative mx-auto max-w-sm overflow-hidden rounded-card border border-white/10 bg-white/[0.04]">
              <AvatarStage ref={avatarRef} onTurnOn={handleTurnOn} onStatus={handleAvatarStatus} />

              {gateOpen && (
                <form
                  onSubmit={handleGateSubmit}
                  noValidate
                  aria-labelledby="live-call-gate-title"
                  className="space-y-3 border-t border-white/10 p-4 text-start"
                >
                  <div>
                    <h3 id="live-call-gate-title" className="text-sm font-semibold text-white">{lc.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-white/60">{lc.intro}</p>
                  </div>
                  <div>
                    <label htmlFor="live-call-email" className="mb-1 block text-xs font-semibold text-white/80">
                      {lc.emailLabel}
                    </label>
                    <input
                      ref={emailInputRef}
                      id="live-call-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      dir="ltr"
                      required
                      value={gateEmail}
                      onChange={(e) => setGateEmail(e.target.value)}
                      placeholder={lc.emailPlaceholder}
                      aria-invalid={gateError === lc.invalidEmail}
                      className="min-h-[44px] w-full rounded border border-white/15 bg-transparent px-3 py-2 text-base text-white placeholder:text-white/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent sm:text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="live-call-org" className="mb-1 block text-xs font-semibold text-white/80">
                      {lc.orgLabel}
                    </label>
                    <input
                      id="live-call-org"
                      type="text"
                      autoComplete="organization"
                      dir="auto"
                      maxLength={200}
                      value={gateOrg}
                      onChange={(e) => setGateOrg(e.target.value)}
                      placeholder={lc.orgPlaceholder}
                      className="min-h-[44px] w-full rounded border border-white/15 bg-transparent px-3 py-2 text-base text-white placeholder:text-white/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent sm:text-sm"
                    />
                  </div>
                  <label className="flex items-start gap-2.5 text-xs leading-relaxed text-white/80">
                    <input
                      type="checkbox"
                      checked={gateConsent}
                      onChange={(e) => setGateConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 flex-shrink-0 accent-primary"
                    />
                    <span>{lc.consent}</span>
                  </label>
                  <p className="text-[11px] leading-relaxed text-white/45">{fill(lc.limitsNote)}</p>
                  {gateError && (
                    <p role="alert" className="text-xs font-semibold text-red-400">{gateError}</p>
                  )}
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="min-h-[44px] flex-1 rounded bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
                    >
                      {lc.submit}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGateOpen(false)}
                      className="min-h-[44px] rounded border border-white/15 px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:border-white/40 hover:text-white"
                    >
                      {lc.cancel}
                    </button>
                  </div>
                </form>
              )}

              {callNotice && !gateOpen && (
                <div role="status" className="border-t border-white/10 p-4 text-sm leading-relaxed text-white/85">
                  <p className="font-semibold text-amber-300">{fill(lc.issues[callNotice])}</p>
                  {(capReached || callNotice === "endedTimeLimit") && (
                    <p className="mt-1 text-white/70">
                      {lc.useText}{" "}
                      <Link to="/demo" className="font-semibold text-white underline underline-offset-2 hover:text-accent">
                        {lc.bookDemo}
                      </Link>
                      .
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-center gap-3 border-t border-white/10 p-4">
                <button
                  type="button"
                  onClick={handleMic}
                  aria-pressed={azureMicStatus === "listening"}
                  aria-label={azureMicStatus === "listening" ? t.micStop : t.micStart}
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
                  aria-label={voiceOut ? t.voiceOff : t.voiceOn}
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
                aria-label={t.logLabel}
                className="flex max-h-80 min-h-[220px] flex-col gap-3 overflow-y-auto p-5"
              >
                {messages.length === 0 && (
                  <div className="max-w-[85%] rounded-card rounded-ss-none border border-white/10 bg-white/5 px-4 py-3 text-sm leading-relaxed text-white/90">
                    {t.greeting}
                  </div>
                )}
                {messages.map((message, index) => (
                  <div key={index} className={message.role === "user" ? "ms-auto max-w-[85%]" : "max-w-[85%]"}>
                    <div
                      dir="auto"
                      className={`rounded-card px-4 py-3 text-sm leading-relaxed ${
                        message.role === "user"
                          ? "rounded-se-none bg-primary text-white"
                          : "rounded-ss-none border border-white/10 bg-white/5 text-white/90"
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
                  <div className="flex items-center gap-1.5 rounded-card rounded-ss-none border border-white/10 bg-white/5 px-4 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60 [animation-delay:0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/60 [animation-delay:0.3s]" />
                  </div>
                )}
                {error && <p role="alert" className="text-xs font-semibold text-red-400">{error}</p>}
              </div>

              <div className="border-t border-white/10 p-4">
                <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wide text-white/40">
                  {t.tryAsking}
                </p>
                <div className="mb-4 flex flex-wrap gap-2">
                  {t.starters.map((q) => (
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
                    {t.inputLabel}
                  </label>
                  <input
                    id="avatar-question"
                    type="text"
                    dir="auto"
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      avatarRef.current?.noteActivity();
                    }}
                    placeholder={t.placeholder}
                    className="min-h-[44px] min-w-0 flex-1 rounded border border-white/15 bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  />
                  <button
                    type="submit"
                    aria-label={t.send}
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
        </div>
      </Container>
    </section>
  );
}
