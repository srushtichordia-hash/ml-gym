import { Check, ExternalLink, Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { ProblemPrepResponse } from "../../types/mlgym";

interface ProblemPrepViewProps {
  topicId: string;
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

export function ProblemPrepView({ topicId, onRefreshApp }: ProblemPrepViewProps) {
  const [prep, setPrep] = useState<ProblemPrepResponse | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [pseudocode, setPseudocode] = useState<string>("");
  const [showHints, setShowHints] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setStatusMsg(null);
    api
      .getPrep(topicId)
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
  }, [topicId]);

  if (!prep) {
    return (
      <div className="py-8 font-editorial text-base italic text-[#78716C]">
        Opening thinking notebook...
      </div>
    );
  }

  const questionMap = Object.fromEntries(prep.questions.map((q) => [q.id, q.label]));

  const handleSave = async () => {
    setStatusMsg(null);
    const saved = await api.savePrep(topicId, answers, pseudocode);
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
            Thinking Notebook · Problem Preparation
          </p>
          <h1 className="mt-2 font-editorial text-3xl font-semibold text-[#1C1917]">
            Talk Through &ldquo;{prep.topic_title}&rdquo; Before Coding
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Explain the problem in plain English first so TensorTonic implementation feels natural.
          </p>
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
            <span>{showHints ? "Hide Edge-Case Clues" : "Need Edge-Case Clues?"}</span>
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
        <aside className="border-l-2 border-[#B4691E] bg-[#F2EDE4] p-5 text-xs text-[#1C1917]">
          <p className="font-semibold uppercase tracking-widest text-[#B4691E]">
            Tiny Example &amp; Edge Cases
          </p>
          <p className="mt-2 font-mono">{prep.guidance.tiny_example}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-[#57534E]">
            {prep.guidance.edge_cases.map((ec) => (
              <li key={ec}>{ec}</li>
            ))}
          </ul>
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
              placeholder={"1. Check lengths match\n2. Start total = 0\n3. Loop over each index...\n4. Return total"}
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
