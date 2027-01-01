export type NavTab =
  | "dashboard"
  | "curriculum"
  | "learn"
  | "visual-lab"
  | "prep-tracker"
  | "revision";

export interface StudyBlock {
  id: string;
  title: string;
  description: string;
  minutes: number;
  route: string;
  completed: boolean;
}

export interface TodayPlan {
  study_date: string;
  target_minutes: number;
  minutes_logged: number;
  blocks: StudyBlock[];
}

export interface TensorTonicProblem {
  id: number;
  topic_id: string;
  title: string;
  url: string;
  status: "not_started" | "attempted" | "completed";
  attempts: number;
  used_hints: number;
  used_solution: number;
  independently_reconstructed: number;
  difficulty_rating: number;
  notes: string;
  assigned_date: string | null;
  is_curated: number;
  updated_at: string;
}

export interface WeeklyDay {
  date: string;
  minutes_logged: number;
  target_minutes: number;
}

export interface UpcomingRevisionItem {
  id: string;
  topic_id: string;
  topic_title: string;
  card_type: string;
  prompt: string;
  due_date: string;
  interval_days: number;
}

export interface DashboardData {
  current_stage: {
    id: string;
    number: number;
    title: string;
  };
  current_topic: {
    id: string;
    title: string;
    short_goal: string;
    status: string;
    authored: boolean;
  };
  today_objective: string;
  assigned_problem: TensorTonicProblem | null;
  daily_streak: number;
  topics_completed: number;
  total_authored_topics: number;
  total_curriculum_topics: number;
  topics_requiring_revision: number;
  problems_attempted: number;
  independently_solved: number;
  solved_with_assistance: number;
  weekly_progress: WeeklyDay[];
  upcoming_revisions: UpcomingRevisionItem[];
  today_plan: TodayPlan;
}

export interface TopicNode {
  id: string;
  stage_id: string;
  order: number;
  title: string;
  short_goal: string;
  prerequisites: string[];
  prerequisite_titles: string[];
  learning_objectives: string[];
  authored: boolean;
  status: "locked" | "available" | "in_progress" | "mastered";
  steps_completed: number[];
  numerical_passed: boolean;
  intuition_passed: boolean;
  prep_completed: boolean;
  tensortonic_title: string | null;
  tensortonic_url: string | null;
  visual_lab_id: string | null;
}

export interface StageNode {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  prerequisites: string[];
  prerequisite_titles: string[];
  learning_objectives: string[];
  mastery_requirement: string;
  mastered_count: number;
  total_count: number;
  topics: TopicNode[];
}

export interface CurriculumData {
  stages: StageNode[];
}

export interface LearnerSettings {
  id: number;
  daily_target_minutes: number;
  active_stage_id: string;
  active_topic_id: string;
  ai_mode: "auto" | "deterministic";
  updated_at: string;
}
