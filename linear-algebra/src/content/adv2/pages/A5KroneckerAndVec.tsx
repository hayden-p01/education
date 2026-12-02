import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { KronBuilder } from '../widgets/a5/KronBuilder'
import { KronCurvature } from '../widgets/a5/KronCurvature'
import { VecStacker } from '../widgets/a5/VecStacker'
import { VecTrickChecker } from '../widgets/a5/VecTrickChecker'
import '../styles/a5.css'

const row = (paper: ReactNode, lesson: ReactNode, meaning: ReactNode): [ReactNode, ReactNode, ReactNode] => [paper, lesson, meaning]

export default function A5KroneckerAndVec() {
  return (
    <div className="a5">
      <Refresher>
        <p>
          From <Link to="/course/02t-arrays-and-tensors#reshape-view-permute-and-contiguity">lesson 02T</Link>: <code>reshape</code> reads and writes elements in row-major order by default, and a flattened array may be a view of the same numbers or a copy. From <Link to="/course/15a-matrix-gradients#derivatives-with-respect-to-a-matrix">lesson 15A</Link>: the gradient of a scalar loss with respect to a matrix W has the shape of W, and for one example the gradient of a linear layer is the outer product <M>{String.raw`\mathbf{g}\mathbf{x}^\top`}</M>. From <Link to="/course/14-derivative-is-linear#gradient-versus-jacobian">lesson 14</Link>: a Jacobian has one row per output and one column per input.
        </p>
      </Refresher>

      <p>
        A layer of a food-portion network maps a 2048-feature vector to 2048 features through a weight matrix W. The loss depends on a matrix, so the derivative of the output matrix with respect to W has four indices: two for the output entry and two for the weight entry. Lesson 14 only knows how to handle Jacobians with two. How do you turn the four-index object into an ordinary Jacobian? And once you can, why does a second-order optimizer for this layer need two 2048×2048 matrices instead of one with 17 trillion entries? Both answers rest on one idea: flatten the matrix into a vector in a fixed order, and see what a matrix product looks like from the other side of the flattening.
      </p>

      <H3>Flattening a matrix: vec</H3>
      <Note kind="question">
        <p>Take <M>{String.raw`X = \begin{bmatrix} 1 & 2 \\ 3 & 4 \\ 5 & 6 \end{bmatrix}`}</M> and flatten it to a vector of six numbers. Which order do you expect: <code>1 2 3 4 5 6</code> or <code>1 3 5 2 4 6</code>? NumPy gives one of them and the algebra in this lesson needs the other.</p>
      </Note>
      <p>
        There are two natural ways to list the entries of a matrix. Read it row by row, as English text: <code>1 2 3 4 5 6</code>. This is row-major order, the one from lesson 02T, where the last index changes fastest, and it is what <code>X.reshape(-1)</code> does. Or read it column by column: <code>1 3 5 2 4 6</code>. This is column-major order, where the first index changes fastest. Fortran, MATLAB, Julia and R store arrays this way, and NumPy supports it through <code>order=&quot;F&quot;</code> (F for Fortran). The <Term id="vec-operator">vec operator</Term> is the column-by-column listing: it stacks the columns of an m×n matrix into one tall vector of length mn.
      </p>
      <Math>{String.raw`\operatorname{vec}(X) = \begin{bmatrix} \mathbf{x}_1 \\ \mathbf{x}_2 \\ \vdots \\ \mathbf{x}_n \end{bmatrix}, \qquad X = \begin{bmatrix} \mathbf{x}_1 & \cdots & \mathbf{x}_n \end{bmatrix}, \qquad \operatorname{vec}\!\left(\begin{bmatrix} 1 & 2 \\ 3 & 4 \\ 5 & 6 \end{bmatrix}\right) = \begin{bmatrix} 1 \\ 3 \\ 5 \\ 2 \\ 4 \\ 6 \end{bmatrix}`}</Math>
      <p>
        Why do mathematicians pick columns, when programmers pick rows? Because a matrix is a list of columns. Lesson 02 read <M>{String.raw`A\mathbf{x}`}</M> as a combination of the columns of A, and every formula in this lesson inherits that habit. The choice is a convention, and the cost of mixing the two conventions is real. Look at the row-major listing of X above, <code>1 2 3 4 5 6</code>. Listing the rows of X is the same as listing the columns of <M>{String.raw`X^\top`}</M>, so
      </p>
      <Math>{String.raw`\texttt{X.reshape(-1)} = \operatorname{vec}(X^\top), \qquad \operatorname{vec}(X) = \texttt{X.reshape(-1, order="F")} = \texttt{X.T.reshape(-1)}`}</Math>
      <p>
        This answers the question left open in lesson 02T: a flattened array is a view of the same memory only if the order you ask for is the order the memory is stored in. For a C-ordered X, <code>X.reshape(-1)</code> is free (a view), while vec(X) has to read the memory with a stride, so NumPy makes a copy. In PyTorch there is no <code>order</code> argument, so write <code>X.T.reshape(-1)</code>. The widget lets you watch both orders unroll the same matrix.
      </p>
      <VecStacker />
      <p>
        Switch the order and press Step. In column-major mode the entries of each color arrive together, one column after another. In row-major mode the colors alternate, because each row cuts across all the columns. Type a new value into any cell to confirm that the matrix is the same and only the listing changes.
      </p>
      <p>
        <b>Result.</b> vec is linear, <M>{String.raw`\operatorname{vec}(sX + tY) = s\operatorname{vec}(X) + t\operatorname{vec}(Y)`}</M>, and it keeps lengths: <M>{String.raw`\lVert\operatorname{vec}(X)\rVert_2 = \lVert X\rVert_F`}</M>. <b>Intuition.</b> The Frobenius norm squares every entry and adds them, and the Euclidean length of any listing of the same entries does the same, whatever the order. For the example above both equal <M>{String.raw`\sqrt{1+4+9+16+25+36} = \sqrt{91}`}</M>. So a matrix unknown becomes an ordinary vector unknown, with the same geometry.
      </p>
      <Code lang="python" file="vec_flatten.py">{String.raw`
import numpy as np
import torch

X = np.arange(1, 7).reshape(3, 2)            # (3, 2): [[1, 2], [3, 4], [5, 6]]
row = X.reshape(-1)                          # NumPy default, row-major
col = X.reshape(-1, order="F")               # vec(X), column-major
col2 = X.T.reshape(-1)                       # same numbers, other spelling
print("X shape", X.shape)
print("row-major  X.reshape(-1)           =", row, row.shape)
print("vec        X.reshape(-1, order=F)  =", col, col.shape)
print("vec        X.T.reshape(-1)         =", col2)
print("equal:", np.array_equal(col, col2), "| row-major is vec(X.T):", np.array_equal(row, X.T.reshape(-1, order="F")))
print("shares memory with X?  row:", np.shares_memory(row, X), " col:", np.shares_memory(col, X))

Xf = np.asfortranarray(X)                    # same numbers, stored column by column
print("F-ordered X: order=F reshape shares memory:", np.shares_memory(Xf.reshape(-1, order="F"), Xf))

print("||vec(X)|| =", np.linalg.norm(col), " ||X||_F =", np.linalg.norm(X, "fro"))

T = torch.arange(1.0, 7.0).reshape(3, 2)
vec_t = T.T.reshape(-1)                      # torch has no order argument
print("torch vec:", vec_t, tuple(vec_t.shape))
# prints:
# row-major  X.reshape(-1)           = [1 2 3 4 5 6] (6,)
# vec        X.reshape(-1, order=F)  = [1 3 5 2 4 6] (6,)
# shares memory with X?  row: True  col: False
# F-ordered X: order=F reshape shares memory: True
# ||vec(X)|| = 9.5394  ||X||_F = 9.5394`}</Code>
      <GoesWrong
        title="vec in code is the transpose of what NumPy gives you"
        symptom={<>A formula such as <M>{String.raw`\operatorname{vec}(AXB) = (B^\top\otimes A)\operatorname{vec}(X)`}</M> matches on paper, but the numeric check fails by an error of order 1 on a random X. It passes if you test only symmetric matrices or all-ones matrices.</>}
        cause={<><code>X.reshape(-1)</code> is row-major, so it computes vec(Xᵀ). On a symmetric matrix Xᵀ = X, so the bug stays hidden until a non-symmetric matrix arrives.</>}
        fix={<>Write vec as <code>X.reshape(-1, order=&quot;F&quot;)</code> or <code>X.T.reshape(-1)</code>. In PyTorch use <code>X.T.reshape(-1)</code>. Test every vec identity on a random non-square matrix, where shape errors and order errors both show up.</>}
      />

      <H3>The Kronecker product</H3>
      <Note kind="question">
        <p>If you could replace every number in a small matrix A by a whole copy of another matrix B, scaled by that number, what would the shape of the result be? What would a 1000×1000 A and a 1000×1000 B give?</p>
      </Note>
      <p>
        The <Term id="kronecker-product">Kronecker product</Term> <M>{String.raw`A\otimes B`}</M> does exactly that: the entry <M>{String.raw`a_{ij}`}</M> of A becomes the block <M>{String.raw`a_{ij}B`}</M>. Work one by hand with <M>{String.raw`A = \begin{bmatrix} 1 & 2 \\ 3 & -1 \end{bmatrix}`}</M> and <M>{String.raw`B = \begin{bmatrix} 1 & 0 \\ 2 & 1 \end{bmatrix}`}</M>. The top-left block is 1·B, the top-right is 2·B, the bottom-left is 3·B and the bottom-right is −1·B:
      </p>
      <Math>{String.raw`A\otimes B = \begin{bmatrix} 1B & 2B \\ 3B & -1B \end{bmatrix} = \begin{bmatrix} 1 & 0 & 2 & 0 \\ 2 & 1 & 4 & 2 \\ 3 & 0 & -1 & 0 \\ 6 & 3 & -2 & -1 \end{bmatrix}`}</Math>
      <p>
        An m×n matrix A and a p×q matrix B give an mp×nq matrix, so the shapes multiply. That is the reason you reason with a Kronecker product but never build one for a real layer: a 1000×1000 A and a 1000×1000 B give a 10⁶×10⁶ matrix with 10¹² entries, about 8 TB in float64. Try the sizes in the widget, and press Step to walk through the four blocks.
      </p>
      <KronBuilder />
      <p>
        Four rules make the Kronecker product usable. The mixed product rule says that multiplying two Kronecker products multiplies the pieces separately, <M>{String.raw`(A\otimes B)(C\otimes D) = AC\otimes BD`}</M>, whenever the shapes allow it. From it follow the rules for transpose and inverse, and one about eigenvalues.
      </p>
      <Math>{String.raw`(A\otimes B)^\top = A^\top\otimes B^\top, \qquad (A\otimes B)^{-1} = A^{-1}\otimes B^{-1}, \qquad \operatorname{eig}(A\otimes B) = \{\lambda_i\mu_j\}`}</Math>
      <p>
        <b>Result.</b> The inverse of a Kronecker product is the Kronecker product of the inverses, and the eigenvalues of <M>{String.raw`A\otimes B`}</M> are all pairwise products of the eigenvalues of A and of B. <b>Intuition.</b> The inverse rule is the mixed product rule applied to <M>{String.raw`(A\otimes B)(A^{-1}\otimes B^{-1}) = AA^{-1}\otimes BB^{-1} = I\otimes I`}</M>. The eigenvalue rule says that if <M>{String.raw`A\mathbf{u} = \lambda\mathbf{u}`}</M> and <M>{String.raw`B\mathbf{w} = \mu\mathbf{w}`}</M>, then <M>{String.raw`(A\otimes B)(\mathbf{u}\otimes\mathbf{w}) = \lambda\mu\,(\mathbf{u}\otimes\mathbf{w})`}</M>. The inverse rule is the one the last section lives on: to invert a huge Kronecker product, invert its two small factors.
      </p>
      <h4>Running example: a separable blur on a fall-detection frame</h4>
      <p>
        A fall-detection pipeline blurs each H×W frame before differencing it. A 2D Gaussian blur is separable: it equals a vertical 1D blur followed by a horizontal one. Write the vertical blur as an H×H matrix <M>{String.raw`B_v`}</M> acting on columns and the horizontal blur as a W×W matrix <M>{String.raw`B_h`}</M> acting on rows. On the image matrix I the blur is <M>{String.raw`B_v\,I\,B_h^\top`}</M>. Seen through vec, that is one big matrix acting on the HW pixels, and by the identity of the next section it is exactly <M>{String.raw`B_h\otimes B_v`}</M>. A separable <Term id="separable-filter">filter</Term> is a Kronecker product of two small matrices. Applying it as two 1D passes costs about 2k multiplications per pixel for a k-tap kernel, while the dense k×k kernel needs k². With k = 5 that is 10 against 25. The code checks the identity and the other rules numerically.
      </p>
      <Code lang="python" file="kron_rules.py">{String.raw`
import numpy as np
from scipy.ndimage import gaussian_filter1d

rng = np.random.default_rng(0)
A, B = rng.normal(size=(2, 3)), rng.normal(size=(4, 5))
K = np.kron(A, B)
print("A", A.shape, "B", B.shape, "kron", K.shape)        # (8, 15)

C, D = rng.normal(size=(3, 2)), rng.normal(size=(5, 4))
lhs = np.kron(A, B) @ np.kron(C, D)
rhs = np.kron(A @ C, B @ D)
print("mixed product error:", np.abs(lhs - rhs).max())
print("transpose rule error:", np.abs(np.kron(A, B).T - np.kron(A.T, B.T)).max())

S, T = rng.normal(size=(3, 3)), rng.normal(size=(4, 4))
ev = np.linalg.eigvals(np.kron(S, T))
prod = np.outer(np.linalg.eigvals(S), np.linalg.eigvals(T)).ravel()
print("eigenvalues are pairwise products:", np.allclose(np.sort_complex(ev), np.sort_complex(prod)))

# separable blur: rows pass (width W) and columns pass (height H) act on vec(image)
H, W = 6, 8
img = rng.normal(size=(H, W))
Bv = gaussian_filter1d(np.eye(H), 1.0, axis=0, mode="constant")   # (H, H) vertical blur matrix
Bh = gaussian_filter1d(np.eye(W), 1.0, axis=0, mode="constant")   # (W, W) horizontal blur matrix
two_pass = Bv @ img @ Bh.T                                          # two small matmuls
big = np.kron(Bh, Bv) @ img.reshape(-1, order="F")                  # one dense (H*W, H*W) matrix
print("dense blur matrix", np.kron(Bh, Bv).shape, " two-pass error:",
      np.abs(two_pass.reshape(-1, order="F") - big).max())
# prints:
# A (2, 3) B (4, 5) kron (8, 15)
# mixed product error: 4.4e-16
# eigenvalues are pairwise products: True
# dense blur matrix (48, 48)  two-pass error: 2.2e-16`}</Code>
      <InTheWild title="Separable image filters" field="Vision">
        <p>OpenCV&apos;s <code>cv::sepFilter2D</code> applies a separable linear filter: every row of the image is filtered with the 1D kernel <code>kernelX</code>, then every column of the result with <code>kernelY</code>. That is the two-pass form of a Kronecker-structured filter, and it is why a Gaussian blur costs two short passes per pixel and not one long one.</p>
      </InTheWild>

      <H3>The vec trick</H3>
      <Note kind="question">
        <p>The map <M>{String.raw`X\mapsto AXB`}</M> is linear in X: double X and the output doubles. Every linear map on vectors is a matrix. So which matrix acts on vec(X) to give vec(AXB)? Guess the pattern from the shapes: X is n×p, so vec(X) has np entries.</p>
      </Note>
      <p>
        Do a small case by hand first. Take <M>{String.raw`A = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M>, <M>{String.raw`X = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}`}</M> and <M>{String.raw`B = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}`}</M>, which swaps columns. Then <M>{String.raw`AX = \begin{bmatrix} 4 & 6 \\ 3 & 4 \end{bmatrix}`}</M> and <M>{String.raw`AXB = \begin{bmatrix} 6 & 4 \\ 4 & 3 \end{bmatrix}`}</M>, so <M>{String.raw`\operatorname{vec}(AXB) = (6, 4, 4, 3)^\top`}</M>. Now build <M>{String.raw`B^\top\otimes A`}</M>: its four blocks are <M>{String.raw`b_{11}A = 0`}</M>, <M>{String.raw`b_{12}A = A`}</M>, <M>{String.raw`b_{21}A = A`}</M>, <M>{String.raw`b_{22}A = 0`}</M>. Multiply it by <M>{String.raw`\operatorname{vec}(X) = (1, 3, 2, 4)^\top`}</M>:
      </p>
      <Math>{String.raw`\begin{bmatrix} 0 & 0 & 1 & 1 \\ 0 & 0 & 0 & 1 \\ 1 & 1 & 0 & 0 \\ 0 & 1 & 0 & 0 \end{bmatrix}\begin{bmatrix} 1 \\ 3 \\ 2 \\ 4 \end{bmatrix} = \begin{bmatrix} 2+4 \\ 4 \\ 1+3 \\ 3 \end{bmatrix} = \begin{bmatrix} 6 \\ 4 \\ 4 \\ 3 \end{bmatrix}`}</Math>
      <p>
        It matches. This is the <Term id="vec-trick">vec trick</Term>, the identity every other result of this lesson is built on:
      </p>
      <Math label="(1)">{String.raw`\operatorname{vec}(AXB) = (B^\top\otimes A)\operatorname{vec}(X)`}</Math>
      <p>
        With A of size m×n, X of size n×p and B of size p×q, the left side has mq entries and the Kronecker matrix <M>{String.raw`B^\top\otimes A`}</M> has size mq×np, which is what multiplies a vector of length np. Notice that B appears transposed and on the left. Why? The derivation below shows it.
      </p>
      <h4>Derivation: column by column, why B transposes</h4>
      <Math>{String.raw`\text{column } j \text{ of } AXB \;=\; A\,X\,\mathbf{b}_j, \qquad \mathbf{b}_j = \text{column } j \text{ of } B`}</Math>
      <p>The product AXB is built one column at a time, and column j of the product XB only needs column j of B.</p>
      <Math>{String.raw`X\mathbf{b}_j = \sum_{k=1}^{p} B_{kj}\,\mathbf{x}_k \quad\Rightarrow\quad A X\mathbf{b}_j = \sum_{k=1}^{p} B_{kj}\,(A\mathbf{x}_k)`}</Math>
      <p>A matrix times a vector is a combination of its columns (lesson 02), and the weights are the entries of <M>{String.raw`\mathbf{b}_j`}</M>. Then push A through the sum.</p>
      <Math>{String.raw`\operatorname{vec}(AXB) = \begin{bmatrix} \sum_k B_{k1}A\mathbf{x}_k \\ \vdots \\ \sum_k B_{kq}A\mathbf{x}_k \end{bmatrix} = \begin{bmatrix} B_{11}A & \cdots & B_{p1}A \\ \vdots & & \vdots \\ B_{1q}A & \cdots & B_{pq}A \end{bmatrix}\begin{bmatrix} \mathbf{x}_1 \\ \vdots \\ \mathbf{x}_p \end{bmatrix}`}</Math>
      <p>
        Stacking the columns j = 1, …, q puts the block <M>{String.raw`B_{kj}A`}</M> in block row j and block column k. That block is entry <M>{String.raw`(B^\top)_{jk}`}</M> times A, which is the definition of <M>{String.raw`B^\top\otimes A`}</M>. <b>Insight:</b> each output column is a weighted sum of A applied to the input columns, and the weights are the entries of B. The weight of input column k in output column j is <M>{String.raw`B_{kj}`}</M>, so reading it by block row j and block column k forces the transpose.
      </p>
      <p>
        Now try it. The checker draws vec(AXB), the Kronecker matrix times vec(X), and their difference for random small integer matrices. Press Step for new random draws and move the size sliders. Then turn on the row-major toggle, which flattens with NumPy&apos;s default, and watch the difference stop being zero.
      </p>
      <VecTrickChecker />
      <p>
        Two uses follow, and neither builds the Kronecker matrix. The first is Jacobians. For Y = AXB the Jacobian of vec(Y) with respect to vec(X) is <M>{String.raw`B^\top\otimes A`}</M>, so the four-index object from the opening is just this matrix with its indices flattened, and every rule of lesson 14 applies. The second is gradients. If a scalar loss has gradient G with respect to Y, the chain rule sends it back through the transpose of the Jacobian, and <M>{String.raw`(B^\top\otimes A)^\top = B\otimes A^\top`}</M>. Apply the trick once more:
      </p>
      <Math>{String.raw`\operatorname{vec}\!\big(\nabla_X L\big) = (B\otimes A^\top)\operatorname{vec}(G) = \operatorname{vec}\!\big(A^\top G\,B^\top\big) \quad\Longrightarrow\quad \nabla_X L = A^\top G\,B^\top`}</Math>
      <p>
        <b>Result.</b> The matrix-shaped gradient formulas of <Link to="/course/15a-matrix-gradients#shape-bookkeeping">lesson 15A</Link> are the vec trick applied to the transposed Jacobian. <b>Intuition.</b> You never need the Kronecker matrix to compute the gradient. The left side of equation (1) costs two small matrix products, <M>{String.raw`mnp + mpq`}</M> multiplications, while the Kronecker form needs a matrix with mq·np entries. Use the identity to derive and to check; use the left side in code. The next block verifies it, compares with an autograd Jacobian (reordered from four indices to two), and times both sides at a few sizes.
      </p>
      <Code lang="python" file="vec_trick.py">{String.raw`
import time
import numpy as np
import torch

def vec(M):
    return M.reshape(-1, order="F")

rng = np.random.default_rng(0)
A, X, B = rng.normal(size=(3, 4)), rng.normal(size=(4, 5)), rng.normal(size=(5, 2))
K = np.kron(B.T, A)
print("vec(AXB):", vec(A @ X @ B).shape, " kron(B.T, A):", K.shape)    # (6,) (6, 20)
print("column-major vec ok:", np.allclose(vec(A @ X @ B), K @ vec(X)))
print("row-major flatten ok:", np.allclose((A @ X @ B).reshape(-1), K @ X.reshape(-1)))

# autograd Jacobian of X -> A X B is a 4-index object (3, 2, 4, 5); reorder to (6, 20)
At, Xt, Bt = (torch.tensor(M) for M in (A, X, B))
J4 = torch.autograd.functional.jacobian(lambda Z: At @ Z @ Bt, Xt)
J = J4.permute(1, 0, 3, 2).reshape(3 * 2, 4 * 5).numpy()
print("autograd jacobian", tuple(J4.shape), "->", J.shape, " equals kron(B.T, A):", np.allclose(J, K))

# gradient of a scalar loss: dL/dX = A^T G B^T, which is J^T vec(G) reshaped
G = rng.normal(size=(3, 2))                       # dL/dY
print("A^T G B^T == J^T vec(G):", np.allclose(vec(A.T @ G @ B.T), K.T @ vec(G)))

for n in (10, 20, 40):
    A, X, B = (rng.normal(size=(n, n)) for _ in range(3))
    t0 = time.perf_counter(); direct = A @ X @ B; t1 = time.perf_counter()
    K = np.kron(B.T, A); out = K @ vec(X); t2 = time.perf_counter()
    print(f"n={n}: direct {1e3*(t1-t0):.2f} ms, via kron {1e3*(t2-t1):.1f} ms, kron matrix {K.shape}, {K.nbytes/1e6:.0f} MB")
# prints (timings vary by machine):
# vec(AXB): (6,)  kron(B.T, A): (6, 20)
# column-major vec ok: True
# row-major flatten ok: False
# autograd jacobian (3, 2, 4, 5) -> (6, 20)  equals kron(B.T, A): True
# n=40: direct about 0.02 ms, via kron tens of ms, kron matrix (1600, 1600), 20 MB`}</Code>

      <H3>Kronecker-factored curvature: K-FAC and Shampoo</H3>
      <Note kind="question">
        <p>A second-order optimizer for one layer needs the curvature of the loss with respect to that layer&apos;s weights. For a 2048×2048 weight matrix the curvature has one row and one column per weight. How many entries is that, and what structure in the layer&apos;s gradient could make it cheap?</p>
      </Note>
      <p>
        For one training example, a linear layer <M>{String.raw`\mathbf{y} = W\mathbf{a}`}</M> with input <M>{String.raw`\mathbf{a}\in\mathbb{R}^n`}</M> (the activation, called x in lesson 15A) and output-side gradient <M>{String.raw`\mathbf{g}\in\mathbb{R}^m`}</M> has weight gradient <M>{String.raw`G = \mathbf{g}\mathbf{a}^\top`}</M>, an m×n outer product. Take its vec. Using the vec trick with <M>{String.raw`A = \mathbf{g}`}</M> (an m×1 matrix), <M>{String.raw`X = 1`}</M> and <M>{String.raw`B = \mathbf{a}^\top`}</M>:
      </p>
      <Math>{String.raw`\operatorname{vec}(\mathbf{g}\mathbf{a}^\top) = (\mathbf{a}\otimes\mathbf{g})`}</Math>
      <p>
        The curvature that natural-gradient methods use is the <Term id="fisher-block">Fisher block</Term> of the layer: the average of <M>{String.raw`\operatorname{vec}(G)\operatorname{vec}(G)^\top`}</M> over examples, an mn×mn matrix. (Here g comes from labels sampled from the model&apos;s own prediction; lesson <Link to="/course/16a-curvature-and-newton#curvature-the-hessian">16A</Link> has the Hessian picture it stands in for.) By the mixed product rule, each example contributes
      </p>
      <Math>{String.raw`(\mathbf{a}\otimes\mathbf{g})(\mathbf{a}\otimes\mathbf{g})^\top = \mathbf{a}\mathbf{a}^\top\otimes\mathbf{g}\mathbf{g}^\top, \qquad F = \mathbb{E}\big[\mathbf{a}\mathbf{a}^\top\otimes\mathbf{g}\mathbf{g}^\top\big]`}</Math>
      <Note kind="key" label="Quick refresher: expectation of a product">
        <p>The expectation <M>{String.raw`\mathbb{E}[\cdot]`}</M> is the average over many examples. In general the average of a product is not the product of the averages: with pairs (1, 3) and (3, 1), <M>{String.raw`\mathbb{E}[uv] = 3`}</M> but <M>{String.raw`\mathbb{E}[u]\,\mathbb{E}[v] = 4`}</M>. They are equal when u and v are independent, meaning that knowing one tells you nothing about the other.</p>
      </Note>
      <p>
        <Term id="k-fac">K-FAC</Term> makes one move: replace the average of the Kronecker product by the Kronecker product of the averages. With <M>{String.raw`\Sigma_a = \mathbb{E}[\mathbf{a}\mathbf{a}^\top]`}</M> (n×n) and <M>{String.raw`\Sigma_g = \mathbb{E}[\mathbf{g}\mathbf{g}^\top]`}</M> (m×m),
      </p>
      <Math label="(2)">{String.raw`F \approx \Sigma_a\otimes\Sigma_g, \qquad F^{-1}\operatorname{vec}(\nabla W) \approx \operatorname{vec}\!\big(\Sigma_g^{-1}\,\nabla W\,\Sigma_a^{-1}\big)`}</Math>
      <p>
        The second equation is the inverse rule of the last section followed by the vec trick, with <M>{String.raw`\Sigma_a^\top = \Sigma_a`}</M>. The step on W needs two small inverses and two small matrix products, and the mn×mn matrix is never built. The table shows what that saves. The price is the assumption in the quick refresher: that the products of activations and the products of gradients are statistically independent.
      </p>
      <Table label="Entries of the full layer curvature block against its two Kronecker factors">
        <thead>
          <tr><th>Layer (inputs n, outputs m)</th><th>Full block (mn)²</th><th>Factors n² + m²</th></tr>
        </thead>
        <tbody>
          <tr><td>512 → 1 (a regression head)</td><td className="num">262,144</td><td className="num">262,145</td></tr>
          <tr><td>1024 → 512</td><td className="num">2.7·10¹¹</td><td className="num">1.3·10⁶</td></tr>
          <tr><td>2048 → 2048</td><td className="num">1.8·10¹³</td><td className="num">8.4·10⁶</td></tr>
          <tr><td>4096 → 4096</td><td className="num">2.8·10¹⁴</td><td className="num">3.4·10⁷</td></tr>
        </tbody>
      </Table>
      <p>
        The first row is the honest warning: a head with a single output has nothing to factor. In the food-portion model, the 512-to-1 gram regression head is too small to need K-FAC. The 2048×2048 projection layer in the backbone is where the factorization turns an impossible 1.8·10¹³-entry matrix into two 2048×2048 ones.
      </p>
      <p>
        How good is the approximation? The widget below is a tiny version of Figure 2 of the K-FAC paper. It takes a 2×3 layer, builds the exact 6×6 Fisher block from 1500 simulated examples, and draws it beside <M>{String.raw`\Sigma_a\otimes\Sigma_g`}</M>. The slider ρ makes the size of the gradient depend on the first activation: at ρ = 0 the two are independent and the approximation is good (the 5% left is sampling noise from 1500 examples), and as ρ grows the independence assumption fails and the error grows. The readout also shows how far the resulting step <M>{String.raw`F^{-1}\mathbf{v}`}</M> rotates away from the true one.
      </p>
      <KronCurvature />
      <p>
        With these samples the relative error is about 5% at ρ = 0, 24% at ρ = 0.3, 61% at ρ = 0.6 and 84% at ρ = 1. K-FAC bets that real activations and gradients are only weakly coupled in this sense, and that a step in roughly the right direction already beats a first-order step. The widget shows how that bet can fail.
      </p>
      <h4>Shampoo: the same Kronecker structure from gradient statistics</h4>
      <p>
        <Term id="shampoo">Shampoo</Term> (Gupta, Koren and Singer, 2018) reaches a Kronecker-structured preconditioner without a probabilistic model. For a weight matrix W with gradient <M>{String.raw`G_t`}</M> at step t, its matrix algorithm (Algorithm 1, Section 1 of the paper) accumulates <M>{String.raw`L_t = L_{t-1} + G_tG_t^\top`}</M> (m×m) and <M>{String.raw`R_t = R_{t-1} + G_t^\top G_t`}</M> (n×n), and updates
      </p>
      <Math>{String.raw`W_{t+1} = W_t - \eta\,L_t^{-1/4}\,G_t\,R_t^{-1/4}`}</Math>
      <p>
        By the vec trick this is a gradient step preconditioned by <M>{String.raw`R_t^{-1/4}\otimes L_t^{-1/4} = (R_t\otimes L_t)^{-1/4}`}</M>, applied without forming it, as Section 1.1 of the paper notes. A good feeling for the 1/4 comes from a single gradient with SVD <M>{String.raw`G = U\Sigma V^\top`}</M>: then <M>{String.raw`L^{-1/4} = U\Sigma^{-1/2}U^\top`}</M> and the step becomes <M>{String.raw`U\Sigma^{-1/2}\Sigma\,\Sigma^{-1/2}V^\top = UV^\top`}</M>, the gradient with all its singular values set to 1. The code below checks that, and also checks that the small-matrix form equals the Kronecker form to rounding error.
      </p>
      <Code lang="python" file="kron_precond.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
m, n = 4, 6
G = rng.normal(size=(m, n))                       # gradient of a 4 x 6 layer
eps = 1e-3
L = G @ G.T + eps * np.eye(m)                     # (4, 4) left statistic
R = G.T @ G + eps * np.eye(n)                     # (6, 6) right statistic

def inv_root(S, p):                               # S^(-1/p) for symmetric positive definite S
    w, V = np.linalg.eigh(S)
    return (V * w ** (-1.0 / p)) @ V.T

Lh, Rh = inv_root(L, 4), inv_root(R, 4)         # L^(-1/4), R^(-1/4) as in Shampoo
step = Lh @ G @ Rh                                # (4, 6), small matrices only
big = np.kron(Rh, Lh)                             # (24, 24): R^(-1/4) kron L^(-1/4)
step_big = (big @ G.reshape(-1, order="F")).reshape(m, n, order="F")
print("shapes: G", G.shape, "L", L.shape, "R", R.shape, "kron", big.shape)
print("max |small - big| =", np.abs(step - step_big).max())
print("singular values of the step:", np.linalg.svd(step, compute_uv=False).round(3))

# K-FAC style: exact Fisher block of per-example gradients g a^T vs Kronecker of the two moments
N = 5000
a = rng.normal(size=(N, n)) @ np.linalg.cholesky(np.eye(n) * 0.5 + 0.5).T   # (N, 6) activations
g = rng.normal(size=(N, m))                                                   # (N, 4) independent of a
V = np.einsum("ni,nj->nji", g, a).reshape(N, -1)  # row k is vec(g_k a_k^T) = a_k kron g_k, (N, 24)
F = V.T @ V / N
Sa, Sg = a.T @ a / N, g.T @ g / N
print("Fisher block", F.shape, " factors", Sa.shape, Sg.shape)
print("relative error of Sa kron Sg when g is independent of a: %.3f" % (np.linalg.norm(F - np.kron(Sa, Sg)) / np.linalg.norm(F)))
g2 = g * np.exp(0.8 * a[:, :1])                   # make gradient size depend on the activation
V2 = np.einsum("ni,nj->nji", g2, a).reshape(N, -1)
F2 = V2.T @ V2 / N
Sg2 = g2.T @ g2 / N
print("relative error when they are coupled:                  %.3f" % (np.linalg.norm(F2 - np.kron(Sa, Sg2)) / np.linalg.norm(F2)))
# damped factored inverse applied through the vec trick, versus the dense damped inverse of the approximation
lam = 1e-2
Gm = rng.normal(size=(m, n))
fac = np.linalg.solve(Sg + lam * np.eye(m), Gm) @ np.linalg.inv(Sa + lam * np.eye(n))
dense = np.linalg.solve(np.kron(Sa, Sg) + lam * np.eye(m * n), Gm.reshape(-1, order="F")).reshape(m, n, order="F")
print("factored versus dense damping, relative difference: %.3f" % (np.linalg.norm(fac - dense) / np.linalg.norm(dense)))
# prints:
# max |small - big| = 5e-16
# singular values of the step: [1. 1. 1. 0.999]
# relative error of Sa kron Sg when g is independent of a: 0.049
# relative error when they are coupled:                  0.634`}</Code>
      <GoesWrong
        title="Treating the factored inverse as exact"
        symptom="A K-FAC style update diverges or stalls even though the code matches the formulas. The loss jumps after the inverses are refreshed."
        cause={<>The Kronecker approximation is crude (the last block shows 5% error when independent and over 60% when coupled), the factors are noisy running averages, and without <Term id="damping">damping</Term> the inverses amplify directions with tiny eigenvalues. Adding the damping to the Kronecker product, <M>{String.raw`\Sigma_a\otimes\Sigma_g + \lambda I`}</M>, is also not the same as adding it to each factor.</>}
        fix="Add damping to each factor before inverting (the K-FAC paper splits it between the two factors, equation (7)), refresh the inverses only every few steps, and compare one step against a dense solve on a small layer to see how far the approximation is from the exact curvature."
      />
      <InTheWild title="K-FAC and Shampoo in practice" field="Deep learning">
        <p>K-FAC (Martens and Grosse, 2015) and Shampoo (Gupta, Koren and Singer, 2018) are the two standard Kronecker-factored preconditioners. Shi and colleagues (2023) published a distributed PyTorch implementation of Shampoo for multi-GPU data-parallel training, reporting at most a 10% per-step slowdown against standard diagonal-scaling optimizers, which is the engineering payoff of keeping the factors small.</p>
      </InTheWild>

      <ReadingPaper
        paper="Martens and Grosse, Optimizing Neural Networks with Kronecker-factored Approximate Curvature (2015)"
        href="https://arxiv.org/abs/1503.05671"
        read={[
          'Section 1, Introduction, for what natural gradient needs and why the full Fisher is out of reach.',
          'Section 2, Background and notation (2.1 and 2.2): layer inputs, activations, back-propagated derivatives and the Fisher.',
          'Section 3, A block-wise Kronecker-factored Fisher approximation, equation (1), and Section 3.1, which states the independence assumption as equation (2).',
          'Section 4.2, Approximating the inverse as block-diagonal: the formula with the two small inverses, derived from the vec trick of this lesson.',
          'Section 5, Estimating the required statistics: running averages of the two factors.',
          'Section 6.3, equation (7): the factored Tikhonov damping.',
          'Section 13, Experiments, Figures 10 and 11.',
        ]}
        skip={[
          'Section 4.1 and 4.3, the argument for block-tridiagonal structure and the block-tridiagonal inverse: an extra layer of approximation on top of equation (1).',
          'Sections 6.4 to 6.6, the rescaling by the exact Fisher and the adaptive damping rules, until you implement K-FAC.',
          'Sections 10 to 12 (invariance properties, related work, Heskes’ interpretation) and the appendices.',
          'The paper covers fully connected layers only; the convolution case is listed as future work, so do not look for it here.',
        ]}
        notation={[
          row(<M>{String.raw`\bar{a}_{i-1}`}</M>, <M>{String.raw`\mathbf{a}`}</M>, 'activations entering layer i, with a constant 1 appended so the bias is part of the weights'),
          row(<M>{String.raw`g_i`}</M>, <M>{String.raw`\mathbf{g}`}</M>, 'derivative of the loss with respect to the layer’s pre-activations (the output-side gradient)'),
          row(<M>{String.raw`\bar{A}_{i-1,i-1} = \mathbb{E}[\bar{a}\bar{a}^\top]`}</M>, <M>{String.raw`\Sigma_a`}</M>, 'the n×n activation factor'),
          row(<M>{String.raw`G_{i,i} = \mathbb{E}[g g^\top]`}</M>, <M>{String.raw`\Sigma_g`}</M>, 'the m×m gradient factor'),
          row(<M>{String.raw`\operatorname{vec}(uv^\top) = v\otimes u`}</M>, <M>{String.raw`\operatorname{vec}(\mathbf{g}\mathbf{a}^\top) = \mathbf{a}\otimes\mathbf{g}`}</M>, 'the identity that turns one example’s gradient into a Kronecker product; vec is column-major in the paper and here'),
          row(<M>{String.raw`(A\otimes B)\operatorname{vec}(X) = \operatorname{vec}(BXA^\top)`}</M>, <M>{String.raw`(B^\top\otimes A)\operatorname{vec}(X) = \operatorname{vec}(AXB)`}</M>, 'the vec trick, with the roles of the letters swapped'),
        ]}
        keyFigure={
          <p>
            Equation (1) and Figure 2. Equation (1) states the whole method: each block of the Fisher is approximated by the Kronecker product of an activation second-moment matrix and a gradient second-moment matrix. Figure 2 shows the exact Fisher, the approximation and their absolute difference for the middle four layers of a 256-20-20-20-20-20-10 tanh network on down-scaled MNIST, so you can judge the match by eye. The widget above is the same picture for a 2×3 layer, with a slider that breaks the assumption.
          </p>
        }
        claims={[
          ['K-FAC costs only several times more than plain SGD per update, yet makes faster progress on the objective than SGD with momentum.', 'The abstract states it. Section 13 trains three deep autoencoders (CURVES, MNIST and FACES, following Hinton and Salakhutdinov, 2006) and Figures 10 and 11 plot training error against time and against iteration for K-FAC and a tuned SGD with momentum baseline.'],
          ['The cost of storing and inverting the approximation does not depend on how much data estimates it, so it works with large noisy mini-batches.', 'Section 5 maintains running averages of the two factors, and Section 13 grows the mini-batch from 1000 to the full training set. The text notes that without momentum K-FAC was not significantly faster than the baseline.'],
          ['The Kronecker approximation is a statistical independence assumption between products of activations and products of derivatives.', 'Section 3.1 states it, and Figure 2 compares exact and approximate Fisher on one network. It is a single-network picture, not a guarantee.'],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'Charles Van Loan, The ubiquitous Kronecker product (Journal of Computational and Applied Mathematics, 2000)', href: 'https://dl.acm.org/doi/10.1016/s0377-0427(00)00393-9', why: 'A short tour of the Kronecker algebra and the fast algorithms built on it, including the vec identities, by the author of the standard matrix computations text.' },
          { title: 'Gupta, Koren and Singer, Shampoo: Preconditioned Stochastic Tensor Optimization (2018)', href: 'https://arxiv.org/abs/1802.09568', why: 'Short, and Algorithm 1 is the whole matrix method in four lines; Section 1.1 is the vec trick in action.' },
          { title: 'Petersen and Pedersen, The Matrix Cookbook (2012)', href: 'https://www2.imm.dtu.dk/pubdb/pubs/3274-full.html', why: 'A lookup table of matrix identities, including Kronecker and vec rules, for when you need an identity and not an explanation.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>When a matrix unknown makes the algebra messy, vec it, use vec(AXB) = (Bᵀ ⊗ A) vec(X) to find the plain Jacobian, then implement the cheap left-hand side and never build the Kronecker matrix. Always test a vec identity with a random non-square, non-symmetric X, and write vec as <code>X.T.reshape(-1)</code> or <code>order=&quot;F&quot;</code>. When you meet K-FAC or Shampoo, read them as two small matrices applied on the left and right of the gradient, and expect them to pay off only for layers with large inputs and outputs.</p>
      </Note>

      <Checks>
        <Check q={<>You check <M>{String.raw`\operatorname{vec}(AXB) = (B^\top\otimes A)\operatorname{vec}(X)`}</M> in NumPy with <code>X.reshape(-1)</code> and it fails for a random X but passes for a symmetric X. What is wrong, and what is the smallest change that fixes it?</>}>
          <p>
            <code>X.reshape(-1)</code> lists rows, so it computes vec(Xᵀ), and the same goes for the output side. For a symmetric X the transpose is the same matrix, so the check passes by accident. The smallest fix is to flatten both sides with <code>reshape(-1, order=&quot;F&quot;)</code>, or equivalently <code>.T.reshape(-1)</code>. The alternative is to keep row-major flattening and use the row-major version of the identity, in which the Kronecker factors swap: <M>{String.raw`\operatorname{vec}(Y^\top) = (A\otimes B^\top)\operatorname{vec}(X^\top)`}</M>. Shampoo&apos;s paper uses that form.
          </p>
        </Check>
        <Check q="A layer has 1024 inputs and 512 outputs. How many entries does its full curvature block have, and how many do the two Kronecker factors of K-FAC have together? What assumption pays for the savings?">
          <p>
            The weights number 1024·512 = 524,288, so the full block has 524,288² ≈ 2.7·10¹¹ entries. The factors are 1024×1024 and 512×512, which gives 1,048,576 + 262,144 = 1,310,720 entries, about 2·10⁵ times fewer. The assumption is that activation products and gradient products are statistically independent, so the average of the Kronecker product can be replaced by the Kronecker product of the averages.
          </p>
        </Check>
        <Check q="A 2D filter is the Kronecker product of a 5-tap vertical and a 5-tap horizontal kernel. How many multiplications per pixel does the separable form use compared with the dense 5×5 form, and what happens if the true filter is not separable?">
          <p>
            The separable form uses 5 + 5 = 10 multiplications per pixel and the dense form uses 25. A filter that is not separable has a 5×5 kernel matrix of rank greater than 1, and a single Kronecker product (two 1D passes) can only represent a rank-1 kernel. You can still approximate it: the SVD of the kernel (<Link to="/course/12b-using-the-svd#low-rank-the-eckart-young-theorem">lesson 12B</Link>) writes it as a sum of rank-1 terms, and keeping the first r terms costs 10r multiplications per pixel while giving the best rank-r approximation.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
