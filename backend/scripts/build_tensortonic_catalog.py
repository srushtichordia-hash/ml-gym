"""Build the structured, stage-and-topic-mapped ML GYM TensorTonic problem library."""

from __future__ import annotations

import json
import sys
from collections import Counter
from pathlib import Path
from typing import Any

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.curriculum_data import STAGE_MAP, TOPIC_MAP, TOPICS  # noqa: E402

DIFFICULTY_RANK = {"Easy": 1, "Medium": 2, "Hard": 3}

# Map TensorTonic base category -> default (stage_id, topic_id)
CATEGORY_DEFAULTS: dict[str, tuple[str, str]] = {
    "Linear Algebra": ("stage-1", "matrix-multiplication"),
    "3D Geometry": ("stage-1", "vector-normalization"),
    "Probability and Statistics": ("stage-1", "probability"),
    "Calculus": ("stage-1", "derivatives"),
    "GPU Programming": ("stage-2", "vectorization"),
    "Feature Engineering": ("stage-3", "feature-scaling"),
    "Data Processing": ("stage-3", "data-cleaning"),
    "Time Series": ("stage-3", "data-distributions"),
    "Sampling": ("stage-3", "sampling"),
    "Regression": ("stage-4", "multiple-linear-regression"),
    "Classification": ("stage-4", "logistic-regression"),
    "Clustering": ("stage-4", "kmeans"),
    "Classic ML": ("stage-4", "pca"),
    "Recommender Systems": ("stage-4", "knn"),
    "Loss Functions": ("stage-4", "mean-squared-error"),
    "Activation Functions": ("stage-5", "activation-functions"),
    "Optimization": ("stage-5", "sgd"),
    "Neural Networks": ("stage-5", "neural-network-architecture"),
    "Training": ("stage-5", "forward-propagation"),
    "Reinforcement Learning": ("stage-5", "sgd"),
    "Computer Vision": ("stage-6", "convolution"),
    "Object Detection": ("stage-6", "cnn-architecture"),
    "Diffusion Models": ("stage-6", "cnn-architecture"),
    "Generative Models": ("stage-6", "cnn-architecture"),
    "NLP": ("stage-7", "tokenization"),
    "Transformers": ("stage-7", "transformer-architecture"),
    "Language Models": ("stage-7", "gpt-architecture"),
    "Attention": ("stage-7", "self-attention"),
    "Embeddings": ("stage-7", "word-embeddings"),
    "Voice AI": ("stage-7", "attention"),
    "Metrics & Evaluation": ("stage-8", "model-evaluation"),
    "MLOps": ("stage-8", "deployment"),
    "Inference": ("stage-8", "model-serving"),
    "Quantization": ("stage-8", "model-serving"),
    "Distributed Computing": ("stage-8", "deployment"),
    "Scaling Laws": ("stage-8", "experiment-tracking"),
}


def map_problem_to_curriculum(
    slug: str, title: str, base_cat: str
) -> tuple[str, str, list[str], str]:
    """Return (stage_id, primary_topic_id, related_topic_ids, confidence)."""
    s = slug.lower()
    t = title.lower()
    related: list[str] = []

    def add_rel(tid: str) -> None:
        if tid in TOPIC_MAP and tid not in related:
            related.append(tid)

    is_gpu = (
        base_cat == "GPU Programming"
        or s.startswith(("triton-", "cuda-"))
        or "cuda kernel" in t
        or "in triton" in t
        or "warpgroup" in s
        or "tensor-core" in s
        or "tma-" in s
    )

    # Attention before dot-product so scaled-dot-product-attention maps to Transformers/NLP
    if "multi-head" in s or "grouped-query" in s or "gqa" in s or "multi-query" in s or "mqa" in s or "mla" in s:
        if is_gpu:
            add_rel("multi-head-attention")
            return "stage-2", "vectorization", related, "high"
        return "stage-7", "multi-head-attention", ["self-attention"], "high"
    if "attention" in s or "flash-attention" in s or "causal-masking" in s:
        if is_gpu:
            add_rel("self-attention")
            add_rel("dot-product")
            return "stage-2", "vectorization", related, "high"
        return "stage-7", "self-attention", ["attention", "dot-product"], "high"

    # Specific high-precision rules
    if "sigmoid" in s and "focal" not in s and "squeeze" not in s:
        if is_gpu:
            add_rel("sigmoid")
            return "stage-2", "vectorization", related, "high"
        return "stage-4", "sigmoid", related, "high"
    if "softmax" in s and "regression" not in s and "ce-gradient" not in s and "exploration" not in s:
        if is_gpu:
            add_rel("softmax")
            return "stage-2", "numerical-stability", related, "high"
        return "stage-4", "softmax", related, "high"
    if "cosine-similarity" in s or "cosine-retrieval" in s:
        if is_gpu:
            add_rel("cosine-similarity")
            return "stage-2", "vectorization", related, "high"
        return "stage-1", "cosine-similarity", ["embeddings"], "high"
    if "dot-product" in s or "inner-product" in s:
        if is_gpu:
            add_rel("dot-product")
            return "stage-2", "vectorization", related, "high"
        return "stage-1", "dot-product", related, "high"
    if "transpose" in s:
        if is_gpu:
            add_rel("matrix-transpose")
            return "stage-2", "numpy-matrix-ops", related, "high"
        return "stage-1", "matrix-transpose", related, "high"
    if "matrix-multiply" in s or "matrix-multiplication" in s or "matmul" in s or "gemv" in s or "matrix-vector" in s:
        if is_gpu:
            add_rel("matrix-multiplication")
            return "stage-2", "numpy-matrix-ops", related, "high"
        return "stage-1", "matrix-multiplication", related, "high"
    if "euclidean-distance" in s or "manhattan-distance" in s or "distance-metrics" in s or "mahalanobis" in s:
        return "stage-1", "euclidean-distance", ["vector-magnitude"], "high"
    if "vector-norm" in s or "l2-norm" in s or "l1-norm" in s or "l1-normalize" in s:
        if is_gpu:
            add_rel("vector-magnitude")
            return "stage-2", "vectorization", related, "high"
        return "stage-1", "vector-magnitude", ["vector-normalization"], "high"
    if "normalize-3d" in s or "norm-diff" in s:
        return "stage-1", "vector-normalization", related, "high"
    if "vector-addition" in s or "vector-subtract" in s or "linear-combination" in s or "hadamard" in s or "sum-of-array" in s:
        if is_gpu:
            add_rel("vector-addition")
            return "stage-2", "vectorization", related, "high"
        return "stage-1", "vector-addition", ["vectorization"], "high"
    if "scalar" in s and ("matrix" in s or "vector" in s) or "matrix-trace" in s or s in ("la-trace", "la-diagonal", "la-identity-matrix"):
        return "stage-1", "scalars-vectors-matrices", related, "high"
    if "vector-projection" in s or "orthogonal-projection" in s or "gram-schmidt" in s:
        return "stage-1", "dot-product", ["vector-magnitude"], "high"
    if "mean-squared-error" in s or "squared-error" in s:
        if is_gpu:
            add_rel("mean-squared-error")
            return "stage-2", "vectorization", related, "high"
        return "stage-4", "mean-squared-error", related, "high"
    if "huber-loss" in s:
        return "stage-4", "mean-absolute-error", ["mean-squared-error"], "high"
    if "linear-regression" in s or "least-squares" in s:
        return "stage-4", "linear-regression-prediction", ["multiple-linear-regression"], "high"
    if "ridge-regression" in s or "lasso" in s or "lagrange-regularization" in s:
        return "stage-4", "regularization", ["multiple-linear-regression"], "high"
    if "logistic-regression" in s or "softmax-regression" in s:
        return "stage-4", "logistic-regression", ["sigmoid", "cross-entropy"], "high"
    if "zscore" in s or "z-score" in t or "whitening" in s:
        return "stage-3", "standardization", ["mean-and-variance"], "high"
    if "minmax" in s or "min-max" in s:
        return "stage-3", "min-max-normalization", related, "high"
    if "feature-scaling" in s or "robust-scaling" in s or "matrix-normalization" in s or "normalize-columns" in s or "col-scaling" in s or "row-scaling" in s:
        return "stage-3", "feature-scaling", ["standardization"], "high"
    if "winsoriz" in s or "isolation-forest" in s:
        return "stage-3", "outliers", related, "high"
    if "imput" in s or "missing" in s or "null-handling" in s:
        return "stage-3", "missing-values", ["data-cleaning"], "high"
    if "one-hot" in s or "ordinal" in s or "categorical-encoding" in s or "frequency-encoding" in s or "target-encoding" in s or "cyclic-encoding" in s:
        return "stage-3", "encoding", related, "high"
    if "stratified-split" in s or "time-based-split" in s:
        return "stage-3", "train-test-split", ["sampling"], "high"
    if "pearson" in s or "correlation" in s:
        return "stage-1", "correlation", ["covariance", "correlation-analysis"], "high"
    if "covariance" in s:
        return "stage-1", "covariance", ["mean-and-variance"], "high"
    if "mean-median-mode" in s:
        return "stage-1", "median", ["mean-and-variance"], "high"
    if "sample-var-std" in s or "mean-variance" in s or "standard-errors" in s:
        return "stage-1", "standard-deviation", ["mean-and-variance"], "high"
    if "bayes" in s and "naive" not in s:
        return "stage-1", "probability", related, "high"
    if "naive-bayes" in s:
        return "stage-4", "naive-bayes", ["probability"], "high"
    if "knn" in s:
        return "stage-4", "knn", ["euclidean-distance"], "high"
    if "decision-tree" in s or "cart" in s or "gini" in s or "information-gain" in s or "entropy-node" in s or "random-forest" in s or "adaboost" in s or "bagging" in s or "gbr" in s:
        return "stage-4", "decision-trees", ["cross-entropy"], "high"
    if "svm" in s or "hinge-loss" in s:
        return "stage-4", "svm", ["dot-product"], "high"
    if "k-means" in s or "kmeans" in s or "e-means" in s or "dbscan" in s or "agglomerative" in s or "gmm" in s or "silhouette" in s:
        return "stage-4", "kmeans", ["euclidean-distance"], "high"
    if "pca" in s or "svd" in s or "eigen" in s or "low-rank" in s:
        return "stage-4", "pca", ["matrix-multiplication"], "high"
    if "cross-entropy" in s or "log-loss" in s or "kl-divergence" in s:
        return "stage-4", "cross-entropy", ["softmax"], "high"
    if "gradient-descent" in s or "vanilla-gd" in s or "batch-vs-sgd" in s:
        return "stage-4", "gradient-descent", ["learning-rate"], "high"
    if "lr-" in s or "learning-rate" in s or "warmup" in s or "cosine-annealing" in s or "onecycle" in s or "wsd-learning-rate" in s:
        return "stage-5", "lr-scheduling", ["learning-rate"], "high"
    if "adam" in s or "nadam" in s or "muon" in s:
        return "stage-5", "adam", ["momentum"], "high"
    if "momentum" in s or "nesterov" in s or "rmsprop" in s or "adagrad" in s or "adadelta" in s:
        return "stage-5", "momentum", ["sgd"], "high"
    if "sgd" in s or "custom-optimizer" in s or "optimizer-scheduler" in s or "optim-" in s:
        return "stage-5", "sgd", ["gradient-descent"], "high"
    if "perceptron" in s or "scalar-neuron" in s or "neuron-forward" in s:
        return "stage-5", "perceptrons", related, "high"
    if "backprop" in s or "autodiff" in s or "vjp" in s or "jvp" in s or "neuron-backward" in s or "gradient-check" in s or "chain-rule" in s or "value-and-grad" in s or "shared-path-gradient" in s or "exp-power-backward" in s:
        return "stage-5", "backpropagation", ["chain-rule-in-nn", "computational-graphs"], "high"
    if "autograd" in s or "expression-graph" in s or "value-addition" in s or "value-multiplication" in s or "topological-sort" in s:
        return "stage-5", "computational-graphs", ["backpropagation"], "high"
    if "batch-norm" in s or "layer-norm" in s or "layernorm" in s or "rmsnorm" in s or "rms-norm" in s:
        if is_gpu:
            add_rel("batch-normalization")
            return "stage-2", "numerical-stability", related, "high"
        return "stage-5", "batch-normalization", ["standardization"], "high"
    if "dropout" in s:
        if is_gpu:
            add_rel("dropout")
            return "stage-2", "vectorization", related, "high"
        return "stage-5", "dropout", ["regularization"], "high"
    if "weight-initialization" in s or "xavier" in s or "he-initialization" in s:
        return "stage-5", "weight-initialization", ["forward-propagation"], "high"
    if "relu" in s or "gelu" in s or "tanh" in s or "swish" in s or "silu" in s or "elu" in s or "selu" in s or "activation" in s:
        if is_gpu:
            add_rel("activation-functions")
            return "stage-2", "vectorization", related, "high"
        return "stage-5", "activation-functions", ["sigmoid"], "high"
    if "forward-pass" in s or "linear-layer" in s or "dense-layer" in s or "mlp-forward" in s or "mini-training" in s or "mini-batch" in s or "simple-nn" in s or "custom-linear-layer" in s:
        return "stage-5", "forward-propagation", ["neural-network-architecture"], "high"
    if "positional-encod" in s or "rope" in s or "rotary" in s or "pos-embed" in s:
        return "stage-7", "positional-encoding", ["word-embeddings"], "high"
    if "bpe" in s or "tokeniz" in s or "subword" in s:
        return "stage-7", "tokenization", ["vocabulary"], "high"
    if "vocabulary" in s or "pad" in s or "padding-truncation" in s or "stopwords" in s or "regex" in s or "text-normalization" in s or "segmentation" in s or "stemming" in s:
        return "stage-7", "text-preprocessing", ["tokenization"], "high"
    if "word2vec" in s or "glove" in s or "fasttext" in s or "embedding" in s:
        return "stage-7", "word-embeddings", ["word2vec"], "high"
    if "encoder-block" in s or "masked-language" in s or "next-sentence" in s:
        return "stage-7", "bert", ["transformer-architecture"], "high"
    if "decoder-block" in s or "language-modeling" in s or "ngram" in s or "bigram" in s:
        return "stage-7", "gpt-architecture", ["transformer-architecture"], "high"
    if "bm25" in s or "tfidf" in s or "tf-idf" in s or "text-chunking" in s or "document-ranking" in s or "clip-cosine" in s:
        return "stage-8", "rag", ["embeddings", "vector-databases"], "high"
    if "kv-cache" in s or "prefill" in s or "batching" in s or "speculative" in s or "beam-search" in s or "token-sampling" in s or "top-k-top-p" in s or "quantization" in s or "int4" in s or "int8" in s or "fp8" in s:
        return "stage-8", "model-serving", ["deployment"], "high"
    if "kfold" in s or "k-fold" in s:
        return "stage-8", "cross-validation", ["model-evaluation"], "high"
    if "auc" in s or "roc" in s or "precision" in s or "recall" in s or "f1" in s or "r2-score" in s or "confusion" in s or "ndcg" in s or "hit-rate" in s or "calibration" in s or "cohens" in s or "regression-metrics" in s or "classification-metrics" in s or "perplexity" in s or "bleu" in s or "rouge" in s or "judge" in s:
        return "stage-8", "model-evaluation", ["llm-evaluation"], "high"
    if "numpy-" in s or "pytorch-tensor" in s or "jax-l01" in s:
        if "reshape" in s or "tile" in s:
            return "stage-2", "reshaping", ["array-shapes"], "high"
        if "indexing" in s or "boolean" in s or "filter" in s:
            return "stage-2", "indexing-and-slicing", ["numpy-arrays"], "high"
        if "outer-sum" in s or "pairwise" in s or "aggregation" in s or "extremes" in s:
            return "stage-2", "working-with-dimensions", ["vectorization"], "high"
        return "stage-2", "numpy-arrays", ["array-shapes"], "high"
    if "pandas-" in s or "sql-" in s:
        if "missing" in s or "null" in s:
            return "stage-3", "missing-values", ["data-cleaning"], "high"
        return "stage-3", "data-cleaning", related, "high"
    if "conv" in s and "vision" in base_cat.lower() or "conv2d" in s or "conv-1d" in s or "conv-2d" in s or "conv-3d" in s:
        return "stage-6", "convolution", ["filters-and-kernels"], "high"
    if "sobel" in s or "gaussian-blur" in s or "morphological" in s:
        return "stage-6", "filters-and-kernels", ["convolution"], "high"
    if "pool" in s:
        return "stage-6", "pooling", ["cnn-architecture"], "high"
    if "resnet" in s or "residual-block" in s:
        return "stage-6", "resnet", ["cnn-architecture"], "high"
    if "vit" in s or "vision-transformer" in s or "patchify" in s:
        return "stage-6", "vision-transformers", ["cnn-architecture"], "high"
    if "rgb" in s or "grayscale" in s or "histogram" in s or "resize" in s or "rotation" in s or "pad-and-center-crop" in s or "channel" in s or "image-normalize" in s or "cutmix" in s or "mixup" in s:
        return "stage-6", "image-preprocessing", ["image-representation"], "high"

    if is_gpu:
        return "stage-2", "vectorization", related, "high"

    # Category fallback
    if base_cat in CATEGORY_DEFAULTS:
        st, tp = CATEGORY_DEFAULTS[base_cat]
        return st, tp, related, "high" if base_cat != "Voice AI" else "medium"

    return "stage-8", "model-evaluation", related, "low"


def build_prep_blueprint(
    title: str,
    base_cat: str,
    stage_id: str,
    topic_id: str,
    difficulty: str,
) -> dict[str, Any]:
    """Generate problem-specific preparation prompts, hints, and decomposition outline."""
    topic = TOPIC_MAP[topic_id]
    stage = STAGE_MAP[stage_id]
    prereq_names = [TOPIC_MAP[p].title for p in topic.prerequisites if p in TOPIC_MAP]
    prereq_str = ", ".join(prereq_names) if prereq_names else "Basic arithmetic & Python lists"

    short_desc = (
        f"Practice {topic.title.lower()} by implementing '{title}' ({base_cat}, {difficulty}) "
        f"on TensorTonic to reinforce Stage {stage.number}: {stage.title}."
    )

    # Customise math & tiny example prompts by topic/stage
    if topic_id in ("dot-product", "cosine-similarity", "vector-magnitude", "vector-addition", "euclidean-distance"):
        tiny = "Use 2-element vectors like a = [3, 4] and b = [1, 2] on paper first."
        edge = ["Different vector lengths", "Empty vectors []", "Zero-norm vector division by zero"]
        io_hint = "Inputs: 1D/2D numeric arrays or lists -> Output: scalar float or vector of matching length."
    elif topic_id in ("matrix-transpose", "matrix-multiplication", "pca"):
        tiny = "Trace a 2×2 or 2×3 matrix like [[1, 2, 3], [4, 5, 6]] row by row."
        edge = ["Empty matrix", "1×1 or single-row matrix", "Non-matching inner dimensions (cols(A) != rows(B))"]
        io_hint = "Inputs: 2D array(s) of shape (m, k) -> Output: transformed 2D array with exact target shape."
    elif topic_id in ("sigmoid", "softmax", "activation-functions"):
        tiny = "Test z = 0 (and z = [1, 2] for multi-class) plus a huge value like -1000 or 1000."
        edge = ["Overflow in exp(x) for large inputs", "Underflow / NaN", "Both scalar/1D and 2D batch inputs (axis=-1)"]
        io_hint = "Input: raw score(s) z -> Output: activated values in (0, 1) or probabilities summing to 1.0."
    elif stage_id in ("stage-2", "stage-3"):
        tiny = "Start with a 3-row × 2-column table or 4-element array and compute column stats by hand."
        edge = ["Missing / NaN entries", "Constant column where std or (max - min) == 0", "Empty slice or mask"]
        io_hint = "Inputs: tabular/array data + optional parameters -> Output: cleaned/scaled array or statistic."
    elif stage_id == "stage-6":
        tiny = "Use a tiny 4×4 single-channel grid and a 2×2 or 3×3 filter with stride=1, padding=0."
        edge = ["Channel layout (CHW vs HWC)", "Output spatial dimension formula floor((H + 2P - K)/S) + 1", "Border padding zeros"]
        io_hint = "Inputs: image tensor(s) and kernel/box specs -> Output: filtered feature map, pooled grid, or IoU score."
    elif stage_id == "stage-7":
        tiny = "Trace a 2-token sequence (seq_len=2, d_model=2) with small integer embeddings."
        edge = ["Sequence length 0 or 1", "Padding/causal mask positions (-inf before softmax)", "Scaling by sqrt(d_k)"]
        io_hint = "Inputs: token sequences, Q/K/V tensors, or text corpus -> Output: tokens, attention weights, or logits."
    elif stage_id == "stage-8":
        tiny = "Walk through 3–4 sample predictions or requests with known ground truth or latency numbers."
        edge = ["Zero division in precision/recall when denominator is 0", "Empty batch or zero-token sequences", "Tie-breaking or threshold boundaries"]
        io_hint = "Inputs: predictions/ground truth or serving parameters -> Output: evaluation metric, schedule, or routing result."
    else:
        tiny = "Pick 2–3 tiny sample points (e.g. x = [1, 2], y = [3, 5]) and trace one step manually."
        edge = ["Shape mismatch between inputs", "Single sample vs batch input", "Numerical stability (log(0) or zero division)"]
        io_hint = "Inputs: features/targets/weights -> Output: predictions, loss scalar, or updated parameters."

    questions = [
        {"id": "q1", "label": f"1. In simple words, what is '{title}' asking you to build?"},
        {"id": "q2", "label": f"2. What are the exact inputs and shapes? ({io_hint})"},
        {"id": "q3", "label": "3. What output type, shape, or numerical range must your function return?"},
        {"id": "q4", "label": f"4. How does '{topic.title}' (and {prereq_str}) apply here?"},
        {"id": "q5", "label": f"5. Trace a tiny example by hand: {tiny}"},
        {"id": "q6", "label": "6. Which elementary math or array operations are needed at each step?"},
        {"id": "q7", "label": "7. Split the algorithm into 3–5 clear sub-steps in order."},
        {"id": "q8", "label": "8. What subtle bug could silently produce wrong numbers or shapes?"},
        {"id": "q9", "label": f"9. Which edge cases must you guard? (Check: {'; '.join(edge)})"},
        {"id": "q10", "label": f"10. Write plain-English pseudocode for '{title}' before opening TensorTonic."},
    ]

    return {
        "short_description": short_desc,
        "tiny_example_hint": tiny,
        "edge_cases_hint": edge,
        "io_hint": io_hint,
        "math_focus": f"{topic.title} — {topic.short_goal}",
        "pseudocode_outline": [
            "1. Validate input lengths, shapes, or empty edge cases.",
            f"2. Apply the core '{topic.title}' calculation step by step.",
            "3. Guard numerical corner cases (zero denominator, overflow, or invalid index).",
            "4. Return the result in the exact expected shape and type.",
        ],
        "questions": questions,
    }


def main() -> None:
    p1 = json.loads((BACKEND_DIR / "data" / "raw_part1.json").read_text(encoding="utf-8"))
    p2 = json.loads((BACKEND_DIR / "data" / "raw_part2.json").read_text(encoding="utf-8"))
    raw_rows = p1 + p2

    topic_order_map = {t.id: t.order for t in TOPICS}
    stage_num_map = {s.id: s.number for s in STAGE_MAP.values()}
    verified_path = BACKEND_DIR / "data" / "verified_links.json"
    verified_map: dict[str, int] = (
        json.loads(verified_path.read_text(encoding="utf-8")) if verified_path.exists() else {}
    )

    catalog: list[dict[str, Any]] = []
    seen_slugs: set[str] = set()
    low_conf: list[str] = []

    for row in raw_rows:
        num, slug, title, raw_cat, difficulty, locked = row
        if slug in seen_slugs:
            raise ValueError(f"Duplicate slug detected: {slug}")
        seen_slugs.add(slug)

        base_cat = raw_cat.split("+")[0].strip()
        stage_id, topic_id, related_topics, confidence = map_problem_to_curriculum(
            slug, title, base_cat
        )
        if confidence == "low":
            low_conf.append(f"{num}. {title} ({slug})")

        topic = TOPIC_MAP[topic_id]
        prereqs = [TOPIC_MAP[p].title for p in topic.prerequisites if p in TOPIC_MAP]
        blueprint = build_prep_blueprint(title, base_cat, stage_id, topic_id, difficulty)

        sort_key = (
            stage_num_map[stage_id],
            topic_order_map[topic_id],
            DIFFICULTY_RANK.get(difficulty, 2),
            int(locked),
            int(num),
        )

        catalog.append(
            {
                "tensortonic_number": int(num),
                "slug": slug,
                "title": title,
                "url": f"https://www.tensortonic.com/problems/{slug}",
                "difficulty": difficulty,
                "difficulty_rating": DIFFICULTY_RANK.get(difficulty, 2),
                "category": raw_cat,
                "base_category": base_cat,
                "is_premium": bool(locked),
                "availability": "premium_locked" if locked else "public",
                "stage_id": stage_id,
                "stage_number": stage_num_map[stage_id],
                "stage_title": STAGE_MAP[stage_id].title,
                "topic_id": topic_id,
                "topic_title": topic.title,
                "related_topic_ids": related_topics,
                "prerequisites": prereqs,
                "short_description": blueprint["short_description"],
                "mapping_confidence": confidence,
                "link_verified": slug in verified_map and verified_map[slug] == 200,
                "http_status": verified_map.get(slug),
                "prep_blueprint": blueprint,
                "_sort_key": sort_key,
            }
        )

    catalog.sort(key=lambda item: item["_sort_key"])
    for idx, item in enumerate(catalog, start=1):
        item["learning_order"] = idx
        del item["_sort_key"]

    out_path = BACKEND_DIR / "data" / "tensortonic_library.json"
    out_path.write_text(json.dumps(catalog, indent=2, ensure_ascii=False), encoding="utf-8")

    stage_dist = Counter(item["stage_id"] for item in catalog)
    med_conf = [f"{item['tensortonic_number']}. {item['title']} ({item['base_category']} -> {item['stage_id']}/{item['topic_id']})" for item in catalog if item["mapping_confidence"] == "medium"]
    verified_cnt = sum(1 for item in catalog if item["link_verified"])
    print(f"Built {len(catalog)} unique problems -> {out_path}")
    print("Stage distribution:", dict(sorted(stage_dist.items())))
    print(f"Verified HTTP 200 links: {verified_cnt}/{len(catalog)}")
    print("Medium confidence mappings:", len(med_conf))
    print("Low confidence mappings:", len(low_conf), low_conf)


if __name__ == "__main__":
    main()
