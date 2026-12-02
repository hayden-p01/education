import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/04-solving-ax-b. */
export const terms: GlossaryTerm[] = [
  {"id": "inverse", "term": "Inverse", "aka": ["inverse matrix"], "def": "The matrix that runs a map backwards, so that applying the map and then its inverse returns every input. It exists exactly when the determinant is nonzero.", "where": "/course/04-solving-ax-b#the-inverse-undoes-the-map"},
  {"id": "elimination", "term": "Elimination", "aka": ["Gaussian elimination"], "def": "Solving a linear system by replacing an equation with itself minus a multiple of another until the system is triangular. Each step can be reversed, so the solutions do not change.", "where": "/course/04-solving-ax-b#elimination-pivots-and-rank"},
  {"id": "back-substitution", "term": "Back-substitution", "def": "Solving a triangular system from the last unknown up: the last equation gives one unknown, which you insert into the one above, and so on.", "where": "/course/04-solving-ax-b#elimination-pivots-and-rank"},
  {"id": "pivot", "term": "Pivot", "def": "The leading nonzero entry of a row that survives elimination. A column with a pivot is independent of the columns before it.", "where": "/course/04-solving-ax-b#elimination-pivots-and-rank"},
  {"id": "free-column", "term": "Free column", "aka": ["free variable"], "def": "A column with no pivot after elimination. It is a combination of earlier columns, and its unknown can be chosen freely.", "where": "/course/04-solving-ax-b#elimination-pivots-and-rank"},
  {"id": "rank", "term": "Rank", "def": "The number of pivots, which equals the number of independent columns. It is the dimension of the set of outputs a matrix can reach and is at most the smaller of its two sizes.", "where": "/course/04-solving-ax-b#elimination-pivots-and-rank"},
  {"id": "lu-factorization", "term": "LU factorization", "aka": ["LU"], "def": "Writing a matrix as L times U, where U is the triangular result of elimination and L holds the multipliers used. Factor once, then solve for each new right-hand side cheaply.", "where": "/course/04-solving-ax-b#lu-elimination-saved-as-a-matrix"},
]
