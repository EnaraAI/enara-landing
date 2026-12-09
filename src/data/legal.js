// Privacy Policy and Terms of Use. DRAFT: written from what the website and
// platform actually do (enara-landing/server, enara-staging-alpha
// PLATFORM_GUIDE.md), to be reviewed by a lawyer before publishing.
// Anything written as [TO CONFIRM: …] is a fact only the Enara team can give;
// the page highlights it so it cannot be missed.

export const legalPages = {
  "/privacy": {
    metaTitle: "Privacy Policy",
    description: "How Enara collects, uses and protects personal data on enara.app and in the Enara learning platform.",
    title: "Privacy Policy",
    updated: "[TO CONFIRM: effective date]",
    intro:
      "This policy explains what personal data Enara collects, why, who we share it with and the choices you have. It covers the enara.app website, the tutor on the website, and the Enara learning platform that schools, learning centres and academies use.",
    sections: [
      {
        heading: "1. Who we are",
        paragraphs: [
          "Enara (“Enara”, “we”, “us”) is [TO CONFIRM: registered company name], registered in [TO CONFIRM: country] at [TO CONFIRM: registered address].",
          "For questions about this policy or your personal data, contact us at [TO CONFIRM: privacy contact email].",
        ],
      },
      {
        heading: "2. Our role: the website and the platform",
        paragraphs: [
          "On the enara.app website, Enara decides how and why personal data is used. We are responsible for it.",
          "In the Enara learning platform, we provide the service to an institution such as a school, learning centre or academy. The institution decides which students and staff use Enara and how. We process their personal data on the institution's behalf and follow its instructions and our agreement with it. If you are a student, parent or teacher, please contact your institution first about the platform data it holds. We will help it answer you.",
        ],
      },
      {
        heading: "3. What we collect on the website",
        list: [
          "Questions you ask the website tutor. Your question is used to find an answer in our reviewed knowledge base. We do not store the text of your messages. Our server logs record only technical details, such as the time, the page and whether an answer was found. To let follow-up questions make sense, a short conversation state is kept in memory for up to 30 minutes.",
          "Voice, if you choose to speak. Your audio is sent to a speech service to be turned into text, and answers are turned into speech. We do not store your recordings.",
          "The video avatar, if you switch it on. A live avatar session is created with our avatar provider for as long as the session lasts.",
          "Technical data. Like most websites, our servers process your IP address and browser details to deliver pages, keep the service secure and limit abuse.",
          "Session identifiers. The website stores two random identifiers in your browser's session storage so the conversation and avatar stay connected. They are deleted when you close the tab.",
          "The demo request form. The form does not send anything to our servers. It opens your own email app with the details filled in. If you send that email, we receive what you wrote and use it to reply to you and arrange a demo.",
        ],
        paragraphs2: ["The website does not use advertising cookies or third-party analytics."],
      },
      {
        heading: "4. What the platform processes for institutions",
        list: [
          "Account details: name, email address, institution, role (student, teacher or administrator) and course groups.",
          "Learning activity: lessons viewed and completed, assessment answers, scores and attempts, review questions and their schedule, badges, and attendance records entered by teachers.",
          "Tutor conversations: messages in the tutor chat and transcripts of live tutor calls. In live calls, the student's voice is converted to text and the tutor's reply is converted to speech.",
          "Preferences, such as the tutor face a student has chosen.",
          "Content the institution uploads: course outlines, lesson descriptions and lesson files, such as PDFs, documents, slides, audio and video.",
          "Usage records: for each AI request, the feature used, the model, the time, an estimated cost and the institution, and AI credit balances.",
        ],
      },
      {
        heading: "5. How we use personal data",
        list: [
          "To provide the service: answer students' questions, teach from the institution's course, run assessments and spaced review, and suggest each student's next steps.",
          "To give teachers and leaders insight: weekly summaries, at-risk flags, topic results and learning-event records for their own institution.",
          "To keep the service secure and working: authentication, rate limits, troubleshooting and preventing misuse.",
          "To support institutions and respond to requests.",
          "To improve Enara. [TO CONFIRM: whether student or institution data is ever used to improve or train AI models, and on what basis. If it is not, state plainly: “We do not use student data to train AI models.”]",
        ],
        paragraphs: ["We do not sell personal data, and we do not use it for advertising."],
      },
      {
        heading: "6. AI and automated processing",
        paragraphs: [
          "Enara uses AI to write tutor replies, drawings, next-step suggestions and summaries. AI output can be wrong. Before it answers, the tutor reads the institution's course material and says when a question goes beyond the course. In the platform's evidence records, AI replies are never marked “verified”. Objective questions are marked automatically against the answer key the institution provides.",
          "Educators and institutions remain responsible for educational decisions about students. Enara does not make decisions with legal or similarly significant effects about a person by automated means alone.",
        ],
      },
      {
        heading: "7. Who we share personal data with",
        paragraphs: [
          "We share personal data only as needed to provide the service. We share it with the institution that uses Enara, and with service providers that process it for us under contract.",
        ],
        list: [
          "AI language models, to write tutor replies and summaries (Anthropic).",
          "Speech recognition and speech synthesis, for voice conversations (ElevenLabs on the platform; Microsoft Azure Speech on the website).",
          "Video avatars, for the face in live tutor calls (Anam).",
          "File storage, for lesson files (Cloudflare R2).",
          "Hosting and databases: [TO CONFIRM: current hosting and database providers].",
          "Email delivery, when an institution turns on reminder emails (Resend).",
        ],
        paragraphs2: [
          "We may also disclose personal data where the law requires it, to protect rights and safety, or as part of a merger or acquisition, subject to this policy.",
        ],
      },
      {
        heading: "8. International transfers",
        paragraphs: [
          "Some of our service providers process data outside the country where you live. [TO CONFIRM: the countries or regions where data is stored and processed, and the safeguards used for transfers, as required by the data protection laws that apply, including Egypt's Personal Data Protection Law (Law No. 151 of 2020).]",
        ],
      },
      {
        heading: "9. How long we keep data",
        list: [
          "Website tutor conversation state: up to 30 minutes, in memory only.",
          "Records of AI requests: 180 days.",
          "Platform data: for as long as the institution's agreement with us lasts. After that, [TO CONFIRM: how and within what period data is returned to the institution or deleted].",
          "Demo request emails: [TO CONFIRM: retention period].",
        ],
      },
      {
        heading: "10. How we protect data",
        list: [
          "Each institution's data is kept separate. Students can see only their own records, and access is enforced on our servers.",
          "Lesson files open only through signed links that expire after a few hours.",
          "Integration keys are tied to one institution, shown once, stored only as a fingerprint and can be revoked at any time.",
          "Drawings made by the tutor are cleaned of scripts and links before they are shown.",
        ],
        paragraphs: ["No system is perfectly secure. If a breach affects personal data, we will notify the institutions concerned and the authorities as the law requires."],
      },
      {
        heading: "11. Children",
        paragraphs: [
          "Many students who use Enara are under 18. The platform is provided only through institutions, which are responsible for obtaining any parental consent the law requires before students use it. The website is not designed to collect personal data from children. Parents who have questions about their child's data should contact the child's school or us.",
        ],
      },
      {
        heading: "12. Your rights",
        paragraphs: [
          "Depending on where you live, you may have the right to know what personal data we hold about you and to access, correct or delete it. You may also have the right to object to or restrict its use, and to withdraw consent. For platform data, please contact your institution, or contact us and we will pass your request on. You can also complain to the data protection authority in your country.",
        ],
      },
      {
        heading: "13. Changes to this policy",
        paragraphs: [
          "We will update this policy when our practices change and show the new effective date at the top. If the changes are significant, we will tell institutions before they take effect.",
        ],
      },
    ],
  },

  "/terms": {
    metaTitle: "Terms of Use",
    description: "The terms for using the enara.app website and the Enara learning platform.",
    title: "Terms of Use",
    updated: "[TO CONFIRM: effective date]",
    intro:
      "These terms apply when you use the enara.app website, the tutor on it, or the Enara learning platform. By using them, you agree to these terms. If your institution has a separate agreement with Enara, that agreement applies to its use of the platform, and it takes priority if it conflicts with these terms.",
    sections: [
      {
        heading: "1. Who we are",
        paragraphs: [
          "Enara is provided by [TO CONFIRM: registered company name], registered in [TO CONFIRM: country] at [TO CONFIRM: registered address]. You can contact us at partnerships@enara.app.",
        ],
      },
      {
        heading: "2. The website and its tutor",
        paragraphs: [
          "The tutor on our website answers questions about Enara from a reviewed knowledge base. Its answers are general information about our products, not professional advice or a commitment to provide any feature. Product details may change.",
        ],
      },
      {
        heading: "3. Platform accounts",
        paragraphs: [
          "Accounts on the Enara platform are created by an institution or at its invitation. Keep your login details private and tell your institution or us if you think someone else has used your account. Your institution can manage, restrict or remove your account.",
        ],
      },
      {
        heading: "4. Acceptable use",
        paragraphs: ["When you use Enara, you must not:"],
        list: [
          "break the law or the rules of your institution;",
          "upload content you do not have the right to share, or content that is unlawful, harmful or abusive;",
          "try to reach data that belongs to another user or institution;",
          "probe, disrupt or overload the service, or get around its limits or security;",
          "copy, resell or reverse engineer the service, except where the law allows; or",
          "use the tutor to produce harmful content or to mislead others.",
        ],
      },
      {
        heading: "5. Learning and academic integrity",
        paragraphs: [
          "The tutor is designed to help students learn, not to do their work for them. It guides with questions and explains, and it may hold back answers to assessments until they can no longer help with a retake. Students must follow their institution's rules on homework, assessments and the use of AI.",
        ],
      },
      {
        heading: "6. Content",
        paragraphs: [
          "Institutions keep ownership of the course material they upload. Students and teachers keep ownership of their own work. You give Enara permission to host, copy and process this content only as needed to provide and secure the service for your institution. You confirm that you have the rights needed to upload any content you add.",
        ],
      },
      {
        heading: "7. AI output",
        paragraphs: [
          "Enara uses AI to answer questions, explain, draw and summarise. AI output can be inaccurate or incomplete. Check important information, and treat the tutor as support for learning, not a replacement for teachers. Educators and institutions remain responsible for educational decisions.",
        ],
      },
      {
        heading: "8. Our intellectual property",
        paragraphs: [
          "The Enara name and logo, the software and the website content belong to Enara or its licensors. These terms do not give you any rights to them beyond using the service as intended.",
        ],
      },
      {
        heading: "9. Other services",
        paragraphs: [
          "The website links to other services, such as the Enara demo platform and social networks. Services that Enara does not run have their own terms and privacy policies.",
        ],
      },
      {
        heading: "10. Changes and availability",
        paragraphs: [
          "We are improving Enara all the time, so features may change. Features marked “Coming soon” are not yet available and may change before release. We aim to keep the service available but cannot promise it will always be uninterrupted. We may suspend access to protect the service or other users, or when these terms are broken.",
        ],
      },
      {
        heading: "11. Disclaimers and liability",
        paragraphs: [
          "To the extent the law allows, the website is provided “as is”. [TO CONFIRM with counsel: the limitation of liability wording for website visitors. For institutions, liability is set by their agreement with Enara.] Nothing in these terms limits any liability that cannot be limited by law.",
        ],
      },
      {
        heading: "12. Ending use",
        paragraphs: [
          "You can stop using Enara at any time. Your institution's agreement decides what happens to platform data when its use ends; see our Privacy Policy.",
        ],
      },
      {
        heading: "13. Governing law",
        paragraphs: [
          "These terms are governed by the laws of [TO CONFIRM: governing law, e.g. the Arab Republic of Egypt]. Disputes will be resolved by [TO CONFIRM: courts or arbitration and their location].",
        ],
      },
      {
        heading: "14. Changes to these terms",
        paragraphs: [
          "We may update these terms. We will show the new effective date at the top, and tell institutions about significant changes before they take effect.",
        ],
      },
    ],
  },
};
