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
      <div className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <Slider label="Window row" value={winRow} min={0} max={2} onChange={setWinRow} />
          <Slider label="Window col" value={winCol} min={0} max={2} onChange={setWinCol} />
        </div>
        <div className="flex flex-wrap gap-8 font-mono text-xs">
          <div>
            <p className="mb-2 text-[#57534E]">5×5 Image (step edge in middle)</p>
            <div className="grid grid-cols-5 gap-1">
              {SAMPLE_IMAGE.map((row, r) =>
                row.map((val, c) => {
                  const inWin = r >= winRow && r < winRow + 3 && c >= winCol && c < winCol + 3;
                  return (
                    <span
                      key={`${r}-${c}`}
                      className={`flex h-8 w-8 items-center justify-center border ${
                        inWin
                          ? "border-[#B85038] bg-[#B85038]/15 font-semibold text-[#B85038]"
                          : "border-[#E2DBD0] bg-[#FAF7F2] text-[#78716C]"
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
            <p className="mb-2 text-[#57534E]">3×3 Output Feature Map</p>
            <div className="grid grid-cols-3 gap-1">
              {convOut.map((row, r) =>
                row.map((val, c) => {
                  const active = r === winRow && c === winCol;
                  return (
                    <span
                      key={`${r}-${c}`}
                      className={`flex h-8 w-10 items-center justify-center border ${
                        active
                          ? "border-[#3F624D] bg-[#3F624D]/15 font-semibold text-[#3F624D]"
                          : "border-[#E2DBD0] bg-[#FAF7F2] text-[#1C1917]"
                      }`}
                    >
                      {val}
                    </span>
                  );
                })
              )}
            </div>
            {activeId === "cnn-features" && (
              <p className="mt-3 font-semibold text-[#3F624D]">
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
        <p className="text-xs text-[#57534E]">
          Adjust how strongly the query token matches each key token. Softmax turns raw dot-product scores into attention weights summing to 1.0.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          <Slider label='Score("The")' value={qScore1} min={-2} max={5} step={0.5} onChange={setQScore1} />
          <Slider label='Score("cat")' value={qScore2} min={-2} max={5} step={0.5} onChange={setQScore2} />
          <Slider label='Score("sat")' value={qScore3} min={-2} max={5} step={0.5} onChange={setQScore3} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {tokens.map((tok, i) => (
            <div key={tok} className="border border-[#E2DBD0] bg-[#FAF7F2] p-4">
              <div className="text-xs text-[#57534E]">Token: &ldquo;{tok}&rdquo;</div>
              <div className="mt-1 font-mono text-lg font-semibold text-[#3F624D]">
                {(weights[i] * 100).toFixed(1)}%
              </div>
              <div className="mt-2 h-2 w-full bg-[#E2DBD0]">
                <div
                  className="h-2 bg-[#B85038]"
                  style={{ width: `${Math.round(weights[i] * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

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
            className={`border px-3 py-2 text-xs ${
              activeBlock === idx
                ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]"
                : "border-[#E2DBD0] bg-[#FAF7F2] text-[#57534E]"
            }`}
          >
            {b.name}
          </button>
        ))}
      </div>
      <div className="border-l-2 border-[#B85038] bg-[#FAF7F2] p-5">
        <p className="font-mono text-xs font-semibold text-[#3F624D]">{blocks[activeBlock].shape}</p>
        <p className="mt-2 text-sm text-[#1C1917]">{blocks[activeBlock].detail}</p>
      </div>
    </div>
  );
}
