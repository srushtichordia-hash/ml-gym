"""Detailed Intuition Engine lessons 6-11 (matrices, statistics, normalization, distance)."""

from __future__ import annotations

from typing import Any


def _make_lesson(
    topic_id: str,
    title: str,
    simple_summary: str,
    steps: list[dict[str, Any]],
    common_mistakes: list[dict[str, str]],
    numerical_exercises: list[dict[str, Any]],
    intuition_questions: list[dict[str, Any]],
    prep_guidance: dict[str, Any],
    revision_seeds: list[dict[str, str]],
) -> dict[str, Any]:
    return {
        "topic_id": topic_id,
        "title": title,
        "simple_summary": simple_summary,
        "steps": steps,
        "common_mistakes": common_mistakes,
        "numerical_exercises": numerical_exercises,
        "intuition_questions": intuition_questions,
        "prep_guidance": prep_guidance,
        "revision_seeds": revision_seeds,
    }


LESSONS_PART_2: dict[str, dict[str, Any]] = {
    "matrix-transpose": _make_lesson(
        topic_id="matrix-transpose",
        title="Matrix Transpose",
        simple_summary="Transpose flips a table across its diagonal so rows become columns and columns become rows.",
        steps=[
            {"step_number": 1, "label": "WHAT", "title": "What is matrix transpose?", "body": "Transposing a matrix turns every row into a column.\n\nIf matrix A has 2 rows and 3 columns, its transpose A^T has 3 rows and 2 columns."},
            {"step_number": 2, "label": "WHY", "title": "Why do we transpose matrices?", "body": "Matrix multiplication only works when inner shapes match.\n\nOften your data or weight matrix is sideways for the operation you want. Transposing flips its shape so everything lines up cleanly."},
            {"step_number": 3, "label": "ANALOGY", "title": "Everyday example: Turning a spreadsheet sideways", "body": "Imagine a table where each row is a student and each column is a subject.\n\nIf you want each row to be a subject and each column to be a student, you flip the table across its top-left to bottom-right diagonal."},
            {"step_number": 4, "label": "VISUAL", "title": "Row 0 becomes Column 0", "body": "A (2×3):\n[ 1, 2, 3 ]\n[ 4, 5, 6 ]\n\nA^T (3×2):\n[ 1, 4 ]\n[ 2, 5 ]\n[ 3, 6 ]"},
            {"step_number": 5, "label": "NUMBERS", "title": "Small numerical example", "body": "Take A = [[1, 2, 3], [4, 5, 6]].\n\nRow 0 is [1, 2, 3] -> becomes Column 0.\nRow 1 is [4, 5, 6] -> becomes Column 1.\nNotice element 2 was at (row 0, col 1). After transpose, it moves to (row 1, col 0)."},
            {"step_number": 6, "label": "MATHEMATICS", "title": "Mathematical formula", "body": "(A^T)[j, i] = A[i, j]"},
            {"step_number": 7, "label": "BREAKDOWN", "title": "Every symbol explained simply", "body": "• A^T means the transpose of matrix A.\n• i is the original row index.\n• j is the original column index.\n• Swapping (i, j) to (j, i) swaps rows and columns."},
            {"step_number": 8, "label": "DRY RUN", "title": "Step-by-step dry run", "body": "Given B = [[7, 8], [9, 10], [11, 12]] of shape (3, 2):\n\nOutput shape will be (2, 3).\nNew row 0 = old column 0 = [7, 9, 11].\nNew row 1 = old column 1 = [8, 10, 12].\nResult: [[7, 9, 11], [8, 10, 12]]."},
            {"step_number": 9, "label": "ML CONNECTION", "title": "Where ML uses transpose", "body": "• Linear layers: X @ W^T aligns batch rows with weight rows.\n• Self-attention: Q @ K^T computes dot products between all queries and keys.\n• Backpropagation: passing gradients backward uses W^T."},
            {"step_number": 10, "label": "IMPLEMENTATION THINKING", "title": "Logical steps to implement", "body": "1. Handle empty matrix [] -> return [].\n2. Let rows = len(A) and cols = len(A[0]).\n3. Create an output matrix with `cols` rows and `rows` columns.\n4. Loop `i` over rows and `j` over cols, placing `A[i][j]` into `out[j][i]`."},
        ],
        common_mistakes=[
            {"mistake": "Reversing row order instead of swapping indices", "why_it_happens": "Confusing matrix transpose with rotating or flipping upside down.", "fix": "Keep top-left at (0,0) and strictly swap (i, j) -> (j, i)."},
        ],
        numerical_exercises=[
            {"id": "mt-ex-1", "prompt": "If matrix A has shape (5, 2), how many ROWS does A^T have?", "hint": "Rows and columns swap.", "expected": 2, "tolerance": 0.01, "explanation": "A shape (5, 2) transposes to (2, 5), which has 2 rows."},
            {"id": "mt-ex-2", "prompt": "In A = [[10, 20], [30, 40], [50, 60]], what number sits at A^T[1][2] (0-based)?", "hint": "A^T[1][2] equals A[2][1].", "expected": 60, "tolerance": 0.01, "explanation": "A[2][1] is row 2 ([50, 60]), column 1 -> 60."},
        ],
        intuition_questions=[
            {"id": "mt-iq-1", "question": "What happens if you transpose a matrix twice: (A^T)^T?", "options": ["All numbers become negative.", "You get the original matrix A back.", "The matrix shrinks to 1 row."], "correct_index": 1, "explanation": "Swapping rows and columns twice returns every element to its starting position."},
        ],
        prep_guidance={
            "problem_name": "Matrix Transpose",
            "tiny_example": "[[1, 2, 3], [4, 5, 6]] -> [[1, 4], [2, 5], [3, 6]]",
            "edge_cases": ["Empty matrix []", "Single row [[1, 2, 3]] -> [[1], [2], [3]]", "1×1 matrix [[5]] -> [[5]]"],
        },
        revision_seeds=[
            {"id": "rev-mt-recall", "card_type": "recall", "prompt": "If matrix A has shape (m, n), what is the shape of A^T?", "guidance": "(n, m) — rows and columns swap."},
        ],
    ),
    "matrix-multiplication": _make_lesson(
        topic_id="matrix-multiplication",
        title="Matrix Multiplication",
        simple_summary="Matrix multiplication computes many row-by-column dot products in one organized grid.",
        steps=[
            {"step_number": 1, "label": "WHAT", "title": "What is matrix multiplication?", "body": "Matrix multiplication combines matrix A and matrix B into a new matrix C.\n\nEach cell C[i, j] is simply the dot product of Row i from A and Column j from B."},
            {"step_number": 2, "label": "WHY", "title": "Why do we need it?", "body": "Imagine you have 1,000 houses and 10 features, and you want to run 5 different models (or 5 neurons) at the same time.\n\nInstead of writing thousands of separate dot-product calls, one matrix multiplication computes all 5,000 scores together."},
            {"step_number": 3, "label": "ANALOGY", "title": "Everyday example: Meal combinations", "body": "Table A shows how many grams of [protein, carbs] are in 2 meals.\nTable B shows [cost per gram, calories per gram].\n\nMultiplying A × B automatically gives a table of [total cost, total calories] for every meal!"},
            {"step_number": 4, "label": "VISUAL", "title": "Shape rule: Inner numbers must match", "body": "A: (m × k)  times  B: (k × n)  --->  C: (m × n)\n\nThe middle 'k' values must be equal so each row of A matches each column of B in length."},
            {"step_number": 5, "label": "NUMBERS", "title": "Small numerical example", "body": "Let A = [[1, 2], [3, 4]] (2×2) and B = [[5, 6], [7, 8]] (2×2).\n\nCell (0, 0) = Row 0 of A · Col 0 of B = 1×5 + 2×7 = 5 + 14 = 19.\nCell (0, 1) = Row 0 of A · Col 1 of B = 1×6 + 2×8 = 6 + 16 = 22.\nCell (1, 0) = Row 1 of A · Col 0 of B = 3×5 + 4×7 = 15 + 28 = 43.\nCell (1, 1) = Row 1 of A · Col 1 of B = 3×6 + 4×8 = 18 + 32 = 50.\n\nResult C = [[19, 22], [43, 50]]."},
            {"step_number": 6, "label": "MATHEMATICS", "title": "Mathematical formula", "body": "C[i, j] = Σ (A[i, p] × B[p, j]) for p = 0 to k - 1"},
            {"step_number": 7, "label": "BREAKDOWN", "title": "Every symbol explained simply", "body": "• A has shape (m, k) and B has shape (k, n).\n• i chooses the row in A (0 to m-1).\n• j chooses the column in B (0 to n-1).\n• p walks across Row i of A and down Column j of B together."},
            {"step_number": 8, "label": "DRY RUN", "title": "Step-by-step dry run (non-square)", "body": "Let A = [[2, 1, 0]] (1×3) and B = [[3], [4], [5]] (3×1).\n\nStep 1: Check inner dimensions: 3 == 3. Valid! Output shape = (1, 1).\nStep 2: C[0,0] = 2×3 + 1×4 + 0×5 = 6 + 4 + 0 = 10.\nResult: [[10]]."},
            {"step_number": 9, "label": "ML CONNECTION", "title": "Where ML uses matrix multiplication", "body": "Every dense layer in PyTorch or TensorFlow computes `Z = X @ W + b`. Matrix multiplication is the workhorse of deep learning and GPUs."},
            {"step_number": 10, "label": "IMPLEMENTATION THINKING", "title": "Logical steps to implement", "body": "1. Verify cols(A) == rows(B). If not, raise an error.\n2. Create output matrix C of zeros with shape (rows(A), cols(B)).\n3. Loop i over rows(A), j over cols(B), and p over cols(A).\n4. Accumulate `C[i][j] += A[i][p] * B[p][j]`."},
        ],
        common_mistakes=[
            {"mistake": "Assuming A × B equals B × A", "why_it_happens": "Regular number multiplication is symmetric (2×3 = 3×2), but matrix multiplication is NOT.", "fix": "Order matters! Keep left matrix rows and right matrix columns straight."},
            {"mistake": "Doing element-wise multiplication instead of row-by-column dot products", "why_it_happens": "Confusing `A * B` with `A @ B`.", "fix": "Use dot products of rows and columns for matrix multiplication."},
        ],
        numerical_exercises=[
            {"id": "mm-ex-1", "prompt": "If A has shape (4, 3) and B has shape (3, 2), how many columns does A × B have?", "hint": "Outer dimensions give output shape (rows of A, cols of B).", "expected": 2, "tolerance": 0.01, "explanation": "(4, 3) × (3, 2) produces shape (4, 2), so it has 2 columns."},
            {"id": "mm-ex-2", "prompt": "Compute the single value in [[2, 3]] × [[4], [5]].", "hint": "Row [2, 3] dot column [4, 5].", "expected": 23, "tolerance": 0.01, "explanation": "2×4 + 3×5 = 8 + 15 = 23."},
        ],
        intuition_questions=[
            {"id": "mm-iq-1", "question": "Can you multiply a (2, 3) matrix by a (2, 3) matrix using matrix multiplication?", "options": ["Yes, output is (2, 3).", "No, because inner dimensions 3 and 2 do not match.", "Yes, output is (3, 3)."], "correct_index": 1, "explanation": "Inner dimensions are 3 (columns of A) and 2 (rows of B). Since 3 != 2, you cannot multiply them directly without transposing one."},
        ],
        prep_guidance={
            "problem_name": "Matrix Multiplication",
            "tiny_example": "[[1, 2], [3, 4]] @ [[5, 6], [7, 8]] -> [[19, 22], [43, 50]]",
            "edge_cases": ["Inner dimensions mismatch must raise error.", "Non-square shapes like (2,3) @ (3,1) -> (2,1)."],
        },
        revision_seeds=[
            {"id": "rev-mm-recall", "card_type": "recall", "prompt": "How do you check if two matrices A and B can be multiplied, and what is the output shape?", "guidance": "Cols of A must equal Rows of B. Output shape is (Rows of A, Cols of B)."},
        ],
    ),
    "mean-and-variance": _make_lesson(
        topic_id="mean-and-variance",
        title="Mean and Variance",
        simple_summary="Mean tells you the center of your numbers. Variance tells you how far the numbers spread out from that center.",
        steps=[
            {"step_number": 1, "label": "WHAT", "title": "What are mean and variance?", "body": "Mean is the average value of a list of numbers.\n\nVariance measures how spread out the numbers are around that average."},
            {"step_number": 2, "label": "WHY", "title": "Why do we need both?", "body": "Two classrooms can both have an average test score of 70.\n\nClass A has scores [69, 70, 71]. Class B has scores [20, 70, 120].\nSame mean, totally different spread! Variance captures that spread."},
            {"step_number": 3, "label": "ANALOGY", "title": "Everyday example: Target practice", "body": "Imagine two archers aiming at the center of a target.\n\nBoth average right around the bullseye. One hits tightly near the center every time (low variance). The other scatters arrows wide left and right (high variance)."},
            {"step_number": 4, "label": "VISUAL", "title": "Tight vs spread-out clusters", "body": "Tight:   [9, 10, 11] -> Mean = 10, Variance = 0.67\nSpread:  [0, 10, 20] -> Mean = 10, Variance = 66.67"},
            {"step_number": 5, "label": "NUMBERS", "title": "Small numerical example", "body": "Take numbers x = [2, 4, 6].\n\nStep 1 (Mean): (2 + 4 + 6) / 3 = 12 / 3 = 4.\nStep 2 (Differences from mean): 2 - 4 = -2, 4 - 4 = 0, 6 - 4 = +2.\nStep 3 (Square each difference): (-2)² = 4, 0² = 0, 2² = 4.\nStep 4 (Average the squared differences): (4 + 0 + 4) / 3 = 8 / 3 ≈ 2.67."},
            {"step_number": 6, "label": "MATHEMATICS", "title": "Mathematical formulas", "body": "Mean: μ = (1 / n) × Σ xᵢ\nVariance: σ² = (1 / n) × Σ (xᵢ - μ)²"},
            {"step_number": 7, "label": "BREAKDOWN", "title": "Every symbol explained simply", "body": "• n is how many numbers you have.\n• μ (mu) is the mean.\n• (xᵢ - μ) is how far number xᵢ sits from the mean.\n• Squaring ensures negative and positive gaps don't cancel out to zero."},
            {"step_number": 8, "label": "DRY RUN", "title": "Step-by-step dry run", "body": "Numbers: [1, 3, 5, 7].\n\n1. Mean = (1+3+5+7)/4 = 16/4 = 4.\n2. Gaps: [-3, -1, 1, 3].\n3. Squares: [9, 1, 1, 9].\n4. Sum of squares = 20.\n5. Variance = 20 / 4 = 5.0."},
            {"step_number": 9, "label": "ML CONNECTION", "title": "Where ML uses mean and variance", "body": "Standardization subtracts the mean and divides by standard deviation (√variance). Batch Normalization and PCA also rely directly on mean and variance."},
            {"step_number": 10, "label": "IMPLEMENTATION THINKING", "title": "Logical steps to implement", "body": "1. Check list is non-empty.\n2. Compute `mean = sum(x) / len(x)`.\n3. Loop over each value, compute `(val - mean) ** 2`, and sum them.\n4. Divide by `len(x)` (population variance) or `len(x) - 1` (sample variance)."},
        ],
        common_mistakes=[
            {"mistake": "Averaging raw differences without squaring", "why_it_happens": "Forgetting that positive and negative differences around the mean ALWAYS sum to 0.", "fix": "Always square `(x - mean)` before averaging."},
        ],
        numerical_exercises=[
            {"id": "mv-ex-1", "prompt": "What is the mean of [10, 20, 30]?", "hint": "(10 + 20 + 30) / 3.", "expected": 20, "tolerance": 0.01, "explanation": "60 / 3 = 20."},
            {"id": "mv-ex-2", "prompt": "What is the population variance of [1, 3, 5, 7]?", "hint": "Mean is 4. Gaps are -3, -1, 1, 3. Average the squares.", "expected": 5, "tolerance": 0.01, "explanation": "(9 + 1 + 1 + 9) / 4 = 20 / 4 = 5."},
        ],
        intuition_questions=[
            {"id": "mv-iq-1", "question": "If every number in a list is identical, like [5, 5, 5, 5], what is the variance?", "options": ["5", "0", "1"], "correct_index": 1, "explanation": "There is zero spread from the mean of 5, so every difference is 0 and variance is 0."},
        ],
        prep_guidance={
            "problem_name": "Mean and Variance",
            "tiny_example": "[2, 4, 6] -> mean=4.0, var=2.67",
            "edge_cases": ["Empty list", "All identical values -> variance = 0.0"],
        },
        revision_seeds=[
            {"id": "rev-mv-recall", "card_type": "recall", "prompt": "Why do we square (x - mean) when calculating variance?", "guidance": "Without squaring, negative and positive gaps cancel out to zero. Squaring also emphasizes larger deviations."},
        ],
    ),
    "standardization": _make_lesson(
        topic_id="standardization",
        title="Standardization",
        simple_summary="Standardization shifts a feature so its mean is 0 and its spread (standard deviation) is 1.",
        steps=[
            {"step_number": 1, "label": "WHAT", "title": "What is standardization?", "body": "Standardization (z-score scaling) changes every number so it tells you how many standard deviations it sits above or below the average."},
            {"step_number": 2, "label": "WHY", "title": "Why do we standardize features?", "body": "Imagine predicting house prices using bedrooms (1 to 5) and square feet (500 to 5,000).\n\nBecause square feet numbers are 1,000× larger, gradient descent struggles and distance-based models ignore bedrooms. Standardization puts both on the same scale."},
            {"step_number": 3, "label": "ANALOGY", "title": "Everyday example: Comparing test scores across classes", "body": "Getting 80 on an easy quiz where average is 85 is slightly below average.\nGetting 80 on a hard exam where average is 60 is way above average!\nStandardization measures position relative to the group."},
            {"step_number": 4, "label": "VISUAL", "title": "Center at 0, scale by spread", "body": "[10, 20, 30] -> Mean=20, Std≈8.16 -> [-1.22, 0.0, +1.22]"},
            {"step_number": 5, "label": "NUMBERS", "title": "Small numerical example", "body": "Take x = [2, 4, 6].\nMean μ = 4.\nVariance = ((2-4)² + (4-4)² + (6-4)²) / 3 = 8/3 ≈ 2.67.\nStandard deviation σ = √2.67 ≈ 1.63.\nWait — let's pick cleaner numbers: [1, 3, 5, 7] has μ = 4, variance = 5, σ = √5 ≈ 2.24.\nFor [10, 10, 20, 20]: μ = 15, each gap is ±5, variance = 25, σ = 5!\nThen: (10 - 15) / 5 = -1.0, and (20 - 15) / 5 = +1.0."},
            {"step_number": 6, "label": "MATHEMATICS", "title": "Mathematical formula", "body": "z = (x - μ) / σ"},
            {"step_number": 7, "label": "BREAKDOWN", "title": "Every symbol explained simply", "body": "• x is the original value.\n• μ is the training mean of that feature.\n• σ is the training standard deviation (√variance).\n• z is the standardized value (z-score)."},
            {"step_number": 8, "label": "DRY RUN", "title": "Step-by-step dry run", "body": "Data: [10, 10, 20, 20].\n1. Mean = 15.\n2. Variance = (( -5)² + (-5)² + 5² + 5²) / 4 = 100 / 4 = 25.\n3. Std = √25 = 5.\n4. Transform 10 -> (10 - 15) / 5 = -1.\n5. Transform 20 -> (20 - 15) / 5 = +1."},
            {"step_number": 9, "label": "ML CONNECTION", "title": "Where ML uses standardization", "body": "Linear regression, logistic regression, SVMs, KNN, and PCA all converge faster and behave fairly when features are standardized. CRITICAL: always compute μ and σ on the TRAINING set only, then apply them to the test set!"},
            {"step_number": 10, "label": "IMPLEMENTATION THINKING", "title": "Logical steps to implement", "body": "1. Compute mean and std on training data.\n2. Guard: if std == 0 (constant feature), return 0s instead of dividing by zero.\n3. Subtract mean and divide by std for every element."},
        ],
        common_mistakes=[
            {"mistake": "Computing mean/std on the whole dataset before train-test split", "why_it_happens": "It feels easier to scale everything once at the start.", "fix": "That leaks test set information! Fit mean and std ONLY on training data."},
        ],
        numerical_exercises=[
            {"id": "std-ex-1", "prompt": "If mean = 50 and standard deviation = 10, what is the standardized value of x = 70?", "hint": "(70 - 50) / 10.", "expected": 2, "tolerance": 0.01, "explanation": "(70 - 50) / 10 = 20 / 10 = 2.0."},
        ],
        intuition_questions=[
            {"id": "std-iq-1", "question": "Why should you compute mean and standard deviation ONLY from training data?", "options": ["To prevent test data information from leaking into training.", "Because test data has no numbers.", "Because Python crashes on test arrays."], "correct_index": 0, "explanation": "Using test data statistics leaks future information into your preprocessing and makes evaluation scores overly optimistic."},
        ],
        prep_guidance={
            "problem_name": "Feature Standardization (Z-Score)",
            "tiny_example": "[10, 10, 20, 20] -> [-1, -1, 1, 1]",
            "edge_cases": ["Constant feature where std == 0 -> avoid division by zero."],
        },
        revision_seeds=[
            {"id": "rev-std-recall", "card_type": "recall", "prompt": "What is the formula for z-score standardization, and what edge case must you guard against?", "guidance": "z = (x - mean) / std. Guard against std == 0 when all values are equal."},
        ],
    ),
    "min-max-normalization": _make_lesson(
        topic_id="min-max-normalization",
        title="Min-Max Normalization",
        simple_summary="Min-max normalization squeezes numbers into the range 0 to 1 using the smallest and largest values.",
        steps=[
            {"step_number": 1, "label": "WHAT", "title": "What is min-max normalization?", "body": "It maps the smallest number in your feature to 0, the largest number to 1, and everything else proportionally in between."},
            {"step_number": 2, "label": "WHY", "title": "Why do we use it?", "body": "Some inputs, like image pixels from 0 to 255, have a strict bounded range.\n\nScaling pixels from [0, 255] into [0.0, 1.0] keeps neural network inputs gentle and bounded."},
            {"step_number": 3, "label": "ANALOGY", "title": "Everyday example: Progress bar percentage", "body": "If a book starts on page 100 and ends on page 200, and you are on page 150, you are halfway done: (150 - 100) / (200 - 100) = 0.5 (50%)."},
            {"step_number": 4, "label": "VISUAL", "title": "Mapping [10 .. 30] to [0.0 .. 1.0]", "body": "10 -> 0.0\n20 -> 0.5\n30 -> 1.0"},
            {"step_number": 5, "label": "NUMBERS", "title": "Small numerical example", "body": "Values: [10, 15, 30].\nmin = 10, max = 30, range = 30 - 10 = 20.\nFor 10: (10 - 10) / 20 = 0.0.\nFor 15: (15 - 10) / 20 = 5 / 20 = 0.25.\nFor 30: (30 - 10) / 20 = 20 / 20 = 1.0."},
            {"step_number": 6, "label": "MATHEMATICS", "title": "Mathematical formula", "body": "x_norm = (x - min) / (max - min)"},
            {"step_number": 7, "label": "BREAKDOWN", "title": "Every symbol explained simply", "body": "• x is the original value.\n• min is the smallest value in the training feature.\n• max is the largest value.\n• (max - min) is the total span of the feature."},
            {"step_number": 8, "label": "DRY RUN", "title": "Step-by-step dry run", "body": "Values: [4, 8, 12].\n1. min = 4, max = 12.\n2. span = 12 - 4 = 8.\n3. (4 - 4) / 8 = 0.0.\n4. (8 - 4) / 8 = 0.5.\n5. (12 - 4) / 8 = 1.0."},
            {"step_number": 9, "label": "ML CONNECTION", "title": "Where ML uses min-max normalization", "body": "Image preprocessing (dividing 0-255 pixels by 255) and neural network inputs where bounded [0, 1] ranges help."},
            {"step_number": 10, "label": "IMPLEMENTATION THINKING", "title": "Logical steps to implement", "body": "1. Find min_val and max_val.\n2. Compute denom = max_val - min_val.\n3. If denom == 0, return zeros (all values are identical).\n4. Otherwise return (x - min_val) / denom for each x."},
        ],
        common_mistakes=[
            {"mistake": "Using min-max when there is one huge outlier", "why_it_happens": "If one house costs 100 million while others cost 100k–500k, all normal houses get crushed near 0.001.", "fix": "Use Standardization instead when strong outliers exist."},
        ],
        numerical_exercises=[
            {"id": "mmn-ex-1", "prompt": "For [2, 6, 10], what is the min-max normalized value of 6?", "hint": "(6 - 2) / (10 - 2).", "expected": 0.5, "tolerance": 0.01, "explanation": "(6 - 2) / (10 - 2) = 4 / 8 = 0.5."},
        ],
        intuition_questions=[
            {"id": "mmn-iq-1", "question": "What happens to min-max normalization if one extreme outlier appears in the feature?", "options": ["All normal values get squashed into a tiny sliver of the range.", "The outlier disappears automatically.", "Everything becomes negative."], "correct_index": 0, "explanation": "Because max - min stretches to cover the outlier, normal points end up squeezed very close together."},
        ],
        prep_guidance={
            "problem_name": "Min-Max Normalization",
            "tiny_example": "[10, 15, 30] -> [0.0, 0.25, 1.0]",
            "edge_cases": ["max == min causes division by zero."],
        },
        revision_seeds=[
            {"id": "rev-mmn-recall", "card_type": "recall", "prompt": "When should you prefer Standardization over Min-Max Normalization?", "guidance": "When your data has strong outliers, because Min-Max squashes normal values near 0 or 1."},
        ],
    ),
    "euclidean-distance": _make_lesson(
        topic_id="euclidean-distance",
        title="Euclidean Distance",
        simple_summary="Euclidean distance is the straight-line gap between two points.",
        steps=[
            {"step_number": 1, "label": "WHAT", "title": "What is Euclidean distance?", "body": "It measures how far apart two vectors (points) are in space along a straight line."},
            {"step_number": 2, "label": "WHY", "title": "Why do we need it?", "body": "Many ML algorithms decide by asking 'which past training examples are closest to this new point?' We need a number for 'how close'."},
            {"step_number": 3, "label": "ANALOGY", "title": "Everyday example: Distance on a city map", "body": "Point A is at street (1, 2). Point B is at street (4, 6).\nThe difference is 3 blocks right and 4 blocks up. Straight-line distance is √(3² + 4²) = 5 blocks."},
            {"step_number": 4, "label": "VISUAL", "title": "Difference vector length", "body": "d(A, B) = ||A - B|| = length of the arrow from A to B."},
            {"step_number": 5, "label": "NUMBERS", "title": "Small numerical example", "body": "A = [1, 2], B = [4, 6].\nStep 1: Subtract matching entries: [4-1, 6-2] = [3, 4].\nStep 2: Square each difference: 3² = 9, 4² = 16.\nStep 3: Add: 9 + 16 = 25.\nStep 4: Square root: √25 = 5."},
            {"step_number": 6, "label": "MATHEMATICS", "title": "Mathematical formula", "body": "d(a, b) = √( Σ (aᵢ - bᵢ)² )"},
            {"step_number": 7, "label": "BREAKDOWN", "title": "Every symbol explained simply", "body": "• (aᵢ - bᵢ) is the gap along feature i.\n• Squaring makes every gap positive.\n• Σ adds all squared gaps.\n• √ returns the true straight-line distance."},
            {"step_number": 8, "label": "DRY RUN", "title": "Step-by-step dry run", "body": "p = [2, 5, 1], q = [2, 1, 4].\n1. Differences: [2-2, 5-1, 1-4] = [0, 4, -3].\n2. Squares: [0, 16, 9].\n3. Sum: 25.\n4. √25 = 5."},
            {"step_number": 9, "label": "ML CONNECTION", "title": "Where ML uses Euclidean distance", "body": "K-Nearest Neighbours (KNN), K-Means clustering, and vector search when vectors are not normalized."},
            {"step_number": 10, "label": "IMPLEMENTATION THINKING", "title": "Logical steps to implement", "body": "1. Verify len(a) == len(b).\n2. Sum `(a[i] - b[i]) ** 2` over all i.\n3. Return `math.sqrt(total)`."},
        ],
        common_mistakes=[
            {"mistake": "Forgetting to scale features before using Euclidean distance", "why_it_happens": "A feature measured in thousands dominates a feature measured from 0 to 1.", "fix": "Standardize features before running KNN or K-Means."},
        ],
        numerical_exercises=[
            {"id": "ed-ex-1", "prompt": "What is the Euclidean distance between [0, 0] and [5, 12]?", "hint": "5² + 12² = 25 + 144 = 169.", "expected": 13, "tolerance": 0.01, "explanation": "√(25 + 144) = √169 = 13."},
        ],
        intuition_questions=[
            {"id": "ed-iq-1", "question": "How is Euclidean distance related to Vector Magnitude?", "options": ["It is the magnitude of the difference vector (a - b).", "It is the dot product of a and b.", "They are unrelated."], "correct_index": 0, "explanation": "Subtracting b from a gives the arrow between them, and its magnitude is the Euclidean distance."},
        ],
        prep_guidance={
            "problem_name": "Euclidean Distance",
            "tiny_example": "a = [1, 2], b = [4, 6] -> 5.0",
            "edge_cases": ["Identical points -> 0.0", "Mismatched lengths -> raise ValueError"],
        },
        revision_seeds=[
            {"id": "rev-ed-recall", "card_type": "recall", "prompt": "What happens to Euclidean distance if one feature has huge numbers (like salary in dollars) and another is tiny (like years)?", "guidance": "The huge feature dominates the squared differences, so you must scale features first."},
        ],
    ),
}
