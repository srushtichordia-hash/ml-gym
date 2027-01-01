import type {
  CurriculumData,
  DashboardData,
  LearnerSettings,
  LessonDetailResponse,
  LibraryProblem,
  LibraryQueryResponse,
  MasteryStatus,
  MentorThreadResponse,
  ProblemPrepResponse,
  RevisionCard,
  RevisionQueueResponse,
  TensorTonicProblem,
  TodayPlan,
} from "../types/mlgym";

const BACKUP_STORAGE_KEY = "ml_gym_state_v1";

async function syncBackupToLocalStorage() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    const res = await fetch("/api/state/export");
    if (!res.ok) return;
    const snapshot = (await res.json()) as { has_activity?: boolean };
    if (snapshot.has_activity) {
      window.localStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(snapshot));
    }
  } catch {
    // non-fatal backup sync
  }
}

export async function restoreBackupIfColdStart(): Promise<void> {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    const saved = window.localStorage.getItem(BACKUP_STORAGE_KEY);
    if (!saved) return;
    const res = await fetch("/api/state/export");
    if (!res.ok) return;
    const current = (await res.json()) as { has_activity?: boolean };
    if (!current.has_activity) {
      await fetch("/api/state/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: saved,
      });
    }
  } catch {
    // non-fatal restore attempt
  }
}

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

  const data = (await response.json()) as T;
  const method = (options?.method ?? "GET").toUpperCase();
  if (method !== "GET" && !path.startsWith("/api/state/")) {
    void syncBackupToLocalStorage();
  }
  return data;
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
  getLesson: (topicId: string) => request<LessonDetailResponse>(`/api/lessons/${topicId}`),
  completeLessonStep: (topicId: string, stepNumber: number) =>
    request<{ steps_completed: number[]; mastery: MasteryStatus }>(
      `/api/lessons/${topicId}/step`,
      {
        method: "POST",
        body: JSON.stringify({ step_number: stepNumber }),
      }
    ),
  submitNumerical: (topicId: string, answers: Record<string, number>) =>
    request<{
      score: number;
      total: number;
      passed: boolean;
      results: { id: string; correct: boolean; expected: number; explanation: string }[];
      mastery: MasteryStatus;
    }>(`/api/lessons/${topicId}/submit-numerical`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),
  submitIntuition: (topicId: string, answers: Record<string, number>) =>
    request<{
      score: number;
      total: number;
      passed: boolean;
      results: { id: string; correct: boolean; correct_index: number; explanation: string }[];
      mastery: MasteryStatus;
    }>(`/api/lessons/${topicId}/submit-intuition`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),
  submitMasteryCheck: (
    topicId: string,
    confidenceRating: number,
    ownWordsSummary: string
  ) =>
    request<{ confidence_rating: number; mastery: MasteryStatus; status: string }>(
      `/api/lessons/${topicId}/mastery-check`,
      {
        method: "POST",
        body: JSON.stringify({
          confidence_rating: confidenceRating,
          own_words_summary: ownWordsSummary,
        }),
      }
    ),
  getPrep: (topicId: string) => request<ProblemPrepResponse>(`/api/prep/${topicId}`),
  savePrep: (topicId: string, answers: Record<string, string>, pseudocode: string) =>
    request<ProblemPrepResponse>(`/api/prep/${topicId}`, {
      method: "PUT",
      body: JSON.stringify({ answers, pseudocode }),
    }),
  getProblemPrep: (slug: string) =>
    request<ProblemPrepResponse>(`/api/prep/problem/${encodeURIComponent(slug)}`),
  saveProblemPrep: (slug: string, answers: Record<string, string>, pseudocode: string) =>
    request<ProblemPrepResponse>(`/api/prep/problem/${encodeURIComponent(slug)}`, {
      method: "PUT",
      body: JSON.stringify({ answers, pseudocode }),
    }),
  queryLibrary: (params: {
    q?: string;
    stage_id?: string;
    topic_id?: string;
    difficulty?: string;
    availability?: string;
    status?: string;
    sort?: string;
    offset?: number;
    limit?: number;
  }) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.stage_id) sp.set("stage_id", params.stage_id);
    if (params.topic_id) sp.set("topic_id", params.topic_id);
    if (params.difficulty) sp.set("difficulty", params.difficulty);
    if (params.availability) sp.set("availability", params.availability);
    if (params.status) sp.set("status", params.status);
    if (params.sort) sp.set("sort", params.sort);
    if (typeof params.offset === "number") sp.set("offset", String(params.offset));
    if (typeof params.limit === "number") sp.set("limit", String(params.limit));
    const qs = sp.toString();
    return request<LibraryQueryResponse>(`/api/library/problems${qs ? `?${qs}` : ""}`);
  },
  logLibraryProblem: (
    slug: string,
    payload: {
      status?: string;
      attempts?: number;
      used_hints?: boolean;
      used_solution?: boolean;
      independently_reconstructed?: boolean;
      difficulty_rating?: number;
      notes?: string;
      assign_today?: boolean;
    }
  ) =>
    request<LibraryProblem>(`/api/library/problems/${encodeURIComponent(slug)}/log`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  listTrackerProblems: () =>
    request<{ problems: TensorTonicProblem[]; assigned_today: TensorTonicProblem[] }>(
      "/api/tracker/problems"
    ),
  createTrackerProblem: (payload: {
    topic_id: string;
    title: string;
    url: string;
    difficulty_rating: number;
    assign_today: boolean;
  }) =>
    request<TensorTonicProblem>("/api/tracker/problems", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateTrackerProblem: (
    problemId: number,
    payload: {
      status?: string;
      attempts?: number;
      used_hints?: boolean;
      used_solution?: boolean;
      independently_reconstructed?: boolean;
      difficulty_rating?: number;
      notes?: string;
    }
  ) =>
    request<TensorTonicProblem>(`/api/tracker/problems/${problemId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getRevisionQueue: () => request<RevisionQueueResponse>("/api/revision/queue"),
  reviewCard: (
    cardId: string,
    rating: "again" | "hard" | "good" | "easy",
    learnerAnswer: string
  ) =>
    request<RevisionCard>(`/api/revision/cards/${cardId}/review`, {
      method: "POST",
      body: JSON.stringify({ rating, learner_answer: learnerAnswer }),
    }),
  createRevisionCard: (payload: {
    topic_id: string;
    card_type: "recall" | "numerical" | "explain" | "mistake";
    prompt: string;
    guidance: string;
  }) =>
    request<RevisionCard>("/api/revision/cards", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getMentorThread: (topicId: string) =>
    request<MentorThreadResponse>(`/api/mentor/thread?topic_id=${encodeURIComponent(topicId)}`),
  interactMentor: (
    topicId: string,
    action: "ask" | "next_hint" | "simpler" | "extra_exercise" | "review_text",
    message: string
  ) =>
    request<MentorThreadResponse>("/api/mentor/interact", {
      method: "POST",
      body: JSON.stringify({ topic_id: topicId, action, message }),
    }),
  resetMentor: (topicId: string) =>
    request<MentorThreadResponse>("/api/mentor/reset", {
      method: "POST",
      body: JSON.stringify({ topic_id: topicId }),
    }),
};
