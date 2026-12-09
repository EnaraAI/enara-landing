// Technical integration summary, written from the platform code
// (enara-staging-alpha: backend/src/routes/upload.routes.ts,
// ingestion.routes.ts, middleware/auth.middleware.ts, services/apiKeyService.ts,
// utils/uploadSecurity.ts, app.ts rate limits; docs/lms/LMS_INTEGRATION_SUMMARY.md).
// The content API is live. The Moodle (LTI 1.3) integration is built and
// tested but not switched on for schools yet, so it is tagged "Coming soon".
// Service providers are never named.

export const integration = {
  metaTitle: "Technical integration",
  description:
    "How to connect Enara to your school's systems: the content API for course files, and the Moodle LTI 1.3 integration.",
  eyebrow: "Technical integration",
  title: "Connect Enara to your systems.",
  intro:
    "A technical summary for school IT teams and LMS administrators: what you can connect today, how it is secured and what's coming next.",

  overview: [
    {
      name: "Content API",
      status: "Live",
      body: "Send course files from your own system into an Enara course, then check when they're ready for the tutor.",
    },
    {
      name: "Moodle (LTI 1.3)",
      status: "Coming soon",
      body: "Open Enara from Moodle, add Enara activities from a picker, send grades to the Moodle gradebook and keep the class list in sync.",
    },
  ],

  api: {
    access: [
      "Enara sets up your school and issues an API key.",
      "The key is shown once. We store only a SHA-256 fingerprint of it, never the key itself.",
      "Each key belongs to one school and one LMS. It can have an expiry date and can be revoked at any time.",
      "Keys work only on the routes listed below. Every other route rejects them.",
    ],
    permissions: [
      { name: "curriculum:ingest", body: "Upload course files." },
      { name: "ingestion:read", body: "Check whether an uploaded file has been processed." },
    ],
    endpoints: [
      {
        method: "POST",
        path: "/api/upload/course/{courseId}",
        permission: "curriculum:ingest",
        body: "Upload one file to a course as multipart/form-data, in a field named file. Returns 202 Accepted with an eventId and an ingestionId.",
      },
      {
        method: "GET",
        path: "/api/ingestion/status/{eventId}",
        permission: "ingestion:read",
        body: "Returns the processing status for an upload, with the detected language and any error.",
      },
    ],
    example: `curl -X POST "$ENARA_API/api/upload/course/$COURSE_ID" \\
  -H "Authorization: Bearer $ENARA_API_KEY" \\
  -F "file=@lesson-3.pdf"

# 202 Accepted
{ "success": true, "eventId": "…", "ingestionId": "…" }

curl "$ENARA_API/api/ingestion/status/$EVENT_ID" \\
  -H "Authorization: Bearer $ENARA_API_KEY"`,
    files: [
      { kind: "Documents", types: "PDF, TXT, DOCX, PPTX" },
      { kind: "Audio", types: "MP3, WAV, OGG, FLAC, AAC, M4A" },
      { kind: "Video", types: "MP4" },
    ],
    limits: [
      "Up to 50 MB per file, one file per request. Larger videos can be uploaded through the Enara web app.",
      "Up to 30 uploads an hour and 120 status checks a minute.",
    ],
    errors: [
      { code: "401 INVALID_API_KEY", body: "The key is wrong, revoked or expired." },
      { code: "403 API_KEY_PERMISSION_DENIED", body: "The key doesn't have the permission this route needs." },
      { code: "403 TENANT_SCOPE_VIOLATION", body: "The course belongs to a different school from the key." },
      { code: "404 COURSE_NOT_FOUND", body: "No course with that ID in your school." },
    ],
  },

  moodle: {
    note: "Built and tested against Moodle 4.5 (LTS) in our automated test suite. Not yet switched on for schools.",
    items: [
      {
        name: "One-link setup",
        body: "Your Moodle administrator pastes one registration link. Moodle and Enara register with each other (LTI Dynamic Registration), and Enara checks the connection.",
      },
      {
        name: "Sign-in from Moodle",
        body: "Teachers and students open Enara from their Moodle course, with no second login (LTI 1.3 launch over OpenID Connect).",
      },
      {
        name: "Activity picker",
        body: "Teachers add Enara quizzes, assignments, practice, tutor sessions and live avatar sessions to a course (LTI Deep Linking).",
      },
      {
        name: "Grades to the gradebook",
        body: "Scores go to the Moodle gradebook. Graded items count the latest attempt; practice counts the best (LTI Assignment and Grade Services).",
      },
      {
        name: "Class list sync",
        body: "Enrolled students come from Moodle, and students removed in Moodle are marked inactive (LTI Names and Role Provisioning Services).",
      },
      {
        name: "Several schools, one Moodle",
        body: "Schools that share one Moodle stay fully separate in Enara.",
      },
    ],
  },

  security: [
    "Each school's data is kept separate, and every request is checked on our servers against the school it belongs to.",
    "API keys are stored only as fingerprints and can be revoked at any time.",
    "Uploaded files are checked by type and size before they are processed.",
    "Lesson files open only through signed links that expire.",
  ],
};
