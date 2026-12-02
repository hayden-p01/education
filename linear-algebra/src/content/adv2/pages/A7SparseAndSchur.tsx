import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { BaSchur } from '../widgets/a7/BaSchur'
import { FillIn } from '../widgets/a7/FillIn'
import { SchurBlocks } from '../widgets/a7/SchurBlocks'
import { SparsityViewer } from '../widgets/a7/SparsityViewer'
import '../styles/a7.css'

const row = (paper: ReactNode, lesson: ReactNode, meaning: ReactNode): [ReactNode, ReactNode, ReactNode] => [paper, lesson, meaning]

export default function A7SparseAndSchur() {
  return (
    <div className="a7">
      <Refresher>
        <p>
          From <Link to="/course/16b-gauss-newton-and-lm#gauss-newton">lesson 16B</Link>: each Gauss-Newton or Levenberg-Marquardt step solves the <Term id="normal-equations">normal equations</Term> <M>{String.raw`(J^\top J + \lambda I)\,\boldsymbol\delta = -J^\top\mathbf{r}`}</M>, a symmetric positive semi-definite system. From <Link to="/course/04-solving-ax-b#elimination-pivots-and-rank">lesson 04</Link>: elimination subtracts multiples of one row from the others, and a dense solve of n equations costs about n³ operations. From <Link to="/advanced/lie-groups#optimizing-on-a-manifold-perturb-solve-retract">lesson A6</Link>: a camera&apos;s rotation is updated as <M>{String.raw`R \leftarrow R\,\operatorname{Exp}(\boldsymbol\delta)`}</M>, so its step is three plain numbers.
        </p>
      </Refresher>

      <p>
        A <Term id="bundle-adjustment">bundle adjustment</Term> with 200 camera poses and 100,000 3D points has 6 × 200 + 3 × 100,000 = 301,200 unknowns. Its normal-equation matrix has 301,200² ≈ 9 × 10¹⁰ entries, which is 700 GB in float64, and a dense solve would need about 10¹⁶ operations. Solvers finish in seconds anyway. Which entries are zero, how do you store only the others, and how do you shrink the system to just the 1,200 camera unknowns? The answers are the pattern of non-zeros, the CSR format, and the Schur complement, and by the end you can read the paper that made them standard practice in vision.
      </p>

      <H3>Sparsity is structure</H3>
      <Note kind="question">
        <p>Every residual in bundle adjustment is the pixel error of one 3D point seen in one image. Which unknowns can that one residual possibly depend on? Before reading on, guess which blocks of <M>{String.raw`J^\top J`}</M> are non-zero.</p>
      </Note>
      <p>
        Only two: the pose of that image&apos;s camera and the position of that point. The other 199 cameras and 99,999 points play no part in it. Take the smallest example that still shows the pattern: 2 cameras, 3 points, and one scalar unknown per camera and per point, so the unknowns are <M>{String.raw`(c_1, c_2, p_1, p_2, p_3)`}</M>. Suppose point 1 is seen by both cameras, point 2 only by camera 1 and point 3 only by camera 2. That gives four residuals, and each row of the Jacobian has exactly two non-zeros (× marks a non-zero):
      </p>
      <Math>{String.raw`J = \begin{bmatrix} \times & 0 & \times & 0 & 0 \\ 0 & \times & \times & 0 & 0 \\ \times & 0 & 0 & \times & 0 \\ 0 & \times & 0 & 0 & \times \end{bmatrix}_{\,4\times 5}, \qquad J^\top J = \begin{bmatrix} \times & 0 & \times & \times & 0 \\ 0 & \times & \times & 0 & \times \\ \times & \times & \times & 0 & 0 \\ \times & 0 & 0 & \times & 0 \\ 0 & \times & 0 & 0 & \times \end{bmatrix}_{\,5\times 5}`}</Math>
      <p>
        To get the pattern of <M>{String.raw`J^\top J`}</M>, remember that its entry (i, j) is the dot product of columns i and j of J, which is non-zero only if some row has a non-zero in both. Columns <M>{String.raw`c_1`}</M> and <M>{String.raw`c_2`}</M> never share a row, so their entry is 0: two cameras do not interact directly. Columns <M>{String.raw`c_1`}</M> and <M>{String.raw`p_1`}</M> share row 1, so that entry is non-zero. Columns <M>{String.raw`p_1`}</M> and <M>{String.raw`p_2`}</M> never share a row, so points do not interact with each other either. Reading the 5×5 matrix in blocks gives the rule to remember: a diagonal camera block, a diagonal point block, and a camera-point block that is non-zero only where the point is seen.
      </p>
      <p>
        In a real problem each camera has 6 unknowns (3 for the rotation step of lesson A6, 3 for the translation) and each point has 3, and a residual is the 2-vector of pixel error. So one observation contributes a 2×6 camera Jacobian block <M>{String.raw`A_{ij}`}</M> and a 2×3 point Jacobian block <M>{String.raw`B_{ij}`}</M>, and nothing else in its two rows. Every row of J has 6 + 3 = 9 non-zeros no matter how large the scene is. Summing over observations, <M>{String.raw`U_i = \sum_j A_{ij}^\top A_{ij}`}</M> is 6×6, <M>{String.raw`V_j = \sum_i B_{ij}^\top B_{ij}`}</M> is 3×3, and <M>{String.raw`W_{ij} = A_{ij}^\top B_{ij}`}</M> is 6×3. Some cameras also carry intrinsics such as focal length, which raises 6 to 7 or 9, but the structure is the same. The <Term id="sparse-matrix">sparse matrix</Term> pattern is literally a drawing of who interacts with whom.
      </p>
      <SparsityViewer />
      <p>
        Start in bundle adjustment mode and press Step: the points sweep upward, the point block grows along the diagonal and the coupling blocks fill with magenta, but the camera corner never gets bigger and the percentage of non-zeros falls. Now switch to the pose graph chain. A chain of poses, each tied only to the next one, gives a thin band, and the loop closure toggle adds one far-off pair of entries. Finally try the grid Laplacian, the matrix of a 2D mesh where each node touches four neighbours: its non-zeros are five stripes, whatever the size. The same lesson holds in all three: the pattern is the interaction graph.
      </p>
      <h4>Running example: food portion estimation</h4>
      <p>
        Refine the 3D shape of a plate from 30 phone frames with 5,000 tracked feature points, each seen in about 8 frames. That is 40,000 observations and 80,000 residual rows, and 30 × 6 + 5,000 × 3 = 15,180 unknowns. J is 80,000 × 15,180 but has only 80,000 × 9 = 720,000 non-zeros, and the 15,180 × 15,180 normal matrix would take 1.8 GB dense. The structure is what makes this a phone-sized job.
      </p>

      <H3>Storing and multiplying sparse matrices</H3>
      <Note kind="question">
        <p>A 4×4 matrix has 7 non-zeros. What is the least you must write down to rebuild it, and how many multiplications does a product with a vector need?</p>
      </Note>
      <p>
        Take <M>{String.raw`A = \begin{bmatrix} 5 & 0 & 0 & 1 \\ 0 & 2 & 0 & 0 \\ 0 & 3 & 4 & 0 \\ 7 & 0 & 0 & 6 \end{bmatrix}`}</M>. The <Term id="coo-format">COO format</Term> (coordinate) lists a triple (row, column, value) per non-zero, which is easy to build by appending. The <Term id="csr-format">CSR format</Term> (compressed sparse row) sorts the entries by row and replaces the row numbers by a pointer array, which is what you want for products:
      </p>
      <Table>
        <thead>
          <tr>
            <th>array</th>
            <th>contents</th>
            <th>meaning</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>data</code></td>
            <td className="num">5 1 2 3 4 7 6</td>
            <td>the non-zero values, row by row</td>
          </tr>
          <tr>
            <td><code>indices</code></td>
            <td className="num">0 3 1 1 2 0 3</td>
            <td>the column of each value</td>
          </tr>
          <tr>
            <td><code>indptr</code></td>
            <td className="num">0 2 3 5 7</td>
            <td>row i owns the slice <code>indptr[i]</code> to <code>indptr[i+1]</code></td>
          </tr>
        </tbody>
      </Table>
      <p>
        Row 2 owns the slice 3 to 5, so its values are 3 and 4 in columns 1 and 2. To compute <M>{String.raw`A\mathbf{x}`}</M> with <M>{String.raw`\mathbf{x} = (1,2,3,4)^\top`}</M>, loop over the stored values only: row 0 gives 5·1 + 1·4 = 9, row 1 gives 2·2 = 4, row 2 gives 3·2 + 4·3 = 18, row 3 gives 7·1 + 6·4 = 31. That is 7 multiplications instead of 16. In general:
      </p>
      <Math>{String.raw`\text{cost}(A\mathbf{x}) = O(\operatorname{nnz}(A)) \quad\text{versus}\quad O(n^2)\ \text{dense}`}</Math>
      <p>
        A matrix with 10⁶ rows and 5 non-zeros per row has 5 × 10⁶ stored numbers and needs 5 × 10⁶ multiplications per product, where a dense copy would need 10¹² of each. The first code block builds a grid Laplacian in COO, converts it to CSR once, and checks the product against the dense one.
      </p>
      <Code lang="python" file="csr_basics.py">{String.raw`
import time
import numpy as np
import scipy.sparse as sp

# the 4 x 4 example from the text, to see the three CSR arrays
small = sp.csr_matrix(np.array([[5, 0, 0, 1], [0, 2, 0, 0], [0, 3, 4, 0], [7, 0, 0, 6]], dtype=float))
print("data", small.data, "indices", small.indices, "indptr", small.indptr)
print("small @ [1,2,3,4] =", small @ np.array([1.0, 2, 3, 4]))

# 2D grid Laplacian on a 40 x 50 grid: 2000 unknowns, 5-point stencil
nx, ny = 40, 50
def lap1d(n):
    return sp.diags([-np.ones(n - 1), 2 * np.ones(n), -np.ones(n - 1)], [-1, 0, 1])
A = (sp.kron(sp.identity(ny), lap1d(nx)) + sp.kron(lap1d(ny), sp.identity(nx))).tocoo()
print("built as", A.format, "shape", A.shape, "nnz", A.nnz)

A = A.tocsr()                       # convert once
print("now", A.format, "shape", A.shape, "nnz", A.nnz)
print("data", A.data.shape, "indices", A.indices.shape, "indptr", A.indptr.shape)
print("row 0 starts at", A.indptr[0], "row 1 starts at", A.indptr[1], "columns", A.indices[A.indptr[0]:A.indptr[1]])
print("fraction non-zero: %.4f" % (A.nnz / A.shape[0] ** 2))

rng = np.random.default_rng(0)
x = rng.standard_normal(A.shape[0])
D = A.toarray()                     # only to compare: this is the dense copy we avoid in real code
print("max |A@x - D@x| =", np.abs(A @ x - D @ x).max())

def best(f, reps=200):
    t = time.perf_counter()
    for _ in range(reps):
        f()
    return (time.perf_counter() - t) / reps
ts, td = best(lambda: A @ x), best(lambda: D @ x)
print("sparse matvec %.1f us, dense matvec %.1f us, ratio %.0fx" % (ts * 1e6, td * 1e6, td / ts))
print("memory: CSR %.2f MB, dense %.2f MB" % ((A.data.nbytes + A.indices.nbytes + A.indptr.nbytes) / 1e6, D.nbytes / 1e6))
`}</Code>
      <p>
        Compare the numbers. The CSR arrays have 9,820 values and 2,001 row pointers, about 0.13 MB, against 32 MB dense, and the product agrees to rounding. The speed ratio depends on the machine and its BLAS library (it ranged from about 10 to several hundred on the runs made for this lesson), and it grows with n because the sparse cost grows like n and the dense one like n².
      </p>
      <GoesWrong
        title="Densifying a sparse matrix by accident"
        symptom="An out-of-memory error, or a solve that takes minutes, on a matrix that should be tiny."
        cause={<>The code calls <code>.toarray()</code>, forms <code>inv(A)</code> (the inverse of a sparse matrix is generally dense, as Triggs et al. note in §4.5), or builds the matrix as a dense array and converts afterwards. Assigning entries one by one into a CSR matrix is also slow, because every insertion rewrites the arrays.</>}
        fix={<>Build in COO or LIL (or with <code>sp.diags</code>, <code>sp.kron</code>, <code>sp.bsr_matrix</code>), convert to CSR or CSC once, never form an inverse, and print <code>A.format</code>, <code>A.shape</code> and <code>A.nnz</code> before every big solve. If <code>nnz</code> is close to <code>shape[0] * shape[1]</code>, something densified.</>}
      />
      <h4>Fill-in: the trap in factoring</h4>
      <p>
        A product uses the stored non-zeros and creates no new ones. A solve is different. Elimination subtracts multiples of rows from other rows, and a row combination is non-zero wherever any of its inputs is. So eliminating a variable links all of its neighbours to each other, and zeros become non-zeros. These new entries are called <Term id="fill-in">fill-in</Term>. Take the arrowhead matrix, where one hub variable touches all eight others and the others touch only the hub. Eliminate the hub first and its eight neighbours become linked pairwise: 8·7/2 = 28 new entries, a full 9×9 matrix. Eliminate the hub last and each leaf, when its turn comes, has one neighbour left, so no new links appear and the factor is as sparse as the matrix. The order of elimination is the whole difference.
      </p>
      <FillIn />
      <p>
        With the arrowhead and &quot;As numbered (hub first)&quot;, press Step nine times and watch magenta fill appear all at once at step 1. Then pick &quot;Reversed (hub last)&quot; and step through again: nothing appears. Switch to the 4×4 grid, whose natural order is row by row, and compare the final count with &quot;Minimum degree&quot;, which always eliminates the variable with the fewest remaining neighbours. Finding the best order is NP-complete, but good heuristics exist: Triggs et al. name minimum degree, reverse Cuthill-McKee and nested dissection in §6.3, and show their effect on a bundle Hessian in Fig. 4. The second code block counts the fill-in with a real sparse LU on a 1,000 × 1,000 arrowhead.
      </p>
      <Code lang="python" file="fill_in.py">{String.raw`
import numpy as np
import scipy.sparse as sp
from scipy.sparse.linalg import splu

# Arrowhead matrix: a hub variable coupled to n-1 leaves, leaves independent of each other.
n = 1000
rng = np.random.default_rng(0)
def arrowhead(hub_first):
    A = sp.lil_matrix((n, n))
    h = 0 if hub_first else n - 1
    for i in range(n):
        A[i, i] = n + 1.0                       # strong diagonal: no pivoting trouble
        if i != h:
            A[i, h] = A[h, i] = 1.0
    return A.tocsc()

for name, hub_first in [("hub first", True), ("hub last", False)]:
    A = arrowhead(hub_first)
    # NATURAL = eliminate in the given order; diag_pivot_thresh=0 keeps the diagonal as pivot
    lu = splu(A, permc_spec="NATURAL", diag_pivot_thresh=0.0, options=dict(SymmetricMode=True))
    print("%-9s nnz(A)=%5d  nnz(L)+nnz(U)=%7d  (dense would be %d)" % (name, A.nnz, lu.L.nnz + lu.U.nnz, 2 * n * n))

A = arrowhead(True)                              # worst case again, but let SciPy reorder it
lu = splu(A, permc_spec="COLAMD")
print("hub first + COLAMD: nnz(L)+nnz(U)=%d" % (lu.L.nnz + lu.U.nnz))
`}</Code>
      <p>
        With the hub first, the factors hold about a million numbers, which is dense (the two factors of a dense matrix would hold 2 million). With the hub last they hold 3,998, barely more than the 2,998 entries of A. COLAMD, SciPy&apos;s default ordering, finds the good order by itself. This is the reason to hand sparse matrices to a library that reorders instead of eliminating in the order you happened to number the variables.
      </p>
      <GoesWrong
        title="Eliminating the hub first"
        symptom="A sparse Cholesky or LU that uses hundreds of times more memory than nnz(A) suggests, or that runs out of memory on a problem with a clean sparsity pattern."
        cause="The variables are eliminated in the order they were numbered, and a highly connected variable (a hub, a camera that sees everything, a global scale) comes early. Each early elimination links all of its neighbours."
        fix="Let the solver choose a fill-reducing ordering (COLAMD, minimum degree, nested dissection), and if you order by hand, put the highly connected variables last. Triggs et al. give the same advice in §12."
      />

      <H3>The Schur complement: eliminate a block</H3>
      <Note kind="question">
        <p>You have two unknowns x and y and two equations, and you only care about x. Can you write a single equation in x alone that has already accounted for y?</p>
      </Note>
      <p>
        Take <M>{String.raw`3x + y = 2`}</M> and <M>{String.raw`x + 2y = 1`}</M>. Draw each equation as a line in the x-y plane; the answer is where they cross. Solve the second line for y, <M>{String.raw`y = (1 - x)/2`}</M>, and put it into the first: <M>{String.raw`3x + (1-x)/2 = 2`}</M>, which rearranges to <M>{String.raw`2.5\,x = 1.5`}</M>, so x = 0.6. The coefficient 2.5 is not the 3 we started with. It is 3 minus 1·(1/2)·1, the coupling of x to y, times the inverse of y&apos;s own coefficient, times the coupling back. Then y = (1 − 0.6)/2 = 0.2. With blocks instead of numbers the same moves give the general statement. Write the system as
      </p>
      <Math>{String.raw`\begin{bmatrix} A & B \\ C & D \end{bmatrix}\begin{bmatrix}\mathbf{x}\\ \mathbf{y}\end{bmatrix} = \begin{bmatrix}\mathbf{f}\\ \mathbf{g}\end{bmatrix}`}</Math>
      <h4>Derivation: block elimination in two lines</h4>
      <Math>{String.raw`\text{row 2: } C\mathbf{x} + D\mathbf{y} = \mathbf{g} \;\Rightarrow\; \mathbf{y} = D^{-1}(\mathbf{g} - C\mathbf{x})`}</Math>
      <p>The second block row is solved for y, exactly as we solved the second line above, and it needs D to be invertible.</p>
      <Math>{String.raw`\text{row 1: } A\mathbf{x} + B\,D^{-1}(\mathbf{g} - C\mathbf{x}) = \mathbf{f}`}</Math>
      <p>Substitute that y into the first block row. Now only x is unknown.</p>
      <Math>{String.raw`(A - BD^{-1}C)\,\mathbf{x} = \mathbf{f} - BD^{-1}\mathbf{g}`}</Math>
      <p>
        Collect the terms in x. The matrix <M>{String.raw`S = A - BD^{-1}C`}</M> is the <Term id="schur-complement">Schur complement</Term> of D. The insight: this is ordinary Gaussian elimination, done one block at a time, and S is what is left of A once y has been accounted for. Then <M>{String.raw`\mathbf{y} = D^{-1}(\mathbf{g} - C\mathbf{x})`}</M> recovers y by back-substitution.
      </p>
      <p>
        <b>Result.</b> Solving the full system and solving S, then back-substituting, give the same answer. The cost of the shortcut is the work to apply <M>{String.raw`D^{-1}`}</M>. <b>Intuition.</b> If D is block diagonal with tiny blocks, applying <M>{String.raw`D^{-1}`}</M> is a handful of 3×3 solves and the elimination is almost free. The price is that S can be denser than A: it gains entries wherever two x variables were both tied to the same y variable, as in the next section.
      </p>
      <SchurBlocks />
      <p>
        In the solving view, the two lines are the two block rows. Press Step: the pink row 2 is rewritten as y of x, then the green vertical line is the reduced equation <M>{String.raw`S x = \ldots`}</M>, which already pins down x without mentioning y, and the last step reads y off row 2. Now drag b to 0. The reduced coefficient S returns to a, because with no coupling there is nothing to eliminate. Drag b larger and watch S shrink: the cost of dropping y is a weaker pull on x.
      </p>
      <Note kind="key" label="Quick refresher: precision and covariance">
        <p>A zero-mean Gaussian in (x, y) has a covariance matrix Σ, whose diagonal entries are variances, and a <Term id="precision-matrix">precision matrix</Term> Λ = Σ⁻¹, also called the information matrix. The density is proportional to <M>{String.raw`\exp(-\tfrac12\mathbf{z}^\top\Lambda\mathbf{z})`}</M>. For a scalar, precision is just 1 over variance: variance 0.25 is precision 4.</p>
      </Note>
      <p>
        Switch the widget to the Gaussian view and read Λ = [[a, b], [b, d]] as a precision matrix. The Schur complement now has a second life. <b>Result.</b> Eliminating y from the precision matrix gives the precision of x after y is <Term id="marginalization">marginalized</Term>, that is, averaged out: <M>{String.raw`\text{marginal precision of }\mathbf{x} = A - BD^{-1}B^\top = S`}</M>. Keeping y fixed instead (conditioning on it) gives precision A. <b>Intuition.</b> Not knowing y leaves x more uncertain than knowing it, so the marginal precision S is smaller than A and the variance 1/S is larger than 1/a. With the default numbers a = 3, b = 1, d = 2 we get S = 3 − 1/2 = 2.5, a marginal variance of 0.4, and a conditional variance of 1/3 ≈ 0.33. Inverting Λ gives Σ = (1/5)·[[2, −1], [−1, 3]], whose top-left entry is 0.4, which confirms it. This is how filters and sliding-window SLAM drop old variables without throwing away what they told us about the rest.
      </p>
      <Code lang="python" file="schur_dense.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)
G = rng.standard_normal((10, 10))
H = G @ G.T + 10 * np.eye(10)          # symmetric positive definite, shape (10, 10)
f_full = rng.standard_normal(10)

k = 4                                   # x has 4 unknowns, y has 6
A, B = H[:k, :k], H[:k, k:]             # (4, 4), (4, 6)
C, D = H[k:, :k], H[k:, k:]             # (6, 4), (6, 6)
f, g = f_full[:k], f_full[k:]

full = np.linalg.solve(H, f_full)

DinvC = np.linalg.solve(D, C)           # D^-1 C, shape (6, 4), without forming inv(D)
Ding = np.linalg.solve(D, g)            # D^-1 g, shape (6,)
S = A - B @ DinvC                       # Schur complement, shape (4, 4)
x = np.linalg.solve(S, f - B @ Ding)    # reduced system
y = np.linalg.solve(D, g - C @ x)       # back-substitution
print("shapes: S", S.shape, "x", x.shape, "y", y.shape)
print("max |reduced - full| =", np.abs(np.r_[x, y] - full).max())

# Schur complement = inverse of the top-left block of the inverse (the marginal covariance)
Sigma = np.linalg.inv(H)               # covariance if H is a precision matrix (fine at this size)
print("S == inv(Sigma[:4,:4]):", np.allclose(S, np.linalg.inv(Sigma[:k, :k])))
# and the plain top-left block A is the precision of x GIVEN y: its inverse is the conditional covariance
print("conditional variance of x0 given y:", 1 / A[0, 0], " marginal variance of x0:", Sigma[0, 0])
`}</Code>
      <p>
        The reduced solve matches the full solve to about 1e-17, and <code>S</code> equals the inverse of the top-left block of the inverse, which is the marginal-covariance statement in matrix form. The code solves with <code>np.linalg.solve</code> rather than forming <M>{String.raw`D^{-1}`}</M>, in the spirit of <Link to="/course/17-numerics#never-invert-explicitly">lesson 17</Link>. The one <code>inv</code> in the file builds a covariance for the check, which is fine at size 10 and not something to do in a large problem.
      </p>

      <H3>Bundle adjustment: marginalize the points</H3>
      <Note kind="question">
        <p>Order the unknowns as all cameras, then all points. Which block of the normal matrix is cheap to invert, and what does that make the Schur complement for?</p>
      </Note>
      <p>
        The point block V is block diagonal, with a 3×3 block per point, because points never interact directly. Inverting V is P tiny inversions, which is the cheap case from the last section. So take D to be V, the points, and eliminate them. The normal equations and the <Term id="reduced-camera-system">reduced camera system</Term> are, with <M>{String.raw`\boldsymbol\delta_c`}</M> the stacked camera steps and <M>{String.raw`\boldsymbol\delta_p`}</M> the stacked point steps:
      </p>
      <Math>{String.raw`\begin{bmatrix} U & W \\ W^\top & V \end{bmatrix}\begin{bmatrix}\boldsymbol\delta_c\\ \boldsymbol\delta_p\end{bmatrix} = \begin{bmatrix}\mathbf{e}_c\\ \mathbf{e}_p\end{bmatrix}, \qquad (U - WV^{-1}W^\top)\,\boldsymbol\delta_c = \mathbf{e}_c - WV^{-1}\mathbf{e}_p`}</Math>
      <p>
        Shapes for C cameras and P points: U is 6C × 6C, W is 6C × 3P, V is 3P × 3P, and the reduced camera matrix S is 6C × 6C. With the Levenberg-Marquardt damping of <Link to="/course/16b-gauss-newton-and-lm#levenberg-marquardt">lesson 16B</Link>, adding λ to the diagonal changes the diagonal blocks of U and V only, so all of this still applies. The recipe is: invert the P blocks of V, form S by adding one small contribution per observation, solve the 6C × 6C system, then recover each point step by <M>{String.raw`\boldsymbol\delta_p = V^{-1}(\mathbf{e}_p - W^\top\boldsymbol\delta_c)`}</M>, one 3×3 solve per point.
      </p>
      <h4>Worked by hand: 2 cameras, 3 points, scalar blocks</h4>
      <p>
        Use the pattern from the first section, with numbers chosen for easy arithmetic (they do not come from a particular scene): U = diag(3, 3), V = diag(2, 1, 1), W = [[1, 1, 0], [1, 0, 1]], <M>{String.raw`\mathbf{e}_c = (3, 1)`}</M>, <M>{String.raw`\mathbf{e}_p = (2, 1, 2)`}</M>. The three entries of V give <M>{String.raw`V^{-1} = \operatorname{diag}(\tfrac12, 1, 1)`}</M>. Each point adds one outer product to S, so go point by point:
      </p>
      <Math>{String.raw`WV^{-1}W^\top = \underbrace{\tfrac12\begin{bmatrix}1&1\\1&1\end{bmatrix}}_{\text{point 1}} + \underbrace{\begin{bmatrix}1&0\\0&0\end{bmatrix}}_{\text{point 2}} + \underbrace{\begin{bmatrix}0&0\\0&1\end{bmatrix}}_{\text{point 3}} = \begin{bmatrix}1.5 & 0.5\\ 0.5 & 1.5\end{bmatrix}, \quad S = \begin{bmatrix}3&0\\0&3\end{bmatrix} - \begin{bmatrix}1.5&0.5\\0.5&1.5\end{bmatrix} = \begin{bmatrix}1.5 & -0.5\\ -0.5 & 1.5\end{bmatrix}`}</Math>
      <p>
        Notice the off-diagonal −0.5. The matrix U had a zero there, because the cameras do not interact directly. Eliminating point 1, which both cameras see, couples them: S has non-zero blocks exactly for the pairs of cameras that share a point. The right side is <M>{String.raw`\mathbf{e}_c - WV^{-1}\mathbf{e}_p = (3,1) - (2, 3) = (1, -2)`}</M>, since <M>{String.raw`V^{-1}\mathbf{e}_p = (1, 1, 2)`}</M> and W times that is (1 + 1, 1 + 2). Solving the 2×2 system with <M>{String.raw`\det S = 2`}</M> gives <M>{String.raw`\boldsymbol\delta_c = (0.25, -1.25)`}</M>. Back-substitution: <M>{String.raw`\mathbf{e}_p - W^\top\boldsymbol\delta_c = (2,1,2) - (-1, 0.25, -1.25) = (3, 0.75, 3.25)`}</M>, and applying <M>{String.raw`V^{-1}`}</M> gives <M>{String.raw`\boldsymbol\delta_p = (1.5, 0.75, 3.25)`}</M>. Check one row of the full system: 3·0.25 + 1.5 + 0.75 = 3, which is the first entry of <M>{String.raw`\mathbf{e}_c`}</M>.
      </p>
      <BaSchur />
      <p>
        The widget draws the full matrix H on the left and the reduced camera matrix S on the right, with block sizes, non-zero counts and a rough operation count. Press Step to sweep the number of points from 4 to 40: H grows by an order of magnitude while S does not change at all, and the ratio of the dense cost to the Schur cost climbs steeply. Then switch to &quot;Each point seen by 3 neighbouring cameras&quot; with 8 cameras. S becomes banded: cameras far apart in the sequence share no points, so their block stays zero and the reduced system is itself sparse. That is the second layer of structure which Triggs et al. call the <em>secondary structure</em> (§5), and it is why Ceres offers a sparse solver for S as well as a dense one. The cost model in the widget is a rough count (V⁻¹ and the contribution of each observation to S, plus a dense Cholesky of S), not a benchmark.
      </p>
      <h4>Running example: shelf counting</h4>
      <p>
        Reconstructing the shelf plane from a store walk-through of 300 frames with 30,000 tracked features gives 1,800 + 90,000 = 91,800 unknowns. After eliminating the points, the optimizer solves an 1,800 × 1,800 system, which is the size of a small dense problem, and does 30,000 tiny 3×3 solves per iteration. Doubling the number of tracked features doubles the cheap part and leaves the 1,800 × 1,800 solve almost untouched, so the cost follows the number of cameras and observations, not a power of the number of points.
      </p>
      <Code lang="python" file="ba_schur.py">{String.raw`
import numpy as np
import scipy.sparse as sp
from scipy.sparse.linalg import spsolve

rng = np.random.default_rng(0)
C, P, cs, ps = 5, 40, 6, 3                 # 5 cameras x 6 params, 40 points x 3 params
nc, npt = C * cs, P * ps                   # 30 and 120

# Each point is seen by 3 consecutive cameras: one 2 x 6 and one 2 x 3 Jacobian block per sighting
rows = []
for p in range(P):
    first = min(p * C // P, C - 3)
    for c in range(first, first + 3):
        rows.append((c, p))
J = sp.lil_matrix((2 * len(rows), nc + npt))
for r, (c, p) in enumerate(rows):
    J[2 * r:2 * r + 2, c * cs:(c + 1) * cs] = rng.standard_normal((2, cs))
    J[2 * r:2 * r + 2, nc + p * ps:nc + (p + 1) * ps] = rng.standard_normal((2, ps))
J = J.tocsr()
res = rng.standard_normal(J.shape[0])
H = (J.T @ J + 1e-3 * sp.identity(nc + npt)).tocsc()   # JtJ + lambda I, as in lesson 16B
b = -(J.T @ res)
print("J", J.shape, "nnz", J.nnz, "| H", H.shape, "nnz", H.nnz)

U, W, V = H[:nc, :nc], H[:nc, nc:], H[nc:, nc:]
print("U", U.shape, "W", W.shape, "V", V.shape)
blocks = np.stack([V[i:i + 3, i:i + 3].toarray() for i in range(0, npt, 3)])   # (40, 3, 3)
print("V blocks", blocks.shape, "| V has nothing outside them:", np.isclose(abs(V).sum(), abs(blocks).sum()))

full = spsolve(H, b)

# V^-1 one 3 x 3 block at a time, stored as a block-diagonal sparse matrix
Vinv = sp.bsr_matrix((np.linalg.inv(blocks), np.arange(P), np.arange(P + 1)), shape=(npt, npt)).tocsc()
S = (U - W @ Vinv @ W.T).toarray()          # reduced camera matrix, (30, 30), dense-ish
dc = np.linalg.solve(S, b[:nc] - W @ (Vinv @ b[nc:]))
dp = Vinv @ (b[nc:] - W.T @ dc)             # back-substitute every point
print("S", S.shape, "nonzeros", np.count_nonzero(np.abs(S) > 1e-12), "of", S.size)
print("max |reduced - full| =", np.abs(np.r_[dc, dp] - full).max())
`}</Code>
      <p>
        The block shapes are (30, 30), (30, 120) and (120, 120) as planned, J has 9 non-zeros per row (2,160 over 240 rows), and the reduced solve agrees with a full sparse <code>spsolve</code> to 1e-14. Note that S is 684/900 non-zero: with 5 cameras and each point seen by 3 neighbours, most camera pairs share some point, so S is nearly dense and a dense solve of S is the right tool. In a large sequence the same construction gives a band and a sparse solve of S wins.
      </p>
      <p>
        One more link back to the course so far. The normal matrix here is built block by block from the per-observation Jacobian blocks <M>{String.raw`A_{ij}`}</M> and <M>{String.raw`B_{ij}`}</M>; production solvers do not multiply out <M>{String.raw`J^\top J`}</M> as a general sparse product. Lesson 16B warns that forming <M>{String.raw`J^\top J`}</M> squares the condition number, and that stays true here. Bundle adjustment gets away with it because the damping of Levenberg-Marquardt keeps the matrix well behaved and because the blocks are small and well scaled, so this is a trade-off that the field has accepted for speed.
      </p>
      <GoesWrong
        title="A singular reduced system: gauge freedom"
        symptom="The Cholesky factorization of S fails with a not-positive-definite error on a perfectly good scene, or, with damping, the cameras drift by large arbitrary amounts while the cost barely changes."
        cause={<>Reprojection error does not change if you move, rotate or rescale the whole scene together with all the cameras. These 7 directions (3 rotation, 3 translation, 1 scale) are the <Term id="gauge-freedom">gauge freedom</Term> of Triggs et al. §9. They make U − WV⁻¹Wᵀ singular, so there is no unique step.</>}
        fix="Fix the gauge: hold the first camera pose and one more constraint (a distance, or a coordinate of a second camera) constant, or add a gauge-fixing prior. Levenberg-Marquardt damping also makes the solve succeed, but the free directions then move only because of the damping, so do not trust the drift."
      />
      <InTheWild title="Ceres Solver: DENSE_SCHUR, SPARSE_SCHUR and ITERATIVE_SCHUR" field="3D vision">
        <p>
          Ceres, a widely used C++ nonlinear least-squares library, has linear solvers named <code>DENSE_SCHUR</code>, <code>SPARSE_SCHUR</code> and <code>ITERATIVE_SCHUR</code> for exactly this structure. Its documentation eliminates the point blocks, calls the result the reduced camera matrix, and notes that S has a non-zero block for a pair of images if and only if they observe a common point. It says the dense version is practical for up to a few hundred cameras and the sparse one reaches thousands. <code>ITERATIVE_SCHUR</code> applies S to a vector without ever forming it, which is the idea of lesson A8.
        </p>
      </InTheWild>
      <InTheWild title="Marginalization in sliding-window visual-inertial odometry" field="Robotics">
        <p>
          VINS-Mono (Qin, Li and Shen, IEEE Transactions on Robotics, 2018) keeps a fixed window of recent keyframes, and when the window slides it marginalizes out the oldest state and its features. Section VI-D of the paper says the marginalization is carried out with the Schur complement and turns the removed measurements into a prior on what remains. A prior of that kind is dense over the states it touches, which is the &quot;marginalizing creates fill-in&quot; effect of this lesson, and the paper also notes that marginalization fixes the linearization point early.
        </p>
      </InTheWild>

      <ReadingPaper
        paper="Triggs, McLauchlan, Hartley and Fitzgibbon, Bundle Adjustment: A Modern Synthesis (workshop 1999, LNCS 1883, 2000)"
        href="https://doi.org/10.1007/3-540-44480-7_21"
        read={[
          'Section 1 (Introduction) and the abstract, to see what the survey is for.',
          'Section 4.5, General Implementation Issues: the paragraphs "Exploit the problem structure" and "Use factorization effectively" say in plain words what this lesson says.',
          'Section 5 and Fig. 3, Network Structure: the toy problem with five features and four images, and its Jacobian and Hessian drawn as block patterns. Start here.',
          'Section 6.1 and equations (16), (19), (20): the Schur complement and the reduced camera system.',
          'Section 6.3 and Fig. 4, Sparse Factorization: fill-in and orderings, and the arrowhead and block-tridiagonal pattern matrices in equation (25).',
          'Section 12, Summary and Recommendations, the paragraphs on optimization method and variable ordering.',
        ]}
        skip={[
          'Sections 2 and 3 (projection models, cost functions, robust costs and implicit models) on a first pass; they are about modelling, not solving.',
          'Section 7 (first-order methods) except Fig. 6 and its discussion, and Section 8 (updating and recursion), which is the origin of the filtering view of marginalization.',
          'Sections 9 to 11 (gauge freedom, quality control, network design) until you need them. Read only the first page of Section 9 to meet the 7 free directions.',
          'The appendices, apart from the glossary.',
        ]}
        notation={[
          row(<M>{String.raw`H = \dfrac{d^2 f}{d\mathbf{x}^2}`}</M>, <M>{String.raw`J^\top J`}</M>, 'the paper writes the Hessian; with Gauss-Newton (lesson 16B) it is JᵀJ, ignoring the term with second derivatives'),
          row(<M>{String.raw`H_{CC}`}</M>, <M>U</M>, 'camera block (the paper uses C for camera and S for structure)'),
          row(<M>{String.raw`H_{SS}`}</M>, <M>V</M>, 'structure (point) block, block diagonal'),
          row(<M>{String.raw`H_{CS}`}</M>, <M>W</M>, 'camera-structure coupling block'),
          row(<M>{String.raw`\mathbf{g}_C,\ \mathbf{g}_S`}</M>, <M>{String.raw`\mathbf{e}_c,\ \mathbf{e}_p`}</M>, 'right-hand side parts for cameras and points'),
          row(<M>{String.raw`\bar H_{CC} = H_{CC} - H_{CS}H_{SS}^{-1}H_{SC}`}</M>, <M>{String.raw`S = U - WV^{-1}W^\top`}</M>, 'the reduced camera system, equation (20)'),
          row(<M>{String.raw`\bar D = D - CA^{-1}B`}</M>, <M>{String.raw`S = A - BD^{-1}C`}</M>, 'equation (16) complements on the first block A and reduces to D; this lesson eliminates the second block, so the roles swap. The idea is identical.'),
        ]}
        keyFigure={
          <p>
            Fig. 3 and equation (20). Fig. 3 shows four views of one toy problem: the network graph of which feature is seen in which image, the parameter connection graph, and the resulting Jacobian and Hessian with shaded non-zero blocks. Notice that the structure (point) submatrix is block diagonal while the camera submatrix can pick up off-diagonal blocks, here because two images share calibration parameters. Equation (20) is then the whole method in one line: subtract <M>{String.raw`H_{CS}H_{SS}^{-1}H_{SC}`}</M> from the camera block, a sum of small contributions from the individual points.
          </p>
        }
        claims={[
          ['The great majority of implementations are second-order Newton-style methods, which are practical only if they exploit the sparsity of the Hessian.', 'The argument of Sections 4.5, 5 and 6; the summary (Section 12) calls the structure exploitation critical and the dominance of second-order methods continuing. There is no single benchmark behind it.'],
          ['Variable ordering strongly changes fill-in and cost, and no ordering is best everywhere.', 'Section 6.3 and Fig. 4, which compares natural, minimum degree and reverse Cuthill-McKee Cholesky factors on one irregular problem, and the ordering recommendations in Section 12.'],
          ['Cheaper first-order and resection-intersection methods can be much slower than sparse second-order ones on weakly connected geometry.', 'The experiments in Section 7.4 and Fig. 6: on a long strip of images, resection-intersection is slower than even dense Cholesky that ignores sparsity, and fails to converge in 3,000 iterations for 16 or more images, while sparse Cholesky with any of three orderings runs reasonably.'],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'Direct Methods for Sparse Linear Systems (Timothy A. Davis, SIAM, 2006)', href: 'https://doi.org/10.1137/1.9780898718881', why: 'A short, code-first book on CSR-like storage, orderings and fill-in, with the CSparse library. The standard reference for what a sparse solver does inside.' },
          { title: 'Bundle Adjustment in the Large (Agarwal, Snavely, Seitz and Szeliski, ECCV 2010)', href: 'https://grail.cs.washington.edu/projects/bal/', why: 'Where the Schur-complement route runs out of memory and conjugate gradients take over, with real datasets you can download. A natural follow-up to lesson A8.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Look at the sparsity pattern before you choose a solver, and print <code>shape</code>, <code>nnz</code> and <code>format</code> before every big solve. Keep matrices in CSR or CSC, build them in COO, never form an inverse or a dense copy, and let the library choose a fill-reducing order. When the unknowns split into two kinds and one kind couples only to the other (points and cameras), eliminate the cheap one with the Schur complement and solve the small reduced system. For bundle adjustment on a phone or a server, that means using a solver with a Schur option (Ceres <code>SPARSE_SCHUR</code> or <code>DENSE_SCHUR</code>) and fixing the gauge, not building your own.
        </p>
      </Note>

      <Checks>
        <Check q="A matrix has 10⁶ rows and 5 non-zeros per row. Roughly how many multiplications does one matrix-vector product need, and how does that compare with the dense count?">
          <p>
            In CSR the product loops over the stored non-zeros, so it needs nnz = 5 × 10⁶ multiplications. A dense 10⁶ × 10⁶ product needs 10⁶ × 10⁶ = 10¹² (if the matrix is square), which is 200,000 times more, and the dense matrix itself would take 8 TB in float64 against about 64 MB for the CSR arrays (5 × 10⁶ values at 8 bytes, 5 × 10⁶ indices at 4 bytes, plus 10⁶ pointers).
          </p>
        </Check>
        <Check q="In the reduced camera system, why is it cheap to apply V⁻¹, and what would break the cheapness if each point were also linked to every other point?">
          <p>
            V is block diagonal with one 3×3 block per point, because a residual involves one point only, so V⁻¹ is the same pattern with each block inverted: P small inversions, and P independent 3×3 solves on the back-substitution. If points were linked to each other (for example by a distance constraint between points), V would have off-diagonal blocks, its inverse would be a general, usually dense, matrix of size 3P, and the elimination would cost as much as solving the original system. The trick needs a block that is cheap to invert.
          </p>
        </Check>
        <Check q="You marginalize a variable from a Gaussian by taking a Schur complement of its precision matrix. Why does a sparse precision matrix become denser, and what does that say about fill-in?">
          <p>
            Eliminating a variable links all of its neighbours to each other: in S = A − BD⁻¹C the term BD⁻¹C is non-zero for every pair of x variables that both touch the removed y. In the hand example, the two cameras were uncoupled until point 1 was eliminated, and S gained an entry of −0.5 between them. That is exactly fill-in, so marginalization is one step of elimination and the dense prior in a sliding-window system is the fill-in of the removed variables. Choosing which variable to remove is choosing an elimination order.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
