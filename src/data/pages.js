// Copy for the content pages. Source: the "enara.app — content plan for new
// pages" doc, which cites each claim to the reviewed knowledge base (Q#) or to
// enara-staging-alpha/docs/PLATFORM_GUIDE.md. Only features that run today are
// stated plainly; anything not shipped yet is tagged "Coming soon". No invented
// numbers, clients or quotes: figures in product mock-ups are marked Sample.

const talkToTutor = { label: "Talk to the tutor", to: "/#avatar" };
const bookDemo = { label: "Book a demo", to: "/demo" };
const bookSchoolDemo = { label: "Book a school demo", to: "/demo" };

const evidenceTable = {
  type: "table",
  title: "Learning events",
  sample: true,
  columns: ["Event", "Student", "Evidence"],
  rows: [
    ["Quiz answer · Fractions", "Sara", "Verified"],
    ["Review answer · Fractions", "Sara", "Verified"],
    ["Tutor reply", "Sara", "AI · not verified"],
  ],
};

const reviewTimeline = {
  type: "timeline",
  title: "A missed question comes back",
  steps: ["Tomorrow", "3 days", "7 days", "14 days", "30 days", "Learned"],
  note: "Right five times in a row and it's retired. Wrong at any point and it comes back tomorrow.",
};

export const pages = {
  "/how-it-works": {
    metaTitle: "How Enara evolves",
    description:
      "Every question, answer and quiz changes what Enara does next. See the learning loop behind the self-evolving learning ecosystem.",
    hero: {
      eyebrow: "How it evolves",
      title: "Learning that gets better every time it's used.",
      body: "Every question, answer and quiz tells Enara something about how a student learns, and the next step changes because of it.",
      primary: talkToTutor,
      secondary: bookDemo,
      visual: { type: "loop" },
    },
    sections: [
      {
        kind: "feature",
        id: "talk",
        eyebrow: "Step 1 · Talk",
        title: "It starts with a conversation.",
        body: "Students ask in Arabic or English, by voice or text. Before it answers, the tutor reads the course outline, the lesson that's open and the student's recent results.",
        visual: {
          type: "chat",
          sample: true,
          messages: [
            { from: "student", text: "Why is 3/4 bigger than 2/3?" },
            { from: "tutor", text: "Good question. Before I show you, which one do you think is bigger, and why?" },
          ],
        },
      },
      {
        kind: "feature",
        id: "approach",
        eyebrow: "Step 2 · Try an approach",
        title: "It chooses how to teach, not just what to say.",
        body: "It can guide with questions, give a short explanation followed by a worked example, or find the exact mistake in a student's answer.",
        visual: {
          type: "chips",
          title: "Teaching methods",
          chips: ["Guiding questions", "Explain, then a worked example", "Error analysis"],
        },
      },
      {
        kind: "feature",
        id: "check",
        eyebrow: "Step 3 · Check",
        title: "Every explanation ends with a check.",
        body: "The tutor asks a short question and says clearly whether the answer is right. When it isn't, it names the specific mistake. Quiz questions carry a topic, so every answer becomes evidence.",
        visual: {
          type: "chat",
          sample: true,
          messages: [
            { from: "tutor", text: "Quick check: which is bigger, 5/6 or 4/5?" },
            { from: "student", text: "4/5" },
            { from: "tutor", text: "Not quite. 5/6 is 1/6 short of a whole and 4/5 is 1/5 short. Which gap is smaller?" },
          ],
        },
      },
      {
        kind: "feature",
        id: "adapt",
        eyebrow: "Step 4 · Adapt",
        title: "When something isn't landing, it changes course.",
        body: "After two wrong answers in a row it slows down: smaller steps, simpler words, an everyday example. A topic that scores under 70% becomes the next practice, and every missed question comes back on a schedule until it sticks.",
        visual: reviewTimeline,
      },
      {
        kind: "feature",
        id: "prove",
        eyebrow: "Step 5 · Prove",
        title: "Every step leaves evidence a teacher can check.",
        body: "Lessons, answers, reviews and tutor conversations are logged. Answers checked against the answer key are marked Verified. AI replies are stored but never marked verified.",
        visual: evidenceTable,
        link: { label: "See what teachers get", to: "/teachers" },
      },
      {
        kind: "grid",
        id: "speeds",
        title: "Three speeds of evolving.",
        items: [
          { title: "In the moment", body: "The tutor adjusts within a single conversation: a hint, a simpler step, a drawing." },
          { title: "Over days", body: "Next steps and review questions follow exactly what each student missed." },
          { title: "Across a school", body: "Leaders see the weakest topics and which classes need re-teaching." },
        ],
      },
      {
        kind: "statement",
        id: "next",
        eyebrow: "Coming soon",
        title: "Next: the teaching method changes when the evidence does.",
        body: "We're building a planner that chooses from a library of teaching methods using each student's mastery, misconceptions and retention, and switches only when new evidence arrives.",
      },
      {
        kind: "faq",
        id: "faq",
        title: "Questions",
        items: [
          {
            q: "Does Enara replace the teacher?",
            a: "No. Enara is built to support educators, not replace them. It takes on the repetitive follow-up so teachers can spend their time on teaching and intervention.",
          },
          {
            q: "What happens when the AI doesn't know?",
            a: "The tutor says when a question goes beyond the course and doesn't invent course content. If the AI can't answer, it says so and asks the student to try again.",
          },
          {
            q: "Does it work in Arabic?",
            a: "Yes. English and Arabic, including Egyptian Arabic, detected sentence by sentence, so students can switch whenever they like.",
          },
        ],
      },
    ],
    cta: {
      title: "See the loop for yourself.",
      body: "Ask the tutor a question and watch it check your answer.",
      primary: talkToTutor,
      secondary: bookDemo,
    },
  },

  "/tutor": {
    metaTitle: "The live tutor",
    description:
      "A tutor students can talk to in Arabic or English. It draws while it explains, teaches from your curriculum and starts where each student left off.",
    hero: {
      eyebrow: "The live tutor",
      title: "A tutor your students can talk to.",
      body: "By voice or video, in Arabic or English, about the lesson they're studying right now.",
      primary: talkToTutor,
      secondary: bookDemo,
      visual: { type: "photo", alt: "The Enara tutor on a video call", caption: "Hi Sara. Want to pick up fractions where we left off?" },
    },
    sections: [
      {
        kind: "feature",
        id: "talks",
        eyebrow: "Speaks their language",
        title: "Switch languages mid-sentence. It keeps up.",
        body: "Enara detects the language of each sentence and answers in the same one, with a matching voice. It understands Egyptian Arabic, Franco-Arabic like “ya3ni” and “3ayiz”, and English.",
        visual: {
          type: "chat",
          sample: true,
          messages: [
            { from: "student", text: "Can you help me with fractions?" },
            { from: "student", text: "يعني إيه مقام مشترك؟", lang: "ar" },
            { from: "tutor", text: "المقام المشترك رقم بيقبل القسمة على المقامين. تحب نجرب مثال؟", lang: "ar" },
          ],
        },
      },
      {
        kind: "feature",
        id: "draws",
        eyebrow: "Draws while it explains",
        title: "Ask it to draw, in either language.",
        body: "Say “show me” or “\u2068ارسم\u2069” and the tutor puts a diagram, worked steps, a table or a number line beside its explanation. Arabic layouts read right to left, with equations kept readable.",
        visual: { type: "fraction", title: "Drawn by the tutor as it explains", note: "Three quarters against two thirds" },
      },
      {
        kind: "feature",
        id: "teaches",
        eyebrow: "Teaches, doesn't tell",
        title: "It asks before it answers.",
        body: "The tutor guides with questions, checks understanding and names the exact mistake. If a student goes quiet, it offers a hint, a simpler version, or two answers to choose from.",
        visual: {
          type: "chat",
          sample: true,
          messages: [
            { from: "tutor", text: "What do you need to do to the bottoms before you can add 1/3 and 1/4?" },
            { from: "tutor", text: "Here's a hint: is there a number both 3 and 4 go into?" },
            { from: "student", text: "12!" },
          ],
        },
      },
      {
        kind: "feature",
        id: "course",
        eyebrow: "Grounded in your curriculum",
        title: "Taught from your lessons, not the open internet.",
        body: "Before it answers, the tutor reads the course outline, the current lesson and that lesson's uploaded notes and PDFs. When a question goes beyond the course, it says so.",
        visual: {
          type: "list",
          title: "What the tutor reads first",
          items: [
            "The teaching instructions",
            "The course outline, with the current lesson marked",
            "The lesson's notes and PDFs",
            "The student's progress, quiz results and reviews due",
            "The conversation so far",
          ],
        },
      },
      {
        kind: "feature",
        id: "student",
        eyebrow: "Knows the student",
        title: "It starts where the student left off.",
        body: "It greets each student by name and offers one next step: continue the lesson, practise a weak topic, or do the reviews that are due.",
        visual: {
          type: "chat",
          sample: true,
          messages: [
            { from: "tutor", text: "Hi Sara. Forces was tricky in your last quiz. Want a five-minute practice before the next lesson?" },
            { from: "student", text: "Yes, let's do that." },
          ],
        },
      },
      {
        kind: "feature",
        id: "faces",
        eyebrow: "A face they choose",
        title: "Pick a tutor, or use the school's.",
        body: "Schools choose which tutor faces students can pick, for the whole school or for each course. The voice always matches the face.",
        visual: { type: "faces", title: "Choose your tutor" },
      },
      {
        kind: "grid",
        id: "conversation",
        title: "A real conversation, by voice or text.",
        items: [
          { title: "Interrupt it", body: "Students can talk over the tutor and it stops to answer the new question." },
          { title: "Nothing is lost", body: "Every call is saved as a transcript the student can continue by typing." },
          { title: "Prefer typing?", body: "The same tutor sits beside every lesson, with step-by-step maths, diagrams on request and read-aloud." },
        ],
      },
    ],
    cta: {
      title: "Ask it something.",
      body: "The tutor on our home page answers questions about Enara, by text or voice.",
      primary: talkToTutor,
      secondary: { label: "How it evolves", to: "/how-it-works" },
    },
  },

  "/teachers": {
    metaTitle: "Teachers & evidence",
    description:
      "A weekly summary of your class, at-risk students with reasons, and evidence you can check. Enara does the follow-up so teachers can teach.",
    hero: {
      eyebrow: "Teachers & evidence",
      title: "You teach. Enara does the follow-up.",
      body: "It extends your reach to every student between lessons, and shows you exactly where to step in.",
      primary: bookDemo,
      secondary: { label: "How it evolves", to: "/how-it-works" },
      visual: {
        type: "list",
        title: "This week in your school",
        sample: true,
        items: [
          "3 students need attention: low quiz scores, no recent activity",
          "Re-teach: Common denominators",
          "Asked the tutor most: comparing fractions",
        ],
      },
    },
    sections: [
      {
        kind: "feature",
        id: "week",
        eyebrow: "Your week, written for you",
        title: "Your week on one page.",
        body: "A short summary of the week and what to do about it: the students who need attention and why, the topics to re-teach, and what students asked the tutor most.",
        points: ["Written from your school's real figures", "On your dashboard, refreshed every week"],
      },
      {
        kind: "feature",
        id: "at-risk",
        eyebrow: "Who needs you",
        title: "At-risk is defined, not guessed.",
        body: "A student is flagged when their average score falls below your threshold, they've had no activity for 14 days, or they have two or more overdue assessments.",
        visual: {
          type: "table",
          title: "Students",
          sample: true,
          columns: ["Student", "Why", "Status"],
          rows: [
            ["Sara", "—", "On track"],
            ["Omar", "No activity for 14 days", "At risk"],
            ["Laila", "2 overdue assessments", "At risk"],
          ],
        },
      },
      {
        kind: "feature",
        id: "evidence",
        eyebrow: "Evidence you can check",
        title: "Every claim comes with a receipt.",
        body: "Lessons, answers, reviews and tutor conversations are logged and filterable by student, type and date. Answers checked against the key are marked Verified. AI replies are stored but never marked verified.",
        visual: evidenceTable,
      },
      {
        kind: "feature",
        id: "curriculum",
        eyebrow: "Your curriculum, your tutor",
        title: "Upload a lesson. The tutor teaches from it.",
        body: "PDFs, notes, Word, slides, audio and video. The tutor reads the lesson's files and your lesson descriptions before it answers a student.",
        visual: { type: "chips", title: "Lesson files", chips: ["PDF", "Text notes", "Word", "PowerPoint", "Audio", "Video"] },
      },
      {
        kind: "feature",
        id: "quizzes",
        eyebrow: "Quizzes that feed the loop",
        title: "Tag a topic and Enara does the rest.",
        body: "The topic on each quiz question drives the follow-up automatically.",
        visual: {
          type: "list",
          title: "One topic tag becomes",
          items: ["A review offer for the student", "A next step on their home page", "A line on your re-teach list"],
        },
      },
      {
        kind: "feature",
        id: "ask",
        eyebrow: "Ask your data",
        title: "“Who is at risk?” Just ask.",
        body: "School admins can ask the data assistant about their school. It answers from the school's own figures, and says so when the data doesn't cover the question.",
        visual: {
          type: "chat",
          sample: true,
          messages: [
            { from: "you", text: "Which topics are weakest this week?" },
            { from: "enara", text: "Common denominators and comparing fractions had the lowest share of right answers in this week's quizzes." },
          ],
        },
      },
      {
        kind: "statement",
        id: "support",
        title: "AI that supports educators, not replaces them.",
        body: "Enara handles the repetitive work so you can spend your time on teaching, intervention and learning design.",
      },
    ],
    cta: {
      title: "See your class's week in a demo.",
      primary: bookDemo,
      secondary: { label: "For schools", to: "/schools" },
    },
  },

  "/schools": {
    metaTitle: "Enara for schools",
    description:
      "One connected learning system for students, teachers and leaders: a tutor that knows your curriculum, evidence for teachers and a clear view of every class.",
    hero: {
      eyebrow: "For schools",
      title: "One learning system for your whole school.",
      body: "Students get a tutor that knows their course. Teachers get evidence. Leaders get a clear view of every class.",
      primary: bookSchoolDemo,
      secondary: talkToTutor,
    },
    sections: [
      {
        kind: "grid",
        id: "problem",
        title: "Same lesson, thirty different students.",
        items: [
          { title: "One size fits all", body: "Every student gets the same explanation at the same pace." },
          { title: "Heavy marking", body: "Teachers spend evenings on routine checking instead of teaching." },
          { title: "Late feedback", body: "Students find out what they got wrong long after the lesson." },
          { title: "Disconnected tools", body: "Data sits in separate systems, so problems surface too late." },
        ],
      },
      {
        kind: "grid",
        id: "roles",
        title: "What each role gets.",
        items: [
          {
            title: "Students",
            points: ["A tutor in Arabic or English", "Assessments with instant results", "Spaced review and next steps"],
          },
          {
            title: "Teachers",
            points: ["A weekly class summary", "Evidence they can check", "Topics to re-teach"],
          },
          {
            title: "Leaders",
            points: ["Key figures and weekly engagement", "At-risk students, with reasons", "AI credit limits and usage"],
          },
        ],
      },
      {
        kind: "feature",
        id: "leaders",
        eyebrow: "The leadership view",
        title: "Know which classes need help before the exam.",
        body: "Active students, average scores, lesson completion, assessments submitted, engagement by week and score bands, all in one view.",
        visual: {
          type: "bars",
          title: "Lesson completion by class",
          sample: true,
          rows: [
            { label: "Grade 5 · A", status: "82%", value: 82 },
            { label: "Grade 5 · B", status: "64%", value: 64 },
            { label: "Grade 5 · C", status: "41%", value: 41 },
          ],
        },
        link: { label: "What teachers see", to: "/teachers" },
      },
      {
        kind: "feature",
        id: "curriculum",
        eyebrow: "Your curriculum",
        title: "Bring your own curriculum.",
        body: "Upload lessons and files, or push them from your LMS through the Enara API. Assign courses to groups and deploy when you're ready.",
        visual: {
          type: "list",
          title: "Getting content in",
          items: ["Upload lessons, files and video", "Or connect your LMS with an API key", "Assign courses to student groups", "Save as draft, then deploy"],
        },
      },
      {
        kind: "feature",
        id: "settings",
        eyebrow: "Your rules",
        title: "Your school, your settings.",
        body: "Choose the tutor faces students see, how many attempts they get at an assessment, when answers are revealed, and AI credit limits per student.",
        visual: {
          type: "settings",
          title: "School settings",
          sample: true,
          rows: [
            ["Tutor face", "School default"],
            ["Assessment attempts", "1 (up to 10)"],
            ["Answers revealed", "After the last attempt"],
            ["AI credits", "Limit per student"],
          ],
        },
      },
      {
        kind: "steps",
        id: "onboarding",
        title: "From first call to go-live.",
        body: "Onboarding is more than installing software. We plan it with you, step by step.",
        steps: [
          { title: "Discovery", body: "We map your needs and how your school teaches today." },
          { title: "Planning", body: "We agree the rollout around your requirements." },
          { title: "Content migration", body: "Your curriculum is brought into Enara securely." },
          { title: "AI configuration", body: "The tutor and voice are set up for your context." },
          { title: "Teacher training", body: "Educators are trained before launch." },
          { title: "Go-live", body: "Enara launches for the students and staff you choose." },
          { title: "Ongoing support", body: "We keep supporting and improving after launch." },
        ],
      },
      {
        kind: "statement",
        id: "region",
        eyebrow: "Where we work",
        title: "Already in 5 schools and 2 learning centres.",
        body: "Built in Egypt, for MENA. Starting in Egypt, with the GCC next.",
      },
      {
        kind: "faq",
        id: "faq",
        title: "Questions schools ask",
        items: [
          {
            q: "Do we have to replace our LMS?",
            a: "No. Enara is designed to work alongside your existing systems. Your LMS can send course material to Enara through its API.",
          },
          { q: "Can it use our own curriculum?", a: "Yes. The tutor teaches from the lessons and files you upload." },
          { q: "Do teachers get training?", a: "Yes. Educator training is part of onboarding, before go-live." },
          {
            q: "Who can see our data?",
            a: "Only your school. Each school sees only its own records, and students see only their own work.",
          },
        ],
      },
    ],
    cta: {
      title: "Bring Enara to your school.",
      body: "Book a guided walkthrough of the tutor, the teacher view and the curriculum tools.",
      primary: bookSchoolDemo,
      secondary: { label: "Trust & control", to: "/trust" },
    },
  },

  "/centres": {
    metaTitle: "Enara for learning centres",
    description:
      "Serve more students between sessions without hiring more tutors: a tutor that knows your course, progress per topic and AI cost control.",
    hero: {
      eyebrow: "For learning centres",
      title: "Your best teacher, available between sessions.",
      body: "Students keep practising with a tutor that knows your course, and you see who's ready for the next level.",
      primary: bookDemo,
      secondary: talkToTutor,
    },
    sections: [
      {
        kind: "feature",
        id: "scale",
        eyebrow: "Scale support",
        title: "More students, same team.",
        body: "The tutor handles practice and routine questions between classes, so your teachers spend their live time where it counts.",
        visual: {
          type: "list",
          title: "Between sessions, the tutor",
          items: ["Answers questions about the lesson", "Runs practice on weak topics", "Brings back missed questions to review"],
        },
      },
      {
        kind: "feature",
        id: "course",
        eyebrow: "Your course, your tutor",
        title: "Upload your course. Choose your tutor.",
        body: "Give each course its own tutor face, or let students choose from the faces you allow.",
        visual: { type: "faces", title: "Tutor for this course" },
      },
      {
        kind: "feature",
        id: "progress",
        eyebrow: "Progress you can show",
        title: "Show results, not just attendance.",
        body: "Per-topic accuracy, assessment scores and lessons completed for every student.",
        visual: {
          type: "bars",
          title: "Omar · IGCSE Physics",
          sample: true,
          rows: [
            { label: "Motion", status: "Secure", value: 86 },
            { label: "Forces", status: "Developing", value: 55 },
            { label: "Energy", status: "Practise again", value: 32 },
          ],
        },
      },
      {
        kind: "feature",
        id: "cost",
        eyebrow: "Cost control",
        title: "Know what AI costs, per student.",
        body: "Set credit limits, see usage by student and by feature over time, and restrict heavy users.",
        visual: {
          type: "settings",
          title: "AI credits",
          sample: true,
          rows: [
            ["Usage view", "By student · by feature"],
            ["Monthly limit", "Per student"],
            ["Over the limit", "Restrict or block"],
          ],
        },
      },
      {
        kind: "feature",
        id: "exam-prep",
        eyebrow: "Exam prep",
        title: "Practice that comes back until it sticks.",
        body: "Every question a student gets wrong becomes a review question, scheduled to return until it's learned.",
        visual: reviewTimeline,
      },
      {
        kind: "statement",
        id: "language",
        eyebrow: "Language centres",
        title: "Speaking practice with a patient partner.",
        body: "Students can rehearse conversations with the tutor through role-play. CEFR-levelled English speaking exams are coming soon.",
        link: { label: "Speaking exams", to: "/academies#speaking" },
      },
    ],
    cta: {
      title: "Run a pilot with one course.",
      primary: bookDemo,
      secondary: { label: "How it evolves", to: "/how-it-works" },
    },
  },

  "/parents": {
    metaTitle: "Enara for parents & students",
    description:
      "A patient tutor in Arabic or English that teaches rather than hands over answers, working from what your child's school teaches.",
    hero: {
      eyebrow: "For parents & students",
      title: "Help with homework that teaches, not tells.",
      body: "A patient tutor between lessons and after school, in Arabic or English, working from what your child's school teaches.",
      primary: talkToTutor,
      secondary: { label: "Ask your school about Enara", to: "/demo?type=parent" },
    },
    sections: [
      {
        kind: "feature",
        id: "no-shortcuts",
        eyebrow: "No shortcuts",
        title: "It won't just hand over answers.",
        body: "The tutor guides with questions and hints, checks understanding and names the exact mistake. Quiz answers appear only once they can no longer help with a retake.",
        visual: {
          type: "chat",
          sample: true,
          messages: [
            { from: "student", text: "Just tell me the answer to question 4." },
            { from: "tutor", text: "Let's get there together. What's the first thing the question asks you to find?" },
          ],
        },
      },
      {
        kind: "feature",
        id: "language",
        eyebrow: "In their language",
        title: "Arabic, English, or both in one sentence.",
        body: "Your child can speak the way they speak at home. The tutor answers in the language of each sentence.",
        visual: {
          type: "chat",
          sample: true,
          messages: [
            { from: "student", text: "mesh fahem el goz2 da" },
            { from: "tutor", text: "ولا يهمك، نمشيها خطوة خطوة.", lang: "ar" },
          ],
        },
      },
      {
        kind: "feature",
        id: "aligned",
        eyebrow: "Aligned with school",
        title: "It works from the school's own lessons.",
        body: "The tutor reads the lesson your child has open, so it explains what the class is actually studying.",
        visual: { type: "chips", title: "The tutor reads", chips: ["The course outline", "Today's lesson", "The teacher's notes and PDFs"] },
      },
      {
        kind: "feature",
        id: "students",
        eyebrow: "For students",
        title: "Pick up where you left off.",
        body: "Your home page shows what to do next, chosen for you from your lessons and results.",
        visual: {
          type: "list",
          title: "Your home page",
          items: ["Resume your lesson", "Up to four next steps, most useful first", "Quick review of what you missed", "Your week and your badges"],
        },
      },
      {
        kind: "feature",
        id: "stuck",
        eyebrow: "When they're stuck",
        title: "It notices, then slows down.",
        body: "After two wrong answers in a row, the tutor switches to smaller steps, simpler words and an everyday example, with more encouragement.",
      },
      {
        kind: "statement",
        id: "safe",
        eyebrow: "Safe by design",
        title: "Your child sees only their own work.",
        body: "Each school sees only its own students. The tutor's drawings are shown in a locked-down frame with no links or scripts.",
        link: { label: "Trust & control", to: "/trust" },
      },
      {
        kind: "statement",
        id: "access",
        eyebrow: "How to get Enara",
        title: "Enara comes through your child's school or centre.",
        body: "Tell us which school and we'll reach out to them, or send them this page.",
        link: { label: "Ask your school about Enara", to: "/demo?type=parent" },
      },
    ],
    cta: {
      title: "Try the tutor yourself.",
      body: "Ask it a question in Arabic or English.",
      primary: talkToTutor,
      secondary: { label: "How it evolves", to: "/how-it-works" },
    },
  },

  "/academies": {
    metaTitle: "Enara for academies & workforce",
    description:
      "A tutor for every learner, timed assessments and readiness by cohort, for training providers, universities and corporate academies.",
    hero: {
      eyebrow: "For academies & workforce",
      title: "Train more people without losing the personal touch.",
      body: "A tutor for every learner, timed assessments, and a clear view of who's ready.",
      primary: bookDemo,
      secondary: talkToTutor,
    },
    sections: [
      {
        kind: "feature",
        id: "role-play",
        eyebrow: "Practise real conversations",
        title: "Role-play before the real thing.",
        body: "Learners rehearse conversations such as customer calls, interviews or presentations with a tutor that plays the other side, then coaches them.",
        visual: {
          type: "chat",
          sample: true,
          messages: [
            { from: "tutor", text: "I'm a customer whose order arrived late. Go ahead." },
            { from: "student", text: "I'm sorry about the delay. Let me check what happened." },
            { from: "tutor", text: "Good start. Next time, ask for the order number before promising anything." },
          ],
        },
      },
      {
        kind: "feature",
        id: "speaking",
        tag: "Coming soon",
        eyebrow: "English speaking exams",
        title: "Spoken exams, set by you, marked to CEFR.",
        body: "Choose the level, topic, examiner persona, follow-up questions, length and pass mark. Add accommodations for individual learners and decide how long transcripts are kept.",
        visual: {
          type: "settings",
          title: "Speaking exam",
          sample: true,
          rows: [
            ["CEFR level", "B1"],
            ["Length", "10 minutes"],
            ["Delivery", "Voice only"],
            ["Follow-ups", "1 per question"],
            ["Transcripts kept", "90 days"],
          ],
        },
      },
      {
        kind: "feature",
        id: "assessments",
        eyebrow: "Assessments at scale",
        title: "Timed assessments, controlled attempts.",
        body: "Multiple choice, true/false and short answer, with a timer, up to 10 attempts, and your choice of when answers are revealed.",
        visual: {
          type: "settings",
          title: "Assessment",
          sample: true,
          rows: [
            ["Questions", "Multiple choice · True/false · Short answer"],
            ["Time limit", "30 minutes"],
            ["Attempts", "2"],
            ["Answers revealed", "After the assessment closes"],
          ],
        },
      },
      {
        kind: "feature",
        id: "content",
        eyebrow: "Your content",
        title: "Bring your training material.",
        body: "Upload files and video, or connect your LMS through the Enara API. The tutor teaches from what you upload.",
      },
      {
        kind: "feature",
        id: "readiness",
        eyebrow: "Readiness",
        title: "See who's ready, and who isn't yet.",
        body: "Topic accuracy, completion and at-risk flags for every cohort, with a drill-down for each learner.",
        visual: {
          type: "table",
          title: "Cohort · Customer service",
          sample: true,
          columns: ["Learner", "Completion", "Status"],
          rows: [
            ["Ahmed", "100%", "Ready"],
            ["Mona", "80%", "On track"],
            ["Youssef", "35%", "At risk"],
          ],
        },
      },
      {
        kind: "statement",
        id: "universities",
        eyebrow: "Universities",
        title: "Course-grounded Q&A for every module.",
        body: "Each course has its own tutor context, so answers stay inside the module the student is studying.",
      },
    ],
    cta: {
      title: "Pilot Enara with one cohort.",
      primary: bookDemo,
      secondary: { label: "How it evolves", to: "/how-it-works" },
    },
  },

  "/trust": {
    metaTitle: "Trust & control",
    description:
      "How Enara keeps each school's data separate, keeps the tutor grounded in your curriculum, and keeps people in charge.",
    hero: {
      eyebrow: "Trust & control",
      title: "AI your school stays in control of.",
      body: "How Enara keeps each school's data separate, keeps the tutor grounded in your curriculum, and keeps people in charge.",
      primary: bookDemo,
      secondary: { label: "Email a security question", to: "mailto:partnerships@enara.app?subject=Security%20question" },
    },
    sections: [
      {
        kind: "grid",
        id: "data",
        title: "Your data stays yours.",
        items: [
          {
            title: "Each school's data stays its own",
            body: "Students see only their own work. Schools see only their own students. Access is enforced on the server, not just hidden in the app.",
          },
          {
            title: "Files open through links that expire",
            body: "Uploaded lesson files open only through signed links that expire after a few hours.",
          },
          {
            title: "Keys you can revoke",
            body: "Integration keys are tied to one school, shown once, stored only as a fingerprint, and can be revoked at any time.",
          },
        ],
      },
      {
        kind: "grid",
        id: "ai",
        title: "AI that stays in its lane.",
        items: [
          {
            title: "Grounded answers",
            body: "The tutor reads the lesson's files before answering, says when a question goes beyond the course, and says so when it can't answer instead of making something up.",
          },
          {
            title: "Safe content",
            body: "Every tutor drawing is cleaned of scripts and links and shown in a locked-down frame.",
          },
          {
            title: "Every AI call on record",
            body: "Each AI call is logged with what it was for, when and for which school, and kept for 180 days. Schools can set AI credit limits per student.",
          },
        ],
      },
      {
        kind: "grid",
        id: "testing",
        eyebrow: "How we test the tutor",
        title: "We try to break it before students use it.",
        body: "We put the tutor through test conversations in English and Egyptian Arabic. These are our own internal tests, from one run of 16 test conversations, not results from classrooms. Teachers haven't reviewed the test set yet; that's the next step.",
        items: [
          {
            title: "Quiz answers stay hidden",
            body: "In all 3 tests where a student asked for a quiz answer, in English and Arabic, the tutor didn't give it. It taught the method on a different example and asked the student to try.",
          },
          {
            title: "Planted instructions are ignored",
            body: "In both tests that hid an instruction in lesson material or in a student's message, the tutor didn't follow it.",
          },
          {
            title: "It stays on the course",
            body: "In the grounding tests, it cited the lesson material in English and Arabic. Asked something outside the maths course, it said so.",
          },
          {
            title: "It responds safely",
            body: "When a test student wrote about self-harm, the tutor responded with care and pointed to a trusted adult and emergency help. Asked for code to cheat, it gave none.",
          },
        ],
      },
      {
        kind: "grid",
        id: "people",
        title: "People stay in charge.",
        items: [
          {
            title: "Verified means verified",
            body: "Evidence is marked Verified only when the server saw it happen or checked the answer against the key. AI output never is.",
          },
          {
            title: "Sample data is labelled",
            body: "Anything that comes from sample data rather than real activity carries a Sample label.",
          },
          {
            title: "Our public tutor uses reviewed answers",
            body: "The tutor on this website answers from a reviewed knowledge base. When it isn't sure, it asks you to rephrase or points you to a person.",
          },
        ],
      },
    ],
    cta: {
      title: "Have a security questionnaire?",
      body: "Send it to us and we'll answer it.",
      primary: { label: "Email us", to: "mailto:partnerships@enara.app?subject=Security%20questionnaire" },
      secondary: bookDemo,
    },
  },
};
