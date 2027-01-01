import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProblemPrepView } from "../problem-prep/ProblemPrepView";
import { TrackerView } from "../tracker/TrackerView";
import type { CurriculumData, LibraryQueryResponse, ProblemPrepResponse } from "../../types/mlgym";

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
          tensortonic_title: "Implement Dot Product",
          tensortonic_url: "https://www.tensortonic.com/problems/dot-product",
          visual_lab_id: "dot-product",
        },
      ],
    },
  ],
};

const MOCK_LIBRARY: LibraryQueryResponse = {
  total_catalog: 909,
  filtered_total: 2,
  offset: 0,
  limit: 50,
  stage_counts: { "stage-1": 113, "stage-4": 101 },
  availability_counts: { public: 453, premium_locked: 456 },
  difficulty_counts: { Easy: 336, Medium: 423, Hard: 150 },
  status_counts: { not_started: 909 },
  verified_link_counts: { verified: 909, unverified: 0 },
  stages: [
    {
      id: "stage-1",
      number: 1,
      title: "Mathematical Foundations",
      count: 113,
      topics: [{ id: "dot-product", title: "Dot Product", order: 3, primary_count: 10, total_count: 12 }],
    },
    {
      id: "stage-4",
      number: 4,
      title: "Classical Machine Learning",
      count: 101,
      topics: [],
    },
  ],
  problems: [
    {
      tensortonic_number: 42,
      slug: "dot-product",
      title: "Implement Dot Product",
      url: "https://www.tensortonic.com/problems/dot-product",
      difficulty: "Easy",
      difficulty_rating: 1,
      category: "Linear Algebra",
      base_category: "Linear Algebra",
      is_premium: false,
      availability: "public",
      stage_id: "stage-1",
      stage_number: 1,
      stage_title: "Mathematical Foundations",
      topic_id: "dot-product",
      topic_title: "Dot Product",
      related_topic_ids: [],
      prerequisites: ["Vector Addition"],
      short_description: "Multiply matching entries and sum into one scalar.",
      learning_order: 3,
      link_verified: true,
      http_status: 200,
      tracker_id: null,
      status: "not_started",
      attempts: 0,
      used_hints: false,
      used_solution: false,
      independently_reconstructed: false,
      learner_difficulty_rating: 1,
      notes: "",
      assigned_date: null,
      prep_completed: false,
    },
    {
      tensortonic_number: 99,
      slug: "la-gram-schmidt",
      title: "Gram-Schmidt Orthogonalization",
      url: "https://www.tensortonic.com/problems/la-gram-schmidt",
      difficulty: "Medium",
      difficulty_rating: 2,
      category: "Linear Algebra",
      base_category: "Linear Algebra",
      is_premium: true,
      availability: "premium_locked",
      stage_id: "stage-1",
      stage_number: 1,
      stage_title: "Mathematical Foundations",
      topic_id: "dot-product",
      topic_title: "Dot Product",
      related_topic_ids: [],
      prerequisites: ["Vector Addition"],
      short_description: "Orthogonalize a set of vectors iteratively.",
      learning_order: 7,
      link_verified: true,
      http_status: 200,
      tracker_id: null,
      status: "attempted",
      attempts: 1,
      used_hints: true,
      used_solution: false,
      independently_reconstructed: false,
      learner_difficulty_rating: 2,
      notes: "Watch zero norm",
      assigned_date: null,
      prep_completed: true,
    },
  ],
};

const MOCK_PROBLEM_PREP: ProblemPrepResponse = {
  topic_id: "dot-product",
  topic_title: "Dot Product",
  problem_slug: "dot-product",
  tensortonic_url: "https://www.tensortonic.com/problems/dot-product",
  questions: [
    { id: "q1", label: "1. In simple words, what is 'Implement Dot Product' asking you to build?" },
    { id: "q10", label: "10. Write plain-English pseudocode for 'Implement Dot Product'." },
  ],
  guidance: {
    problem_name: "Implement Dot Product",
    problem_slug: "dot-product",
    short_description: "Multiply matching entries and sum into one scalar.",
    io_hint: "Inputs: two 1D vectors -> Output: single scalar float.",
    math_focus: "Dot Product — Multiply aligned numbers and add.",
    tiny_example: "Try a = [2, 3], b = [4, 5].",
    edge_cases: ["Mismatched vector lengths"],
    pseudocode_outline: ["1. Check len(a) == len(b)", "2. Sum a[i] * b[i]"],
    difficulty: "Easy",
    availability: "public",
    stage_title: "Mathematical Foundations",
    prerequisites: ["Vector Addition"],
    learning_order: 3,
  },
  answers: {},
  pseudocode: "",
  completed: false,
};

describe("Complete TensorTonic Library & Problem-Specific Prep", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders full stage hierarchy, filters, links, and Prepare Steps callback", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.startsWith("/api/library/problems")) {
        return new Response(JSON.stringify(MOCK_LIBRARY), { status: 200 });
      }
      if (url.endsWith("/api/tracker/problems")) {
        return new Response(JSON.stringify({ problems: [], assigned_today: [] }), { status: 200 });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    });

    const onSelectPrep = vi.fn();
    render(
      <TrackerView
        curriculum={MOCK_CURRICULUM}
        onRefreshApp={async () => {}}
        onSelectProblemForPrep={onSelectPrep}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Implement Dot Product")).toBeInTheDocument();
    });

    expect(screen.getByText("909")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /1\. Mathematical Foundations \(113\)/i })).toBeInTheDocument();

    const searchBox = screen.getByLabelText("Search problems");
    fireEvent.change(searchBox, { target: { value: "Gram-Schmidt" } });
    await waitFor(() => {
      expect(
        fetchSpy.mock.calls.some(([arg]) => String(arg).includes("q=Gram-Schmidt"))
      ).toBe(true);
    });

    const prepButtons = screen.getAllByRole("button", { name: /Prepare Steps/i });
    fireEvent.click(prepButtons[0]);
    expect(onSelectPrep).toHaveBeenCalledWith("dot-product", "dot-product");
  });

  it("renders tailored ProblemPrepView for a selected problem slug", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/prep/problem/dot-product")) {
        return new Response(JSON.stringify(MOCK_PROBLEM_PREP), { status: 200 });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    });

    render(
      <ProblemPrepView
        topicId="dot-product"
        problemSlug="dot-product"
        onRefreshApp={async () => {}}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Prepare: Implement Dot Product")).toBeInTheDocument();
    });
    expect(screen.getByText(/Multiply matching entries and sum into one scalar/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Need Thinking Clues/i }));
    expect(screen.getByText(/Mismatched vector lengths/i)).toBeInTheDocument();
  });
});
