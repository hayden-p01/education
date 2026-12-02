import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/09-change-of-basis. */
export const terms: GlossaryTerm[] = [
  {"id": "change-of-basis-matrix", "term": "Change-of-basis matrix", "def": "The matrix B whose columns are the new basis vectors written in old coordinates. It turns new coordinates into old ones, and its inverse turns old into new.", "where": "/course/09-change-of-basis#the-change-of-basis-matrix"},
  {"id": "similar-matrices", "term": "Similar matrices", "def": "Matrices A and M related by M = B⁻¹AB for an invertible B. They describe the same map in different bases and share determinant, trace, rank and eigenvalues.", "where": "/course/09-change-of-basis#same-map-different-matrix"},
  {"id": "reference-frame", "term": "Reference frame", "aka": ["frame", "coordinate frame"], "def": "A basis plus an origin that fixes how positions are written as numbers. A scene often has a world frame, an object frame and a camera frame.", "where": "/course/09-change-of-basis#camera-world-and-object-frames"},
  {"id": "rigid-transformation", "term": "Rigid transformation", "aka": ["rigid change of frame", "rigid motion"], "def": "A change of frame made of a rotation R and a shift t, x_new = R x + t. It keeps lengths and angles.", "where": "/course/09-change-of-basis#camera-world-and-object-frames"},
  {"id": "invariant", "term": "Invariant of a map", "def": "A quantity that stays the same when you change the basis, such as the determinant, trace, rank and eigenvalues. It belongs to the map and not to the grid used to write it down.", "where": "/course/09-change-of-basis#same-map-different-matrix"},
]
