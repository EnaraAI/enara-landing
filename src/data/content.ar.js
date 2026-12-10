// Arabic translation of content.js. Same exports, keys and shape as the English file;
// only human-visible strings are translated.

export const nav = {
  groups: [
    {
      label: "المنتج",
      items: [
        { label: "كيف تتطوّر إنارة", to: "/how-it-works", line: "دورة التعلّم التي تقوم عليها إنارة" },
        { label: "المعلّم الذكي المباشر", to: "/tutor", line: "يتحدّث ويرسم، بالعربية أو الإنجليزية" },
        { label: "المعلّمون والأدلة", to: "/teachers", line: "أين تتدخّل، ولماذا" },
      ],
    },
    {
      label: "لمن صُمّمت",
      items: [
        { label: "المدارس", to: "/schools", line: "نظام واحد للمدرسة بأكملها" },
        { label: "المراكز التعليمية", to: "/centres", line: "طلاب أكثر، بالفريق نفسه" },
        { label: "أولياء الأمور والطلاب", to: "/parents", line: "مساعدة تُعلّم، ولا تكتفي بإعطاء الإجابة" },
        { label: "الأكاديميات وتدريب الموظفين", to: "/academies", line: "تدريب وتقييم، ومعرفة من أصبح جاهزًا" },
      ],
    },
  ],
  links: [{ label: "الثقة", to: "/trust" }],
  demoCta: "احجز عرضًا توضيحيًا",
  demoTo: "/demo",
  tryDemoCta: "جرّب النسخة التجريبية",
  loginCta: "تسجيل الدخول",
};

export const hero = {
  eyebrow: "إنارة",
  eyebrowArabic: "Enara",
  headline: "أول منظومة تعلّم ذاتية التطوّر في الشرق الأوسط وشمال أفريقيا.",
  subhead:
    "معلّم ذكي يستطيع كل طالب التحدّث معه، بالعربية أو الإنجليزية، يتعلّم كيف يتعلّم الطالب ويُظهر ما أتقنه.",
  primaryCta: "احجز عرضًا لمدرستك",
  secondaryCta: "تحدّث مع المعلّم الذكي",
  proof: "موجودون بالفعل في 5 مدارس ومركزين تعليميين.",
};

// The illustrative tutor moment shown in the big product frame. This is a
// depiction of the interaction model, not a recorded session.
export const tutorShowcase = {
  question: "لماذا ثلاثة أرباع أكبر من ثلثين؟",
  questionTranslation: "Why is three quarters bigger than two thirds?",
  answer: "لنرسمها. انظر إلى الشريطين.",
  drawnLabel: "رسمه المعلّم الذكي أثناء الشرح",
  imageAlt: "المعلّم الذكي من إنارة في مكالمة فيديو",
  playLabel: "شاهد: تعرّف على معلّم إنارة",
  videoLabel: "فيديو تعريفي بإنارة",
  closeVideoLabel: "إغلاق الفيديو",
};

export const pillars = [
  {
    word: "يتحدّث.",
    body: "يسأل الطلاب بالصوت أو بالكتابة، بالعربية أو الإنجليزية، ويجيب المعلّم الذكي بصوت مسموع.",
    tone: "text-primary",
    to: "/tutor#talks",
  },
  {
    word: "يرسم.",
    body: "تظهر الفكرة على الشاشة أثناء شرحها: أشرطة ورسوم بيانية ومخططات.",
    tone: "text-primary-dark",
    to: "/tutor#draws",
  },
  {
    word: "يتطوّر.",
    body: "تجرّب إنارة أساليب تدريس مختلفة وتتكيّف مع طريقة تفكير كل طالب.",
    tone: "text-ink",
    to: "/how-it-works",
  },
];

export const mastery = {
  link: { label: "اطّلع على ما يحصل عليه المعلّمون", to: "/teachers" },
  heading: "اعرف ما أتقنه كل طالب.",
  body: "يحصل الإداريون والمعلّمون على لوحات متابعة تُظهر تقدّم التعلّم وتُبرز المواضع التي يتعثّر فيها الطلاب.",
  sampleLabel: "مثال",
  student: "سارة · رياضيات الصف 5",
  rows: [
    { skill: "الكسور المتكافئة", status: "متقَنة", value: 88, bar: "bg-primary", statusTone: "text-ink" },
    { skill: "مقارنة الكسور", status: "قيد التعلّم", value: 54, bar: "bg-primary-light", statusTone: "text-ink" },
    { skill: "المقامات المشتركة", status: "فجوة · تدرّب مجددًا", value: 30, bar: "bg-slate-300", statusTone: "text-primary-dark" },
  ],
};

// "How it works" (Arabic). Visual labels are an illustrative sample.
export const howItWorks = {
  eyebrow: "كيف تعمل",
  heading: "كيف تعمل إنارة، في ثلاث خطوات.",
  liveCta: "تحدّث مع المعلّم الذكي مباشرةً",
  steps: [
    {
      title: "ترفع المدرسة منهجها.",
      body: "الدروس والملاحظات والملفات، ليبقى المعلّم الذكي ضمن ما تدرّسه مدرستك.",
    },
    {
      title: "يتحدّث الطلاب مع المعلّم الذكي.",
      body: "بالعربية أو الإنجليزية، بالصوت أو بالكتابة، في أي وقت.",
    },
    {
      title: "يرى المعلّمون الصف كاملًا.",
      body: "من يسير على المسار، ومن يحتاج إلى مساعدة، وما الذي يجب إعادة شرحه.",
    },
  ],
  visuals: {
    course: "رياضيات الصف 5",
    lessons: ["الدرس 1 · الكسور", "الدرس 2 · مقارنة الكسور"],
    file: "ملاحظات الدرس",
    fileType: "PDF",
    added: "أُضيف",
    voice: "بالصوت",
    tutorName: "إنارة",
    tutorImageAlt: "المعلّم الذكي من إنارة",
    classTitle: "الصف 5 · عرض الصف",
    sample: "مثال",
    students: [
      { name: "سارة", value: 88, status: "على المسار", tone: "on" },
      { name: "عمر", value: 54, status: "يحتاج إلى مساعدة", tone: "help" },
      { name: "لينا", value: 30, status: "أعِد الشرح", tone: "again" },
    ],
  },
};

export const avatarSection = {
  eyebrow: "المعلّم الذكي المباشر",
  heading: "تحدّث مع إنارة الآن.",
  body: "اطرح سؤالًا بالكتابة أو بالصوت. تأتي الإجابات مباشرةً من قاعدة المعرفة الخاصة بإنارة، ويمكنك تشغيل الأفاتار لتسمعه يتحدّث.",
  unavailableNotice:
    "الإدخال الصوتي غير متاح في هذا المتصفح. ولا تزال الأسئلة المكتوبة أعلاه تعمل.",
  avatarUnavailableNotice: "لم يُضبط الأفاتار المباشر في هذه البيئة بعد — لا يزال بإمكانك المحادثة كتابةً.",
  liveCall: {
    title: "تحدّث مع الأفاتار مباشرةً",
    intro: "اترك بريدك الإلكتروني لبدء مكالمة مباشرة. المحادثة الكتابية متاحة للجميع دون بريد.",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "you@school.org",
    orgLabel: "المدرسة أو الجهة (اختياري)",
    orgPlaceholder: "مثال: مدرسة النيل الدولية",
    consent: "أوافق على أن تتواصل معي إنارة بخصوص إنارة.",
    limitsNote: "تستمر المكالمة حتى {minutes} دقائق، وتنتهي بعد {seconds} ثانية دون أي سؤال.",
    submit: "ابدأ المكالمة المباشرة",
    cancel: "إلغاء",
    invalidEmail: "أدخل بريدًا إلكترونيًا صحيحًا.",
    consentRequired: "ضع علامة في المربع لنفتح المكالمة.",
    useText: "يمكنك متابعة الأسئلة بالمحادثة الكتابية بالأسفل، أو",
    bookDemo: "احجز عرضًا توضيحيًا",
    issues: {
      LIVE_CALL_MONTHLY_LIMIT: "نفدت المكالمات المباشرة المتاحة لهذا الشهر.",
      LIVE_CALL_DAILY_LIMIT: "نفدت المكالمات المباشرة المتاحة لهذا اليوم.",
      LIVE_CALL_EMAIL_LIMIT: "استخدم هذا البريد المكالمات المباشرة المتاحة له اليوم.",
      LIVE_CALL_IP_LIMIT: "استخدم هذا الجهاز المكالمات المباشرة المتاحة له اليوم.",
      LIVE_CALL_BUSY: "المعلّم في مكالمة مباشرة أخرى الآن. حاول مرة أخرى بعد بضع دقائق، أو تابع أسئلتك بالمحادثة الكتابية بالأسفل.",
      endedTimeLimit: "انتهت المكالمة المباشرة بعد {minutes} دقائق.",
      endedIdle: "انتهت المكالمة المباشرة بعد {seconds} ثانية دون أي سؤال. شغّل الأفاتار لتبدأ من جديد.",
      invalidLead: "تحقّق من بريدك الإلكتروني وحاول مرة أخرى.",
      unavailable: "الأفاتار المباشر غير متاح الآن. لا يزال بإمكانك المحادثة كتابةً.",
      connectFailed: "تعذّر الاتصال بالأفاتار. لا يزال بإمكانك المحادثة كتابةً.",
      connectionLost: "انقطع الاتصال بالأفاتار. لا يزال بإمكانك المحادثة كتابةً.",
    },
  },
};

export const connects = {
  heading: "يتوافق مع طريقتك الحالية في التدريس.",
  steps: [
    {
      title: "الربط",
      body: "تتصل إنارة بنظام إدارة التعلّم (LMS) وأدوات التعلّم لديك عبر واجهة API آمنة وجاهزة للمؤسسات التعليمية.",
    },
    {
      title: "ارفع المنهج",
      body: "زوّد إنارة بالكتب المدرسية وخطط الدروس الخاصة بك، لتبقى ضمن إرشاداتك الأكاديمية.",
    },
    {
      title: "حدّد الضوابط",
      body: "أنت تقرّر ما يمكن لإنارة فعله وما لا يمكنها فعله، مع سياسات للنزاهة الأكاديمية والاستخدام المسؤول للذكاء الاصطناعي.",
    },
    {
      title: "ابدأ صغيرًا، ثم توسّع",
      body: "ابدأ بقسم أو برنامج واحد، ثم توسّع بعد أن ترى الأثر.",
    },
  ],
};

export const audiences = [
  {
    id: "schools",
    to: "/schools",
    title: "المدارس",
    line: "نتائج في كل الفروع، بالذكاء الاصطناعي الذي تتحكّم فيه.",
    points: [
      "يعتمد على مقرراتك ومناهجك وسياساتك الخاصة",
      "ضوابط تتحكّم فيها المؤسسة",
      "لوحات متابعة تُظهر أين يتعثّر الطلاب",
    ],
  },
  {
    id: "centres",
    to: "/centres",
    title: "المراكز التعليمية",
    line: "معلّم ذكي متميّز ومتاح دائمًا، دون الحاجة إلى توظيف مزيد من المدرّسين.",
    points: [
      "دعم على مدار الساعة طوال أيام الأسبوع لكل متعلّم",
      "جودة ثابتة ومتوافقة مع المنهج في كل فرع",
      "أفضل مدرّسيك يتفرّغون للعمل الأعلى قيمة",
    ],
  },
  {
    id: "parents",
    to: "/parents",
    title: "أولياء الأمور والطلاب",
    line: "معلّم ذكي صبور في أي ساعة، بالعربية أو الإنجليزية.",
    points: [
      "اسأل بالصوت أو بالكتابة",
      "شروح تتكيّف مع طريقة تفكير طفلك",
      "يبقى متوافقًا مع ما تُدرّسه المدرسة",
    ],
  },
  {
    id: "academies",
    to: "/academies",
    title: "الأكاديميات وتدريب الموظفين",
    line: "المعلّم الذكي والتقييمات نفسها لبرامج التدريب.",
    points: [
      "اختبارات قصيرة وامتحانات وتقييمات تشخيصية مدمجة",
      "ابدأ ببرنامج واحد، ثم توسّع",
      "مصمَّم مع مراعاة خصوصية البيانات والامتثال",
    ],
  },
];

export const finalCta = {
  heading: "أحضِر إنارة إلى مدرستك.",
  body: "شاهد المعلّم الذكي ولوحات متابعة المعلّمين وأدوات المنهج في جولة إرشادية.",
  primaryCta: "احجز عرضًا لمدرستك",
  secondaryCta: "جرّب النسخة التجريبية بنفسك",
};

export const footer = {
  contacts: [
    { label: "استفسارات الشراكة", detail: "partnerships@enara.app", href: "mailto:partnerships@enara.app" },
    { label: "عرض المنتج", detail: "احجز عرضًا توضيحيًا", href: "/demo" },
    { label: "التكامل التقني", detail: "إعداد API والمنهج", href: "/integration" },
    { label: "علاقات المستثمرين", detail: "invest@enara.app", href: "mailto:invest@enara.app" },
  ],
  social: [
    { label: "Facebook", href: "https://www.facebook.com/Enaraappofficial" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/enaraappofficial/" },
  ],
  legalLinks: [
    { label: "الشروط", to: "/terms" },
    { label: "الخصوصية", to: "/privacy" },
  ],
  pageLinks: [
    { label: "كيف تتطوّر إنارة", to: "/how-it-works" },
    { label: "المعلّم الذكي المباشر", to: "/tutor" },
    { label: "المعلّمون", to: "/teachers" },
    { label: "المدارس", to: "/schools" },
    { label: "المراكز التعليمية", to: "/centres" },
    { label: "أولياء الأمور", to: "/parents" },
    { label: "الأكاديميات", to: "/academies" },
    { label: "الثقة", to: "/trust" },
    { label: "احجز عرضًا توضيحيًا", to: "/demo" },
  ],
};
