import { useState } from "react";
import { convolve3x3, softmax } from "../../lib/mlMath";
import { Slider } from "./MathLabs";

const SAMPLE_IMAGE = [
  [0, 0, 10, 10, 10],
  [0, 0, 10, 10, 10],
  [0, 0, 10, 10, 10],
  [0, 0, 10, 10, 10],
  [0, 0, 10, 10, 10],
];

const EDGE_KERNEL = [
  [-1, 0, 1],
  [-1, 0, 1],
  [-1, 0, 1],
];

export function AdvancedLabs({ activeId }: { activeId: string }) {
  const [winRow, setWinRow] = useState(0);
  const [winCol, setWinCol] = useState(1);

  const [qScore1, setQScore1] = useState(2.5);
  const [qScore2, setQScore2] = useState(0.5);
  const [qScore3, setQScore3] = useState(1.0);

  const [activeBlock, setActiveBlock] = useState<number>(0);

  if (activeId === "convolution-filter" || activeId === "cnn-features") {
    const convOut = [0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => convolve3x3(SAMPLE_IMAGE, EDGE_KERNEL, r, c))
    );
    const reluOut = convOut.map((row) => row.map((v) => Math.max(0, v)));
    const pooled = Math.max(reluOut[0][0], reluOut[0][1], reluOut[1][0], reluOut[1][1]);

    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Slider label="Window row" value={winRow} min={0} max={2} onChange={setWinRow} />
          <Slider label="Window col" value={winCol} min={0} max={2} onChange={setWinCol} />
        </div>
        <div className="flex flex-wrap gap-6 font-mono text-xs">
          <div>
            <p className="mb-2 text-[#94a3b8]">5×5 Image (step edge in middle)</p>
            <div className="grid grid-cols-5 gap-1">
              {SAMPLE_IMAGE.map((row, r) =>
                row.map((val, c) => {
                  const inWin = r >= winRow && r < winRow + 3 && c >= winCol && c < winCol + 3;
                  return (
                    <span
                      key={`${r}-${c}`}
                      className={`flex h-8 w-8 items-center justify-center rounded border ${
                        inWin
                          ? "border-[#3b82f6] bg-[#3b82f6]/20 text-white"
                          : "border-[#242b36] bg-[#0b0d10] text-[#94a3b8]"
                      }`}
                    >
                      {val}
                    </span>
                  );
                })
              )}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[#94a3b8]">3×3 Output Feature Map</p>
            <div className="grid grid-cols-3 gap-1">
              {convOut.map((row, r) =>
                row.map((val, c) => {
                  const active = r === winRow && c === winCol;
                  return (
                    <span
                      key={`${r}-${c}`}
                      className={`flex h-8 w-10 items-center justify-center rounded border ${
                        active
                          ? "border-[#10b981] bg-[#10b981]/20 text-[#10b981]"
                          : "border-[#242b36] bg-[#0b0d10] text-[#cbd5e1]"
                      }`}
                    >
                      {val}
                    </span>
                  );
                })
              )}
            </div>
            {activeId === "cnn-features" && (
              <p className="mt-3 text-[#10b981]">
                After ReLU + 2×2 Max Pool (top-left): {pooled}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (activeId === "attention-weights" || activeId === "self-attention") {
    const weights = softmax([qScore1, qScore2, qScore3]);
    const tokens = ["The", "cat", "sat"];
    return (
      <div className="space-y-4">
        <p className="text-xs text-[#94a3b8]">
          Adjust how strongly the query token matches each key token. Softmax turns raw dot-product scores into attention weights summing to 1.0.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          <Slider label='Score("The")' value={qScore1} min={-2} max={5} step={0.5} onChange={setQScore1} />
          <Slider label='Score("cat")' value={qScore2} min={-2} max={5} step={0.5} onChange={setQScore2} />
          <Slider label='Score("sat")' value={qScore3} min={-2} max={5} step={0.5} onChange={setQScore3} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {tokens.map((tok, i) => (
            <div key={tok} className="rounded-lg border border-[#242b36] bg-[#0b0d10] p-4">
              <div className="text-xs text-[#94a3b8]">Token: &ldquo;{tok}&rdquo;</div>
              <div className="mt-1 font-mono text-lg text-[#10b981]">
                {(weights[i] * 100).toFixed(1)}%
              </div>
              <div className="mt-2 h-2 w-full rounded bg-[#181d25]">
                <div
                  className="h-2 rounded bg-[#3b82f6]"
                  style={{ width: `${Math.round(weights[i] * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // transformer-arch
  const blocks = [
    {
      name: "1. Token Embeddings + Positional Encoding",
      shape: "(seq_len, d_model)",
      detail: "Each token ID becomes a dense vector, and position waves are added so word order is preserved.",
    },
    {
      name: "2. Multi-Head Self-Attention",
      shape: "Q·Kᵀ / √d_k → Softmax → × V",
      detail: "Every token gathers context from relevant tokens across multiple parallel attention heads.",
    },
    {
      name: "3. Residual Connection + Layer Norm",
      shape: "LayerNorm(x + Attention(x))",
      detail: "Keeps original token information flowing smoothly and stabilizes activations.",
    },
    {
      name: "4. Feed-Forward Network (MLP)",
      shape: "Linear → Activation → Linear",
      detail: "Processes each token's enriched vector independently to refine features.",
    },
    {
      name: "5. Output Projection + Softmax",
      shape: "(seq_len, vocab_size)",
      detail: "Converts final token vectors into probabilities over the next word in the vocabulary.",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {blocks.map((b, idx) => (
          <button
            key={b.name}
            type="button"
            onClick={() => setActiveBlock(idx)}
            className={`rounded-lg border px-3 py-2 text-xs ${
              activeBlock === idx
                ? "border-[#3b82f6] bg-[#3b82f6]/15 text-[#eceff4]"
                : "border-[#242b36] bg-[#181d25] text-[#94a3b8]"
            }`}
          >
            {b.name}
          </button>
        ))}
      </div>
      <div className="rounded-lg border border-[#242b36] bg-[#0b0d10] p-4">
        <p className="font-mono text-xs text-[#10b981]">{blocks[activeBlock].shape}</p>
        <p className="mt-2 text-sm text-[#cbd5e1]">{blocks[activeBlock].detail}</p>
      </div>
    </div>
  );
}
