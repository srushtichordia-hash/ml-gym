import {
  ArrowRight,
  Check,
  Circle,
  ExternalLink,
} from "lucide-react";
import type { DashboardData, NavTab } from "../../types/mlgym";

interface DashboardViewProps {
  dashboard: DashboardData;
  onContinueLearning: (topicId: string) => void;
  onNavigate: (tab: NavTab) => void;
  onToggleBlock: (blockId: string, completed: boolean) => void;
  onChangeTargetMinutes: (minutes: number) => void;
}

export function DashboardView({
  dashboard,
  onContinueLearning,
  onNavigate,
  onToggleBlock,
  onChangeTargetMinutes,
}: DashboardViewProps) {
  const { today_plan } = dashboard;
  const maxWeeklyMinutes = Math.max(
    today_plan.target_minutes,
    ...dashboard.weekly_progress.map((d) => d.minutes_logged),
    1
  );

  return (
    <div className="space-y-10">
      {/* Adaptive Recommendations Callout (Real activity only) */}
      {dashboard.recommendations && dashboard.recommendations.length > 0 && (
        <section
          aria-label="Adaptive Next Steps"
          className="border-l-2 border-[#B4691E] bg-[#F2EDE4] px-5 py-4"
        >
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B4691E]">
            Tutor&apos;s Note · Suggested Next Focus
          </p>
          <ul className="mt-2 space-y-2">
            {dashboard.recommendations.map((rec) => (
              <li
                key={rec.message}
                className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#1C1917]"
              >
                <span>{rec.message}</span>
                <button
                  type="button"
                  onClick={() => onNavigate(rec.action_tab)}
                  className="border-b border-[#B85038] pb-0.5 text-xs font-medium text-[#B85038] hover:text-[#9C3F2A]"
                >
                  Open Section →
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Asymmetric Editorial Spread: 7 / 5 split separated by a thin hairline rule */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left Column: Lead Topic + Today's Study Session */}
        <div className="space-y-10 lg:col-span-7">
          <section className="border-b border-[#E2DBD0] pb-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#78716C]">
              <span className="font-semibold uppercase tracking-widest text-[#B85038]">
                Stage {dashboard.current_stage.number} · {dashboard.current_stage.title}
              </span>
              <span>·</span>
              <span className="capitalize">
                {dashboard.current_topic.status.replace("_", " ")}
              </span>
            </div>

            <h1 className="mt-3 font-editorial text-4xl font-semibold leading-tight tracking-tight text-[#1C1917]">
              {dashboard.current_topic.title}
            </h1>

            <p className="mt-3 max-w-xl text-base leading-relaxed text-[#57534E]">
              {dashboard.today_objective}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onContinueLearning(dashboard.current_topic.id)}
                className="inline-flex items-center gap-2 bg-[#B85038] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#9C3F2A]"
              >
                <span>Continue Learning</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate("curriculum")}
                className="border-b border-[#CFC5B6] pb-1 text-sm font-medium text-[#57534E] transition hover:border-[#1C1917] hover:text-[#1C1917]"
              >
                View Curriculum
              </button>
            </div>
          </section>

          {/* Daily Study Session Ledger */}
          <section>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-widest text-[#78716C]">
                  Today&apos;s Study Plan ({today_plan.minutes_logged} / {today_plan.target_minutes} min)
                </h2>
                <p className="mt-1 text-xs text-[#78716C]">
                  Understand first, decompose next, then write code on TensorTonic.
                </p>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#57534E]">
                <span>Pace:</span>
                <select
                  aria-label="Daily study minutes"
                  value={today_plan.target_minutes}
                  onChange={(e) => onChangeTargetMinutes(Number(e.target.value))}
                  className="border-b border-[#CFC5B6] bg-transparent py-1 text-xs font-medium text-[#1C1917] focus:border-[#B85038] focus:outline-none"
                >
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                  <option value={90}>90 min (Default)</option>
                  <option value={120}>120 min</option>
                </select>
              </label>
            </div>

            <ul className="divide-y divide-[#E2DBD0] border-y border-[#E2DBD0]">
              {today_plan.blocks.map((block) => (
                <li key={block.id} className="py-3.5">
                  <div className="flex items-start justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onToggleBlock(block.id, !block.completed)}
                      className="flex items-start gap-3 text-left"
                    >
                      {block.completed ? (
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3F624D]" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#A8A29E]" />
                      )}
                      <div>
                        <p
                          className={`text-sm font-medium ${
                            block.completed
                              ? "text-[#78716C] line-through"
                              : "text-[#1C1917]"
                          }`}
                        >
                          {block.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#78716C]">
                          {block.description}
                        </p>
                      </div>
                    </button>
                    <span className="shrink-0 font-mono text-xs text-[#78716C]">
                      {block.minutes}m
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column: Margin Assignment + Practice Ledger + Weekly Ink Bars + Revisions */}
        <aside className="space-y-8 lg:col-span-5 lg:border-l lg:border-[#E2DBD0] lg:pl-10">
          {/* Assigned TensorTonic Practice Note */}
          <section className="border-l-2 border-[#B85038] bg-[#F2EDE4] p-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B85038]">
              Today&apos;s Assigned TensorTonic Problem
            </p>
            {dashboard.assigned_problem ? (
              <div className="mt-2 space-y-3">
                <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
                  {dashboard.assigned_problem.title}
                </h2>
                <p className="text-xs text-[#57534E]">
                  Status:{" "}
                  <span className="capitalize font-medium text-[#1C1917]">
                    {dashboard.assigned_problem.status.replace("_", " ")}
                  </span>{" "}
                  · Attempts: {dashboard.assigned_problem.attempts}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate("prep-tracker")}
                    className="border border-[#CFC5B6] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition hover:border-[#1C1917]"
                  >
                    1. Prepare Steps First
                  </button>
                  <a
                    href={dashboard.assigned_problem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#1C1917] px-3.5 py-1.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#B85038]"
                  >
                    <span>2. Open on TensorTonic</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#57534E]">
                No TensorTonic problem assigned yet. Add one in Prep &amp; Tracker.
              </p>
            )}
          </section>

          {/* Real Practice Ledger (Typographic Table — No SaaS Stat Cards) */}
          <section aria-label="Real Learning Progress">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-[#78716C]">
              Practice Ledger
            </h2>
            <dl className="mt-3 divide-y divide-[#E2DBD0] border-y border-[#E2DBD0] text-sm">
              <LedgerRow label="Daily learning streak" value={`${dashboard.daily_streak}d`} />
              <LedgerRow
                label="Topics mastered"
                value={`${dashboard.topics_completed} / ${dashboard.total_authored_topics}`}
                tone="sage"
              />
              <LedgerRow
                label="Topics needing revision"
                value={`${dashboard.topics_requiring_revision}`}
                tone="ochre"
              />
              <LedgerRow
                label="TensorTonic attempted"
                value={`${dashboard.problems_attempted}`}
              />
              <LedgerRow
                label="Solved independently"
                value={`${dashboard.independently_solved}`}
                tone="sage"
              />
              <LedgerRow
                label="Solved with assistance"
                value={`${dashboard.solved_with_assistance}`}
              />
            </dl>
          </section>

          {/* Quiet Weekly Minutes Ink Chart */}
          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[#78716C]">
                Weekly Study Minutes
              </h2>
              <span className="text-[11px] text-[#78716C]">Last 7 days</span>
            </div>
            <div className="mt-4 grid grid-cols-7 items-end gap-2 border-b border-[#E2DBD0] pb-2">
              {dashboard.weekly_progress.map((day) => {
                const heightPct = Math.round((day.minutes_logged / maxWeeklyMinutes) * 100);
                return (
                  <div key={day.date} className="flex flex-col items-center gap-1.5">
                    <span className="font-mono text-[10px] text-[#78716C]">
                      {day.minutes_logged}m
                    </span>
                    <div className="flex h-16 w-full items-end bg-[#F2EDE4] p-0.5">
                      <div
                        className="w-full bg-[#B85038] transition-all"
                        style={{
                          height: `${Math.max(heightPct, day.minutes_logged > 0 ? 12 : 0)}%`,
                        }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-[#78716C]">
                      {day.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Upcoming Revisions */}
          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[#78716C]">
                Upcoming Revision Sessions
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("revision")}
                className="text-xs font-medium text-[#B85038] hover:underline"
              >
                Open Revision
              </button>
            </div>
            {dashboard.upcoming_revisions.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[#78716C]">
                No revision cards scheduled yet. Cards appear as you work through lessons and exercises.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#E2DBD0] border-t border-[#E2DBD0]">
                {dashboard.upcoming_revisions.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <span className="truncate pr-3 font-medium text-[#1C1917]">
                      {item.topic_title}
                    </span>
                    <span className="shrink-0 font-mono text-[#78716C]">
                      {item.due_date}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

function LedgerRow({
  label,
  value,
  tone = "ink",
}: {
  label: string;
  value: string;
  tone?: "ink" | "sage" | "ochre";
}) {
  const color =
    tone === "sage"
      ? "text-[#3F624D]"
      : tone === "ochre"
      ? "text-[#B4691E]"
      : "text-[#1C1917]";
  return (
    <div className="flex items-center justify-between py-2">
      <dt className="text-[#57534E]">{label}</dt>
      <dd className={`font-mono font-semibold ${color}`}>{value}</dd>
    </div>
  );
}
