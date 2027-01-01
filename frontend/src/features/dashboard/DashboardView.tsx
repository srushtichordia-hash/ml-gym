import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Flame,
  RefreshCw,
  Target,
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
    <div className="space-y-6">
      {/* Primary Mission Card */}
      <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#94a3b8]">
              <span className="rounded-md border border-[#242b36] bg-[#181d25] px-2.5 py-1 text-[#eceff4]">
                Stage {dashboard.current_stage.number}: {dashboard.current_stage.title}
              </span>
              <span className="rounded-md border border-[#242b36] bg-[#181d25] px-2.5 py-1 capitalize">
                {dashboard.current_topic.status.replace("_", " ")}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#eceff4]">
              {dashboard.current_topic.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#cbd5e1]">
              <span className="font-medium text-[#eceff4]">Today&apos;s goal: </span>
              {dashboard.today_objective}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onContinueLearning(dashboard.current_topic.id)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#3b82f6] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#2563eb]"
            >
              <span>Continue Learning</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("curriculum")}
              className="inline-flex items-center gap-2 rounded-lg border border-[#242b36] bg-[#181d25] px-4 py-2.5 text-sm font-medium text-[#eceff4] transition hover:border-[#3b82f6]/50"
            >
              <BookOpen className="h-4 w-4 text-[#94a3b8]" />
              <span>View Curriculum</span>
            </button>
          </div>
        </div>
      </section>

      {/* Adaptive Recommendations (Only from real learner activity) */}
      {dashboard.recommendations && dashboard.recommendations.length > 0 && (
        <section
          aria-label="Adaptive Next Steps"
          className="rounded-xl border border-[#f59e0b]/30 bg-[#f59e0b]/10 p-4"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#fbbf24]">
            Recommended Focus Based on Your Practice
          </p>
          <ul className="mt-2 space-y-2">
            {dashboard.recommendations.map((rec) => (
              <li
                key={rec.message}
                className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#eceff4]"
              >
                <span>{rec.message}</span>
                <button
                  type="button"
                  onClick={() => onNavigate(rec.action_tab)}
                  className="rounded-md border border-[#f59e0b]/40 bg-[#12161c] px-2.5 py-1 text-[11px] font-medium text-[#fbbf24] hover:bg-[#181d25]"
                >
                  Go Now
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Real Activity Stats */}
      <section aria-label="Real Learning Progress" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          label="Daily Streak"
          value={`${dashboard.daily_streak}d`}
          hint="Days with logged practice"
          icon={<Flame className="h-4 w-4 text-[#f59e0b]" />}
        />
        <StatCard
          label="Topics Completed"
          value={`${dashboard.topics_completed}`}
          hint={`of ${dashboard.total_authored_topics} core lessons`}
          icon={<CheckCircle2 className="h-4 w-4 text-[#10b981]" />}
        />
        <StatCard
          label="Needs Revision"
          value={`${dashboard.topics_requiring_revision}`}
          hint="Due or low confidence"
          icon={<RefreshCw className="h-4 w-4 text-[#f59e0b]" />}
        />
        <StatCard
          label="Problems Attempted"
          value={`${dashboard.problems_attempted}`}
          hint="Logged on TensorTonic"
          icon={<Target className="h-4 w-4 text-[#3b82f6]" />}
        />
        <StatCard
          label="Solved Solo"
          value={`${dashboard.independently_solved}`}
          hint="No hints or solution"
          icon={<CheckCircle2 className="h-4 w-4 text-[#10b981]" />}
        />
        <StatCard
          label="Solved w/ Help"
          value={`${dashboard.solved_with_assistance}`}
          hint="Used hints or solution"
          icon={<BookOpen className="h-4 w-4 text-[#94a3b8]" />}
        />
      </section>

      {/* Two-Column Core Workspace: Daily Study Plan + Assigned TensorTonic & Revisions */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Daily 90-Minute Learning Plan */}
        <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#eceff4]">
                Today&apos;s Study Plan ({today_plan.minutes_logged} / {today_plan.target_minutes} min)
              </h2>
              <p className="text-xs text-[#94a3b8]">
                Understand first, decompose next, then write code on TensorTonic.
              </p>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#94a3b8]">
              <Clock className="h-3.5 w-3.5" />
              <span>Available time:</span>
              <select
                aria-label="Daily study minutes"
                value={today_plan.target_minutes}
                onChange={(e) => onChangeTargetMinutes(Number(e.target.value))}
                className="rounded-md border border-[#242b36] bg-[#181d25] px-2 py-1 text-xs text-[#eceff4]"
              >
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
                <option value={90}>90 min (Default)</option>
                <option value={120}>120 min</option>
              </select>
            </label>
          </div>

          <ul className="space-y-2.5">
            {today_plan.blocks.map((block) => (
              <li
                key={block.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-[#242b36] bg-[#181d25] p-3"
              >
                <button
                  type="button"
                  onClick={() => onToggleBlock(block.id, !block.completed)}
                  className="flex items-start gap-3 text-left"
                >
                  {block.completed ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#10b981]" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[#64748b]" />
                  )}
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        block.completed ? "text-[#94a3b8] line-through" : "text-[#eceff4]"
                      }`}
                    >
                      {block.title}
                    </p>
                    <p className="text-xs text-[#94a3b8]">{block.description}</p>
                  </div>
                </button>

                <span className="shrink-0 rounded bg-[#0b0d10] px-2 py-1 font-mono text-xs text-[#cbd5e1]">
                  {block.minutes}m
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Assigned TensorTonic Problem + Weekly Progress + Upcoming Revisions */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-5">
            <h2 className="text-base font-semibold text-[#eceff4]">
              Today&apos;s Assigned TensorTonic Problem
            </h2>
            <p className="mt-1 text-xs text-[#94a3b8]">
              Write and test code only on TensorTonic after finishing your decomposition.
            </p>

            {dashboard.assigned_problem ? (
              <div className="mt-4 rounded-lg border border-[#242b36] bg-[#181d25] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-[#eceff4]">
                      {dashboard.assigned_problem.title}
                    </p>
                    <p className="mt-1 text-xs text-[#94a3b8]">
                      Status:{" "}
                      <span className="capitalize text-[#cbd5e1]">
                        {dashboard.assigned_problem.status.replace("_", " ")}
                      </span>{" "}
                      · Attempts: {dashboard.assigned_problem.attempts}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate("prep-tracker")}
                    className="rounded-lg border border-[#242b36] bg-[#12161c] px-3 py-1.5 text-xs font-medium text-[#eceff4] hover:border-[#3b82f6]/50"
                  >
                    1. Prepare Steps First
                  </button>
                  <a
                    href={dashboard.assigned_problem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#3b82f6] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2563eb]"
                  >
                    <span>2. Open on TensorTonic</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#94a3b8]">
                No TensorTonic problem assigned yet. Add one in Prep &amp; Tracker.
              </p>
            )}
          </section>

          {/* Weekly Progress */}
          <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-5">
            <h2 className="text-base font-semibold text-[#eceff4]">Weekly Study Minutes</h2>
            <p className="mt-0.5 text-xs text-[#94a3b8]">
              Actual logged minutes over the last 7 days.
            </p>
            <div className="mt-4 grid grid-cols-7 items-end gap-2">
              {dashboard.weekly_progress.map((day) => {
                const heightPct = Math.round((day.minutes_logged / maxWeeklyMinutes) * 100);
                return (
                  <div key={day.date} className="flex flex-col items-center gap-1.5">
                    <span className="font-mono text-[10px] text-[#94a3b8]">
                      {day.minutes_logged}m
                    </span>
                    <div className="flex h-20 w-full items-end rounded bg-[#181d25] p-1">
                      <div
                        className="w-full rounded-sm bg-[#3b82f6] transition-all"
                        style={{ height: `${Math.max(heightPct, day.minutes_logged > 0 ? 10 : 0)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-[#64748b]">
                      {day.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Upcoming Revisions */}
          <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[#eceff4]">
                <CalendarClock className="h-4 w-4 text-[#94a3b8]" />
                <span>Upcoming Revision Sessions</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("revision")}
                className="text-xs font-medium text-[#3b82f6] hover:underline"
              >
                Open Revision
              </button>
            </div>
            {dashboard.upcoming_revisions.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[#94a3b8]">
                No revision cards scheduled yet. Cards appear automatically as you complete
                lessons and practice exercises.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {dashboard.upcoming_revisions.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-[#242b36] bg-[#181d25] px-3 py-2 text-xs"
                  >
                    <span className="truncate pr-2 text-[#eceff4]">{item.topic_title}</span>
                    <span className="shrink-0 font-mono text-[#94a3b8]">{item.due_date}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#242b36] bg-[#12161c] p-4">
      <div className="flex items-center justify-between text-xs text-[#94a3b8]">
        <span>{label}</span>
        {icon}
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold text-[#eceff4]">{value}</p>
      <p className="mt-1 text-[11px] text-[#64748b]">{hint}</p>
    </div>
  );
}
