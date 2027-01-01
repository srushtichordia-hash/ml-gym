import type {
  CurriculumData,
  DashboardData,
  LearnerSettings,
  TodayPlan,
} from "../types/mlgym";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = (await response.json()) as { detail?: string };
      if (payload.detail) message = payload.detail;
    } catch {
      // keep default status error
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export const api = {
  getDashboard: () => request<DashboardData>("/api/dashboard"),
  getCurriculum: () => request<CurriculumData>("/api/curriculum"),
  openTopic: (topicId: string) =>
    request<{ topic_id: string; status: string }>(`/api/topics/${topicId}/open`, {
      method: "POST",
    }),
  getTodayPlan: () => request<TodayPlan>("/api/planner/today"),
  toggleStudyBlock: (blockId: string, completed: boolean) =>
    request<TodayPlan>("/api/planner/today/toggle", {
      method: "POST",
      body: JSON.stringify({ block_id: blockId, completed }),
    }),
  getSettings: () => request<LearnerSettings>("/api/settings"),
  updateSettings: (dailyTargetMinutes: number, aiMode: "auto" | "deterministic") =>
    request<LearnerSettings>("/api/settings", {
      method: "PUT",
      body: JSON.stringify({
        daily_target_minutes: dailyTargetMinutes,
        ai_mode: aiMode,
      }),
    }),
};
