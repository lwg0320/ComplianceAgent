// How a saved run is described in lists.
import { MODELS } from "../config/models";
import { formatCost } from "../pipeline/estimate";
import type { Run } from "../store/runs";
import type { Verdict } from "../types";
import { VerdictChip, VerdictInfo } from "./bits";
import { VERDICT_ORDER } from "./labels";

export const verdictCounts = (run: Run) => {
  const counts = Object.fromEntries(VERDICT_ORDER.map((v) => [v, 0])) as Record<Verdict, number>;
  for (const r of run.results) counts[r.verdict]++;
  return counts;
};

export function VerdictCounts({ run }: { run: Run }) {
  const counts = verdictCounts(run);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {VERDICT_ORDER.filter((v) => counts[v] > 0).map((v) => (
        <VerdictChip key={v} verdict={v} count={counts[v]} size="sm" />
      ))}
      {run.results.length > 0 && <VerdictInfo />}
    </div>
  );
}

const BAR_TONE: Record<Verdict, string> = {
  conflict: "bg-conflict",
  needs_review: "bg-review",
  partial: "bg-partial",
  not_found: "bg-notfound",
  covered: "bg-covered",
};

/** The run at a glance: one strip, each verdict's share of the answers. The chips beside it carry the words. */
export function VerdictBar({ run, className = "" }: { run: Run; className?: string }) {
  const counts = verdictCounts(run);
  const total = run.results.length;
  if (total === 0) return null;
  return (
    <div className={`flex h-2 w-full gap-0.5 overflow-hidden rounded-full ${className}`} aria-hidden="true">
      {VERDICT_ORDER.filter((v) => counts[v] > 0).map((v) => (
        <span key={v} className={BAR_TONE[v]} style={{ flexGrow: counts[v], flexBasis: 0 }} />
      ))}
    </div>
  );
}

export const accuracyText = (run: Pick<Run, "models">) => {
  const { fullReading, secondOpinion } = run.models;
  // MODELS[…].label is "Standard" or "Maximum accuracy"
  const word = (m: keyof typeof MODELS) => MODELS[m].label.replace(/ accuracy$/, "");
  return fullReading === secondOpinion ? `${word(fullReading)} accuracy` : `${word(fullReading)} reading, ${word(secondOpinion).toLowerCase()} second opinion`;
};

export const costText = (run: Run) => {
  const cost = run.cost > 0 ? `${formatCost(run.cost)} spent` : "no cost";
  const minutes = run.activeMs ? Math.max(1, Math.round(run.activeMs / 60_000)) : 0;
  return minutes ? `${cost}, ${minutes} ${minutes === 1 ? "minute" : "minutes"} of running` : cost;
};
