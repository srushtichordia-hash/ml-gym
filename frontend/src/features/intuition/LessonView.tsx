import {
  AlertTriangle,
  ArrowRight,
  Check,
  Circle,
  ExternalLink,
  FlaskConical,
  HelpCircle,
  ListChecks,
} from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { LessonDetailResponse, NavTab } from "../../types/mlgym";

interface LessonViewProps {
  topicId: string;
  onRefreshApp: () => Promise<void>;
  onNavigate: (tab: NavTab, visualExperimentId?: string) => void;
  onAskMentor: (prompt: string) => void;
}

export function LessonView({
  topicId,
  onRefreshApp,
  onNavigate,
  onAskMentor,
}: LessonViewProps) {
  const [data, setData] = useState<LessonDetailResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeStepNum, setActiveStepNum] = useState<number>(1);

  const [numInputs, setNumInputs] = useState<Record<string, string>>({});
  const [showHintId, setShowHintId] = useState<string | null>(null);
  const [numFeedback, setNumFeedback] = useState<
    Record<string, { correct: boolean; explanation: string }>
  >({});

  const [intSelections, setIntSelections] = useState<Record<string, number>>({});
  const [intFeedback, setIntFeedback] = useState<
    Record<string, { correct: boolean; explanation: string }>
  >({});

  const [confidence, setConfidence] = useState<number>(4);
  const [ownWords, setOwnWords] = useState<string>("");
  const [masteryMessage, setMasteryMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setNumFeedback({});
    setIntFeedback({});
    setMasteryMessage(null);
    api
      .getLesson(topicId)
      .then((res) => {
        if (!cancelled) {
          setData(res);
          const firstIncomplete = res.lesson.steps.find(
            (s) => !res.progress.steps_completed.includes(s.step_number)
          );
          setActiveStepNum(firstIncomplete ? firstIncomplete.step_number : 1);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load this lesson.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [topicId]);

  if (loading) {
    return (
      <div className="py-12 font-editorial text-lg italic text-[#78716C]">
        Opening textbook chapter...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="border-l-2 border-[#B4691E] bg-[#F2EDE4] p-5 text-sm text-[#1C1917]">
        {error ?? "Lesson unavailable."}
      </div>
    );
  }

  const { topic, lesson, progress } = data;
  const activeStep =
    lesson.steps.find((s) => s.step_number === activeStepNum) ?? lesson.steps[0];

  const handleMarkStepAndNext = async () => {
    try {
      const updated = await api.completeLessonStep(topic.id, activeStep.step_number);
      setData((prev) =>
        prev
          ? {
              ...prev,
              progress: {
                ...prev.progress,
                steps_completed: updated.steps_completed,
                mastery: updated.mastery,
              },
            }
          : prev
      );
      if (activeStep.step_number < lesson.steps.length) {
        setActiveStepNum(activeStep.step_number + 1);
      }
      await onRefreshApp();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save step.");
    }
  };

  const handleSubmitNumerical = async () => {
    const parsed: Record<string, number> = {};
    for (const ex of lesson.numerical_exercises) {
      const val = Number(numInputs[ex.id]);
      if (!Number.isNaN(val) && numInputs[ex.id]?.trim() !== "") {
        parsed[ex.id] = val;
      }
    }
    const res = await api.submitNumerical(topic.id, parsed);
    const fb: Record<string, { correct: boolean; explanation: string }> = {};
    for (const item of res.results) {
      fb[item.id] = { correct: item.correct, explanation: item.explanation };
    }
    setNumFeedback(fb);
    setData((prev) =>
      prev
        ? {
            ...prev,
            progress: {
              ...prev.progress,
              numerical_score: res.score,
              numerical_passed: res.passed,
              mastery: res.mastery,
            },
          }
        : prev
    );
    await onRefreshApp();
  };

  const handleSubmitIntuition = async () => {
    const res = await api.submitIntuition(topic.id, intSelections);
    const fb: Record<string, { correct: boolean; explanation: string }> = {};
    for (const item of res.results) {
      fb[item.id] = { correct: item.correct, explanation: item.explanation };
    }
    setIntFeedback(fb);
    setData((prev) =>
      prev
        ? {
            ...prev,
            progress: {
              ...prev.progress,
              intuition_score: res.score,
              intuition_passed: res.passed,
              mastery: res.mastery,
            },
          }
        : prev
    );
    await onRefreshApp();
  };

  const handleMasterySubmit = async () => {
    try {
      setMasteryMessage(null);
      const res = await api.submitMasteryCheck(topic.id, confidence, ownWords);
      setData((prev) =>
        prev
          ? {
              ...prev,
              topic: { ...prev.topic, status: res.status },
              progress: {
                ...prev.progress,
                confidence_rating: res.confidence_rating,
                mastery: res.mastery,
              },
            }
          : prev
      );
      setMasteryMessage(
        res.mastery.mastered
          ? "Topic mastered! The next topic in your curriculum is now unlocked."
          : "Summary saved! Finish any remaining checklist items below to unlock the next topic."
      );
      await onRefreshApp();
    } catch (err) {
      setMasteryMessage(err instanceof Error ? err.message : "Could not save check.");
    }
  };

  return (
    <div className="space-y-12">
      {/* Chapter Masthead */}
      <header className="border-b border-[#E2DBD0] pb-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B85038]">
              Intuition Engine · 10-Step Monograph
            </p>
            <h1 className="mt-2 font-editorial text-4xl font-semibold leading-tight text-[#1C1917]">
              {lesson.title}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-[#57534E]">
              {lesson.simple_summary}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {topic.visual_lab_id && (
              <button
                type="button"
                onClick={() => onNavigate("visual-lab", topic.visual_lab_id ?? undefined)}
                className="inline-flex items-center gap-1.5 border border-[#CFC5B6] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#1C1917] transition hover:border-[#1C1917]"
              >
                <FlaskConical className="h-3.5 w-3.5 text-[#3F624D]" />
                <span>Open Visual Lab</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate("prep-tracker")}
              className="inline-flex items-center gap-1.5 border border-[#CFC5B6] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#1C1917] transition hover:border-[#1C1917]"
            >
              <ListChecks className="h-3.5 w-3.5 text-[#B85038]" />
              <span>Problem Prep</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onAskMentor(
                  `Explain ${lesson.title} step ${activeStep.step_number} (${activeStep.label}) even more simply.`
                )
              }
              className="inline-flex items-center gap-1.5 border border-[#B4691E]/50 bg-[#F2EDE4] px-3 py-2 text-xs font-medium text-[#1C1917] transition hover:border-[#B4691E]"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#B4691E]" />
              <span>Explain this more simply</span>
            </button>
          </div>
        </div>
      </header>

      {/* Three-Zone Textbook Spread */}
      <section className="grid gap-10 lg:grid-cols-12">
        {/* Left Chapter Index */}
        <aside className="lg:col-span-3">
          <div className="sticky top-6 border-r border-[#E2DBD0] pr-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-[#78716C]">
              Learning Sequence ({progress.steps_completed.length}/10)
            </p>
            <ol className="space-y-1">
              {lesson.steps.map((step) => {
                const done = progress.steps_completed.includes(step.step_number);
                const active = step.step_number === activeStep.step_number;
                return (
                  <li key={step.step_number}>
                    <button
                      type="button"
                      onClick={() => setActiveStepNum(step.step_number)}
                      className={`flex w-full items-center gap-2.5 border-l-2 py-1.5 pl-3 text-left text-xs transition ${
                        active
                          ? "border-[#B85038] bg-[#F2EDE4] font-semibold text-[#1C1917]"
                          : "border-transparent text-[#57534E] hover:text-[#1C1917]"
                      }`}
                    >
                      {done ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#3F624D]" />
                      ) : (
                        <Circle className="h-3 w-3 shrink-0 text-[#A8A29E]" />
                      )}
                      <span className="font-mono text-[10px] text-[#78716C]">
                        {String(step.step_number).padStart(2, "0")}
                      </span>
                      <span className="truncate">{step.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>

        {/* Center Typeset Reading Column */}
        <article className="lg:col-span-6">
          <div className="max-w-[65ch]">
            <p className="font-mono text-xs uppercase tracking-widest text-[#B85038]">
              Section {activeStep.step_number} · {activeStep.label}
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold leading-snug text-[#1C1917]">
              {activeStep.title}
            </h2>

            <div className="mt-5 whitespace-pre-line text-[15px] leading-8 text-[#1C1917]">
              {activeStep.body}
            </div>

            {activeStep.diagram && <LessonDiagram diagram={activeStep.diagram} />}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DBD0] pt-5">
              <button
                type="button"
                disabled={activeStep.step_number <= 1}
                onClick={() => setActiveStepNum((n) => Math.max(1, n - 1))}
                className="border border-[#CFC5B6] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] disabled:opacity-40"
              >
                ← Previous Step
              </button>

              <button
                type="button"
                onClick={() => void handleMarkStepAndNext()}
                className="inline-flex items-center gap-2 bg-[#B85038] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#9C3F2A]"
              >
                <span>
                  {activeStep.step_number === 10
                    ? "Mark Step 10 Complete"
                    : "I Understand — Next Step"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </article>

        {/* Right Margin Notes: Common Mistakes & Quick Reference */}
        <aside className="space-y-5 lg:col-span-3">
          <div className="border-l-2 border-[#B4691E] bg-[#F2EDE4] p-4">
            <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#B4691E]">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Common Mistakes</span>
            </h3>
            <div className="mt-3 space-y-4">
              {lesson.common_mistakes.map((item) => (
                <div key={item.mistake} className="border-b border-[#E2DBD0] pb-3 text-xs last:border-b-0 last:pb-0">
                  <p className="font-semibold text-[#1C1917]">{item.mistake}</p>
                  <p className="mt-1 leading-relaxed text-[#57534E]">{item.why_it_happens}</p>
                  <p className="mt-1 font-medium text-[#3F624D]">Fix: {item.fix}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* Embedded Workbook Exercises */}
      <section className="border-t border-[#E2DBD0] pt-10">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B85038]">
            Workbook Practice
          </p>
          <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#1C1917]">
            Check Your Numbers &amp; Intuition
          </h2>
        </div>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Numerical Workbook */}
          <div className="border border-[#E2DBD0] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between border-b border-[#E2DBD0] pb-3">
              <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                Numerical Exercises
              </h3>
              {progress.numerical_passed && (
                <span className="font-mono text-xs font-semibold text-[#3F624D]">
                  ✓ Passed
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-[#78716C]">
              Work these out on paper first, then enter your numeric answers.
            </p>

            <div className="mt-5 divide-y divide-[#E2DBD0]">
              {lesson.numerical_exercises.map((ex, idx) => {
                const fb = numFeedback[ex.id];
                return (
                  <div key={ex.id} className="py-4 first:pt-0">
                    <p className="text-sm leading-relaxed text-[#1C1917]">
                      <span className="mr-2 font-mono text-xs text-[#78716C]">
                        {idx + 1}.
                      </span>
                      {ex.prompt}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <input
                        type="number"
                        step="any"
                        aria-label={ex.prompt}
                        value={numInputs[ex.id] ?? ""}
                        onChange={(e) =>
                          setNumInputs((prev) => ({ ...prev, [ex.id]: e.target.value }))
                        }
                        placeholder="Answer..."
                        className="w-36 border-b border-[#CFC5B6] bg-[#FAF7F2] px-3 py-1.5 font-mono text-xs text-[#1C1917] focus:border-[#B85038] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowHintId((prev) => (prev === ex.id ? null : ex.id))
                        }
                        className="text-xs text-[#78716C] underline underline-offset-4 hover:text-[#1C1917]"
                      >
                        {showHintId === ex.id ? "Hide hint" : "Show hint"}
                      </button>
                    </div>
                    {showHintId === ex.id && (
                      <p className="mt-2 text-xs text-[#B4691E]">Hint: {ex.hint}</p>
                    )}
                    {fb && (
                      <p
                        className={`mt-2 text-xs ${
                          fb.correct ? "text-[#3F624D]" : "text-[#B85038]"
                        }`}
                      >
                        {fb.correct ? "Correct. " : "Not quite. "}
                        {fb.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => void handleSubmitNumerical()}
              className="mt-4 bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#B85038]"
            >
              Check Numbers
            </button>
          </div>

          {/* Intuition Workbook */}
          <div className="border border-[#E2DBD0] bg-[#FFFFFF] p-6">
            <div className="flex items-center justify-between border-b border-[#E2DBD0] pb-3">
              <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                Intuition Questions
              </h3>
              {progress.intuition_passed && (
                <span className="font-mono text-xs font-semibold text-[#3F624D]">
                  ✓ Passed
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-[#78716C]">
              Verify why the math behaves the way it does.
            </p>

            <div className="mt-5 divide-y divide-[#E2DBD0]">
              {lesson.intuition_questions.map((q, idx) => {
                const fb = intFeedback[q.id];
                return (
                  <div key={q.id} className="py-4 first:pt-0">
                    <p className="text-sm font-medium text-[#1C1917]">
                      <span className="mr-2 font-mono text-xs text-[#78716C]">
                        {idx + 1}.
                      </span>
                      {q.question}
                    </p>
                    <div className="mt-2.5 space-y-2 pl-5">
                      {q.options.map((opt, oIdx) => (
                        <label
                          key={opt}
                          className="flex cursor-pointer items-start gap-2.5 text-xs text-[#57534E] hover:text-[#1C1917]"
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={intSelections[q.id] === oIdx}
                            onChange={() =>
                              setIntSelections((prev) => ({ ...prev, [q.id]: oIdx }))
                            }
                            className="mt-0.5 accent-[#B85038]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    {fb && (
                      <p
                        className={`mt-2 pl-5 text-xs ${
                          fb.correct ? "text-[#3F624D]" : "text-[#B85038]"
                        }`}
                      >
                        {fb.correct ? "Correct. " : "Try again. "}
                        {fb.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => void handleSubmitIntuition()}
              className="mt-4 bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#B85038]"
            >
              Check Intuition
            </button>
          </div>
        </div>
      </section>

      {/* Topic Mastery Gate & Self-Explanation */}
      <section className="border-t border-[#E2DBD0] pt-10">
        <h2 className="font-editorial text-2xl font-semibold text-[#1C1917]">
          Mastery Gate &amp; Next Practice
        </h2>
        <p className="mt-1 text-xs text-[#78716C]">
          All five checks below must be complete before the next curriculum topic unlocks.
        </p>

        <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          <GateItem label="10 Intuition Steps" done={progress.mastery.intuition_steps_done} />
          <GateItem label="Numerical Exercises" done={progress.mastery.numerical_passed} />
          <GateItem label="Intuition Questions" done={progress.mastery.intuition_passed} />
          <GateItem label="Problem Prep Done" done={progress.mastery.prep_completed} />
          <GateItem label="Practice / Check" done={progress.mastery.practice_verified} />
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-[#1C1917]">
              Explain this concept in 1–2 simple sentences of your own words:
            </label>
            <textarea
              rows={3}
              value={ownWords}
              onChange={(e) => setOwnWords(e.target.value)}
              placeholder="Write how you would explain this idea to a friend..."
              className="mt-2 w-full border border-[#CFC5B6] bg-[#FFFFFF] p-3 text-sm text-[#1C1917] focus:border-[#B85038] focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <label className="text-xs text-[#57534E]">
                Confidence:{" "}
                <select
                  value={confidence}
                  onChange={(e) => setConfidence(Number(e.target.value))}
                  className="ml-1 border-b border-[#CFC5B6] bg-transparent py-1 text-xs font-medium text-[#1C1917]"
                >
                  <option value={1}>1 — Very shaky</option>
                  <option value={2}>2 — Need more review</option>
                  <option value={3}>3 — Getting it</option>
                  <option value={4}>4 — Solid</option>
                  <option value={5}>5 — Ready to code solo</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => void handleMasterySubmit()}
                className="bg-[#3F624D] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#314e3d]"
              >
                Save Self-Explanation
              </button>
            </div>
            {masteryMessage && (
              <p className="mt-2.5 text-xs font-medium text-[#3F624D]">{masteryMessage}</p>
            )}
          </div>

          <div className="border-l-2 border-[#B85038] bg-[#F2EDE4] p-5 text-xs">
            <p className="font-semibold uppercase tracking-widest text-[#B85038]">
              Preparation &amp; TensorTonic Practice
            </p>
            <p className="mt-2 text-sm font-medium text-[#1C1917]">
              {lesson.prep_guidance.problem_name}
            </p>
            <p className="mt-1 font-mono text-xs text-[#57534E]">
              Tiny example: {lesson.prep_guidance.tiny_example}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate("prep-tracker")}
                className="border border-[#CFC5B6] bg-[#FAF7F2] px-3.5 py-2 font-medium text-[#1C1917] hover:border-[#1C1917]"
              >
                Open 10-Step Problem Prep
              </button>
              {topic.tensortonic_url && (
                <a
                  href={topic.tensortonic_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#1C1917] px-3.5 py-2 font-medium text-[#FAF7F2] hover:bg-[#B85038]"
                >
                  <span>Practice on TensorTonic</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function GateItem({ label, done }: { label: string; done: boolean }) {
  return (
    <div
      className={`flex items-center gap-2 border px-3 py-2 text-xs ${
        done
          ? "border-[#3F624D]/40 bg-[#3F624D]/10 font-medium text-[#3F624D]"
          : "border-[#E2DBD0] bg-[#FAF7F2] text-[#78716C]"
      }`}
    >
      {done ? (
        <Check className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <Circle className="h-3.5 w-3.5 shrink-0 text-[#A8A29E]" />
      )}
      <span>{label}</span>
    </div>
  );
}

function LessonDiagram({ diagram }: { diagram: Record<string, unknown> }) {
  const type = diagram.type;
  if (type === "grid" && Array.isArray(diagram.rows)) {
    const rows = diagram.rows as string[][];
    return (
      <figure className="my-6 border border-[#E2DBD0] bg-[#FFFFFF] p-5">
        <div className="inline-grid gap-1.5">
          {rows.map((row, rIdx) => (
            <div key={rIdx} className="flex gap-1.5">
              {row.map((cell, cIdx) => (
                <span
                  key={cIdx}
                  className="flex h-9 w-11 items-center justify-center border border-[#E2DBD0] bg-[#FAF7F2] font-mono text-xs text-[#1C1917]"
                >
                  {cell}
                </span>
              ))}
            </div>
          ))}
        </div>
        {typeof diagram.caption === "string" && (
          <figcaption className="mt-3 text-xs italic text-[#57534E]">
            {diagram.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (type === "vector_pair" && Array.isArray(diagram.a) && Array.isArray(diagram.b)) {
    const a = diagram.a as number[];
    const b = diagram.b as number[];
    const products = Array.isArray(diagram.products) ? (diagram.products as number[]) : null;
    return (
      <figure className="my-6 border border-[#E2DBD0] bg-[#FFFFFF] p-5 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {a.map((val, idx) => (
            <div
              key={idx}
              className="border border-[#E2DBD0] bg-[#FAF7F2] px-3 py-2 text-center"
            >
              <div className="text-[#B85038]">A[{idx}] = {val}</div>
              <div className="text-[#78716C]">{String(diagram.operator ?? "·")}</div>
              <div className="text-[#3F624D]">B[{idx}] = {b[idx]}</div>
              {products && (
                <div className="mt-1 border-t border-[#E2DBD0] pt-1 font-semibold text-[#1C1917]">
                  = {products[idx]}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 text-[#1C1917]">
          Result:{" "}
          <span className="font-semibold text-[#3F624D]">
            {Array.isArray(diagram.result)
              ? `[${(diagram.result as number[]).join(", ")}]`
              : String(diagram.result)}
          </span>
        </div>
      </figure>
    );
  }

  if (type === "triangle") {
    return (
      <figure className="my-6 graph-paper border border-[#E2DBD0] p-4">
        <svg viewBox="0 0 220 140" className="h-36 w-56">
          <line x1="30" y1="110" x2="150" y2="110" stroke="#B85038" strokeWidth="2.5" />
          <line x1="150" y1="110" x2="150" y2="30" stroke="#3F624D" strokeWidth="2.5" />
          <line x1="30" y1="110" x2="150" y2="30" stroke="#1C1917" strokeWidth="2.5" />
          <text x="85" y="128" fill="#B85038" fontSize="11">x = {String(diagram.x)}</text>
          <text x="158" y="74" fill="#3F624D" fontSize="11">y = {String(diagram.y)}</text>
          <text x="58" y="62" fill="#1C1917" fontSize="11">||v|| = {String(diagram.hypotenuse)}</text>
        </svg>
      </figure>
    );
  }

  if (type === "angle") {
    return (
      <figure className="my-6 graph-paper border border-[#E2DBD0] p-4">
        <svg viewBox="0 0 220 130" className="h-32 w-56">
          <line x1="25" y1="110" x2="195" y2="110" stroke="#CFC5B6" strokeWidth="1.5" />
          <line x1="25" y1="110" x2="25" y2="15" stroke="#CFC5B6" strokeWidth="1.5" />
          <line x1="25" y1="110" x2="165" y2="25" stroke="#B85038" strokeWidth="2.5" />
          <line x1="25" y1="110" x2="70" y2="83" stroke="#3F624D" strokeWidth="4" />
          <text x="76" y="78" fill="#3F624D" fontSize="10">A = [1, 1]</text>
          <text x="128" y="24" fill="#B85038" fontSize="10">B = [5, 5]</text>
          <text x="90" y="102" fill="#57534E" fontSize="10">
            cos = {String(diagram.similarity)}
          </text>
        </svg>
      </figure>
    );
  }

  return null;
}
