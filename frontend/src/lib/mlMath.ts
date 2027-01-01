export interface Vec2 {
  x: number;
  y: number;
}

export function addVectors(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function dotProduct2D(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

export function magnitude2D(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

export function cosineSimilarity2D(a: Vec2, b: Vec2): number {
  const magA = magnitude2D(a);
  const magB = magnitude2D(b);
  if (magA === 0 || magB === 0) return 0;
  return dotProduct2D(a, b) / (magA * magB);
}

export function projectVector2D(a: Vec2, b: Vec2): Vec2 {
  const denom = dotProduct2D(b, b);
  if (denom === 0) return { x: 0, y: 0 };
  const scale = dotProduct2D(a, b) / denom;
  return { x: b.x * scale, y: b.y * scale };
}

export function multiplyMatrices2x2(
  a: [[number, number], [number, number]],
  b: [[number, number], [number, number]]
): [[number, number], [number, number]] {
  return [
    [a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]],
    [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]],
  ];
}

export function meanAndVariance(values: number[]): { mean: number; variance: number; std: number } {
  if (values.length === 0) return { mean: 0, variance: 0, std: 0 };
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  const variance =
    values.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / values.length;
  return { mean, variance, std: Math.sqrt(variance) };
}

export function sigmoid(z: number): number {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

export function relu(z: number): number {
  return Math.max(0, z);
}

export function tanhVal(z: number): number {
  return Math.tanh(z);
}

export function softmax(scores: number[]): number[] {
  if (scores.length === 0) return [];
  const maxVal = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - maxVal));
  const sumExp = exps.reduce((acc, v) => acc + v, 0);
  return exps.map((v) => v / sumExp);
}

export function mse(yTrue: number[], yPred: number[]): number {
  if (yTrue.length === 0 || yTrue.length !== yPred.length) return 0;
  const total = yTrue.reduce((acc, yt, idx) => {
    const diff = yt - yPred[idx];
    return acc + diff * diff;
  }, 0);
  return total / yTrue.length;
}

export function mae(yTrue: number[], yPred: number[]): number {
  if (yTrue.length === 0 || yTrue.length !== yPred.length) return 0;
  const total = yTrue.reduce((acc, yt, idx) => acc + Math.abs(yt - yPred[idx]), 0);
  return total / yTrue.length;
}

export function convolve3x3(
  grid: number[][],
  kernel: number[][],
  row: number,
  col: number
): number {
  let sum = 0;
  for (let kr = 0; kr < 3; kr++) {
    for (let kc = 0; kc < 3; kc++) {
      sum += grid[row + kr][col + kc] * kernel[kr][kc];
    }
  }
  return sum;
}
