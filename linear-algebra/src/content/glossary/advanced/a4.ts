import type { GlossaryTerm } from '../types'

/** Terms first defined in /advanced/randomized-svd. */
export const terms: GlossaryTerm[] = [
  {"id": "range-finder", "term": "Range finder", "aka": ["randomized range finder"], "def": "A step that multiplies a matrix by a random matrix and orthonormalizes the result with QR, giving a thin basis Q whose span nearly contains the matrix column space.", "where": "/advanced/randomized-svd#find-the-range-then-factor"},
  {"id": "sketching", "term": "Sketching", "aka": ["sketch"], "def": "Replacing a large matrix or problem by its product with a short random matrix, so later computations run on the small sketch while keeping the structure that matters.", "where": "/advanced/randomized-svd#find-the-range-then-factor"},
  {"id": "oversampling", "term": "Oversampling", "def": "Drawing a few more random vectors than the target rank, typically 5 to 10 extra, so the sketch reliably captures the top directions despite leakage from the smaller singular values.", "where": "/advanced/randomized-svd#why-a-few-random-vectors-capture-the-range"},
  {"id": "randomized-svd", "term": "Randomized SVD", "aka": ["randomized low-rank SVD"], "def": "A fast approximate SVD that finds an orthonormal basis for the range of a matrix from a random sketch, then computes an exact SVD of the small matrix obtained by projecting onto that basis.", "where": "/advanced/randomized-svd#find-the-range-then-factor"},
  {"id": "subspace-embedding", "term": "Subspace embedding", "def": "A short random matrix S that keeps the length of every vector in a fixed low-dimensional subspace within a factor 1 plus or minus a small epsilon, so a problem posed inside that subspace can be solved on the sketch.", "where": "/advanced/randomized-svd#sketching-least-squares"},
  {"id": "countsketch", "term": "CountSketch", "aka": ["sparse sketch"], "def": "A sparse sketching matrix with a single randomly signed one in each column, so each input row is added into one random output row and applying it costs one pass over the data.", "where": "/advanced/randomized-svd#sketching-least-squares"},
]
