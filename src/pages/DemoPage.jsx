import { useState } from "react";
import { ChevronRight, Mail } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import { Link } from "../router.jsx";
import { PLATFORM_DEMO_URL } from "../config/platform.js";
import Highlight from "../components/ui/Highlight.jsx";

// The demo request opens the visitor's email app with the form filled in.
// There is no lead endpoint yet; when one exists, post the same fields to it.
const LEADS_EMAIL = "partnerships@enara.app";

const orgTypes = ["School", "Learning centre", "University", "Training academy / company", "Parent", "Other"];
const roles = ["Owner / principal", "Academic lead", "Teacher", "IT", "Other"];
const countries = ["Egypt", "Saudi Arabia", "UAE", "Qatar", "Kuwait", "Bahrain", "Oman", "Jordan", "Other"];
const learnerCounts = ["Under 200", "200–1,000", "1,000–5,000", "5,000+"];
const interests = ["Live tutor", "Teacher dashboard & evidence", "Assessments", "Speaking exams", "LMS integration"];

const field =
  "mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] text-ink placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
const label = "block text-[15px] font-semibold text-ink";

function Field({ id, title, optional, children }) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {title}
        {optional && <span className="ml-1.5 font-normal text-muted">(optional)</span>}
      </label>
      {children}
    </div>
  );
}

function Select({ id, options, required = true, placeholder = "Choose…" }) {
  return (
    <select id={id} name={id} required={required} defaultValue="" className={field}>
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}

function buildEmail(data, isParent) {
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
  ].filter(([, value]) => value);

  const subject = isParent
    ? `Parent request: Enara at ${data.get("organisation")}`
    : `Demo request: ${data.get("organisation")}`;
  const body = lines.map(([k, v]) => `${k}: ${v}`).join("\n");
  return `mailto:${LEADS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function DemoPage() {
  const [orgType, setOrgType] = useState(() =>
    new URLSearchParams(window.location.search).get("type") === "parent" ? "Parent" : ""
  );
  const [sent, setSent] = useState(false);
  const isParent = orgType === "Parent";

  function onSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (data.get("website")) return; // filled only by bots
    window.location.href = buildEmail(data, isParent);
    setSent(true);
  }

  return (
    <section className="bg-white pb-28 pt-28 sm:pb-36 sm:pt-36">
      <Container>
        <p className="text-base font-semibold text-primary sm:text-lg">Book a demo</p>
        <h1 className="mt-5 max-w-4xl text-[2.5rem] font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-6xl lg:text-7xl">
          <Highlight>See Enara with your own curriculum.</Highlight>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
          Tell us a little about your school and we&rsquo;ll set up a walkthrough with your subjects in mind.
        </p>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          {sent ? (
            <div className="rounded-panel bg-mist p-8 sm:p-12" role="status">
              <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">Thanks, we&rsquo;ll be in touch.</h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">
                Your email app should have opened with your request filled in. Press send there to reach us. If it didn&rsquo;t open,
                email us at{" "}
                <a href={`mailto:${LEADS_EMAIL}`} className="font-semibold text-primary hover:text-primary-dark">
                  {LEADS_EMAIL}
                </a>
                .
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Button as={Link} to="/#avatar" variant="primary">
                  Talk to the tutor while you wait
                </Button>
                <Button as="button" type="button" variant="ghost" onClick={() => setSent(false)}>
                  Edit my request
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="relative grid gap-6 rounded-panel border border-line p-6 sm:grid-cols-2 sm:p-10">
              <div className="sm:col-span-2">
                <Field id="orgType" title="I'm from a…">
                  <select
                    id="orgType"
                    name="orgType"
                    required
                    value={orgType}
                    onChange={(e) => setOrgType(e.target.value)}
                    className={field}
                  >
                    <option value="" disabled>
                      Choose…
                    </option>
                    {orgTypes.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </Field>
                {isParent && (
                  <p className="mt-3 rounded-xl bg-primary-50 px-4 py-3 text-[15px] text-primary-dark">
                    Enara is offered through schools and centres. Tell us your child&rsquo;s school and we&rsquo;ll reach out to them.
                  </p>
                )}
              </div>

              <Field id="name" title="Full name">
                <input id="name" name="name" required autoComplete="name" className={field} />
              </Field>
              <Field id="email" title={isParent ? "Email" : "Work email"}>
                <input id="email" name="email" type="email" required autoComplete="email" className={field} />
              </Field>
              <Field id="phone" title="Phone / WhatsApp" optional>
                <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+20" className={field} />
              </Field>
              <Field id="organisation" title={isParent ? "Your child's school" : "Organisation name"}>
                <input id="organisation" name="organisation" required autoComplete="organization" className={field} />
              </Field>

              {!isParent && (
                <Field id="role" title="Your role">
                  <Select id="role" options={roles} />
                </Field>
              )}
              <Field id="country" title="Country">
                <Select id="country" options={countries} />
              </Field>
              {!isParent && (
                <Field id="learners" title="Number of learners">
                  <Select id="learners" options={learnerCounts} />
                </Field>
              )}

              <fieldset className="sm:col-span-2">
                <legend className={label}>
                  Interested in <span className="ml-1 font-normal text-muted">(optional)</span>
                </legend>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {interests.map((item) => (
                    <label
                      key={item}
                      className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2 text-[15px] text-ink has-[:checked]:border-primary has-[:checked]:bg-primary-50"
                    >
                      <input type="checkbox" name="interests" value={item} className="accent-primary" />
                      {item}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="sm:col-span-2">
                <legend className={label}>Demo language</legend>
                <div className="mt-3 flex gap-6">
                  <label className="flex items-center gap-2 text-[15px] text-ink">
                    <input type="radio" name="language" value="English" defaultChecked className="accent-primary" />
                    English
                  </label>
                  <label className="flex items-center gap-2 text-[15px] text-ink">
                    <input type="radio" name="language" value="Arabic" className="accent-primary" />
                    <span lang="ar" className="font-arabic">العربية</span>
                  </label>
                </div>
              </fieldset>

              <div className="sm:col-span-2">
                <Field id="message" title="Anything else?" optional>
                  <textarea id="message" name="message" rows={4} maxLength={500} className={field} />
                </Field>
              </div>

              {/* Hidden from people; bots tend to fill it in. */}
              <div aria-hidden="true" className="absolute left-[-9999px]">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" tabIndex={-1} autoComplete="off" />
              </div>

              <label className="flex items-start gap-3 text-[15px] text-ink sm:col-span-2">
                <input type="checkbox" name="consent" required className="mt-1 accent-primary" />
                <span>
                  Enara may contact me about this request. See our{" "}
                  <Link to="/privacy" className="font-semibold text-primary hover:text-primary-dark">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-6">
                <Button as="button" type="submit" variant="primary" className="px-8">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Send request
                </Button>
                <p className="text-sm text-muted">This opens your email app with your request filled in.</p>
              </div>
            </form>
          )}

          <aside className="flex flex-col gap-6">
            <div className="rounded-panel bg-mist p-8">
              <h2 className="text-xl font-bold tracking-tight text-ink">What happens next</h2>
              <ol className="mt-6 flex flex-col gap-5">
                {[
                  ["We get back to you", "to find a time that suits you."],
                  ["A walkthrough", "of the tutor, the teacher view and the curriculum tools, with your subjects."],
                  ["A pilot plan", "covering discovery, your content, setup and teacher training."],
                ].map(([title, body], i) => (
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
              <h2 className="text-xl font-bold tracking-tight text-ink">Want to look around now?</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">Open the demo platform, or ask the tutor on our home page anything about Enara.</p>
              <div className="mt-6 flex flex-col gap-3">
                <Button href={PLATFORM_DEMO_URL} variant="secondary">
                  Try the demo
                </Button>
                <Link
                  to="/#avatar"
                  className="inline-flex items-center justify-center gap-0.5 text-[15px] font-semibold text-primary hover:text-primary-dark"
                >
                  Talk to the tutor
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
