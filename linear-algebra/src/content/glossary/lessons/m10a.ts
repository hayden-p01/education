import type { GlossaryTerm } from '../types'

/** Terms first defined in /course/10a-eigenvectors. */
export const terms: GlossaryTerm[] = [
  {"id": "eigenvector", "term": "Eigenvector", "def": "A nonzero vector that a matrix only stretches, shrinks or flips, without turning it to a new direction. Applying the matrix to it gives back the same vector times a number.", "where": "/course/10a-eigenvectors#directions-that-do-not-turn"},
  {"id": "eigenvalue", "term": "Eigenvalue", "def": "The number an eigenvector is multiplied by when the matrix is applied to it. It is the stretch factor along that eigen direction, and a negative value means the direction is flipped.", "where": "/course/10a-eigenvectors#directions-that-do-not-turn"},
  {"id": "characteristic-polynomial", "term": "Characteristic polynomial", "def": "The polynomial det(A − λI) in the unknown λ. Its roots are the eigenvalues of A. It is a teaching tool for small matrices, not how software finds eigenvalues.", "where": "/course/10a-eigenvectors#finding-them-det-a-i-0"},
  {"id": "diagonalization", "term": "Diagonalization", "aka": ["eigendecomposition"], "def": "Writing a matrix as A = P D P⁻¹ with D diagonal, so that in the eigenvector basis the map is a pure stretch of each axis. It needs n independent eigenvectors.", "where": "/course/10a-eigenvectors#diagonalization-the-best-basis"},
  {"id": "eigenbasis", "term": "Eigenbasis", "def": "A basis made of eigenvectors of a matrix. In eigenbasis coordinates the matrix acts by scaling each coordinate by its eigenvalue, with no mixing between axes.", "where": "/course/10a-eigenvectors#diagonalization-the-best-basis"},
  {"id": "trace", "term": "Trace", "def": "The sum of the diagonal entries of a square matrix. It equals the sum of the eigenvalues, so it is one of the numbers a map keeps no matter which basis you write it in.", "where": "/course/10a-eigenvectors#finding-them-det-a-i-0"},
]
