// In-memory, bounded, TTL-expiring conversation state. Deliberately not a
// database — conversation state here is a small deterministic scratchpad
// (last knowledge id / intent / language / recent ids), never a growing
// transcript, and never persisted beyond process lifetime.

const MAX_RECENT_IDS = 5;
const CONVERSATION_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MAX_CONVERSATIONS = 5000; // hard ceiling to bound memory use

const conversations = new Map();

function emptyState(conversationId) {
  return {
    conversationId,
    lastKnowledgeId: undefined,
    lastIntent: undefined,
    lastLanguage: undefined,
    lastAnswerVariant: undefined,
    recentKnowledgeIds: [],
    updatedAt: Date.now(),
  };
}

function evictExpired() {
  const now = Date.now();
  for (const [id, state] of conversations.entries()) {
    if (now - state.updatedAt > CONVERSATION_TTL_MS) conversations.delete(id);
  }
}

export function getOrCreateConversation(conversationId) {
  evictExpired();

  if (!conversations.has(conversationId)) {
    if (conversations.size >= MAX_CONVERSATIONS) {
      // Evict the oldest entry rather than growing unbounded.
      const oldestId = [...conversations.entries()].sort((a, b) => a[1].updatedAt - b[1].updatedAt)[0]?.[0];
      if (oldestId) conversations.delete(oldestId);
    }
    conversations.set(conversationId, emptyState(conversationId));
  }

  return conversations.get(conversationId);
}

export function updateConversation(conversationId, patch) {
  const state = getOrCreateConversation(conversationId);
  Object.assign(state, patch, { updatedAt: Date.now() });

  if (patch.lastKnowledgeId) {
    state.recentKnowledgeIds = [
      patch.lastKnowledgeId,
      ...state.recentKnowledgeIds.filter((id) => id !== patch.lastKnowledgeId),
    ].slice(0, MAX_RECENT_IDS);
  }

  return state;
}

// Test-only helper to reset module state between test files.
export function _resetAllConversations() {
  conversations.clear();
}
