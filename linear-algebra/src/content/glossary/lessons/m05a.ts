import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/05a-column-and-null-space. */
export const terms: GlossaryTerm[] = [
  {"id": "column-space", "term": "Column space", "aka": ["image", "range"], "def": "The set of all outputs a matrix can produce, which is the span of its columns. It is a flat subspace of the output space whose dimension is the rank.", "where": "/course/05a-column-and-null-space#column-space-every-output-you-can-reach"},
  {"id": "null-space", "term": "Null space", "aka": ["kernel"], "def": "All inputs a matrix sends to zero. Two inputs give the same output exactly when they differ by a null vector, so it is the information the map throws away.", "where": "/course/05a-column-and-null-space#null-space-every-input-that-vanishes"},
  {"id": "special-solution", "term": "Special solution", "def": "A null vector found by setting one free variable to 1 and the others to 0, then solving for the pivot variables. One special solution per free column forms a basis of the null space.", "where": "/course/05a-column-and-null-space#null-space-every-input-that-vanishes"},
  {"id": "rank-nullity-theorem", "term": "Rank-nullity theorem", "aka": ["rank-nullity"], "def": "For a matrix with n columns, the dimension of the column space plus the dimension of the null space equals n. The input space splits into what survives and what is crushed to zero.", "where": "/course/05a-column-and-null-space#rank-nullity-dimensions-add-up"},
]
