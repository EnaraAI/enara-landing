import { useState } from "react";
import { ChevronRight, Mail } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import { Link } from "../router.jsx";
import { PLATFORM_DEMO_URL } from "../config/platform.js";
import Highlight from "../components/ui/Highlight.jsx";
import { useLang } from "../routerContext.js";

// The demo request opens the visitor's email app with the form filled in.
// There is no lead endpoint yet; when one exists, post the same fields to it.
const LEADS_EMAIL = "partnerships@enara.app";

// Option values stay in English so every request reaches the team the same
// way; only the labels are translated.
const orgTypes = [
  { value: "School", ar: "مدرسة" },
  { value: "Learning centre", ar: "مركز تعليمي" },
  { value: "University", ar: "جامعة" },
  { value: "Training academy / company", ar: "أكاديمية تدريب / شركة" },
  { value: "Parent", ar: "ولي أمر" },
  { value: "Other", ar: "أخرى" },
];
const roles = [
  { value: "Owner / principal", ar: "المالك / المدير" },
  { value: "Academic lead", ar: "قائد أكاديمي" },
  { value: "Teacher", ar: "معلّم" },
  { value: "IT", ar: "تقنية المعلومات" },
  { value: "Other", ar: "أخرى" },
];
const countries = [
  { value: "Egypt", ar: "مصر" },
  { value: "Saudi Arabia", ar: "السعودية" },
  { value: "UAE", ar: "الإمارات" },
  { value: "Qatar", ar: "قطر" },
  { value: "Kuwait", ar: "الكويت" },
  { value: "Bahrain", ar: "البحرين" },
  { value: "Oman", ar: "عُمان" },
  { value: "Jordan", ar: "الأردن" },
  { value: "Other", ar: "أخرى" },
];
const learnerCounts = [
  { value: "Under 200", ar: "أقل من 200" },
  { value: "200–1,000", ar: "200–1,000" },
  { value: "1,000–5,000", ar: "1,000–5,000" },
  { value: "5,000+", ar: "+5,000" },
];
const interests = [
  { value: "Live tutor", ar: "المعلّم الذكي المباشر" },
  { value: "Teacher dashboard & evidence", ar: "لوحة المعلّم وأدلة الإتقان" },
  { value: "Assessments", ar: "التقييمات" },
  { value: "Speaking exams", ar: "اختبارات المحادثة" },
  { value: "LMS integration", ar: "التكامل مع نظام إدارة التعلّم" },
];

const COPY = {
  en: {
    eyebrow: "Book a demo",
    title: "See Enara with your own curriculum.",
    intro: "Tell us a little about your school and we\u2019ll set up a walkthrough with your subjects in mind.",
    optional: "(optional)",
    choose: "Choose…",
    thanksTitle: "Thanks, we\u2019ll be in touch.",
    thanksBody: "Your email app should have opened with your request filled in. Press send there to reach us. If it didn\u2019t open, email us at",
    thanksTutor: "Talk to the tutor while you wait",
    edit: "Edit my request",
    orgType: "I\u2019m from a…",
    parentNote: "Enara is offered through schools and centres. Tell us your child\u2019s school and we\u2019ll reach out to them.",
    name: "Full name",
    email: "Email",
    workEmail: "Work email",
    phone: "Phone / WhatsApp",
    childSchool: "Your child\u2019s school",
    organisation: "Organisation name",
    role: "Your role",
    country: "Country",
    learners: "Number of learners",
    interests: "Interested in",
    language: "Demo language",
    message: "Anything else?",
    consent: "Enara may contact me about this request. See our",
    privacy: "Privacy Policy",
    send: "Send request",
    sendNote: "This opens your email app with your request filled in.",
    nextTitle: "What happens next",
    next: [
      ["We get back to you", "to find a time that suits you."],
      ["A walkthrough", "of the tutor, the teacher view and the curriculum tools, with your subjects."],
      ["A pilot plan", "covering discovery, your content, setup and teacher training."],
    ],
    lookTitle: "Want to look around now?",
    lookBody: "Open the demo platform, or ask the tutor on our home page anything about Enara.",
    tryDemo: "Try the demo",
    talk: "Talk to the tutor",
  },
  ar: {
    eyebrow: "احجز عرضًا توضيحيًا",
    title: "شاهد إنارة مع منهجك أنت.",
    intro: "أخبرنا قليلًا عن مدرستك، وسنُعدّ لك جولة تعريفية تراعي موادك الدراسية.",
    optional: "(اختياري)",
    choose: "اختر…",
    thanksTitle: "شكرًا، سنتواصل معك.",
    thanksBody: "من المفترض أن يكون تطبيق البريد قد فُتح وفيه طلبك جاهزًا. اضغط إرسال هناك ليصلنا. إذا لم يُفتح، راسلنا على",
    thanksTutor: "تحدّث مع المعلّم الذكي أثناء الانتظار",
    edit: "تعديل طلبي",
    orgType: "أنا من…",
    parentNote: "تُقدَّم إنارة عن طريق المدارس والمراكز التعليمية. أخبرنا باسم مدرسة طفلك وسنتواصل معها.",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    workEmail: "البريد الإلكتروني للعمل",
    phone: "الهاتف / واتساب",
    childSchool: "مدرسة طفلك",
    organisation: "اسم المؤسسة",
    role: "دورك",
    country: "الدولة",
    learners: "عدد المتعلّمين",
    interests: "مهتم بـ",
    language: "لغة العرض",
    message: "هل هناك شيء آخر؟",
    consent: "أوافق على أن تتواصل معي إنارة بخصوص هذا الطلب. اطّلع على",
    privacy: "سياسة الخصوصية",
    send: "أرسل الطلب",
    sendNote: "سيفتح هذا تطبيق البريد لديك وفيه طلبك جاهزًا.",
    nextTitle: "ماذا يحدث بعد ذلك",
    next: [
      ["نتواصل معك", "لنتفق على موعد يناسبك."],
      ["جولة تعريفية", "على المعلّم الذكي وواجهة المعلّم وأدوات المنهج، بموادك أنت."],
      ["خطة تجريبية", "تشمل التعرّف على احتياجاتك، ومحتواك، والإعداد، وتدريب المعلّمين."],
    ],
    lookTitle: "تريد أن تتجوّل الآن؟",
    lookBody: "افتح المنصة التجريبية، أو اسأل المعلّم الذكي في صفحتنا الرئيسية أي سؤال عن إنارة.",
    tryDemo: "جرّب المنصة",
    talk: "تحدّث مع المعلّم الذكي",
  },
};

const field =
  "mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] text-ink placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
const label = "block text-[15px] font-semibold text-ink";

function Field({ id, title, optional, children }) {
  const t = COPY[useLang()];
  return (
    <div>
      <label htmlFor={id} className={label}>
        {title}
        {optional && <span className="ms-1.5 font-normal text-muted">{t.optional}</span>}
      </label>
      {children}
    </div>
  );
}

function Select({ id, options, required = true }) {
  const lang = useLang();
  return (
    <select id={id} name={id} required={required} defaultValue="" className={field}>
      <option value="" disabled>
        {COPY[lang].choose}
      </option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {lang === "ar" ? o.ar : o.value}
        </option>
      ))}
    </select>
  );
}

function buildEmail(data, isParent, lang) {
  const lines = [
    ["Name", data.get("name")],
    ["Email", data.get("email")],
    ["Phone / WhatsApp", data.get("phone")],
    ["I'm from a", data.get("orgType")],
    [isParent ? "Child's school" : "Organisation", data.get("organisation")],
    ["Role", isParent ? "Parent" : data.get("role")],
    ["Country", data.get("country")],
    ["Learners", isParent ? "" : data.get("learners")],
    ["Interested in", data.getAll("interests").join(", ")],
    ["Demo language", data.get("language")],
    ["Message", data.get("message")],
    ["Site language", lang === "ar" ? "Arabic" : ""],
  ].filter(([, value]) => value);

  const subject = isParent
    ? `Parent request: Enara at ${data.get("organisation")}`
    : `Demo request: ${data.get("organisation")}`;
  const body = lines.map(([k, v]) => `${k}: ${v}`).join("\n");
  return `mailto:${LEADS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function DemoPage() {
  const lang = useLang();
  const t = COPY[lang];
  const [orgType, setOrgType] = useState(() =>
    new URLSearchParams(window.location.search).get("type") === "parent" ? "Parent" : ""
  );
  const [sent, setSent] = useState(false);
  const isParent = orgType === "Parent";

  function onSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (data.get("website")) return; // filled only by bots
    window.location.href = buildEmail(data, isParent, lang);
    setSent(true);
  }

  return (
    <section className="bg-white pb-28 pt-28 sm:pb-36 sm:pt-36">
      <Container>
        <p className="text-base font-semibold text-primary sm:text-lg">{t.eyebrow}</p>
        <h1 className="mt-5 max-w-4xl text-[2.5rem] font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-6xl lg:text-7xl">
          <Highlight>{t.title}</Highlight>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
          {t.intro}
        </p>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          {sent ? (
            <div className="rounded-panel bg-mist p-8 sm:p-12" role="status">
              <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">{t.thanksTitle}</h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">
                {t.thanksBody}{" "}
                <a href={`mailto:${LEADS_EMAIL}`} className="font-semibold text-primary hover:text-primary-dark">
                  {LEADS_EMAIL}
                </a>
                .
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Button as={Link} to="/#avatar" variant="primary">
                  {t.thanksTutor}
                </Button>
                <Button as="button" type="button" variant="ghost" onClick={() => setSent(false)}>
                  {t.edit}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="relative grid gap-6 rounded-panel border border-line p-6 sm:grid-cols-2 sm:p-10">
              <div className="sm:col-span-2">
                <Field id="orgType" title={t.orgType}>
                  <select
                    id="orgType"
                    name="orgType"
                    required
                    value={orgType}
                    onChange={(e) => setOrgType(e.target.value)}
                    className={field}
                  >
                    <option value="" disabled>
                      {t.choose}
                    </option>
                    {orgTypes.map((o) => (
                      <option key={o.value} value={o.value}>
                        {lang === "ar" ? o.ar : o.value}
                      </option>
                    ))}
                  </select>
                </Field>
                {isParent && (
                  <p className="mt-3 rounded-xl bg-primary-50 px-4 py-3 text-[15px] text-primary-dark">
                    {t.parentNote}
                  </p>
                )}
              </div>

              <Field id="name" title={t.name}>
                <input id="name" name="name" required autoComplete="name" className={field} />
              </Field>
              <Field id="email" title={isParent ? t.email : t.workEmail}>
                <input id="email" name="email" type="email" required autoComplete="email" className={field} />
              </Field>
              <Field id="phone" title={t.phone} optional>
                <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+20" dir="ltr" className={field} />
              </Field>
              <Field id="organisation" title={isParent ? t.childSchool : t.organisation}>
                <input id="organisation" name="organisation" required autoComplete="organization" className={field} />
              </Field>

              {!isParent && (
                <Field id="role" title={t.role}>
                  <Select id="role" options={roles} />
                </Field>
              )}
              <Field id="country" title={t.country}>
                <Select id="country" options={countries} />
              </Field>
              {!isParent && (
                <Field id="learners" title={t.learners}>
                  <Select id="learners" options={learnerCounts} />
                </Field>
              )}

              <fieldset className="sm:col-span-2">
                <legend className={label}>
                  {t.interests} <span className="ms-1 font-normal text-muted">{t.optional}</span>
                </legend>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {interests.map((item) => (
                    <label
                      key={item.value}
                      className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2 text-[15px] text-ink has-[:checked]:border-primary has-[:checked]:bg-primary-50"
                    >
                      <input type="checkbox" name="interests" value={item.value} className="accent-primary" />
                      {lang === "ar" ? item.ar : item.value}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="sm:col-span-2">
                <legend className={label}>{t.language}</legend>
                <div className="mt-3 flex gap-6">
                  <label className="flex items-center gap-2 text-[15px] text-ink">
                    <input type="radio" name="language" value="English" defaultChecked={lang !== "ar"} className="accent-primary" />
                    English
                  </label>
                  <label className="flex items-center gap-2 text-[15px] text-ink">
                    <input type="radio" name="language" value="Arabic" defaultChecked={lang === "ar"} className="accent-primary" />
                    <span lang="ar" className="font-arabic">العربية</span>
                  </label>
                </div>
              </fieldset>

              <div className="sm:col-span-2">
                <Field id="message" title={t.message} optional>
                  <textarea id="message" name="message" rows={4} maxLength={500} className={field} />
                </Field>
              </div>

              {/* Hidden from people; bots tend to fill it in. */}
              <div aria-hidden="true" className="absolute -start-[9999px]">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" tabIndex={-1} autoComplete="off" />
              </div>

              <label className="flex items-start gap-3 text-[15px] text-ink sm:col-span-2">
                <input type="checkbox" name="consent" required className="mt-1 accent-primary" />
                <span>
                  {t.consent}{" "}
                  <Link to="/privacy" className="font-semibold text-primary hover:text-primary-dark">
                    {t.privacy}
                  </Link>
                  .
                </span>
              </label>

              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-6">
                <Button as="button" type="submit" variant="primary" className="px-8">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  {t.send}
                </Button>
                <p className="text-sm text-muted">{t.sendNote}</p>
              </div>
            </form>
          )}

          <aside className="flex flex-col gap-6">
            <div className="rounded-panel bg-mist p-8">
              <h2 className="text-xl font-bold tracking-tight text-ink">{t.nextTitle}</h2>
              <ol className="mt-6 flex flex-col gap-5">
                {t.next.map(([title, body], i) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary font-mono text-sm font-semibold text-white">
                      {i + 1}
                    </span>
                    <p className="text-[15px] leading-relaxed text-muted">
                      <strong className="text-ink">{title}</strong> {body}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-panel bg-gradient-to-b from-primary-50 to-primary-100/70 p-8">
              <h2 className="text-xl font-bold tracking-tight text-ink">{t.lookTitle}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{t.lookBody}</p>
              <div className="mt-6 flex flex-col gap-3">
                <Button href={PLATFORM_DEMO_URL} variant="secondary">
                  {t.tryDemo}
                </Button>
                <Link
                  to="/#avatar"
                  className="inline-flex items-center justify-center gap-0.5 text-[15px] font-semibold text-primary hover:text-primary-dark"
                >
                  {t.talk}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
