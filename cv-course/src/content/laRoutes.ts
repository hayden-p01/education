// Snapshot of the sibling Linear Algebra course's routes (linear-algebra/src/content/*/index.ts).
// The advanced lessons' "Linear algebra background" lines link here. laRoutes.test.ts checks this list
// against the LA route tables whenever the sibling folder is present.

export type LaRoute = { path: string; number: string; title: string; advanced?: true }

export const LA_ROUTES: LaRoute[] = [
  { path: '/course/00-the-map', number: '00', title: "The map" },
  { path: '/course/01-vectors-and-spaces', number: '01', title: "Vectors and spaces" },
  { path: '/course/02-matrix-as-function', number: '02', title: "A matrix is a function" },
  { path: '/course/02t-arrays-and-tensors', number: '02T', title: "Arrays and tensors in code" },
  { path: '/course/03-determinant', number: '03', title: "The determinant" },
  { path: '/course/04-solving-ax-b', number: '04', title: "Solving Ax = b" },
  { path: '/course/05a-column-and-null-space', number: '05A', title: "Column space and null space" },
  { path: '/course/05b-four-subspaces', number: '05B', title: "The four fundamental subspaces" },
  { path: '/course/06-dot-products-and-projection', number: '06', title: "Dot products and projection" },
  { path: '/course/07-least-squares', number: '07', title: "Least squares" },
  { path: '/course/08-orthogonal-matrices', number: '08', title: "Orthogonal matrices" },
  { path: '/course/09-change-of-basis', number: '09', title: "Change of basis" },
  { path: '/course/10a-eigenvectors', number: '10A', title: "Eigenvectors" },
  { path: '/course/10b-eigenvalues-in-action', number: '10B', title: "Eigenvalues in action" },
  { path: '/course/11-symmetric-matrices', number: '11', title: "Symmetric matrices" },
  { path: '/course/12a-svd', number: '12A', title: "The SVD" },
  { path: '/course/12b-using-the-svd', number: '12B', title: "Using the SVD" },
  { path: '/course/13-pca-and-low-rank', number: '13', title: "PCA and low rank" },
  { path: '/course/14-derivative-is-linear', number: '14', title: "The derivative is a linear map" },
  { path: '/course/15a-matrix-gradients', number: '15A', title: "Gradients with respect to matrices" },
  { path: '/course/15b-backprop', number: '15B', title: "Backprop" },
  { path: '/course/16a-curvature-and-newton', number: '16A', title: "Curvature and Newton's method" },
  { path: '/course/16b-gauss-newton-and-lm', number: '16B', title: "Gauss-Newton and Levenberg-Marquardt" },
  { path: '/course/17-numerics', number: '17', title: "Numerics" },
  { path: '/deep/camera-matrix', number: 'D1', title: "The camera matrix" },
  { path: '/deep/fourier', number: 'D2', title: "Fourier as a change of basis" },
  { path: '/deep/neural-networks', number: 'D3', title: "A neural network as linear maps" },
  { path: '/advanced/random-projections', number: 'A1', title: "Random projections and the Johnson-Lindenstrauss lemma", advanced: true },
  { path: '/advanced/why-spectral-and-svd', number: 'A2', title: "Why the spectral theorem and the SVD are true", advanced: true },
  { path: '/advanced/matrix-norms', number: 'A3', title: "Matrix norms and the spectral norm", advanced: true },
  { path: '/advanced/randomized-svd', number: 'A4', title: "Randomized SVD and sketching", advanced: true },
  { path: '/advanced/kronecker-and-vec', number: 'A5', title: "Kronecker products and the vec trick", advanced: true },
  { path: '/advanced/lie-groups', number: 'A6', title: "The matrix exponential and Lie groups for rotations", advanced: true },
  { path: '/advanced/sparse-and-schur', number: 'A7', title: "Sparse matrices and the Schur complement", advanced: true },
  { path: '/advanced/iterative-solvers', number: 'A8', title: "Iterative solvers: power iteration, conjugate gradient and Lanczos", advanced: true },
]

const byPath = new Map(LA_ROUTES.map((r) => [r.path, r]))
export const findLaRoute = (path: string): LaRoute | undefined => byPath.get(path)

/** Cross-app link to the sibling course under the same site base (production: /education/linear-algebra/...). Use a plain <a>, not a router Link. */
export const laHref = (path: string): string => `${import.meta.env.BASE_URL}../linear-algebra${path}`
