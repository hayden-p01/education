import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/01-vectors-and-spaces. */
export const terms: GlossaryTerm[] = [
  {"id": "vector", "term": "Vector", "def": "An arrow with length and direction, equally a list of numbers, equally anything you can add and scale. A point and an arrow from the origin carry the same data.", "where": "/course/01-vectors-and-spaces#what-a-vector-is"},
  {"id": "subspace", "term": "Subspace", "def": "A flat set of vectors through the origin that stays closed under adding and scaling: add two members or scale one and you stay inside. Lines and planes through the origin are subspaces.", "where": "/course/01-vectors-and-spaces#linear-combinations-and-span"},
  {"id": "linear-combination", "term": "Linear combination", "def": "A sum of vectors, each scaled by a number, such as c1 a1 + c2 a2. It is the only way to build new vectors using just adding and scaling.", "where": "/course/01-vectors-and-spaces#linear-combinations-and-span"},
  {"id": "span", "term": "Span", "def": "The set of all linear combinations of some vectors, that is, every point you can reach by scaling and adding them. It is always flat and always contains the origin.", "where": "/course/01-vectors-and-spaces#linear-combinations-and-span"},
  {"id": "linear-independence", "term": "Linear independence", "aka": ["independent"], "def": "A set of vectors is independent when none of them is already in the span of the others. Equivalently, the only combination that gives the zero vector is the one with every coefficient 0.", "where": "/course/01-vectors-and-spaces#independence-basis-and-dimension"},
  {"id": "basis", "term": "Basis", "def": "An independent set of vectors that spans the space: enough arrows with none wasted. Every vector in the space then has exactly one list of coefficients in that basis.", "where": "/course/01-vectors-and-spaces#independence-basis-and-dimension"},
  {"id": "dimension", "term": "Dimension", "def": "The number of vectors in any basis of a space. It is the same for every basis, so a plane through the origin has dimension 2 whatever arrows you use to describe it.", "where": "/course/01-vectors-and-spaces#independence-basis-and-dimension"},
  {"id": "coordinates", "term": "Coordinates", "def": "The numbers that say how many steps along each basis vector reach a point. The same vector has different coordinates in different bases.", "where": "/course/01-vectors-and-spaces#coordinates-are-a-choice"},
]
