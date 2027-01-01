import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  Lock,
  Plus,
  Save,
  Search,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { api } from "../../lib/api";
import type {
  CurriculumData,
  LibraryProblem,
  LibraryQueryResponse,
  TensorTonicProblem,
} from "../../types/mlgym";

interface TrackerViewProps {
  curriculum: CurriculumData;
  onRefreshApp: () => Promise<void>;
  onSelectProblemForPrep?: (problemSlug: string, topicId: string) => void;
}

const PAGE_SIZE = 50;

export function TrackerView({
  curriculum,
  onRefreshApp,
  onSelectProblemForPrep,
}: TrackerViewProps) {
  const [libraryData, setLibraryData] = useState<LibraryQueryResponse | null>(null);
  const [problems, setProblems] = useState<LibraryProblem[]>([]);
  const [customProblems, setCustomProblems] = useState<TensorTonicProblem[]>([]);

  // Search & filter controls
  const [searchText, setSearchText] = useState("");
  const [selectedStageId, setSelectedStageId] = useState<string>("");
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("");
  const [selectedAvailability, setSelectedAvailability] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("learning_order");
  const [offset, setOffset] = useState<number>(0);

  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [expandedCustomId, setExpandedCustomId] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Optional custom URL drawer
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("https://www.tensortonic.com/problems/");
  const [newTopicId, setNewTopicId] = useState("dot-product");

  const allTopics = curriculum.stages.flatMap((s) => s.topics);

  const loadLibrary = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [libRes, trackerRes] = await Promise.all([
        api.queryLibrary({
          q: searchText.trim() || undefined,
          stage_id: selectedStageId || undefined,
          topic_id: selectedTopicId || undefined,
          difficulty: selectedDifficulty || undefined,
          availability: selectedAvailability || undefined,
          status: selectedStatus || undefined,
          sort: sortBy,
          offset,
          limit: PAGE_SIZE,
        }),
        api.listTrackerProblems().catch(() => ({ problems: [], assigned_today: [] })),
      ]);

      if (libRes && Array.isArray(libRes.problems)) {
        setLibraryData(libRes);
        setProblems(libRes.problems);
      } else {
        setLibraryData(null);
        setProblems([]);
      }

      if (trackerRes && Array.isArray(trackerRes.problems)) {
        setCustomProblems(trackerRes.problems);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load TensorTonic problem library.");
    } finally {
      setLoading(false);
    }
  }, [
    searchText,
    selectedStageId,
    selectedTopicId,
    selectedDifficulty,
    selectedAvailability,
    selectedStatus,
    sortBy,
    offset,
  ]);

  useEffect(() => {
    void loadLibrary();
  }, [loadLibrary]);

  const handleStageSelect = (stageId: string) => {
    setSelectedStageId(stageId);
    setSelectedTopicId("");
    setOffset(0);
  };

  const handleTopicSelect = (topicId: string) => {
    setSelectedTopicId(topicId);
    setOffset(0);
  };

  const patchLocalProblem = (slug: string, patch: Partial<LibraryProblem>) => {
    setProblems((prev) => prev.map((p) => (p.slug === slug ? { ...p, ...patch } : p)));
  };

  const handleSaveProblemLog = async (p: LibraryProblem) => {
    try {
      setSavingSlug(p.slug);
      setError(null);
      await api.logLibraryProblem(p.slug, {
        status: p.status,
        attempts: p.attempts,
        used_hints: p.used_hints,
        used_solution: p.used_solution,
        independently_reconstructed: p.independently_reconstructed,
        difficulty_rating: p.learner_difficulty_rating,
        notes: p.notes,
        assign_today: Boolean(p.assigned_date),
      });
      await loadLibrary();
      await onRefreshApp();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save problem log.");
    } finally {
      setSavingSlug(null);
    }
  };

  const handleAddCustomProblem = async (e: React.FormEvent) => {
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
      setShowCustomForm(false);
      await loadLibrary();
      await onRefreshApp();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add custom problem.");
    }
  };

  const patchCustomLocal = (id: number, patch: Partial<TensorTonicProblem>) => {
    setCustomProblems((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleSaveCustomRow = async (p: TensorTonicProblem) => {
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
      await loadLibrary();
      await onRefreshApp();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save problem log.");
    }
  };

  const activeStageNode = libraryData?.stages.find((s) => s.id === selectedStageId) ?? null;
  const topicBuckets = activeStageNode
    ? activeStageNode.topics
    : (libraryData?.stages.flatMap((s) => s.topics) ?? []);

  const totalCatalog = libraryData?.total_catalog ?? 0;
  const filteredTotal = libraryData?.filtered_total ?? 0;
  const pageStart = filteredTotal === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + problems.length, filteredTotal);
  const customOnlyRows = customProblems.filter((c) => c.is_curated === 0 || !libraryData);

  return (
    <div className="space-y-6">
      {/* Header & Summary */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B85038]">
            Complete Practice Catalogue · Stage → Topic → Problems
          </p>
          <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#1C1917]">
            TensorTonic Problem Library &amp; Practice Ledger
          </h2>
          <p className="mt-1 text-xs text-[#57534E]">
            Every TensorTonic problem organized in your curriculum learning order. Prepare your decomposition here, then write &amp; submit code on TensorTonic.
          </p>
        </div>

        {libraryData && (
          <div className="flex flex-wrap items-baseline gap-4 font-mono text-xs text-[#57534E]">
            <span>
              <strong className="text-sm text-[#1C1917]">{totalCatalog}</strong> total
            </span>
            <span>
              <strong className="text-sm text-[#3F624D]">
                {libraryData.availability_counts.public ?? 0}
              </strong>{" "}
              public
            </span>
            <span>
              <strong className="text-sm text-[#B4691E]">
                {libraryData.availability_counts.premium_locked ?? 0}
              </strong>{" "}
              premium-locked
            </span>
          </div>
        )}
      </div>

      {/* Stage Selector Bar */}
      {libraryData && libraryData.stages.length > 0 && (
        <div className="space-y-3 border-y border-[#E2DBD0] py-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => handleStageSelect("")}
              className={`border px-2.5 py-1 text-xs transition ${
                selectedStageId === ""
                  ? "border-[#1C1917] bg-[#1C1917] font-medium text-[#FAF7F2]"
                  : "border-[#E2DBD0] bg-[#FAF7F2] text-[#57534E] hover:border-[#CFC5B6] hover:text-[#1C1917]"
              }`}
            >
              All Stages ({totalCatalog})
            </button>
            {libraryData.stages.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleStageSelect(s.id)}
                className={`border px-2.5 py-1 text-xs transition ${
                  selectedStageId === s.id
                    ? "border-[#B85038] bg-[#B85038] font-medium text-white"
                    : "border-[#E2DBD0] bg-[#FAF7F2] text-[#57534E] hover:border-[#CFC5B6] hover:text-[#1C1917]"
                }`}
              >
                {s.number}. {s.title} ({s.count})
              </button>
            ))}
          </div>

          {/* Topic Sub-Pills (Stage -> Topic drilldown) */}
          {topicBuckets.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                Topic:
              </span>
              <button
                type="button"
                onClick={() => handleTopicSelect("")}
                className={`px-2 py-0.5 text-[11px] transition ${
                  selectedTopicId === ""
                    ? "bg-[#F2EDE4] font-semibold text-[#1C1917] underline decoration-[#B85038]"
                    : "text-[#78716C] hover:text-[#1C1917]"
                }`}
              >
                All topics
              </button>
              {topicBuckets.slice(0, selectedStageId ? 40 : 14).map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  onClick={() => handleTopicSelect(tb.id)}
                  className={`border px-2 py-0.5 text-[11px] transition ${
                    selectedTopicId === tb.id
                      ? "border-[#3F624D] bg-[#3F624D]/10 font-semibold text-[#3F624D]"
                      : "border-transparent bg-[#F2EDE4]/60 text-[#57534E] hover:border-[#E2DBD0] hover:text-[#1C1917]"
                  }`}
                >
                  {tb.title} ({tb.total_count})
                </button>
              ))}
              {!selectedStageId && topicBuckets.length > 14 && (
                <span className="text-[11px] italic text-[#78716C]">
                  Select a stage above to browse all topics
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Search + Multi-Filter Toolbar */}
      <div className="grid gap-2 border border-[#E2DBD0] bg-[#FFFFFF] p-3 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-[#78716C]" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setOffset(0);
            }}
            placeholder="Search problem name, topic, or #..."
            aria-label="Search problems"
            className="w-full border border-[#CFC5B6] bg-[#FAF7F2] py-1.5 pr-3 pl-8 text-xs text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#B85038] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by difficulty"
          value={selectedDifficulty}
          onChange={(e) => {
            setSelectedDifficulty(e.target.value);
            setOffset(0);
          }}
          className="border border-[#CFC5B6] bg-[#FAF7F2] px-2.5 py-1.5 text-xs text-[#1C1917] md:col-span-2"
        >
          <option value="">All difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          aria-label="Filter by access"
          value={selectedAvailability}
          onChange={(e) => {
            setSelectedAvailability(e.target.value);
            setOffset(0);
          }}
          className="border border-[#CFC5B6] bg-[#FAF7F2] px-2.5 py-1.5 text-xs text-[#1C1917] md:col-span-2"
        >
          <option value="">All access</option>
          <option value="public">Public free</option>
          <option value="premium_locked">Premium-locked</option>
        </select>

        <select
          aria-label="Filter by status"
          value={selectedStatus}
          onChange={(e) => {
            setSelectedStatus(e.target.value);
            setOffset(0);
          }}
          className="border border-[#CFC5B6] bg-[#FAF7F2] px-2.5 py-1.5 text-xs text-[#1C1917] md:col-span-2"
        >
          <option value="">All statuses</option>
          <option value="not_started">Not started</option>
          <option value="attempted">Attempted</option>
          <option value="completed">Completed</option>
        </select>

        <select
          aria-label="Sort problems"
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setOffset(0);
          }}
          className="border border-[#CFC5B6] bg-[#FAF7F2] px-2.5 py-1.5 text-xs text-[#1C1917] md:col-span-2"
        >
          <option value="learning_order">Sort: Learning order</option>
          <option value="difficulty">Sort: Difficulty</option>
          <option value="number">Sort: TensorTonic #</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="text-xs text-[#B4691E]">
          {error}
        </p>
      )}

      {/* Results Header + Pagination Summary */}
      {libraryData && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
          <span>
            Showing <strong className="font-mono text-[#1C1917]">{pageStart}–{pageEnd}</strong> of{" "}
            <strong className="font-mono text-[#1C1917]">{filteredTotal}</strong> matching problems
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={offset === 0}
              onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
              className="inline-flex items-center gap-1 border border-[#CFC5B6] bg-[#FAF7F2] px-2.5 py-1 text-xs text-[#1C1917] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={offset + PAGE_SIZE >= filteredTotal}
              onClick={() => setOffset((o) => o + PAGE_SIZE)}
              className="inline-flex items-center gap-1 border border-[#CFC5B6] bg-[#FAF7F2] px-2.5 py-1 text-xs text-[#1C1917] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Organized Problem Ledger */}
      {loading ? (
        <p className="py-6 text-sm italic text-[#78716C]">Loading organized TensorTonic library...</p>
      ) : (
        <>
          {problems.length > 0 && (
            <div className="divide-y divide-[#E2DBD0] border-y border-[#E2DBD0] bg-[#FFFFFF]">
              {problems.map((p) => {
                const isOpen = expandedSlug === p.slug;
                return (
                  <div key={p.slug} className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#78716C]">
                            #{p.learning_order}
                          </span>
                          <span className="text-sm font-medium text-[#1C1917]">{p.title}</span>
                          {p.is_premium ? (
                            <span
                              title="Requires TensorTonic Premium"
                              className="inline-flex items-center gap-1 border border-[#B4691E]/30 bg-[#B4691E]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#B4691E]"
                            >
                              <Lock className="h-2.5 w-2.5" />
                              Premium
                            </span>
                          ) : (
                            <span className="border border-[#3F624D]/25 bg-[#3F624D]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#3F624D]">
                              Public
                            </span>
                          )}
                          <span
                            className={`text-[11px] font-medium ${
                              p.difficulty === "Easy"
                                ? "text-[#3F624D]"
                                : p.difficulty === "Medium"
                                  ? "text-[#B4691E]"
                                  : "text-[#B85038]"
                            }`}
                          >
                            {p.difficulty}
                          </span>
                          {p.prep_completed && (
                            <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold text-[#3F624D]">
                              <Check className="h-3 w-3" />
                              Prepped
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#78716C]">
                          Stage {p.stage_number} · {p.topic_title} ·{" "}
                          <span className="font-mono">TT-{p.tensortonic_number}</span>
                          {p.assigned_date && (
                            <span className="ml-2 font-semibold text-[#B85038]">
                              · Assigned Today
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`border px-2 py-0.5 text-[11px] font-medium ${
                            p.status === "completed"
                              ? "border-[#3F624D] bg-[#3F624D]/10 text-[#3F624D]"
                              : p.status === "attempted"
                                ? "border-[#B4691E] bg-[#B4691E]/10 text-[#B4691E]"
                                : "border-[#E2DBD0] bg-[#FAF7F2] text-[#78716C]"
                          }`}
                        >
                          {p.status.replace("_", " ")}
                        </span>

                        {onSelectProblemForPrep && (
                          <button
                            type="button"
                            onClick={() => onSelectProblemForPrep(p.slug, p.topic_id)}
                            className="inline-flex items-center gap-1 border border-[#CFC5B6] bg-[#F2EDE4] px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:border-[#B85038] hover:text-[#B85038]"
                          >
                            <BookOpen className="h-3 w-3" />
                            <span>Prepare Steps</span>
                          </button>
                        )}

                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 border border-[#1C1917] bg-[#1C1917] px-2.5 py-1 text-xs font-medium text-[#FAF7F2] hover:border-[#B85038] hover:bg-[#B85038]"
                        >
                          <span>Open TensorTonic</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>

                        <button
                          type="button"
                          onClick={() => setExpandedSlug(isOpen ? null : p.slug)}
                          aria-expanded={isOpen}
                          aria-label={`Toggle tracking details for ${p.title}`}
                          className="p-1 text-[#78716C] hover:text-[#1C1917]"
                        >
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="mt-4 space-y-3 border-t border-[#E2DBD0] pt-4 text-xs">
                        <p className="text-[#57534E]">{p.short_description}</p>
                        {p.prerequisites.length > 0 && (
                          <p className="text-[11px] text-[#78716C]">
                            Prerequisites: {p.prerequisites.join(", ")}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-4">
                          <label className="text-[#57534E]">
                            Status
                            <select
                              value={p.status}
                              onChange={(e) =>
                                patchLocalProblem(p.slug, {
                                  status: e.target.value as LibraryProblem["status"],
                                })
                              }
                              className="ml-2 border border-[#CFC5B6] bg-[#FAF7F2] px-2 py-1 text-[#1C1917]"
                            >
                              <option value="not_started">Not started</option>
                              <option value="attempted">Attempted</option>
                              <option value="completed">Completed</option>
                            </select>
                          </label>

                          <label className="text-[#57534E]">
                            Attempts
                            <input
                              type="number"
                              min={0}
                              value={p.attempts}
                              onChange={(e) =>
                                patchLocalProblem(p.slug, { attempts: Number(e.target.value) })
                              }
                              className="ml-2 w-16 border border-[#CFC5B6] bg-[#FAF7F2] px-2 py-1 font-mono text-[#1C1917]"
                            />
                          </label>

                          <label className="text-[#57534E]">
                            Personal Rating (1–5)
                            <input
                              type="number"
                              min={1}
                              max={5}
                              value={p.learner_difficulty_rating}
                              onChange={(e) =>
                                patchLocalProblem(p.slug, {
                                  learner_difficulty_rating: Number(e.target.value),
                                })
                              }
                              className="ml-2 w-14 border border-[#CFC5B6] bg-[#FAF7F2] px-2 py-1 font-mono text-[#1C1917]"
                            />
                          </label>

                          <label className="flex items-center gap-1.5 text-[#57534E]">
                            <input
                              type="checkbox"
                              checked={p.used_hints}
                              onChange={(e) =>
                                patchLocalProblem(p.slug, { used_hints: e.target.checked })
                              }
                              className="accent-[#B85038]"
                            />
                            Used hints
                          </label>

                          <label className="flex items-center gap-1.5 text-[#57534E]">
                            <input
                              type="checkbox"
                              checked={p.used_solution}
                              onChange={(e) =>
                                patchLocalProblem(p.slug, { used_solution: e.target.checked })
                              }
                              className="accent-[#B85038]"
                            />
                            Viewed solution
                          </label>

                          <label className="flex items-center gap-1.5 text-[#57534E]">
                            <input
                              type="checkbox"
                              checked={p.independently_reconstructed}
                              onChange={(e) =>
                                patchLocalProblem(p.slug, {
                                  independently_reconstructed: e.target.checked,
                                })
                              }
                              className="accent-[#3F624D]"
                            />
                            Independently reconstructed
                          </label>

                          <label className="flex items-center gap-1.5 text-[#57534E]">
                            <input
                              type="checkbox"
                              checked={Boolean(p.assigned_date)}
                              onChange={(e) =>
                                patchLocalProblem(p.slug, {
                                  assigned_date: e.target.checked ? "today" : null,
                                })
                              }
                              className="accent-[#B85038]"
                            />
                            Assign today
                          </label>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                          <textarea
                            rows={2}
                            value={p.notes}
                            onChange={(e) => patchLocalProblem(p.slug, { notes: e.target.value })}
                            placeholder="Personal notes: what clicked, edge case missed, or idea to revisit..."
                            className="flex-1 border border-[#CFC5B6] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1917] focus:border-[#B85038] focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={savingSlug === p.slug}
                            onClick={() => void handleSaveProblemLog(p)}
                            className="inline-flex items-center gap-1.5 bg-[#3F624D] px-4 py-2 text-xs font-medium text-white hover:bg-[#314e3d] disabled:opacity-50"
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>{savingSlug === p.slug ? "Saving..." : "Save Log"}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Custom / Fallback Tracked Links */}
          {customOnlyRows.length > 0 && (
            <div className="space-y-2 pt-2">
              {libraryData && (
                <p className="text-xs font-semibold uppercase tracking-widest text-[#78716C]">
                  Custom Tracked Links
                </p>
              )}
              <div className="divide-y divide-[#E2DBD0] border-y border-[#E2DBD0] bg-[#FFFFFF]">
                {customOnlyRows.map((p) => {
                  const isOpen = expandedCustomId === p.id;
                  return (
                    <div key={p.id} className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <span className="text-sm font-medium text-[#1C1917]">{p.title}</span>
                          <span className="ml-2.5 text-xs text-[#78716C]">
                            {p.topic_title ?? p.topic_id}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 border border-[#CFC5B6] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-[#1C1917] hover:border-[#B85038] hover:text-[#B85038]"
                          >
                            <span>Open TensorTonic</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setExpandedCustomId(isOpen ? null : p.id)}
                            aria-expanded={isOpen}
                            className="p-1 text-[#78716C] hover:text-[#1C1917]"
                          >
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                      {isOpen && (
                        <div className="mt-4 space-y-3 border-t border-[#E2DBD0] pt-4 text-xs">
                          <div className="flex flex-wrap items-center gap-4">
                            <label className="text-[#57534E]">
                              Status
                              <select
                                value={p.status}
                                onChange={(e) =>
                                  patchCustomLocal(p.id, {
                                    status: e.target.value as TensorTonicProblem["status"],
                                  })
                                }
                                className="ml-2 border border-[#CFC5B6] bg-[#FAF7F2] px-2 py-1 text-[#1C1917]"
                              >
                                <option value="not_started">Not started</option>
                                <option value="attempted">Attempted</option>
                                <option value="completed">Completed</option>
                              </select>
                            </label>
                            <label className="text-[#57534E]">
                              Attempts
                              <input
                                type="number"
                                min={0}
                                value={p.attempts}
                                onChange={(e) =>
                                  patchCustomLocal(p.id, { attempts: Number(e.target.value) })
                                }
                                className="ml-2 w-16 border border-[#CFC5B6] bg-[#FAF7F2] px-2 py-1 font-mono text-[#1C1917]"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => void handleSaveCustomRow(p)}
                              className="inline-flex items-center gap-1.5 bg-[#3F624D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#314e3d]"
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Save Log</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Optional Custom Problem Link Toggle */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setShowCustomForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#78716C] hover:text-[#B85038]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{showCustomForm ? "Hide custom problem entry" : "Add an extra or external TensorTonic URL (optional)"}</span>
        </button>

        {showCustomForm && (
          <form
            onSubmit={(e) => void handleAddCustomProblem(e)}
            className="mt-3 grid gap-2 border border-[#E2DBD0] bg-[#FFFFFF] p-4 sm:grid-cols-12"
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Custom problem title..."
              className="border border-[#CFC5B6] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1917] sm:col-span-4"
            />
            <select
              value={newTopicId}
              onChange={(e) => setNewTopicId(e.target.value)}
              className="border border-[#CFC5B6] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1917] sm:col-span-3"
            >
              {allTopics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://www.tensortonic.com/problems/..."
              className="border border-[#CFC5B6] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1917] sm:col-span-3"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 bg-[#1C1917] px-3 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#B85038] sm:col-span-2"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
