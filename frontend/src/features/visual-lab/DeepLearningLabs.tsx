import { useState } from "react";
import { relu, sigmoid, softmax, tanhVal } from "../../lib/mlMath";
import { Slider } from "./MathLabs";

export function DeepLearningLabs({ activeId }: { activeId: string }) {
  const [x1, setX1] = useState(1.5);
  const [w1, setW1] = useState(0.8);
  const [b1, setB1] = useState(-0.2);

  const [actFn, setActFn] = useState<"sigmoid" | "relu" | "tanh">("sigmoid");
  const [actZ, setActZ] = useState(0.5);

  const [bpWeight, setBpWeight] = useState(2.0);
  const [bpTarget, setBpTarget] = useState(6.0);

  const [h1Size, setH1Size] = useState(16);
  const [h2Size, setH2Size] = useState(8);

  if (activeId === "neuron-activation") {
    const z = w1 * x1 + b1;
    const out = sigmoid(z);
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <Slider label="Input x" value={x1} min={-4} max={4} step={0.2} onChange={setX1} />
          <Slider label="Weight w" value={w1} min={-2} max={2} step={0.1} onChange={setW1} />
          <Slider label="Bias b" value={b1} min={-2} max={2} step={0.1} onChange={setB1} />
        </div>
        <div className="border-l-2 border-[#3F624D] bg-[#FAF7F2] p-4 font-mono text-xs space-y-1.5">
          <div>1. Linear score: z = ({w1.toFixed(1)} × {x1.toFixed(1)}) + ({b1.toFixed(1)}) = {z.toFixed(3)}</div>
          <div className="font-semibold text-[#3F624D]">2. Sigmoid output: σ(z) = {out.toFixed(4)}</div>
        </div>
      </div>
    );
  }

  if (activeId === "forward-prop") {
    const h = relu(x1 * w1 + b1);
    const out = sigmoid(h * 1.2 - 0.5);
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <Slider label="Input x" value={x1} min={-3} max={3} step={0.2} onChange={setX1} />
          <Slider label="Hidden weight" value={w1} min={-2} max={2} step={0.1} onChange={setW1} />
          <Slider label="Hidden bias" value={b1} min={-2} max={2} step={0.1} onChange={setB1} />
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-3">Input x = {x1.toFixed(1)}</div>
          <span>→</span>
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-3 text-[#B85038]">
            Hidden ReLU(wx+b) = {h.toFixed(3)}
          </div>
          <span>→</span>
          <div className="border border-[#3F624D]/40 bg-[#F2EDE4] p-3 font-semibold text-[#3F624D]">
            Output σ(1.2h - 0.5) = {out.toFixed(3)}
          </div>
        </div>
      </div>
    );
  }

  if (activeId === "backprop") {
    const xConst = 2;
    const yHat = bpWeight * xConst;
    const err = yHat - bpTarget;
    const loss = err * err;
    const dLossDy = 2 * err;
    const dLossDw = dLossDy * xConst;
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <Slider label="Weight w" value={bpWeight} min={0} max={5} step={0.2} onChange={setBpWeight} />
          <Slider label="Target y" value={bpTarget} min={2} max={10} step={0.5} onChange={setBpTarget} />
        </div>
        <div className="border-l-2 border-[#B85038] bg-[#FAF7F2] p-4 font-mono text-xs space-y-2">
          <div className="text-[#1C1917]">Forward: x=2 → ŷ = 2×{bpWeight.toFixed(1)} = {yHat.toFixed(2)} → Loss = ({yHat.toFixed(2)} - {bpTarget.toFixed(1)})² = {loss.toFixed(2)}</div>
          <div className="text-[#B85038]">Backward: dLoss/dŷ = 2×({err.toFixed(2)}) = {dLossDy.toFixed(2)}</div>
          <div className="font-semibold text-[#3F624D]">Chain Rule: dLoss/dw = (dLoss/dŷ) × (dŷ/dw = 2) = {dLossDw.toFixed(2)}</div>
        </div>
        <p className="text-xs italic text-[#57534E]">
          If dLoss/dw is negative, gradient descent increases w. If positive, it decreases w.
        </p>
      </div>
    );
  }

  if (activeId === "activation-functions") {
    const val =
      actFn === "sigmoid" ? sigmoid(actZ) : actFn === "relu" ? relu(actZ) : tanhVal(actZ);
    const soft = softmax([actZ, 1, -1]);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(["sigmoid", "relu", "tanh"] as const).map((fn) => (
            <button
              key={fn}
              type="button"
              onClick={() => setActFn(fn)}
              className={`border px-3 py-1.5 text-xs uppercase ${
                actFn === fn
                  ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]"
                  : "border-[#E2DBD0] bg-[#FAF7F2] text-[#57534E]"
              }`}
            >
              {fn}
            </button>
          ))}
        </div>
        <Slider label="Input z" value={actZ} min={-5} max={5} step={0.2} onChange={setActZ} />
        <div className="grid gap-3 sm:grid-cols-2 font-mono text-xs">
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-4 font-semibold text-[#3F624D]">
            {actFn}({actZ.toFixed(1)}) = {val.toFixed(4)}
          </div>
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-4 text-[#B85038]">
            Softmax([{actZ.toFixed(1)}, 1.0, -1.0]) = [{soft.map((s) => s.toFixed(2)).join(", ")}]
          </div>
        </div>
      </div>
    );
  }

  const inputDim = 4;
  const outputDim = 3;
  const params = inputDim * h1Size + h1Size + h1Size * h2Size + h2Size + h2Size * outputDim + outputDim;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Slider label="Hidden Layer 1 width" value={h1Size} min={2} max={64} step={2} onChange={setH1Size} />
        <Slider label="Hidden Layer 2 width" value={h2Size} min={2} max={64} step={2} onChange={setH2Size} />
      </div>
      <div className="border-l-2 border-[#1C1917] bg-[#FAF7F2] p-4 font-mono text-xs space-y-1.5">
        <div>Layer 1 shape: (4 → {h1Size}) · W₁: (4, {h1Size}), b₁: ({h1Size},)</div>
        <div>Layer 2 shape: ({h1Size} → {h2Size}) · W₂: ({h1Size}, {h2Size}), b₂: ({h2Size},)</div>
        <div>Output shape: ({h2Size} → 3) · W₃: ({h2Size}, 3), b₃: (3,)</div>
        <div className="pt-2 font-semibold text-[#3F624D]">Total learnable parameters: {params}</div>
      </div>
    </div>
  );
}
