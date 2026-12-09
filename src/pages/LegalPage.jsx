import Container from "../components/ui/Container.jsx";
import { useContent } from "../data/index.js";

// Renders the Privacy Policy and Terms of Use from src/data/legal.js.
// "[TO CONFIRM: …]" marks a fact the Enara team still has to supply; it is
// highlighted so a draft can never pass for a finished page.
const TODO = /(\[TO CONFIRM:[^\]]*\])/g;

function Text({ children }) {
  return children.split(TODO).map((part, i) =>
    part.startsWith("[TO CONFIRM:") ? (
      <mark key={i} className="rounded bg-amber-100 px-1 text-amber-900">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function Paragraphs({ items }) {
  return items?.map((p) => (
    <p key={p} className="text-[16px] leading-relaxed text-slate-700">
      <Text>{p}</Text>
    </p>
  ));
}

export default function LegalPage({ page }) {
  const { ui } = useContent();
  return (
    <section className="bg-white pb-28 pt-28 sm:pb-36 sm:pt-36">
      <Container>
        <div className="max-w-3xl">
          <h1 className="text-4xl font-extrabold tracking-[-0.04em] text-ink sm:text-6xl">
            {page.title}
          </h1>
          <p className="mt-4 text-sm text-muted">
            {ui.effective} <Text>{page.updated}</Text>
          </p>
          <p className="mt-8 text-lg leading-relaxed text-ink">{page.intro}</p>

          <div className="mt-12 flex flex-col gap-10">
            {page.sections.map((s) => (
              <section key={s.heading} className="flex flex-col gap-4">
                <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {s.heading}
                </h2>
                <Paragraphs items={s.paragraphs} />
                {s.list && (
                  <ul className="flex list-disc flex-col gap-2.5 ps-5 marker:text-primary">
                    {s.list.map((item) => (
                      <li
                        key={item}
                        className="text-[16px] leading-relaxed text-slate-700"
                      >
                        <Text>{item}</Text>
                      </li>
                    ))}
                  </ul>
                )}
                <Paragraphs items={s.paragraphs2} />
              </section>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
