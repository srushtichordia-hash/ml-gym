import { CheckCircle2, CircleDot, Lock, PlayCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import type { CurriculumData, TopicNode } from "../../types/mlgym";

interface CurriculumViewProps {
  curriculum: CurriculumData;
  onOpenTopic: (topicId: string) => void;
}

export function CurriculumView({ curriculum, onOpenTopic }: CurriculumViewProps) {
  const [selectedStageId, setSelectedStageId] = useState<string>(
    curriculum.stages[0]?.id ?? "stage-1"
  );

  const activeStage =
    curriculum.stages.find((s) => s.id === selectedStageId) ?? curriculum.stages[0];

  if (!activeStage) return null;

  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <h1 className="text-xl font-semibold text-[#eceff4]">
          Structured 8-Stage ML Curriculum
        </h1>
        <p className="mt-1 text-sm text-[#94a3b8]">
          Topics unlock only when you finish their prerequisites, exercises, and problem prep.
          Simply opening a lesson will not unlock the next stage.
        </p>

        {/* Stage Selector */}
        <div className="mt-4 flex flex-wrap gap-2">
          {curriculum.stages.map((stage) => {
            const isSelected = stage.id === activeStage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setSelectedStageId(stage.id)}
                className={`rounded-lg border px-3 py-2 text-left text-xs transition ${
                  isSelected
                    ? "border-[#3b82f6] bg-[#3b82f6]/15 text-[#eceff4]"
                    : "border-[#242b36] bg-[#181d25] text-[#94a3b8] hover:text-[#eceff4]"
                }`}
              >
                <div className="font-semibold">Stage {stage.number}</div>
                <div className="mt-0.5 text-[11px] opacity-80">
                  {stage.mastered_count}/{stage.total_count} mastered
                </div>
              </button>
            );
          })}
        </div>
      </header>

      {/* Active Stage Details */}
      <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <div className="flex flex-col gap-4 border-b border-[#242b36] pb-5 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#3b82f6]">
              Stage {activeStage.number}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-[#eceff4]">{activeStage.title}</h2>
            <p className="mt-1 text-sm text-[#94a3b8]">{activeStage.subtitle}</p>
          </div>
          <div className="rounded-lg border border-[#242b36] bg-[#181d25] p-3 text-xs text-[#cbd5e1] md:max-w-xs">
            <p className="font-semibold text-[#eceff4]">Stage Mastery Rule</p>
            <p className="mt-1 text-[#94a3b8]">{activeStage.mastery_requirement}</p>
            {activeStage.prerequisite_titles.length > 0 && (
              <p className="mt-2 text-[#94a3b8]">
                <span className="font-medium text-[#eceff4]">Prerequisites: </span>
                {activeStage.prerequisite_titles.join(", ")}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#94a3b8]">
            Learning Objectives
          </p>
          <ul className="mt-2 grid gap-2 md:grid-cols-3">
            {activeStage.learning_objectives.map((obj) => (
              <li
                key={obj}
                className="rounded-lg border border-[#242b36] bg-[#181d25] p-3 text-xs leading-relaxed text-[#cbd5e1]"
              >
                {obj}
              </li>
            ))}
          </ul>
        </div>

        {/* Topics Grid */}
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {activeStage.topics.map((topic) => (
            <TopicCard key={topic.id} topic={topic} onOpenTopic={onOpenTopic} />
          ))}
        </div>
      </section>
    </div>
  );
}

function TopicCard({
  topic,
  onOpenTopic,
}: {
  topic: TopicNode;
  onOpenTopic: (topicId: string) => void;
}) {
  const isLocked = topic.status === "locked";
  const canOpen = !isLocked && topic.authored;

  return (
    <div
      className={`flex flex-col justify-between rounded-xl border p-4 transition ${
        isLocked
          ? "border-[#1f2630] bg-[#101318] opacity-75"
          : "border-[#242b36] bg-[#181d25]"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] text-[#64748b]">
              Topic {topic.order}
            </span>
            <h3 className="text-sm font-semibold text-[#eceff4]">{topic.title}</h3>
          </div>
          <StatusBadge status={topic.status} authored={topic.authored} />
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[#94a3b8]">{topic.short_goal}</p>

        {topic.prerequisite_titles.length > 0 && (
          <p className="mt-2 text-[11px] text-[#64748b]">
            Requires: {topic.prerequisite_titles.join(" + ")}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#242b36] pt-3">
        <div className="flex items-center gap-2 text-[11px] text-[#94a3b8]">
          {topic.authored ? (
            <span className="font-mono">
              Steps: {topic.steps_completed.length}/10
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[#64748b]">
              <Sparkles className="h-3 w-3" />
              Roadmap — Lesson Authoring Next
            </span>
          )}
        </div>

        {canOpen ? (
          <button
            type="button"
            onClick={() => onOpenTopic(topic.id)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3b82f6] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2563eb]"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            <span>{topic.status === "in_progress" ? "Resume Lesson" : "Start Lesson"}</span>
          </button>
        ) : isLocked ? (
          <span className="inline-flex items-center gap-1 text-xs text-[#64748b]">
            <Lock className="h-3.5 w-3.5" />
            Locked
          </span>
        ) : (
          <span className="text-xs text-[#64748b]">Scheduled in Roadmap</span>
        )}
      </div>
    </div>
  );
}

function StatusBadge({
  status,
  authored,
}: {
  status: TopicNode["status"];
  authored: boolean;
}) {
  if (!authored && status === "locked") {
    return (
      <span className="rounded-md border border-[#242b36] bg-[#12161c] px-2 py-0.5 text-[11px] text-[#64748b]">
        Locked
      </span>
    );
  }
  switch (status) {
    case "mastered":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#10b981]/15 px-2 py-0.5 text-[11px] font-medium text-[#10b981]">
          <CheckCircle2 className="h-3 w-3" />
          Mastered
        </span>
      );
    case "in_progress":
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-[#3b82f6]/15 px-2 py-0.5 text-[11px] font-medium text-[#60a5fa]">
          <CircleDot className="h-3 w-3" />
          In Progress
        </span>
      );
    case "available":
      return (
        <span className="rounded-md bg-[#10b981]/10 px-2 py-0.5 text-[11px] font-medium text-[#34d399]">
          Available
        </span>
      );
    default:
      return (
        <span className="rounded-md border border-[#242b36] bg-[#12161c] px-2 py-0.5 text-[11px] text-[#64748b]">
          Locked
        </span>
      );
  }
}
