import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/12b-using-the-svd. */
export const terms: GlossaryTerm[] = [
  {"id": "low-rank-approximation", "term": "Low-rank approximation", "def": "A matrix of small rank k that stands in for a larger one, usually the first k rank-1 pieces of its SVD. It stores far fewer numbers and keeps the biggest stretches.", "where": "/course/12b-using-the-svd#low-rank-the-eckart-young-theorem"},
  {"id": "eckart-young-theorem", "term": "Eckart-Young theorem", "aka": ["Eckart-Young-Mirsky"], "def": "Among all matrices of rank k, the truncated SVD is the closest to A, and its spectral-norm error is the next singular value σ(k+1).", "where": "/course/12b-using-the-svd#low-rank-the-eckart-young-theorem"},
  {"id": "pseudo-inverse", "term": "Pseudo-inverse", "aka": ["Moore-Penrose inverse"], "def": "The matrix A⁺ = V Σ⁺ Uᵀ that inverts what can be inverted and leaves squashed directions at zero. A⁺b is the least-squares solution of smallest norm.", "where": "/course/12b-using-the-svd#the-pseudo-inverse"},
  {"id": "truncated-svd", "term": "Truncated SVD", "def": "The SVD cut off after the first k singular values and vectors, which gives the rank-k approximation of a matrix. Its error is set by the singular values that were dropped.", "where": "/course/12b-using-the-svd#low-rank-the-eckart-young-theorem"},
  {"id": "regularization", "term": "Regularization", "def": "Giving up a little of the fit on purpose, for example by dropping tiny singular values, so that noise in the data is not amplified into the solution.", "where": "/course/12b-using-the-svd#the-pseudo-inverse"},
  {"id": "homogeneous-least-squares", "term": "Homogeneous least squares", "def": "Finding the unit vector h that makes the length of Ah as small as possible. The answer is the right singular vector of A with the smallest singular value.", "where": "/course/12b-using-the-svd#solving-ah-0"},
  {"id": "kabsch-algorithm", "term": "Kabsch algorithm", "aka": ["orthogonal Procrustes", "Kabsch-Umeyama"], "def": "The best rotation and shift that line up two sets of matched points. Take the SVD of the 3 by 3 matrix of summed outer products of the centered points and keep both rotations, flipping the last direction if the result would be a reflection.", "where": "/course/12b-using-the-svd#solving-ah-0"},
]
