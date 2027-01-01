import { useState } from "react";
import { mae, mse } from "../../lib/mlMath";
import { Slider } from "./MathLabs";

const DATA_POINTS = [
  { x: 1, y: 3 },
  { x: 2, y: 5 },
  { x: 3, y: 7 },
  { x: 4, y: 9 },
];

export function MlLabs({ activeId }: { activeId: string }) {
  const [slope, setSlope] = useState(1.2);
  const [bias, setBias] = useState(0.5);

  const [gdW, setGdW] = useState(6);
  const [gdLr, setGdLr] = useState(0.2);
  const [gdHistory, setGdHistory] = useState<number[]>([6]);

  const [outlierY, setOutlierY] = useState(8);
  const [boundB, setBoundB] = useState(0);
  const [polyDeg, setPolyDeg] = useState(2);
  const [regLambda, setRegLambda] = useState(0.1);

  if (activeId === "linear-regression") {
    const yTrue = DATA_POINTS.map((p) => p.y);
    const yPred = DATA_POINTS.map((p) => slope * p.x + bias);
    const loss = mse(yTrue, yPred);

    return (
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-4">
            <Slider label="Weight (slope)" value={slope} min={0} max={4} step={0.1} onChange={setSlope} />
            <Slider label="Bias (offset)" value={bias} min={-3} max={5} step={0.2} onChange={setBias} />
          </div>
          <div className="border-l-2 border-[#B85038] bg-[#F2EDE4] p-4 font-mono text-xs space-y-1 text-[#1C1917]">
            <div>Formula: ŷ = {slope.toFixed(1)}x + {bias.toFixed(1)}</div>
            <div className="font-semibold text-[#B85038]">MSE Loss: {loss.toFixed(3)}</div>
          </div>
          <p className="text-xs italic text-[#57534E]">
            Try setting Weight = 2.0 and Bias = 1.0 to bring MSE down to 0.000.
          </p>
        </div>
        <div className="graph-paper border border-[#E2DBD0] p-4 lg:col-span-7">
          <svg viewBox="0 0 320 220" className="h-56 w-full">
            <line x1="30" y1="190" x2="300" y2="190" stroke="#CFC5B6" />
            <line x1="30" y1="20" x2="30" y2="190" stroke="#CFC5B6" />
            <line
              x1={30}
              y1={190 - bias * 14}
              x2={270}
              y2={190 - (slope * 5 + bias) * 14}
              stroke="#1C1917"
              strokeWidth="2.5"
            />
            {DATA_POINTS.map((p) => {
              const px = 30 + p.x * 48;
              const py = 190 - p.y * 14;
              const predY = 190 - (slope * p.x + bias) * 14;
              return (
                <g key={p.x}>
                  <line x1={px} y1={py} x2={px} y2={predY} stroke="#B85038" strokeDasharray="3 2" strokeWidth="1.5" />
                  <circle cx={px} cy={py} r="5" fill="#3F624D" />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  if (activeId === "gradient-descent" || activeId === "learning-rate") {
    const takeStep = () => {
      const grad = 2 * (gdW - 2);
      const next = Number((gdW - gdLr * grad).toFixed(3));
      setGdW(next);
      setGdHistory((prev) => [...prev.slice(-10), next]);
    };
    const lossVal = (gdW - 2) * (gdW - 2);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-64">
            <Slider label="Learning rate" value={gdLr} min={0.05} max={1.1} step={0.05} onChange={setGdLr} />
          </div>
          <button
            type="button"
            onClick={takeStep}
            className="bg-[#B85038] px-4 py-2 text-xs font-medium text-white hover:bg-[#9C3F2A]"
          >
            Take 1 Downhill Step
          </button>
          <button
            type="button"
            onClick={() => {
              setGdW(6);
              setGdHistory([6]);
            }}
            className="border border-[#CFC5B6] bg-[#FAF7F2] px-3 py-2 text-xs text-[#1C1917]"
          >
            Reset w = 6
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 font-mono text-xs">
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-3">Current w: {gdW.toFixed(3)}</div>
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-3 text-[#B85038]">
            Loss (w-2)²: {lossVal.toFixed(3)}
          </div>
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-3 text-[#3F624D]">
            Slope 2(w-2): {(2 * (gdW - 2)).toFixed(3)}
          </div>
        </div>
        <div className="border-l-2 border-[#1C1917] bg-[#F2EDE4] p-3 font-mono text-xs text-[#1C1917]">
          Trajectory: {gdHistory.map((v) => v.toFixed(2)).join(" → ")}
          {gdLr > 1.0 && (
            <p className="mt-2 font-sans text-[#B85038]">
              Warning: Learning rate &gt; 1.0 overshoots the bottom of the valley and diverges.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (activeId === "loss-functions") {
    const yTrue = [2, 3, 4, outlierY];
    const yPred = [2, 3, 4, 4];
    return (
      <div className="space-y-4">
        <Slider label="4th true value (outlier)" value={outlierY} min={4} max={16} onChange={setOutlierY} />
        <div className="grid gap-4 sm:grid-cols-2 font-mono text-xs">
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-4">
            <div className="text-[#57534E]">MSE (punishes big misses heavily)</div>
            <div className="mt-1 text-lg font-semibold text-[#B85038]">{mse(yTrue, yPred).toFixed(2)}</div>
          </div>
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-4">
            <div className="text-[#57534E]">MAE (grows linearly with error)</div>
            <div className="mt-1 text-lg font-semibold text-[#3F624D]">{mae(yTrue, yPred).toFixed(2)}</div>
          </div>
        </div>
      </div>
    );
  }

  if (activeId === "classification-boundaries") {
    const pts = [
      { x: 1, y: 1, label: 0 },
      { x: 2, y: 1, label: 0 },
      { x: 4, y: 4, label: 1 },
      { x: 5, y: 4, label: 1 },
    ];
    const acc =
      pts.filter((p) => (p.x + p.y + boundB >= 5 ? 1 : 0) === p.label).length / pts.length;
    return (
      <div className="space-y-4">
        <Slider label="Boundary shift (bias)" value={boundB} min={-4} max={4} step={0.5} onChange={setBoundB} />
        <div className="border-l-2 border-[#3F624D] bg-[#F2EDE4] p-4 font-mono text-xs text-[#3F624D]">
          Boundary: x + y + ({boundB}) = 5 · Classification accuracy: {(acc * 100).toFixed(0)}%
        </div>
      </div>
    );
  }

  if (activeId === "overfitting-underfitting") {
    const trainErr = Math.max(0.02, Number((1.2 / polyDeg).toFixed(2)));
    const valErr = Number((Math.abs(polyDeg - 3) * 0.35 + 0.25).toFixed(2));
    return (
      <div className="space-y-4">
        <Slider label="Model complexity (degree)" value={polyDeg} min={1} max={7} onChange={setPolyDeg} />
        <div className="grid gap-4 sm:grid-cols-2 font-mono text-xs">
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-4 text-[#1C1917]">Train error: {trainErr}</div>
          <div className="border border-[#E2DBD0] bg-[#FAF7F2] p-4 text-[#B85038]">Validation error: {valErr}</div>
        </div>
        <p className="text-xs italic text-[#57534E]">
          {polyDeg <= 1
            ? "Underfitting: model is too simple, so both train and validation errors remain high."
            : polyDeg >= 5
            ? "Overfitting: train error keeps dropping, but validation error rises because the curve memorizes noise."
            : "Balanced complexity: lowest validation error."}
        </p>
      </div>
    );
  }

  const effectiveWeight = Number((4 / (1 + regLambda * 2)).toFixed(2));
  return (
    <div className="space-y-4">
      <Slider label="L2 Penalty (lambda)" value={regLambda} min={0} max={2} step={0.1} onChange={setRegLambda} />
      <div className="border-l-2 border-[#3F624D] bg-[#F2EDE4] p-4 font-mono text-xs text-[#3F624D]">
        Shrunk Weight Size: {effectiveWeight} (Penalty added to loss: {(regLambda * effectiveWeight * effectiveWeight).toFixed(2)})
      </div>
      <p className="text-xs italic text-[#57534E]">
        Increasing lambda pulls large weights closer to zero so the model stays smooth and generalizes better.
      </p>
    </div>
  );
}
