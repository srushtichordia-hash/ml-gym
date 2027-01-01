import { CheckCircle2, ExternalLink, Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { ProblemPrepResponse } from "../../types/mlgym";

interface ProblemPrepViewProps {
  topicId: string;
  onRefreshApp: () => Promise<void>;
}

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
      <div className="rounded-xl border border-[#242b36] bg-[#12161c] p-6 text-sm text-[#94a3b8]">
        Loading Problem-Solving Intuition Builder...
      </div>
    );
  }

  const handleSave = async () => {
    setStatusMsg(null);
    const saved = await api.savePrep(topicId, answers, pseudocode);
    setPrep(saved);
    setStatusMsg(
      saved.completed
        ? "Problem decomposition complete! You are ready to write the real code on TensorTonic."
        : "Saved draft. Fill at least 6 guiding questions and write 15+ characters of pseudocode to mark prep complete."
    );
    await onRefreshApp();
  };

  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#10b981]">
              Problem-Solving Intuition Builder
            </p>
            <h1 className="mt-1 text-xl font-semibold text-[#eceff4]">
              Think Before You Code: {prep.topic_title}
            </h1>
            <p className="mt-1 text-xs text-[#94a3b8]">
              Break the problem down in plain English before opening TensorTonic.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {prep.completed && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#10b981]/15 px-2.5 py-1 text-xs font-medium text-[#10b981]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Prep Complete
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowHints((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#242b36] bg-[#181d25] px-3 py-2 text-xs text-[#eceff4]"
            >
              <Lightbulb className="h-3.5 w-3.5 text-[#f59e0b]" />
              <span>{showHints ? "Hide Edge-Case Clues" : "Need Edge-Case Clues?"}</span>
            </button>
            <a
              href={prep.tensortonic_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3b82f6] px-3 py-2 text-xs font-medium text-white hover:bg-[#2563eb]"
            >
              <span>Open on TensorTonic</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {showHints && (
          <div className="mt-4 rounded-lg border border-[#f59e0b]/30 bg-[#f59e0b]/10 p-4 text-xs text-[#eceff4]">
            <p className="font-semibold text-[#f59e0b]">Tiny Example &amp; Edge Cases</p>
            <p className="mt-1 font-mono">{prep.guidance.tiny_example}</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[#cbd5e1]">
              {prep.guidance.edge_cases.map((ec) => (
                <li key={ec}>{ec}</li>
              ))}
            </ul>
          </div>
        )}
      </header>

      <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <div className="grid gap-4 md:grid-cols-2">
          {prep.questions.slice(0, 9).map((q) => (
            <label key={q.id} className="block">
              <span className="text-xs font-medium text-[#eceff4]">{q.label}</span>
              <textarea
                rows={2}
                value={answers[q.id] ?? ""}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                placeholder="Write a short, clear note..."
                className="mt-1.5 w-full rounded-lg border border-[#242b36] bg-[#0b0d10] p-2.5 text-xs text-[#eceff4]"
              />
            </label>
          ))}
        </div>

        <label className="mt-4 block">
          <span className="text-xs font-medium text-[#eceff4]">
            {prep.questions[9].label}
          </span>
          <textarea
            rows={5}
            value={pseudocode}
            onChange={(e) => setPseudocode(e.target.value)}
            placeholder={"1. Check lengths match\n2. Start total = 0\n3. Loop over each index..."}
            className="mt-1.5 w-full rounded-lg border border-[#242b36] bg-[#0b0d10] p-3 font-mono text-xs text-[#eceff4]"
          />
        </label>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => void handleSave()}
            className="rounded-lg bg-[#10b981] px-4 py-2 text-xs font-medium text-[#06130e] hover:bg-[#34d399]"
          >
            Save Problem Preparation
          </button>
          {statusMsg && <p className="text-xs text-[#cbd5e1]">{statusMsg}</p>}
        </div>
      </section>
    </div>
  );
}
