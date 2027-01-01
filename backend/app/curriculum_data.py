"""Structured 8-Stage ML GYM curriculum catalog and prerequisite graph."""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(frozen=True)
class TopicSpec:
    id: str
    stage_id: str
    order: int
    title: str
    short_goal: str
    prerequisites: tuple[str, ...]
    learning_objectives: tuple[str, ...]
    authored: bool = False
    tensortonic_title: str | None = None
    tensortonic_url: str | None = None
    visual_lab_id: str | None = None


@dataclass(frozen=True)
class StageSpec:
    id: str
    number: int
    title: str
    subtitle: str
    prerequisites: tuple[str, ...]
    learning_objectives: tuple[str, ...]
    mastery_requirement: str


STAGES: tuple[StageSpec, ...] = (
    StageSpec(
        id="stage-1",
        number=1,
        title="Mathematical Foundations",
        subtitle="Build clear number-level intuition for vectors, matrices, statistics, and change.",
        prerequisites=(),
        learning_objectives=(
            "Picture scalars, vectors, and matrices as simple containers of numbers.",
            "Compute vector addition, dot product, magnitude, and cosine similarity by hand.",
            "Explain mean, variance, probability, and derivatives without memorizing blind rules.",
        ),
        mastery_requirement="Pass intuition checks, dry runs, and problem prep for core topics before moving to NumPy.",
    ),
    StageSpec(
        id="stage-2",
        number=2,
        title="NumPy and Numerical Computing",
        subtitle="Turn vector and matrix math into fast, bug-free array thinking.",
        prerequisites=("stage-1",),
        learning_objectives=(
            "Track array shapes at every step before writing a single line of code.",
            "Use broadcasting and vectorization instead of slow Python loops.",
            "Prevent overflow and underflow with numerical stability tricks.",
        ),
        mastery_requirement="Predict output shapes accurately and decompose array operations cleanly.",
    ),
    StageSpec(
        id="stage-3",
        number=3,
        title="Data Preprocessing and Statistics",
        subtitle="Clean raw data, scale numbers fairly, and avoid data leakage.",
        prerequisites=("stage-1", "stage-2"),
        learning_objectives=(
            "Handle missing values and outliers thoughtfully.",
            "Choose between standardization and min-max normalization with clear reasons.",
            "Split data into train and test sets safely.",
        ),
        mastery_requirement="Explain why scaling changes gradient descent and complete preprocessing preps.",
    ),
    StageSpec(
        id="stage-4",
        number=4,
        title="Classical Machine Learning",
        subtitle="Understand and decompose core prediction, classification, and clustering algorithms.",
        prerequisites=("stage-1", "stage-3"),
        learning_objectives=(
            "Explain how models make predictions and measure error with loss functions.",
            "Trace gradient descent, sigmoid, softmax, and decision boundaries step by step.",
            "Diagnose overfitting, underfitting, and regularization trade-offs.",
        ),
        mastery_requirement="Independently write pseudocode and solve linked TensorTonic classical ML problems.",
    ),
    StageSpec(
        id="stage-5",
        number=5,
        title="Optimization and Deep Learning",
        subtitle="Follow how signals flow forward and gradients flow backward in neural networks.",
        prerequisites=("stage-4",),
        learning_objectives=(
            "Trace forward propagation and backpropagation through small computational graphs.",
            "Compare SGD, Momentum, and Adam on curved loss surfaces.",
            "Understand initialization, dropout, and batch normalization.",
        ),
        mastery_requirement="Hand-compute gradients for a 2-layer network and trace optimizer updates.",
    ),
    StageSpec(
        id="stage-6",
        number=6,
        title="Computer Vision",
        subtitle="Learn how sliding kernels and deep visual models read pixels.",
        prerequisites=("stage-5",),
        learning_objectives=(
            "Represent images as height × width × channel number grids.",
            "Calculate convolution output shapes using kernel size, padding, and stride.",
            "Compare CNNs, ResNets, and Vision Transformers.",
        ),
        mastery_requirement="Compute 2D convolution output values and shapes by hand.",
    ),
    StageSpec(
        id="stage-7",
        number=7,
        title="NLP and Transformers",
        subtitle="See how text becomes tokens, embeddings, attention weights, and transformers.",
        prerequisites=("stage-5",),
        learning_objectives=(
            "Turn text into tokens, IDs, and embedding vectors.",
            "Calculate attention scores with dot products and softmax.",
            "Contrast encoder-style (BERT) and decoder-style (GPT) architectures.",
        ),
        mastery_requirement="Dry-run scaled dot-product attention on a tiny 2-token example.",
    ),
    StageSpec(
        id="stage-8",
        number=8,
        title="Applied AI Engineering",
        subtitle="Ship reliable, evaluated, and observable AI systems into real products.",
        prerequisites=("stage-4", "stage-7"),
        learning_objectives=(
            "Evaluate models cleanly with cross-validation and proper metrics.",
            "Serve models via FastAPI and build Retrieval-Augmented Generation (RAG) pipelines.",
            "Design and evaluate reliable AI agents.",
        ),
        mastery_requirement="Design an end-to-end evaluation and serving plan for a real ML/LLM system.",
    ),
)


TOPICS: tuple[TopicSpec, ...] = (
    # STAGE 1: Mathematical Foundations (20 topics)
    TopicSpec(
        id="scalars-vectors-matrices",
        stage_id="stage-1",
        order=1,
        title="Scalars, Vectors and Matrices",
        short_goal="Understand single numbers, lists of numbers, and tables of numbers.",
        prerequisites=(),
        learning_objectives=(
            "Tell apart a scalar, a vector, and a matrix using everyday examples.",
            "Read the shape (rows × columns) of any vector or matrix.",
            "Explain how datasets in ML map directly to vectors and matrices.",
        ),
        authored=True,
        tensortonic_title="Matrix Dimensions & Shape Check",
        tensortonic_url="https://www.tensortonic.com/problems",
        visual_lab_id="vector-addition",
    ),
    TopicSpec(
        id="vector-addition",
        stage_id="stage-1",
        order=2,
        title="Vector Addition",
        short_goal="Combine two lists of numbers position by position.",
        prerequisites=("scalars-vectors-matrices",),
        learning_objectives=(
            "Add two vectors of the same length step by step.",
            "Picture vector addition as walking two trips end-to-end.",
            "Spot when two vectors cannot be added because their sizes differ.",
        ),
        authored=True,
        visual_lab_id="vector-addition",
    ),
    TopicSpec(
        id="dot-product",
        stage_id="stage-1",
        order=3,
        title="Dot Product",
        short_goal="Multiply matching numbers and add them up to measure agreement.",
        prerequisites=("vector-addition",),
        learning_objectives=(
            "Compute the dot product of two vectors without looking at a formula sheet.",
            "Explain why positive, zero, and negative dot products mean different directions.",
            "Connect dot product to weighted scores and neuron inputs in ML.",
        ),
        authored=True,
        tensortonic_title="Dot Product Implementation",
        tensortonic_url="https://www.tensortonic.com/problems",
        visual_lab_id="dot-product",
    ),
    TopicSpec(
        id="vector-magnitude",
        stage_id="stage-1",
        order=4,
        title="Vector Magnitude",
        short_goal="Measure the true length of a vector using right-triangle math.",
        prerequisites=("dot-product",),
        learning_objectives=(
            "Calculate the L2 length (magnitude) of a 2D or 3D vector by hand.",
            "Explain why squaring removes negative signs before summing.",
            "Understand how magnitude relates to vector normalization.",
        ),
        authored=True,
        visual_lab_id="vector-projection",
    ),
    TopicSpec(
        id="vector-normalization",
        stage_id="stage-1",
        order=5,
        title="Vector Normalization",
        short_goal="Shrink or stretch any vector so its length becomes 1.",
        prerequisites=("vector-magnitude",),
        learning_objectives=(
            "Divide a vector by its length to create a unit vector.",
            "Explain why keeping direction while removing length helps compare items fairly.",
        ),
        authored=False,
    ),
    TopicSpec(
        id="cosine-similarity",
        stage_id="stage-1",
        order=6,
        title="Cosine Similarity",
        short_goal="Measure how similar two vectors point, ignoring their sizes.",
        prerequisites=("dot-product", "vector-magnitude"),
        learning_objectives=(
            "Compute cosine similarity using dot product and vector lengths.",
            "Explain why cosine similarity works well for text and embeddings.",
            "Handle the zero-vector edge case safely.",
        ),
        authored=True,
        tensortonic_title="Cosine Similarity",
        tensortonic_url="https://www.tensortonic.com/problems",
        visual_lab_id="cosine-similarity",
    ),
    TopicSpec(
        id="matrix-transpose",
        stage_id="stage-1",
        order=7,
        title="Matrix Transpose",
        short_goal="Flip rows into columns and columns into rows.",
        prerequisites=("scalars-vectors-matrices",),
        learning_objectives=(
            "Predict the new shape after transposing an m × n matrix.",
            "Trace how element (i, j) moves to (j, i).",
            "Explain why transpose is needed to align shapes in dot products.",
        ),
        authored=True,
        tensortonic_title="Matrix Transpose",
        tensortonic_url="https://www.tensortonic.com/problems",
        visual_lab_id="matrix-multiplication",
    ),
    TopicSpec(
        id="matrix-multiplication",
        stage_id="stage-1",
        order=8,
        title="Matrix Multiplication",
        short_goal="Take many dot products at once between rows and columns.",
        prerequisites=("dot-product", "matrix-transpose"),
        learning_objectives=(
            "Check whether two matrices can be multiplied using inner dimensions.",
            "Compute each cell of the output matrix as one row-by-column dot product.",
            "Explain why matrix multiplication is the heart of neural network layers.",
        ),
        authored=True,
        tensortonic_title="Matrix Multiplication",
        tensortonic_url="https://www.tensortonic.com/problems",
        visual_lab_id="matrix-multiplication",
    ),
    TopicSpec(
        id="mean-and-variance",
        stage_id="stage-1",
        order=9,
        title="Mean and Variance",
        short_goal="Find the center of a group of numbers and how spread out they are.",
        prerequisites=("scalars-vectors-matrices",),
        learning_objectives=(
            "Calculate the mean (average) and variance step by step.",
            "Explain why distances from the mean are squared in variance.",
            "Connect mean and variance to feature scaling and model evaluation.",
        ),
        authored=True,
        visual_lab_id="mean-variance",
    ),
    TopicSpec(
        id="median",
        stage_id="stage-1",
        order=10,
        title="Median",
        short_goal="Find the true middle value when extreme numbers skew the average.",
        prerequisites=("mean-and-variance",),
        learning_objectives=(
            "Find the median of odd and even-length sorted lists.",
            "Know when median tells a truer story than the mean.",
        ),
        authored=False,
    ),
    TopicSpec(
        id="standard-deviation",
        stage_id="stage-1",
        order=11,
        title="Standard Deviation",
        short_goal="Bring variance back into the original unit of your numbers.",
        prerequisites=("mean-and-variance",),
        learning_objectives=(
            "Take the square root of variance and interpret it in plain words.",
            "Compare two datasets with the same mean but different standard deviations.",
        ),
        authored=False,
    ),
    TopicSpec(
        id="probability",
        stage_id="stage-1",
        order=12,
        title="Probability",
        short_goal="Measure how likely an event is on a scale from 0 to 1.",
        prerequisites=("mean-and-variance",),
        learning_objectives=(
            "Calculate basic event probabilities and understand why probabilities sum to 1.",
            "Connect probabilities to classifier predictions.",
        ),
        authored=False,
        visual_lab_id="probability-distributions",
    ),
    TopicSpec(
        id="covariance",
        stage_id="stage-1",
        order=13,
        title="Covariance",
        short_goal="Check if two features tend to rise and fall together.",
        prerequisites=("mean-and-variance",),
        learning_objectives=(
            "Interpret positive, zero, and negative covariance.",
            "See how covariance measures joint spread of two variables.",
        ),
        authored=False,
    ),
    TopicSpec(
        id="correlation",
        stage_id="stage-1",
        order=14,
        title="Correlation",
        short_goal="Scale covariance to a clean -1 to +1 score.",
        prerequisites=("covariance", "standard-deviation"),
        learning_objectives=(
            "Explain why correlation does not depend on measurement units.",
            "Avoid confusing correlation with cause and effect.",
        ),
        authored=False,
    ),
    TopicSpec(
        id="derivatives",
        stage_id="stage-1",
        order=15,
        title="Derivatives",
        short_goal="Measure how fast a curve goes up or down at one exact point.",
        prerequisites=("scalars-vectors-matrices",),
        learning_objectives=(
            "Picture a derivative as the slope of a hill under your feet.",
            "Use the sign of the slope to tell which way lowers the error.",
        ),
        authored=False,
        visual_lab_id="gradient-descent",
    ),
    TopicSpec(
        id="partial-derivatives",
        stage_id="stage-1",
        order=16,
        title="Partial Derivatives",
        short_goal="Nudge one knob at a time while holding every other knob still.",
        prerequisites=("derivatives",),
        learning_objectives=(
            "Compute how changing one weight changes loss while others stay fixed.",
            "Group partial derivatives into a gradient vector.",
        ),
        authored=False,
    ),
    TopicSpec(
        id="chain-rule",
        stage_id="stage-1",
        order=17,
        title="Chain Rule",
        short_goal="Multiply small step-by-step sensitivities from output back to input.",
        prerequisites=("partial-derivatives",),
        learning_objectives=(
            "Trace how a tiny change at the start ripples through two connected steps.",
            "Connect the chain rule directly to backpropagation.",
        ),
        authored=False,
    ),
    TopicSpec(
        id="euclidean-distance",
        stage_id="stage-1",
        order=18,
        title="Euclidean Distance",
        short_goal="Measure the straight-line gap between two points.",
        prerequisites=("vector-magnitude",),
        learning_objectives=(
            "Subtract two vectors and compute the length of their difference.",
            "Explain how K-Nearest Neighbours and K-Means use distance.",
        ),
        authored=True,
        visual_lab_id="vector-projection",
    ),

    # STAGE 2: NumPy and Numerical Computing (9 topics)
    TopicSpec("numpy-arrays", "stage-2", 1, "NumPy Arrays", "Store and operate on typed grids of numbers efficiently.", ("scalars-vectors-matrices",), ("Contrast Python lists with contiguous NumPy arrays.",), authored=False),
    TopicSpec("array-shapes", "stage-2", 2, "Array Shapes", "Read and verify dimensions like (N,), (N, 1), and (1, N).", ("numpy-arrays",), ("Prevent silent shape bugs by separating 1D from 2D arrays.",), authored=False),
    TopicSpec("indexing-and-slicing", "stage-2", 3, "Indexing and Slicing", "Select rows, columns, and batches cleanly.", ("array-shapes",), ("Slice sub-matrices and use boolean masks.",), authored=False),
    TopicSpec("broadcasting", "stage-2", 4, "Broadcasting", "Align smaller arrays across larger ones without copying memory.", ("array-shapes",), ("Apply the right-to-left dimension compatibility rule.",), authored=False),
    TopicSpec("vectorization", "stage-2", 5, "Vectorization", "Replace explicit for-loops with whole-array operations.", ("broadcasting",), ("Rewrite loop-based formulas into clean array expressions.",), authored=False),
    TopicSpec("numpy-matrix-ops", "stage-2", 6, "Matrix Operations", "Combine dot products, transposes, and batched multiplications.", ("vectorization", "matrix-multiplication"), ("Use @ and transpose cleanly.",), authored=False),
    TopicSpec("reshaping", "stage-2", 7, "Reshaping", "Rearrange elements safely while preserving element order.", ("array-shapes",), ("Use reshape and axis expansion without corrupting data.",), authored=False),
    TopicSpec("numerical-stability", "stage-2", 8, "Numerical Stability", "Keep exponentials and divisions from producing NaN or Inf.", ("vectorization",), ("Apply the max-subtraction trick before exp() and epsilon guards.",), authored=False),
    TopicSpec("working-with-dimensions", "stage-2", 9, "Working with Dimensions", "Sum and average across the right axis every time.", ("reshaping",), ("Know what axis=0 vs axis=1 collapses.",), authored=False),

    # STAGE 3: Data Preprocessing and Statistics (11 topics)
    TopicSpec("missing-values", "stage-3", 1, "Missing Values", "Handle blank cells without breaking model training.", ("mean-and-variance",), ("Compare dropping rows vs imputing with mean/median.",), authored=False),
    TopicSpec("data-cleaning", "stage-3", 2, "Data Cleaning", "Fix broken types, duplicates, and impossible values.", ("missing-values",), ("Design simple data sanity checks before training.",), authored=False),
    TopicSpec("feature-scaling", "stage-3", 3, "Feature Scaling", "Put features on comparable number ranges so gradients behave smoothly.", ("mean-and-variance",), ("Explain why large features dominate distance and gradient steps.",), authored=False),
    TopicSpec(
        id="standardization",
        stage_id="stage-3",
        order=4,
        title="Standardization",
        short_goal="Center values around 0 with a standard spread of 1.",
        prerequisites=("mean-and-variance",),
        learning_objectives=(
            "Calculate z-scores by subtracting the mean and dividing by standard deviation.",
            "Explain why standardization handles outliers better than min-max scaling.",
            "Avoid test-set leakage by fitting mean/std on train data only.",
        ),
        authored=True,
        visual_lab_id="mean-variance",
    ),
    TopicSpec(
        id="min-max-normalization",
        stage_id="stage-3",
        order=5,
        title="Min-Max Normalization",
        short_goal="Squeeze numbers cleanly into a fixed range like 0 to 1.",
        prerequisites=("mean-and-variance",),
        learning_objectives=(
            "Rescale any feature into [0, 1] using min and max.",
            "Spot when min == max causes division by zero.",
            "Compare min-max scaling against standardization.",
        ),
        authored=True,
        visual_lab_id="mean-variance",
    ),
    TopicSpec("encoding", "stage-3", 6, "Encoding", "Turn text categories into numbers models can read.", ("data-cleaning",), ("Choose between one-hot encoding and ordinal encoding.",), authored=False),
    TopicSpec("outliers", "stage-3", 7, "Outliers", "Spot extreme values and decide whether to keep, clip, or remove them.", ("standardization",), ("Detect outliers using IQR and z-score rules.",), authored=False),
    TopicSpec("data-distributions", "stage-3", 8, "Data Distributions", "See whether numbers are symmetric, skewed, or clustered.", ("mean-and-variance",), ("Read histograms and identify skewness.",), authored=False, visual_lab_id="probability-distributions"),
    TopicSpec("sampling", "stage-3", 9, "Sampling", "Pick representative subsets without bias.", ("data-distributions",), ("Understand random vs stratified sampling.",), authored=False),
    TopicSpec("correlation-analysis", "stage-3", 10, "Correlation Analysis", "Find strongly linked features and redundant columns.", ("mean-and-variance",), ("Spot multicollinearity risks before fitting models.",), authored=False),
    TopicSpec("train-test-split", "stage-3", 11, "Train-Test Split", "Hold back unseen data to test real generalization honestly.", ("sampling",), ("Prevent information leakage between training and evaluation.",), authored=False),

    # STAGE 4: Classical Machine Learning (19 topics)
    TopicSpec(
        id="linear-regression-prediction",
        stage_id="stage-4",
        order=1,
        title="Linear Regression Prediction",
        short_goal="Predict a number using weighted inputs plus a starting offset.",
        prerequisites=("dot-product", "matrix-multiplication"),
        learning_objectives=(
            "Compute y_hat = w · x + b by hand for single and multiple inputs.",
            "Explain what weights (slope) and bias (intercept) mean in plain words.",
            "Write prediction cleanly as a dot product or matrix multiplication.",
        ),
        authored=True,
        visual_lab_id="linear-regression",
    ),
    TopicSpec("multiple-linear-regression", "stage-4", 2, "Multiple Linear Regression", "Predict from several input features at once using matrix math.", ("linear-regression-prediction", "matrix-multiplication"), ("Combine feature matrix X and weight vector w into y_hat = Xw + b.",), authored=False, visual_lab_id="linear-regression"),
    TopicSpec(
        id="mean-squared-error",
        stage_id="stage-4",
        order=3,
        title="Mean Squared Error",
        short_goal="Measure prediction errors while punishing big mistakes heavily.",
        prerequisites=("mean-and-variance", "linear-regression-prediction"),
        learning_objectives=(
            "Compute MSE step by step from true and predicted lists.",
            "Explain why errors are squared instead of left raw.",
            "Understand how MSE guides a model toward better weights.",
        ),
        authored=True,
        tensortonic_title="Mean Squared Error (MSE)",
        tensortonic_url="https://www.tensortonic.com/problems",
        visual_lab_id="loss-functions",
    ),
    TopicSpec("mean-absolute-error", "stage-4", 4, "Mean Absolute Error", "Measure average error size without amplifying outliers.", ("mean-squared-error",), ("Compare MAE vs MSE when noisy outliers appear.",), authored=False, visual_lab_id="loss-functions"),
    TopicSpec("gradient-descent", "stage-4", 5, "Gradient Descent", "Take downhill steps to lower prediction error step by step.", ("mean-squared-error", "derivatives"), ("Update weights using w = w - lr * gradient.",), authored=False, visual_lab_id="gradient-descent"),
    TopicSpec("learning-rate", "stage-4", 6, "Learning Rate", "Pick a step size that neither crawls nor overshoots the valley.", ("gradient-descent",), ("Diagnose tiny, healthy, and exploding learning rates.",), authored=False, visual_lab_id="learning-rate"),
    TopicSpec(
        id="sigmoid",
        stage_id="stage-4",
        order=7,
        title="Sigmoid",
        short_goal="Squash any raw score into a smooth probability between 0 and 1.",
        prerequisites=("linear-regression-prediction",),
        learning_objectives=(
            "Compute sigmoid(z) = 1 / (1 + e^-z) for negative, zero, and positive inputs.",
            "Explain why raw scores need squashing for yes/no probability predictions.",
            "Protect against overflow on very negative inputs.",
        ),
        authored=True,
        tensortonic_title="Implement Sigmoid in NumPy",
        tensortonic_url="https://www.tensortonic.com/problems",
        visual_lab_id="activation-functions",
    ),
    TopicSpec("logistic-regression", "stage-4", 8, "Logistic Regression", "Predict yes/no probabilities by pairing a linear score with Sigmoid.", ("sigmoid", "gradient-descent"), ("Trace forward probability prediction and weight updates.",), authored=False, tensortonic_title="Logistic Regression Training Loop", tensortonic_url="https://www.tensortonic.com/problems", visual_lab_id="classification-boundaries"),
    TopicSpec(
        id="softmax",
        stage_id="stage-4",
        order=9,
        title="Softmax",
        short_goal="Turn a list of class scores into clean probabilities that sum to 1.",
        prerequisites=("sigmoid",),
        learning_objectives=(
            "Exponentiate scores and divide by their sum step by step.",
            "Explain why subtracting the maximum score prevents numerical overflow.",
            "Use Softmax for multi-class classification outputs.",
        ),
        authored=True,
        tensortonic_title="Implement Softmax in NumPy",
        tensortonic_url="https://www.tensortonic.com/problems",
        visual_lab_id="activation-functions",
    ),
    TopicSpec("cross-entropy", "stage-4", 10, "Cross-Entropy Loss", "Punish confident wrong probability predictions sharply.", ("softmax",), ("Compute -log(p) for the true class and understand why it helps.",), authored=False, visual_lab_id="loss-functions"),
    TopicSpec("knn", "stage-4", 11, "K-Nearest Neighbours", "Predict by asking the K closest past examples.", ("euclidean-distance",), ("Choose K and handle distance ties.",), authored=False, visual_lab_id="classification-boundaries"),
    TopicSpec("decision-trees", "stage-4", 12, "Decision Trees", "Split data using simple yes/no threshold questions.", ("cross-entropy",), ("Understand Gini impurity and information gain.",), authored=False),
    TopicSpec("naive-bayes", "stage-4", 13, "Naive Bayes", "Multiply simple feature probabilities to classify quickly.", ("probability",), ("Use Bayes' rule with log-probabilities.",), authored=False),
    TopicSpec("svm", "stage-4", 14, "Support Vector Machines", "Find the separating boundary with the widest safe street.", ("dot-product",), ("Understand margin maximization and hinge loss.",), authored=False, visual_lab_id="classification-boundaries"),
    TopicSpec("kmeans", "stage-4", 15, "K-Means Clustering", "Group unlabelled points around K moving center points.", ("euclidean-distance",), ("Alternate between assigning clusters and updating centroids.",), authored=False),
    TopicSpec("pca", "stage-4", 16, "PCA", "Compress many features down to the directions of largest spread.", ("mean-and-variance", "matrix-multiplication"), ("Project centered data onto top principal components.",), authored=False),
    TopicSpec("bias-and-variance", "stage-4", 17, "Bias and Variance", "Balance models that are too simple against models that memorize noise.", ("mean-squared-error",), ("Recognize high-bias vs high-variance error patterns.",), authored=False, visual_lab_id="overfitting-underfitting"),
    TopicSpec("overfitting-and-underfitting", "stage-4", 18, "Overfitting and Underfitting", "Spot when a model memorizes training data instead of learning patterns.", ("bias-and-variance",), ("Compare training loss vs validation loss curves.",), authored=False, visual_lab_id="overfitting-underfitting"),
    TopicSpec("regularization", "stage-4", 19, "Regularization", "Add a weight-size penalty so models stay simple and generalize.", ("overfitting-and-underfitting",), ("Compare L1 (sparse) vs L2 (smooth) weight penalties.",), authored=False, visual_lab_id="regularization"),

    # STAGE 5: Optimization and Deep Learning (14 topics)
    TopicSpec("perceptrons", "stage-5", 1, "Perceptrons", "Build a single artificial neuron that weighs inputs and fires.", ("linear-regression-prediction", "sigmoid"), ("Compute weighted sum plus bias and threshold.",), authored=False, visual_lab_id="neuron-activation"),
    TopicSpec("neural-network-architecture", "stage-5", 2, "Neural Network Architecture", "Stack layers of neurons to learn curved patterns.", ("perceptrons",), ("Track input, hidden, and output layer shapes.",), authored=False, visual_lab_id="nn-layers"),
    TopicSpec("forward-propagation", "stage-5", 3, "Forward Propagation", "Pass data layer by layer from input to prediction.", ("neural-network-architecture", "matrix-multiplication"), ("Chain linear transforms and activations cleanly.",), authored=False, visual_lab_id="forward-prop"),
    TopicSpec("activation-functions", "stage-5", 4, "Activation Functions", "Add bends (non-linearity) so networks learn more than straight lines.", ("sigmoid", "forward-propagation"), ("Compare ReLU, Sigmoid, and Tanh.",), authored=False, visual_lab_id="activation-functions"),
    TopicSpec("backpropagation", "stage-5", 5, "Backpropagation", "Send error blame backward to update every weight.", ("forward-propagation", "chain-rule"), ("Compute local gradients and pass upstream error back.",), authored=False, visual_lab_id="backprop"),
    TopicSpec("computational-graphs", "stage-5", 6, "Computational Graphs", "Break formulas into simple nodes for forward and backward passes.", ("backpropagation",), ("Draw and evaluate small expression graphs.",), authored=False),
    TopicSpec("chain-rule-in-nn", "stage-5", 7, "Chain Rule in Neural Networks", "Combine layer derivatives without losing matrix shapes.", ("computational-graphs",), ("Verify dW and db shapes match W and b.",), authored=False),
    TopicSpec("sgd", "stage-5", 8, "SGD", "Update weights using small mini-batches instead of the whole dataset.", ("gradient-descent",), ("Trade noisy steps for faster iteration.",), authored=False),
    TopicSpec("momentum", "stage-5", 9, "Momentum", "Keep rolling speed in consistent downhill directions.", ("sgd",), ("Add velocity smoothing to reduce zigzagging.",), authored=False),
    TopicSpec("adam", "stage-5", 10, "Adam Optimizer", "Adapt each weight's step size using moving averages of slope and squared slope.", ("momentum",), ("Trace first moment m, second moment v, and bias correction.",), authored=False),
    TopicSpec("weight-initialization", "stage-5", 11, "Weight Initialization", "Start weights at sensible scales so signals neither vanish nor explode.", ("forward-propagation",), ("Understand Xavier and He scaling.",), authored=False),
    TopicSpec("dropout", "stage-5", 12, "Dropout", "Randomly silence neurons during training so no single path dominates.", ("regularization", "neural-network-architecture"), ("Scale activations properly between train and eval modes.",), authored=False),
    TopicSpec("batch-normalization", "stage-5", 13, "Batch Normalization", "Re-center and re-scale layer outputs inside the network.", ("standardization", "neural-network-architecture"), ("Use batch stats in training and running stats at inference.",), authored=False),
    TopicSpec("lr-scheduling", "stage-5", 14, "Learning-Rate Scheduling", "Shrink step sizes smoothly as training gets close to the minimum.", ("adam",), ("Compare step decay, warmup, and cosine annealing.",), authored=False),

    # STAGE 6: Computer Vision (12 topics)
    TopicSpec("image-representation", "stage-6", 1, "Image Representation", "See an image as a 3D grid of pixel numbers (H × W × C).", ("scalars-vectors-matrices",), ("Inspect RGB values and pixel normalization.",), authored=False),
    TopicSpec("pixels-and-channels", "stage-6", 2, "Pixels and Channels", "Separate height, width, and color channels in memory.", ("image-representation",), ("Convert between HWC and CHW layouts.",), authored=False),
    TopicSpec("image-preprocessing", "stage-6", 3, "Image Preprocessing", "Resize, crop, and normalize images consistently.", ("pixels-and-channels",), ("Apply channel-wise mean and std.",), authored=False),
    TopicSpec("convolution", "stage-6", 4, "Convolution", "Slide a small number grid over an image to detect patterns.", ("image-representation", "dot-product"), ("Compute a 2D convolution window dot product by hand.",), authored=False, visual_lab_id="convolution-filter"),
    TopicSpec("filters-and-kernels", "stage-6", 5, "Filters and Kernels", "Design kernels that react to edges, corners, or textures.", ("convolution",), ("Read edge-detection kernel weights intuitively.",), authored=False, visual_lab_id="convolution-filter"),
    TopicSpec("padding", "stage-6", 6, "Padding", "Add border zeros so edge pixels are read fairly.", ("convolution",), ("Keep spatial dimensions intact with same-padding.",), authored=False),
    TopicSpec("stride", "stage-6", 7, "Stride", "Control how many pixels the filter jumps each step.", ("padding",), ("Compute exact output height and width.",), authored=False),
    TopicSpec("pooling", "stage-6", 8, "Pooling", "Shrink feature maps while keeping the strongest signals.", ("stride",), ("Compare max pooling and average pooling.",), authored=False, visual_lab_id="cnn-features"),
    TopicSpec("cnn-architecture", "stage-6", 9, "CNN Architecture", "Stack convolutions, activations, and pooling into a classifier.", ("pooling", "backpropagation"), ("Trace shapes from pixels to class scores.",), authored=False, visual_lab_id="cnn-features"),
    TopicSpec("transfer-learning", "stage-6", 10, "Transfer Learning", "Reuse visual features learned on huge datasets.", ("cnn-architecture",), ("Freeze backbone layers and fine-tune classifier heads.",), authored=False),
    TopicSpec("resnet", "stage-6", 11, "ResNet", "Use skip connections so gradients flow cleanly through deep networks.", ("cnn-architecture",), ("Understand y = F(x) + x residual blocks.",), authored=False),
    TopicSpec("vision-transformers", "stage-6", 12, "Vision Transformers", "Split images into patches and apply attention across them.", ("resnet",), ("Compare local convolution vs global patch attention.",), authored=False),

    # STAGE 7: NLP and Transformers (12 topics)
    TopicSpec("text-preprocessing", "stage-7", 1, "Text Preprocessing", "Clean and normalize text before converting it to numbers.", ("scalars-vectors-matrices",), ("Handle casing, whitespace, and punctuation cleanly.",), authored=False),
    TopicSpec("tokenization", "stage-7", 2, "Tokenization", "Break sentences into words or subword pieces.", ("text-preprocessing",), ("Understand word, character, and BPE subword tokens.",), authored=False),
    TopicSpec("vocabulary", "stage-7", 3, "Vocabulary", "Map every unique token to an integer ID.", ("tokenization",), ("Handle unknown and padding tokens cleanly.",), authored=False),
    TopicSpec("word-embeddings", "stage-7", 4, "Word Embeddings", "Represent each token ID as a dense vector of meaning.", ("vocabulary", "cosine-similarity"), ("Look up embedding rows from a weight matrix.",), authored=False),
    TopicSpec("word2vec", "stage-7", 5, "Word2Vec", "Learn word vectors from surrounding context words.", ("word-embeddings",), ("Understand skip-gram and negative sampling intuition.",), authored=False),
    TopicSpec("positional-encoding", "stage-7", 6, "Positional Encoding", "Tell attention-based models the order of tokens.", ("word-embeddings",), ("Add position waves or learned vectors to token embeddings.",), authored=False),
    TopicSpec("attention", "stage-7", 7, "Attention", "Let each output focus selectively on the most relevant inputs.", ("dot-product", "softmax"), ("Compute attention weights from similarity scores.",), authored=False, visual_lab_id="attention-weights"),
    TopicSpec("self-attention", "stage-7", 8, "Self-Attention", "Let every token in a sequence ask questions of every other token.", ("attention", "positional-encoding"), ("Trace Queries (Q), Keys (K), and Values (V) with shapes.",), authored=False, visual_lab_id="self-attention"),
    TopicSpec("multi-head-attention", "stage-7", 9, "Multi-Head Attention", "Run several attention views in parallel to catch different relationships.", ("self-attention",), ("Split d_model across heads and concatenate outputs.",), authored=False),
    TopicSpec("transformer-architecture", "stage-7", 10, "Transformer Architecture", "Combine attention, feed-forward layers, residuals, and layer norm.", ("multi-head-attention",), ("Follow data through an entire Transformer block.",), authored=False, visual_lab_id="transformer-arch"),
    TopicSpec("bert", "stage-7", 11, "BERT", "Understand bidirectional encoders trained with masked words.", ("transformer-architecture",), ("Contrast bidirectional reading with next-token prediction.",), authored=False),
    TopicSpec("gpt-architecture", "stage-7", 12, "GPT Architecture", "Predict the next token one step at a time using causal masking.", ("transformer-architecture",), ("Trace why future tokens must be masked during training.",), authored=False),

    # STAGE 8: Applied AI Engineering (15 topics)
    TopicSpec("model-evaluation", "stage-8", 1, "Model Evaluation", "Pick metrics that match the real cost of errors.", ("mean-squared-error",), ("Compare accuracy, precision, recall, F1, and ROC-AUC.",), authored=False),
    TopicSpec("cross-validation", "stage-8", 2, "Cross-Validation", "Test across K folds so one lucky split never fools you.", ("model-evaluation",), ("Run k-fold and stratified k-fold checks.",), authored=False),
    TopicSpec("hyperparameter-tuning", "stage-8", 3, "Hyperparameter Tuning", "Search learning rates and depths systematically without overfitting test sets.", ("cross-validation",), ("Compare grid, random, and Bayesian search.",), authored=False),
    TopicSpec("experiment-tracking", "stage-8", 4, "Experiment Tracking", "Record params, data versions, and metrics for every run.", ("hyperparameter-tuning",), ("Make ML experiments reproducible.",), authored=False),
    TopicSpec("model-serialization", "stage-8", 5, "Model Serialization", "Save trained weights and preprocessing steps safely.", ("experiment-tracking",), ("Bundle scaler + model together to avoid skew.",), authored=False),
    TopicSpec("model-serving", "stage-8", 6, "Model Serving", "Load a trained model once and answer prediction requests fast.", ("model-serialization",), ("Manage latency, batching, and input validation.",), authored=False),
    TopicSpec("fastapi", "stage-8", 7, "FastAPI", "Expose typed ML prediction endpoints with clean request schemas.", ("model-serving",), ("Design Pydantic schemas and health checks.",), authored=False),
    TopicSpec("deployment", "stage-8", 8, "Deployment", "Package, monitor, and roll out ML services safely.", ("fastapi",), ("Track drift, errors, and latency in production.",), authored=False),
    TopicSpec("embeddings", "stage-8", 9, "Embeddings", "Turn documents and queries into searchable meaning vectors.", ("cosine-similarity", "word-embeddings"), ("Choose chunk sizes and normalize vectors.",), authored=False),
    TopicSpec("vector-databases", "stage-8", 10, "Vector Databases", "Find the closest matching vectors quickly across millions of chunks.", ("embeddings",), ("Understand exact vs approximate nearest neighbour search.",), authored=False),
    TopicSpec("rag", "stage-8", 11, "Retrieval-Augmented Generation", "Ground LLM answers in retrieved facts from your own documents.", ("vector-databases", "gpt-architecture"), ("Measure retrieval recall separately from generation quality.",), authored=False),
    TopicSpec("llm-evaluation", "stage-8", 12, "LLM Evaluation", "Test faithfulness, relevance, and format reliability systematically.", ("rag",), ("Build golden test sets and rubric checks.",), authored=False),
    TopicSpec("prompt-engineering", "stage-8", 13, "Prompt Engineering", "Give models clear instructions, examples, and output schemas.", ("llm-evaluation",), ("Control structure and reduce ambiguity.",), authored=False),
    TopicSpec("ai-agents", "stage-8", 14, "AI Agents", "Let an LLM plan, call tools, check results, and iterate safely.", ("prompt-engineering",), ("Design bounded tool loops with clear stop conditions.",), authored=False),
    TopicSpec("agent-evaluation-reliability", "stage-8", 15, "Agent Evaluation and Reliability", "Catch tool errors, loops, and hallucinations before users see them.", ("ai-agents",), ("Trace step-level success, retries, and guardrails.",), authored=False),
)

TOPIC_MAP: dict[str, TopicSpec] = {t.id: t for t in TOPICS}
STAGE_MAP: dict[str, StageSpec] = {s.id: s for s in STAGES}
