// Small shared pieces: icons, chips, buttons.
import { useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { ItemStatus, Verdict } from "../types";
import { STATUS_LABEL, VERDICT_LABEL, VERDICT_MEANING, VERDICT_ORDER } from "./labels";

type IconName = "check" | "cross" | "alert" | "question" | "split" | "flag" | "gear" | "left" | "right" | "external" | "search" | "clock" | "info" | "home" | "form" | "book" | "chart" | "arrow" | "key";

const PATHS: Record<IconName, ReactNode> = {
  check: <path d="M3.5 8.5l3 3 6-7" />,
  cross: <path d="M4 4l8 8M12 4l-8 8" />,
  alert: (
    <>
      <path d="M8 2.2L14.3 13H1.7L8 2.2z" />
      <path d="M8 6.5v3.2M8 11.4v.1" />
    </>
  ),
  question: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M6.3 6.4a1.8 1.8 0 113 1.3c-.7.6-1.3.9-1.3 1.8M8 11.6v.1" />
    </>
  ),
  split: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 2v12" />
      <path d="M8 2a6 6 0 010 12z" fill="currentColor" stroke="none" />
    </>
  ),
  flag: <path d="M4 14V2.5h7.5l-1.6 2.8 1.6 2.8H4" />,
  gear: (
    <>
      <circle cx="8" cy="8" r="2.2" />
      <path d="M8 1.6v2M8 12.4v2M1.6 8h2M12.4 8h2M3.5 3.5l1.4 1.4M11.1 11.1l1.4 1.4M3.5 12.5l1.4-1.4M11.1 4.9l1.4-1.4" />
    </>
  ),
  left: <path d="M10 3L5 8l5 5" />,
  right: <path d="M6 3l5 5-5 5" />,
  external: <path d="M9 3h4v4M13 3L7.5 8.5M11 9.5V13H3V5h3.5" />,
  search: (
    <>
      <circle cx="7" cy="7" r="4.3" />
      <path d="M10.3 10.3L14 14" />
    </>
  ),
  info: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 7.4v3.4M8 5.1v.1" />
    </>
  ),
  home: <path d="M2.5 7.5L8 2.5l5.5 5V13.5h-3.6V9.8H6.1v3.7H2.5z" />,
  form: (
    <>
      <rect x="3" y="2" width="10" height="12" rx="1.5" />
      <path d="M5.6 5.5h4.8M5.6 8h4.8M5.6 10.5h2.6" />
    </>
  ),
  book: (
    <>
      <path d="M8 4.2C6.6 3.2 4.6 2.9 2.5 3.2v9c2.1-.3 4.1 0 5.5 1 1.4-1 3.4-1.3 5.5-1v-9c-2.1-.3-4.1 0-5.5 1z" />
      <path d="M8 4.2v9" />
    </>
  ),
  chart: <path d="M2.5 13.5h11M4.5 11V7.5M8 11V3.5M11.5 11V6" />,
  arrow: <path d="M5 11l6-6M6 5h5v5" />,
  key: (
    <>
      <circle cx="5.2" cy="10.8" r="2.7" />
      <path d="M7.2 8.8l5.6-5.6M10.6 5.4l1.7 1.7" />
    </>
  ),
  clock: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 4.5V8l2.3 1.5" />
    </>
  ),
};

export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      {PATHS[name]}
    </svg>
  );
}

const VERDICT_STYLE: Record<Verdict, { icon: IconName; cls: string }> = {
  conflict: { icon: "alert", cls: "bg-conflict-wash text-conflict ring-conflict/35" },
  needs_review: { icon: "question", cls: "bg-review-wash text-review ring-review/35" },
  partial: { icon: "split", cls: "bg-partial-wash text-partial ring-partial/35" },
  not_found: { icon: "cross", cls: "bg-notfound-wash text-notfound ring-notfound/30" },
  covered: { icon: "check", cls: "bg-covered-wash text-covered ring-covered/35" },
};

/** Always an icon and a word, never colour alone. */
export function VerdictChip({ verdict, count, size = "md" }: { verdict: Verdict; count?: number; size?: "sm" | "md" }) {
  const s = VERDICT_STYLE[verdict];
  return (
    <span title={VERDICT_MEANING[verdict]} className={`inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap ring-1 ring-inset ${s.cls} ${size === "sm" ? "px-2 py-0.5 text-[12px]" : "px-2.5 py-1 text-[13px]"}`}>
      <Icon name={s.icon} />
      {VERDICT_LABEL[verdict]}
      {count !== undefined && <span className="font-normal tabular-nums">{count}</span>}
    </span>
  );
}

/**
 * An info button with an explanation that shows on hover, on keyboard focus, and after a tap.
 * The panel is placed in window coordinates so that it is never cut off by a scrolling area or
 * the window edge: below the button when there is room, otherwise above, otherwise as high as it fits.
 */
export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const tip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ left: 0, top: 0 });
  const place = (e: { currentTarget: HTMLElement }) => {
    const r = e.currentTarget.getBoundingClientRect();
    const w = tip.current?.offsetWidth ?? 432;
    const h = tip.current?.offsetHeight ?? 500;
    const edge = 12;
    const left = Math.max(edge, Math.min(r.left, window.innerWidth - w - edge));
    const below = r.bottom + 6;
    const above = r.top - 6 - h;
    const top = below + h + edge <= window.innerHeight ? below : above >= edge ? above : Math.max(edge, window.innerHeight - h - edge);
    setAt({ left, top });
  };
  return (
    <div className="info inline-flex" onMouseEnter={place} onFocus={place}>
      <button type="button" aria-label={label} className="flex h-6 w-6 items-center justify-center rounded-full text-ink-soft hover:bg-rule-soft hover:text-ink">
        <Icon name="info" />
      </button>
      <div ref={tip} role="tooltip" style={at} className="info-tip fixed z-50 w-[27rem] max-w-[calc(100vw-1.5rem)]">
        <div className="rounded-md border border-rule bg-raised p-4 text-left font-sans text-[13.5px] font-normal normal-case tracking-normal leading-snug text-ink shadow-xl shadow-black/15">{children}</div>
      </div>
    </div>
  );
}

/** The info button beside any set of verdicts: what each one means and what to do with it. */
export function VerdictInfo() {
  return (
    <InfoTip label="What the verdicts mean">
      <dl className="space-y-3">
        {VERDICT_ORDER.map((v) => (
          <div key={v}>
            <dt>
              <VerdictChip verdict={v} size="sm" />
            </dt>
            <dd className="mt-1 text-ink-soft">{VERDICT_MEANING[v]}</dd>
          </div>
        ))}
      </dl>
    </InfoTip>
  );
}

const STATUS_STYLE: Record<ItemStatus, { icon: IconName; cls: string }> = {
  covered: { icon: "check", cls: "text-covered" },
  not_covered: { icon: "cross", cls: "text-notfound" },
  conflict: { icon: "alert", cls: "text-conflict" },
  needs_review: { icon: "question", cls: "text-review" },
};

export function StatusMark({ status }: { status: ItemStatus }) {
  const s = STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${s.cls}`}>
      <Icon name={s.icon} />
      {STATUS_LABEL[status]}
    </span>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "secondary" | "quiet" };

export function Button({ kind = "secondary", className = "", ...rest }: ButtonProps) {
  const base = "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-[14px] font-semibold leading-tight transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  const kinds = {
    primary: "bg-stamp text-white hover:bg-stamp-dark shadow-[0_6px_20px_-8px_rgba(43,57,232,0.6)]",
    secondary: "border border-rule bg-raised text-ink hover:border-ink-faint",
    quiet: "text-stamp hover:bg-stamp-wash",
  };
  return <button type="button" className={`${base} ${kinds[kind]} ${className}`} {...rest} />;
}

/** A thin progress bar with its numbers said in words beside it by the caller. */
export function Bar({ done, total, tone = "stamp" }: { done: number; total: number; tone?: "stamp" | "ink" }) {
  const pct = total > 0 ? Math.min(100, (done / total) * 100) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-rule" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      <div className={`h-full rounded-full ${tone === "stamp" ? "bg-stamp" : "bg-ink-soft"}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export const when = (ms: number) => new Date(ms).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
