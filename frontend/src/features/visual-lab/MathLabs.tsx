import { useState } from "react";
import {
  addVectors,
  cosineSimilarity2D,
  dotProduct2D,
  magnitude2D,
  meanAndVariance,
  multiplyMatrices2x2,
  projectVector2D,
} from "../../lib/mlMath";

export function MathLabs({ activeId }: { activeId: string }) {
  const [ax, setAx] = useState(3);
  const [ay, setAy] = useState(2);
  const [bx, setBx] = useState(1);
  const [by, setBy] = useState(4);

  const [matA, setMatA] = useState<[[number, number], [number, number]]>([
    [1, 2],
    [3, 4],
  ]);
  const [matB, setMatB] = useState<[[number, number], [number, number]]>([
    [2, 0],
    [1, 3],
  ]);

  const [spread, setSpread] = useState(2);
  const [distType, setDistType] = useState<"normal" | "uniform" | "binomial">("normal");
  const [distParam, setDistParam] = useState(5);

  if (
    activeId === "vector-addition" ||
    activeId === "dot-product" ||
    activeId === "vector-projection" ||
    activeId === "cosine-similarity"
  ) {
    const a = { x: ax, y: ay };
    const b = { x: bx, y: by };
    const sum = addVectors(a, b);
    const dot = dotProduct2D(a, b);
    const cos = cosineSimilarity2D(a, b);
    const proj = projectVector2D(a, b);

    const toSvg = (x: number, y: number) => ({
      cx: 150 + x * 14,
      cy: 150 - y * 14,
    });
    const pA = toSvg(ax, ay);
    const pB = toSvg(bx, by);
    const pSum = toSvg(sum.x, sum.y);
    const pProj = toSvg(proj.x, proj.y);

    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-lg border border-[#242b36] bg-[#181d25] p-4">
            <p className="text-xs font-semibold text-[#60a5fa]">Vector A = [{ax}, {ay}]</p>
            <Slider label="A.x" value={ax} min={-5} max={5} onChange={setAx} />
            <Slider label="A.y" value={ay} min={-5} max={5} onChange={setAy} />
          </div>
          <div className="rounded-lg border border-[#242b36] bg-[#181d25] p-4">
            <p className="text-xs font-semibold text-[#34d399]">Vector B = [{bx}, {by}]</p>
            <Slider label="B.x" value={bx} min={-5} max={5} onChange={setBx} />
            <Slider label="B.y" value={by} min={-5} max={5} onChange={setBy} />
          </div>

          <div className="rounded-lg border border-[#242b36] bg-[#0b0d10] p-4 font-mono text-xs space-y-1.5">
            <div>||A|| = {magnitude2D(a).toFixed(2)} · ||B|| = {magnitude2D(b).toFixed(2)}</div>
            {activeId === "vector-addition" && (
              <div className="text-[#f59e0b]">
                A + B = [{ax} + {bx}, {ay} + {by}] = [{sum.x}, {sum.y}]
              </div>
            )}
            {activeId === "dot-product" && (
              <div className="text-[#f59e0b]">
                A · B = ({ax}×{bx}) + ({ay}×{by}) = {ax * bx} + {ay * by} = {dot}
              </div>
            )}
            {activeId === "cosine-similarity" && (
              <div className="text-[#f59e0b]">
                cos(A, B) = {dot} / ({magnitude2D(a).toFixed(2)} × {magnitude2D(b).toFixed(2)}) = {cos.toFixed(3)}
              </div>
            )}
            {activeId === "vector-projection" && (
              <div className="text-[#f59e0b]">
                proj_B(A) = [{proj.x.toFixed(2)}, {proj.y.toFixed(2)}]
              </div>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-[#242b36] bg-[#0b0d10] p-4 lg:col-span-7">
          <svg viewBox="0 0 300 300" className="mx-auto h-72 w-72">
            <line x1="15" y1="150" x2="285" y2="150" stroke="#242b36" />
            <line x1="150" y1="15" x2="150" y2="285" stroke="#242b36" />
            <line x1="150" y1="150" x2={pA.cx} y2={pA.cy} stroke="#60a5fa" strokeWidth="3" />
            <line x1="150" y1="150" x2={pB.cx} y2={pB.cy} stroke="#34d399" strokeWidth="3" />
            {activeId === "vector-addition" && (
              <>
                <line x1={pA.cx} y1={pA.cy} x2={pSum.cx} y2={pSum.cy} stroke="#34d399" strokeDasharray="4 3" />
                <line x1="150" y1="150" x2={pSum.cx} y2={pSum.cy} stroke="#f59e0b" strokeWidth="3" />
              </>
            )}
            {activeId === "vector-projection" && (
              <>
                <line x1={pA.cx} y1={pA.cy} x2={pProj.cx} y2={pProj.cy} stroke="#94a3b8" strokeDasharray="4 3" />
                <line x1="150" y1="150" x2={pProj.cx} y2={pProj.cy} stroke="#f59e0b" strokeWidth="4" />
              </>
            )}
            <text x={pA.cx + 4} y={pA.cy - 4} fill="#60a5fa" fontSize="11">A</text>
            <text x={pB.cx + 4} y={pB.cy - 4} fill="#34d399" fontSize="11">B</text>
            {activeId === "vector-addition" && (
              <text x={pSum.cx + 4} y={pSum.cy - 4} fill="#f59e0b" fontSize="11">A+B</text>
            )}
            {activeId === "vector-projection" && (
              <text x={pProj.cx + 4} y={pProj.cy + 12} fill="#f59e0b" fontSize="11">proj</text>
            )}
          </svg>
          <p className="mt-2 text-center text-xs text-[#94a3b8]">
            {activeId === "cosine-similarity"
              ? "Try making B = [2*Ax, 2*Ay]. Length doubles, but cos(A, B) stays 1.000."
              : activeId === "dot-product"
              ? "Point A and B at 90° (like [3, 0] and [0, 4]) to see dot product drop to 0."
              : activeId === "vector-projection"
              ? "The amber segment is the shadow of Vector A cast directly onto Vector B."
              : "Move either slider to watch tip-to-tail addition update live."}
          </p>
        </div>
      </div>
    );
  }

  if (activeId === "matrix-multiplication") {
    const out = multiplyMatrices2x2(matA, matB);
    const updateCell = (
      which: "A" | "B",
      r: 0 | 1,
      c: 0 | 1,
      val: number
    ) => {
      const setter = which === "A" ? setMatA : setMatB;
      setter((prev) => {
        const next: [[number, number], [number, number]] = [
          [...prev[0]] as [number, number],
          [...prev[1]] as [number, number],
        ];
        next[r][c] = val;
        return next;
      });
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-6">
          <MatrixInput title="Matrix A (2×2)" matrix={matA} onChange={(r, c, v) => updateCell("A", r, c, v)} />
          <span className="font-mono text-xl text-[#94a3b8]">×</span>
          <MatrixInput title="Matrix B (2×2)" matrix={matB} onChange={(r, c, v) => updateCell("B", r, c, v)} />
          <span className="font-mono text-xl text-[#94a3b8]">=</span>
          <div className="rounded-lg border border-[#10b981]/40 bg-[#10b981]/10 p-4">
            <p className="mb-2 text-xs font-semibold text-[#10b981]">Output C (2×2)</p>
            <div className="grid grid-cols-2 gap-2 font-mono text-sm">
              {out.flat().map((v, i) => (
                <div key={i} className="flex h-10 w-14 items-center justify-center rounded bg-[#0b0d10]">
                  {v}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-[#242b36] bg-[#0b0d10] p-4 font-mono text-xs text-[#cbd5e1]">
          Top-left cell C[0,0] = Row 0 of A · Col 0 of B = ({matA[0][0]}×{matB[0][0]}) + ({matA[0][1]}×{matB[1][0]}) ={" "}
          <span className="text-[#10b981]">{out[0][0]}</span>
        </div>
      </div>
    );
  }

  if (activeId === "mean-variance") {
    const nums = [10 - 2 * spread, 10 - spread, 10, 10 + spread, 10 + 2 * spread];
    const stats = meanAndVariance(nums);
    return (
      <div className="space-y-4">
        <Slider label="Spread step" value={spread} min={0} max={8} onChange={setSpread} />
        <div className="flex flex-wrap gap-2 font-mono text-xs">
          {nums.map((n, i) => (
            <span key={i} className="rounded border border-[#242b36] bg-[#181d25] px-3 py-2">
              {n}
            </span>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-3 font-mono text-xs">
          <div className="rounded-lg bg-[#0b0d10] p-3">Mean: {stats.mean.toFixed(2)}</div>
          <div className="rounded-lg bg-[#0b0d10] p-3 text-[#f59e0b]">
            Variance: {stats.variance.toFixed(2)}
          </div>
          <div className="rounded-lg bg-[#0b0d10] p-3 text-[#10b981]">
            Std Dev: {stats.std.toFixed(2)}
          </div>
        </div>
        <p className="text-xs text-[#94a3b8]">
          Notice the mean stays at 10 while variance grows quickly as the spread widens because differences are squared.
        </p>
      </div>
    );
  }

  // probability-distributions
  const bins = Array.from({ length: 9 }, (_, i) => {
    const x = i + 1;
    if (distType === "uniform") return 1 / 9;
    if (distType === "normal") {
      const diff = x - distParam;
      return Math.exp(-(diff * diff) / 3.5);
    }
    const diff = Math.abs(x - distParam);
    return Math.max(0.05, 1 - diff * 0.22);
  });
  const sumBins = bins.reduce((a, b) => a + b, 0);
  const probs = bins.map((v) => v / sumBins);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["normal", "uniform", "binomial"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setDistType(t)}
            className={`rounded-md border px-3 py-1.5 text-xs capitalize ${
              distType === t
                ? "border-[#3b82f6] bg-[#3b82f6]/15 text-[#eceff4]"
                : "border-[#242b36] bg-[#181d25] text-[#94a3b8]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {distType !== "uniform" && (
        <Slider label="Center (peak)" value={distParam} min={2} max={8} onChange={setDistParam} />
      )}
      <div className="grid grid-cols-9 items-end gap-2 rounded-lg border border-[#242b36] bg-[#0b0d10] p-4">
        {probs.map((p, idx) => (
          <div key={idx} className="flex flex-col items-center gap-1">
            <span className="font-mono text-[10px] text-[#94a3b8]">{(p * 100).toFixed(0)}%</span>
            <div className="flex h-28 w-full items-end rounded bg-[#181d25] p-1">
              <div
                className="w-full rounded-sm bg-[#3b82f6]"
                style={{ height: `${Math.round(p * 260)}%` }}
              />
            </div>
            <span className="font-mono text-[10px] text-[#64748b]">{idx + 1}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-[#94a3b8]">
        All bar percentages always add up to 100% (probability = 1.0).
      </p>
    </div>
  );
}

function MatrixInput({
  title,
  matrix,
  onChange,
}: {
  title: string;
  matrix: [[number, number], [number, number]];
  onChange: (r: 0 | 1, c: 0 | 1, v: number) => void;
}) {
  return (
    <div className="rounded-lg border border-[#242b36] bg-[#181d25] p-4">
      <p className="mb-2 text-xs font-semibold text-[#eceff4]">{title}</p>
      <div className="grid grid-cols-2 gap-2">
        {([0, 1] as const).map((r) =>
          ([0, 1] as const).map((c) => (
            <input
              key={`${r}-${c}`}
              type="number"
              value={matrix[r][c]}
              onChange={(e) => onChange(r, c, Number(e.target.value) || 0)}
              className="w-14 rounded border border-[#242b36] bg-[#0b0d10] px-2 py-1.5 text-center font-mono text-xs text-[#eceff4]"
            />
          ))
        )}
      </div>
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="mt-2 flex items-center justify-between gap-3 text-xs text-[#cbd5e1]">
      <span className="w-28 shrink-0">
        {label}: <span className="font-mono text-[#eceff4]">{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#3b82f6]"
      />
    </label>
  );
}
