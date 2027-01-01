import { useState } from "react";
import { AdvancedLabs } from "./AdvancedLabs";
import { DeepLearningLabs } from "./DeepLearningLabs";
import { MathLabs } from "./MathLabs";
import { MlLabs } from "./MlLabs";

type CategoryId = "math" | "ml" | "dl" | "advanced";

interface ExperimentSpec {
  id: string;
  category: CategoryId;
  title: string;
  goal: string;
}

const EXPERIMENTS: ExperimentSpec[] = [
  // Mathematics
  { id: "vector-addition", category: "math", title: "Vector Addition", goal: "Move sliders to watch tip-to-tail addition." },
  { id: "dot-product", category: "math", title: "Dot Product", goal: "Observe when dot product is positive, zero, or negative." },
  { id: "vector-projection", category: "math", title: "Vector Projection", goal: "See how much of Vector A falls along Vector B." },
  { id: "cosine-similarity", category: "math", title: "Cosine Similarity", goal: "Verify direction matters while vector length cancels out." },
  { id: "matrix-multiplication", category: "math", title: "Matrix Multiplication", goal: "Edit 2×2 cells and watch row-by-column dot products update." },
  { id: "mean-variance", category: "math", title: "Mean & Variance", goal: "Change spread and watch variance grow quadratically." },
  { id: "probability-distributions", category: "math", title: "Probability Distributions", goal: "Compare Normal, Uniform, and Binomial distributions." },
  // Machine Learning
  { id: "linear-regression", category: "ml", title: "Linear Regression Fitting", goal: "Adjust slope and bias to minimize MSE error bars." },
  { id: "gradient-descent", category: "ml", title: "Gradient Descent", goal: "Take downhill steps along the loss curve." },
  { id: "learning-rate", category: "ml", title: "Learning-Rate Changes", goal: "Compare safe steps against overshooting." },
  { id: "loss-functions", category: "ml", title: "Loss-Function Behaviour", goal: "Compare MSE vs MAE when an outlier increases." },
  { id: "classification-boundaries", category: "ml", title: "Classification Boundaries", goal: "Shift the separating line and watch accuracy change." },
  { id: "overfitting-underfitting", category: "ml", title: "Overfitting vs Underfitting", goal: "Move model complexity and watch train vs validation error." },
  { id: "regularization", category: "ml", title: "Regularization", goal: "Increase L2 lambda to shrink oversized weights." },
  // Deep Learning
  { id: "neuron-activation", category: "dl", title: "Neuron Activation", goal: "Adjust input, weight, and bias into Sigmoid." },
  { id: "forward-prop", category: "dl", title: "Forward Propagation", goal: "Follow numbers from input through hidden ReLU to output." },
  { id: "backprop", category: "dl", title: "Backpropagation", goal: "Watch chain-rule error gradients flow backward to weights." },
  { id: "activation-functions", category: "dl", title: "Activation Functions", goal: "Compare Sigmoid, ReLU, Tanh, and Softmax." },
  { id: "nn-layers", category: "dl", title: "Neural Network Layers", goal: "Resize hidden layers and inspect weight shapes." },
  // Advanced Topics
  { id: "convolution-filter", category: "advanced", title: "Convolution Filters", goal: "Slide a 3×3 edge filter over a 5×5 pixel grid." },
  { id: "cnn-features", category: "advanced", title: "CNN Feature Extraction", goal: "Trace Conv → ReLU → Max Pooling." },
  { id: "attention-weights", category: "advanced", title: "Attention Weights", goal: "Turn raw similarity scores into Softmax attention weights." },
  { id: "self-attention", category: "advanced", title: "Self-Attention", goal: "Inspect how tokens distribute focus across a sentence." },
  { id: "transformer-arch", category: "advanced", title: "Transformer Architecture", goal: "Step through the 5 stages inside a Transformer block." },
];

export function VisualLabView({ initialExperimentId }: { initialExperimentId?: string }) {
  const initialSpec =
    EXPERIMENTS.find((e) => e.id === initialExperimentId) ?? EXPERIMENTS[0];
  const [category, setCategory] = useState<CategoryId>(initialSpec.category);
  const [activeId, setActiveId] = useState<string>(initialSpec.id);

  const visibleExperiments = EXPERIMENTS.filter((e) => e.category === category);
  const currentExp =
    EXPERIMENTS.find((e) => e.id === activeId) ?? visibleExperiments[0];

  const handleCategoryChange = (cat: CategoryId) => {
    setCategory(cat);
    const first = EXPERIMENTS.find((e) => e.category === cat);
    if (first) setActiveId(first.id);
  };

  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <h1 className="text-xl font-semibold text-[#eceff4]">Interactive Visual Lab</h1>
        <p className="mt-1 text-sm text-[#94a3b8]">
          Change numbers and sliders to observe how mathematical and ML ideas behave in real time.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: "math", label: "Mathematics (7)" },
            { id: "ml", label: "Machine Learning (7)" },
            { id: "dl", label: "Deep Learning (5)" },
            { id: "advanced", label: "Advanced Topics (5)" },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id as CategoryId)}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                category === cat.id
                  ? "border-[#3b82f6] bg-[#3b82f6]/15 text-[#eceff4]"
                  : "border-[#242b36] bg-[#181d25] text-[#94a3b8] hover:text-[#eceff4]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {visibleExperiments.map((exp) => (
            <button
              key={exp.id}
              type="button"
              onClick={() => setActiveId(exp.id)}
              className={`rounded-md border px-2.5 py-1 text-xs ${
                currentExp.id === exp.id
                  ? "border-[#10b981] bg-[#10b981]/15 text-[#10b981]"
                  : "border-[#242b36] bg-[#0b0d10] text-[#94a3b8] hover:text-[#eceff4]"
              }`}
            >
              {exp.title}
            </button>
          ))}
        </div>
      </header>

      <section className="rounded-xl border border-[#242b36] bg-[#12161c] p-6">
        <div className="mb-5 border-b border-[#242b36] pb-4">
          <h2 className="text-lg font-semibold text-[#eceff4]">{currentExp.title}</h2>
          <p className="mt-1 text-xs text-[#94a3b8]">{currentExp.goal}</p>
        </div>

        {currentExp.category === "math" && <MathLabs activeId={currentExp.id} />}
        {currentExp.category === "ml" && <MlLabs activeId={currentExp.id} />}
        {currentExp.category === "dl" && <DeepLearningLabs activeId={currentExp.id} />}
        {currentExp.category === "advanced" && <AdvancedLabs activeId={currentExp.id} />}
      </section>
    </div>
  );
}
