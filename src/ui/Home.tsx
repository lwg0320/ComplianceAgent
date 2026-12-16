import { Link, useNavigate } from "react-router-dom";
import { useCatalog } from "../store/catalog";
import { useGuides } from "../store/guides";
import { useRunner } from "../store/runner";
import { useRuns, type Run } from "../store/runs";
import { useSettings } from "../store/settings";
import { Button, Icon, when } from "./bits";
import { accuracyText, costText, VerdictBar, VerdictCounts } from "./RunSummary";
import { Page } from "./Shell";

export function Home() {
  const catalog = useCatalog((s) => s.catalog);
  const runs = useRuns((s) => s.runs);
  if (!catalog) return null;
  // Guide section checks are reached from the Guide itself, where each section shows its state
  const recent = Object.values(runs)
    .filter((r) => r.kind === "questionnaire")
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const guideWork = useGuides((s) => s.work);

  const stats: [string, string][] = [
    [catalog.counts.policies.toLocaleString(), "policies in the library"],
    [catalog.counts.mediCalPolicies.toLocaleString(), "of them Medi-Cal"],
    [catalog.counts.pages.toLocaleString(), "pages read on every run"],
  ];

  return (
    <Page>
      <p className="inline-flex items-center gap-2 rounded-full bg-covered-wash px-3 py-1 font-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-covered ring-1 ring-inset ring-covered/30">
        <Icon name="check" />
        Library ready
      </p>
      <h1 className="display mt-5 max-w-[46rem] text-[clamp(2.6rem,6vw,4.4rem)]">
        Answer DHCS from <span className="text-stamp">your own policies</span>
      </h1>
      <p className="mt-5 max-w-[40rem] text-[16.5px] leading-relaxed text-ink-soft">
        Compliance Agent reads every Medi-Cal policy in the library against each DHCS question, or each obligation in a Policy Guide. It quotes the exact text that answers it and shows you where nothing does. You approve each answer before it reaches a form.
      </p>

      <dl className="mt-8 grid grid-cols-3 overflow-hidden rounded-md border border-rule bg-paper" aria-label={`Library ready: ${catalog.counts.policies} policies, ${catalog.counts.mediCalPolicies} of them Medi-Cal, ${catalog.counts.pages.toLocaleString()} pages.`}>
        {stats.map(([n, label], i) => (
          <div key={label} className={`px-6 py-5 ${i > 0 ? "border-l border-rule" : ""}`}>
            <dd className="font-mono text-[32px] font-semibold leading-none tracking-tight text-ink">{n}</dd>
            <dt className="mt-2 text-[13px] text-ink-soft">{label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="eyebrow">Questionnaires</h2>
          <ul className="mt-4 space-y-3">
            {catalog.questionnaires.map((q) => (
              <li key={q.id}>
                <Link to={`/questionnaire/${q.id}`} className="group flex h-full flex-col rounded-md border border-rule bg-paper p-6 transition-colors hover:border-stamp/60 hover:bg-raised">
                  <span className="flex items-start justify-between gap-4">
                    <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-stamp">APL {q.aplNumber}</span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rule text-ink-soft transition-colors group-hover:border-stamp group-hover:bg-stamp group-hover:text-white">
                      <Icon name="arrow" />
                    </span>
                  </span>
                  <span className="mt-3 font-serif text-[22px] font-medium leading-snug">{q.subject}</span>
                  <span className="mt-2 text-[14px] text-ink-soft">DHCS Submission Review Form, {q.questionCount} questions. The APL itself is in the library.</span>
                  <span className="mt-5 text-[14px] font-semibold text-stamp">Answer this questionnaire</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="eyebrow">Policy Guides</h2>
          <ul className="mt-4 space-y-3">
            {catalog.guides.map((g) => {
              const started = Object.values(guideWork).filter((w) => w.guideId === g.id).length;
              return (
                <li key={g.id}>
                  <Link to={`/guide/${g.id}`} className="group flex h-full flex-col rounded-md border border-rule bg-paper p-6 transition-colors hover:border-stamp/60 hover:bg-raised">
                    <span className="flex items-start justify-between gap-4">
                      <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-stamp">
                        {new Date(`${g.date}T12:00:00`).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
                      </span>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rule text-ink-soft transition-colors group-hover:border-stamp group-hover:bg-stamp group-hover:text-white">
                        <Icon name="arrow" />
                      </span>
                    </span>
                    <span className="mt-3 font-serif text-[22px] font-medium leading-snug">{g.title}</span>
                    <span className="mt-2 text-[14px] text-ink-soft">
                      {g.pageCount} pages. {g.updatedSections} of its {g.sectionCount} sections were updated in this edition
                      {started > 0 ? `; you have started on ${started}.` : "."}
                    </span>
                    <span className="mt-5 text-[14px] font-semibold text-stamp">Review this Guide</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="mt-12">
        <h2 className="eyebrow">Your questionnaire runs</h2>
        {recent.length === 0 ? (
          <p className="mt-4 rounded-md border border-dashed border-rule px-6 py-8 text-center text-[14px] text-ink-soft">Nothing yet. Answers you produce are kept in this browser and listed here.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {recent.map((run) => (
              <RunRow key={run.id} run={run} />
            ))}
          </ul>
        )}
      </section>
    </Page>
  );
}

function RunRow({ run }: { run: Run }) {
  const navigate = useNavigate();
  const { active, start } = useRunner();
  const hasKey = useSettings((s) => !!s.apiKey);
  const isActive = active?.runId === run.id;
  const ready = run.results.length;
  const approved = run.results.filter((r) => r.approved).length;

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-md border border-rule bg-paper px-6 py-5">
      <div className="min-w-0 flex-1">
        <p className="font-display text-[18px] font-bold leading-snug tracking-tight">
          {run.title}
          {run.demo && <span className="ml-2 rounded-full bg-marker-soft px-2 py-0.5 align-middle font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-review">Demo run</span>}
        </p>
        <p className="mt-0.5 text-[13px] text-ink-soft">
          {when(run.createdAt)}, {accuracyText(run)}, {costText(run)}
        </p>
        <VerdictBar run={run} className="mt-3 max-w-[30rem]" />
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {run.status === "done" ? (
            <span className="text-[13px] text-ink-soft">
              {approved} of {run.questionCount} approved
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-review">
              <Icon name="clock" />
              {isActive ? "Running" : "Paused"}, {ready} of {run.questionCount} answers ready
            </span>
          )}
          <VerdictCounts run={run} />
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        {run.status === "paused" && !active && hasKey && (
          <Button
            onClick={() => {
              start(run.sourceId, run.id);
              navigate(`/questionnaire/${run.sourceId}`);
            }}
          >
            Resume
          </Button>
        )}
        {isActive && <Button onClick={() => navigate(`/questionnaire/${run.sourceId}`)}>See progress</Button>}
        {ready > 0 && (
          <Button kind="primary" onClick={() => navigate(`/run/${run.id}`)}>
            {run.status === "done" ? "Open answers" : "Open answers so far"}
          </Button>
        )}
      </div>
    </li>
  );
}
