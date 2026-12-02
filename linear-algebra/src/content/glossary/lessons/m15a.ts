import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/15a-matrix-gradients. */
export const terms: GlossaryTerm[] = [
  {"id": "matrix-gradient", "term": "Matrix gradient", "aka": ["gradient with respect to a matrix"], "def": "The derivative of a scalar loss with respect to a matrix, stored as a matrix of the same shape whose entry (i, j) is the slope of the loss with respect to entry (i, j).", "where": "/course/15a-matrix-gradients#derivatives-with-respect-to-a-matrix"},
  {"id": "upstream-gradient", "term": "Upstream gradient", "aka": ["output gradient", "dL/dy"], "def": "The derivative of the loss with respect to the output of a layer, arriving from everything after that layer. It says how much the loss changes if each output entry moves.", "where": "/course/15a-matrix-gradients#derivatives-with-respect-to-a-matrix"},
  {"id": "outer-product", "term": "Outer product", "aka": ["rank-1 matrix"], "def": "A column vector times a row vector, which gives a matrix whose entry (i, j) is the product of entry i of the column and entry j of the row. Every row is a multiple of the row vector, so the matrix has rank 1.", "where": "/course/15a-matrix-gradients#derivatives-with-respect-to-a-matrix"},
  {"id": "shape-rule", "term": "Shape rule", "aka": ["shape check"], "def": "The gradient of a scalar with respect to any array has the shape of that array. Placing transposes so the matrix shapes multiply is the quickest check that a gradient formula is right.", "where": "/course/15a-matrix-gradients#shape-bookkeeping"},
  {"id": "gradient-check", "term": "Gradient check", "aka": ["gradcheck"], "def": "Testing an analytic gradient against finite differences along a random direction. It is the standard test for a hand-written backward pass and is best run in float64.", "where": "/course/15a-matrix-gradients#checking-gradients-numerically"},
  {"id": "central-difference", "term": "Central difference", "def": "The slope estimate (f(x + h) - f(x - h)) / 2h. Its error shrinks like h squared, which is why it is used instead of the one-sided difference whose error shrinks like h.", "where": "/course/15a-matrix-gradients#checking-gradients-numerically"},
]
