import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RevisionView } from "../revision/RevisionView";
import { TrackerView } from "../tracker/TrackerView";
import type { CurriculumData, RevisionQueueResponse } from "../../types/mlgym";

const MOCK_CURRICULUM: CurriculumData = {
  stages: [
    {
      id: "stage-1",
      number: 1,
      title: "Mathematical Foundations",
      subtitle: "Basics",
      prerequisites: [],
      prerequisite_titles: [],
      learning_objectives: ["Learn vectors"],
      mastery_requirement: "Pass checks",
      mastered_count: 0,
      total_count: 1,
      topics: [
        {
          id: "dot-product",
          stage_id: "stage-1",
          order: 3,
          title: "Dot Product",
          short_goal: "Multiply and sum",
          prerequisites: [],
          prerequisite_titles: [],
          learning_objectives: ["Compute dot product"],
          authored: true,
          status: "available",
          steps_completed: [],
          numerical_passed: false,
          intuition_passed: false,
          prep_completed: false,
          tensortonic_title: "Dot Product",
          tensortonic_url: "https://www.tensortonic.com/problems",
          visual_lab_id: "dot-product",
        },
      ],
    },
  ],
};

const MOCK_QUEUE: RevisionQueueResponse = {
  today: "2027-01-01",
  due_count: 1,
  total_count: 1,
  due_cards: [
    {
      id: "rev-dp-recall",
      topic_id: "dot-product",
      topic_title: "Dot Product",
      card_type: "recall",
      prompt: "What are the two steps of a dot product?",
      guidance: "Multiply matching values, then add them.",
      stability: 1,
      difficulty: 5,
      reps: 0,
      lapses: 0,
      interval_days: 1,
      state: "learning",
      due_date: "2027-01-01",
      previews: { again: 1, hard: 1, good: 3, easy: 3 },
    },
  ],
  all_cards: [],
};

describe("ML GYM Milestone 4 Tracker & Revision", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.endsWith("/api/tracker/problems")) {
        return new Response(
          JSON.stringify({
            problems: [
              {
                id: 1,
                topic_id: "dot-product",
                topic_title: "Dot Product",
                title: "Dot Product Implementation",
                url: "https://www.tensortonic.com/problems",
                status: "not_started",
                attempts: 0,
                used_hints: 0,
                used_solution: 0,
                independently_reconstructed: 0,
                difficulty_rating: 2,
                notes: "",
                assigned_date: "2027-01-01",
                is_curated: 1,
                updated_at: "2027-01-01T00:00:00Z",
              },
            ],
            assigned_today: [],
          }),
          { status: 200 }
        );
      }
      if (url.endsWith("/api/revision/queue")) {
        return new Response(JSON.stringify(MOCK_QUEUE), { status: 200 });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    });
  });

  it("renders TensorTonic Practice Tracker with external launch link", async () => {
    render(<TrackerView curriculum={MOCK_CURRICULUM} onRefreshApp={async () => {}} />);
    await waitFor(() => {
      expect(screen.getByText("Dot Product Implementation")).toBeInTheDocument();
    });
    const link = screen.getByRole("link", { name: /Open TensorTonic/i });
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("reveals reference answer and FSRS rating intervals in RevisionView", async () => {
    render(<RevisionView curriculum={MOCK_CURRICULUM} onRefreshApp={async () => {}} />);
    await waitFor(() => {
      expect(screen.getByText("What are the two steps of a dot product?")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Show Ideal Explanation/i }));
    expect(screen.getByText("Multiply matching values, then add them.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Good \(3d\)/i })).toBeInTheDocument();
  });
});
