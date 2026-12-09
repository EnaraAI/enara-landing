// Arabic translation of integration.js. Same export, keys and shape as the English
// file; code, endpoint paths, permission names and error codes stay in Latin script.

export const integration = {
  metaTitle: "التكامل التقني",
  description:
    "كيفية ربط إنارة بأنظمة مدرستك: واجهة API للمحتوى لملفات المقررات، والتكامل مع Moodle عبر LTI 1.3.",
  eyebrow: "التكامل التقني",
  title: "اربط إنارة بأنظمتك.",
  intro:
    "ملخص تقني لفرق تقنية المعلومات في المدارس ومسؤولي أنظمة إدارة التعلّم (LMS): ما يمكنك ربطه اليوم، وكيف يتم تأمينه، وما الذي سيأتي لاحقًا.",

  overview: [
    {
      name: "واجهة API للمحتوى",
      status: "متاح الآن",
      body: "أرسل ملفات المقررات من نظامك إلى مقرر في إنارة، ثم تحقّق متى تصبح جاهزة للمعلّم الذكي.",
    },
    {
      name: "Moodle (LTI 1.3)",
      status: "قريبًا",
      body: "افتح إنارة من Moodle، وأضف أنشطة إنارة من أداة اختيار، وأرسل الدرجات إلى سجل درجات Moodle، وأبقِ قائمة الفصل متزامنة.",
    },
  ],

  api: {
    access: [
      "تُجهّز إنارة حساب مدرستك وتُصدر لها مفتاح API.",
      "يُعرض المفتاح مرة واحدة فقط. نخزّن بصمة SHA-256 له فقط، ولا نخزّن المفتاح نفسه أبدًا.",
      "كل مفتاح يخص مدرسة واحدة ونظام LMS واحدًا. ويمكن تحديد تاريخ انتهاء له، ويمكن إلغاؤه في أي وقت.",
      "تعمل المفاتيح فقط على المسارات المذكورة أدناه. وترفضها جميع المسارات الأخرى.",
    ],
    permissions: [
      { name: "curriculum:ingest", body: "رفع ملفات المقررات." },
      { name: "ingestion:read", body: "التحقّق مما إذا كان الملف المرفوع قد تمت معالجته." },
    ],
    endpoints: [
      {
        method: "POST",
        path: "/api/upload/course/{courseId}",
        permission: "curriculum:ingest",
        body: "رفع ملف واحد إلى مقرر بصيغة multipart/form-data، في حقل باسم file. يُرجع 202 Accepted مع eventId و ingestionId.",
      },
      {
        method: "GET",
        path: "/api/ingestion/status/{eventId}",
        permission: "ingestion:read",
        body: "يُرجع حالة معالجة الملف المرفوع، مع اللغة التي تم اكتشافها وأي خطأ إن وُجد.",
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
      { kind: "المستندات", types: "PDF, TXT, DOCX, PPTX" },
      { kind: "الصوت", types: "MP3, WAV, OGG, FLAC, AAC, M4A" },
      { kind: "الفيديو", types: "MP4" },
    ],
    limits: [
      "حتى 50 MB للملف الواحد، وملف واحد في كل طلب. ويمكن رفع مقاطع الفيديو الأكبر حجمًا عبر تطبيق إنارة على الويب.",
      "حتى 30 عملية رفع في الساعة و120 عملية تحقّق من الحالة في الدقيقة.",
    ],
    errors: [
      { code: "401 INVALID_API_KEY", body: "المفتاح غير صحيح أو مُلغى أو منتهي الصلاحية." },
      { code: "403 API_KEY_PERMISSION_DENIED", body: "لا يملك المفتاح الصلاحية التي يتطلّبها هذا المسار." },
      { code: "403 TENANT_SCOPE_VIOLATION", body: "المقرر يتبع مدرسة غير المدرسة التي يتبعها المفتاح." },
      { code: "404 COURSE_NOT_FOUND", body: "لا يوجد مقرر بهذا المعرّف (ID) في مدرستك." },
    ],
  },

  moodle: {
    note: "تم بناؤه واختباره على Moodle 4.5 (LTS) ضمن مجموعة الاختبارات الآلية لدينا. ولم يُفعَّل للمدارس بعد.",
    items: [
      {
        name: "إعداد برابط واحد",
        body: "يلصق مسؤول Moodle لديك رابط تسجيل واحدًا. فيسجّل كلٌّ من Moodle وإنارة نفسه لدى الآخر (LTI Dynamic Registration)، ثم تتحقّق إنارة من الاتصال.",
      },
      {
        name: "تسجيل الدخول من Moodle",
        body: "يفتح المعلّمون والطلاب إنارة من مقررهم في Moodle، دون تسجيل دخول ثانٍ (إطلاق LTI 1.3 عبر OpenID Connect).",
      },
      {
        name: "أداة اختيار الأنشطة",
        body: "يضيف المعلّمون إلى المقرر اختبارات إنارة القصيرة، والواجبات، والتمارين، وجلسات المعلّم الذكي، وجلسات الأفاتار المباشر (LTI Deep Linking).",
      },
      {
        name: "الدرجات إلى سجل الدرجات",
        body: "تُرسَل الدرجات إلى سجل درجات Moodle. في العناصر المقيَّمة تُحتسب آخر محاولة، وفي التمارين تُحتسب أفضل محاولة (LTI Assignment and Grade Services).",
      },
      {
        name: "مزامنة قائمة الفصل",
        body: "يأتي الطلاب المسجّلون من Moodle، ويُعلَّم الطلاب الذين أُزيلوا في Moodle على أنهم غير نشطين (LTI Names and Role Provisioning Services).",
      },
      {
        name: "عدة مدارس، Moodle واحد",
        body: "تبقى المدارس التي تتشارك Moodle واحدًا منفصلة تمامًا في إنارة.",
      },
    ],
  },

  security: [
    "تُحفَظ بيانات كل مدرسة منفصلة، ويُتحقَّق من كل طلب على خوادمنا مقابل المدرسة التي ينتمي إليها.",
    "لا تُخزَّن مفاتيح API إلا على شكل بصمات، ويمكن إلغاؤها في أي وقت.",
    "تُفحص الملفات المرفوعة من حيث النوع والحجم قبل معالجتها.",
    "لا تُفتح ملفات الدروس إلا عبر روابط موقّعة تنتهي صلاحيتها.",
  ],
};
