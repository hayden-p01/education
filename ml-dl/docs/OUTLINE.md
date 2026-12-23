# Machine learning and deep learning: full course, one-page outline

The concept map for the full course (reader: the AI engineer in `AGENTS.md`). It is not the spec: routes, sections, widgets and questions come later. Lessons are 20 to 30 minutes, and none depends on a later one. **(A)** marks an optional advanced lesson. LA = linear algebra (Grids to Gradients), CV = Pixels to Worlds.

**Leans on LA:** 02, 06, 07 (least squares), 13 (PCA), 14 (derivatives), 15A and 15B (matrix gradients, backprop math), 16A (curvature), 17 (numerics), D3 (a network as linear maps).

**Calculus and probability courses do not exist yet.** Every idea from them is recalled at first use. Lesson 02 works a gradient by hand, and lesson 03 is the probability refresher. When those courses ship, the recaps gain links.

## Part 0: Start
- **00 The map.** Data, model, loss, optimizer, test: one small problem from end to end.

## Part 1: A first model
- **01 Fitting a line.** What a model, a parameter and a loss are. LA 07.
- **02 Gradient descent.** A gradient by hand, step size, mini-batches. LA 14, 16A.
- **03 Where losses come from.** Likelihood: why squared error and cross-entropy.
- **04 Logistic regression and softmax.** Scores, boundaries, many classes.
- **04A Entropy and KL divergence (A).** What cross-entropy measures.

## Part 2: Does it work?
- **05 Generalization.** Train, validation and test; over- and underfitting; bias and variance.
- **05A Double descent (A).** Why very large models can still generalize.
- **06 Regularization.** Weight penalties, early stopping, more and varied data.
- **07 Measuring classifiers.** Confusion matrix, precision, recall, curves, cut-offs chosen by cost.
- **08 Calibration.** When a score can be read as a chance, how to check and fix it.
- **08A Conformal prediction (A).** Error guarantees without trusting the scores.
- **09 Data goes wrong.** Label noise, leakage, imbalance, shift, uneven performance across groups.

## Part 3: Other models worth knowing
- **10 Neighbors, trees and ensembles.** Still the first choice for much tabular data.
- **11 Learning without labels.** k-means and mixtures. PCA stays in LA 13.

## Part 4: Neural networks
- **12 Layers and activations.** Why stacking needs a bend, and what depth buys. LA D3.
- **13 Backpropagation and autograd.** The graph, memory, dead gradients. LA 15B does the math.
- **14 Keeping deep networks trainable.** Initialization, normalization, residual connections. LA 17.
- **15 Optimizers and schedules.** Momentum, Adam, AdamW, warmup.
- **15A What optimizers prefer (A).** Implicit bias, flat and sharp minima.
- **16 Debugging a training run.** Overfit one batch, read loss curves, dropout and mixed precision.
- **17 Architectures as assumptions.** What convolution, recurrence and attention each take for granted.
- **18 Representations and transfer.** What inner layers hold; freeze or fine-tune.

## Part 5: Practice
- **19 Experiments you can trust.** Baselines, seeds, variance, tuning without fooling yourself.
- **20 Case study: which shelf-count alerts are real?** A tabular model, its cut-off and its drift.

## Left to other courses, so nothing is taught twice
- **CV:** convolutional networks and vision transformers in full (04.1, 04.2), image pretraining, box and mask metrics, image augmentation, generative image and video models, shipping vision.
- **LLM:** tokens, word embeddings, recurrent networks, attention and the transformer, sampling, pretraining at scale, fine-tuning and RLHF, language evaluation.
- **Shipping ML (planned):** export, runtimes, edge, production monitoring.
- **Links in later:** LLM lesson 00 (its refresher) becomes links to 02, 03, 04, 05 and 14. CV 04.1 recaps training in one section and can link to 02, 06, 14 and 15.
