// Deterministic conversational-management intent detection. Pure pattern
// matching — no model call. Checked before knowledge retrieval runs.
//
// Every pattern below is fully anchored (^...$, modulo optional leading
// "please"/trailing punctuation) rather than a bare substring match. This
// matters: a substring match on a word like "help" or "repeat" would
// hijack real knowledge questions that happen to contain that word — e.g.
// "How does ENARA help with fragmented educational systems?" (a real,
// approved question) — into the static help/repeat template instead of
// retrieval. These control intents are meant to catch short standalone
// commands a user types after getting an answer, not any sentence that
// happens to contain the word.

function anchored(alternatives) {
  return new RegExp(
    `^(?:please\\s+|can\\s+you\\s+|could\\s+you\\s+)?(?:${alternatives.join("|")})(?:\\s+please)?[\\s.!?]*$`,
    "i"
  );
}

const PATTERNS = {
  greeting: /^(hi|hello|hey|marhaba|ahlan|salam|assalamu alaikum|السلام عليكم|اهلا|أهلا|هاي)[\s.!?]*$/i,
  thanks: /^(thanks|thank you|thx|شكرا|شكراً|متشكر|tislam|mashkoor|10x)[\s.!?]*$/i,
  goodbye: /^(bye|goodbye|see you|ma3a el salama|مع السلامة|باي|salam)[\s.!?]*$/i,
  help: anchored(["help", "what can you do", "how do i use (?:you|this|it|enara)", "كيف استخدم", "مساعدة", "ساعدني"]),
  repeat: anchored(["repeat( that)?", "say that again", "again", "كرر", "اعد", "tany", "كمان مرة", "one more time"]),
  explainMore: anchored(["explain more", "more detail", "tell me more", "elaborate", "زود التفاصيل", "اشرح اكتر", "فصل اكتر"]),
  shorten: anchored(["make it shorter", "shorter", "tl;?dr", "briefly", "اختصر", "بالمختصر", "قصرها"]),
  switchToArabic: anchored(["say it in arabic", "in arabic", "بالعربي", "قوليها بالعربي", "قولها عربي"]),
  switchToEnglish: anchored(["say it in english", "in english", "بالانجليزي", "قولها انجليزي"]),
  switchToArabizi: anchored(["say it in arabizi", "in arabizi", "بالعربيزي"]),
};

/**
 * Returns a conversation-management intent name, or null if the message
 * looks like a genuine knowledge question (which should go to retrieval).
 * Order matters: more specific control intents are checked before the
 * catch-alls.
 */
export function detectConversationIntent(rawMessage) {
  const text = rawMessage.trim();
  if (text.length === 0) return null;

  for (const [intent, pattern] of Object.entries(PATTERNS)) {
    if (pattern.test(text)) return intent;
  }
  return null;
}
