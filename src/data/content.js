// Source: user-supplied ENARA copy block + design/stitch_enara_teaching_intelligence_platform/cognitive_infrastructure/DESIGN.md
// + Brand Files/Enara Brief.docx. No invented statistics, clients, or claims beyond these sources.
// Layout: "Direction B · Daylight" (all light, large type, product close-ups).

export const nav = {
  groups: [
    {
      label: "Product",
      items: [
        { label: "How it evolves", to: "/how-it-works", line: "The learning loop behind Enara" },
        { label: "Live tutor", to: "/tutor", line: "Talks, draws, in Arabic or English" },
        { label: "Teachers & evidence", to: "/teachers", line: "Where to step in, and why" },
      ],
    },
    {
      label: "Who it's for",
      items: [
        { label: "Schools", to: "/schools", line: "One system for the whole school" },
        { label: "Learning centres", to: "/centres", line: "More students, same team" },
        { label: "Parents & students", to: "/parents", line: "Help that teaches, not tells" },
        { label: "Academies & workforce", to: "/academies", line: "Practise, assess, see who's ready" },
      ],
    },
  ],
  links: [{ label: "Trust", to: "/trust" }],
  demoCta: "Book a demo",
  demoTo: "/demo",
  tryDemoCta: "Try the demo",
  loginCta: "Log in",
};

export const hero = {
  eyebrow: "Enara",
  eyebrowArabic: "إنارة",
  headline: "The first self‑evolving learning ecosystem for MENA.",
  subhead:
    "A tutor every student can talk to, in Arabic or English, that learns how they learn and shows what they've mastered.",
  primaryCta: "Book a school demo",
  secondaryCta: "Talk to the tutor",
  proof: "Already in 5 schools and 2 learning centres.",
};

// The illustrative tutor moment shown in the big product frame. This is a
// depiction of the interaction model, not a recorded session.
export const tutorShowcase = {
  question: "لماذا ثلاثة أرباع أكبر من ثلثين؟",
  questionTranslation: "Why is three quarters bigger than two thirds?",
  answer: "Let's draw it. Look at the two bars.",
  drawnLabel: "Drawn by the tutor as it explains",
  imageAlt: "The Enara tutor on a video call",
  playLabel: "Watch: meet the Enara tutor",
  videoLabel: "Enara introduction video",
  closeVideoLabel: "Close video",
};

export const pillars = [
  {
    word: "Talks.",
    body: "Students ask by voice or text, in Arabic or English, and the tutor answers out loud.",
    tone: "text-primary",
    to: "/tutor#talks",
  },
  {
    word: "Draws.",
    body: "The idea appears on screen as it is explained: bars, graphs, diagrams.",
    tone: "text-primary-dark",
    to: "/tutor#draws",
  },
  {
    word: "Evolves.",
    body: "Enara tests different teaching approaches and adapts to each student's thinking style.",
    tone: "text-ink",
    to: "/how-it-works",
  },
];

export const mastery = {
  link: { label: "See what teachers get", to: "/teachers" },
  heading: "Know what every student has mastered.",
  body: "Admins and educators get dashboards that show learning progress and highlight where students are stuck.",
  sampleLabel: "Sample",
  student: "Sara · Grade 5 Maths",
  rows: [
    { skill: "Equivalent fractions", status: "Secure", value: 88, bar: "bg-primary", statusTone: "text-ink" },
    { skill: "Comparing fractions", status: "Developing", value: 54, bar: "bg-primary-light", statusTone: "text-ink" },
    { skill: "Common denominators", status: "Gap · practise again", value: 30, bar: "bg-slate-300", statusTone: "text-primary-dark" },
  ],
};

// "How it works" in three animated steps. Visual labels are an illustrative
// sample, not real school data.
export const howItWorks = {
  eyebrow: "How it works",
  heading: "How Enara works, in three steps.",
  liveCta: "Talk to the tutor live",
  steps: [
    {
      title: "The school uploads its curriculum.",
      body: "Lessons, notes and files go in, so the tutor stays within what your school teaches.",
    },
    {
      title: "Students talk to the tutor.",
      body: "In Arabic or English, by voice or text, at any hour.",
    },
    {
      title: "Teachers see the class.",
      body: "Who's on track, who needs help, and what to teach again.",
    },
  ],
  visuals: {
    course: "Grade 5 Maths",
    lessons: ["Lesson 1 · Fractions", "Lesson 2 · Comparing fractions"],
    file: "Lesson notes",
    fileType: "PDF",
    added: "Added",
    voice: "Voice",
    tutorName: "Enara",
    tutorImageAlt: "The Enara tutor",
    classTitle: "Grade 5 · Class view",
    sample: "Sample",
    students: [
      { name: "Sara", value: 88, status: "On track", tone: "on" },
      { name: "Omar", value: 54, status: "Needs help", tone: "help" },
      { name: "Lina", value: 30, status: "Teach again", tone: "again" },
    ],
  },
};

export const avatarSection = {
  eyebrow: "Live tutor",
  heading: "Talk to Enara now.",
  body: "Ask a question by text or voice. Answers come live from Enara's own knowledge base, and you can switch on the avatar to hear it speak.",
  unavailableNotice:
    "Voice input isn't available in this browser. Text questions above still work.",
  avatarUnavailableNotice: "The live avatar isn't configured in this environment yet — you can still chat by text.",
  // The live avatar call opens only after the visitor leaves an email.
  // {minutes} and {seconds} are filled in from the call limits.
  liveCall: {
    title: "Talk to the avatar live",
    intro: "Leave your email to start a live call. Text chat stays open without one.",
    emailLabel: "Email",
    emailPlaceholder: "you@school.org",
    orgLabel: "School or organisation (optional)",
    orgPlaceholder: "e.g. Nile International School",
    consent: "Enara may contact me about Enara.",
    limitsNote: "Calls last up to {minutes} minutes and end after {seconds} seconds without a question.",
    submit: "Start live call",
    cancel: "Cancel",
    invalidEmail: "Enter a valid email address.",
    consentRequired: "Tick the box so we can open the call.",
    useText: "You can keep asking by text chat below, or",
    bookDemo: "book a demo",
    issues: {
      LIVE_CALL_MONTHLY_LIMIT: "This month's live calls are all used up.",
      LIVE_CALL_DAILY_LIMIT: "Today's live calls are all used up.",
      LIVE_CALL_EMAIL_LIMIT: "This email has used today's live calls.",
      LIVE_CALL_IP_LIMIT: "This device has used today's live calls.",
      LIVE_CALL_BUSY: "The tutor is on another live call right now. Try again in a few minutes, or keep asking by text chat below.",
      endedTimeLimit: "The live call ended after {minutes} minutes.",
      endedIdle: "The live call ended after {seconds} seconds without a question. Turn the avatar on to start again.",
      invalidLead: "Check your email and try again.",
      unavailable: "The live avatar isn't available right now. You can still chat by text.",
      connectFailed: "Couldn't connect to the avatar. You can still chat by text.",
      connectionLost: "Lost the connection to the avatar. You can still chat by text.",
    },
  },
};

export const connects = {
  heading: "Fits the way you already teach.",
  steps: [
    {
      title: "Connect",
      body: "Enara connects to your LMS and learning tools through a secure, institution-ready API.",
    },
    {
      title: "Upload your curriculum",
      body: "Feed Enara your textbooks and lesson plans so it stays within your academic guidelines.",
    },
    {
      title: "Set the guardrails",
      body: "You decide what Enara can and cannot do, with policies for academic integrity and responsible AI use.",
    },
    {
      title: "Start small, then scale",
      body: "Begin with one department or programme, then expand once you see the impact.",
    },
  ],
};

export const audiences = [
  {
    id: "schools",
    to: "/schools",
    title: "Schools",
    line: "Results across every branch, with AI you control.",
    points: [
      "Grounded in your own courses, syllabi and policies",
      "Institution-controlled guardrails",
      "Dashboards that show where students are stuck",
    ],
  },
  {
    id: "centres",
    to: "/centres",
    title: "Learning centres",
    line: "A premium, always-on tutor without hiring more tutors.",
    points: [
      "24/7 support for every learner",
      "Consistent, curriculum-aligned quality in every branch",
      "Your best tutors free for high-value work",
    ],
  },
  {
    id: "parents",
    to: "/parents",
    title: "Parents & students",
    line: "A patient tutor at any hour, in Arabic or English.",
    points: [
      "Ask by voice or text",
      "Explanations adapt to how your child thinks",
      "Stays aligned with what the school teaches",
    ],
  },
  {
    id: "academies",
    to: "/academies",
    title: "Academies & workforce",
    line: "The same tutor and assessments for training programmes.",
    points: [
      "Quizzes, exams and diagnostics built in",
      "Start with one programme, then scale",
      "Built with data privacy and compliance in mind",
    ],
  },
];

export const finalCta = {
  heading: "Bring Enara to your school.",
  body: "See the tutor, the teacher dashboards and the curriculum tools in a guided walkthrough.",
  primaryCta: "Book a school demo",
  secondaryCta: "Try the demo yourself",
};

export const footer = {
  contacts: [
    { label: "Partnership Inquiries", detail: "partnerships@enara.app", href: "mailto:partnerships@enara.app" },
    { label: "Product Demo", detail: "Book a demo", href: "/demo" },
    { label: "Technical Integration", detail: "API & curriculum setup", href: "/integration" },
    { label: "Investor Relations", detail: "invest@enara.app", href: "mailto:invest@enara.app" },
  ],
  social: [
    { label: "Facebook", href: "https://www.facebook.com/Enaraappofficial" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/enaraappofficial/" },
  ],
  legalLinks: [
    { label: "Terms", to: "/terms" },
    { label: "Privacy", to: "/privacy" },
  ],
  pageLinks: [
    { label: "How it evolves", to: "/how-it-works" },
    { label: "Live tutor", to: "/tutor" },
    { label: "Teachers", to: "/teachers" },
    { label: "Schools", to: "/schools" },
    { label: "Centres", to: "/centres" },
    { label: "Parents", to: "/parents" },
    { label: "Academies", to: "/academies" },
    { label: "Trust", to: "/trust" },
    { label: "Book a demo", to: "/demo" },
  ],
};
