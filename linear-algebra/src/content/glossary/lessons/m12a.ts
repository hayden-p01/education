import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/12a-svd. */
export const terms: GlossaryTerm[] = [
  {"id": "singular-value-decomposition", "term": "Singular value decomposition", "aka": ["SVD"], "def": "The factorization A = U Σ Vᵀ that exists for every matrix: rotate by Vᵀ, stretch each axis by a singular value, rotate by U. U and V have orthonormal columns and Σ is diagonal.", "where": "/course/12a-svd#every-matrix-is-rotate-stretch-rotate"},
  {"id": "singular-value", "term": "Singular value", "def": "A diagonal entry σ of Σ in the SVD. It is zero or positive, listed from largest to smallest, and is how much the matrix stretches along one pair of singular vectors.", "where": "/course/12a-svd#every-matrix-is-rotate-stretch-rotate"},
  {"id": "singular-vectors", "term": "Singular vectors", "aka": ["left singular vector", "right singular vector"], "def": "The columns of V (right) and U (left) in the SVD. A sends each right singular vector v to σ times the matching left singular vector u.", "where": "/course/12a-svd#every-matrix-is-rotate-stretch-rotate"},
  {"id": "numerical-rank", "term": "Numerical rank", "def": "The number of singular values above a small tolerance. In floating point nothing is exactly zero, so this count stands in for the exact rank.", "where": "/course/12a-svd#the-svd-reveals-the-four-subspaces"},
  {"id": "economy-svd", "term": "Economy SVD", "aka": ["thin SVD", "reduced SVD"], "def": "The SVD with the extra columns of U and V that only multiply zeros dropped. For an m by n matrix it keeps min(m, n) columns, or just r when only the r nonzero singular values are kept.", "where": "/course/12a-svd#every-matrix-is-rotate-stretch-rotate"},
]
