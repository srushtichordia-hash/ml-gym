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
  topic_title?: string;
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
  recommendations?: {
    type: string;
    message: string;
    action_tab: NavTab;
  }[];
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

export interface LessonStep {
  step_number: number;
  label: string;
  title: string;
  body: string;
  diagram?: Record<string, unknown>;
}

export interface CommonMistake {
  mistake: string;
  why_it_happens: string;
  fix: string;
}

export interface NumericalExercise {
  id: string;
  prompt: string;
  hint: string;
  expected: number;
  tolerance: number;
  explanation: string;
}

export interface IntuitionQuestion {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface MasteryStatus {
  intuition_steps_done: boolean;
  steps_completed_count: number;
  numerical_passed: boolean;
  intuition_passed: boolean;
  prep_completed: boolean;
  practice_verified: boolean;
  mastered: boolean;
}

export interface LessonDetailResponse {
  topic: {
    id: string;
    stage_id: string;
    title: string;
    short_goal: string;
    learning_objectives: string[];
    tensortonic_title: string | null;
    tensortonic_url: string | null;
    visual_lab_id: string | null;
    status: string;
  };
  lesson: {
    topic_id: string;
    title: string;
    simple_summary: string;
    steps: LessonStep[];
    common_mistakes: CommonMistake[];
    numerical_exercises: NumericalExercise[];
    intuition_questions: IntuitionQuestion[];
    prep_guidance: {
      problem_name: string;
      tiny_example: string;
      edge_cases: string[];
    };
  };
  progress: {
    steps_completed: number[];
    numerical_score: number;
    numerical_total: number;
    numerical_passed: boolean;
    intuition_score: number;
    intuition_total: number;
    intuition_passed: boolean;
    prep_completed: boolean;
    confidence_rating: number;
    mastery: MasteryStatus;
  };
}

export interface ProblemPrepResponse {
  topic_id: string;
  topic_title: string;
  tensortonic_url: string;
  questions: { id: string; label: string }[];
  guidance: {
    problem_name: string;
    tiny_example: string;
    edge_cases: string[];
  };
  answers: Record<string, string>;
  pseudocode: string;
  completed: boolean;
  mastery?: MasteryStatus;
}

export interface RevisionCard {
  id: string;
  topic_id: string;
  topic_title: string;
  card_type: "recall" | "numerical" | "explain" | "mistake";
  prompt: string;
  guidance: string;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  interval_days: number;
  state: string;
  due_date: string;
  previews: {
    again: number;
    hard: number;
    good: number;
    easy: number;
  };
}

export interface RevisionQueueResponse {
  today: string;
  due_count: number;
  total_count: number;
  due_cards: RevisionCard[];
  all_cards: RevisionCard[];
}

export interface MentorMessage {
  id: number;
  thread_id: number;
  role: "learner" | "mentor";
  hint_level: number;
  content: string;
  provider_used: string;
  created_at: string;
}

export interface MentorThreadResponse {
  thread: {
    id: number;
    topic_id: string;
    current_hint_level: number;
    simpler_depth: number;
  };
  hint_label: string;
  messages: MentorMessage[];
}
