import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/05b-four-subspaces. */
export const terms: GlossaryTerm[] = [
  {"id": "row-space", "term": "Row space", "def": "The span of the rows of a matrix, a subspace of the input space whose dimension is the rank. It is the part of the input space the matrix carries faithfully.", "where": "/course/05b-four-subspaces#row-space-and-left-null-space"},
  {"id": "left-null-space", "term": "Left null space", "def": "All vectors y with y transposed times A equal to zero, a subspace of the output space of dimension m minus the rank. Each one is a recipe for combining equations into 0 = 0.", "where": "/course/05b-four-subspaces#row-space-and-left-null-space"},
  {"id": "consistent-system", "term": "Consistent system", "def": "A linear system that has at least one solution. Ax = b is consistent exactly when b is in the column space, or equivalently when b has no left-null-space part.", "where": "/course/05b-four-subspaces#row-space-and-left-null-space"},
  {"id": "four-fundamental-subspaces", "term": "Four fundamental subspaces", "def": "The column space, null space, row space and left null space of a matrix. They pair up at right angles, row space with null space in the input space and column space with left null space in the output space.", "where": "/course/05b-four-subspaces#the-big-picture-of-solvability"},
  {"id": "minimum-norm-solution", "term": "Minimum-norm solution", "def": "Among all exact solutions of Ax = b, the shortest one. It is the single solution that lies in the row space, and every other solution is that one plus a null vector.", "where": "/course/05b-four-subspaces#the-big-picture-of-solvability"},
]
