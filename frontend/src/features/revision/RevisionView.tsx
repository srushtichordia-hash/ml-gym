import { Eye, Plus, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { CurriculumData, RevisionCard, RevisionQueueResponse } from "../../types/mlgym";

interface RevisionViewProps {
  curriculum: CurriculumData;
  onRefreshApp: () => Promise<void>;
}

export function RevisionView({ curriculum, onRefreshApp }: RevisionViewProps) {
  const [queue, setQueue] = useState<RevisionQueueResponse | null>(null);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [learnerAnswer, setLearnerAnswer] = useState<string>("");

  const [newTopicId, setNewTopicId] = useState("scalars-vectors-matrices");
  const [newType, setNewType] = useState<"recall" | "numerical" | "explain" | "mistake">("mistake");
  const [newPrompt, setNewPrompt] = useState("");
  const [newGuidance, setNewGuidance] = useState("");

  const allTopics = curriculum.stages.flatMap((s) => s.topics);

  const loadQueue = async () => {
    const res = await api.getRevisionQueue();
    setQueue(res);
  };

  useEffect(() => {
    void loadQueue();
  }, []);

  const handleRate = async (card: RevisionCard, rating: "again" | "hard" | "good" | "easy") => {
    await api.reviewCard(card.id, rating, learnerAnswer);
    setShowAnswer(false);
    setLearnerAnswer("");
    await loadQueue();
    await onRefreshApp();
  };

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrompt.trim() || !newGuidance.trim()) return;
    await api.createRevisionCard({
      topic_id: newTopicId,
      card_type: newType,
      prompt: newPrompt.trim(),
      guidance: newGuidance.trim(),
    });
    setNewPrompt("");
    setNewGuidance("");
    await loadQueue();
    await onRefreshApp();
  };

  if (!queue) {
    return (
      <div className="rounded-xl border border-[#242b36] bg-[#12161c] p-6 text-sm text-[#94a3b8]">
        Loading FSRS spaced repetition queue...
      </div>
    );
  }

  const activeCard = queue.due_cards[0] ?? null;

  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-semibold text-[#eceff4]">
              <RefreshCw className="h-5 w-5 text-[#3b82f6]" />
              <span>Revision &amp; Long-Term Memory (FSRS)</span>
            </h1>
            <p className="mt-1 text-xs text-[#94a3b8]">
              Adaptive intervals (1d → 3d → 7d → 14d → 30d+) adjust to how well you remember.
            </p>
          </div>
          <div className="flex gap-3 font-mono text-xs">
            <span className="rounded-lg border border-[#242b36] bg-[#181d25] px-3 py-2 text-[#f59e0b]">
              Due today: {queue.due_count}
            </span>
            <span className="rounded-lg border border-[#242b36] bg-[#181d25] px-3 py-2 text-[#cbd5e1]">
              Total cards: {queue.total_count}
            </span>
          </div>
        </div>
      </header>

      {/* Active Review Card */}
      <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        {activeCard ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-[#3b82f6]/15 px-2.5 py-1 font-medium text-[#60a5fa]">
                {activeCard.topic_title}
              </span>
              <span className="rounded border border-[#242b36] bg-[#181d25] px-2.5 py-1 uppercase text-[#94a3b8]">
                {activeCard.card_type}
              </span>
              <span className="font-mono text-[#64748b]">
                Current interval: {activeCard.interval_days}d · Lapses: {activeCard.lapses}
              </span>
            </div>

            <p className="text-base font-medium leading-relaxed text-[#eceff4]">
              {activeCard.prompt}
            </p>

            <textarea
              rows={3}
              value={learnerAnswer}
              onChange={(e) => setLearnerAnswer(e.target.value)}
              placeholder="Write your recall answer or explanation here before revealing..."
              className="w-full rounded-lg border border-[#242b36] bg-[#0b0d10] p-3 text-xs text-[#eceff4]"
            />

            {!showAnswer ? (
              <button
                type="button"
                onClick={() => setShowAnswer(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#3b82f6] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563eb]"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Show Ideal Explanation</span>
              </button>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg border border-[#10b981]/30 bg-[#10b981]/10 p-4 text-xs leading-relaxed text-[#eceff4]">
                  <p className="font-semibold text-[#10b981]">Reference Answer</p>
                  <p className="mt-1">{activeCard.guidance}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "again", label: "Again", cls: "border-rose-500/40 text-rose-300" },
                      { id: "hard", label: "Hard", cls: "border-amber-500/40 text-amber-300" },
                      { id: "good", label: "Good", cls: "border-blue-500/40 text-blue-300" },
                      { id: "easy", label: "Easy", cls: "border-emerald-500/40 text-emerald-300" },
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => void handleRate(activeCard, btn.id)}
                      className={`rounded-lg border bg-[#181d25] px-4 py-2 text-xs font-medium hover:bg-[#1f2631] ${btn.cls}`}
                    >
                      {btn.label} ({activeCard.previews[btn.id]}d)
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-sm text-[#94a3b8]">
            You have no cards due right now! Study a lesson or add a mistake/recall card below to keep your memory sharp.
          </div>
        )}
      </section>

      {/* Add Custom Mistake / Recall Card + Upcoming List */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="min-w-0 rounded-xl border border-[#242b36] bg-[#12161c] p-6">
          <h2 className="text-base font-semibold text-[#eceff4]">
            Save a Mistake or Recall Question
          </h2>
          <form onSubmit={(e) => void handleAddCustom(e)} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={newTopicId}
                onChange={(e) => setNewTopicId(e.target.value)}
                className="w-full min-w-0 max-w-full rounded-lg border border-[#242b36] bg-[#0b0d10] px-3 py-2 text-xs text-[#eceff4]"
              >
                {allTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
              <select
                value={newType}
                onChange={(e) =>
                  setNewType(
                    e.target.value as "recall" | "numerical" | "explain" | "mistake"
                  )
                }
                className="w-full min-w-0 max-w-full rounded-lg border border-[#242b36] bg-[#0b0d10] px-3 py-2 text-xs text-[#eceff4]"
              >
                <option value="mistake">Previous Mistake</option>
                <option value="recall">Quick Recall</option>
                <option value="numerical">Numerical Exercise</option>
                <option value="explain">Explain in Own Words</option>
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Question prompt..."
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              className="w-full rounded-lg border border-[#242b36] bg-[#0b0d10] px-3 py-2 text-xs text-[#eceff4]"
            />
            <textarea
              rows={2}
              required
              placeholder="Simple explanation to remember..."
              value={newGuidance}
              onChange={(e) => setNewGuidance(e.target.value)}
              className="w-full rounded-lg border border-[#242b36] bg-[#0b0d10] p-3 text-xs text-[#eceff4]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3b82f6] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563eb]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Revision Card</span>
            </button>
          </form>
        </section>

        <section className="min-w-0 rounded-xl border border-[#242b36] bg-[#12161c] p-6">
          <h2 className="text-base font-semibold text-[#eceff4]">Scheduled Cards</h2>
          {queue.all_cards.length === 0 ? (
            <p className="mt-3 text-xs text-[#94a3b8]">No cards scheduled yet.</p>
          ) : (
            <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto">
              {queue.all_cards.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#242b36] bg-[#181d25] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#eceff4]">{c.prompt}</p>
                    <p className="text-[11px] text-[#94a3b8]">
                      {c.topic_title} · {c.card_type}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#94a3b8]">
                    Due {c.due_date}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
