import {
  BookOpen,
  Compass,
  FlaskConical,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CurriculumView } from "./features/curriculum/CurriculumView";
import { DashboardView } from "./features/dashboard/DashboardView";
import { LessonView } from "./features/intuition/LessonView";
import { api } from "./lib/api";
import type { CurriculumData, DashboardData, NavTab } from "./types/mlgym";

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: "curriculum", label: "Curriculum", icon: <Compass className="h-4 w-4" /> },
  { id: "learn", label: "Intuition Engine", icon: <BookOpen className="h-4 w-4" /> },
  { id: "visual-lab", label: "Visual Lab", icon: <FlaskConical className="h-4 w-4" /> },
  { id: "prep-tracker", label: "Prep & Tracker", icon: <ListChecks className="h-4 w-4" /> },
  { id: "revision", label: "Revision", icon: <RefreshCw className="h-4 w-4" /> },
];

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumData | null>(null);
  const [activeTopicId, setActiveTopicId] = useState<string>("scalars-vectors-matrices");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [mentorOpen, setMentorOpen] = useState<boolean>(false);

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
    void refreshAll();
  }, [refreshAll]);

  const handleOpenTopic = async (topicId: string) => {
    try {
      setError(null);
      await api.openTopic(topicId);
      setActiveTopicId(topicId);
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
    <div className="min-h-screen bg-[#0b0d10] text-[#eceff4]">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="border-b border-[#242b36] bg-[#101318] p-4 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between lg:block">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#3b82f6] font-mono text-xs font-bold text-white">
                  MG
                </span>
                <span className="text-base font-semibold tracking-tight text-[#eceff4]">
                  ML GYM
                </span>
              </div>
              <p className="mt-1 text-xs text-[#94a3b8]">
                Intuition before implementation
              </p>
            </div>
          </div>

          <nav aria-label="Primary" className="mt-5 flex flex-wrap gap-1 lg:flex-col">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition ${
                    active
                      ? "bg-[#181d25] font-medium text-[#eceff4]"
                      : "text-[#94a3b8] hover:bg-[#141820] hover:text-[#eceff4]"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 hidden rounded-lg border border-[#242b36] bg-[#12161c] p-3 text-xs text-[#94a3b8] lg:block">
            <p className="font-medium text-[#eceff4]">TensorTonic Boundary</p>
            <p className="mt-1 leading-relaxed">
              Learn the math and write pseudocode here. Solve and run Python code on TensorTonic.
            </p>
          </div>
        </aside>

        {/* Main Area */}
        <div className="flex-1">
          <header className="flex items-center justify-between border-b border-[#242b36] bg-[#0b0d10] px-6 py-3.5">
            <div className="text-xs text-[#94a3b8]">
              {dashboard ? (
                <span>
                  Stage {dashboard.current_stage.number} ·{" "}
                  <span className="text-[#eceff4]">{dashboard.current_topic.title}</span>
                </span>
              ) : (
                <span>Loading learning space...</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMentorOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#242b36] bg-[#12161c] px-3 py-1.5 text-xs font-medium text-[#eceff4] hover:border-[#3b82f6]/50"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#3b82f6]" />
              <span>Socratic Mentor</span>
            </button>
          </header>

          <main className="p-6">
            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
              >
                {error}
              </div>
            )}

            {loading ? (
              <div className="rounded-xl border border-[#242b36] bg-[#12161c] p-8 text-sm text-[#94a3b8]">
                Loading ML GYM...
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
                    onNavigate={(tab) => setActiveTab(tab)}
                    onAskMentor={() => setMentorOpen(true)}
                  />
                )}

                {activeTab === "visual-lab" && (
                  <ModulePlaceholderNotice
                    title="Interactive Visual Lab"
                    description="Milestone 3 will load live interactive vector, matrix, regression, gradient descent, neural network, and attention experiments."
                  />
                )}

                {activeTab === "prep-tracker" && (
                  <ModulePlaceholderNotice
                    title="Problem Prep & TensorTonic Tracker"
                    description="Milestone 3 and 4 will load the 10-question decomposition builder and external TensorTonic practice log."
                  />
                )}

                {activeTab === "revision" && (
                  <ModulePlaceholderNotice
                    title="FSRS Revision & Memory"
                    description="Milestone 4 will load spaced-repetition recall, numerical drills, and own-words checks."
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {mentorOpen && (
        <aside className="fixed bottom-4 right-4 z-50 w-80 rounded-xl border border-[#242b36] bg-[#12161c] p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#eceff4]">Socratic Mentor</h3>
            <button
              type="button"
              onClick={() => setMentorOpen(false)}
              className="text-xs text-[#94a3b8] hover:text-[#eceff4]"
            >
              Close
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#94a3b8]">
            The full 5-level progressive hint ladder and &ldquo;Explain this more simply&rdquo;
            mentor arrives in Milestone 5.
          </p>
        </aside>
      )}
    </div>
  );
}

function ModulePlaceholderNotice({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
      <h2 className="text-lg font-semibold text-[#eceff4]">{title}</h2>
      <p className="mt-2 text-sm text-[#94a3b8]">{description}</p>
    </div>
  );
}
export default App;
