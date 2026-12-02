import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { SvdSteps } from '../widgets/SvdSteps'
import { StretchFinder } from '../widgets/m12a/StretchFinder'
import { SubspaceMap } from '../widgets/m12a/SubspaceMap'
import '../styles/m12a.css'

export default function M12aSvd() {
  return (
    <div className="m12a">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/02-matrix-as-function">lesson 02</Link>: a matrix is a function that turns the unit circle into an ellipse, and a product of matrices acts right to left.
          </li>
          <li>
            From <Link to="/course/05b-four-subspaces">lesson 05B</Link>: the four subspaces, and the fact that rank is the dimension of both the column space and the row space.
          </li>
          <li>
            From <Link to="/course/11-symmetric-matrices#the-spectral-theorem-rotate-scale-rotate-back">lesson 11</Link>: <M>{String.raw`A^\top A`}</M> is symmetric with eigenvalues at least zero, so the spectral theorem gives it perpendicular eigenvectors.
          </li>
        </ul>
      </Refresher>

      <p>
        Eigenvectors need a square matrix and can fail to exist, yet a 1000×3 data matrix, say the box coordinates of 1000 detections on a shelf, clearly has structure. Is there one factorization that works for every matrix, square or not, and shows what the matrix really does? There is: the singular value decomposition, or SVD. It is the single most useful tool in this course, and it is built from nothing more than the spectral theorem you already have.
      </p>

      <H3>Every matrix is rotate, stretch, rotate</H3>
      <p>
        Start with a picture you know from <Link to="/course/02-matrix-as-function">lesson 02</Link>. A 2×2 matrix <M>{String.raw`A`}</M> sends every point of the unit circle to some other point, and the result is an ellipse (possibly squashed flat). An ellipse has two axes, one long and one short. The question is: which input directions land on those axes?
      </p>
      <p>
        Take the matrix we will use through the whole lesson, with its columns being the images of <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M>:
      </p>
      <Math>{String.raw`A = \begin{bmatrix}3 & 0\\ 4 & 5\end{bmatrix}`}</Math>
      <p>
        The first column <M>{String.raw`(3,4)`}</M> has length 5 and the second column <M>{String.raw`(0,5)`}</M> has length 5, and they are not perpendicular, so the circle is stretched into a tilted ellipse. Its determinant is <M>{String.raw`3\cdot 5 - 0\cdot 4 = 15`}</M>, so the ellipse has 15 times the area of the unit circle.
      </p>
      <Note kind="question" label="Predict first">
        <p>The ellipse has a longest semi-axis and a shortest one. Call their lengths <M>{String.raw`\sigma_1`}</M> and <M>{String.raw`\sigma_2`}</M>. Which single number must equal <M>{String.raw`\sigma_1\sigma_2`}</M>, since the area of an ellipse with semi-axes a and b is <M>{String.raw`\pi a b`}</M>? And what can the biggest stretch of any input be?</p>
      </Note>
      <p>
        The area of the circle is <M>{String.raw`\pi`}</M>, the area of the ellipse is <M>{String.raw`\pi\sigma_1\sigma_2`}</M>, and the ratio is <M>{String.raw`|\det A|`}</M>. So <M>{String.raw`\sigma_1\sigma_2 = 15`}</M>. The longest semi-axis is also the largest length any image <M>{String.raw`A\mathbf{x}`}</M> can have for a unit <M>{String.raw`\mathbf{x}`}</M>, so <M>{String.raw`\sigma_1`}</M> is the biggest stretch the matrix can do. We will compute them by hand in the next section: <M>{String.raw`\sigma_1 = 3\sqrt5 \approx 6.71`}</M> and <M>{String.raw`\sigma_2 = \sqrt5 \approx 2.24`}</M>, and indeed their product is 15.
      </p>
      <p>
        Here is the naming. The semi-axis lengths <M>{String.raw`\sigma_i`}</M> are the <Term id="singular-value">singular values</Term>. The unit output directions along the axes are <M>{String.raw`\mathbf{u}_i`}</M>, and the perpendicular unit inputs that land on them are <M>{String.raw`\mathbf{v}_i`}</M>. Together they are the <Term id="singular-vectors">singular vectors</Term>, and the whole story is one equation per axis:
      </p>
      <Math>{String.raw`A\mathbf{v}_i = \sigma_i \mathbf{u}_i`}</Math>
      <p>
        Stack the two equations side by side and you get <M>{String.raw`AV = U\Sigma`}</M>, where <M>{String.raw`V`}</M> and <M>{String.raw`U`}</M> have the vectors as columns and <M>{String.raw`\Sigma`}</M> is diagonal. Because <M>{String.raw`V`}</M> has orthonormal columns, <M>{String.raw`V^{-1} = V^\top`}</M>, so multiplying by <M>{String.raw`V^\top`}</M> on the right gives the <Term id="singular-value-decomposition">singular value decomposition</Term>:
      </p>
      <Math>{String.raw`A = U \Sigma V^\top`}</Math>
      <p>
        Read it right to left, as every matrix product in this course (<Link to="/course/02-matrix-as-function">lesson 02</Link>). First <M>{String.raw`V^\top`}</M> rotates the <M>{String.raw`\mathbf{v}`}</M> directions onto the coordinate axes. Then <M>{String.raw`\Sigma`}</M> stretches the x axis by <M>{String.raw`\sigma_1`}</M> and the y axis by <M>{String.raw`\sigma_2`}</M>. Then <M>{String.raw`U`}</M> rotates the result into place. Rotate, stretch, rotate. Pick the lesson example in the widget and press Step three times, or switch to other matrices (a shear, a rank-1 matrix, a rotation) and see what the three steps do to each.
      </p>
      <SvdSteps />
      <p>
        A tiny shape check makes the sizes concrete. A 3×2 matrix of rank 2 has <M>{String.raw`U`}</M> of size 3×3, <M>{String.raw`\Sigma`}</M> of size 3×2 (two values on the diagonal and a row of zeros under them) and <M>{String.raw`V`}</M> of size 2×2. The third column of <M>{String.raw`U`}</M> multiplies the zero row, so it never touches <M>{String.raw`A`}</M>. It is still part of the full SVD because the output space has three dimensions and we want a full orthonormal basis of it.
      </p>
      <p>
        <b>Result.</b> Every real matrix has this form, with <M>{String.raw`\sigma_1 \ge \sigma_2 \ge \dots \ge 0`}</M>. <b>Intuition.</b> Compare with an eigendecomposition <M>{String.raw`A = PDP^{-1}`}</M>. That needs a square matrix, can fail (a defective matrix), and can produce complex numbers. The SVD uses two <em>different</em> orthonormal bases, <M>{String.raw`V`}</M> for the input space and <M>{String.raw`U`}</M> for the output space, so the input and output can even have different dimensions: for an <M>{String.raw`m \times n`}</M> matrix, <M>{String.raw`U`}</M> is <M>{String.raw`m \times m`}</M>, <M>{String.raw`V`}</M> is <M>{String.raw`n \times n`}</M> and <M>{String.raw`\Sigma`}</M> is <M>{String.raw`m \times n`}</M>. Since the extra columns of <M>{String.raw`U`}</M> and <M>{String.raw`V`}</M> only multiply zeros, the <Term id="economy-svd">economy (thin) SVD</Term> keeps just <M>{String.raw`k = \min(m,n)`}</M> columns of each, or only the <M>{String.raw`r`}</M> nonzero singular values.
      </p>
      <h4>Running example: a box detector's output</h4>
      <p>
        Suppose a shelf detector returns 1000 boxes, each described by three numbers (width, height and confidence), stacked as the rows of a 1000×3 matrix <M>{String.raw`X`}</M>. That is a map from <M>{String.raw`\mathbb{R}^3`}</M> to <M>{String.raw`\mathbb{R}^{1000}`}</M>, and no eigenvector makes sense for it. Its SVD still has three singular values and three right singular vectors <M>{String.raw`\mathbf{v}_i`}</M> in the 3-dimensional feature space: the directions along which the columns of <M>{String.raw`X`}</M> carry the most, the next most, and the least. If <M>{String.raw`\sigma_3`}</M> is tiny, one combination of the three features is nearly constant, and you have found redundancy without having asked for it. Lesson 12B and the PCA lesson turn that observation into a tool.
      </p>
      <p>
        It helps to say what the SVD does <em>not</em> promise. The singular vectors are not unique: flipping both <M>{String.raw`\mathbf{v}_i`}</M> and <M>{String.raw`\mathbf{u}_i`}</M> to their negatives gives another valid decomposition, which is why two libraries can print different signs for the same matrix. The singular values are unique, and so are the singular vectors when the values are distinct. And the singular values are not the eigenvalues of <M>{String.raw`A`}</M>. For our example <M>{String.raw`A = \begin{bmatrix}3&0\\4&5\end{bmatrix}`}</M> is triangular, so its eigenvalues are 3 and 5, while its singular values are 6.71 and 2.24. They agree only for symmetric positive definite matrices, where the two bases coincide (try the symmetric preset in the widget: <M>{String.raw`V`}</M> and <M>{String.raw`U`}</M> then differ by at most signs).
      </p>
      <Code lang="python" file="svd_picture.py">{String.raw`
import numpy as np

A = np.array([[3.0, 0.0],
              [4.0, 5.0]])
U, S, Vt = np.linalg.svd(A)            # NumPy returns Vt, not V
print("shapes:", U.shape, S.shape, Vt.shape)
print("S =", S.round(4))

v1, v2 = Vt[0], Vt[1]                  # right singular vectors are the ROWS of Vt
u1 = U[:, 0]
print("A @ v1   =", (A @ v1).round(4))
print("s1 * u1  =", (S[0] * u1).round(4))
print("rebuild ok:", np.allclose(A, U @ np.diag(S) @ Vt))
print("|det A| =", round(abs(np.linalg.det(A)), 4), "  s1*s2 =", round(S[0] * S[1], 4))

# 400 unit-circle points, one per column: shape (2, 400)
t = np.linspace(0, 2 * np.pi, 400, endpoint=False)
circle = np.stack([np.cos(t), np.sin(t)])
lengths = np.linalg.norm(A @ circle, axis=0)       # (400,)
print("longest output:", lengths.max().round(4), " shortest:", lengths.min().round(4))
# prints: shapes: (2, 2) (2,) (2, 2)
# prints: S = [6.7082 2.2361]
# prints: A @ v1   = [-2.1213 -6.364 ]   (the same as s1 * u1; NumPy may pick the opposite sign)
# prints: |det A| = 15.0   s1*s2 = 15.0
# prints: longest output: 6.7082  shortest: 2.2361
`}</Code>
      <p>
        The longest of 400 outputs is <M>{String.raw`\sigma_1`}</M>, the shortest is <M>{String.raw`\sigma_2`}</M>, and <M>{String.raw`A\mathbf{v}_1`}</M> matches <M>{String.raw`\sigma_1\mathbf{u}_1`}</M> entry by entry.
      </p>
      <GoesWrong
        title="NumPy returns Vᵀ, not V"
        symptom={<>The line <code>U @ np.diag(S) @ V</code> does not rebuild <code>A</code>, or the right singular vectors you plot look like nonsense.</>}
        cause={<><code>np.linalg.svd</code> returns <code>Vt</code>, the transpose of V, so the right singular vectors are the <em>rows</em> of <code>Vt</code>. And <code>S</code> is a 1D array of singular values, not a diagonal matrix.</>}
        fix={<>Rebuild with <code>U @ np.diag(S) @ Vt</code>, take <code>v1 = Vt[0]</code>, and always check <code>np.allclose(A, U @ np.diag(S) @ Vt)</code>.</>}
      />

      <H3>Where the SVD comes from</H3>
      <p>
        Why should perpendicular inputs with perpendicular outputs exist at all? Ask for them directly. We want perpendicular unit vectors <M>{String.raw`\mathbf{v}_i`}</M> whose images <M>{String.raw`A\mathbf{v}_i`}</M> are also perpendicular. If we find them, the map is rotate, stretch, rotate and nothing else.
      </p>
      <p>
        Work it out for <M>{String.raw`A = \begin{bmatrix}3&0\\4&5\end{bmatrix}`}</M>. Two images are perpendicular when their dot product is zero, and a dot product of images turns into something about <M>{String.raw`A^\top A`}</M>:
      </p>
      <Math>{String.raw`(A\mathbf{v}_i)^\top (A\mathbf{v}_j) = \mathbf{v}_i^\top A^\top A\,\mathbf{v}_j`}</Math>
      <p>
        For our matrix, <M>{String.raw`A^\top A = \begin{bmatrix}3&4\\0&5\end{bmatrix}\begin{bmatrix}3&0\\4&5\end{bmatrix} = \begin{bmatrix}25&20\\20&25\end{bmatrix}`}</M>. This is symmetric, so by the spectral theorem (<Link to="/course/11-symmetric-matrices#the-spectral-theorem-rotate-scale-rotate-back">lesson 11</Link>) it has perpendicular eigenvectors. Here they are easy to see: <M>{String.raw`(1,1)/\sqrt2`}</M> gives <M>{String.raw`25+20 = 45`}</M> and <M>{String.raw`(1,-1)/\sqrt2`}</M> gives <M>{String.raw`25-20 = 5`}</M>. Take these as <M>{String.raw`\mathbf{v}_1`}</M> and <M>{String.raw`\mathbf{v}_2`}</M>. Then <M>{String.raw`\mathbf{v}_1^\top A^\top A\,\mathbf{v}_2 = 5\,\mathbf{v}_1^\top\mathbf{v}_2 = 0`}</M>, so the images are perpendicular. Compute them:
      </p>
      <Math>{String.raw`A\mathbf{v}_1 = \tfrac{1}{\sqrt2}\begin{bmatrix}3\\9\end{bmatrix},\qquad A\mathbf{v}_2 = \tfrac{1}{\sqrt2}\begin{bmatrix}3\\-1\end{bmatrix}`}</Math>
      <p>
        Their dot product is <M>{String.raw`(9 - 9)/2 = 0`}</M>. The lengths are <M>{String.raw`\lVert A\mathbf{v}_1\rVert = \sqrt{90/2} = \sqrt{45} = 3\sqrt5`}</M> and <M>{String.raw`\lVert A\mathbf{v}_2\rVert = \sqrt{10/2} = \sqrt5`}</M>. Those are the eigenvalues 45 and 5 under a square root, which is the pattern in general. Dividing each image by its length gives the unit vectors <M>{String.raw`\mathbf{u}_1 = (1,3)/\sqrt{10}`}</M> and <M>{String.raw`\mathbf{u}_2 = (3,-1)/\sqrt{10}`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>The squared length of an image is <M>{String.raw`\lVert A\mathbf{v}\rVert^2 = \mathbf{v}^\top A^\top A\,\mathbf{v}`}</M>. If <M>{String.raw`\mathbf{v}`}</M> is an eigenvector of <M>{String.raw`A^\top A`}</M> with eigenvalue <M>{String.raw`\lambda`}</M>, what is that number, and what does it say about <M>{String.raw`\sigma`}</M>?</p>
      </Note>
      <h4>Derivation: the SVD from the eigenvectors of AᵀA</h4>
      <p>Let <M>{String.raw`A`}</M> be any <M>{String.raw`m\times n`}</M> matrix.</p>
      <ol>
        <li>The matrix <M>{String.raw`A^\top A`}</M> is <M>{String.raw`n\times n`}</M> and symmetric, and <M>{String.raw`\mathbf{x}^\top A^\top A\mathbf{x} = \lVert A\mathbf{x}\rVert^2 \ge 0`}</M>, so its eigenvalues are all at least zero. The spectral theorem gives orthonormal eigenvectors <M>{String.raw`\mathbf{v}_1,\dots,\mathbf{v}_n`}</M> with eigenvalues <M>{String.raw`\lambda_i \ge 0`}</M>, sorted largest first.</li>
        <li>The images of those eigenvectors are perpendicular, because <M>{String.raw`(A\mathbf{v}_i)^\top(A\mathbf{v}_j) = \mathbf{v}_i^\top(\lambda_j\mathbf{v}_j) = \lambda_j\,\mathbf{v}_i^\top\mathbf{v}_j = 0`}</M> when <M>{String.raw`i\ne j`}</M>.</li>
        <li>Their lengths are <M>{String.raw`\lVert A\mathbf{v}_i\rVert^2 = \mathbf{v}_i^\top\lambda_i\mathbf{v}_i = \lambda_i`}</M>. Name <M>{String.raw`\sigma_i = \sqrt{\lambda_i}`}</M>.</li>
        <li>Whenever <M>{String.raw`\sigma_i > 0`}</M>, define <M>{String.raw`\mathbf{u}_i = A\mathbf{v}_i/\sigma_i`}</M>. It has length 1, and by step 2 the <M>{String.raw`\mathbf{u}_i`}</M> are perpendicular. So <M>{String.raw`A\mathbf{v}_i = \sigma_i\mathbf{u}_i`}</M>, which stacks into <M>{String.raw`AV = U\Sigma`}</M> and then <M>{String.raw`A = U\Sigma V^\top`}</M>.</li>
      </ol>
      <Math>{String.raw`A^\top A = V \Sigma^2 V^\top, \qquad \sigma_i = \sqrt{\lambda_i(A^\top A)}`}</Math>
      <p>
        The insight: the SVD is the spectral theorem applied to the symmetric matrix <M>{String.raw`A^\top A`}</M>, and that matrix exists and is symmetric for <em>every</em> <M>{String.raw`A`}</M>. That is why the SVD never fails. (When some <M>{String.raw`\sigma_i = 0`}</M>, the matching <M>{String.raw`\mathbf{u}_i`}</M> cannot be defined by division, and you complete the <M>{String.raw`\mathbf{u}`}</M> list with any perpendicular unit vectors. The advanced lesson treats that case, and repeated values, carefully.)
      </p>
      <p>
        Check the hand result against the factorization. With <M>{String.raw`\mathbf{v}_1 = (1,1)/\sqrt2`}</M>, <M>{String.raw`\mathbf{v}_2 = (1,-1)/\sqrt2`}</M>, <M>{String.raw`\mathbf{u}_1 = (1,3)/\sqrt{10}`}</M>, <M>{String.raw`\mathbf{u}_2 = (3,-1)/\sqrt{10}`}</M> and <M>{String.raw`\Sigma = \mathrm{diag}(3\sqrt5, \sqrt5)`}</M>, the top-left entry of <M>{String.raw`A`}</M> is the sum over <M>{String.raw`i`}</M> of <M>{String.raw`\sigma_i`}</M> times the first entry of <M>{String.raw`\mathbf{u}_i`}</M> times the first entry of <M>{String.raw`\mathbf{v}_i`}</M>: <M>{String.raw`3\sqrt5\cdot\tfrac{1}{\sqrt{10}}\cdot\tfrac{1}{\sqrt2} + \sqrt5\cdot\tfrac{3}{\sqrt{10}}\cdot\tfrac{1}{\sqrt2} = \tfrac{3\sqrt5 + 3\sqrt5}{\sqrt{20}} = \tfrac{6\sqrt5}{2\sqrt5} = 3`}</M>. That is the entry 3 we started with. One entry checking out is not a proof, but together with the perpendicular images it is a good sign that nothing was lost.
      </p>
      <p>
        The other side comes free. Since <M>{String.raw`AA^\top = U\Sigma V^\top V\Sigma^\top U^\top = U\Sigma\Sigma^\top U^\top`}</M>, the <M>{String.raw`\mathbf{u}_i`}</M> are eigenvectors of <M>{String.raw`AA^\top`}</M> with the same <M>{String.raw`\sigma_i^2`}</M>, plus extra zeros when <M>{String.raw`m > n`}</M>. Eigenvectors of <M>{String.raw`A`}</M> itself would not do: they need not be perpendicular or real, and they are undefined for a non-square matrix.
      </p>
      <p>
        See the same fact in motion. Drag the input angle (or press Step to walk it round in 5 degree steps) and watch the length of <M>{String.raw`A\mathbf{v}`}</M> in the graph. It peaks at <M>{String.raw`\sigma_1`}</M>, dips to <M>{String.raw`\sigma_2`}</M>, and the peaks and dips are exactly 90 degrees apart. Turn on the overlay to see that those are the eigenvectors of <M>{String.raw`A^\top A`}</M>.
      </p>
      <StretchFinder />
      <p>
        Try the other matrices. For the rank-1 preset the lower dip touches zero: some input direction is crushed to nothing, so <M>{String.raw`\sigma_2 = 0`}</M> and the output ellipse collapses to a line segment. For the flat preset (a diagonal matrix) the peaks sit exactly on the coordinate axes, because there the eigenvectors of <M>{String.raw`A^\top A`}</M> are already the axes. The readout also shows <M>{String.raw`\mathbf{v}^\top(A^\top A)\mathbf{v}`}</M> equal to <M>{String.raw`\lVert A\mathbf{v}\rVert^2`}</M> at every angle: that is the identity from step 3 of the derivation, without any eigenvector assumption. Edit one entry of the matrix and watch the whole picture move: the peaks stay perpendicular whatever you type.
      </p>
      <Code lang="python" file="svd_from_eigh.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
A = rng.normal(size=(5, 3))            # (5, 3)

lam, V = np.linalg.eigh(A.T @ A)       # eigh sorts ascending; V is (3, 3)
order = np.argsort(lam)[::-1]          # we want largest first
lam, V = lam[order], V[:, order]
sigma = np.sqrt(lam)                   # (3,)
U = (A @ V) / sigma                    # (5, 3) divided by (3,) broadcasts over columns
print("shapes:", A.shape, V.shape, sigma.shape, U.shape)

U2, S2, Vt2 = np.linalg.svd(A, full_matrices=False)
print("sigma diff:", np.abs(sigma - S2).max())
signs = np.sign(np.sum(V * Vt2.T, axis=0))          # each column may differ by a sign
print("V diff (after sign fix):", np.abs(V * signs - Vt2.T).max())
print("U diff (after sign fix):", np.abs(U * signs - U2).max())
print("U orthonormal:", np.allclose(U.T @ U, np.eye(3)))

lam_left = np.linalg.eigvalsh(A @ A.T)[::-1]        # (5,)
print("eig(A A^T):", lam_left.round(6))
print("sigma^2   :", (sigma ** 2).round(6))
# prints: shapes: (5, 3) (3, 3) (3,) (5, 3)
# prints: sigma diff: 6.7e-16
# prints: eig(A A^T): [9.928184 2.921811 0.112128 0. -0.]
# prints: sigma^2   : [9.928184 2.921811 0.112128]
`}</Code>
      <p>
        The eigenvalue route reproduces NumPy's answer to about 1e-15, up to a sign per column (flip <M>{String.raw`\mathbf{v}_i`}</M> and <M>{String.raw`\mathbf{u}_i`}</M> together and nothing changes). The 5×5 matrix <M>{String.raw`AA^\top`}</M> has the same three <M>{String.raw`\sigma^2`}</M> and two zeros. In practice do not form <M>{String.raw`A^\top A`}</M> in float: it squares the condition number. Library SVDs avoid it, and this block is for understanding only.
      </p>
      <GoDeeper to="/advanced/why-spectral-and-svd#the-svd-from-the-spectral-theorem">The advanced lesson (A2) turns this sketch into a proof, including the case of repeated or zero singular values.</GoDeeper>

      <H3>The SVD reveals the four subspaces</H3>
      <p>
        Now use the SVD to see the four subspaces of <Link to="/course/05b-four-subspaces">lesson 05B</Link> with orthonormal bases attached. Take the smallest interesting example, a rank-1 matrix:
      </p>
      <Math>{String.raw`A = \begin{bmatrix}1&2\\2&4\end{bmatrix} = \begin{bmatrix}1\\2\end{bmatrix}\begin{bmatrix}1&2\end{bmatrix}`}</Math>
      <p>
        Then <M>{String.raw`A^\top A = \begin{bmatrix}5&10\\10&20\end{bmatrix}`}</M> has eigenvalues 25 and 0, with eigenvectors <M>{String.raw`\mathbf{v}_1 = (1,2)/\sqrt5`}</M> and <M>{String.raw`\mathbf{v}_2 = (2,-1)/\sqrt5`}</M>. So <M>{String.raw`\sigma_1 = 5`}</M>, <M>{String.raw`\sigma_2 = 0`}</M>, and <M>{String.raw`A\mathbf{v}_1 = 5\,(1,2)/\sqrt5`}</M>, giving <M>{String.raw`\mathbf{u}_1 = (1,2)/\sqrt5`}</M>. And <M>{String.raw`A\mathbf{v}_2 = (2-2,\,4-4)/\sqrt5 = \mathbf{0}`}</M>.
      </p>
      <p>
        Look at what happened. <M>{String.raw`\mathbf{v}_1`}</M> points along the single row <M>{String.raw`(1,2)`}</M>, so it spans the row space. <M>{String.raw`\mathbf{v}_2`}</M> is sent to zero, so it spans the null space. <M>{String.raw`\mathbf{u}_1`}</M> points along the single column, so it spans the column space. The leftover <M>{String.raw`\mathbf{u}_2 = (2,-1)/\sqrt5`}</M> (any unit vector perpendicular to <M>{String.raw`\mathbf{u}_1`}</M>) spans the left null space, since <M>{String.raw`A^\top\mathbf{u}_2 = \mathbf{0}`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>For an <M>{String.raw`m\times n`}</M> matrix of rank <M>{String.raw`r`}</M>, how many singular values are nonzero? Which columns of <M>{String.raw`V`}</M> and <M>{String.raw`U`}</M> do you expect to span each of the four subspaces, given that their dimensions are <M>{String.raw`r`}</M>, <M>{String.raw`n-r`}</M>, <M>{String.raw`r`}</M> and <M>{String.raw`m-r`}</M>?</p>
      </Note>
      <p>
        <b>Result.</b> The number of nonzero singular values is the rank <M>{String.raw`r`}</M>, and the columns of <M>{String.raw`U`}</M> and <M>{String.raw`V`}</M> split as in the table. <b>Intuition.</b> A <M>{String.raw`\mathbf{v}_i`}</M> with <M>{String.raw`\sigma_i = 0`}</M> is sent to <M>{String.raw`\mathbf{0}`}</M>, so it lies in the null space. A <M>{String.raw`\mathbf{v}_i`}</M> with <M>{String.raw`\sigma_i > 0`}</M> is sent to <M>{String.raw`\sigma_i\mathbf{u}_i`}</M>, so <M>{String.raw`A`}</M> maps the row space onto the column space one perpendicular pair at a time, and kills the rest.
      </p>
      <Table label="Where each SVD column lives">
        <thead>
          <tr>
            <th>Columns</th>
            <th>Span</th>
            <th>Dimension</th>
            <th>What A does</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>first <M>{String.raw`r`}</M> of <M>{String.raw`V`}</M></td>
            <td>row space <M>{String.raw`C(A^\top)`}</M>, in <M>{String.raw`\mathbb{R}^n`}</M></td>
            <td className="num"><M>{String.raw`r`}</M></td>
            <td>sends <M>{String.raw`\mathbf{v}_i`}</M> to <M>{String.raw`\sigma_i\mathbf{u}_i`}</M></td>
          </tr>
          <tr>
            <td>last <M>{String.raw`n-r`}</M> of <M>{String.raw`V`}</M></td>
            <td>null space <M>{String.raw`N(A)`}</M>, in <M>{String.raw`\mathbb{R}^n`}</M></td>
            <td className="num"><M>{String.raw`n-r`}</M></td>
            <td>sends everything to <M>{String.raw`\mathbf{0}`}</M></td>
          </tr>
          <tr>
            <td>first <M>{String.raw`r`}</M> of <M>{String.raw`U`}</M></td>
            <td>column space <M>{String.raw`C(A)`}</M>, in <M>{String.raw`\mathbb{R}^m`}</M></td>
            <td className="num"><M>{String.raw`r`}</M></td>
            <td>receives <M>{String.raw`\sigma_i\mathbf{u}_i`}</M> from the row space</td>
          </tr>
          <tr>
            <td>last <M>{String.raw`m-r`}</M> of <M>{String.raw`U`}</M></td>
            <td>left null space <M>{String.raw`N(A^\top)`}</M>, in <M>{String.raw`\mathbb{R}^m`}</M></td>
            <td className="num"><M>{String.raw`m-r`}</M></td>
            <td>never reached by <M>{String.raw`A`}</M>; <M>{String.raw`A^\top`}</M> kills it</td>
          </tr>
        </tbody>
      </Table>
      <p>
        Notice what the table does to the question "is the system <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> solvable?". The vector <M>{String.raw`\mathbf{b}`}</M> must lie in the span of <M>{String.raw`\mathbf{u}_1,\dots,\mathbf{u}_r`}</M>. Any component along the last <M>{String.raw`m-r`}</M> columns of <M>{String.raw`U`}</M> can never be matched, which is the same split into a projection and a residual that <Link to="/course/06-dot-products-and-projection">lesson 06</Link> described. And if a solution exists, you can add any combination of the last <M>{String.raw`n-r`}</M> columns of <M>{String.raw`V`}</M> to it without changing <M>{String.raw`A\mathbf{x}`}</M>. Rank, solvability and the size of the solution family are all read from one factorization, without elimination.
      </p>
      <p>
        The same facts give the SVD a second form, a sum of rank-1 pieces (each a column times a row, an outer product from <Link to="/course/02-matrix-as-function">lesson 02</Link>):
      </p>
      <Math>{String.raw`A = \sum_{i=1}^{r} \sigma_i \mathbf{u}_i \mathbf{v}_i^\top = \sigma_1\mathbf{u}_1\mathbf{v}_1^\top + \sigma_2\mathbf{u}_2\mathbf{v}_2^\top + \cdots`}</Math>
      <p>
        The singular values say how much each piece matters, which sets up <Link to="/course/12b-using-the-svd">the next lesson</Link>. Step through the widget: each press adds the next piece (the left grid is <M>{String.raw`A`}</M>, the right grid the sum so far, blue positive and magenta negative). With the rank-2 matrix the third and later steps add nothing, and the readout names the columns of <M>{String.raw`V`}</M> that span the null space.
      </p>
      <SubspaceMap />
      <Note kind="key" label="Numerical rank">
        <p>
          In floating point no singular value is exactly zero, so the <Term id="numerical-rank">numerical rank</Term> counts the singular values above a tolerance. NumPy's <code>np.linalg.matrix_rank</code> uses <code>S.max() * max(M, N) * eps</code>, with <code>eps</code> about 2.2e-16 for float64. For a 4×5 matrix with <M>{String.raw`\sigma_1 = 1.4`}</M> that is about 7e-15.
        </p>
      </Note>
      <Code lang="python" file="subspaces_from_svd.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)
B = rng.normal(size=(4, 2))
C = rng.normal(size=(2, 5))
A = B @ C                              # (4, 5) with rank 2
U, S, Vt = np.linalg.svd(A)            # full_matrices=True: U (4,4), Vt (5,5)
print("shapes:", U.shape, S.shape, Vt.shape)
print("singular values:", S)
print("matrix_rank:", np.linalg.matrix_rank(A), " count(S > 1e-10):", int((S > 1e-10).sum()))

r = 2
null = Vt[r:]                          # (3, 5): rows are a basis of N(A)
print("null basis shape:", null.shape)
print("max |A @ v| over null basis:", np.abs(A @ null.T).max())
left_null = U[:, r:]                   # (4, 2): basis of N(A^T)
print("max |A^T u|:", np.abs(A.T @ left_null).max())
A_r = sum(S[i] * np.outer(U[:, i], Vt[i]) for i in range(r))
print("rebuild error:", np.abs(A - A_r).max())
# prints: shapes: (4, 4) (4,) (5, 5)
# prints: singular values: [1.43e+00 1.19e+00 2.9e-16 7.5e-17]
# prints: matrix_rank: 2  count(S > 1e-10): 2
# prints: max |A @ v| over null basis: 1.8e-15
`}</Code>
      <p>
        Two singular values are large and two sit near 1e-16, so the rank is 2. The last three rows of <code>Vt</code> are a basis for the 3-dimensional null space, and <code>A @ v</code> is zero to 2e-15. This is the numerically safest way to get a null vector, and lesson 12B uses it to solve <M>{String.raw`A\mathbf{h} = \mathbf{0}`}</M>.
      </p>
      <InTheWild title="Kabsch and Procrustes alignment, the core of ICP" field="Robotics">
        <p>
          Given two matched point clouds <M>{String.raw`\mathbf{p}_i`}</M> and <M>{String.raw`\mathbf{q}_i`}</M>, both with their centroid subtracted, the rotation that best aligns <M>{String.raw`\mathbf{p}`}</M> onto <M>{String.raw`\mathbf{q}`}</M> comes from the SVD of the 3×3 cross-covariance <M>{String.raw`H = \sum_i \mathbf{q}_i\mathbf{p}_i^\top = U\Sigma V^\top`}</M>: <M>{String.raw`R = U\,\mathrm{diag}(1,1,d)\,V^\top`}</M> with <M>{String.raw`d = \det(UV^\top)`}</M>, which is <M>{String.raw`UV^\top`}</M> with the last column of <M>{String.raw`U`}</M> flipped when the determinant is −1 (otherwise you get a mirror image). Keep both rotations, drop <M>{String.raw`\Sigma`}</M>. The iterative closest point (ICP) method repeats the cycle: match each point to its nearest neighbour, solve for <M>{String.raw`R`}</M> and the translation with this step, repeat. The CV course uses it for 3D alignment.
        </p>
      </InTheWild>
      <GoesWrong
        title="A 1000×1000 matrix you did not ask for"
        symptom={<><code>np.linalg.svd</code> on a tall 1000×3 data matrix is slow or runs out of memory, and <code>U</code> has shape (1000, 1000).</>}
        cause={<>The default <code>full_matrices=True</code> completes <code>U</code> to a full square orthogonal matrix. The 997 extra columns span the left null space and multiply zeros in <M>{String.raw`\Sigma`}</M>.</>}
        fix={<>Pass <code>full_matrices=False</code> for the economy SVD, and print <code>U.shape, S.shape, Vt.shape</code> before using them. For 1000×3 in float64 that is 8 MB for <code>U</code> versus 24 KB.</>}
      />
      <Code lang="python" file="economy_svd.py">{String.raw`
import numpy as np

X = np.random.default_rng(2).normal(size=(1000, 3))   # float64
U, S, Vt = np.linalg.svd(X)                           # default full_matrices=True
print("full :", U.shape, S.shape, Vt.shape, f"{U.nbytes / 1e6:.1f} MB for U")
U, S, Vt = np.linalg.svd(X, full_matrices=False)
print("econ :", U.shape, S.shape, Vt.shape, f"{U.nbytes / 1e6:.3f} MB for U")
print("rebuild ok:", np.allclose(X, U @ np.diag(S) @ Vt))
# prints: full : (1000, 1000) (3,) (3, 3) 8.0 MB for U
# prints: econ : (1000, 3) (3,) (3, 3) 0.024 MB for U
`}</Code>

      <FurtherReading
        items={[
          {
            title: 'Dan Kalman, "A Singularly Valuable Decomposition: The SVD of a Matrix", The College Mathematics Journal 27(1), 1996',
            href: 'https://www.tandfonline.com/doi/abs/10.1080/07468342.1996.11973744',
            why: 'A short, readable tour of the SVD picture and its uses, written for students.',
          },
          {
            title: 'MIT 18.06 Linear Algebra (Spring 2010), lecture 29: Singular value decomposition, Gilbert Strang',
            href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-29-singular-value-decomposition/',
            why: 'Builds the SVD from the eigenvectors of AᵀA and AAᵀ, the route of this lesson.',
          },
          {
            title: 'Trefethen and Bau, Numerical Linear Algebra, SIAM 1997, lecture 4: The singular value decomposition',
            href: 'https://epubs.siam.org/doi/book/10.1137/1.9780898719574',
            why: 'The hyperellipse picture of the SVD in a few pages, with the numerical viewpoint.',
          },
        ]}
      />
      <Note label="Practical takeaway">
        <p>
          Reach for <code>np.linalg.svd(A, full_matrices=False)</code> whenever you need rank, a null vector or an orthonormal basis of a column or row space: it is the numerically safest tool. Judge rank by comparing singular values to a tolerance (the default of <code>matrix_rank</code> is a good start), never by checking for exact zeros, and remember that NumPy hands you <code>Vt</code>, so the right singular vectors are its rows.
        </p>
      </Note>
      <Checks>
        <Check q={<>A matrix has singular values 10, 3 and 0.001. Describe the ellipsoid it makes from the unit sphere, and give its rank in practice.</>}>
          <p>
            The unit sphere becomes an ellipsoid with semi-axes 10, 3 and 0.001: a thin pancake, 10 by 3 across and almost flat along the third axis. Numerically the rank is 3, because the default tolerance is about <M>{String.raw`10 \cdot 3 \cdot 2.2\times10^{-16} \approx 7\times10^{-15}`}</M> and 0.001 is far above it. Practically it depends on your noise: if the entries are only good to about 1e-2, the third direction is noise and the effective rank is 2. The ratio 10 / 0.001 = 10<sup>4</sup> is the condition number, which says inverting this matrix magnifies errors along the flat axis by 10<sup>4</sup>.
          </p>
        </Check>
        <Check q={<>Why must the vectors <M>{String.raw`\mathbf{u}_i`}</M> be perpendicular, given that we only asked the <M>{String.raw`\mathbf{v}_i`}</M> to be? Point to the step in the derivation that guarantees it.</>}>
          <p>
            Step 2. The <M>{String.raw`\mathbf{v}_i`}</M> are eigenvectors of <M>{String.raw`A^\top A`}</M>, so <M>{String.raw`(A\mathbf{v}_i)^\top(A\mathbf{v}_j) = \lambda_j\mathbf{v}_i^\top\mathbf{v}_j = 0`}</M>. The images are perpendicular, and <M>{String.raw`\mathbf{u}_i`}</M> is just the image divided by its positive length, which does not change its direction. In the worked example, <M>{String.raw`\mathbf{u}_1\cdot\mathbf{u}_2 = (3-3)/10 = 0`}</M>.
          </p>
        </Check>
        <Check q={<>A 3×2 matrix has rank 2. Which of the four subspaces live in the output space, which columns of <M>{String.raw`U`}</M> span each, and what is the dimension of the left null space?</>}>
          <p>
            The output space is <M>{String.raw`\mathbb{R}^3`}</M> (<M>{String.raw`m = 3`}</M>), so the column space and the left null space live there. The column space is spanned by the first <M>{String.raw`r = 2`}</M> columns <M>{String.raw`\mathbf{u}_1,\mathbf{u}_2`}</M>, and the left null space by the last <M>{String.raw`m - r = 1`}</M> column <M>{String.raw`\mathbf{u}_3`}</M>. So the left null space has dimension 1: it is the line perpendicular to the plane of outputs. (The row space and null space live in <M>{String.raw`\mathbb{R}^2`}</M>, and the null space is just <M>{String.raw`\{\mathbf{0}\}`}</M> since <M>{String.raw`n - r = 0`}</M>.)
          </p>
        </Check>
      </Checks>
    </div>
  )
}
