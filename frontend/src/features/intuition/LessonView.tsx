import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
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
      <div className="rounded-xl border border-[#242b36] bg-[#12161c] p-8 text-sm text-[#94a3b8]">
        Loading Intuition Engine lesson...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-6 text-sm text-amber-200">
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
    <div className="space-y-6">
      {/* Lesson Header */}
      <header className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#3b82f6]">
              Intuition Engine · 10-Step Method
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-[#eceff4]">{lesson.title}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#cbd5e1]">
              {lesson.simple_summary}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {topic.visual_lab_id && (
              <button
                type="button"
                onClick={() => onNavigate("visual-lab", topic.visual_lab_id ?? undefined)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#242b36] bg-[#181d25] px-3 py-2 text-xs font-medium text-[#eceff4] hover:border-[#3b82f6]/50"
              >
                <FlaskConical className="h-3.5 w-3.5 text-[#3b82f6]" />
                <span>Open Visual Lab</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate("prep-tracker")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#242b36] bg-[#181d25] px-3 py-2 text-xs font-medium text-[#eceff4] hover:border-[#3b82f6]/50"
            >
              <ListChecks className="h-3.5 w-3.5 text-[#10b981]" />
              <span>Problem Prep</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onAskMentor(`Explain ${lesson.title} step ${activeStep.step_number} (${activeStep.label}) even more simply.`)
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#242b36] bg-[#181d25] px-3 py-2 text-xs font-medium text-[#eceff4] hover:border-[#f59e0b]/50"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#f59e0b]" />
              <span>Explain this more simply</span>
            </button>
          </div>
        </div>
      </header>

      {/* 10-Step Intuition Engine */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Step Rail */}
        <div className="rounded-xl border border-[#242b36] bg-[#12161c] p-4 lg:col-span-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#94a3b8]">
            Learning Sequence ({progress.steps_completed.length}/10)
          </p>
          <ol className="space-y-1.5">
            {lesson.steps.map((step) => {
              const done = progress.steps_completed.includes(step.step_number);
              const active = step.step_number === activeStep.step_number;
              return (
                <li key={step.step_number}>
                  <button
                    type="button"
                    onClick={() => setActiveStepNum(step.step_number)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition ${
                      active
                        ? "bg-[#3b82f6]/15 text-[#eceff4] ring-1 ring-[#3b82f6]/40"
                        : "text-[#94a3b8] hover:bg-[#181d25] hover:text-[#eceff4]"
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10b981]" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-[#64748b]" />
                    )}
                    <span className="font-mono text-[11px] text-[#64748b]">
                      {String(step.step_number).padStart(2, "0")}
                    </span>
                    <span className="font-semibold">{step.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Active Step Content */}
        <div className="flex flex-col justify-between rounded-xl border border-[#242b36] bg-[#12161c] p-6 lg:col-span-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#3b82f6]/15 px-2 py-0.5 font-mono text-xs font-semibold text-[#60a5fa]">
                STEP {activeStep.step_number} · {activeStep.label}
              </span>
            </div>
            <h2 className="mt-3 text-xl font-semibold text-[#eceff4]">{activeStep.title}</h2>

            <div className="mt-4 whitespace-pre-line text-sm leading-7 text-[#cbd5e1]">
              {activeStep.body}
            </div>

            {activeStep.diagram && <LessonDiagram diagram={activeStep.diagram} />}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#242b36] pt-4">
            <button
              type="button"
              disabled={activeStep.step_number <= 1}
              onClick={() => setActiveStepNum((n) => Math.max(1, n - 1))}
              className="rounded-lg border border-[#242b36] bg-[#181d25] px-3 py-2 text-xs font-medium text-[#cbd5e1] disabled:opacity-40"
            >
              Previous Step
            </button>

            <button
              type="button"
              onClick={() => void handleMarkStepAndNext()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#3b82f6] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563eb]"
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
      </section>

      {/* Common Mistakes */}
      <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-[#eceff4]">
          <AlertTriangle className="h-4 w-4 text-[#f59e0b]" />
          <span>Common Mistakes to Avoid</span>
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {lesson.common_mistakes.map((item) => (
            <div
              key={item.mistake}
              className="rounded-lg border border-[#242b36] bg-[#181d25] p-4 text-xs"
            >
              <p className="font-semibold text-[#eceff4]">{item.mistake}</p>
              <p className="mt-1.5 text-[#94a3b8]">
                <span className="text-[#cbd5e1]">Why: </span>
                {item.why_it_happens}
              </p>
              <p className="mt-1.5 text-[#10b981]">
                <span className="font-medium">Fix: </span>
                {item.fix}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Numerical Exercises & Intuition Check */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#eceff4]">Numerical Exercises</h2>
            {progress.numerical_passed && (
              <span className="rounded bg-[#10b981]/15 px-2 py-0.5 text-xs font-medium text-[#10b981]">
                Passed
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#94a3b8]">
            Solve these with pen and paper first. Enter numbers only.
          </p>

          <div className="mt-4 space-y-4">
            {lesson.numerical_exercises.map((ex) => {
              const fb = numFeedback[ex.id];
              return (
                <div key={ex.id} className="rounded-lg border border-[#242b36] bg-[#181d25] p-4">
                  <p className="text-xs leading-relaxed text-[#eceff4]">{ex.prompt}</p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      aria-label={ex.prompt}
                      value={numInputs[ex.id] ?? ""}
                      onChange={(e) =>
                        setNumInputs((prev) => ({ ...prev, [ex.id]: e.target.value }))
                      }
                      placeholder="Your number..."
                      className="w-40 rounded-md border border-[#242b36] bg-[#0b0d10] px-3 py-1.5 font-mono text-xs text-[#eceff4]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowHintId((prev) => (prev === ex.id ? null : ex.id))
                      }
                      className="text-xs text-[#94a3b8] hover:text-[#eceff4]"
                    >
                      {showHintId === ex.id ? "Hide hint" : "Show hint"}
                    </button>
                  </div>
                  {showHintId === ex.id && (
                    <p className="mt-2 text-xs text-[#f59e0b]">Hint: {ex.hint}</p>
                  )}
                  {fb && (
                    <p
                      className={`mt-2 text-xs ${
                        fb.correct ? "text-[#10b981]" : "text-amber-300"
                      }`}
                    >
                      {fb.correct ? "Correct! " : "Not quite. "}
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
            className="mt-4 rounded-lg bg-[#3b82f6] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563eb]"
          >
            Check Numbers
          </button>
        </section>

        <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#eceff4]">Intuition Questions</h2>
            {progress.intuition_passed && (
              <span className="rounded bg-[#10b981]/15 px-2 py-0.5 text-xs font-medium text-[#10b981]">
                Passed
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#94a3b8]">
            Make sure you understand WHY the idea works.
          </p>

          <div className="mt-4 space-y-4">
            {lesson.intuition_questions.map((q) => {
              const fb = intFeedback[q.id];
              return (
                <div key={q.id} className="rounded-lg border border-[#242b36] bg-[#181d25] p-4">
                  <p className="text-xs font-medium text-[#eceff4]">{q.question}</p>
                  <div className="mt-2.5 space-y-1.5">
                    {q.options.map((opt, idx) => (
                      <label
                        key={opt}
                        className="flex cursor-pointer items-start gap-2 text-xs text-[#cbd5e1]"
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={intSelections[q.id] === idx}
                          onChange={() =>
                            setIntSelections((prev) => ({ ...prev, [q.id]: idx }))
                          }
                          className="mt-0.5"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                  {fb && (
                    <p
                      className={`mt-2 text-xs ${
                        fb.correct ? "text-[#10b981]" : "text-amber-300"
                      }`}
                    >
                      {fb.correct ? "Correct! " : "Try again. "}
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
            className="mt-4 rounded-lg bg-[#3b82f6] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563eb]"
          >
            Check Intuition
          </button>
        </section>
      </div>

      {/* Mastery Gate & Next Actions */}
      <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <h2 className="text-base font-semibold text-[#eceff4]">
          Topic Mastery Gate &amp; TensorTonic Next Step
        </h2>
        <p className="mt-1 text-xs text-[#94a3b8]">
          All five items below must be complete to mark this topic mastered and unlock the next topic.
        </p>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          <GateItem
            label="10 Intuition Steps"
            done={progress.mastery.intuition_steps_done}
          />
          <GateItem label="Numerical Exercises" done={progress.mastery.numerical_passed} />
          <GateItem label="Intuition Questions" done={progress.mastery.intuition_passed} />
          <GateItem label="Problem Prep Done" done={progress.mastery.prep_completed} />
          <GateItem label="Practice / Check" done={progress.mastery.practice_verified} />
        </div>

        <div className="mt-5 grid gap-4 border-t border-[#242b36] pt-5 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#eceff4]">
              Explain this concept in 1–2 simple sentences of your own words:
            </label>
            <textarea
              rows={3}
              value={ownWords}
              onChange={(e) => setOwnWords(e.target.value)}
              placeholder="Write how you would explain this to a friend..."
              className="mt-2 w-full rounded-lg border border-[#242b36] bg-[#0b0d10] p-3 text-xs text-[#eceff4]"
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="text-xs text-[#94a3b8]">
                Confidence (1–5):{" "}
                <select
                  value={confidence}
                  onChange={(e) => setConfidence(Number(e.target.value))}
                  className="ml-1 rounded border border-[#242b36] bg-[#181d25] px-2 py-1 text-xs text-[#eceff4]"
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
                className="rounded-lg bg-[#10b981] px-4 py-2 text-xs font-medium text-[#06130e] hover:bg-[#34d399]"
              >
                Save Self-Explanation
              </button>
            </div>
            {masteryMessage && (
              <p className="mt-2 text-xs text-[#cbd5e1]">{masteryMessage}</p>
            )}
          </div>

          <div className="rounded-lg border border-[#242b36] bg-[#181d25] p-4 text-xs">
            <p className="font-semibold text-[#eceff4]">
              Preparation &amp; TensorTonic Practice
            </p>
            <p className="mt-1 text-[#94a3b8]">
              Target problem:{" "}
              <span className="text-[#eceff4]">{lesson.prep_guidance.problem_name}</span>
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#94a3b8]">
              Tiny example: {lesson.prep_guidance.tiny_example}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate("prep-tracker")}
                className="rounded-lg border border-[#242b36] bg-[#12161c] px-3 py-2 font-medium text-[#eceff4] hover:border-[#3b82f6]/50"
              >
                Open 10-Step Problem Prep
              </button>
              {topic.tensortonic_url && (
                <a
                  href={topic.tensortonic_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#3b82f6] px-3 py-2 font-medium text-white hover:bg-[#2563eb]"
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
      className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
        done
          ? "border-[#10b981]/40 bg-[#10b981]/10 text-[#10b981]"
          : "border-[#242b36] bg-[#181d25] text-[#94a3b8]"
      }`}
    >
      {done ? (
        <CheckCircle2 className="h-4 w-4 shrink-0" />
      ) : (
        <Circle className="h-4 w-4 shrink-0 text-[#64748b]" />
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
      <div className="mt-5 rounded-lg border border-[#242b36] bg-[#0b0d10] p-4">
        <div className="inline-grid gap-1.5">
          {rows.map((row, rIdx) => (
            <div key={rIdx} className="flex gap-1.5">
              {row.map((cell, cIdx) => (
                <span
                  key={cIdx}
                  className="flex h-9 w-11 items-center justify-center rounded border border-[#242b36] bg-[#181d25] font-mono text-xs text-[#eceff4]"
                >
                  {cell}
                </span>
              ))}
            </div>
          ))}
        </div>
        {typeof diagram.caption === "string" && (
          <p className="mt-2 text-xs text-[#94a3b8]">{diagram.caption}</p>
        )}
      </div>
    );
  }

  if (type === "vector_pair" && Array.isArray(diagram.a) && Array.isArray(diagram.b)) {
    const a = diagram.a as number[];
    const b = diagram.b as number[];
    const products = Array.isArray(diagram.products) ? (diagram.products as number[]) : null;
    return (
      <div className="mt-5 rounded-lg border border-[#242b36] bg-[#0b0d10] p-4 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {a.map((val, idx) => (
            <div
              key={idx}
              className="rounded border border-[#242b36] bg-[#181d25] px-3 py-2 text-center"
            >
              <div className="text-[#60a5fa]">A[{idx}] = {val}</div>
              <div className="text-[#94a3b8]">{String(diagram.operator ?? "·")}</div>
              <div className="text-[#34d399]">B[{idx}] = {b[idx]}</div>
              {products && (
                <div className="mt-1 border-t border-[#242b36] pt-1 text-[#eceff4]">
                  = {products[idx]}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 text-[#eceff4]">
          Result:{" "}
          <span className="font-semibold text-[#10b981]">
            {Array.isArray(diagram.result)
              ? `[${(diagram.result as number[]).join(", ")}]`
              : String(diagram.result)}
          </span>
        </div>
      </div>
    );
  }

  if (type === "triangle") {
    return (
      <div className="mt-5 rounded-lg border border-[#242b36] bg-[#0b0d10] p-4">
        <svg viewBox="0 0 220 140" className="h-36 w-56">
          <line x1="30" y1="110" x2="150" y2="110" stroke="#60a5fa" strokeWidth="2.5" />
          <line x1="150" y1="110" x2="150" y2="30" stroke="#34d399" strokeWidth="2.5" />
          <line x1="30" y1="110" x2="150" y2="30" stroke="#f59e0b" strokeWidth="2.5" />
          <text x="85" y="128" fill="#60a5fa" fontSize="11">x = {String(diagram.x)}</text>
          <text x="158" y="74" fill="#34d399" fontSize="11">y = {String(diagram.y)}</text>
          <text x="58" y="62" fill="#f59e0b" fontSize="11">||v|| = {String(diagram.hypotenuse)}</text>
        </svg>
      </div>
    );
  }

  if (type === "angle") {
    return (
      <div className="mt-5 rounded-lg border border-[#242b36] bg-[#0b0d10] p-4">
        <svg viewBox="0 0 220 130" className="h-32 w-56">
          <line x1="25" y1="110" x2="195" y2="110" stroke="#242b36" strokeWidth="1.5" />
          <line x1="25" y1="110" x2="25" y2="15" stroke="#242b36" strokeWidth="1.5" />
          <line x1="25" y1="110" x2="165" y2="25" stroke="#60a5fa" strokeWidth="2.5" />
          <line x1="25" y1="110" x2="70" y2="83" stroke="#10b981" strokeWidth="4" />
          <text x="76" y="78" fill="#10b981" fontSize="10">A = [1, 1]</text>
          <text x="128" y="24" fill="#60a5fa" fontSize="10">B = [5, 5]</text>
          <text x="90" y="102" fill="#94a3b8" fontSize="10">
            cos = {String(diagram.similarity)}
          </text>
        </svg>
      </div>
    );
  }

  return null;
}
