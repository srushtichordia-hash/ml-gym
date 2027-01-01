"""Detailed Intuition Engine lessons 1-5 (extra detailed foundational topics)."""

from __future__ import annotations

from typing import Any


LESSONS_PART_1: dict[str, dict[str, Any]] = {
    "scalars-vectors-matrices": {
        "topic_id": "scalars-vectors-matrices",
        "title": "Scalars, Vectors and Matrices",
        "simple_summary": "A scalar is one number. A vector is a list of numbers. A matrix is a table of numbers.",
        "steps": [
            {
                "step_number": 1,
                "label": "WHAT",
                "title": "What are scalars, vectors, and matrices?",
                "body": (
                    "Computers do not see photos, words, or houses. They only see numbers.\n\n"
                    "A scalar is a single number, like 25.\n"
                    "A vector is an ordered list of numbers, like [25, 3, 1200].\n"
                    "A matrix is a rectangular table of numbers with rows and columns."
                ),
            },
            {
                "step_number": 2,
                "label": "WHY",
                "title": "Why do we group numbers this way?",
                "body": (
                    "One number is rarely enough to describe a real thing.\n\n"
                    "To describe a house, you need its size, bedrooms, and age together. "
                    "Putting them in a vector keeps them in a fixed order.\n"
                    "When you have 100 houses, stacking those 100 vectors creates one clean matrix."
                ),
            },
            {
                "step_number": 3,
                "label": "ANALOGY",
                "title": "Everyday example: A grocery receipt",
                "body": (
                    "Think of a single item price, like 4 dollars. That is a scalar.\n\n"
                    "Think of one shopping basket with [apples, milk, bread] counts: [3, 1, 2]. That list is a vector.\n\n"
                    "Think of three days of shopping stacked into a table (3 rows for days, 3 columns for items). That table is a matrix."
                ),
            },
            {
                "step_number": 4,
                "label": "VISUAL",
                "title": "How they look side by side",
                "body": (
                    "Scalar (0D): 7\n\n"
                    "Vector (1D, length 3): [ 2, 5, 1 ]\n\n"
                    "Matrix (2D, 2 rows × 3 columns):\n"
                    "Row 0 -> [ 2, 5, 1 ]\n"
                    "Row 1 -> [ 4, 0, 3 ]"
                ),
                "diagram": {
                    "type": "grid",
                    "rows": [
                        ["2", "5", "1"],
                        ["4", "0", "3"],
                    ],
                    "caption": "A 2 × 3 matrix has 2 rows (samples) and 3 columns (features).",
                },
            },
            {
                "step_number": 5,
                "label": "NUMBERS",
                "title": "Small numerical example",
                "body": (
                    "Suppose we describe two students using [hours studied, practice tests].\n\n"
                    "Student A = [4, 2]\n"
                    "Student B = [6, 5]\n\n"
                    "If we stack them into matrix X:\n"
                    "X has 2 rows (2 students) and 2 columns (2 features).\n"
                    "Row 1, Column 2 of X is 5 (Student B's practice tests).\n"
                    "The bonus points scalar is s = 3."
                ),
            },
            {
                "step_number": 6,
                "label": "MATHEMATICS",
                "title": "Mathematical notation",
                "body": (
                    "Now that the shape idea is clear, here is how math writes them:\n\n"
                    "Scalar: s ∈ R\n"
                    "Vector: v ∈ R^n\n"
                    "Matrix: M ∈ R^(m × n)\n\n"
                    "Each entry inside matrix M at row i and column j is written as M[i, j]."
                ),
            },
            {
                "step_number": 7,
                "label": "BREAKDOWN",
                "title": "Every symbol explained simply",
                "body": (
                    "• R means real numbers (like 3, -1.5, or 0).\n"
                    "• ∈ means 'belongs to' or 'is a member of'.\n"
                    "• n in R^n is how many numbers are in the vector.\n"
                    "• m in R^(m × n) is the number of rows (always written first!).\n"
                    "• n in R^(m × n) is the number of columns (always written second!)."
                ),
            },
            {
                "step_number": 8,
                "label": "DRY RUN",
                "title": "Step-by-step shape check",
                "body": (
                    "Given matrix A:\n"
                    "[ 10, 20, 30 ]\n"
                    "[ 40, 50, 60 ]\n\n"
                    "Step 1: Count rows from top to bottom -> 2 rows.\n"
                    "Step 2: Count columns from left to right -> 3 columns.\n"
                    "Step 3: Write shape as (rows, columns) -> (2, 3).\n"
                    "Step 4: Find entry at row 2, column 1 (1-based) -> 40.\n"
                    "Step 5: Total numbers stored = 2 × 3 = 6."
                ),
            },
            {
                "step_number": 9,
                "label": "ML CONNECTION",
                "title": "Where ML uses this every day",
                "body": (
                    "In almost every ML dataset, your input table X is a matrix of shape (N, D).\n\n"
                    "• N is the number of training examples (rows).\n"
                    "• D is the number of input features (columns).\n"
                    "• The target answers y form a vector of length N.\n"
                    "• A single number like learning_rate = 0.01 is a scalar."
                ),
            },
            {
                "step_number": 10,
                "label": "IMPLEMENTATION THINKING",
                "title": "How to think before coding",
                "body": (
                    "1. Check if the input is empty before reading rows or columns.\n"
                    "2. Count the outer list length -> that gives you the number of rows.\n"
                    "3. Count the first inner list length -> that gives you the number of columns.\n"
                    "4. Verify every row has the same length so the table is truly rectangular.\n"
                    "5. Always write down expected input and output shapes before writing a loop."
                ),
            },
        ],
        "common_mistakes": [
            {
                "mistake": "Swapping rows and columns",
                "why_it_happens": "People read left-to-right like (x, y) coordinates and write (columns, rows).",
                "fix": "Always say 'Rows first, Columns second' — think R-C like Remote Control.",
            },
            {
                "mistake": "Mixing up a 1D vector (3,) with a 2D matrix (1, 3) or (3, 1)",
                "why_it_happens": "They look similar when printed, but one has 1 bracket level and the other has 2.",
                "fix": "Check bracket depth: [1, 2, 3] is 1D; [[1, 2, 3]] is 2D with 1 row and 3 columns.",
            },
            {
                "mistake": "Forgetting 0-based indexing in code vs 1-based math",
                "why_it_happens": "Math calls the first row 'row 1', while Python starts at index 0.",
                "fix": "Always check whether a question uses 0-based Python indexing or 1-based math indexing.",
            },
        ],
        "numerical_exercises": [
            {
                "id": "svm-ex-1",
                "prompt": "Matrix M has 4 rows and 5 columns. How many total numbers are inside M?",
                "hint": "Multiply rows by columns.",
                "expected": 20,
                "tolerance": 0.01,
                "explanation": "4 rows × 5 columns = 20 numbers total.",
            },
            {
                "id": "svm-ex-2",
                "prompt": "In matrix [[2, 7, 9], [4, 8, 1]], what number is at row index 1, column index 2 (starting from 0)?",
                "hint": "Row index 1 is the second row [4, 8, 1]. Column index 2 is its third item.",
                "expected": 1,
                "tolerance": 0.01,
                "explanation": "Row 1 is [4, 8, 1], and index 2 inside that row is 1.",
            },
            {
                "id": "svm-ex-3",
                "prompt": "You have 120 house records and each house has 6 features. How many columns does dataset matrix X have?",
                "hint": "Rows = examples, Columns = features.",
                "expected": 6,
                "tolerance": 0.01,
                "explanation": "Each feature is one column, so X has shape (120, 6) and 6 columns.",
            },
        ],
        "intuition_questions": [
            {
                "id": "svm-iq-1",
                "question": "Why do we store 50 training examples as a matrix instead of 50 separate variables?",
                "options": [
                    "So computers can process all rows together with one consistent shape.",
                    "Because Python cannot store lists of numbers.",
                    "Because scalars are always slower than strings.",
                ],
                "correct_index": 0,
                "explanation": "A matrix keeps every example aligned with the exact same feature order so math operations work across the whole table at once.",
            },
            {
                "id": "svm-iq-2",
                "question": "A matrix has shape (3, 4). What does the 3 represent?",
                "options": [
                    "Number of columns",
                    "Number of rows",
                    "Largest value in the matrix",
                ],
                "correct_index": 1,
                "explanation": "Shape is always written as (rows, columns), so 3 is the number of rows.",
            },
        ],
        "prep_guidance": {
            "problem_name": "Matrix Dimensions & Shape Check",
            "tiny_example": "Input: [[1, 2, 3], [4, 5, 6]] -> Output shape: (2, 3)",
            "edge_cases": [
                "Empty list [] has shape (0,).",
                "A matrix with rows of unequal lengths is invalid.",
                "A single row [[1, 2, 3]] has shape (1, 3), not (3,).",
            ],
        },
        "revision_seeds": [
            {
                "id": "rev-svm-recall",
                "card_type": "recall",
                "prompt": "In a dataset matrix X with shape (N, D), what do N and D stand for?",
                "guidance": "N is the number of rows (training examples). D is the number of columns (features).",
            },
            {
                "id": "rev-svm-explain",
                "card_type": "explain",
                "prompt": "Explain in your own words the difference between a scalar, a vector, and a matrix using a real-world example.",
                "guidance": "A scalar is 1 number (e.g. today's temperature). A vector is a list of numbers (e.g. one house's [size, rooms]). A matrix is a table (many houses stacked as rows).",
            },
        ],
    },
    "vector-addition": {
        "topic_id": "vector-addition",
        "title": "Vector Addition",
        "simple_summary": "To add two vectors, add the numbers in the same position one by one.",
        "steps": [
            {
                "step_number": 1,
                "label": "WHAT",
                "title": "What is vector addition?",
                "body": (
                    "Vector addition combines two lists of numbers into one new list of the same length.\n\n"
                    "You pair the first number with the first number, the second with the second, and so on."
                ),
            },
            {
                "step_number": 2,
                "label": "WHY",
                "title": "Why do we need vector addition?",
                "body": (
                    "In machine learning, updates happen to all parameters at the same time.\n\n"
                    "For example, if you have a list of model weights and a list of small nudges, "
                    "vector addition applies every nudge in one clean step."
                ),
            },
            {
                "step_number": 3,
                "label": "ANALOGY",
                "title": "Everyday example: Two-day walking trip",
                "body": (
                    "On Day 1, you walk 3 blocks East and 2 blocks North: [3, 2].\n"
                    "On Day 2, you walk 1 block East and 4 blocks North: [1, 4].\n\n"
                    "Where did you end up in total? Add East steps together (3 + 1 = 4) and North steps together (2 + 4 = 6).\n"
                    "Your total trip vector is [4, 6]."
                ),
            },
            {
                "step_number": 4,
                "label": "VISUAL",
                "title": "Position-by-position pairing",
                "body": (
                    "A = [ 2,  5, -1 ]\n"
                    "B = [ 3, -2,  4 ]\n"
                    "      |   |   |\n"
                    "Sum=[2+3, 5+(-2), -1+4] = [5, 3, 3]"
                ),
                "diagram": {
                    "type": "vector_pair",
                    "a": [2, 5, -1],
                    "b": [3, -2, 4],
                    "result": [5, 3, 3],
                    "operator": "+",
                },
            },
            {
                "step_number": 5,
                "label": "NUMBERS",
                "title": "Small numerical example",
                "body": (
                    "Let A = [1, 4] and B = [6, 2].\n\n"
                    "Position 0: 1 + 6 = 7\n"
                    "Position 1: 4 + 2 = 6\n\n"
                    "Result: A + B = [7, 6]."
                ),
            },
            {
                "step_number": 6,
                "label": "MATHEMATICS",
                "title": "Mathematical formula",
                "body": (
                    "For two vectors a and b of the same length n:\n\n"
                    "c = a + b, where c_i = a_i + b_i for each index i."
                ),
            },
            {
                "step_number": 7,
                "label": "BREAKDOWN",
                "title": "Every symbol explained simply",
                "body": (
                    "• a and b are input vectors that MUST have the same length n.\n"
                    "• i is the position index (0, 1, 2, ...).\n"
                    "• a_i is the i-th number inside vector a.\n"
                    "• c_i is the i-th number inside the new output vector c."
                ),
            },
            {
                "step_number": 8,
                "label": "DRY RUN",
                "title": "Step-by-step dry run",
                "body": (
                    "Let u = [-3, 10, 2] and v = [5, -4, 8].\n\n"
                    "Step 1: Check lengths. len(u) = 3, len(v) = 3. Lengths match!\n"
                    "Step 2: Index 0 -> -3 + 5 = 2.\n"
                    "Step 3: Index 1 -> 10 + (-4) = 6.\n"
                    "Step 4: Index 2 -> 2 + 8 = 10.\n"
                    "Step 5: Return [2, 6, 10]."
                ),
            },
            {
                "step_number": 9,
                "label": "ML CONNECTION",
                "title": "Where ML uses vector addition",
                "body": (
                    "• Residual connections (ResNet & Transformers): output = F(x) + x adds the original vector back to the layer output.\n"
                    "• Positional encoding: adds a position vector to a word embedding vector.\n"
                    "• Weight updates: w_new = w_old + step_vector updates every weight together."
                ),
            },
            {
                "step_number": 10,
                "label": "IMPLEMENTATION THINKING",
                "title": "Logical steps to implement",
                "body": (
                    "1. Check if len(a) == len(b). If not, raise an error because sizes do not match.\n"
                    "2. Create an empty output list.\n"
                    "3. Loop i from 0 to len(a) - 1.\n"
                    "4. Add a[i] + b[i] and append the sum to the output list.\n"
                    "5. Return the new output list (never overwrite input unless intended)."
                ),
            },
        ],
        "common_mistakes": [
            {
                "mistake": "Adding vectors of different lengths",
                "why_it_happens": "Forgetting to check len(a) == len(b) first; zip() in Python silently stops at the shorter vector!",
                "fix": "Always check lengths explicitly before looping or zipping.",
            },
            {
                "mistake": "Concatenating lists instead of adding numbers",
                "why_it_happens": "In plain Python, [1, 2] + [3, 4] joins lists into [1, 2, 3, 4]!",
                "fix": "Add element by element in a loop or use NumPy arrays.",
            },
        ],
        "numerical_exercises": [
            {
                "id": "va-ex-1",
                "prompt": "If A = [3, 7, 1] and B = [2, -4, 5], what is the SECOND number (index 1) of A + B?",
                "hint": "Add the second number of A (7) and the second number of B (-4).",
                "expected": 3,
                "tolerance": 0.01,
                "explanation": "7 + (-4) = 3.",
            },
            {
                "id": "va-ex-2",
                "prompt": "A weight vector is [0.5, -0.2] and the update nudge is [0.1, 0.4]. What is the first weight after addition?",
                "hint": "Add 0.5 + 0.1.",
                "expected": 0.6,
                "tolerance": 0.01,
                "explanation": "0.5 + 0.1 = 0.6.",
            },
        ],
        "intuition_questions": [
            {
                "id": "va-iq-1",
                "question": "Why does Python's built-in `[1, 2] + [3, 4]` NOT perform vector addition?",
                "options": [
                    "Python lists join together into `[1, 2, 3, 4]` instead of adding matching positions.",
                    "Python lists cannot hold integers.",
                    "Vector addition only works on 3D vectors.",
                ],
                "correct_index": 0,
                "explanation": "For Python lists, `+` means concatenation. You must add matching positions index by index.",
            },
            {
                "id": "va-iq-2",
                "question": "Can you add a vector of length 3 and a vector of length 4?",
                "options": [
                    "Yes, by dropping the 4th item.",
                    "No, the lengths must match so every number has a partner.",
                    "Yes, the result has length 7.",
                ],
                "correct_index": 1,
                "explanation": "Standard vector addition requires identical lengths because each position pairs with the same position.",
            },
        ],
        "prep_guidance": {
            "problem_name": "Element-wise Vector Addition",
            "tiny_example": "a = [2, 3], b = [4, 1] -> [6, 4]",
            "edge_cases": [
                "Vectors with different lengths must raise a clear error.",
                "Empty vectors [] + [] should return [].",
                "Negative and decimal numbers must work cleanly.",
            ],
        },
        "revision_seeds": [
            {
                "id": "rev-va-recall",
                "card_type": "recall",
                "prompt": "What is the main bug if you use Python `zip(a, b)` for vector addition without checking lengths first?",
                "guidance": "`zip` silently ignores extra elements in the longer vector instead of raising a shape mismatch error.",
            },
            {
                "id": "rev-va-num",
                "card_type": "numerical",
                "prompt": "Compute [4, -1, 2] + [-2, 5, 3] by hand.",
                "guidance": "[4 + (-2), -1 + 5, 2 + 3] = [2, 4, 5].",
            },
        ],
    },
    "dot-product": {
        "topic_id": "dot-product",
        "title": "Dot Product",
        "simple_summary": "Multiply matching numbers from two lists, then add all the products into one single number.",
        "steps": [
            {
                "step_number": 1,
                "label": "WHAT",
                "title": "What is a dot product?",
                "body": (
                    "Start with two vectors — remember, two vectors are simply lists of numbers of the same length.\n\n"
                    "The dot product pairs each number in the first list with the matching number in the second list, "
                    "multiplies each pair, and adds all results together into one single scalar number."
                ),
            },
            {
                "step_number": 2,
                "label": "WHY",
                "title": "Why was dot product introduced?",
                "body": (
                    "We often need one single score that tells us how strongly two lists agree or how much one feature mix matters.\n\n"
                    "For example: you have a list of house features and a list of importance weights. "
                    "You need one combined price score. The dot product turns two lists into that single score."
                ),
            },
            {
                "step_number": 3,
                "label": "ANALOGY",
                "title": "Everyday example: Shopping cart total",
                "body": (
                    "Imagine your shopping quantities are [2 apples, 3 bananas].\n"
                    "The store prices are [4 dollars per apple, 5 dollars per banana].\n\n"
                    "How much is your bill?\n"
                    "Apples: 2 × 4 = 8 dollars.\n"
                    "Bananas: 3 × 5 = 15 dollars.\n"
                    "Total bill: 8 + 15 = 23 dollars.\n\n"
                    "You just computed the dot product of quantities and prices!"
                ),
            },
            {
                "step_number": 4,
                "label": "VISUAL",
                "title": "Pair, multiply, then add",
                "body": (
                    "A = [ 2,  3 ]\n"
                    "B = [ 4,  5 ]\n"
                    "      ×   ×\n"
                    "    [ 8, 15 ]  --->  8 + 15 = 23"
                ),
                "diagram": {
                    "type": "vector_pair",
                    "a": [2, 3],
                    "b": [4, 5],
                    "products": [8, 15],
                    "result": 23,
                    "operator": "·",
                },
            },
            {
                "step_number": 5,
                "label": "NUMBERS",
                "title": "Work through the numbers first",
                "body": (
                    "Take A = [2, 3] and B = [4, 5].\n\n"
                    "Step 1 — Multiply corresponding values:\n"
                    "2 × 4 = 8\n"
                    "3 × 5 = 15\n\n"
                    "Step 2 — Add the results:\n"
                    "8 + 15 = 23\n\n"
                    "Notice what the sign means too:\n"
                    "• Positive dot product: vectors lean in a similar direction.\n"
                    "• Zero dot product: vectors are perpendicular (90 degrees apart, no shared direction).\n"
                    "• Negative dot product: vectors point in opposite directions."
                ),
            },
            {
                "step_number": 6,
                "label": "MATHEMATICS",
                "title": "Now look at the mathematical formula",
                "body": (
                    "Once the steps make sense, here is the compact math formula:\n\n"
                    "a · b = a₁b₁ + a₂b₂ + ... + aₙbₙ\n\n"
                    "Or written with a sum sign:\n"
                    "a · b = Σ (aᵢ × bᵢ) for i = 1 to n"
                ),
            },
            {
                "step_number": 7,
                "label": "BREAKDOWN",
                "title": "Every symbol explained simply",
                "body": (
                    "• a and b are two vectors of the same length n.\n"
                    "• · (the middle dot) is the dot product symbol.\n"
                    "• aᵢ is the i-th number in vector a.\n"
                    "• bᵢ is the i-th number in vector b.\n"
                    "• Σ (capital Sigma) simply means 'add all of these products together'."
                ),
            },
            {
                "step_number": 8,
                "label": "DRY RUN",
                "title": "Step-by-step dry run with 3 numbers",
                "body": (
                    "Compute A · B for A = [1, -2, 3] and B = [4, 5, 2].\n\n"
                    "Start with total = 0.\n"
                    "Index 0: 1 × 4 = 4.   total = 0 + 4 = 4.\n"
                    "Index 1: (-2) × 5 = -10.  total = 4 + (-10) = -6.\n"
                    "Index 2: 3 × 2 = 6.   total = -6 + 6 = 0.\n\n"
                    "Final answer: 0! These two vectors are perpendicular."
                ),
            },
            {
                "step_number": 9,
                "label": "ML CONNECTION",
                "title": "Where ML uses the dot product",
                "body": (
                    "The dot product is the single most common calculation in machine learning:\n\n"
                    "• Linear regression: prediction = w · x + b.\n"
                    "• Neural networks: every single neuron computes weights · inputs + bias.\n"
                    "• Attention in Transformers: query · key measures how much one word should pay attention to another word."
                ),
            },
            {
                "step_number": 10,
                "label": "IMPLEMENTATION THINKING",
                "title": "Logical steps to implement",
                "body": (
                    "1. Check that len(a) == len(b). If they differ, raise an error.\n"
                    "2. Create a variable `total = 0.0`.\n"
                    "3. Loop i from 0 to len(a) - 1.\n"
                    "4. Multiply `a[i] * b[i]` and add it to `total`.\n"
                    "5. Return `total` (a single number, NOT a list!)."
                ),
            },
        ],
        "common_mistakes": [
            {
                "mistake": "Returning a list instead of a single sum",
                "why_it_happens": "Confusing element-wise multiplication `[2*4, 3*5] = [8, 15]` with the dot product `8 + 15 = 23`.",
                "fix": "Remember: dot product ALWAYS sums the products into one single scalar number.",
            },
            {
                "mistake": "Initializing total inside the loop",
                "why_it_happens": "Setting `total = 0` inside `for i in ...` resets the running sum on every iteration.",
                "fix": "Always set `total = 0` BEFORE the loop starts.",
            },
            {
                "mistake": "Skipping length validation",
                "why_it_happens": "Assuming inputs always match size.",
                "fix": "Check `if len(a) != len(b)` at the top of your function.",
            },
        ],
        "numerical_exercises": [
            {
                "id": "dp-ex-1",
                "prompt": "Compute the dot product of A = [2, 3] and B = [4, 5].",
                "hint": "Multiply 2×4 and 3×5, then add them.",
                "expected": 23,
                "tolerance": 0.01,
                "explanation": "2×4 = 8, 3×5 = 15, and 8 + 15 = 23.",
            },
            {
                "id": "dp-ex-2",
                "prompt": "Compute the dot product of u = [1, -3, 2] and v = [4, 2, 5].",
                "hint": "(1×4) + (-3×2) + (2×5).",
                "expected": 8,
                "tolerance": 0.01,
                "explanation": "4 + (-6) + 10 = 8.",
            },
            {
                "id": "dp-ex-3",
                "prompt": "What is the dot product of [2, 0] and [0, 9]?",
                "hint": "Multiply matching positions: 2×0 + 0×9.",
                "expected": 0,
                "tolerance": 0.01,
                "explanation": "0 + 0 = 0. These vectors are perpendicular.",
            },
        ],
        "intuition_questions": [
            {
                "id": "dp-iq-1",
                "question": "If the dot product of two non-zero vectors is 0, what does that tell you?",
                "options": [
                    "The vectors point in the exact same direction.",
                    "The vectors are perpendicular (90 degrees apart).",
                    "One vector is much longer than the other.",
                ],
                "correct_index": 1,
                "explanation": "A dot product of 0 means there is zero shared direction — the vectors meet at a 90-degree angle.",
            },
            {
                "id": "dp-iq-2",
                "question": "What kind of output does a dot product of two length-5 vectors return?",
                "options": [
                    "A vector of length 5",
                    "A 5 × 5 matrix",
                    "A single scalar number",
                ],
                "correct_index": 2,
                "explanation": "You multiply 5 pairs and add them all together, producing 1 single scalar number.",
            },
        ],
        "prep_guidance": {
            "problem_name": "Dot Product Implementation",
            "tiny_example": "a = [2, 3], b = [4, 5] -> 23",
            "edge_cases": [
                "Different vector lengths must raise an error.",
                "Empty vectors [] · [] return 0.0.",
                "Negative numbers can cancel out positive products to give 0 or negative results.",
            ],
        },
        "revision_seeds": [
            {
                "id": "rev-dp-recall",
                "card_type": "recall",
                "prompt": "What are the two steps to calculate a dot product?",
                "guidance": "1) Multiply numbers at matching positions. 2) Add all those products together into one number.",
            },
            {
                "id": "rev-dp-num",
                "card_type": "numerical",
                "prompt": "Find the dot product of [3, -1, 4] and [2, 5, 1].",
                "guidance": "3×2 + (-1)×5 + 4×1 = 6 - 5 + 4 = 5.",
            },
        ],
    },
    "vector-magnitude": {
        "topic_id": "vector-magnitude",
        "title": "Vector Magnitude",
        "simple_summary": "Vector magnitude is the straight-line length of a vector from the origin.",
        "steps": [
            {
                "step_number": 1,
                "label": "WHAT",
                "title": "What is vector magnitude?",
                "body": (
                    "Magnitude means length or size.\n\n"
                    "If a vector is an arrow starting at (0, 0) and ending at (3, 4), "
                    "its magnitude is the exact length of that arrow."
                ),
            },
            {
                "step_number": 2,
                "label": "WHY",
                "title": "Why do we need vector magnitude?",
                "body": (
                    "Sometimes a vector has big numbers just because a document is long or a feature uses big units.\n\n"
                    "If we want to measure how big a vector is — or shrink it down to length 1 so we only compare direction — "
                    "we first need to know its length."
                ),
            },
            {
                "step_number": 3,
                "label": "ANALOGY",
                "title": "Everyday example: Walking across a park",
                "body": (
                    "Suppose you walk 3 blocks East and 4 blocks North.\n\n"
                    "You walked 3 + 4 = 7 blocks along the streets. "
                    "But if a bird flies straight from your start to your end, the straight-line distance is shorter: 5 blocks!\n\n"
                    "That straight-line distance (5) is the vector's magnitude."
                ),
            },
            {
                "step_number": 4,
                "label": "VISUAL",
                "title": "Right triangle picture",
                "body": (
                    "Horizontal = 3, Vertical = 4\n"
                    "Straight arrow length = sqrt(3² + 4²) = sqrt(9 + 16) = sqrt(25) = 5."
                ),
                "diagram": {
                    "type": "triangle",
                    "x": 3,
                    "y": 4,
                    "hypotenuse": 5,
                },
            },
            {
                "step_number": 5,
                "label": "NUMBERS",
                "title": "Small numerical example",
                "body": (
                    "Let v = [3, 4].\n\n"
                    "Step 1: Square each number (this also makes negative numbers positive): 3² = 9, 4² = 16.\n"
                    "Step 2: Add the squares: 9 + 16 = 25.\n"
                    "Step 3: Take the square root: √25 = 5.\n\n"
                    "What if v = [-3, 4]? (-3)² = 9, 4² = 16, √25 = 5. Length is never negative!"
                ),
            },
            {
                "step_number": 6,
                "label": "MATHEMATICS",
                "title": "Mathematical formula (L2 Norm)",
                "body": (
                    "The magnitude (also called the L2 norm) of vector v is written as ||v||:\n\n"
                    "||v|| = √(v₁² + v₂² + ... + vₙ²)"
                ),
            },
            {
                "step_number": 7,
                "label": "BREAKDOWN",
                "title": "Every symbol explained simply",
                "body": (
                    "• ||v|| (double vertical bars) means the length (magnitude) of vector v.\n"
                    "• vᵢ² means square the i-th number in v (multiply it by itself).\n"
                    "• √ means take the square root at the end to bring the unit back to normal length."
                ),
            },
            {
                "step_number": 8,
                "label": "DRY RUN",
                "title": "Step-by-step dry run",
                "body": (
                    "Find the magnitude of v = [1, 2, 2].\n\n"
                    "Step 1: Square each entry -> 1² = 1, 2² = 4, 2² = 4.\n"
                    "Step 2: Sum the squares -> 1 + 4 + 4 = 9.\n"
                    "Step 3: Square root -> √9 = 3.\n\n"
                    "The length of [1, 2, 2] is 3."
                ),
            },
            {
                "step_number": 9,
                "label": "ML CONNECTION",
                "title": "Where ML uses vector magnitude",
                "body": (
                    "• Cosine similarity divides by the magnitudes of both vectors.\n"
                    "• L2 Regularization adds ||w||² to the loss to stop weights from growing huge.\n"
                    "• Gradient clipping shrinks a gradient vector if its magnitude gets too large."
                ),
            },
            {
                "step_number": 10,
                "label": "IMPLEMENTATION THINKING",
                "title": "Logical steps to implement",
                "body": (
                    "1. Start `sum_sq = 0.0`.\n"
                    "2. Loop over each number `x` in the vector.\n"
                    "3. Add `x * x` to `sum_sq`.\n"
                    "4. Return `math.sqrt(sum_sq)`.\n"
                    "5. Note: Empty vector [] has magnitude 0.0."
                ),
            },
        ],
        "common_mistakes": [
            {
                "mistake": "Forgetting the final square root",
                "why_it_happens": "Stopping after `sum(x*x)` gives the squared magnitude, not the true length.",
                "fix": "Always take `sqrt` at the end unless the formula explicitly asks for squared norm.",
            },
            {
                "mistake": "Simply adding the numbers without squaring",
                "why_it_happens": "In `[3, -3]`, adding gives `0`, even though the arrow is NOT zero length!",
                "fix": "Squaring makes every term positive so opposing directions cannot cancel out.",
            },
        ],
        "numerical_exercises": [
            {
                "id": "vm-ex-1",
                "prompt": "What is the magnitude of v = [6, 8]?",
                "hint": "6² + 8² = 36 + 64 = 100. Then take √100.",
                "expected": 10,
                "tolerance": 0.01,
                "explanation": "√(36 + 64) = √100 = 10.",
            },
            {
                "id": "vm-ex-2",
                "prompt": "What is the magnitude of v = [2, -1, 2]?",
                "hint": "2² + (-1)² + 2² = 4 + 1 + 4.",
                "expected": 3,
                "tolerance": 0.01,
                "explanation": "√(4 + 1 + 4) = √9 = 3.",
            },
        ],
        "intuition_questions": [
            {
                "id": "vm-iq-1",
                "question": "Why do we square each number before adding them when computing magnitude?",
                "options": [
                    "So negative numbers become positive and lengths follow right-triangle geometry.",
                    "Because computers cannot add negative numbers.",
                    "To make the answer larger than 100.",
                ],
                "correct_index": 0,
                "explanation": "Squaring removes negative signs and follows the Pythagorean theorem (a² + b² = c²).",
            },
            {
                "id": "vm-iq-2",
                "question": "Can a vector with non-zero numbers ever have a magnitude of 0?",
                "options": [
                    "Yes, if half the numbers are negative.",
                    "No, because squares of non-zero numbers are always positive.",
                    "Yes, if the vector has length 2.",
                ],
                "correct_index": 1,
                "explanation": "Any non-zero value squared is > 0, so the sum of squares and its square root must be > 0.",
            },
        ],
        "prep_guidance": {
            "problem_name": "Vector L2 Magnitude",
            "tiny_example": "v = [3, 4] -> 5.0",
            "edge_cases": [
                "Zero vector [0, 0, 0] has magnitude 0.0.",
                "Negative entries like [-3, -4] still give positive length 5.0.",
            ],
        },
        "revision_seeds": [
            {
                "id": "rev-vm-recall",
                "card_type": "recall",
                "prompt": "What are the three steps to compute the L2 magnitude of a vector?",
                "guidance": "1) Square each element. 2) Add the squares together. 3) Take the square root.",
            },
        ],
    },
    "cosine-similarity": {
        "topic_id": "cosine-similarity",
        "title": "Cosine Similarity",
        "simple_summary": "Cosine similarity compares the direction of two vectors from -1 to +1, ignoring how big they are.",
        "steps": [
            {
                "step_number": 1,
                "label": "WHAT",
                "title": "What is cosine similarity?",
                "body": (
                    "Cosine similarity is a score between -1 and +1 that tells you if two vectors point in the same direction.\n\n"
                    "• +1 means exact same direction.\n"
                    "• 0 means perpendicular (unrelated directions).\n"
                    "• -1 means exact opposite directions."
                ),
            },
            {
                "step_number": 2,
                "label": "WHY",
                "title": "Why isn't dot product alone enough?",
                "body": (
                    "Suppose Article A has 100 words and repeats 'cat' 2 times.\n"
                    "Article B is a 10,000-word book about cats and repeats 'cat' 200 times.\n\n"
                    "Because Article B has much larger counts, its raw dot product is huge even if the topic mix is identical!\n"
                    "Cosine similarity divides by both lengths so short and long vectors can be compared fairly."
                ),
            },
            {
                "step_number": 3,
                "label": "ANALOGY",
                "title": "Everyday example: Two flashlights",
                "body": (
                    "Imagine two people holding flashlights in a dark room.\n\n"
                    "One flashlight is tiny and dim. The other is huge and bright.\n"
                    "Cosine similarity ignores how bright the flashlights are. "
                    "It only asks: are both beams pointing at the same spot on the wall?"
                ),
            },
            {
                "step_number": 4,
                "label": "VISUAL",
                "title": "Angle matters, length does not",
                "body": (
                    "A = [1, 1] (short arrow at 45°)\n"
                    "B = [5, 5] (long arrow at 45°)\n"
                    "Angle between A and B is 0°, so cosine similarity = 1.0!"
                ),
                "diagram": {
                    "type": "angle",
                    "a": [1, 1],
                    "b": [5, 5],
                    "similarity": 1.0,
                },
            },
            {
                "step_number": 5,
                "label": "NUMBERS",
                "title": "Small numerical example",
                "body": (
                    "Let A = [3, 4] and B = [6, 8] (Notice B is just 2 × A!).\n\n"
                    "1. Dot product: 3×6 + 4×8 = 18 + 32 = 50.\n"
                    "2. Length of A: √(3² + 4²) = √25 = 5.\n"
                    "3. Length of B: √(6² + 8²) = √100 = 10.\n"
                    "4. Divide dot product by (length A × length B):\n"
                    "   50 / (5 × 10) = 50 / 50 = 1.0.\n\n"
                    "Even though B is twice as big as A, cosine similarity is 1.0 because they point the same way."
                ),
            },
            {
                "step_number": 6,
                "label": "MATHEMATICS",
                "title": "Mathematical formula",
                "body": (
                    "cos_sim(a, b) = (a · b) / (||a|| × ||b||)"
                ),
            },
            {
                "step_number": 7,
                "label": "BREAKDOWN",
                "title": "Every symbol explained simply",
                "body": (
                    "• a · b is the dot product of vectors a and b.\n"
                    "• ||a|| is the magnitude (length) of vector a.\n"
                    "• ||b|| is the magnitude (length) of vector b.\n"
                    "• Dividing by ||a|| × ||b|| cancels out the sizes of both vectors."
                ),
            },
            {
                "step_number": 8,
                "label": "DRY RUN",
                "title": "Step-by-step dry run",
                "body": (
                    "Compare A = [1, 0] and B = [1, 1].\n\n"
                    "Step 1: Dot product -> 1×1 + 0×1 = 1.\n"
                    "Step 2: ||A|| -> √(1² + 0²) = 1.\n"
                    "Step 3: ||B|| -> √(1² + 1²) = √2 ≈ 1.414.\n"
                    "Step 4: Multiply lengths -> 1 × 1.414 = 1.414.\n"
                    "Step 5: Divide -> 1 / 1.414 ≈ 0.707.\n\n"
                    "Since 0.707 is close to 1, they point in a fairly similar direction (45° apart)."
                ),
            },
            {
                "step_number": 9,
                "label": "ML CONNECTION",
                "title": "Where ML uses cosine similarity",
                "body": (
                    "• RAG & Vector Search: finding document chunks whose embeddings best match a user's question.\n"
                    "• Recommendation systems: finding movies or songs with similar taste vectors.\n"
                    "• Word & sentence embeddings: measuring semantic similarity between words."
                ),
            },
            {
                "step_number": 10,
                "label": "IMPLEMENTATION THINKING",
                "title": "Logical steps to implement",
                "body": (
                    "1. Check that len(a) == len(b).\n"
                    "2. Compute dot = dot_product(a, b).\n"
                    "3. Compute norm_a = magnitude(a) and norm_b = magnitude(b).\n"
                    "4. CRITICAL EDGE CASE: If norm_a == 0 or norm_b == 0, do NOT divide by zero! Return 0.0 (or handle per spec).\n"
                    "5. Otherwise return dot / (norm_a * norm_b)."
                ),
            },
        ],
        "common_mistakes": [
            {
                "mistake": "Dividing by zero when a vector is all zeros",
                "why_it_happens": "A zero vector [0, 0] has magnitude 0, causing ZeroDivisionError or NaN.",
                "fix": "Always check `if norm_a == 0 or norm_b == 0: return 0.0` before dividing.",
            },
            {
                "mistake": "Adding ||a|| + ||b|| instead of multiplying ||a|| * ||b||",
                "why_it_happens": "Careless formula reading.",
                "fix": "Remember you normalize a by ||a|| AND b by ||b||, so denominators multiply: ||a|| × ||b||.",
            },
        ],
        "numerical_exercises": [
            {
                "id": "cs-ex-1",
                "prompt": "Find cosine similarity between A = [2, 0] and B = [0, 5].",
                "hint": "First find the dot product 2×0 + 0×5.",
                "expected": 0,
                "tolerance": 0.01,
                "explanation": "Dot product is 0, and 0 / (2 × 5) = 0.",
            },
            {
                "id": "cs-ex-2",
                "prompt": "Find cosine similarity between A = [1, 2] and B = [-2, -4].",
                "hint": "Notice B = -2 × A (exact opposite direction).",
                "expected": -1,
                "tolerance": 0.01,
                "explanation": "Dot product = -2 + -8 = -10. ||A|| = √5, ||B|| = 2√5, product = 10. -10 / 10 = -1.",
            },
        ],
        "intuition_questions": [
            {
                "id": "cs-iq-1",
                "question": "If you multiply every number in vector A by 10, what happens to its cosine similarity with vector B?",
                "options": [
                    "It becomes 10 times bigger.",
                    "It stays the exact same.",
                    "It drops to 0.",
                ],
                "correct_index": 1,
                "explanation": "Scaling A by 10 multiplies both the numerator (dot product) and denominator (||A||) by 10, so they cancel out.",
            },
            {
                "id": "cs-iq-2",
                "question": "Which value is impossible for cosine similarity?",
                "options": [
                    "-0.8",
                    "0.0",
                    "1.5",
                ],
                "correct_index": 2,
                "explanation": "Cosine similarity is always between -1 and +1.",
            },
        ],
        "prep_guidance": {
            "problem_name": "Cosine Similarity",
            "tiny_example": "a = [3, 4], b = [6, 8] -> 1.0",
            "edge_cases": [
                "Zero vector [0, 0] has norm 0 -> guard against division by zero.",
                "Mismatched vector lengths should raise ValueError.",
                "Floating-point rounding can sometimes yield 1.0000000000000002; clamping to [-1, 1] is clean.",
            ],
        },
        "revision_seeds": [
            {
                "id": "rev-cs-recall",
                "card_type": "recall",
                "prompt": "Why does cosine similarity divide the dot product by ||a|| × ||b||?",
                "guidance": "Dividing by both vector lengths removes size differences so we measure only the angle (direction) between the two vectors.",
            },
            {
                "id": "rev-cs-mistake",
                "card_type": "mistake",
                "prompt": "What edge case breaks cosine similarity if one input vector is [0, 0, 0]?",
                "guidance": "Its magnitude is 0, which causes division by zero unless you explicitly return 0.0 when either norm is 0.",
            },
        ],
    },
}
