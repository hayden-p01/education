# Planned course: probability and statistics

Status: **layout agreed, on hold** (2026-12-03). Next step when we return: the skeleton phase in AGENTS.md (OUTLINE.md, section stubs, one or two flagship widgets), then user review.

Working slug: `prob-stats` (not final). Title: to be decided.

## Why this course

The learner's probability and statistics are basic and rusty (see AGENTS.md). The other courses lean on Gaussians, likelihood, Bayes' rule and expectation, and today they only refresh them in passing. This course gives those ideas a proper home, pitched at engineering: intuition first, math where it carries the insight, every idea tied to ML and CV practice.

## Layout

### Part 1: Foundations

| # | Lesson | Notes |
|---|---|---|
| 00 | The map | What the course covers and how it connects to CV and linear algebra |
| 01 | What probability means | Frequency vs belief; events, sample spaces |
| 02 | Conditional probability and Bayes | Base rates; fall-detection false alarms as the running example |
| 03 | Random variables and distributions | PMF, PDF, CDF |
| 04 | Expectation, variance, covariance | Links to linear algebra (covariance as a matrix) |
| 05 | Common distributions | Bernoulli, binomial, Poisson, Gaussian, and when each shows up |
| 06 | The multivariate Gaussian | Covariance ellipses, links to eigenvectors and PCA |
| 07 | Law of large numbers and CLT | Why averages work, and why error bars shrink as 1/√n |

### Part 2: Inference and evaluation

| # | Lesson | Notes |
|---|---|---|
| 08 | Maximum likelihood | Cross-entropy and MSE as likelihoods |
| 09 | Bayesian inference and MAP | Priors as regularizers |
| 10 | Confidence intervals and the bootstrap | |
| 11 | Hypothesis tests and A/B tests | |
| 12 | Evaluating models statistically | Is model B really better than model A? |

### Part 3: Probability inside ML

| # | Lesson | Notes |
|---|---|---|
| 13 | Information theory | Entropy, cross-entropy, KL |
| 14 | Calibration and conformal prediction | |
| 15 | Monte Carlo and the reparameterization trick | |
| 16 | Latent-variable models and the ELBO | Bridge to VAEs and diffusion |
| 17 | Markov chains, HMMs and the Kalman filter | Bridge to CV tracking |

### Deep dives

- The Kalman filter inside a tracker
- How many test images do I need?
- A Bayesian A/B rollout

### Optional advanced track

- Gaussian processes
- Variational inference
- Expectation maximization (EM)
- Causal inference

## Open questions for when we return

- Final title and slug.
- Whether any lesson needs splitting to stay within 20 to 30 minutes.
- Cross-links: which CV lessons (tracking, diffusion, evaluation) and linear algebra lessons (PCA, symmetric matrices) to wire in both directions.
