import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MentorDrawer } from "../mentor/MentorDrawer";
import type { MentorThreadResponse } from "../../types/mlgym";

const INITIAL_THREAD: MentorThreadResponse = {
  thread: { id: 1, topic_id: "dot-product", current_hint_level: 1, simpler_depth: 0 },
  hint_label: "HINT 1 — Guiding Question",
  messages: [
    {
      id: 1,
      thread_id: 1,
      role: "mentor",
      hint_level: 1,
      content: "Hi! Ask me anything or click Next Hint.",
      provider_used: "deterministic",
      created_at: "2027-01-01T00:00:00Z",
    },
  ],
};

const SIMPLER_THREAD: MentorThreadResponse = {
  thread: { id: 1, topic_id: "dot-product", current_hint_level: 1, simpler_depth: 1 },
  hint_label: "HINT 1 — Guiding Question",
  messages: [
    ...INITIAL_THREAD.messages,
    {
      id: 2,
      thread_id: 1,
      role: "mentor",
      hint_level: 1,
      content: "Imagine two short baskets of 2 numbers: [1, 2] and [3, 1].",
      provider_used: "deterministic",
      created_at: "2027-01-01T00:01:00Z",
    },
  ],
};

describe("ML GYM Milestone 5 Socratic Mentor Drawer", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("/api/mentor/thread")) {
        return new Response(JSON.stringify(INITIAL_THREAD), { status: 200 });
      }
      if (url.endsWith("/api/mentor/interact")) {
        return new Response(JSON.stringify(SIMPLER_THREAD), { status: 200 });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    });
  });

  it("supports progressive hints and 'Explain this more simply' offline", async () => {
    render(<MentorDrawer topicId="dot-product" open={true} onClose={() => {}} />);
    await waitFor(() => {
      expect(screen.getByText("Hi! Ask me anything or click Next Hint.")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Explain this more simply/i }));
    await waitFor(() => {
      expect(
        screen.getByText("Imagine two short baskets of 2 numbers: [1, 2] and [3, 1].")
      ).toBeInTheDocument();
    });
  });
});
