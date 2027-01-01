import { ExternalLink, Plus, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { CurriculumData, TensorTonicProblem } from "../../types/mlgym";

interface TrackerViewProps {
  curriculum: CurriculumData;
  onRefreshApp: () => Promise<void>;
}

export function TrackerView({ curriculum, onRefreshApp }: TrackerViewProps) {
  const [problems, setProblems] = useState<TensorTonicProblem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("https://www.tensortonic.com/problems");
  const [newTopicId, setNewTopicId] = useState("dot-product");
  const [newDiff, setNewDiff] = useState(2);

  const allTopics = curriculum.stages.flatMap((s) => s.topics);

  const loadProblems = async () => {
    try {
      setLoading(true);
      const res = await api.listTrackerProblems();
      setProblems(res.problems);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load tracked problems.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProblems();
  }, []);

  const handleAddProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      setError(null);
      await api.createTrackerProblem({
        topic_id: newTopicId,
        title: newTitle.trim(),
        url: newUrl.trim(),
        difficulty_rating: newDiff,
        assign_today: true,
      });
      setNewTitle("");
      await loadProblems();
      await onRefreshApp();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add problem.");
    }
  };

  const handleSaveRow = async (p: TensorTonicProblem) => {
    try {
      setError(null);
      await api.updateTrackerProblem(p.id, {
        status: p.status,
        attempts: p.attempts,
        used_hints: p.used_hints === 1,
        used_solution: p.used_solution === 1,
        independently_reconstructed: p.independently_reconstructed === 1,
        difficulty_rating: p.difficulty_rating,
        notes: p.notes,
      });
      await loadProblems();
      await onRefreshApp();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save problem log.");
    }
  };

  const patchLocal = (id: number, patch: Partial<TensorTonicProblem>) => {
    setProblems((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <h2 className="text-lg font-semibold text-[#eceff4]">
          TensorTonic Practice Tracker
        </h2>
        <p className="mt-1 text-xs text-[#94a3b8]">
          Open problems on TensorTonic in a new tab to write and run Python code, then log your real attempts, hints, and independent reconstruction here.
        </p>

        <form onSubmit={(e) => void handleAddProblem(e)} className="mt-4 grid gap-3 md:grid-cols-12">
          <input
            type="text"
            required
            placeholder="Problem title (e.g. Implement Cosine Similarity)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="rounded-lg border border-[#242b36] bg-[#0b0d10] px-3 py-2 text-xs text-[#eceff4] md:col-span-4"
          />
          <input
            type="url"
            required
            placeholder="https://www.tensortonic.com/problems/..."
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            className="rounded-lg border border-[#242b36] bg-[#0b0d10] px-3 py-2 text-xs text-[#eceff4] md:col-span-3"
          />
          <select
            aria-label="Associate curriculum topic"
            value={newTopicId}
            onChange={(e) => setNewTopicId(e.target.value)}
            className="w-full min-w-0 max-w-full rounded-lg border border-[#242b36] bg-[#0b0d10] px-2 py-2 text-xs text-[#eceff4] md:col-span-3"
          >
            {allTopics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <button
            type="submit"
            onClick={() => setNewDiff(newDiff)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3b82f6] px-3 py-2 text-xs font-medium text-white hover:bg-[#2563eb] md:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Link</span>
          </button>
        </form>

        {error && (
          <p className="mt-3 text-xs text-amber-300">{error}</p>
        )}
      </section>

      {loading ? (
        <div className="rounded-xl border border-[#242b36] bg-[#12161c] p-6 text-xs text-[#94a3b8]">
          Loading TensorTonic log...
        </div>
      ) : (
        <div className="space-y-3">
          {problems.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-[#242b36] bg-[#12161c] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#eceff4]">{p.title}</h3>
                  <p className="mt-0.5 text-xs text-[#94a3b8]">
                    Topic: {p.topic_title ?? p.topic_id}
                    {p.assigned_date ? ` · Assigned ${p.assigned_date}` : ""}
                  </p>
                </div>

                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#3b82f6] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2563eb]"
                >
                  <span>Open TensorTonic</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <label className="text-xs text-[#94a3b8]">
                  Status
                  <select
                    value={p.status}
                    onChange={(e) =>
                      patchLocal(p.id, {
                        status: e.target.value as TensorTonicProblem["status"],
                      })
                    }
                    className="mt-1 block w-full rounded border border-[#242b36] bg-[#0b0d10] px-2 py-1.5 text-xs text-[#eceff4]"
                  >
                    <option value="not_started">Not started</option>
                    <option value="attempted">Attempted</option>
                    <option value="completed">Completed</option>
                  </select>
                </label>

                <label className="text-xs text-[#94a3b8]">
                  Attempts
                  <input
                    type="number"
                    min={0}
                    value={p.attempts}
                    onChange={(e) =>
                      patchLocal(p.id, { attempts: Math.max(0, Number(e.target.value)) })
                    }
                    className="mt-1 block w-full rounded border border-[#242b36] bg-[#0b0d10] px-2 py-1.5 font-mono text-xs text-[#eceff4]"
                  />
                </label>

                <label className="text-xs text-[#94a3b8]">
                  Difficulty (1–5)
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={p.difficulty_rating}
                    onChange={(e) =>
                      patchLocal(p.id, {
                        difficulty_rating: Math.min(5, Math.max(1, Number(e.target.value))),
                      })
                    }
                    className="mt-1 block w-full rounded border border-[#242b36] bg-[#0b0d10] px-2 py-1.5 font-mono text-xs text-[#eceff4]"
                  />
                </label>

                <div className="flex flex-col justify-center gap-1.5 text-xs text-[#cbd5e1] lg:col-span-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={p.used_hints === 1}
                      onChange={(e) =>
                        patchLocal(p.id, { used_hints: e.target.checked ? 1 : 0 })
                      }
                    />
                    <span>Needed hints</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={p.used_solution === 1}
                      onChange={(e) =>
                        patchLocal(p.id, { used_solution: e.target.checked ? 1 : 0 })
                      }
                    />
                    <span>Looked at solution</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={p.independently_reconstructed === 1}
                      onChange={(e) =>
                        patchLocal(p.id, {
                          independently_reconstructed: e.target.checked ? 1 : 0,
                        })
                      }
                    />
                    <span>Independently reconstructed later</span>
                  </label>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="flex-1 text-xs text-[#94a3b8]">
                  Personal Notes (what got you stuck, key takeaway)
                  <input
                    type="text"
                    value={p.notes}
                    onChange={(e) => patchLocal(p.id, { notes: e.target.value })}
                    placeholder="e.g. Forgot to handle zero vector norm..."
                    className="mt-1 block w-full rounded border border-[#242b36] bg-[#0b0d10] px-3 py-1.5 text-xs text-[#eceff4]"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => void handleSaveRow(p)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#10b981] px-3 py-2 text-xs font-medium text-[#06130e] hover:bg-[#34d399]"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Log</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
