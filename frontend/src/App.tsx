import { MessageSquare } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CurriculumView } from "./features/curriculum/CurriculumView";
import { DashboardView } from "./features/dashboard/DashboardView";
import { LessonView } from "./features/intuition/LessonView";
import { MentorDrawer } from "./features/mentor/MentorDrawer";
import { ProblemPrepView } from "./features/problem-prep/ProblemPrepView";
import { RevisionView } from "./features/revision/RevisionView";
import { TrackerView } from "./features/tracker/TrackerView";
import { VisualLabView } from "./features/visual-lab/VisualLabView";
import { api, restoreBackupIfColdStart } from "./lib/api";
import type { CurriculumData, DashboardData, NavTab } from "./types/mlgym";

const NAV_ITEMS: { id: NavTab; label: string; index: string }[] = [
  { id: "dashboard", label: "Dashboard", index: "01" },
  { id: "curriculum", label: "Curriculum", index: "02" },
  { id: "learn", label: "Intuition Engine", index: "03" },
  { id: "visual-lab", label: "Visual Lab", index: "04" },
  { id: "prep-tracker", label: "Prep & Tracker", index: "05" },
  { id: "revision", label: "Revision", index: "06" },
];

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumData | null>(null);
  const [activeTopicId, setActiveTopicId] = useState<string>("scalars-vectors-matrices");
  const [activeProblemSlug, setActiveProblemSlug] = useState<string | null>(null);
  const [visualExpId, setVisualExpId] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [mentorOpen, setMentorOpen] = useState<boolean>(false);
  const [mentorPrompt, setMentorPrompt] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    try {
      setError(null);
      const [dash, cur] = await Promise.all([api.getDashboard(), api.getCurriculum()]);
      setDashboard(dash);
      setCurriculum(cur);
      setActiveTopicId(dash.current_topic.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load ML GYM data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await restoreBackupIfColdStart();
      await refreshAll();
    })();
  }, [refreshAll]);

  const handleOpenTopic = async (topicId: string) => {
    try {
      setError(null);
      await api.openTopic(topicId);
      setActiveTopicId(topicId);
      setActiveProblemSlug(null);
      setActiveTab("learn");
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cannot open this topic yet.");
    }
  };

  const handleToggleBlock = async (blockId: string, completed: boolean) => {
    try {
      await api.toggleStudyBlock(blockId, completed);
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update study block.");
    }
  };

  const handleChangeTargetMinutes = async (minutes: number) => {
    try {
      await api.updateSettings(minutes, "auto");
      await refreshAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update daily time target.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      {/* Editorial Top Masthead */}
      <header className="border-b border-[#E2DBD0] bg-[#FAF7F2]/95 backdrop-blur-xs">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="flex items-baseline gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("dashboard")}
                className="font-editorial text-2xl font-semibold tracking-tight text-[#1C1917] transition hover:text-[#B85038]"
              >
                ML GYM
              </button>
              <span className="hidden text-xs text-[#78716C] sm:inline">
                Personal Machine Learning Notebook
              </span>
            </div>

            <div className="flex items-center gap-4">
              {dashboard && (
                <span className="hidden text-xs text-[#57534E] md:inline">
                  Stage {dashboard.current_stage.number} ·{" "}
                  <span className="font-medium text-[#1C1917]">
                    {dashboard.current_topic.title}
                  </span>
                </span>
              )}

              <button
                type="button"
                onClick={() => setMentorOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 border border-[#CFC5B6] bg-[#F2EDE4] px-3.5 py-1.5 text-xs font-medium text-[#1C1917] transition hover:border-[#B85038] hover:text-[#B85038]"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#B85038]" />
                <span>Socratic Mentor</span>
              </button>
            </div>
          </div>

          {/* Hairline Editorial Navigation Tabs */}
          <nav
            aria-label="Primary"
            className="-mb-px flex gap-6 overflow-x-auto whitespace-nowrap border-t border-[#E2DBD0]/70 pt-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`border-b-2 py-2.5 text-xs font-medium tracking-wide transition ${
                    active
                      ? "border-[#B85038] text-[#1C1917]"
                      : "border-transparent text-[#78716C] hover:text-[#1C1917]"
                  }`}
                >
                  <span aria-hidden="true" className="mr-1.5 font-mono text-[10px] text-[#A8A29E]">
                    {item.index}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content Spread */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {error && (
          <div
            role="alert"
            className="mb-6 border-l-2 border-[#B4691E] bg-[#F2EDE4] px-4 py-3 text-sm text-[#1C1917]"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center font-editorial text-lg italic text-[#78716C]">
            Opening your study notebook...
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && dashboard && (
              <DashboardView
                dashboard={dashboard}
                onContinueLearning={(id) => void handleOpenTopic(id)}
                onNavigate={setActiveTab}
                onToggleBlock={(id, completed) => void handleToggleBlock(id, completed)}
                onChangeTargetMinutes={(mins) => void handleChangeTargetMinutes(mins)}
              />
            )}

            {activeTab === "curriculum" && curriculum && (
              <CurriculumView
                curriculum={curriculum}
                onOpenTopic={(id) => void handleOpenTopic(id)}
              />
            )}

            {activeTab === "learn" && (
              <LessonView
                topicId={activeTopicId}
                onRefreshApp={refreshAll}
                onNavigate={(tab, expId) => {
                  if (expId) setVisualExpId(expId);
                  setActiveTab(tab);
                }}
                onAskMentor={(prompt) => {
                  setMentorPrompt(prompt);
                  setMentorOpen(true);
                }}
              />
            )}

            {activeTab === "visual-lab" && (
              <VisualLabView initialExperimentId={visualExpId} />
            )}

            {activeTab === "prep-tracker" && curriculum && (
              <div className="space-y-12">
                <ProblemPrepView
                  topicId={activeTopicId}
                  problemSlug={activeProblemSlug}
                  onClearProblemSlug={() => setActiveProblemSlug(null)}
                  onRefreshApp={refreshAll}
                />
                <div className="border-t border-[#E2DBD0] pt-10">
                  <TrackerView
                    curriculum={curriculum}
                    onRefreshApp={refreshAll}
                    onSelectProblemForPrep={(slug, topicId) => {
                      setActiveProblemSlug(slug);
                      setActiveTopicId(topicId);
                      window.scrollTo?.({ top: 0, behavior: "smooth" });
                    }}
                  />
                </div>
              </div>
            )}

            {activeTab === "revision" && curriculum && (
              <RevisionView curriculum={curriculum} onRefreshApp={refreshAll} />
            )}
          </>
        )}
      </main>

      <MentorDrawer
        topicId={activeTopicId}
        open={mentorOpen}
        initialPrompt={mentorPrompt}
        onClose={() => setMentorOpen(false)}
      />
    </div>
  );
}

export default App;
