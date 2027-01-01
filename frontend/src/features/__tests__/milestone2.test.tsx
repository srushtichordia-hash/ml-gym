import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LessonView } from "../intuition/LessonView";
import type { LessonDetailResponse } from "../../types/mlgym";

const MOCK_LESSON: LessonDetailResponse = {
  topic: {
    id: "dot-product",
    stage_id: "stage-1",
    title: "Dot Product",
    short_goal: "Multiply matching numbers and add them up.",
    learning_objectives: ["Compute dot product by hand."],
    tensortonic_title: "Dot Product Implementation",
    tensortonic_url: "https://www.tensortonic.com/problems",
    visual_lab_id: "dot-product",
    status: "in_progress",
  },
  lesson: {
    topic_id: "dot-product",
    title: "Dot Product",
    simple_summary: "Multiply matching numbers from two lists and add them.",
    steps: [
      { step_number: 1, label: "WHAT", title: "What is a dot product?", body: "Two lists of numbers multiplied pairwise and added." },
      { step_number: 2, label: "WHY", title: "Why was it introduced?", body: "Turns two lists into one combined score." },
      { step_number: 3, label: "ANALOGY", title: "Shopping cart total", body: "2 apples * 4 + 3 bananas * 5 = 23." },
      { step_number: 4, label: "VISUAL", title: "Pair, multiply, add", body: "8 + 15 = 23" },
      { step_number: 5, label: "NUMBERS", title: "Numbers first", body: "2*4 = 8, 3*5 = 15, sum = 23." },
      { step_number: 6, label: "MATHEMATICS", title: "Formula", body: "a . b = sum(a_i * b_i)" },
      { step_number: 7, label: "BREAKDOWN", title: "Symbols", body: "Sigma means sum." },
      { step_number: 8, label: "DRY RUN", title: "Dry run", body: "1*4 + (-2)*5 + 3*2 = 0." },
      { step_number: 9, label: "ML CONNECTION", title: "ML link", body: "w . x + b." },
      { step_number: 10, label: "IMPLEMENTATION THINKING", title: "Steps", body: "Check length, loop, accumulate." },
    ],
    common_mistakes: [
      { mistake: "Returning a list", why_it_happens: "Forgot to sum.", fix: "Sum into one scalar." },
    ],
    numerical_exercises: [
      { id: "dp-ex-1", prompt: "Dot product of [2,3] and [4,5]", hint: "8 + 15", expected: 23, tolerance: 0.01, explanation: "2*4 + 3*5 = 23." },
    ],
    intuition_questions: [
      { id: "dp-iq-1", question: "What does dot product = 0 mean?", options: ["Same", "Perpendicular"], correct_index: 1, explanation: "90 degrees apart." },
    ],
    prep_guidance: {
      problem_name: "Dot Product Implementation",
      tiny_example: "[2, 3] . [4, 5] = 23",
      edge_cases: ["Length mismatch"],
    },
  },
  progress: {
    steps_completed: [],
    numerical_score: 0,
    numerical_total: 1,
    numerical_passed: false,
    intuition_score: 0,
    intuition_total: 1,
    intuition_passed: false,
    prep_completed: false,
    confidence_rating: 0,
    mastery: {
      intuition_steps_done: false,
      steps_completed_count: 0,
      numerical_passed: false,
      intuition_passed: false,
      prep_completed: false,
      practice_verified: false,
      mastered: false,
    },
  },
};

describe("ML GYM Milestone 2 Intuition Engine", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/lessons/dot-product")) {
        return new Response(JSON.stringify(MOCK_LESSON), { status: 200 });
      }
      if (url.endsWith("/api/lessons/dot-product/step")) {
        return new Response(
          JSON.stringify({ steps_completed: [1], mastery: MOCK_LESSON.progress.mastery }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({}), { status: 200 });
    });
  });

  it("renders 10-step Intuition Engine sequence and advances on step completion", async () => {
    render(
      <LessonView
        topicId="dot-product"
        onRefreshApp={async () => {}}
        onNavigate={() => {}}
        onAskMentor={() => {}}
      />
    );
    await waitFor(() => {
      expect(screen.getByText("What is a dot product?")).toBeInTheDocument();
    });
    expect(screen.getByText("Learning Sequence (0/10)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /I Understand — Next Step/i }));
    await waitFor(() => {
      expect(screen.getByText("Why was it introduced?")).toBeInTheDocument();
    });
  });
});
