import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/02-matrix-as-function. */
export const terms: GlossaryTerm[] = [
  {"id": "linear-map", "term": "Linear map", "aka": ["linear transformation"], "def": "A function that keeps grid lines straight, parallel and evenly spaced, and fixes the origin. Equivalently, mapping a combination gives the same combination of the images.", "where": "/course/02-matrix-as-function#linear-means-straight-grid-lines"},
  {"id": "shear", "term": "Shear", "def": "A linear map that slides layers sideways, so each point moves along one direction by an amount proportional to its distance from a line. It changes shapes but keeps area.", "where": "/course/02-matrix-as-function#a-gallery-of-2d-maps"},
  {"id": "standard-basis", "term": "Standard basis", "def": "The basis made of the unit arrows along the axes, such as e1 = (1, 0) and e2 = (0, 1) in the plane. The columns of a matrix are the images of these arrows.", "where": "/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land"},
  {"id": "composition", "term": "Composition", "def": "Applying one map after another. The matrix of the combined map is the product, with the right factor acting first, and the order matters in general.", "where": "/course/02-matrix-as-function#multiplication-is-composition-and-order-matters"},
  {"id": "reflection", "term": "Reflection", "def": "A map that flips space across a line or plane, like a mirror, and reverses orientation. As a matrix it is orthogonal with determinant -1.", "where": "/course/02-matrix-as-function#a-gallery-of-2d-maps"},
  {"id": "affine-map", "term": "Affine map", "def": "A linear map followed by a shift, y = Ax + b. It keeps lines straight and parallel but need not fix the origin.", "where": "/course/02-matrix-as-function#linear-means-straight-grid-lines"},
  {"id": "matrix-vector-product", "term": "Matrix-vector product", "def": "The output Ax: a combination of the columns of A with the entries of x as weights. Read by rows, each output entry is one row of A paired with x as a sum of products.", "where": "/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land"},
]
