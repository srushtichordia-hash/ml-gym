import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../App";
import type { CurriculumData, DashboardData } from "../../types/mlgym";

const MOCK_DASHBOARD: DashboardData = {
  current_stage: { id: "stage-1", number: 1, title: "Mathematical Foundations" },
  current_topic: {
    id: "scalars-vectors-matrices",
    title: "Scalars, Vectors and Matrices",
    short_goal: "Understand single numbers, lists of numbers, and tables of numbers.",
    status: "available",
    authored: true,
  },
  today_objective: "Understand single numbers, lists of numbers, and tables of numbers.",
  assigned_problem: {
    id: 1,
    topic_id: "scalars-vectors-matrices",
    title: "Matrix Dimensions & Shape Check",
    url: "https://www.tensortonic.com/problems",
    status: "not_started",
    attempts: 0,
    used_hints: 0,
    used_solution: 0,
    independently_reconstructed: 0,
    difficulty_rating: 1,
    notes: "",
    assigned_date: "2027-01-01",
    is_curated: 1,
    updated_at: "2027-01-01T00:00:00Z",
  },
  daily_streak: 0,
  topics_completed: 0,
  total_authored_topics: 15,
  total_curriculum_topics: 119,
  topics_requiring_revision: 0,
  problems_attempted: 0,
  independently_solved: 0,
  solved_with_assistance: 0,
  weekly_progress: [
    { date: "2026-12-26", minutes_logged: 0, target_minutes: 90 },
    { date: "2026-12-27", minutes_logged: 0, target_minutes: 90 },
    { date: "2026-12-28", minutes_logged: 0, target_minutes: 90 },
    { date: "2026-12-29", minutes_logged: 0, target_minutes: 90 },
    { date: "2026-12-30", minutes_logged: 0, target_minutes: 90 },
    { date: "2026-12-31", minutes_logged: 0, target_minutes: 90 },
    { date: "2027-01-01", minutes_logged: 0, target_minutes: 90 },
  ],
  upcoming_revisions: [],
  today_plan: {
    study_date: "2027-01-01",
    target_minutes: 90,
    minutes_logged: 0,
    blocks: [
      {
        id: "concept",
        title: "Concept understanding",
        description: "Read the simple explanation, analogy, and visual flow.",
        minutes: 20,
        route: "learn",
        completed: false,
      },
    ],
  },
};

const MOCK_CURRICULUM: CurriculumData = {
  stages: [
    {
      id: "stage-1",
      number: 1,
      title: "Mathematical Foundations",
      subtitle: "Build clear number-level intuition.",
      prerequisites: [],
      prerequisite_titles: [],
      learning_objectives: ["Picture scalars, vectors, and matrices."],
      mastery_requirement: "Pass intuition checks and problem prep.",
      mastered_count: 0,
      total_count: 2,
      topics: [
        {
          id: "scalars-vectors-matrices",
          stage_id: "stage-1",
          order: 1,
          title: "Scalars, Vectors and Matrices",
          short_goal: "Understand single numbers, lists of numbers, and tables of numbers.",
          prerequisites: [],
          prerequisite_titles: [],
          learning_objectives: ["Read shapes."],
          authored: true,
          status: "available",
          steps_completed: [],
          numerical_passed: false,
          intuition_passed: false,
          prep_completed: false,
          tensortonic_title: "Matrix Dimensions & Shape Check",
          tensortonic_url: "https://www.tensortonic.com/problems",
          visual_lab_id: "vector-addition",
        },
        {
          id: "vector-addition",
          stage_id: "stage-1",
          order: 2,
          title: "Vector Addition",
          short_goal: "Combine two lists of numbers position by position.",
          prerequisites: ["scalars-vectors-matrices"],
          prerequisite_titles: ["Scalars, Vectors and Matrices"],
          learning_objectives: ["Add vectors."],
          authored: true,
          status: "locked",
          steps_completed: [],
          numerical_passed: false,
          intuition_passed: false,
          prep_completed: false,
          tensortonic_title: null,
          tensortonic_url: null,
          visual_lab_id: "vector-addition",
        },
      ],
    },
  ],
};

describe("ML GYM Milestone 1 Dashboard & Curriculum", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/dashboard")) {
        return new Response(JSON.stringify(MOCK_DASHBOARD), { status: 200 });
      }
      if (url.endsWith("/api/curriculum")) {
        return new Response(JSON.stringify(MOCK_CURRICULUM), { status: 200 });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    });
  });

  it("renders dashboard mission, real zero metrics, and TensorTonic external link", async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText("Continue Learning")).toBeInTheDocument();
    });
    expect(screen.getByText("Today's Study Plan (0 / 90 min)")).toBeInTheDocument();
    const ttLink = screen.getByRole("link", { name: /Open on TensorTonic/i });
    expect(ttLink).toHaveAttribute("target", "_blank");
    expect(ttLink).toHaveAttribute("href", "https://www.tensortonic.com/problems");
  });

  it("navigates to Curriculum and displays locked prerequisites cleanly", async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText("Curriculum")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: "Curriculum" }));
    expect(screen.getByText("Structured 8-Stage ML Curriculum")).toBeInTheDocument();
    expect(screen.getAllByText("Locked").length).toBeGreaterThan(0);
    expect(screen.getByText("Start Lesson")).toBeInTheDocument();
  });
});
