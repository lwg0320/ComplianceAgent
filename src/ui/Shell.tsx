import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { useCatalog } from "../store/catalog";
import { useRunner } from "../store/runner";
import { useSettings } from "../store/settings";
import { AccuracyControl } from "./AccuracyControl";
import { Icon } from "./bits";
import { PRIVACY, SettingsDialog } from "./SettingsDialog";

type RailIcon = "home" | "form" | "book" | "chart";

function RailLink({ to, icon, label, title, end }: { to: string; icon: RailIcon; label: string; title: string; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      title={title}
      className={({ isActive }) =>
        `group flex w-full flex-col items-center gap-1 rounded-md py-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] transition-colors ${isActive ? "bg-stamp-wash text-stamp" : "text-ink-faint hover:bg-raised hover:text-ink"}`
      }
    >
      <Icon name={icon} className="h-[18px] w-[18px]" />
      {label}
    </NavLink>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const catalog = useCatalog((s) => s.catalog);
  const { apiKey, openSettings } = useSettings();
  const active = useRunner((s) => s.active);
  return (
    <div className="flex h-full">
      <aside className="flex w-[4.75rem] shrink-0 flex-col items-center gap-1 border-r border-rule bg-paper px-2 py-3" aria-label="Main">
        <Link to="/" title="Compliance Agent" aria-label="Compliance Agent, start" className="mb-3 flex h-10 w-10 items-center justify-center rounded-[0.8rem] bg-stamp text-white shadow-[0_8px_24px_-8px_rgba(43,57,232,0.7)]">
          <svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3.2 8.6l3.1 3.1 6.5-7.4" />
          </svg>
        </Link>
        <RailLink to="/" end icon="home" label="Start" title="Start" />
        {catalog?.questionnaires.map((q) => (
          <RailLink key={q.id} to={`/questionnaire/${q.id}`} icon="form" label="Form" title={`Questionnaire: APL ${q.aplNumber}`} />
        ))}
        {catalog?.guides.map((g) => (
          <RailLink key={g.id} to={`/guide/${g.id}`} icon="book" label="Guide" title={g.title} />
        ))}
        <RailLink to="/dev/eval" icon="chart" label="Score" title="Accuracy page" />
        <button
          type="button"
          onClick={() => openSettings(true)}
          title={apiKey ? "Settings" : "Settings: no API key yet"}
          className="relative mt-auto flex w-full flex-col items-center gap-1 rounded-md py-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-ink-faint transition-colors hover:bg-raised hover:text-ink"
        >
          <Icon name="gear" className="h-[18px] w-[18px]" />
          Settings
          {!apiKey && <span className="absolute right-3.5 top-1.5 h-2 w-2 rounded-full bg-review" aria-hidden="true" />}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-4 border-b border-rule bg-paper/85 px-5 backdrop-blur">
          <Link to="/" className="font-display text-[17px] font-extrabold tracking-tight text-ink">
            Compliance<span className="text-stamp">/</span>Agent
          </Link>
          {catalog?.planName && <span className="truncate font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-faint">{catalog.planName}</span>}
          <div className="ml-auto flex items-center gap-4">
            {active && (
              <Link
                to={active.kind === "section" ? `/guide/${active.sourceId}/${active.sectionId}` : `/questionnaire/${active.sourceId}`}
                className="flex items-center gap-2 rounded-full bg-stamp-wash px-3 py-1 text-[13px] font-semibold text-stamp ring-1 ring-inset ring-stamp/30"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-stamp motion-reduce:animate-none" />
                Run in progress
              </Link>
            )}
            <AccuracyControl />
            {!apiKey && (
              <button type="button" onClick={() => openSettings(true)} className="inline-flex items-center gap-1.5 text-[13px] text-review hover:underline">
                <Icon name="key" />
                No API key yet
              </button>
            )}
          </div>
        </header>
        <main className="min-h-0 flex-1">{children}</main>
        <footer className="shrink-0 border-t border-rule bg-desk px-5 py-1.5 font-mono text-[10.5px] tracking-wide text-ink-faint">{PRIVACY}</footer>
      </div>
      <SettingsDialog />
    </div>
  );
}

/** A normal scrolling page with a readable measure. */
export function Page({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="h-full overflow-auto">
      <div className={`rise mx-auto px-8 py-10 ${wide ? "max-w-[78rem]" : "max-w-[60rem]"}`}>{children}</div>
    </div>
  );
}
