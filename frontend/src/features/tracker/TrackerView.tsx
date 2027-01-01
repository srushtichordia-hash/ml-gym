import { ChevronDown, ChevronUp, ExternalLink, Plus, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { CurriculumData, TensorTonicProblem } from "../../types/mlgym";

interface TrackerViewProps {
  curriculum: CurriculumData;
  onRefreshApp: () => Promise<void>;
}

export function TrackerView({ curriculum, onRefreshApp }: TrackerViewProps) {
  const [problems, setProblems] = useState<TensorTonicProblem[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("https://www.tensortonic.com/problems");
  const [newTopicId, setNewTopicId] = useState("dot-product");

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
        difficulty_rating: 2,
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B85038]">
            External Coding Ledger
          </p>
          <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#1C1917]">
            TensorTonic Practice Tracker
          </h2>
          <p className="mt-1 text-xs text-[#57534E]">
            Keep the overview compact. Click any problem row to record attempts, hints, and notes.
          </p>
        </div>
      </div>

      {/* Compact Add Bar */}
      <form
        onSubmit={(e) => void handleAddProblem(e)}
        className="grid gap-3 border border-[#E2DBD0] bg-[#F2EDE4] p-4 md:grid-cols-12"
      >
        <input
          type="text"
          required
          placeholder="Problem title (e.g. Cosine Similarity)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="min-w-0 border-b border-[#CFC5B6] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1917] focus:border-[#B85038] focus:outline-none md:col-span-4"
        />
        <input
          type="url"
          required
          placeholder="https://www.tensortonic.com/problems/..."
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          className="min-w-0 border-b border-[#CFC5B6] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1917] focus:border-[#B85038] focus:outline-none md:col-span-3"
        />
        <select
          aria-label="Associate curriculum topic"
          value={newTopicId}
          onChange={(e) => setNewTopicId(e.target.value)}
          className="w-full min-w-0 max-w-full border-b border-[#CFC5B6] bg-[#FAF7F2] px-2 py-2 text-xs text-[#1C1917] md:col-span-3"
        >
          {allTopics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 bg-[#1C1917] px-3 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#B85038] md:col-span-2"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Link</span>
        </button>
      </form>

      {error && <p className="text-xs text-[#B85038]">{error}</p>}

      {loading ? (
        <p className="py-6 font-editorial text-sm italic text-[#78716C]">
          Loading TensorTonic ledger...
        </p>
      ) : (
        <div className="border-t border-[#1C1917]">
          <ul className="divide-y divide-[#E2DBD0] border-b border-[#E2DBD0]">
            {problems.map((p) => {
              const isOpen = expandedId === p.id;
              return (
                <li key={p.id} className="py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : p.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-[#78716C]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-[#78716C]" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#1C1917]">
                          {p.title}
                        </p>
                        <p className="text-xs text-[#78716C]">
                          {p.topic_title ?? p.topic_id} ·{" "}
                          <span className="capitalize">{p.status.replace("_", " ")}</span> ·{" "}
                          {p.attempts} attempt(s)
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-3">
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 border border-[#CFC5B6] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:border-[#B85038] hover:text-[#B85038]"
                      >
                        <span>Open TensorTonic</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  {/* Expanded Inline Details Drawer */}
                  {isOpen && (
                    <div className="mt-4 ml-7 border-l-2 border-[#E2DBD0] bg-[#FFFFFF] p-4 space-y-4">
                      <div className="grid gap-4 sm:grid-cols-3">
                        <label className="text-xs text-[#57534E]">
                          Status
                          <select
                            value={p.status}
                            onChange={(e) =>
                              patchLocal(p.id, {
                                status: e.target.value as TensorTonicProblem["status"],
                              })
                            }
                            className="mt-1 block w-full border-b border-[#CFC5B6] bg-[#FAF7F2] px-2 py-1.5 text-xs text-[#1C1917]"
                          >
                            <option value="not_started">Not started</option>
                            <option value="attempted">Attempted</option>
                            <option value="completed">Completed</option>
                          </select>
                        </label>

                        <label className="text-xs text-[#57534E]">
                          Attempts
                          <input
                            type="number"
                            min={0}
                            value={p.attempts}
                            onChange={(e) =>
                              patchLocal(p.id, {
                                attempts: Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="mt-1 block w-full border-b border-[#CFC5B6] bg-[#FAF7F2] px-2 py-1.5 font-mono text-xs text-[#1C1917]"
                          />
                        </label>

                        <label className="text-xs text-[#57534E]">
                          Difficulty (1–5)
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={p.difficulty_rating}
                            onChange={(e) =>
                              patchLocal(p.id, {
                                difficulty_rating: Math.min(
                                  5,
                                  Math.max(1, Number(e.target.value))
                                ),
                              })
                            }
                            className="mt-1 block w-full border-b border-[#CFC5B6] bg-[#FAF7F2] px-2 py-1.5 font-mono text-xs text-[#1C1917]"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap gap-5 text-xs text-[#1C1917]">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={p.used_hints === 1}
                            onChange={(e) =>
                              patchLocal(p.id, { used_hints: e.target.checked ? 1 : 0 })
                            }
                            className="accent-[#B85038]"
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
                            className="accent-[#B85038]"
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
                            className="accent-[#3F624D]"
                          />
                          <span>Independently reconstructed later</span>
                        </label>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                        <label className="flex-1 text-xs text-[#57534E]">
                          Personal Notes
                          <input
                            type="text"
                            value={p.notes}
                            onChange={(e) => patchLocal(p.id, { notes: e.target.value })}
                            placeholder="What clicked or got you stuck?"
                            className="mt-1 block w-full border-b border-[#CFC5B6] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#1C1917]"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => void handleSaveRow(p)}
                          className="inline-flex items-center gap-1.5 bg-[#3F624D] px-4 py-2 text-xs font-medium text-white hover:bg-[#314e3d]"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Save Log</span>
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
