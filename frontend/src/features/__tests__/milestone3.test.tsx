import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  addVectors,
  convolve3x3,
  cosineSimilarity2D,
  dotProduct2D,
  meanAndVariance,
  mse,
  multiplyMatrices2x2,
  sigmoid,
  softmax,
} from "../../lib/mlMath";
import { VisualLabView } from "../visual-lab/VisualLabView";

describe("ML GYM Milestone 3 Math Helpers & Visual Lab", () => {
  it("computes core ML math helpers accurately", () => {
    expect(addVectors({ x: 2, y: 3 }, { x: 4, y: -1 })).toEqual({ x: 6, y: 2 });
    expect(dotProduct2D({ x: 2, y: 3 }, { x: 4, y: 5 })).toBe(23);
    expect(cosineSimilarity2D({ x: 3, y: 4 }, { x: 6, y: 8 })).toBeCloseTo(1.0, 5);
    expect(cosineSimilarity2D({ x: 0, y: 0 }, { x: 1, y: 2 })).toBe(0);
    expect(
      multiplyMatrices2x2(
        [
          [1, 2],
          [3, 4],
        ],
        [
          [5, 6],
          [7, 8],
        ]
      )
    ).toEqual([
      [19, 22],
      [43, 50],
    ]);
    expect(meanAndVariance([1, 3, 5, 7]).variance).toBe(5);
    expect(sigmoid(0)).toBe(0.5);
    const sm = softmax([1000, 1000]);
    expect(sm[0]).toBeCloseTo(0.5, 5);
    expect(mse([5, 7], [3, 9])).toBe(4);
    expect(
      convolve3x3(
        [
          [0, 0, 10],
          [0, 0, 10],
          [0, 0, 10],
        ],
        [
          [-1, 0, 1],
          [-1, 0, 1],
          [-1, 0, 1],
        ],
        0,
        0
      )
    ).toBe(30);
  });

  it("switches across all 4 Visual Lab categories without errors", () => {
    render(<VisualLabView />);
    expect(screen.getByText("Interactive Visual Lab")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Machine Learning \(7\)/i }));
    expect(screen.getByRole("heading", { name: "Linear Regression Fitting" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Deep Learning \(5\)/i }));
    expect(screen.getByRole("heading", { name: "Neuron Activation" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Advanced Topics \(5\)/i }));
    expect(screen.getByRole("heading", { name: "Convolution Filters" })).toBeInTheDocument();
  });
});
