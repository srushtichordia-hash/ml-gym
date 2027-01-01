import { HelpCircle, RefreshCw, Send, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { MentorThreadResponse } from "../../types/mlgym";

interface MentorDrawerProps {
  topicId: string;
  open: boolean;
  initialPrompt?: string | null;
  onClose: () => void;
}

export function MentorDrawer({
  topicId,
  open,
  initialPrompt,
  onClose,
}: MentorDrawerProps) {
  const [threadData, setThreadData] = useState<MentorThreadResponse | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    api
      .getMentorThread(topicId)
      .then((res) => setThreadData(res))
      .catch(() => {});
  }, [open, topicId]);

  useEffect(() => {
    if (open && initialPrompt) {
      setInput(initialPrompt);
    }
  }, [open, initialPrompt]);

  if (!open) return null;

  const sendAction = async (
    action: "ask" | "next_hint" | "simpler" | "extra_exercise" | "review_text",
    msg = ""
  ) => {
    setBusy(true);
    try {
      const updated = await api.interactMentor(topicId, action, msg);
      setThreadData(updated);
      if (action === "ask" || action === "review_text") setInput("");
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setBusy(true);
    try {
      const fresh = await api.resetMentor(topicId);
      setThreadData(fresh);
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside
      aria-label="Socratic AI Mentor"
      className="fixed inset-y-0 right-0 z-50 flex w-[min(100vw,28rem)] flex-col border-l border-[#E2DBD0] bg-[#FAF7F2] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-[#E2DBD0] bg-[#F2EDE4] px-5 py-4">
        <div>
          <h3 className="flex items-center gap-2 font-editorial text-lg font-semibold text-[#1C1917]">
            <Sparkles className="h-4 w-4 text-[#B85038]" />
            <span>Socratic Mentor</span>
          </h3>
          <p className="font-mono text-[11px] text-[#57534E]">
            {threadData?.hint_label ?? "HINT 1 — Guiding Question"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleReset()}
            title="Start fresh conversation"
            className="p-1.5 text-[#57534E] hover:text-[#1C1917]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mentor"
            className="p-1.5 text-[#57534E] hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Tutor Actions */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2DBD0] bg-[#FAF7F2] px-5 py-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => void sendAction("next_hint")}
          className="bg-[#B85038] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#9C3F2A] disabled:opacity-50"
        >
          Next Hint (Level {threadData?.thread.current_hint_level ?? 1}/5)
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void sendAction("simpler")}
          className="inline-flex items-center gap-1 border border-[#B4691E]/50 bg-[#F2EDE4] px-3 py-1.5 text-[11px] font-medium text-[#1C1917] hover:border-[#B4691E] disabled:opacity-50"
        >
          <HelpCircle className="h-3 w-3 text-[#B4691E]" />
          <span>Explain this more simply</span>
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void sendAction("extra_exercise")}
          className="border border-[#CFC5B6] bg-[#FFFFFF] px-3 py-1.5 text-[11px] text-[#57534E] hover:text-[#1C1917] disabled:opacity-50"
        >
          More Numbers Practice
        </button>
      </div>

      {/* Calm Tutor Margin Notes */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {threadData?.messages.map((m) => (
          <div
            key={m.id}
            className={`whitespace-pre-line p-3.5 text-xs leading-relaxed ${
              m.role === "learner"
                ? "ml-6 border-l-2 border-[#B85038] bg-[#FFFFFF] text-[#1C1917]"
                : "mr-2 border-l-2 border-[#3F624D] bg-[#F2EDE4] text-[#1C1917]"
            }`}
          >
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
              {m.role === "learner" ? "You" : "Tutor"}
            </span>
            {m.content}
          </div>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim()) void sendAction("ask", input.trim());
        }}
        className="space-y-2.5 border-t border-[#E2DBD0] bg-[#FFFFFF] p-4"
      >
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a simple question or paste your pseudocode / explanation..."
          className="w-full border border-[#E2DBD0] bg-[#FAF7F2] p-2.5 text-xs text-[#1C1917] focus:border-[#B85038] focus:outline-none"
        />
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={busy || !input.trim()}
            onClick={() => void sendAction("review_text", input.trim())}
            className="border border-[#3F624D]/40 bg-[#FAF7F2] px-3 py-1.5 text-[11px] font-medium text-[#3F624D] hover:bg-[#F2EDE4] disabled:opacity-40"
          >
            Review My Steps
          </button>
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="inline-flex items-center gap-1.5 bg-[#1C1917] px-3.5 py-1.5 text-[11px] font-medium text-[#FAF7F2] hover:bg-[#B85038] disabled:opacity-40"
          >
            <Send className="h-3 w-3" />
            <span>Ask</span>
          </button>
        </div>
      </form>
    </aside>
  );
}
