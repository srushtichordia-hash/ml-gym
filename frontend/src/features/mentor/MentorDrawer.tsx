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
      className="fixed bottom-4 right-4 z-50 flex max-h-[82vh] w-[min(94vw,26rem)] flex-col rounded-xl border border-[#242b36] bg-[#12161c] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-[#242b36] px-4 py-3">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#eceff4]">
            <Sparkles className="h-4 w-4 text-[#3b82f6]" />
            <span>Socratic Mentor</span>
          </h3>
          <p className="text-[11px] text-[#94a3b8]">
            {threadData?.hint_label ?? "HINT 1 — Guiding Question"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleReset()}
            title="Start fresh thread"
            className="rounded p-1 text-[#94a3b8] hover:bg-[#181d25] hover:text-[#eceff4]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mentor"
            className="rounded p-1 text-[#94a3b8] hover:bg-[#181d25] hover:text-[#eceff4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Quick Pedagogical Actions */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#242b36] bg-[#101318] px-3 py-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void sendAction("next_hint")}
          className="rounded-md bg-[#3b82f6] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#2563eb] disabled:opacity-50"
        >
          Next Hint (Level {threadData?.thread.current_hint_level ?? 1}/5)
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void sendAction("simpler")}
          className="inline-flex items-center gap-1 rounded-md border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-2.5 py-1 text-[11px] font-medium text-[#fbbf24] hover:bg-[#f59e0b]/20 disabled:opacity-50"
        >
          <HelpCircle className="h-3 w-3" />
          <span>Explain this more simply</span>
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void sendAction("extra_exercise")}
          className="rounded-md border border-[#242b36] bg-[#181d25] px-2.5 py-1 text-[11px] text-[#cbd5e1] hover:text-white disabled:opacity-50"
        >
          More Numbers Practice
        </button>
      </div>

      {/* Conversation */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {threadData?.messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-lg p-3 text-xs leading-relaxed whitespace-pre-line ${
              m.role === "learner"
                ? "ml-6 border border-[#3b82f6]/30 bg-[#3b82f6]/10 text-[#eceff4]"
                : "mr-4 border border-[#242b36] bg-[#181d25] text-[#cbd5e1]"
            }`}
          >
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
        className="border-t border-[#242b36] p-3 space-y-2"
      >
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a simple question or paste your pseudocode / explanation..."
          className="w-full rounded-lg border border-[#242b36] bg-[#0b0d10] p-2 text-xs text-[#eceff4]"
        />
        <div className="flex justify-between gap-2">
          <button
            type="button"
            disabled={busy || !input.trim()}
            onClick={() => void sendAction("review_text", input.trim())}
            className="rounded-lg border border-[#242b36] bg-[#181d25] px-3 py-1.5 text-[11px] font-medium text-[#10b981] disabled:opacity-40"
          >
            Review My Explanation / Steps
          </button>
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="inline-flex items-center gap-1 rounded-lg bg-[#3b82f6] px-3 py-1.5 text-[11px] font-medium text-white disabled:opacity-40"
          >
            <Send className="h-3 w-3" />
            <span>Ask</span>
          </button>
        </div>
      </form>
    </aside>
  );
}
