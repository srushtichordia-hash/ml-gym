import { Check, Lock, ArrowRight } from "lucide-react";
import { useState } from "react";
import type { CurriculumData, TopicNode } from "../../types/mlgym";

interface CurriculumViewProps {
  curriculum: CurriculumData;
  onOpenTopic: (topicId: string) => void;
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

export function CurriculumView({ curriculum, onOpenTopic }: CurriculumViewProps) {
  const [selectedStageId, setSelectedStageId] = useState<string>(
    curriculum.stages[0]?.id ?? "stage-1"
  );

  const activeStage =
    curriculum.stages.find((s) => s.id === selectedStageId) ?? curriculum.stages[0];

  if (!activeStage) return null;

  return (
    <div className="space-y-8">
      {/* Syllabus Masthead */}
      <header className="border-b border-[#E2DBD0] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85038]">
          Academic Syllabus
        </p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-[#1C1917]">
          Structured 8-Stage ML Curriculum
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
          Topics unlock only when prerequisites, intuition checks, and problem preparation are
          complete. Opening a lesson alone never unlocks the next stage.
        </p>

        {/* Horizontal Stage Index */}
        <div className="mt-6 flex flex-wrap gap-2">
          {curriculum.stages.map((stage) => {
            const isSelected = stage.id === activeStage.id;
            const roman = ROMAN[stage.number - 1] ?? String(stage.number);
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setSelectedStageId(stage.id)}
                className={`border px-3.5 py-2 text-left text-xs transition ${
                  isSelected
                    ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]"
                    : "border-[#E2DBD0] bg-[#FAF7F2] text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
                }`}
              >
                <div className="font-editorial text-sm font-semibold">
                  Stage {roman}
                </div>
                <div className="mt-0.5 font-mono text-[10px] opacity-80">
                  {stage.mastered_count}/{stage.total_count} mastered
                </div>
              </button>
            );
          })}
        </div>
      </header>

      {/* Active Stage Folio */}
      <section className="grid gap-10 lg:grid-cols-12">
        {/* Stage Overview & Objectives Column */}
        <div className="space-y-6 lg:col-span-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#B85038]">
              Stage {activeStage.number}
            </p>
            <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#1C1917]">
              {activeStage.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
              {activeStage.subtitle}
            </p>
          </div>

          <div className="border-l-2 border-[#CFC5B6] bg-[#F2EDE4] p-4 text-xs leading-relaxed">
            <p className="font-semibold uppercase tracking-wider text-[#1C1917]">
              Mastery Requirement
            </p>
            <p className="mt-1 text-[#57534E]">{activeStage.mastery_requirement}</p>
            {activeStage.prerequisite_titles.length > 0 && (
              <p className="mt-2.5 border-t border-[#E2DBD0] pt-2 text-[#57534E]">
                <span className="font-medium text-[#1C1917]">Requires: </span>
                {activeStage.prerequisite_titles.join(", ")}
              </p>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#78716C]">
              Learning Objectives
            </h3>
            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#57534E]">
              {activeStage.learning_objectives.map((obj, idx) => (
                <li key={obj} className="flex gap-2.5">
                  <span className="font-mono text-[11px] text-[#B85038]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Ruled Syllabus Topic List (Not Cards) */}
        <div className="lg:col-span-8">
          <div className="mb-2 flex items-center justify-between border-b border-[#1C1917] pb-2 text-[11px] font-semibold uppercase tracking-widest text-[#78716C]">
            <span>Syllabus Index</span>
            <span>Status</span>
          </div>

          <ul className="divide-y divide-[#E2DBD0] border-b border-[#E2DBD0]">
            {activeStage.topics.map((topic) => (
              <SyllabusRow key={topic.id} topic={topic} onOpenTopic={onOpenTopic} />
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function SyllabusRow({
  topic,
  onOpenTopic,
}: {
  topic: TopicNode;
  onOpenTopic: (topicId: string) => void;
}) {
  const isLocked = topic.status === "locked";
  const canOpen = !isLocked && topic.authored;

  return (
    <li
      className={`flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between ${
        isLocked ? "opacity-60" : ""
      }`}
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="font-mono text-xs text-[#78716C]">
            {String(topic.order).padStart(2, "0")}
          </span>
          <h3 className="font-editorial text-lg font-medium text-[#1C1917]">
            {topic.title}
          </h3>
          <StatusText status={topic.status} authored={topic.authored} />
        </div>

        <p className="pl-6 text-xs leading-relaxed text-[#57534E]">
          {topic.short_goal}
        </p>

        <div className="flex flex-wrap gap-3 pl-6 text-[11px] text-[#78716C]">
          {topic.prerequisite_titles.length > 0 && (
            <span>Requires: {topic.prerequisite_titles.join(" + ")}</span>
          )}
          {topic.authored ? (
            <span className="font-mono">
              Steps: {topic.steps_completed.length}/10
            </span>
          ) : (
            <span className="italic">Roadmap — Lesson Authoring Next</span>
          )}
        </div>
      </div>

      <div className="shrink-0 pl-6 sm:pl-0">
        {canOpen ? (
          <button
            type="button"
            onClick={() => onOpenTopic(topic.id)}
            className="inline-flex items-center gap-1.5 border border-[#B85038] bg-[#B85038] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#9C3F2A]"
          >
            <span>{topic.status === "in_progress" ? "Resume Lesson" : "Start Lesson"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : isLocked ? (
          <span className="inline-flex items-center gap-1 text-xs text-[#78716C]">
            <Lock className="h-3.5 w-3.5" />
            Locked
          </span>
        ) : (
          <span className="text-xs italic text-[#78716C]">In Roadmap</span>
        )}
      </div>
    </li>
  );
}

function StatusText({
  status,
  authored,
}: {
  status: TopicNode["status"];
  authored: boolean;
}) {
  if (!authored && status === "locked") {
    return (
      <span className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
        Locked
      </span>
    );
  }
  switch (status) {
    case "mastered":
      return (
        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#3F624D]">
          <Check className="h-3 w-3" />
          Mastered
        </span>
      );
    case "in_progress":
      return (
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#B85038]">
          In Progress
        </span>
      );
    case "available":
      return (
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#3F624D]">
          Available
        </span>
      );
    default:
      return (
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
          Locked
        </span>
      );
  }
}
