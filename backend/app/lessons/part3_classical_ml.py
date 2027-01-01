"""Detailed Intuition Engine lessons 12-15 (Sigmoid, Softmax, MSE, Linear Regression)."""

from __future__ import annotations

from typing import Any


LESSONS_PART_3: dict[str, dict[str, Any]] = {
    "sigmoid": {
        "topic_id": "sigmoid",
        "title": "Sigmoid",
        "simple_summary": "Sigmoid squashes any number — from minus infinity to plus infinity — into a smooth probability between 0 and 1.",
        "steps": [
            {"step_number": 1, "label": "WHAT", "title": "What is Sigmoid?", "body": "Sigmoid is an S-shaped math function.\n\nYou feed it any raw score z (like -10, 0, or +10), and it outputs a number strictly between 0 and 1."},
            {"step_number": 2, "label": "WHY", "title": "Why do we need Sigmoid?", "body": "A linear score like `w · x + b` can output -50 or +200.\n\nIf you want to predict a yes/no probability (like 'Is this email spam?'), -50 and +200 are not valid probabilities. Sigmoid maps them cleanly into (0, 1)."},
            {"step_number": 3, "label": "ANALOGY", "title": "Everyday example: A smooth dimmer switch", "body": "A regular switch snaps straight from OFF (0) to ON (1). A sigmoid dimmer glides smoothly: very negative scores stay near 0, score 0 sits right in the middle at 0.5, and very positive scores rise smoothly toward 1."},
            {"step_number": 4, "label": "VISUAL", "title": "S-curve anchors", "body": "z = -5 -> 0.007 (almost 0)\nz =  0 -> 0.500 (exact 50/50)\nz = +5 -> 0.993 (almost 1)"},
            {"step_number": 5, "label": "NUMBERS", "title": "Small numerical example", "body": "Test z = 0:\ne^(-0) = e^0 = 1.\n1 / (1 + 1) = 1 / 2 = 0.5.\n\nTest z = 2 (using e ≈ 2.718):\ne^(-2) ≈ 0.135.\n1 / (1 + 0.135) = 1 / 1.135 ≈ 0.881."},
            {"step_number": 6, "label": "MATHEMATICS", "title": "Mathematical formula", "body": "σ(z) = 1 / (1 + e^(-z))"},
            {"step_number": 7, "label": "BREAKDOWN", "title": "Every symbol explained simply", "body": "• z is your raw input score.\n• e is Euler's number (about 2.718).\n• e^(-z) is positive for every z: huge when z is very negative, tiny when z is very positive."},
            {"step_number": 8, "label": "DRY RUN", "title": "Step-by-step dry run", "body": "Compute σ(0) and σ(-2):\n\nFor z = 0: -z = 0 -> e^0 = 1 -> 1 + 1 = 2 -> 1 / 2 = 0.5.\nFor z = -2: -z = +2 -> e^2 ≈ 7.389 -> 1 + 7.389 = 8.389 -> 1 / 8.389 ≈ 0.119.\nNotice σ(-2) + σ(+2) = 0.119 + 0.881 = 1.000!"},
            {"step_number": 9, "label": "ML CONNECTION", "title": "Where ML uses Sigmoid", "body": "Logistic Regression uses Sigmoid to turn raw scores into binary probabilities. Neural network gates (like LSTM gates) also use Sigmoid to decide how much information to keep (0 to 1)."},
            {"step_number": 10, "label": "IMPLEMENTATION THINKING", "title": "Logical steps to implement", "body": "1. Notice: when z is very negative (e.g. -1000), `exp(-z) = exp(1000)` overflows!\n2. Stability trick: for `z >= 0`, compute `1 / (1 + exp(-z))`. For `z < 0`, compute `exp(z) / (1 + exp(z))` so the exponent is never huge and positive.\n3. Both formulas are mathematically identical, and neither overflows!"},
        ],
        "common_mistakes": [
            {"mistake": "Overflow in exp(-z) when z is large and negative", "why_it_happens": "For z = -1000, exp(1000) overflows floating-point numbers to Inf.", "fix": "Split positive and negative cases or clip z safely."},
        ],
        "numerical_exercises": [
            {"id": "sig-ex-1", "prompt": "What is sigmoid(0)?", "hint": "1 / (1 + e^0) where e^0 = 1.", "expected": 0.5, "tolerance": 0.01, "explanation": "1 / (1 + 1) = 0.5."},
        ],
        "intuition_questions": [
            {"id": "sig-iq-1", "question": "If a logistic regression model gets raw score z = 0, what probability does Sigmoid output?", "options": ["0.0", "0.5", "1.0"], "correct_index": 1, "explanation": "At z = 0, the model is completely undecided between class 0 and class 1, giving 0.5 (50%)."},
        ],
        "prep_guidance": {
            "problem_name": "Implement Sigmoid in NumPy",
            "tiny_example": "z = 0.0 -> 0.5, z = 2.0 -> ~0.8808",
            "edge_cases": ["Very negative z like -1000 must not produce NaN or overflow.", "Works for both scalar and array inputs."],
        },
        "revision_seeds": [
            {"id": "rev-sig-recall", "card_type": "recall", "prompt": "How do you prevent overflow in Sigmoid when z is a large negative number like -1000?", "guidance": "Use exp(z) / (1 + exp(z)) when z < 0, and 1 / (1 + exp(-z)) when z >= 0."},
        ],
    },
    "softmax": {
        "topic_id": "softmax",
        "title": "Softmax",
        "simple_summary": "Softmax turns a list of class scores into positive probabilities that add up to 1.",
        "steps": [
            {"step_number": 1, "label": "WHAT", "title": "What is Softmax?", "body": "Softmax takes a vector of raw scores (logits) for multiple classes and turns them into a probability distribution.\n\nEvery output is between 0 and 1, and all outputs add up to 1.0."},
            {"step_number": 2, "label": "WHY", "title": "Why not just divide each score by the sum?", "body": "Raw scores can be negative (like [-2, 1, 3]). Dividing by a sum when negative numbers exist breaks probabilities!\n\nExponentiating (`e^x`) makes every score strictly positive first, and boosts the largest score clearly."},
            {"step_number": 3, "label": "ANALOGY", "title": "Everyday example: Splitting 100% prize money by strength", "body": "Three runners finish with scores [1, 2, 3]. Softmax turns scores into share of 100% confidence: the highest scorer gets the biggest slice, and all slices sum to 100%."},
            {"step_number": 4, "label": "VISUAL", "title": "Scores -> Exponentials -> Probabilities", "body": "[1, 2, 3] -> [2.72, 7.39, 20.09] (sum=30.20) -> [0.09, 0.24, 0.67]"},
            {"step_number": 5, "label": "NUMBERS", "title": "Small numerical example", "body": "Scores z = [0, 0].\ne^0 = 1, e^0 = 1.\nSum = 1 + 1 = 2.\nProbabilities = [1/2, 1/2] = [0.5, 0.5].\n\nFor z = [1, 3]:\nSubtract max (3) first for stability -> [1-3, 3-3] = [-2, 0].\ne^(-2) ≈ 0.135, e^0 = 1.0.\nSum = 1.135.\nProbabilities = [0.135 / 1.135, 1.0 / 1.135] ≈ [0.119, 0.881]."},
            {"step_number": 6, "label": "MATHEMATICS", "title": "Mathematical formula", "body": "softmax(z)ᵢ = e^(zᵢ - max(z)) / Σ e^(zⱼ - max(z))"},
            {"step_number": 7, "label": "BREAKDOWN", "title": "Every symbol explained simply", "body": "• z is the vector of raw scores.\n• max(z) is the largest score in z.\n• Subtracting max(z) ensures the biggest exponent is 0 (e^0 = 1), preventing overflow!\n• Σ adds all exponentiated values so the final outputs sum to 1."},
            {"step_number": 8, "label": "DRY RUN", "title": "Step-by-step dry run", "body": "Input z = [2, 2, 2].\n1. max(z) = 2.\n2. Shift: [2-2, 2-2, 2-2] = [0, 0, 0].\n3. Exp: [1, 1, 1].\n4. Sum = 3.\n5. Divide: [1/3, 1/3, 1/3] ≈ [0.333, 0.333, 0.333]."},
            {"step_number": 9, "label": "ML CONNECTION", "title": "Where ML uses Softmax", "body": "Multi-class image classifiers, language models choosing the next word token, and Attention weights inside every Transformer!"},
            {"step_number": 10, "label": "IMPLEMENTATION THINKING", "title": "Logical steps to implement", "body": "1. Find m = max(z) (along the class axis for 2D batches).\n2. Subtract m from every entry: shifted = z - m.\n3. Compute exps = exp(shifted).\n4. Return exps / sum(exps)."},
        ],
        "common_mistakes": [
            {"mistake": "Forgetting to subtract max(z) before exp(z)", "why_it_happens": "For z = [1000, 1001], exp(1000) becomes Inf, and Inf / Inf produces NaN!", "fix": "Always subtract max(z) first. It never changes the true Softmax answer."},
        ],
        "numerical_exercises": [
            {"id": "sm-ex-1", "prompt": "If z = [5, 5, 5, 5], what is each output probability of Softmax?", "hint": "All 4 inputs are equal, and probabilities must sum to 1.", "expected": 0.25, "tolerance": 0.01, "explanation": "After subtracting 5, all entries are 0 -> exp(0)=1 -> 1/4 = 0.25."},
        ],
        "intuition_questions": [
            {"id": "sm-iq-1", "question": "Does subtracting the maximum value from every score change Softmax's output probabilities?", "options": ["Yes, it makes them smaller.", "No, the exact same constant cancels out top and bottom.", "Yes, it flips the winner."], "correct_index": 1, "explanation": "Subtracting c multiplies both numerator and denominator by e^(-c), which cancels out completely while preventing overflow."},
        ],
        "prep_guidance": {
            "problem_name": "Implement Softmax in NumPy",
            "tiny_example": "[1, 2, 3] -> [0.09, 0.24, 0.67]",
            "edge_cases": ["Large inputs like [1000, 1001] need max-subtraction.", "2D batch inputs must normalize along the last axis (`axis=-1`)."],
        },
        "revision_seeds": [
            {"id": "rev-sm-recall", "card_type": "recall", "prompt": "Why do we subtract max(z) before taking exp(z) in Softmax?", "guidance": "To prevent numerical overflow (Inf / Inf = NaN) while keeping the exact mathematical probabilities unchanged."},
        ],
    },
    "mean-squared-error": {
        "topic_id": "mean-squared-error",
        "title": "Mean Squared Error",
        "simple_summary": "MSE averages the squared gaps between your model's predictions and the true answers.",
        "steps": [
            {"step_number": 1, "label": "WHAT", "title": "What is Mean Squared Error (MSE)?", "body": "MSE measures how wrong a model's number predictions are.\n\nA smaller MSE means predictions are closer to the true values. MSE = 0 means every prediction is exact."},
            {"step_number": 2, "label": "WHY", "title": "Why square the errors instead of just averaging them?", "body": "Suppose Prediction 1 is +5 too high and Prediction 2 is -5 too low.\n\nIf you just average the raw errors: (+5 + -5) / 2 = 0! That wrongly makes it look like zero error.\nSquaring turns both errors positive (+25 and +25) and punishes big misses much harder than tiny ones."},
            {"step_number": 3, "label": "ANALOGY", "title": "Everyday example: Guessing house prices", "body": "Missing a house price by 1k is tiny (1² = 1 penalty). Missing by 10k is 100× worse in squared error (10² = 100 penalty). MSE pushes the model to fix big misses first."},
            {"step_number": 4, "label": "VISUAL", "title": "Squared boxes on errors", "body": "True = [3, 5], Pred = [1, 6]\nErrors = [3-1, 5-6] = [2, -1]\nSquares = [4, 1] -> Average = (4 + 1) / 2 = 2.5"},
            {"step_number": 5, "label": "NUMBERS", "title": "Small numerical example", "body": "y_true = [2, 4, 6]\ny_pred = [3, 4, 4]\n\nErrors: 2-3 = -1, 4-4 = 0, 6-4 = 2.\nSquared errors: (-1)² = 1, 0² = 0, 2² = 4.\nMean: (1 + 0 + 4) / 3 = 5 / 3 ≈ 1.67."},
            {"step_number": 6, "label": "MATHEMATICS", "title": "Mathematical formula", "body": "MSE = (1 / n) × Σ (yᵢ - ŷᵢ)²"},
            {"step_number": 7, "label": "BREAKDOWN", "title": "Every symbol explained simply", "body": "• n is the number of examples.\n• yᵢ is the true answer for example i.\n• ŷᵢ (y-hat) is the model's predicted value.\n• (yᵢ - ŷᵢ)² is the squared error for example i."},
            {"step_number": 8, "label": "DRY RUN", "title": "Step-by-step dry run", "body": "y_true = [10, 20], y_pred = [12, 16].\n1. Errors: [10-12, 20-16] = [-2, 4].\n2. Squares: [4, 16].\n3. Sum = 20.\n4. Divide by n=2 -> 20 / 2 = 10.0."},
            {"step_number": 9, "label": "ML CONNECTION", "title": "Where ML uses MSE", "body": "MSE is the standard loss function for linear regression and continuous-number prediction tasks. Its smooth bowl shape makes gradient descent easy."},
            {"step_number": 10, "label": "IMPLEMENTATION THINKING", "title": "Logical steps to implement", "body": "1. Verify len(y_true) == len(y_pred) and non-empty.\n2. For each pair, compute `(yt - yp) ** 2`.\n3. Sum the squared errors and divide by `len(y_true)`."},
        ],
        "common_mistakes": [
            {"mistake": "Forgetting to divide by n", "why_it_happens": "Returning Sum of Squared Errors (SSE) instead of Mean Squared Error (MSE).", "fix": "Always divide by the number of samples n."},
        ],
        "numerical_exercises": [
            {"id": "mse-ex-1", "prompt": "If y_true = [5, 7] and y_pred = [3, 9], what is the MSE?", "hint": "Errors are +2 and -2. Square both and average.", "expected": 4, "tolerance": 0.01, "explanation": "(2² + (-2)²) / 2 = (4 + 4) / 2 = 4."},
        ],
        "intuition_questions": [
            {"id": "mse-iq-1", "question": "Why can't we just average raw (y_true - y_pred) as our loss function?", "options": ["Positive and negative errors cancel each other out.", "Subtraction is too slow for GPUs.", "Raw errors are always larger than 100."], "correct_index": 0, "explanation": "A model that misses by +100 and -100 would get an average raw error of 0 even though both predictions are terrible."},
        ],
        "prep_guidance": {
            "problem_name": "Mean Squared Error (MSE)",
            "tiny_example": "y_true = [2, 4], y_pred = [3, 6] -> (1 + 4)/2 = 2.5",
            "edge_cases": ["Length mismatch", "Empty inputs", "Perfect match returns 0.0"],
        },
        "revision_seeds": [
            {"id": "rev-mse-recall", "card_type": "recall", "prompt": "Why does MSE square the errors instead of averaging raw differences?", "guidance": "Squaring stops positive and negative errors from canceling out and penalizes big errors more heavily."},
        ],
    },
    "linear-regression-prediction": {
        "topic_id": "linear-regression-prediction",
        "title": "Linear Regression Prediction",
        "simple_summary": "Linear regression predicts a number by taking a weighted sum of inputs plus a starting bias.",
        "steps": [
            {"step_number": 1, "label": "WHAT", "title": "What is linear regression prediction?", "body": "It is a rule that takes input features, multiplies each feature by a learned weight, adds them together, and adds a starting offset (bias)."},
            {"step_number": 2, "label": "WHY", "title": "Why start with a straight-line rule?", "body": "Before complex neural networks, many real patterns follow simple trends — more hours studied leads to higher scores, bigger house size leads to higher price."},
            {"step_number": 3, "label": "ANALOGY", "title": "Everyday example: Taxi fare", "body": "A taxi charges a base fee of 3 dollars just for getting in (bias = 3), plus 2 dollars per kilometer (weight = 2).\n\nFor a 5 km ride: fare = 2 × 5 + 3 = 13 dollars."},
            {"step_number": 4, "label": "VISUAL", "title": "Line equation in ML clothes", "body": "Prediction = (weight × input) + bias\nMulti-feature: Prediction = (w · x) + b"},
            {"step_number": 5, "label": "NUMBERS", "title": "Small numerical example", "body": "Predict house price from [size_sqft_hundreds, bedrooms].\nWeights w = [20, 15], bias b = 50.\nHouse x = [10, 3].\nDot product w · x = 20×10 + 15×3 = 200 + 45 = 245.\nAdd bias: 245 + 50 = 295."},
            {"step_number": 6, "label": "MATHEMATICS", "title": "Mathematical formula", "body": "Single sample: ŷ = w · x + b\nBatch matrix form: ŷ = Xw + b"},
            {"step_number": 7, "label": "BREAKDOWN", "title": "Every symbol explained simply", "body": "• x is the input feature vector.\n• w is the weight vector (how important each feature is).\n• b is the bias scalar (the baseline output when all features are 0).\n• ŷ is the predicted number."},
            {"step_number": 8, "label": "DRY RUN", "title": "Step-by-step dry run for 2 samples", "body": "X = [[1, 2], [3, 0]], w = [4, 5], b = 1.\nRow 0: (1×4 + 2×5) + 1 = (4 + 10) + 1 = 15.\nRow 1: (3×4 + 0×5) + 1 = (12 + 0) + 1 = 13.\nPredictions: [15, 13]."},
            {"step_number": 9, "label": "ML CONNECTION", "title": "Where ML uses this", "body": "This exact formula `Xw + b` is both the full prediction rule of linear regression AND the core operation inside every linear layer of a deep neural network."},
            {"step_number": 10, "label": "IMPLEMENTATION THINKING", "title": "Logical steps to implement", "body": "1. Verify number of features in X matches length of w.\n2. Compute dot product between each sample row and w (or matrix-vector multiply X @ w).\n3. Add scalar bias b to every prediction."},
        ],
        "common_mistakes": [
            {"mistake": "Forgetting to add the bias b", "why_it_happens": "Forcing the line through (0, 0) even when real data has a non-zero baseline.", "fix": "Include `+ b` so the prediction line can shift up or down freely."},
        ],
        "numerical_exercises": [
            {"id": "lr-ex-1", "prompt": "With weights w = [3, -1], bias b = 4, and input x = [2, 5], what is the predicted value?", "hint": "Compute (3×2 + (-1)×5) + 4.", "expected": 5, "tolerance": 0.01, "explanation": "(6 - 5) + 4 = 1 + 4 = 5."},
        ],
        "intuition_questions": [
            {"id": "lr-iq-1", "question": "What happens if weight w_2 is negative (e.g. -5)?", "options": ["As feature 2 increases, the predicted output decreases.", "The model breaks.", "The bias becomes negative too."], "correct_index": 0, "explanation": "A negative weight means higher values of that feature pull the prediction downward."},
        ],
        "prep_guidance": {
            "problem_name": "Linear Regression Prediction",
            "tiny_example": "X=[[1, 2]], w=[4, 5], b=1 -> [15]",
            "edge_cases": ["Feature count mismatch between X and w", "Single sample vs batch of samples"],
        },
        "revision_seeds": [
            {"id": "rev-lr-recall", "card_type": "recall", "prompt": "In ŷ = w · x + b, what job does the bias b perform?", "guidance": "Bias shifts the prediction baseline up or down so the line does not have to pass through zero."},
        ],
    },
}
