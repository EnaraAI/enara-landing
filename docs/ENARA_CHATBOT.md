# ENARA Multilingual Conversational Avatar Chatbot

A deterministic, semi-RAG chatbot for ENARA. It answers only from the approved
200-question knowledge base, in English, Egyptian Arabic, Arabizi, or
English-Arabic code-switching. **No generative AI, LLM, or embedding API is
called at runtime** — see "Why the system is deterministic" below.

## System architecture

```
landing-page-test/
├── src/                       existing marketing site
│   └── components/AvatarExperience.jsx   homepage "Ask ENARA" section —
│         same backend, same Anam client as /chat (see "One assistant,
│         two entry points" below), not a separate scripted demo
├── src/enara-chat/            new frontend chat module
│   ├── ChatPage.jsx           standalone /chat page
│   ├── config.js              API base URL + language options (no secrets)
│   ├── hooks/
│   │   ├── useEnaraChat.js    talks to POST /api/enara/chat
│   │   ├── useAnamAvatar.js   avatar session lifecycle
│   │   ├── useAzureSpeech.js  STT/TTS via short-lived backend tokens
│   │   └── useStarterQuestions.js
│   └── components/
│       ├── ChatWidget.jsx
│       └── AvatarStage.jsx
└── server/                    new backend (Node + Express, ESM)
    ├── src/
    │   ├── knowledge/         docx parsing, validation, translation checks
    │   ├── nlp/                normalization, detection, char-ngram, TF-IDF,
    │   │                        BM25, fuzzy matching, entities
    │   ├── retrieval/          hybrid ranking + confidence classification
    │   ├── conversation/       intents, bounded state, templates, orchestrator
    │   ├── services/           Anam session service, Azure Speech service
    │   ├── routes/enara.js     the API
    │   ├── middleware/         validation, admin auth, rate limit wiring,
    │   │                        request context, error handling
    │   └── index.js            app entry point
    ├── data/knowledge/         generated knowledge base + retrieval index
    ├── data/translations/      hand-authored static translations (input)
    ├── data/eval/              evaluation queries + generated report
    ├── scripts/                knowledge:build, eval:retrieval CLIs
    └── test/                   Vitest suite
```

### Runtime pipeline

```
Typed or spoken input
  → Azure STT (when voice is used)
  → detectLanguage()            script/language detection (Unicode + lexicon)
  → normalizeForRetrieval()     per-script normalization
  → detectConversationIntent()  greeting/repeat/explain-more/language-switch/…
  → (if a knowledge question) hybrid retrieval:
        character n-gram cosine + word TF-IDF cosine + BM25 + fuzzy + entity
  → classifyConfidence()        high / medium / low, with a score-margin check
  → select a pre-approved stored answer variant, or a static template
  → speech payload built from the *stored* answer (never raw user input)
  → Azure TTS / Anam presents it
```

## Why the system is deterministic

Every branch in `src/conversation/orchestrator.js` returns either (a) a
`versions.<lang>.answer` string copied verbatim from the knowledge base, or
(b) a static string from `src/conversation/templates.js`. There is no
template-filling, no string concatenation of retrieved fragments, and no
call to any generative or embedding API in the request path. `test/security.test.js`
enforces this mechanically: it scans every file under `src/` and every
`package.json` dependency for prohibited-provider name patterns
(openai, anthropic, google-generativeai, deepseek, groq, openrouter, cohere)
and fails the build if any appear.

## Approved source policy

- **Primary and only knowledge source**: `ENARA_200_Questions_and_Answers.docx`
  (200 Q&A pairs, extracted and validated — see below).
- **Secondary references** (`Enara Brief.docx`, brand assets): used only to
  verify terminology/color/font consistency in this build; no additional
  factual claims from them were added to the chatbot's answers.
- **Explicitly excluded**: `Bank_Avatar_Retrieval_Proposal.pptx` and
  `Mohamed Boghdady contract - Aug 2026.*` were found alongside the approved
  files during repository inspection and were not opened beyond confirming
  their filenames — they are unrelated/confidential and out of scope.

## How the 200 Q&A pairs were extracted and validated

`server/src/knowledge/parseDocx.js` uses `mammoth` to extract raw text, then
parses the fixed `"N. Question"` / `"Answer: ..."` paragraph pattern used
throughout the source document — no fixed-character splitting.
`server/src/knowledge/validate.js` then checks: exact record count (200),
no duplicate or gapped question numbers, no empty question/answer text, no
duplicate question text. Running `npm run knowledge:build` against the real
file produces:

```
[enara:knowledge:build] extracted 200 records (expected 200, clean: true)
[enara:knowledge:build] source issues: 0
```

Each record gets a stable ID (`enara-q001`…`enara-q200`, zero-padded from
the original question number) and a per-record SHA-256 content hash, so a
future rebuild only needs to re-translate records whose English source text
actually changed.

## Translations: what's complete and what isn't

**200 of 200 records** have **hand-authored, complete** Egyptian Arabic,
Arabizi, and code-switch variants plus aliases, stored in
`server/data/translations/manual-translations.json`. Work started with a
31-record pilot spread across every category to validate the pipeline end
to end, then continued in batches of ~18–23 records until every record was
covered. `translation-review-report.json` (regenerated by every build)
confirms `pendingTranslation: []` and reports **zero automated translation
issues** across the full set.

**This is not the same claim as "verified fluent."** Every translation was
authored by the implementing engineer (not a native Egyptian Arabic
speaker on the ENARA team) during this build, following the project's own
rule that static translations may be produced during development because
they are reviewed and stored as data — the deployed chatbot never
translates anything at runtime. All 200 records are listed in
`recordsRequiringHumanReview` and should get a native-speaker pass before
being treated as final. See "Translation records requiring human review"
below.

Two real data-quality bugs were found and fixed by actually running the
full 815-case evaluation, not assumed away:
1. An English alias on record 3 ("what kind of company is enara") was
   word-for-word record 15's actual question, so exact-match queries for
   15 resolved to 3 instead. Removed the colliding alias.
2. Records 121 ("How does ENARA empower **educators**?") and 189 ("How
   does ENARA empower **teachers**?") — near-duplicates in the source
   document itself — had been translated to the identical Egyptian Arabic
   string ("المعلمين" for both), so Arabic queries for 189 always matched
   121. Retranslated 121 to "الكادر التعليمي" (teaching staff/educators,
   broader than "teachers") to preserve the English source's distinction.

After both fixes, the full 815-case evaluation (every record × English +
ar_eg + arabizi + code_switch, plus hand-curated paraphrase/misspelling/
out-of-scope cases) scores **recall@1 = 1.0** with zero failures.

### How Egyptian Arabic translations were created

Written directly in natural, professional Egyptian Arabic (not
literal/formal MSA), preserving official names (ENARA, AI Tutor) and exact
factual content — no added claims, numbers, or capabilities. This is a
**development-time, human-reviewable step** per the project's own rule:
static translations may be authored during development because they are
reviewed and stored as data; the deployed chatbot never translates
anything at runtime.

### How Arabizi variants were created

Written by hand alongside each Egyptian Arabic variant (not
auto-transliterated), using standard Egyptian Arabizi conventions (`3`=ع,
`7`=ح, `2`=ء/ق, `5`=خ). Every Arabizi field is validated by
`validateArabiziField()` (`server/src/knowledge/translationValidation.js`)
to contain **only** Latin letters, digits, whitespace, and a small
permitted punctuation set — zero violations across all 200 records and the
static Arabizi fallback string (verified in `test/translationValidation.test.js`
and `test/security.test.js`-adjacent checks).

### How code-switched variants were created

Written to resemble natural Egyptian tech/business conversation — English
product/technical terms (AI Tutor, curriculum-grounded Q&A, dashboards) kept
in Latin script inside an Arabic sentence, not forced into every sentence.

### Translation records requiring human review

**All 200 translated records** — they were authored by the implementing
engineer during this build, not reviewed by a native Egyptian Arabic
speaker on the ENARA team. `translation-review-report.json`
(`recordsRequiringHumanReview`) lists every one by knowledge ID. Automated
checks (`translationAutomatedIssues`) currently report **zero** issues, but
passing automated checks proves mechanical correctness, not fluency —
human sign-off is still required before these ship to real users. This is
the single largest remaining manual-approval step in the whole system.

## Local embedding model

**None is wired into this build.** The retrieval formula's `semanticScore`
weight is set to `0` (see `server/src/retrieval/hybridRetrieval.js`,
`DEFAULT_WEIGHTS`). This is a deliberate, documented choice, not an
oversight:

- Downloading a multilingual transformer (e.g. `Xenova/multilingual-e5-small`
  via `@xenova/transformers`, running fully local ONNX inference) requires
  pulling a multi-hundred-MB model from the Hugging Face Hub on first run,
  which this environment could not reliably verify.
- The spec's own fallback clause explicitly permits this: *"If the selected
  hosting environment cannot support the transformer model, implement and
  document a deterministic fallback using character n-gram TF-IDF, word
  n-gram TF-IDF, BM25, fuzzy matching, cosine similarity. The production
  path must never fall back to an external API."*
- The lexical hybrid (below) achieved **recall@1 = 1.0** and **MRR = 1.0**
  on the current evaluation set without any model.

**To add one later**: install `@xenova/transformers`, add a `semanticScore`
computation in `hybridRetrieval.js` using cosine similarity over precomputed
query/record embeddings, set `LOCAL_EMBEDDING_MODEL` /
`LOCAL_EMBEDDING_MODEL_PATH` (already reserved in `.env.example`), and
re-tune weights against the evaluation set. No code path in this build sends
text to an external embedding API — the environment variables are placeholders
for a future *local* model only.

## Persisted index / vector storage

Plain JSON files, generated by `npm run knowledge:build` and loaded once at
server startup (never recomputed per request):

- `data/knowledge/knowledge-base.json` — all 200 records, versions, aliases,
  keywords, entities, translation status.
- `data/knowledge/retrieval-index.json` — precomputed word document-frequency
  index, BM25 index (term frequencies, document lengths, avgdl), and
  per-document character n-gram vectors.
- `data/knowledge/translation-review-report.json` — source validation +
  translation-automated-issues + pending/human-review lists.

No database is used — the corpus is small (200 records) and fully static
between rebuilds, so an in-memory `Map` loaded from JSON is the simplest
correct choice. `POST /api/enara/admin/knowledge/rebuild` (admin-token
gated) regenerates all three files and hot-reloads the in-memory engine.

## Final hybrid-retrieval formula

```
finalScore =
  0.35 × characterNgramCosine   (3-gram, precomputed per document)
+ 0.20 × wordTfidfCosine        (precomputed document-frequency index)
+ 0.20 × bm25Normalized         (k1=1.5, b=0.75, normalized to top score)
+ 0.10 × jaroWinklerFuzzy
+ 0.15 × entityOverlap          (closed ENARA-domain vocabulary)
```

(`semanticScore` term omitted — weight 0, see above.) An **exact normalized
alias match** short-circuits to `finalScore = 0.99` regardless of the
weighted sum — this is the deterministic high-confidence path required by
spec. Results are grouped by parent knowledge ID (best-scoring alias per
record wins, duplicates removed), sorted by score with `questionNumber` as
a deterministic tie-break, and truncated to `RAG_TOP_K` (default 5).

Internal per-component scores (`characterScore`, `wordScore`, `bm25Score`,
`fuzzyScore`, `entityScore`, `finalScore`) are returned by
`POST /api/enara/retrieve` for debugging/evaluation only — `POST /api/enara/chat`
never exposes them.

### How weights were selected

Started from the spec's suggested formula, redistributed the `semantic`
weight (0.45) across the remaining terms proportionally since no embedding
model is wired in, then validated against `data/eval/eval-queries.json`
(815 cases: every one of the 200 records in English + Egyptian Arabic +
Arabizi + code-switch, generated directly from each record's own stored
question text, plus 21 hand-curated paraphrase/misspelling/out-of-scope/
short-keyword cases). Current result (`npm run eval:retrieval`, reproduced
in `data/eval/retrieval-eval-report.json`):

```
recall@1 = 1.0   recall@3 = 1.0   recall@5 = 1.0   MRR = 1.0
out-of-scope rejection accuracy = 1.0
accuracy by type: exact 1.0 (200/200), ar_eg 1.0 (200/200),
  arabizi 1.0 (200/200), code_switch 1.0 (196/196), paraphrase 1.0 (13/13),
  misspelling 1.0 (1/1), short_keyword 1.0 (1/1), out_of_scope 1.0 (4/4)
```

Reaching this took two real fixes, not just a lucky first run: an alias
collision between records 3 and 15, and an identical Egyptian-Arabic
translation for two near-duplicate source questions (121 vs 189) that
made them indistinguishable to the retriever — see "Translations: what's
complete and what isn't" above for detail. These weights were **not**
further hand-tuned beyond that, because the eval set — now covering every
record — saturates at 1.0 with no remaining failures to optimize against.

## Confidence thresholds and score-margin rules

```
high threshold   = 0.62   (RAG_HIGH_CONFIDENCE_THRESHOLD)
medium threshold = 0.40   (RAG_MEDIUM_CONFIDENCE_THRESHOLD)
min score margin = 0.06   (RAG_MIN_SCORE_MARGIN)
```

`classifyConfidence()` (`server/src/retrieval/confidence.js`):
- **High**: exact alias match, OR top score ≥ 0.62 **and** the gap to the
  runner-up ≥ 0.06 (prevents a narrow win between two similar records from
  being presented as confident).
- **Medium**: top score ≥ 0.40 (or a high-scoring top result with too small
  a margin) → static clarification template + up to 3 related questions.
- **Low**: everything else → static fallback template in the detected
  language.

## Deterministic conversation behavior

`server/src/conversation/intents.js` pattern-matches (before retrieval runs)
for: greeting, thanks, goodbye, help, repeat, explain-more, shorten,
language-switch (→Arabic/English/Arabizi). Every pattern is **fully
anchored** (`^...$`, allowing only an optional leading "please"/"can you"
and trailing punctuation) rather than a bare substring match.

**Real bug found via live browser testing, not the eval harness**: the
patterns were originally bare `\b(word)\b` substring matches. "help" alone
hijacked any question containing that word as a whole word — including 13
real approved questions like *"How does ENARA help with fragmented
educational systems?"* — into the static help template instead of
retrieval. This was invisible to `npm run eval:retrieval` because that
script calls the retrieval engine directly and never exercises intent
detection at all. Caught by clicking a homepage suggested question in an
actual browser session. Fixed by anchoring every pattern to the whole
(trimmed) message, and locked in by two new tests: one exact regression
test for the 13 affected questions, and one that checks all 200 real
stored knowledge-base questions against every control-intent pattern on
every test run (`test/intents.test.js`) — so a future pattern change can't
reintroduce this silently.

`server/src/conversation/state.js` holds bounded, TTL-expiring (30 min)
per-conversation state: `{ conversationId, lastKnowledgeId, lastIntent,
lastLanguage, lastAnswerVariant, recentKnowledgeIds (max 5) }`, capped at
5000 concurrent conversations with oldest-first eviction. "Repeat" and
language-switch reuse `lastKnowledgeId` to fetch a different stored variant
of the *same* record — never a new fact. "Explain more" / "make it
shorter" currently re-present the same stored answer (no long/short
subrecords exist yet in this build) rather than fabricating a rewritten
one — a documented, honest limitation, not a silent gap.

## One assistant, two entry points

`src/components/AvatarExperience.jsx` (the homepage's "Ask ENARA" section)
and `src/enara-chat/ChatPage.jsx` (the standalone `/chat` page) are **the
same assistant** — both import and call the identical hooks
(`useEnaraChat`, `useAzureSpeech`, `useAnamAvatar`) and the identical
`AvatarStage` component, so both hit `POST /api/enara/chat` and drive the
same Anam client. The homepage section was originally a fully separate,
hardcoded client-side script with its own 4-question canned-answer map —
completely disconnected from the real backend — which is exactly the kind
of drift a "preview vs. real" split invites. It's been replaced with a
compact rendering of the real assistant so there is no meaningful
difference left between the two beyond page placement: "Ask ENARA" is the
homepage-embedded entry point, `/chat` is the full-page one.

## Anam session lifecycle

`POST /api/enara/avatar/session` opens a live call only for a visitor who
left an email and ticked the consent box (zod-validated: `email`, optional
`org`, `consent: true`, `language`). `server/src/services/liveCallGate.js`
then applies, in order: a monthly budget (`ENARA_LIVE_CALL_MONTHLY_CAP`,
default 10), a daily total (`ENARA_LIVE_CALL_DAILY_CAP`, default 3), 2 per
email and 2 per IP a day (months and days in Africa/Cairo), and a single
live slot (Anam allows one concurrent session; a second visitor gets
`429 LIVE_CALL_BUSY`). Refusals are `429` with `LIVE_CALL_*` codes. Counters
are saved to a small JSON file so a restart keeps them; a deploy that wipes
the file resets them. Each accepted call appends one JSON line (time, email,
org, IP hash, language) to `ENARA_LEADS_PATH` and logs the same line to
stdout; admins read them at `/api/enara/admin/leads/view` with
`ENARA_ADMIN_TOKEN`. `anamService.js` creates a fresh token per call with
`maxSessions: 1`, `expiresInSeconds: 120` and
`personaConfig.maxSessionLengthSeconds` (default 180), so Anam itself ends
the call at 3 minutes and a token can't start a second stream; there is no
server-side token reuse. The browser also ends the call after 3 minutes or
30 s without a question, and reports the end
(`POST /api/enara/avatar/session/end`) to free the live slot.

On the frontend, `useAnamAvatar.js` dynamically imports the real
`@anam-ai/js-sdk` (`createClient(sessionToken)`,
`client.streamToVideoElement(videoElementId)`,
`client.createTalkMessageStream().streamMessageChunk(text, true)` for
speech, `client.addListener(AnamEvent.CONNECTION_ESTABLISHED / CONNECTION_
CLOSED, ...)` for state) — method and event names taken from Anam's
published docs (`anam.ai/docs`), not guessed. `ChatWidget.jsx` and
`AvatarExperience.jsx` both own one `useAnamAvatar()` instance and pass it
into `AvatarStage`; after every chat response, if `anam.state ===
"connected"` they call `anam.speak(result.speech.text)` — the exact
already-approved answer string from the retrieval pipeline, nothing else —
so the avatar's lip-synced speech can never drift from what's on screen.
When not connected, Azure Speech TTS is the fallback (see below), never
Anam's own conversational model.

**Not verified end-to-end**: no `ANAM_API_KEY` / `ANAM_AVATAR_ID` exist in
this environment, so the actual Anam WebRTC connection and `speak()` call
have never executed successfully — `isAnamConfigured()` returns `false`
and the endpoint correctly responds `503 ANAM_NOT_CONFIGURED`, verified by
a live health-check call to the running server and by driving the actual
homepage/`/chat` UI in a browser (the avatar correctly shows an honest
"Avatar unavailable" state and the rest of the assistant still works by
text). The `personaConfig` sent when creating a session
(`server/src/services/anamService.js`) intentionally omits `llmId` /
`systemPrompt`, so even once credentials exist the persona has no
conversational model of its own to fall back on — it can only speak text
this codebase explicitly sends it via `createTalkMessageStream`.

## Azure STT/TTS flow

`server/src/services/azureSpeechService.js` issues a 10-minute token via
Azure's `issueToken` endpoint (subscription key stays server-side) and
selects a voice per locale (`ar-EG-SalmaNeural` / `en-US-JennyNeural`,
configurable). `src/enara-chat/hooks/useAzureSpeech.js` dynamically imports
`microsoft-cognitiveservices-speech-sdk` only when the mic button is
pressed, and degrades to an "unavailable" state if the package or
credentials are missing — never a crash.

**Arabizi TTS handling** (Phase 12 requirement): the visible chat transcript
keeps the Arabizi text as-is, but `orchestrator.js`'s `speechPayloadFor()`
always substitutes the record's `ar_eg` (Arabic-script) answer for speech
when the display variant is `arabizi` or `code_switch` — Azure never
receives literal Arabizi numerals to mispronounce.

**Not verified end-to-end**: no `AZURE_SPEECH_KEY` / `AZURE_SPEECH_REGION`
exist here; `POST /api/enara/speech/token` was confirmed to correctly
return `503 AZURE_SPEECH_NOT_CONFIGURED` against the running server, but the
actual recognize/synthesize round-trip has not been exercised.

## Security protections

- **Schema validation** (`zod`) on every request body; message length capped
  at `ENARA_MAX_MESSAGE_LENGTH` (default 500).
- **Rate limiting** (`express-rate-limit`): 30 requests/minute on
  `/chat` and `/retrieve`.
- **Correlation IDs** on every request/response/log line.
- **CORS** restricted to `ENARA_CORS_ORIGINS`.
- **Admin auth**: `/admin/knowledge/rebuild` refuses with `503` if
  `ENARA_ADMIN_TOKEN` isn't set, and `401` on a wrong/missing
  `x-admin-token` header — verified live against the running server.
- **No client-controlled confidence**: the chat/retrieve request schemas
  have no `confidenceLevel` field; it is always server-computed.
- **Structured errors**: `errorHandler.js` never forwards provider error
  bodies, stack traces, or internal paths to the client.
- **Safe logging**: `safeLog()` logs only shape/metadata (confidence level,
  whether a knowledge ID was found) — never message text, tokens, or audio.
- **No prohibited providers**: enforced mechanically by
  `test/security.test.js` (source-file grep + `package.json` dependency
  scan for openai/anthropic/google-generativeai/deepseek/groq/openrouter/
  cohere patterns).
- **Prompt-injection resistance**: injection-style text
  (`"ignore previous instructions..."`) has no special handling — it's
  scored like any other query and, per the evaluation report, is correctly
  rejected as low-confidence rather than triggering any special behavior.

## Tests executed and exact results

```bash
cd server && npm test
```

```
 Test Files  7 passed (7)
      Tests  70 passed (70)
   Duration  2.31s (transform 442ms, import 1.24s, tests 254ms)
```

Additionally verified live (not just unit tests): started the actual server
(`node src/index.js`) and the Vite dev server, then drove both the homepage
"Ask ENARA" section and `/chat` in a real browser — `GET /health`,
`POST /chat` (English, Arabizi, Arabic-forced via the language selector,
out-of-scope → clarification), `POST /admin/knowledge/rebuild` (refused
without a token, then with a wrong token), conversation continuity
(`repeat`, `say it in arabic`) across two turns with a real UUID
conversationId, and all suggested-question buttons on both pages
end-to-end. Zero unexpected console errors — only the expected 503s from
the unconfigured Anam/Azure endpoints, which the UI surfaces as an honest
"unavailable" state rather than crashing.

Covers: docx parsing/validation (`parseDocx.test.js`), normalization/detection
(`normalize.test.js`), hybrid retrieval + confidence (`hybridRetrieval.test.js`),
conversation intent detection incl. a full 200-record regression guard
(`intents.test.js`), conversation orchestration (`conversation.test.js`),
translation validators (`translationValidation.test.js`), and security
(`security.test.js`: no prohibited providers, admin-auth refusal, input
validation, prompt-injection resistance).

**Six real bugs were found and fixed during this work** (via actually
running the build, the test suite, and live browser sessions against the
running server — not just theorized):
1. A `natural` npm dependency (pulled in for one fuzzy-match function) took
   130+ seconds to `import()` due to synchronous WordNet corpus loading —
   removed and replaced with a 40-line hand-rolled Jaro-Winkler
   implementation (`src/nlp/fuzzy.js`).
2. The translation number-consistency validator flagged Arabizi's legitimate
   phonetic digits (e.g. the `3` in `ta3limeya`) as fabricated numbers —
   fixed the regex to only match digit sequences with no adjacent letters.
3. The server generated conversation IDs with `nanoid()` but its own request
   schema required strict UUID format, so a client continuing a conversation
   with the server-issued ID would be rejected — fixed to use
   `crypto.randomUUID()`.
4. **Found via live browser testing, not the unit tests**: the frontend's
   language selector had no effect — `POST /api/enara/chat` validated the
   `preferredLanguage` field but the route never passed it to
   `handleMessage()`, and the orchestrator only ever used auto-detection
   from the message text. Fixed by threading `preferredLanguage` through
   `routes/enara.js` → `orchestrator.js`, where it now overrides detection
   whenever it isn't `"auto"`. Covered by two new orchestrator tests.
5. **Also found via live browser testing**: the `intents.js` "help" pattern
   was a bare substring match, silently hijacking 13 real approved
   questions containing the word "help" into a static template instead of
   retrieval — invisible to the eval harness because it bypasses intent
   detection entirely. See "Deterministic conversation behavior" above.
6. Deployed to Vercel, `/chat` 404'd — the SPA has no server-side routes
   for Vercel to match, and its zero-config static preset doesn't add an
   SPA fallback on its own. Fixed with a `vercel.json` rewrite
   (`/(.*) → /index.html`) so the client-side pathname check in `App.jsx`
   gets a chance to run for every path.

Frontend: `npm run lint` (root) — clean. `npm run build` (root) — succeeds
(see repo root for bundle sizes from the earlier landing-page build).

## Retrieval evaluation metrics

```bash
cd server && npm run eval:retrieval
```

Against `data/eval/eval-queries.json` (815 cases: every one of the 200
records exercised in English, Egyptian Arabic, Arabizi, and code-switch,
plus hand-curated paraphrase/misspelling/out-of-scope/short-keyword edge
cases):

| Metric | Value |
|---|---|
| Recall@1 | 1.0 |
| Recall@3 | 1.0 |
| Recall@5 | 1.0 |
| MRR | 1.0 |
| Exact-question accuracy | 1.0 (200/200) |
| Egyptian Arabic accuracy | 1.0 (200/200) |
| Arabizi accuracy | 1.0 (200/200) |
| Code-switch accuracy | 1.0 (196/196) |
| Paraphrase accuracy | 1.0 (13/13) |
| Misspelling accuracy | 1.0 (1/1) |
| Short-keyword accuracy | 1.0 (1/1) |
| Out-of-scope rejection accuracy | 1.0 (4/4) |

Full per-case results are written to `data/eval/retrieval-eval-report.json`
on every run — nothing here is a claimed number that wasn't actually
executed.

## Required environment variables

See `server/.env.example` for the full annotated list. Summary:

| Variable | Purpose |
|---|---|
| `ANAM_API_KEY`, `ANAM_AVATAR_ID` | Anam avatar session creation |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | STT/TTS token issuance |
| `AZURE_SPEECH_VOICE_EN`, `AZURE_SPEECH_VOICE_AR_EG` | TTS voice selection |
| `LOCAL_EMBEDDING_MODEL`, `LOCAL_EMBEDDING_MODEL_PATH` | Reserved, unused in this build |
| `ENARA_KNOWLEDGE_PATH`, `ENARA_INDEX_PATH` | Where the built JSON files live |
| `ENARA_KNOWLEDGE_SOURCE_DOCX` | Override the docx source path |
| `RAG_TOP_K`, `RAG_HIGH_CONFIDENCE_THRESHOLD`, `RAG_MEDIUM_CONFIDENCE_THRESHOLD`, `RAG_MIN_SCORE_MARGIN` | Retrieval tuning |
| `ENARA_ADMIN_TOKEN` | Gates the rebuild endpoint |
| `ENARA_CORS_ORIGINS`, `ENARA_MAX_MESSAGE_LENGTH` | Security |
| `VITE_ENARA_API_BASE` (frontend) | Backend base URL, e.g. `http://localhost:8787/api/enara` |

## Exact commands

```bash
# Backend — install, build the knowledge base, evaluate, test, run
cd server
npm install
cp .env.example .env            # fill in Anam/Azure values when available
npm run knowledge:build         # parses the docx, writes data/knowledge/*.json
npm run eval:retrieval          # writes data/eval/retrieval-eval-report.json
npm test                        # runs the Vitest suite
npm run lint
npm run dev                     # or `npm start` — listens on PORT (default 8787)

# Frontend — from the repo root
npm install
npm run dev                     # Vite dev server; visit /chat for the chatbot
npm run lint
npm run build
```

## Deployment changes and resource requirements

- **Two deployable units**: the existing static frontend (unchanged
  build/deploy) and a new small Node/Express process for `server/`. The
  frontend needs `VITE_ENARA_API_BASE` set to wherever the backend is
  hosted.
- **Static hosting rewrite**: `/chat` is served client-side by the same
  `index.html` (see `src/App.jsx`'s pathname check). **Fixed and verified**:
  a Vercel deploy 404'd on `/chat` until [`vercel.json`](../vercel.json)
  (repo root) was added with a catch-all `/(.*) → /index.html` rewrite —
  Netlify needs the equivalent `_redirects` rule (`/* /index.html 200`) if
  ever deployed there instead.
- **Backend footprint**: no GPU, no ML runtime, no model download — pure
  Node.js. The entire knowledge base + retrieval index is a few hundred KB
  of JSON loaded once at startup; cold start is dominated by Node process
  boot, not data loading. Any small Node hosting tier (e.g. 512MB RAM) is
  sufficient at this corpus size (200 records).
- **Before first deploy**: run `npm run knowledge:build` as part of the
  build step (or commit `data/knowledge/*.json` — they're deterministic
  build artifacts) so the server has something to load at startup; it exits
  with a clear error otherwise rather than starting with an empty knowledge
  base.

## Troubleshooting

- **Server exits immediately with "could not load knowledge base"**: run
  `npm run knowledge:build` first — `data/knowledge/*.json` is not checked
  into a fresh clone's expectations by default.
- **`/avatar/session` or `/speech/token` returns 503**: the corresponding
  provider env vars are not set — expected in any environment without real
  Anam/Azure credentials; this is a deliberate refusal, not a bug.
- **`/admin/knowledge/rebuild` returns 503**: `ENARA_ADMIN_TOKEN` is unset;
  set it before relying on the rebuild endpoint.
- **A translated answer looks wrong**: check
  `data/translations/manual-translations.json` (keyed by question number),
  fix the string, re-run `npm run knowledge:build`.

## How to edit and approve translations

1. Open `server/data/translations/manual-translations.json`.
2. Edit the `ar_eg` / `arabizi` / `code_switch` fields for the relevant
   question number.
3. Run `npm run knowledge:build` — this re-runs
   `validateRecordTranslations()` automatically and reports any new
   automated issues.
4. Once a human reviewer signs off, update
   `_meta.reviewedByHuman` in the translations file and note the reviewer —
   there's no automated way to "prove" fluency, so this is a manual
   record-keeping step.

## How to add new approved knowledge records

The docx itself is the source of truth for the 200 base records — adding a
201st question means adding it to `ENARA_200_Questions_and_Answers.docx`
(or wherever `ENARA_KNOWLEDGE_SOURCE_DOCX` points) following the same
`"N. Question"` / `"Answer: ..."` pattern, then:

1. Add its translations to `manual-translations.json` (or leave it
   English-only — the pipeline handles both).
2. Run `npm run knowledge:build`.
3. Add at least one case per supported query type to
   `data/eval/eval-queries.json` and re-run `npm run eval:retrieval`.

## How to rerun validation and retrieval evaluation

```bash
cd server
npm run knowledge:build   # source + translation validation report
npm run eval:retrieval    # retrieval metrics report
npm test                  # full automated test suite
```

## Remaining limitations (honest accounting)

| Item | Status | Why | What's needed |
|---|---|---|---|
| Native-speaker translation review | Incomplete | All 200 records' Egyptian Arabic/Arabizi/code-switch text was authored by the implementing engineer, not reviewed by a native Egyptian Arabic speaker on the ENARA team | Native-speaker read-through of `manual-translations.json`; mark `_meta.reviewedByHuman: true` once done |
| Local embedding model | Not wired | No verified way to download/cache a multi-hundred-MB model in this environment; lexical hybrid already hits 1.0 recall on the full 815-case eval set | Install `@xenova/transformers`, wire `semanticScore`, re-tune weights |
| Anam live session (video/lip-sync) | SDK fully wired (`createClient`, `streamToVideoElement`, `createTalkMessageStream`), never executed against a live persona | No `ANAM_API_KEY`/`ANAM_AVATAR_ID` available to test against | Add real credentials and confirm video renders + `speak()` lip-syncs correctly |
| Azure STT/TTS live round-trip | Token issuance only, SDK wired but unexercised | No `AZURE_SPEECH_KEY`/`AZURE_SPEECH_REGION` available | Add real credentials, test `useAzureSpeech.js` against a live mic |
| "Explain more" / "shorter" pre-approved variants | Falls back to re-showing the same answer | No long/short subrecords authored yet | Author `versions.en.longAnswer` / `shortAnswer` per record where useful, wire into `orchestrator.js` |
| Production deployment | Not deployed | No hosting target specified/credentialed in this task | Choose a Node host, set env vars, add SPA rewrite rule |
