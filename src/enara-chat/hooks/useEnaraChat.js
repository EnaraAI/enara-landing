import { useCallback, useRef, useState } from "react";
import { ENARA_API_BASE } from "../config.js";

const CONVERSATION_STORAGE_KEY = "enara-chat-conversation-id";

function getOrCreateConversationId() {
  try {
    const existing = sessionStorage.getItem(CONVERSATION_STORAGE_KEY);
    if (existing) return existing;
    const created = crypto.randomUUID();
    sessionStorage.setItem(CONVERSATION_STORAGE_KEY, created);
    return created;
  } catch {
    // sessionStorage unavailable (private mode, etc.) — fall back to an
    // in-memory id for this page load only.
    return crypto.randomUUID();
  }
}

/**
 * Talks to POST /api/enara/chat. A newer message always cancels any
 * in-flight request for the same conversation via AbortController, so a
 * slow stale response can never overwrite a fresher answer on screen.
 */
export function useEnaraChat() {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | sending | error
  const [error, setError] = useState(null);
  const conversationIdRef = useRef(getOrCreateConversationId());
  const abortControllerRef = useRef(null);

  const sendMessage = useCallback(async (text, { preferredLanguage = "auto", responseMode = "text" } = {}) => {
    const trimmed = text.trim();
    if (!trimmed) return null;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setStatus("sending");
    setError(null);

    try {
      const response = await fetch(`${ENARA_API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          conversationId: conversationIdRef.current,
          preferredLanguage,
          responseMode,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error?.message || `Request failed with status ${response.status}`);
      }

      const data = await response.json();
      if (data.conversationId) conversationIdRef.current = data.conversationId;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer,
          confidenceLevel: data.confidenceLevel,
          suggestedQuestions: data.suggestedQuestions || [],
          speech: data.speech || null,
        },
      ]);
      setStatus("idle");
      return data;
    } catch (err) {
      if (err.name === "AbortError") return null; // superseded by a newer message
      setStatus("error");
      setError("Couldn't reach the ENARA assistant. Please try again.");
      return null;
    }
  }, []);

  return { messages, status, error, sendMessage, conversationId: conversationIdRef.current };
}
