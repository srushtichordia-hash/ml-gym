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
  { id: "vector-addition", category: "math", title: "Vector Addition", goal: "Move sliders to watch tip-to-tail addition." },
  { id: "dot-product", category: "math", title: "Dot Product", goal: "Observe when dot product is positive, zero, or negative." },
  { id: "vector-projection", category: "math", title: "Vector Projection", goal: "See how much of Vector A falls along Vector B." },
  { id: "cosine-similarity", category: "math", title: "Cosine Similarity", goal: "Verify direction matters while vector length cancels out." },
  { id: "matrix-multiplication", category: "math", title: "Matrix Multiplication", goal: "Edit 2×2 cells and watch row-by-column dot products update." },
  { id: "mean-variance", category: "math", title: "Mean & Variance", goal: "Change spread and watch variance grow quadratically." },
  { id: "probability-distributions", category: "math", title: "Probability Distributions", goal: "Compare Normal, Uniform, and Binomial distributions." },
  { id: "linear-regression", category: "ml", title: "Linear Regression Fitting", goal: "Adjust slope and bias to minimize MSE error bars." },
  { id: "gradient-descent", category: "ml", title: "Gradient Descent", goal: "Take downhill steps along the loss curve." },
  { id: "learning-rate", category: "ml", title: "Learning-Rate Changes", goal: "Compare safe steps against overshooting." },
  { id: "loss-functions", category: "ml", title: "Loss-Function Behaviour", goal: "Compare MSE vs MAE when an outlier increases." },
  { id: "classification-boundaries", category: "ml", title: "Classification Boundaries", goal: "Shift the separating line and watch accuracy change." },
  { id: "overfitting-underfitting", category: "ml", title: "Overfitting vs Underfitting", goal: "Move model complexity and watch train vs validation error." },
  { id: "regularization", category: "ml", title: "Regularization", goal: "Increase L2 lambda to shrink oversized weights." },
  { id: "neuron-activation", category: "dl", title: "Neuron Activation", goal: "Adjust input, weight, and bias into Sigmoid." },
  { id: "forward-prop", category: "dl", title: "Forward Propagation", goal: "Follow numbers from input through hidden ReLU to output." },
  { id: "backprop", category: "dl", title: "Backpropagation", goal: "Watch chain-rule error gradients flow backward to weights." },
  { id: "activation-functions", category: "dl", title: "Activation Functions", goal: "Compare Sigmoid, ReLU, Tanh, and Softmax." },
  { id: "nn-layers", category: "dl", title: "Neural Network Layers", goal: "Resize hidden layers and inspect weight shapes." },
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
    <div className="space-y-8">
      {/* Drafting Table Masthead */}
      <header className="border-b border-[#E2DBD0] pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B85038]">
          Digital Mathematical Laboratory
        </p>
        <h1 className="mt-2 font-editorial text-3xl font-semibold text-[#1C1917]">
          Interactive Visual Lab
        </h1>
        <p className="mt-1.5 text-sm text-[#57534E]">
          Adjust sliders and numbers to observe how equations and models behave in real time.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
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
              className={`border px-3.5 py-2 text-xs font-medium transition ${
                category === cat.id
                  ? "border-[#1C1917] bg-[#1C1917] text-[#FAF7F2]"
                  : "border-[#E2DBD0] bg-[#FAF7F2] text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {visibleExperiments.map((exp) => (
            <button
              key={exp.id}
              type="button"
              onClick={() => setActiveId(exp.id)}
              className={`border-b-2 px-2 py-1 text-xs transition ${
                currentExp.id === exp.id
                  ? "border-[#B85038] font-semibold text-[#1C1917]"
                  : "border-transparent text-[#78716C] hover:text-[#1C1917]"
              }`}
            >
              {exp.title}
            </button>
          ))}
        </div>
      </header>

      {/* Active Drafting Sheet */}
      <section className="border border-[#E2DBD0] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="mb-6 border-b border-[#E2DBD0] pb-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#1C1917]">
            {currentExp.title}
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">{currentExp.goal}</p>
        </div>

        {currentExp.category === "math" && <MathLabs activeId={currentExp.id} />}
        {currentExp.category === "ml" && <MlLabs activeId={currentExp.id} />}
        {currentExp.category === "dl" && <DeepLearningLabs activeId={currentExp.id} />}
        {currentExp.category === "advanced" && <AdvancedLabs activeId={currentExp.id} />}
      </section>
    </div>
  );
}
