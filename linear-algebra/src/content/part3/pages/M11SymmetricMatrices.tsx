import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Term } from '../../../components'
import { CovarianceCloud } from '../widgets/m11/CovarianceCloud'
import { QuadraticFormExplorer } from '../widgets/m11/QuadraticFormExplorer'
import { StepSizeBowl } from '../widgets/m11/StepSizeBowl'
import { RotateScaleRotate } from '../widgets/m11/figures'
import '../styles/m11.css'

export default function M11SymmetricMatrices() {
  return (
    <div className="m11">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/08-orthogonal-matrices#the-inverse-is-the-transpose">lesson 08</Link>: an orthogonal matrix <M>{String.raw`Q`}</M> has <M>{String.raw`Q^\top Q = I`}</M>, so it rotates or reflects and keeps lengths and angles, and its inverse is its transpose.
          </li>
          <li>
            From <Link to="/course/10a-eigenvectors#diagonalization-the-best-basis">lesson 10A</Link>: an eigenpair <M>{String.raw`(\lambda, \mathbf{v})`}</M> satisfies <M>{String.raw`A\mathbf{v} = \lambda\mathbf{v}`}</M>, and <M>{String.raw`A = PDP^{-1}`}</M> when there are <M>{String.raw`n`}</M> independent eigenvectors.
          </li>
          <li>
            From <Link to="/course/06-dot-products-and-projection#what-the-dot-product-measures">lesson 06</Link>: the dot product <M>{String.raw`\mathbf{u}^\top\mathbf{v}`}</M> measures alignment, and perpendicular vectors have dot product zero.
          </li>
        </ul>
      </Refresher>

      <p>
        Covariance matrices, Hessians, <M>{String.raw`A^\top A`}</M> and graph Laplacians turn up constantly, and in every case the eigenvectors come out perpendicular and the eigenvalues come out real. A general matrix promises neither (lesson 10B shows eigenvalues that are complex). What do these matrices share that makes them so well behaved? The answer decides how you compute with them, how you read a covariance matrix of pose keypoints, and how large a learning rate can be.
      </p>

      <H3>Why symmetric matrices are special</H3>
      <p>
        A matrix is <Term id="symmetric-matrix">symmetric</Term> when it equals its own transpose, <M>{String.raw`A^\top = A`}</M>: the entry in row <M>{String.raw`i`}</M>, column <M>{String.raw`j`}</M> equals the entry in row <M>{String.raw`j`}</M>, column <M>{String.raw`i`}</M>. Take the smallest interesting example, <M>{String.raw`A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}`}</M>, and predict before computing. The matrix treats the two diagonal directions of the plane alike, so guess that <M>{String.raw`(1, 1)`}</M> and <M>{String.raw`(1, -1)`}</M> are special.
      </p>
      <p>
        Check by hand. <M>{String.raw`A(1, 1) = (2 + 1,\ 1 + 2) = (3, 3) = 3\,(1, 1)`}</M>, so <M>{String.raw`(1, 1)`}</M> is an eigenvector with eigenvalue 3. <M>{String.raw`A(1, -1) = (2 - 1,\ 1 - 2) = (1, -1)`}</M>, so <M>{String.raw`(1, -1)`}</M> is an eigenvector with eigenvalue 1. Their dot product is <M>{String.raw`1 \cdot 1 + 1 \cdot (-1) = 0`}</M>: they are perpendicular. As a cross-check, <M>{String.raw`\det(A - \lambda I) = (2 - \lambda)^2 - 1 = 0`}</M> gives <M>{String.raw`\lambda = 3`}</M> and <M>{String.raw`\lambda = 1`}</M>.
      </p>
      <p>
        The picture is the unit circle after the map. A general matrix turns the circle into a tilted ellipse whose axes are not tied to the eigenvectors, and may also shear and rotate it. A symmetric matrix sends the circle to an ellipse whose perpendicular axes <em>are</em> the eigenvector directions: it stretches along an orthogonal frame, with no shear and no net rotation. The figure in the next section draws exactly this for the matrix above.
      </p>
      <h4>Derivation: why the eigenvectors are perpendicular</h4>
      <p>
        Take two eigenpairs with different eigenvalues, <M>{String.raw`A\mathbf{v} = \lambda\mathbf{v}`}</M> and <M>{String.raw`A\mathbf{w} = \mu\mathbf{w}`}</M> with <M>{String.raw`\lambda \ne \mu`}</M>. Compute the number <M>{String.raw`\mathbf{v}^\top A \mathbf{w}`}</M> in two ways.
      </p>
      <Math>{String.raw`\mathbf{v}^\top (A\mathbf{w}) = \mathbf{v}^\top (\mu\mathbf{w}) = \mu\, (\mathbf{v}^\top\mathbf{w})`}</Math>
      <p>Read it as: apply <M>{String.raw`A`}</M> to <M>{String.raw`\mathbf{w}`}</M> first, then take the dot product with <M>{String.raw`\mathbf{v}`}</M>.</p>
      <Math>{String.raw`\mathbf{v}^\top A \mathbf{w} = (A^\top \mathbf{v})^\top \mathbf{w} = (A\mathbf{v})^\top \mathbf{w} = \lambda\, (\mathbf{v}^\top\mathbf{w})`}</Math>
      <p>Now move <M>{String.raw`A`}</M> across the dot product. Moving it turns <M>{String.raw`A`}</M> into <M>{String.raw`A^\top`}</M>, and symmetry says <M>{String.raw`A^\top = A`}</M>.</p>
      <Math>{String.raw`(\lambda - \mu)\,(\mathbf{v}^\top\mathbf{w}) = 0 \quad\Rightarrow\quad \mathbf{v}^\top\mathbf{w} = 0`}</Math>
      <p>
        Subtract the two results. Since <M>{String.raw`\lambda - \mu \ne 0`}</M>, the dot product must be zero. The insight: a symmetric matrix can be moved from one side of a dot product to the other, and that is exactly what keeps its eigen axes perpendicular. A matrix that is not symmetric has no such identity, so its eigenvectors can lean at any angle.
      </p>
      <p>
        <b>Result.</b> The eigenvalues of a real symmetric matrix are real. <b>Intuition.</b> A complex eigenvalue means the map turns a plane (a rotation, like <M>{String.raw`\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}`}</M>), and a symmetric map has no rotational part. The same move-it-across identity, written with complex vectors, shows that <M>{String.raw`\lambda`}</M> equals its own complex conjugate, so it is real.
      </p>
      <p>
        Where do symmetric matrices come from? For any matrix <M>{String.raw`A`}</M>, both <M>{String.raw`A^\top A`}</M> and <M>{String.raw`AA^\top`}</M> are symmetric, because <M>{String.raw`(A^\top A)^\top = A^\top A`}</M>. Covariance matrices are of this kind (last section). The matrix of second derivatives of a smooth function, its <Term id="hessian">Hessian</Term>, is symmetric because the order of partial derivatives does not matter. A graph Laplacian is symmetric because an undirected edge between two nodes counts the same in both directions. <Link to="/course/12a-svd">Lesson 12A</Link> builds the SVD out of the first kind.
      </p>
      <Code lang="python" file="symmetric_tame.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)

# 1. A random symmetric matrix: real eigenvalues, orthonormal eigenvectors (float64)
B = rng.normal(size=(5, 5))
S = B + B.T
lam, Q = np.linalg.eigh(S)                 # eigh: for symmetric input, ascending order
print("S shape", S.shape, "lam shape", lam.shape, "Q shape", Q.shape)
print("eigenvalues (real, ascending):", np.round(lam, 3))
print("max |Q^T Q - I|:", np.abs(Q.T @ Q - np.eye(5)).max())
print("max |S - Q diag(lam) Q^T|:", np.abs(S - Q @ np.diag(lam) @ Q.T).max())

# 2. The same matrix through eig, and a non-symmetric one
w, V = np.linalg.eig(S)
print("eig order (unsorted):", np.round(w, 3))
N = rng.normal(size=(5, 5))                # not symmetric
wn, Vn = np.linalg.eig(N)
print("non-symmetric eigenvalues:", np.round(wn, 2))
print("a rotation by 90 degrees has eigenvalues", np.linalg.eig(np.array([[0.0, -1.0], [1.0, 0.0]]))[0])
print("max |V^T V - I| for N:", np.abs(Vn.conj().T @ Vn - np.eye(5)).max().round(2))

# 3. Repeated eigenvalue: eig does not promise perpendicular vectors, eigh does
R = np.linalg.qr(rng.normal(size=(4, 4)))[0]
T = R @ np.diag([2.0, 2.0, 2.0, 5.0]) @ R.T
_, Ve = np.linalg.eig(T)
_, Vh = np.linalg.eigh(T)
print("repeated eigenvalue, eig :", np.abs(Ve.T @ Ve - np.eye(4)).max())
print("repeated eigenvalue, eigh:", np.abs(Vh.T @ Vh - np.eye(4)).max())

# 4. eigh reads ONE triangle (the lower one by default) and never checks symmetry
M = np.array([[2.0, 99.0], [1.0, 2.0]])    # upper-right entry should be 1
print("eigh(M):", np.linalg.eigh(M)[0], " (as if M were [[2,1],[1,2]])")
print("eig(M) :", np.sort(np.linalg.eig(M)[0]), " (the true eigenvalues)")
print("allclose(M, M.T):", np.allclose(M, M.T))
`}</Code>
      <p>
        Section 1 shows the promise: <code>eigh</code> returns real eigenvalues (in ascending order) and eigenvectors with <M>{String.raw`Q^\top Q = I`}</M> to about 1e-16. Section 2 shows what you lose with <code>eig</code>: the eigenvalue order is arbitrary, and a general matrix can have complex eigenvalues and eigenvectors that are far from perpendicular (0.99 off here). Section 3 is the sharpest: with a repeated eigenvalue, <code>eig</code> returned eigenvectors that are 0.76 away from orthonormal, while <code>eigh</code> stayed exact.
      </p>
      <GoesWrong
        title="eig on a symmetric matrix, and eigh on a matrix that is not"
        symptom={<>Calling <code>np.linalg.eig</code> on a covariance matrix gives eigenvalues in no particular order, and when eigenvalues repeat the eigenvectors can be far from perpendicular (0.76 off in the code above). If the matrix is only almost symmetric and has a nearly repeated eigenvalue, you can even get a tiny imaginary part, such as <code>1+1e-09j</code>. The reverse bug is quieter: <code>np.linalg.eigh</code> returns plausible real numbers for a matrix that is not symmetric. In the code above it reports eigenvalues 1 and 3 for a matrix whose true eigenvalues are about -7.95 and 11.95.</>}
        cause={<><code>eig</code> makes no use of symmetry, so it promises neither order nor orthogonality. <code>eigh</code> assumes symmetry and does not check it: the NumPy documentation says it uses only one triangle of the input (the lower one by default) and ignores the other.</>}
        fix={<>Use <code>eigh</code> for symmetric input. When round-off makes a matrix inexactly symmetric, symmetrize with <code>(A + A.T) / 2</code> first, and assert <code>np.allclose(A, A.T)</code> before you call <code>eigh</code> so a real bug cannot hide.</>}
      />

      <H3>The spectral theorem: rotate, scale, rotate back</H3>
      <p>
        Lesson 10A wrote a diagonalizable matrix as <M>{String.raw`A = PDP^{-1}`}</M>, and a matrix could fail to have enough eigenvectors. For a symmetric matrix the eigenvectors are perpendicular, so we can scale each to length 1 and stack them as the columns of an orthogonal matrix <M>{String.raw`Q`}</M>. Predict the result: <M>{String.raw`P = Q`}</M> is now orthogonal, and its inverse is its transpose (<Link to="/course/08-orthogonal-matrices#the-inverse-is-the-transpose">lesson 08</Link>), so the formula should read <M>{String.raw`Q \Lambda Q^\top`}</M> with no inverse to compute.
      </p>
      <p>
        This is the <Term id="spectral-theorem">spectral theorem</Term>. Every real symmetric matrix factors as <M>{String.raw`Q\Lambda Q^\top`}</M>, with <M>{String.raw`Q`}</M> orthogonal (columns <M>{String.raw`\mathbf{q}_i`}</M>, the unit eigenvectors) and <M>{String.raw`\Lambda`}</M> diagonal (the real eigenvalues). It never fails: a symmetric matrix always has a full set of <M>{String.raw`n`}</M> perpendicular eigenvectors, even when eigenvalues repeat.
      </p>
      <p>
        Work it out by hand for <M>{String.raw`A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}`}</M>. The unit eigenvectors are <M>{String.raw`\mathbf{q}_1 = (1, 1)/\sqrt{2}`}</M> and <M>{String.raw`\mathbf{q}_2 = (-1, 1)/\sqrt{2}`}</M>, so
      </p>
      <Math>{String.raw`Q = \tfrac{1}{\sqrt{2}}\begin{bmatrix} 1 & -1 \\ 1 & 1 \end{bmatrix}, \qquad \Lambda = \begin{bmatrix} 3 & 0 \\ 0 & 1 \end{bmatrix}`}</Math>
      <p>
        This <M>{String.raw`Q`}</M> is a rotation by 45 degrees. Read <M>{String.raw`A\mathbf{x} = Q\Lambda Q^\top\mathbf{x}`}</M> from the right: <M>{String.raw`Q^\top`}</M> rotates the eigen axes onto the coordinate axes, <M>{String.raw`\Lambda`}</M> stretches the first axis by 3 and leaves the second alone, and <M>{String.raw`Q`}</M> rotates back. The figure shows the unit circle through all three steps.
      </p>
      <RotateScaleRotate />
      <p>
        There is a second reading. Multiply the columns of <M>{String.raw`Q`}</M> by the rows of <M>{String.raw`\Lambda Q^\top`}</M> and the product becomes a sum of rank-1 pieces:
      </p>
      <Math>{String.raw`A = Q \Lambda Q^\top = \sum_i \lambda_i\, \mathbf{q}_i \mathbf{q}_i^\top`}</Math>
      <p>
        Each <M>{String.raw`\mathbf{q}_i\mathbf{q}_i^\top`}</M> is the projection onto the line through <M>{String.raw`\mathbf{q}_i`}</M> (<Link to="/course/06-dot-products-and-projection#projection-onto-a-line">lesson 06</Link>), so <M>{String.raw`A`}</M> is a weighted sum of projections onto perpendicular directions. In the example, <M>{String.raw`3 \cdot \tfrac12\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix} + 1 \cdot \tfrac12\begin{bmatrix} 1 & -1 \\ -1 & 1 \end{bmatrix} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}`}</M>. Because the factorization is so clean, any function of <M>{String.raw`A`}</M> just acts on <M>{String.raw`\Lambda`}</M>: <M>{String.raw`A^k = Q\Lambda^k Q^\top`}</M>, <M>{String.raw`A^{-1} = Q\Lambda^{-1}Q^\top`}</M>, <M>{String.raw`\sqrt{A} = Q\sqrt{\Lambda}Q^\top`}</M>. For our matrix the eigenvalues of <M>{String.raw`A^2`}</M> are 9 and 1, and those of <M>{String.raw`A^{-1}`}</M> are <M>{String.raw`1/3`}</M> and 1.
      </p>
      <p>
        The next lesson drops the "back" part: when the matrix is not symmetric (or not even square), the two rotations differ, and the result is the SVD.
      </p>
      <Code lang="python" file="spectral_two_ways.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)
B = rng.normal(size=(3, 3))
A = B @ B.T + np.eye(3)                    # symmetric and positive definite
lam, Q = np.linalg.eigh(A)
print("shapes: A", A.shape, "lam", lam.shape, "Q", Q.shape)

# Way 1: Q diag(lam) Q^T
A1 = Q @ np.diag(lam) @ Q.T
# Way 2: a sum of three rank-1 projections lam_i q_i q_i^T
A2 = sum(lam[i] * np.outer(Q[:, i], Q[:, i]) for i in range(3))
print("way 1 error:", np.abs(A - A1).max())
print("way 2 error:", np.abs(A - A2).max())
print("ranks of the pieces:", [np.linalg.matrix_rank(np.outer(Q[:, i], Q[:, i])) for i in range(3)])

# Functions of A just act on lam
inv = Q @ np.diag(1 / lam) @ Q.T
sqrtA = Q @ np.diag(np.sqrt(lam)) @ Q.T
cube = Q @ np.diag(lam ** 3) @ Q.T
print("A^-1 error:  ", np.abs(inv - np.linalg.inv(A)).max())
print("sqrtA @ sqrtA error:", np.abs(sqrtA @ sqrtA - A).max())
print("A^3 error:   ", np.abs(cube - A @ A @ A).max())
`}</Code>
      <p>
        Both ways rebuild <M>{String.raw`A`}</M> to about 5e-15, each piece <M>{String.raw`\mathbf{q}_i\mathbf{q}_i^\top`}</M> has rank 1, and the inverse, the square root and the cube all agree with the direct computation once you act on the eigenvalues only.
      </p>
      <GoDeeper to="/advanced/why-spectral-and-svd#the-spectral-theorem-maximize-deflate-repeat">The advanced lesson (A2) proves the spectral theorem by maximizing the quadratic form, deflating, and repeating, so you see why the eigenvectors come out perpendicular and never defective.</GoDeeper>

      <H3>Quadratic forms: ellipses and bowls</H3>
      <p>
        A symmetric matrix also defines a scalar function of a vector. For <M>{String.raw`A = \begin{bmatrix} a & b \\ b & c \end{bmatrix}`}</M>, the <Term id="quadratic-form">quadratic form</Term> is
      </p>
      <Math>{String.raw`\mathbf{x}^\top A \mathbf{x} = a x_1^2 + 2b\, x_1 x_2 + c\, x_2^2`}</Math>
      <p>
        It takes a vector and returns one number, and the off-diagonal entry <M>{String.raw`b`}</M> is the cross term. For our example <M>{String.raw`A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}`}</M> it is <M>{String.raw`2x_1^2 + 2x_1x_2 + 2x_2^2`}</M>. What does the set where it equals 1 look like? Predict first with an easy case: for <M>{String.raw`\operatorname{diag}(4, 1)`}</M> there is no cross term and the contour is <M>{String.raw`4x_1^2 + x_2^2 = 1`}</M>, an ellipse with semi-axes <M>{String.raw`1/2`}</M> and 1. The big eigenvalue gets the short axis, because the function climbs fastest there.
      </p>
      <p>
        The cross term only tilts the picture, and rotating into the eigenbasis removes it. With <M>{String.raw`\mathbf{y} = Q^\top\mathbf{x}`}</M> the coordinates along the eigenvectors,
      </p>
      <Math>{String.raw`\mathbf{x}^\top A \mathbf{x} = \mathbf{x}^\top Q\Lambda Q^\top \mathbf{x} = \mathbf{y}^\top \Lambda \mathbf{y} = \lambda_1 y_1^2 + \lambda_2 y_2^2`}</Math>
      <p>
        Check with <M>{String.raw`\mathbf{x} = (1, 0)`}</M> on our example: the form gives 2. In eigen coordinates <M>{String.raw`\mathbf{y} = Q^\top(1, 0) = (1, -1)/\sqrt{2}`}</M>, and <M>{String.raw`3 \cdot \tfrac12 + 1 \cdot \tfrac12 = 2`}</M>. So the contour <M>{String.raw`\mathbf{x}^\top A\mathbf{x} = 1`}</M> is an ellipse with semi-axis <M>{String.raw`1/\sqrt{3} \approx 0.58`}</M> along <M>{String.raw`\mathbf{q}_1`}</M> and <M>{String.raw`1/\sqrt{1} = 1`}</M> along <M>{String.raw`\mathbf{q}_2`}</M>. In general the axes point along the eigenvectors with length <M>{String.raw`1/\sqrt{\lambda}`}</M>. If one eigenvalue is negative the contour is a hyperbola, and if one is zero it is a pair of parallel lines. Try it below: drag the sliders, or press Step to sweep <M>{String.raw`c`}</M> from -1 to 3 and watch the ellipse stretch, turn into lines, and then open into a hyperbola.
      </p>
      <QuadraticFormExplorer />
      <p>
        The surface <M>{String.raw`z = \mathbf{x}^\top A\mathbf{x}`}</M> has three shapes. If all <M>{String.raw`\lambda > 0`}</M>, it is a bowl with one minimum and the matrix is <Term id="positive-definite">positive definite</Term>. If some <M>{String.raw`\lambda = 0`}</M> and the rest are positive, it is a flat-bottomed valley, and the matrix is positive semidefinite. If the signs are mixed, it is a saddle: up in one direction, down in another.
      </p>
      <p>
        <b>Result.</b> <M>{String.raw`A^\top A`}</M> is always at least positive semidefinite, and positive definite exactly when <M>{String.raw`A`}</M> has independent columns. <b>Intuition.</b> <M>{String.raw`\mathbf{x}^\top A^\top A\mathbf{x} = (A\mathbf{x})^\top(A\mathbf{x}) = \lVert A\mathbf{x}\rVert^2 \ge 0`}</M>, a squared length, and it is zero only if <M>{String.raw`A\mathbf{x} = \mathbf{0}`}</M>, which independent columns rule out for <M>{String.raw`\mathbf{x} \ne \mathbf{0}`}</M>.
      </p>
      <Note kind="key" label="Quick refresher: gradient and Hessian of a quadratic">
        <p>For a scalar function of <M>{String.raw`n`}</M> variables, the gradient is the <M>{String.raw`n \times 1`}</M> column of first derivatives and the Hessian is the <M>{String.raw`n \times n`}</M> matrix of second derivatives, entry <M>{String.raw`(i, j)`}</M> being <M>{String.raw`\partial^2 f / \partial x_i \partial x_j`}</M>. Take <M>{String.raw`f = x_1^2 + x_1x_2 + x_2^2`}</M>, which is <M>{String.raw`\tfrac12\mathbf{x}^\top A\mathbf{x}`}</M> with our <M>{String.raw`A`}</M>. The gradient is <M>{String.raw`(2x_1 + x_2,\ x_1 + 2x_2) = A\mathbf{x}`}</M>. Differentiate once more: the second derivatives are 2, 1, 1, 2, which is <M>{String.raw`A`}</M> itself. So the Hessian of a quadratic is its matrix, and its eigenvalues are the curvature along each eigen direction (lesson 16A returns to this).</p>
      </Note>
      <p>
        Why does the shape matter for training? Run gradient descent on <M>{String.raw`f = \tfrac12\mathbf{x}^\top A\mathbf{x}`}</M>: the update is <M>{String.raw`\mathbf{x} \leftarrow \mathbf{x} - \eta A\mathbf{x} = (I - \eta A)\mathbf{x}`}</M>. In eigen coordinates this splits into independent scalar updates.
      </p>
      <Math>{String.raw`y_i \leftarrow (1 - \eta\lambda_i)\, y_i \qquad\Rightarrow\qquad y_i^{(k)} = (1 - \eta\lambda_i)^k\, y_i^{(0)}`}</Math>
      <p>
        Each component shrinks if <M>{String.raw`|1 - \eta\lambda_i| < 1`}</M>, that is <M>{String.raw`0 < \eta < 2/\lambda_i`}</M>. All components shrink only if <M>{String.raw`\eta < 2/\lambda_{\max}`}</M>. Hand check with eigenvalues 3 and 1 (our <M>{String.raw`A`}</M>): the limit is <M>{String.raw`2/3 \approx 0.67`}</M>. With <M>{String.raw`\eta = 0.5`}</M> the factors are <M>{String.raw`1 - 1.5 = -0.5`}</M> and <M>{String.raw`1 - 0.5 = 0.5`}</M>, so both shrink. With <M>{String.raw`\eta = 0.7`}</M> the first factor is <M>{String.raw`1 - 2.1 = -1.1`}</M>, which grows by 10% each step and flips sign: divergence. The slow direction, the one with the smallest eigenvalue, shrinks by <M>{String.raw`1 - \eta\lambda_{\min}`}</M> per step, so a big eigenvalue ratio means a step size that is safe for the steep direction crawls along the flat one.
      </p>
      <Code lang="python" file="psd_and_step_size.py">{String.raw`
import numpy as np

rng = np.random.default_rng(2)

# 1. A^T A is never negative; it has a zero eigenvalue when A has dependent columns
A = rng.normal(size=(6, 3))
print("independent columns:", np.round(np.linalg.eigvalsh(A.T @ A), 4))
A_def = A.copy()
A_def[:, 2] = A_def[:, 0] + A_def[:, 1]     # third column is a combination of the others
print("dependent columns:  ", np.round(np.linalg.eigvalsh(A_def.T @ A_def), 10))

# 2. Gradient descent on f(x) = 1/2 x^T H x with eigenvalues 100 and 1
c, s = np.cos(0.4), np.sin(0.4)
Q = np.array([[c, -s], [s, c]])
H = Q @ np.diag([100.0, 1.0]) @ Q.T
lam_max = np.linalg.eigvalsh(H).max()
print("2/lambda_max =", 2 / lam_max)
for share in [0.5, 0.99, 1.01]:
    eta = share * 2 / lam_max
    x = Q @ np.array([0.15, 1.0])
    for _ in range(200):
        x = x - eta * (H @ x)               # the gradient of f is H x
    print(f"eta = {share:.2f} x 2/lam_max   final |x| = {np.linalg.norm(x):.3g}")
`}</Code>
      <p>
        The eigenvalues of <M>{String.raw`A^\top A`}</M> are all positive for independent columns, and a zero appears when one column is the sum of the other two (the printed <code>-0.</code> is round-off around zero). In the descent test, 0.5 and 0.99 times <M>{String.raw`2/\lambda_{\max}`}</M> shrink (the second one slowly, because the factor is close to -1), while 1.01 times the limit ends with norm 7.9 and growing.
      </p>
      <InTheWild title="The Harris corner detector" field="Vision">
        <p>
          Harris and Stephens (1988) find corners from the image gradients <M>{String.raw`I_x, I_y`}</M>. In a small window around each pixel, form the 2×2 matrix <M>{String.raw`M = \begin{bmatrix} \sum I_x^2 & \sum I_xI_y \\ \sum I_xI_y & \sum I_y^2 \end{bmatrix}`}</M> (the structure tensor). It is symmetric, so its eigenvalues are real and measure the intensity change along two perpendicular directions. Both large means a corner, one large means an edge, both small means flat ground. Its quadratic form <M>{String.raw`\mathbf{u}^\top M\mathbf{u}`}</M> is the total squared intensity change when the window slides by <M>{String.raw`\mathbf{u}`}</M>. To avoid computing eigenvalues at every pixel, the paper's score uses <M>{String.raw`\det M - k\,(\operatorname{tr} M)^2`}</M>, with <M>{String.raw`k`}</M> usually between 0.04 and 0.06.
        </p>
      </InTheWild>
      <InTheWild title="Loss curvature and the stability limit" field="Training">
        <p>
          The Hessian of a loss is symmetric, and its top eigenvalue measures sharpness. For a quadratic loss, gradient descent is stable only below <M>{String.raw`2/\lambda_{\max}`}</M>, which is why a learning rate that works early can diverge once training moves into a sharper region. Cohen et al. (ICLR 2021, &quot;Gradient Descent on Neural Networks Typically Occurs at the Edge of Stability&quot;) measured this on real networks: with full-batch gradient descent, the largest Hessian eigenvalue rises until it sits just above <M>{String.raw`2/\eta`}</M> and then hovers there. The widget shows the quadratic case with eigenvalues 100 and 1.
        </p>
        <StepSizeBowl />
        <p>
          Below half the limit, the fast component dies at once and the slow one creeps (watch the magenta curve in the lower plot). Between half and the full limit, the fast component flips sign every step, so the path zig-zags across the narrow valley while still converging. Past the limit it grows without bound.
        </p>
      </InTheWild>

      <H3>Covariance matrices and their square roots</H3>
      <Note kind="key" label="Quick refresher: variance and covariance">
        <p>The variance of a feature is the average squared distance from its mean. The covariance of two features is the average of the product of their offsets from the means: positive when they rise together, negative when one rises as the other falls, near zero when unrelated. For three samples with <M>{String.raw`x = (1, 2, 3)`}</M> and <M>{String.raw`y = (1, 3, 2)`}</M> the means are 2 and 2, the offsets are <M>{String.raw`(-1, 0, 1)`}</M> and <M>{String.raw`(-1, 1, 0)`}</M>, so var<M>{String.raw`(x) = (1 + 0 + 1)/2 = 1`}</M>, var<M>{String.raw`(y) = (1 + 1 + 0)/2 = 1`}</M> and cov<M>{String.raw`(x, y) = (1 + 0 + 0)/2 = 0.5`}</M>. We divide by <M>{String.raw`n - 1 = 2`}</M>, the usual sample convention. The <Term id="covariance-matrix">covariance matrix</Term> collects them: variances on the diagonal and covariances off it, here <M>{String.raw`\begin{bmatrix} 1 & 0.5 \\ 0.5 & 1 \end{bmatrix}`}</M>.</p>
      </Note>
      <p>
        Picture a cloud of centered data points with a tilted elliptical shape. The covariance matrix is the algebra of that ellipse. Correlated features give a tilted ellipse, uncorrelated features give an axis-aligned one. Stack the centered data as rows of <M>{String.raw`X`}</M> (shape <M>{String.raw`n \times d`}</M>). Then
      </p>
      <Math>{String.raw`C = \frac{X^\top X}{n - 1}`}</Math>
      <p>
        In the refresher, <M>{String.raw`X`}</M> has rows <M>{String.raw`(-1, -1), (0, 1), (1, 0)`}</M>, and <M>{String.raw`X^\top X = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}`}</M>, the matrix from the start of the lesson, so <M>{String.raw`C = \tfrac12 X^\top X`}</M> as computed. Since <M>{String.raw`C`}</M> is of the form <M>{String.raw`A^\top A`}</M>, it is symmetric and positive semidefinite, and the spectral theorem applies. Predict what that says: the eigenvector with the largest eigenvalue points along the long axis of the cloud, and the eigenvalue is the variance along it, because the variance along a unit direction <M>{String.raw`\mathbf{u}`}</M> is the quadratic form <M>{String.raw`\mathbf{u}^\top C\mathbf{u}`}</M> (<Link to="/course/13-pca-and-low-rank#the-direction-of-most-variance">lesson 13</Link> maximizes it). Our <M>{String.raw`C`}</M> has eigenvalues 1.5 and 0.5, with the long axis along <M>{String.raw`(1, 1)`}</M>. Shape a cloud below and see all of it at once.
      </p>
      <CovarianceCloud />
      <p>
        Two operations use <M>{String.raw`C`}</M> to measure or reshape the cloud. The <Term id="mahalanobis-distance">Mahalanobis distance</Term> of a point from the center, <M>{String.raw`\sqrt{\mathbf{d}^\top C^{-1}\mathbf{d}}`}</M>, measures it in the ellipse's own units, so points on the same ellipse are equally far. <Term id="whitening">Whitening</Term> maps <M>{String.raw`\mathbf{d} \mapsto C^{-1/2}\mathbf{d}`}</M>, where <M>{String.raw`C^{-1/2} = Q\Lambda^{-1/2}Q^\top`}</M>. It turns the ellipse back into a circle: every direction now has variance 1 and no correlation. (Pick the Whitened view above to see it.)
      </p>
      <h4>Two square roots</h4>
      <p>
        A square root of <M>{String.raw`C`}</M> is any matrix that multiplies with its transpose to give <M>{String.raw`C`}</M>. There are two standard ones. The symmetric root <M>{String.raw`Q\sqrt{\Lambda}Q^\top`}</M> comes from the spectral theorem. The <Term id="cholesky-decomposition">Cholesky factor</Term> is the lower-triangular <M>{String.raw`L`}</M> in <M>{String.raw`C = LL^\top`}</M>. By hand for <M>{String.raw`\Sigma = \begin{bmatrix} 4 & 2 \\ 2 & 2 \end{bmatrix}`}</M>: the first diagonal entry is <M>{String.raw`l_{11} = \sqrt{4} = 2`}</M>, then <M>{String.raw`l_{21} = 2/l_{11} = 1`}</M>, then <M>{String.raw`l_{22} = \sqrt{2 - l_{21}^2} = 1`}</M>. So <M>{String.raw`L = \begin{bmatrix} 2 & 0 \\ 1 & 1 \end{bmatrix}`}</M>, and <M>{String.raw`LL^\top = \begin{bmatrix} 4 & 2 \\ 2 & 2 \end{bmatrix}`}</M>. Both roots map the unit circle onto the same covariance ellipse, but they send a given point of the circle to different places (the Unit circle through L view shows the two dots).
      </p>
      <p>
        <b>Result.</b> If <M>{String.raw`\mathbf{z}`}</M> has independent standard normal entries, then <M>{String.raw`L\mathbf{z}`}</M> has covariance <M>{String.raw`LL^\top = A`}</M>. <b>Intuition.</b> <M>{String.raw`\mathbf{z}`}</M> is a round cloud and <M>{String.raw`L`}</M> stretches and shears it into the ellipse of <M>{String.raw`A`}</M>. For example <M>{String.raw`\mathbf{z} = (1, 1)`}</M> becomes <M>{String.raw`L\mathbf{z} = (2, 2)`}</M> for the <M>{String.raw`L`}</M> above. Cholesky also does a second job: it fails exactly when the matrix is not positive definite, so <code>np.linalg.cholesky</code> doubles as the standard positive-definiteness test (it raises <code>LinAlgError</code>). It solves positive definite systems about twice as fast as LU, which is why Gaussian-process and Kalman-filter code uses it.
      </p>
      <h4>Running example: fall detection, the principal axis of a body</h4>
      <p>
        A pose model gives 17 keypoints <M>{String.raw`(x, y)`}</M> for one person. Center them and form the 2×2 covariance matrix of the points. Call <code>eigh</code>: the eigenvector of the larger eigenvalue is the body axis, its angle from vertical is a fall feature, and the ratio of the two eigenvalues says how stretched the pose is. A standing person gives a near-vertical axis, a person lying down gives a near-horizontal one. No joint has to be named: the shape of the whole point set gives the axis.
      </p>
      <Code lang="python" file="cov_cholesky_fall.py">{String.raw`
import numpy as np

rng = np.random.default_rng(3)

# 1. Sample a Gaussian with a chosen covariance by pushing z through the Cholesky factor
Sigma = np.array([[2.0, 1.2], [1.2, 1.0]])
L = np.linalg.cholesky(Sigma)               # lower triangular, L @ L.T == Sigma
z = rng.normal(size=(20000, 2))             # one standard normal sample per row
X = z @ L.T                                 # row i becomes (L z_i)^T
C = np.cov(X, rowvar=False)                 # X has shape (n, 2): rows are samples
print("shapes: z", z.shape, "X", X.shape, "C", C.shape)
print("L L^T - Sigma:", np.abs(L @ L.T - Sigma).max())
print("np.cov(X):\n", np.round(C, 3))
lam, Q = np.linalg.eigh(C)
print("eigenvalues:", np.round(lam, 3), " long-axis direction:", np.round(Q[:, 1], 3))

# 2. Cholesky refuses a matrix that is not positive definite
try:
    np.linalg.cholesky(np.array([[1.0, 2.0], [2.0, 1.0]]))   # eigenvalues 3 and -1
except np.linalg.LinAlgError as e:
    print("LinAlgError:", e)

# 3. Whitening divides by sqrt(eigenvalue): a near-duplicate feature blows up
f1 = rng.normal(size=500)
F = np.stack([f1, f1 + 1e-6 * rng.normal(size=500)], axis=1)   # two almost identical features
Cf = np.cov(F, rowvar=False)
w, V = np.linalg.eigh(Cf)
print("eigenvalues of the duplicate-feature covariance:", w)
W = V @ np.diag(1 / np.sqrt(w)) @ V.T
print("largest entry of C^(-1/2):", np.abs(W).max())
ridge = V @ np.diag(1 / np.sqrt(w + 1e-3)) @ V.T
print("with a 1e-3 ridge:", np.abs(ridge).max())

# 4. Fall detection: principal axis of 17 (x, y) keypoints
def body_axis(kp):
    P = kp - kp.mean(axis=0)                # (17, 2), centered
    C = P.T @ P / (len(P) - 1)
    w, V = np.linalg.eigh(C)
    v = V[:, 1]                             # eigenvector of the larger eigenvalue
    tilt = np.degrees(np.arctan2(abs(v[0]), abs(v[1])))   # angle from vertical, image y points down
    return tilt, w[1] / w[0]

t = np.linspace(0, 1, 17)
standing = np.stack([0.02 * rng.normal(size=17) + 0.05 * np.sin(6 * t), t], axis=1) * [1, 1.7]
lying = standing[:, ::-1] + 0.02 * rng.normal(size=(17, 2))
for name, kp in [("standing", standing), ("lying", lying)]:
    tilt, ratio = body_axis(kp)
    print(f"{name:8s} axis angle from vertical = {tilt:5.1f} deg, eigenvalue ratio = {ratio:7.1f}")
`}</Code>
      <p>
        Part 1 samples 20000 points as <M>{String.raw`L\mathbf{z}`}</M> and recovers <M>{String.raw`\Sigma = \begin{bmatrix} 2 & 1.2 \\ 1.2 & 1 \end{bmatrix}`}</M> to about two decimals with <code>np.cov</code>; the long axis <M>{String.raw`(-0.83, -0.56)`}</M> (the sign of an eigenvector is arbitrary) points along the cloud. Part 2 shows the failure on an indefinite matrix. Part 4 gives 2 degrees from vertical for the standing keypoints and 89 for the lying ones. The keypoints here are synthetic, not from a pose model.
      </p>
      <GoesWrong
        title="Whitening blows up the tiny eigenvalues"
        symptom={<>After whitening, a few features have enormous values and a model trained on them is erratic, or the output contains <code>inf</code> and <code>NaN</code>. In the code above, two nearly duplicate features give a covariance eigenvalue near 5e-13, and the largest entry of <M>{String.raw`C^{-1/2}`}</M> is about 7e5.</>}
        cause={<>Whitening multiplies by <M>{String.raw`C^{-1/2}`}</M>, which divides each direction by the square root of its eigenvalue. A nearly constant or duplicated feature has an eigenvalue near zero, so the noise in that direction is amplified by a huge factor.</>}
        fix={<>Add a small ridge, <code>C + eps * I</code>, or drop directions whose eigenvalue is below a threshold before taking the inverse square root. With a ridge of 1e-3 the same matrix has largest entry 16 instead of 7e5.</>}
      />
      <InTheWild title="Covariance ellipses in Kalman filters and 3D Gaussian splatting" field="Robotics">
        <p>
          A Kalman filter carries, next to its state estimate, a covariance matrix <M>{String.raw`P`}</M> that measures how uncertain the estimate is. Its eigen-ellipse is the uncertainty region: long axis, least certain direction. 3D Gaussian splatting (Kerbl et al., ACM Transactions on Graphics, 2023) stores each Gaussian's covariance as <M>{String.raw`\Sigma = R S S^\top R^\top`}</M> (their Eq. 6), a rotation <M>{String.raw`R`}</M> and per-axis scales <M>{String.raw`S`}</M>. This is the symmetric factorization of this lesson with <M>{String.raw`Q = R`}</M> and <M>{String.raw`\sqrt{\Lambda} = S`}</M>. The paper uses this form because covariance matrices have physical meaning only when positive semidefinite, and optimizing <M>{String.raw`\Sigma`}</M> directly with gradient descent can easily produce invalid ones, while any <M>{String.raw`R S S^\top R^\top`}</M> is valid by construction.
        </p>
      </InTheWild>

      <FurtherReading
        items={[
          { title: 'MIT 18.06 Linear Algebra, lecture 25: Symmetric matrices and positive definiteness (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-25-symmetric-matrices-and-positive-definiteness/', why: 'The spectral theorem and the bowl picture, with the positive definite tests worked on small matrices.' },
          { title: 'Introduction to Linear Algebra, chapter 6 (Gilbert Strang)', href: 'https://math.mit.edu/~gs/linearalgebra/', why: 'The textbook version of this lesson, with exercises; chapter 6 covers symmetric and positive definite matrices (section numbers differ between editions).' },
          { title: 'Gradient Descent on Neural Networks Typically Occurs at the Edge of Stability (Cohen et al., ICLR 2021)', href: 'https://arxiv.org/abs/2103.00065', why: 'The 2/learning-rate limit of this lesson, measured on real networks.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Use <code>np.linalg.eigh</code>, not <code>eig</code>, for any symmetric matrix such as a covariance: it is faster, returns real ascending eigenvalues and gives orthonormal eigenvectors. Assert <code>np.allclose(A, A.T)</code> first, because <code>eigh</code> silently reads one triangle. Test positive definiteness by trying <code>np.linalg.cholesky</code>, and add a small ridge before you whiten or invert a covariance. Keep a learning rate below <M>{String.raw`2/\lambda_{\max}`}</M> of the loss curvature, and expect slow progress when the eigenvalue ratio is large.
        </p>
      </Note>

      <Checks>
        <Check q={<>A symmetric matrix has eigenvalues 5, 1 and 0. What shape is the set <M>{String.raw`\mathbf{x}^\top A\mathbf{x} = 1`}</M>, which direction is it unbounded in, and what does the zero say about the matrix?</>}>
          <p>
            In eigen coordinates the set is <M>{String.raw`5y_1^2 + y_2^2 + 0\cdot y_3^2 = 1`}</M>. The <M>{String.raw`y_3`}</M> coordinate does not appear, so the set is an elliptical cylinder: an ellipse with semi-axes <M>{String.raw`1/\sqrt{5}`}</M> and 1 in the first two eigen directions, extended forever along the eigenvector of eigenvalue 0. The zero eigenvalue says the matrix is positive semidefinite and singular: that eigenvector is in its null space, <M>{String.raw`A\mathbf{x} = \mathbf{0}`}</M>, and the surface is a valley with a flat floor along that direction.
          </p>
        </Check>
        <Check q="Two eigenvectors of a matrix are not perpendicular. Can the matrix be symmetric, and which step of the argument breaks if you assume it is?">
          <p>
            If the eigenvalues are different, no. The argument computes <M>{String.raw`\mathbf{v}^\top A\mathbf{w}`}</M> two ways, and the step <M>{String.raw`\mathbf{v}^\top A\mathbf{w} = (A\mathbf{v})^\top\mathbf{w}`}</M> uses <M>{String.raw`A^\top = A`}</M>. With it you get <M>{String.raw`(\lambda - \mu)\,\mathbf{v}^\top\mathbf{w} = 0`}</M>, which forces perpendicular. So a matrix with tilted eigenvectors of different eigenvalues is not symmetric, for example <M>{String.raw`\begin{bmatrix} 1 & 1 \\ 0 & 2 \end{bmatrix}`}</M> with eigenvectors <M>{String.raw`(1, 0)`}</M> and <M>{String.raw`(1, 1)`}</M>. If the eigenvalues are equal, a symmetric matrix can still have non-perpendicular eigenvectors in that eigenspace (any vectors in it are eigenvectors), but it always also has a perpendicular choice.
          </p>
        </Check>
        <Check q="You are running gradient descent on a loss whose Hessian has eigenvalues 100 and 0.01. What limits your step size, and what does the slow direction look like in the trajectory?">
          <p>
            The largest eigenvalue limits it: <M>{String.raw`\eta < 2/100 = 0.02`}</M>, otherwise the steep component grows by <M>{String.raw`|1 - 100\eta| > 1`}</M> each step. At <M>{String.raw`\eta = 0.01`}</M> the slow component shrinks by only <M>{String.raw`1 - 0.01 \times 0.01 = 0.9999`}</M> per step, so cutting it by half takes about <M>{String.raw`\ln 2 / 10^{-4} \approx 6900`}</M> steps. In the trajectory the steep direction is solved in a few steps (with zig-zagging if <M>{String.raw`\eta`}</M> is above 0.01), and then the path crawls along the floor of the valley almost in a straight line. The ratio of 10000 between the eigenvalues is the reason.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
