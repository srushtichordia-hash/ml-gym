import { Check, ExternalLink, Lightbulb, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { ProblemPrepResponse } from "../../types/mlgym";

interface ProblemPrepViewProps {
  topicId: string;
  problemSlug?: string | null;
  onClearProblemSlug?: () => void;
  onRefreshApp: () => Promise<void>;
}

const PHASES = [
  {
    title: "Phase I · Understand the Problem",
    subtitle: "Clarify what goes in, what comes out, and the math idea behind it.",
    questionIds: ["q1", "q2", "q3", "q4"],
  },
  {
    title: "Phase II · Trace by Hand",
    subtitle: "Solve a tiny example manually before thinking about syntax.",
    questionIds: ["q5", "q6", "q7"],
  },
  {
    title: "Phase III · Anticipate Edge Cases",
    subtitle: "Catch empty inputs, shape mismatches, and division by zero early.",
    questionIds: ["q8", "q9"],
  },
];

export function ProblemPrepView({
  topicId,
  problemSlug,
  onClearProblemSlug,
  onRefreshApp,
}: ProblemPrepViewProps) {
  const [prep, setPrep] = useState<ProblemPrepResponse | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [pseudocode, setPseudocode] = useState<string>("");
  const [showHints, setShowHints] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setStatusMsg(null);
    const req = problemSlug ? api.getProblemPrep(problemSlug) : api.getPrep(topicId);
    req
      .then((res) => {
        if (!cancelled) {
          setPrep(res);
          setAnswers(res.answers ?? {});
          setPseudocode(res.pseudocode ?? "");
        }
      })
      .catch(() => {
        if (!cancelled) setStatusMsg("Could not load preparation questions.");
      });
    return () => {
      cancelled = true;
    };
  }, [topicId, problemSlug]);

  if (!prep) {
    return (
      <div className="py-8 font-editorial text-base italic text-[#78716C]">
        Opening thinking notebook...
      </div>
    );
  }

  const questionMap = Object.fromEntries(prep.questions.map((q) => [q.id, q.label]));
  const isSpecificProblem = Boolean(prep.problem_slug);

  const handleSave = async () => {
    setStatusMsg(null);
    const saved = prep.problem_slug
      ? await api.saveProblemPrep(prep.problem_slug, answers, pseudocode)
      : await api.savePrep(topicId, answers, pseudocode);
    setPrep(saved);
    setStatusMsg(
      saved.completed
        ? "Problem decomposition complete. You are ready to write the real code on TensorTonic."
        : "Draft saved. Fill at least 6 guiding prompts and write 15+ characters of pseudocode to mark prep complete."
    );
    await onRefreshApp();
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-[#E2DBD0] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B85038]">
            Thinking Notebook · {isSpecificProblem ? "Problem-Specific Prep" : "Topic Prep"}
          </p>
          <h1 className="mt-2 font-editorial text-3xl font-semibold text-[#1C1917]">
            {isSpecificProblem
              ? `Prepare: ${prep.guidance.problem_name}`
              : `Talk Through “${prep.topic_title}” Before Coding`}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#57534E]">
            {prep.guidance.short_description ??
              "Explain the problem in plain English first so TensorTonic implementation feels natural."}
          </p>

          {isSpecificProblem && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#57534E]">
              {typeof prep.guidance.learning_order === "number" && (
                <span className="font-mono text-[#1C1917]">
                  Step #{prep.guidance.learning_order}
                </span>
              )}
              {prep.guidance.stage_title && (
                <span>
                  {prep.guidance.stage_title} ·{" "}
                  <strong className="font-medium text-[#1C1917]">{prep.topic_title}</strong>
                </span>
              )}
              {prep.guidance.difficulty && (
                <span className="border border-[#E2DBD0] bg-[#F2EDE4] px-2 py-0.5 text-[11px] font-medium text-[#1C1917]">
                  {prep.guidance.difficulty}
                </span>
              )}
              {prep.guidance.availability && (
                <span
                  className={`border px-2 py-0.5 text-[11px] font-medium ${
                    prep.guidance.availability === "public"
                      ? "border-[#3F624D]/30 bg-[#3F624D]/10 text-[#3F624D]"
                      : "border-[#B4691E]/30 bg-[#B4691E]/10 text-[#B4691E]"
                  }`}
                >
                  {prep.guidance.availability === "public" ? "Public Problem" : "TensorTonic Premium"}
                </span>
              )}
              {onClearProblemSlug && (
                <button
                  type="button"
                  onClick={onClearProblemSlug}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#78716C] underline decoration-[#CFC5B6] hover:text-[#B85038]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Switch to topic default
                </button>
              )}
            </div>
          )}

          {isSpecificProblem &&
            prep.guidance.prerequisites &&
            prep.guidance.prerequisites.length > 0 && (
              <p className="mt-2 text-xs text-[#78716C]">
                Prerequisites: {prep.guidance.prerequisites.join(" · ")}
              </p>
            )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {prep.completed && (
            <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#3F624D]">
              <Check className="h-3.5 w-3.5" />
              Prep Complete
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowHints((s) => !s)}
            className="inline-flex items-center gap-1.5 border border-[#CFC5B6] bg-[#F2EDE4] px-3 py-2 text-xs font-medium text-[#1C1917] hover:border-[#B4691E]"
          >
            <Lightbulb className="h-3.5 w-3.5 text-[#B4691E]" />
            <span>{showHints ? "Hide Clues & Outline" : "Need Thinking Clues?"}</span>
          </button>
          <a
            href={prep.tensortonic_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-[#1C1917] px-3.5 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#B85038]"
          >
            <span>Open on TensorTonic</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      {showHints && (
        <aside className="space-y-3 border-l-2 border-[#B4691E] bg-[#F2EDE4] p-5 text-xs text-[#1C1917]">
          <p className="font-semibold uppercase tracking-widest text-[#B4691E]">
            Reasoning Hints &amp; Edge Cases (No Spoilers)
          </p>
          {prep.guidance.math_focus && (
            <p>
              <strong className="font-semibold">Math Focus:</strong> {prep.guidance.math_focus}
            </p>
          )}
          {prep.guidance.io_hint && (
            <p>
              <strong className="font-semibold">Input / Output Shape:</strong> {prep.guidance.io_hint}
            </p>
          )}
          <p className="font-mono text-[#1C1917]">{prep.guidance.tiny_example}</p>
          {prep.guidance.edge_cases && prep.guidance.edge_cases.length > 0 && (
            <div>
              <p className="font-semibold text-[#57534E]">Edge cases to check:</p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-[#57534E]">
                {prep.guidance.edge_cases.map((ec) => (
                  <li key={ec}>{ec}</li>
                ))}
              </ul>
            </div>
          )}
          {prep.guidance.pseudocode_outline && prep.guidance.pseudocode_outline.length > 0 && (
            <div>
              <p className="font-semibold text-[#57534E]">Algorithm Decomposition Outline:</p>
              <ul className="mt-1 space-y-1 font-mono text-[11px] text-[#57534E]">
                {prep.guidance.pseudocode_outline.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      )}

      {/* Conversational Three-Phase Notebook */}
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          {PHASES.map((phase) => (
            <section key={phase.title} className="space-y-4">
              <div className="border-b border-[#E2DBD0] pb-2">
                <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
                  {phase.title}
                </h2>
                <p className="text-xs text-[#78716C]">{phase.subtitle}</p>
              </div>

              <div className="space-y-4">
                {phase.questionIds.map((qid) => (
                  <label key={qid} className="block">
                    <span className="text-xs font-medium text-[#1C1917]">
                      {questionMap[qid] ?? qid}
                    </span>
                    <textarea
                      rows={2}
                      value={answers[qid] ?? ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [qid]: e.target.value }))
                      }
                      placeholder="Jot down a brief, clear note..."
                      className="mt-1 w-full border-b border-[#CFC5B6] bg-transparent py-1.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#B85038] focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Plain-English Pseudocode Sheet */}
        <div className="lg:col-span-5">
          <div className="border border-[#E2DBD0] bg-[#FFFFFF] p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B85038]">
              Step 10 · Pseudocode Sketch
            </p>
            <p className="mt-1 text-xs text-[#57534E]">
              {questionMap["q10"] ?? "Write your pseudocode (in plain English, before coding)."}
            </p>
            <textarea
              rows={11}
              value={pseudocode}
              onChange={(e) => setPseudocode(e.target.value)}
              placeholder={"1. Check input lengths/shapes match\n2. Initialise accumulator\n3. Apply core operation step by step\n4. Return exact target type"}
              className="mt-4 w-full border border-[#E2DBD0] bg-[#FAF7F2] p-4 font-mono text-xs leading-relaxed text-[#1C1917] focus:border-[#B85038] focus:outline-none"
            />

            <div className="mt-4 space-y-3">
              <button
                type="button"
                onClick={() => void handleSave()}
                className="w-full bg-[#3F624D] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#314e3d]"
              >
                Save Problem Preparation
              </button>
              {statusMsg && (
                <p className="text-xs leading-relaxed text-[#3F624D]">{statusMsg}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
