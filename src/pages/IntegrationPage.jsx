import { ChevronRight } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import { Link } from "../router.jsx";
import { useContent } from "../data/index.js";
import Highlight from "../components/ui/Highlight.jsx";

// The technical integration summary (/integration). Content lives in
// src/data/integration.js; only shipped features are stated as live.

function Eyebrow({ children }) {
  return <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">{children}</p>;
}

function Status({ live }) {
  const { ui } = useContent();
  const status = live ? ui.integration.live : ui.integration.soon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] ${
        live ? "bg-primary-50 text-primary" : "bg-mist text-muted"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-primary" : "bg-muted/60"}`} />
      {status}
    </span>
  );
}

function Block({ title, children }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-bold tracking-tight text-ink">{title}</h3>
      {children}
    </div>
  );
}

function Bullets({ items }) {
  return (
    <ul className="flex list-disc flex-col gap-2.5 ps-5 marker:text-primary">
      {items.map((item) => (
        <li key={item} className="text-[16px] leading-relaxed text-slate-700">
          {item}
        </li>
      ))}
    </ul>
  );
}

function Code({ children }) {
  return <code dir="ltr" className="rounded bg-mist px-1.5 py-0.5 font-mono text-[13px] text-ink">{children}</code>;
}

export default function IntegrationPage() {
  const { integration: page, ui } = useContent();
  const t = ui.integration;
  const { api, moodle } = page;
  return (
    <>
      <section className="bg-white pb-16 pt-28 sm:pb-20 sm:pt-36">
        <Container>
          <div className="max-w-3xl">
            <Eyebrow>{page.eyebrow}</Eyebrow>
            <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.04em] text-ink sm:text-6xl"><Highlight>{page.title}</Highlight></h1>
            <p className="mt-6 text-lg leading-relaxed text-muted sm:text-xl">{page.intro}</p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {page.overview.map((o) => (
              <div key={o.name} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-surface-dim p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold tracking-tight text-ink">{o.name}</h2>
                  <Status live={o.status === t.live} />
                </div>
                <p className="text-[16px] leading-relaxed text-slate-700">{o.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-white py-16 sm:py-20">
        <Container>
          <div className="flex max-w-3xl flex-col gap-10">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">{t.contentApi}</h2>
                <Status live />
              </div>
              <p className="text-[16px] leading-relaxed text-slate-700">
                {t.authBefore} <Code>Authorization: Bearer &lt;api key&gt;</Code>
                {t.authAfter}{" "}
                <a href="mailto:partnerships@enara.app" className="font-semibold text-primary hover:text-primary-dark">
                  partnerships@enara.app
                </a>
                .
              </p>
            </div>

            <Block title={t.access}>
              <Bullets items={api.access} />
            </Block>

            <Block title={t.permissions}>
              <ul className="flex flex-col gap-2.5">
                {api.permissions.map((p) => (
                  <li key={p.name} className="text-[16px] leading-relaxed text-slate-700">
                    <Code>{p.name}</Code> {p.body}
                  </li>
                ))}
              </ul>
            </Block>

            <Block title={t.endpoints}>
              <div className="flex flex-col gap-4">
                {api.endpoints.map((e) => (
                  <div key={e.path} className="min-w-0 rounded-xl border border-line p-5">
                    <p dir="ltr" className="flex flex-wrap items-center gap-2 font-mono text-[14px] text-ink">
                      <span className="rounded bg-primary px-2 py-0.5 text-[12px] font-semibold text-white">{e.method}</span>
                      <span className="break-all">{e.path}</span>
                    </p>
                    <p className="mt-3 text-[15px] leading-relaxed text-slate-700">{e.body}</p>
                    <p className="mt-2 text-sm text-muted">
                      {t.permission} <Code>{e.permission}</Code>
                    </p>
                  </div>
                ))}
              </div>
            </Block>

            <Block title={t.example}>
              <pre dir="ltr" className="overflow-x-auto rounded-xl bg-navy p-5 font-mono text-[13px] leading-relaxed text-white/90">
                <code>{api.example}</code>
              </pre>
            </Block>

            <Block title={t.files}>
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-start text-[15px]">
                  <tbody>
                    {api.files.map((f) => (
                      <tr key={f.kind} className="border-b border-line last:border-0">
                        <th scope="row" className="w-32 bg-surface-dim px-4 py-3 font-semibold text-ink">
                          {f.kind}
                        </th>
                        <td dir="ltr" className="px-4 py-3 text-start font-mono text-[13px] text-slate-700">{f.types}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Bullets items={api.limits} />
            </Block>

            <Block title={t.errors}>
              <ul className="flex flex-col gap-2.5">
                {api.errors.map((e) => (
                  <li key={e.code} className="text-[16px] leading-relaxed text-slate-700">
                    <Code>{e.code}</Code> {e.body}
                  </li>
                ))}
              </ul>
            </Block>
          </div>
        </Container>
      </section>

      <section className="bg-surface-dim py-16 sm:py-20">
        <Container>
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">{t.moodle}</h2>
              <Status live={false} />
            </div>
            <p className="mt-4 text-[16px] leading-relaxed text-slate-700">{moodle.note}</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {moodle.items.map((m) => (
              <div key={m.name} className="flex min-w-0 flex-col gap-2 rounded-2xl border border-line bg-white p-6">
                <h3 className="text-lg font-bold tracking-tight text-ink">{m.name}</h3>
                <p className="text-[15px] leading-relaxed text-slate-700">{m.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="flex max-w-3xl flex-col gap-5">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">{t.security}</h2>
            <Bullets items={page.security} />
            <p className="text-[16px] leading-relaxed text-slate-700">
              {t.moreIn}{" "}
              <Link to="/trust" className="font-semibold text-primary hover:text-primary-dark">
                {t.trust}
              </Link>{" "}
              {t.andOur}{" "}
              <Link to="/privacy" className="font-semibold text-primary hover:text-primary-dark">
                {t.privacy}
              </Link>
              .
            </p>
          </div>

          <div className="mt-14 flex flex-col items-start gap-5 rounded-2xl bg-navy p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white">{t.ctaTitle}</h2>
              <p className="mt-2 text-white/70">{t.ctaBody}</p>
            </div>
            <Button
              as="a"
              href="mailto:partnerships@enara.app?subject=Technical%20integration"
              variant="onDark"
              className="shrink-0 px-6 py-3 text-[16px]"
            >
              {t.ctaButton}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
