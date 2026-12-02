import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/03-determinant. */
export const terms: GlossaryTerm[] = [
  {"id": "parallelepiped", "term": "Parallelepiped", "def": "The slanted box that three vectors span in 3D, the 3D version of a parallelogram. The image of the unit cube under a 3 by 3 matrix is one.", "where": "/course/03-determinant#how-much-does-a-map-scale-area"},
  {"id": "determinant", "term": "Determinant", "def": "The signed factor by which a square matrix scales area in 2D or volume in 3D. Its size is the scale factor and its sign says whether the map flipped orientation.", "where": "/course/03-determinant#how-much-does-a-map-scale-area"},
  {"id": "signed-area", "term": "Signed area", "def": "An area that carries a sign: positive when the boundary of a shape is walked counter-clockwise and negative when it is walked clockwise. The determinant of two columns is the signed area of the parallelogram they span.", "where": "/course/03-determinant#how-much-does-a-map-scale-area"},
  {"id": "shoelace-formula", "term": "Shoelace formula", "def": "A way to compute the signed area of a polygon from its corner coordinates: add up x times the next y minus the next x times y around the boundary, then halve.", "where": "/course/03-determinant#how-much-does-a-map-scale-area"},
  {"id": "orientation", "term": "Orientation", "def": "Whether a map keeps the order of the basis arrows counter-clockwise or reverses it like a mirror. A map that reverses orientation has a negative determinant.", "where": "/course/03-determinant#the-sign-orientation-and-flips"},
  {"id": "singular-matrix", "term": "Singular matrix", "def": "A square matrix with determinant zero. It squashes space onto something flatter, so it cannot be undone and has no inverse.", "where": "/course/03-determinant#zero-means-squashed"},
]
