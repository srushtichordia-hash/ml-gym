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
  const [newType, setNewType] = useState<"recall" | "numerical" | "explain" | "mistake">(
    "mistake"
  );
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

  const handleRate = async (
    card: RevisionCard,
    rating: "again" | "hard" | "good" | "easy"
  ) => {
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
      <div className="py-12 font-editorial text-lg italic text-[#78716C]">
        Preparing your study cards...
      </div>
    );
  }

  const activeCard = queue.due_cards[0] ?? null;

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B85038]">
            Spaced Recall · FSRS Memory System
          </p>
          <h1 className="mt-2 flex items-center gap-2.5 font-editorial text-3xl font-semibold text-[#1C1917]">
            <RefreshCw className="h-5 w-5 text-[#B85038]" />
            <span>Revision &amp; Long-Term Memory</span>
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Intervals adapt (1d → 3d → 7d → 14d → 30d+) based on how clearly you recall each idea.
          </p>
        </div>

        <div className="flex gap-4 font-mono text-xs">
          <span className="border-b-2 border-[#B4691E] pb-1 text-[#B4691E]">
            Due today: {queue.due_count}
          </span>
          <span className="border-b-2 border-[#E2DBD0] pb-1 text-[#57534E]">
            Total cards: {queue.total_count}
          </span>
        </div>
      </header>

      {/* Focused Centered Archival Index Card */}
      <section className="mx-auto max-w-3xl border border-[#E2DBD0] bg-[#FFFFFF] p-6 sm:p-8 shadow-xs">
        {activeCard ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DBD0] pb-3 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="font-semibold uppercase tracking-widest text-[#B85038]">
                  {activeCard.topic_title}
                </span>
                <span className="text-[#A8A29E]">·</span>
                <span className="font-mono uppercase text-[#78716C]">
                  {activeCard.card_type}
                </span>
              </div>
              <span className="font-mono text-[#78716C]">
                Interval {activeCard.interval_days}d · Lapses {activeCard.lapses}
              </span>
            </div>

            <p className="font-editorial text-2xl font-medium leading-snug text-[#1C1917]">
              {activeCard.prompt}
            </p>

            <textarea
              rows={3}
              value={learnerAnswer}
              onChange={(e) => setLearnerAnswer(e.target.value)}
              placeholder="Write your recall answer in your own words before peeking..."
              className="w-full border border-[#E2DBD0] bg-[#FAF7F2] p-3.5 text-sm text-[#1C1917] focus:border-[#B85038] focus:outline-none"
            />

            {!showAnswer ? (
              <button
                type="button"
                onClick={() => setShowAnswer(true)}
                className="inline-flex items-center gap-2 bg-[#1C1917] px-5 py-2.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#B85038]"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Show Ideal Explanation</span>
              </button>
            ) : (
              <div className="space-y-5">
                <div className="border-l-2 border-[#3F624D] bg-[#F2EDE4] p-4 text-sm leading-relaxed text-[#1C1917]">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[#3F624D]">
                    Reference Answer
                  </p>
                  <p className="mt-1.5">{activeCard.guidance}</p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {(
                    [
                      { id: "again", label: "Again", cls: "border-[#B85038] text-[#B85038]" },
                      { id: "hard", label: "Hard", cls: "border-[#B4691E] text-[#B4691E]" },
                      { id: "good", label: "Good", cls: "border-[#1C1917] text-[#1C1917]" },
                      { id: "easy", label: "Easy", cls: "border-[#3F624D] text-[#3F624D]" },
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => void handleRate(activeCard, btn.id)}
                      className={`border bg-[#FAF7F2] px-4 py-2 text-xs font-semibold hover:bg-[#F2EDE4] ${btn.cls}`}
                    >
                      {btn.label} ({activeCard.previews[btn.id]}d)
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-6 text-center">
            <p className="font-editorial text-xl text-[#1C1917]">
              Your recall desk is clear for today.
            </p>
            <p className="mt-1.5 text-xs text-[#57534E]">
              Cards appear automatically as you complete lessons, or you can record a personal mistake card below.
            </p>
          </div>
        )}
      </section>

      {/* Bottom Split: Save Custom Card + Scheduled Index */}
      <div className="grid gap-10 border-t border-[#E2DBD0] pt-8 lg:grid-cols-2">
        <section className="min-w-0">
          <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
            Save a Mistake or Recall Note
          </h2>
          <form onSubmit={(e) => void handleAddCustom(e)} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={newTopicId}
                onChange={(e) => setNewTopicId(e.target.value)}
                className="w-full min-w-0 max-w-full border-b border-[#CFC5B6] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1C1917]"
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
                className="w-full min-w-0 max-w-full border-b border-[#CFC5B6] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1C1917]"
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
              className="w-full border-b border-[#CFC5B6] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1C1917] focus:border-[#B85038] focus:outline-none"
            />
            <textarea
              rows={2}
              required
              placeholder="Simple explanation to remember..."
              value={newGuidance}
              onChange={(e) => setNewGuidance(e.target.value)}
              className="w-full border border-[#E2DBD0] bg-[#FFFFFF] p-3 text-xs text-[#1C1917] focus:border-[#B85038] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-[#1C1917] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#B85038]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Revision Card</span>
            </button>
          </form>
        </section>

        <section className="min-w-0">
          <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
            Scheduled Cards
          </h2>
          {queue.all_cards.length === 0 ? (
            <p className="mt-3 text-xs text-[#78716C]">No cards scheduled yet.</p>
          ) : (
            <ul className="mt-4 max-h-64 divide-y divide-[#E2DBD0] overflow-y-auto border-y border-[#E2DBD0]">
              {queue.all_cards.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#1C1917]">{c.prompt}</p>
                    <p className="text-[11px] text-[#78716C]">
                      {c.topic_title} · {c.card_type}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#78716C]">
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
