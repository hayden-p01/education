import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { CollapseExplorer } from '../widgets/m05a/CollapseExplorer'
import { DimensionCounter } from '../widgets/m05a/DimensionCounter'
import { Reachability } from '../widgets/m05a/Reachability'
import '../styles/m05a.css'

export default function M05aColumnAndNullSpace() {
  return (
    <div className="m05a">
      <Refresher>
        <ul>
          <li>From <Link to="/course/04-solving-ax-b#elimination-pivots-and-rank">lesson 04</Link>: elimination exposes pivot columns and free columns, and the rank counts the pivots.</li>
          <li>From <Link to="/course/04-solving-ax-b#no-solution-or-infinitely-many">lesson 04</Link>: a solvable system has one particular solution plus any multiple of a null vector per free column.</li>
          <li>From <Link to="/course/01-vectors-and-spaces#linear-combinations-and-span">lesson 01</Link> and <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>: <M>{String.raw`A\mathbf{x}`}</M> is a combination of the columns of <M>{String.raw`A`}</M>, and the set of all combinations is their span.</li>
        </ul>
      </Refresher>

      <p>
        Take a matrix with 4 columns and 3 rows. It turns 4 numbers into 3 numbers: perhaps 4 model parameters into 3 measurements. Two honest questions follow. Which triples of measurements can this matrix ever produce? And which different parameter settings produce exactly the same measurements? The first question asks about the outputs the matrix reaches, the second about the inputs it cannot tell apart. This lesson gives each a name, a picture and a dimension, and shows that the two dimensions are tied together.
      </p>

      <H3>Column space: every output you can reach</H3>
      <p>
        Start with a 3×2 matrix you can check by hand: <M>{String.raw`B = \begin{bmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{bmatrix}`}</M>. Its columns are <M>{String.raw`\mathbf{a}_1 = (1, 0, 1)`}</M> and <M>{String.raw`\mathbf{a}_2 = (0, 1, 1)`}</M>. By the column view of the product, <M>{String.raw`B\mathbf{x} = x_1\mathbf{a}_1 + x_2\mathbf{a}_2 = (x_1, x_2, x_1 + x_2)`}</M>. Whatever you feed in, the third output is the sum of the first two. So the outputs are not all of 3D space: they fill only the tilted plane <M>{String.raw`z = x + y`}</M>, a flat sheet through the origin.
      </p>
      <p>
        Test two targets. For <M>{String.raw`\mathbf{b} = (2, 3, 5)`}</M> we have <M>{String.raw`5 = 2 + 3`}</M>, so <M>{String.raw`\mathbf{x} = (2, 3)`}</M> works. For <M>{String.raw`\mathbf{b} = (2, 3, 4)`}</M> we have <M>{String.raw`4 \ne 5`}</M>, so no <M>{String.raw`\mathbf{x}`}</M> works: the target hangs off the sheet. Try it in the widget. The default target is the unreachable one. Drag the pull slider (or press Step) to slide <M>{String.raw`\mathbf{b}`}</M> onto the nearest point of the sheet and watch the distance fall to 0 and the readout flip to &quot;in C(A)&quot;.
      </p>
      <Note kind="question">
        <p>Before you touch the widget: a 3×2 matrix with independent columns has two arrows to build with. Do you expect the outputs to fill all of 3D space, a plane, or a line? What would change if the second column were a multiple of the first?</p>
      </Note>
      <Reachability />
      <p>
        The set we just found has a name. The <Term id="column-space">column space</Term> of <M>{String.raw`A`}</M>, written <M>{String.raw`C(A)`}</M>, is the set of all outputs <M>{String.raw`A\mathbf{x}`}</M>, which is the <Link to="/course/01-vectors-and-spaces#linear-combinations-and-span">span</Link> of the columns. It lives in the output space <M>{String.raw`\mathbb{R}^m`}</M>, and it is a <Link to="/course/01-vectors-and-spaces#independence-basis-and-dimension">subspace</Link>: a line, plane or higher flat sheet through the origin. Switch the widget to the dependent-columns preset and the sheet collapses to a line, because the second column is just twice the first.
      </p>
      <p>
        <b>Result.</b> <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> has a solution exactly when <M>{String.raw`\mathbf{b}`}</M> is in <M>{String.raw`C(A)`}</M>. <b>Intuition.</b> A solution is a recipe of column weights that builds <M>{String.raw`\mathbf{b}`}</M>, so a recipe exists exactly when <M>{String.raw`\mathbf{b}`}</M> is in the span. This is the &quot;none or some&quot; question of <Link to="/course/04-solving-ax-b#no-solution-or-infinitely-many">lesson 04</Link>, now with a picture: none means off the sheet.
      </p>
      <p>
        Two columns can only sweep out a plane, however you weigh them, and three coordinates need three independent directions to be filled. That counting argument is the whole reason a tall matrix (more rows than columns) can never reach everything. A matrix with more columns than rows can have enough arrows, but only if they point in enough different directions, which is what the rank measures. The same reasoning is why a network layer that maps 512 features to 64 outputs reaches at most a 64-dimensional space, and one that maps 64 to 512 reaches at most a 64-dimensional slice of the 512-dimensional output.
      </p>
      <h4>Which columns form a basis?</h4>
      <p>
        The dimension of <M>{String.raw`C(A)`}</M> is the rank <M>{String.raw`r`}</M>, which <Link to="/course/04-solving-ax-b#elimination-pivots-and-rank">lesson 04</Link> counted as the number of pivots. To list a basis, use the pivot columns, but take them from the <em>original</em> matrix. Work one example, the 3×4 matrix that this lesson keeps using:
      </p>
      <Math>{String.raw`A = \begin{bmatrix} 1 & 2 & 0 & 2 \\ 1 & 2 & 1 & 3 \\ 2 & 4 & 1 & 5 \end{bmatrix} \;\longrightarrow\; \begin{bmatrix} 1 & 2 & 0 & 2 \\ 0 & 0 & 1 & 1 \\ 0 & 0 & 0 & 0 \end{bmatrix} = R`}</Math>
      <p>
        Subtracting row 1 from row 2, and twice row 1 from row 3, leaves <M>{String.raw`(0, 0, 1, 1)`}</M> in both lower rows, and one more subtraction empties row 3. The pivots are in columns 1 and 3, so the rank is 2 and columns 2 and 4 are free. A basis of <M>{String.raw`C(A)`}</M> is columns 1 and 3 of <M>{String.raw`A`}</M>, namely <M>{String.raw`(1, 1, 2)`}</M> and <M>{String.raw`(0, 1, 1)`}</M>. It is not columns 1 and 3 of <M>{String.raw`R`}</M>, which are <M>{String.raw`(1, 0, 0)`}</M> and <M>{String.raw`(0, 1, 0)`}</M>: those span the floor <M>{String.raw`z = 0`}</M>, and <M>{String.raw`(1, 1, 2)`}</M> is not on it. Row operations mix the rows, so they change the columns themselves while keeping the <em>relations</em> among them. The free columns still show which columns are combinations of the earlier ones (column 2 is twice column 1), and that is all elimination is needed for here.
      </p>
      <p>
        The code builds the same matrix, lists the pivot columns with sympy, and tests reachability the way a practitioner does: solve by least squares and look at the residual. A residual near 1e-16 means reachable, anything bigger means off the sheet. The distance 0.577 for <M>{String.raw`(2, 3, 4)`}</M> matches the widget (it is <M>{String.raw`1/\sqrt{3}`}</M>).
      </p>
      <Code lang="python" file="column_space.py">{String.raw`
import numpy as np
import sympy as sp

A = np.array([[1, 2, 0, 2],
              [1, 2, 1, 3],
              [2, 4, 1, 5]], dtype=float)           # shape (3, 4)
print("A", A.shape, "rank", np.linalg.matrix_rank(A))

R, pivots = sp.Matrix(A.astype(int)).rref()
print("rref(A) =", R.tolist())
print("pivot columns (0-based):", pivots)
B = A[:, list(pivots)]                               # basis of C(A): the ORIGINAL pivot columns
print("basis of C(A), shape", B.shape, ":", B.T.tolist())

def in_column_space(A, b, tol=1e-10):
    x, *_ = np.linalg.lstsq(A, b, rcond=None)
    return np.linalg.norm(A @ x - b), np.linalg.norm(A @ x - b) < tol

for b in ([2.0, 3.0, 5.0], [2.0, 3.0, 4.0]):
    res, ok = in_column_space(A, np.array(b))
    print(f"b = {b}: residual {res:.2e}, in C(A): {ok}")

# the pivot columns of rref are NOT a basis of C(A): elimination changed the columns
Rn = np.array(R.tolist(), dtype=float)
res, ok = in_column_space(A, Rn[:, 0])
print("first column of rref in C(A)?", ok, f"(residual {res:.2f})")
# prints: A (3, 4) rank 2 / pivot columns (0, 2) / residual 3.26e-15 for (2,3,5) and 5.77e-01 for (2,3,4)
# prints: first column of rref in C(A)? False (residual 0.58)
`}</Code>

      <H3>Null space: every input that vanishes</H3>
      <p>
        Now turn the question around. Which inputs does the matrix send to zero? Take the 2×2 matrix from <Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>, <M>{String.raw`A = \begin{bmatrix} 1 & 2 \\ 0.5 & 1 \end{bmatrix}`}</M>, whose second column is twice the first. Solve <M>{String.raw`A\mathbf{v} = \mathbf{0}`}</M>: both rows say <M>{String.raw`v_1 + 2v_2 = 0`}</M>, so <M>{String.raw`\mathbf{v} = (-2, 1)`}</M> works, and so does every multiple of it. Check: <M>{String.raw`A(-2, 1) = (-2 + 2,\; -1 + 1) = (0, 0)`}</M>. A whole line of inputs lands on the origin.
      </p>
      <p>
        That line is the <Term id="null-space">null space</Term>, <M>{String.raw`N(A) = \{\mathbf{v} : A\mathbf{v} = \mathbf{0}\}`}</M>. It lives in the <em>input</em> space <M>{String.raw`\mathbb{R}^n`}</M>, the opposite side from the column space, and it is a subspace for a one-line reason: if <M>{String.raw`A\mathbf{v} = \mathbf{0}`}</M> and <M>{String.raw`A\mathbf{w} = \mathbf{0}`}</M> then <M>{String.raw`A(c\mathbf{v} + d\mathbf{w}) = c\mathbf{0} + d\mathbf{0} = \mathbf{0}`}</M>, so every combination also vanishes.
      </p>
      <p>
        Why does the null space matter beyond zero? Because it is exactly the information the map throws away. <b>Result.</b> <M>{String.raw`A\mathbf{x} = A\mathbf{y}`}</M> exactly when <M>{String.raw`\mathbf{x} - \mathbf{y}`}</M> is in <M>{String.raw`N(A)`}</M>. <b>Intuition.</b> Subtract the two outputs and use linearity: <M>{String.raw`A\mathbf{x} - A\mathbf{y} = A(\mathbf{x} - \mathbf{y})`}</M>, which is zero precisely for a null vector. Lesson 03 found that <M>{String.raw`(2, 0)`}</M> and <M>{String.raw`(0, 1)`}</M> both land on <M>{String.raw`(2, 1)`}</M>; their difference <M>{String.raw`(2, -1)`}</M> is <M>{String.raw`-1`}</M> times our null vector. This is also why the solutions of <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> in <Link to="/course/04-solving-ax-b#no-solution-or-infinitely-many">lesson 04</Link> form a shifted copy of the null space.
      </p>
      <p>
        The widget shows it. Pick a start point <M>{String.raw`\mathbf{x}_0`}</M> and slide along the dashed null line (the slider or Step). The input point travels, and the output point stays put. Then switch to the 3×3 mode: the null line is still one line, but now the output fills a whole plane instead of a line.
      </p>
      <CollapseExplorer />
      <h4>Special solutions: finding a basis of the null space</h4>
      <p>
        For our 3×4 matrix the reduced form <M>{String.raw`R`}</M> says <M>{String.raw`x_1 + 2x_2 + 2x_4 = 0`}</M> and <M>{String.raw`x_3 + x_4 = 0`}</M>. The free variables <M>{String.raw`x_2`}</M> and <M>{String.raw`x_4`}</M> can be anything, and the pivot variables follow. Set one free variable to 1 and the other to 0, and read off the rest. Each such null vector is a <Term id="special-solution">special solution</Term>:
      </p>
      <Math>{String.raw`x_2 = 1,\ x_4 = 0:\ \mathbf{s}_1 = (-2, 1, 0, 0) \qquad x_2 = 0,\ x_4 = 1:\ \mathbf{s}_2 = (-2, 0, -1, 1)`}</Math>
      <p>
        Check <M>{String.raw`\mathbf{s}_2`}</M> on the original rows: <M>{String.raw`-2 + 0 + 0 + 2 = 0`}</M>, <M>{String.raw`-2 + 0 - 1 + 3 = 0`}</M> and <M>{String.raw`-4 + 0 - 1 + 5 = 0`}</M>. Every null vector is a combination <M>{String.raw`a\mathbf{s}_1 + b\mathbf{s}_2`}</M>, so these two are a basis and the null space is a plane inside <M>{String.raw`\mathbb{R}^4`}</M>. One special solution per free column.
      </p>
      <h4>Running example: food portion estimation</h4>
      <p>
        A toy model shows why a null direction is a real engineering problem. A pinhole camera sees a plate of width <M>{String.raw`w`}</M> at distance <M>{String.raw`d`}</M> as <M>{String.raw`p = f\,w/d`}</M> pixels. With <M>{String.raw`p = 200`}</M> px and focal length <M>{String.raw`f = 800`}</M> px this says <M>{String.raw`w - 0.25\,d = 0`}</M>, one equation in two unknowns, <M>{String.raw`\mathbf{x} = (w, d)`}</M>. Its null space is the line through <M>{String.raw`(0.25, 1)`}</M>: a 0.25 m plate at 1 m and a 0.5 m plate at 2 m give the same photo, so a single image cannot say which is real. Estimating the 3D size of food from 2D input is the central difficulty of image-based dietary assessment (<a href="https://arxiv.org/abs/2602.05078" target="_blank" rel="noreferrer">Vinod and Zhu, 2026</a>). A reference of known size adds one more equation, say <M>{String.raw`d = 0.6`}</M> m from a card of known size lying at the plate:
      </p>
      <Math>{String.raw`\begin{bmatrix} 1 & -0.25 \\ 0 & 1 \end{bmatrix}\begin{bmatrix} w \\ d \end{bmatrix} = \begin{bmatrix} 0 \\ 0.6 \end{bmatrix} \;\Rightarrow\; d = 0.6,\ w = 0.15`}</Math>
      <p>
        The new matrix has no null vector, so the answer is unique. Real systems are not this simple (the card also has to be found and measured), but the pattern holds: a missing scale is a null direction, and a reference object or a known camera height is the extra equation that removes it.
      </p>
      <GoesWrong
        title="A null space that noise hides"
        symptom={<><code>null_space(A)</code> returns an empty array for a matrix that should be rank-deficient, so the code goes on as if the answer were unique.</>}
        cause={<>Measured data adds noise, so the smallest singular values are tiny but not zero. The default tolerance is near machine precision, so a singular value of 1e-6 counts as a real direction.</>}
        fix={<>Print the singular values, look for the gap, and pass an <code>rcond</code> that sits inside it (and the same tolerance to <code>matrix_rank</code>). The next block shows the bug and the fix.</>}
      />
      <p>
        The code first reproduces the hand example (the null vector comes out as <M>{String.raw`(0.89, -0.45)`}</M>, which is the unit-length version of <M>{String.raw`(2, -1)`}</M> up to sign), then shows the noise trap on a 6×5 matrix that is rank 1 plus noise of size 1e-6. The singular values are one large one and four around 1e-6; with the default tolerance <code>null_space</code> finds nothing, with <code>rcond=1e-4</code> it finds the four-dimensional null space that the structure implies.
      </p>
      <Code lang="python" file="null_space.py">{String.raw`
import numpy as np
from scipy.linalg import null_space

A = np.array([[1.0, 2.0],
              [0.5, 1.0]])                           # rank 1, second column = 2 * first
v = null_space(A)                                    # shape (2, 1), unit length
print("null_space shape", v.shape, "v =", v.ravel().round(4))
print("A @ v =", A @ v.ravel())
x = np.array([2.0, 0.0])
print("A x       =", A @ x)
print("A (x+3v)  =", A @ (x + 3 * v.ravel()), " same output, different input")

# the bug: a rank-1 matrix measured with noise
rng = np.random.default_rng(0)
u = rng.normal(size=(6, 1))
w = rng.normal(size=(1, 5))
M = u @ w + 1e-6 * rng.normal(size=(6, 5))           # rank 1 in theory, noisy in practice
s = np.linalg.svd(M, compute_uv=False)
print("singular values:", np.array2string(s, precision=2))
print("default null_space:", null_space(M).shape, " matrix_rank:", np.linalg.matrix_rank(M))
print("rcond=1e-4        :", null_space(M, rcond=1e-4).shape, " matrix_rank:", np.linalg.matrix_rank(M, tol=1e-4))
# prints: A @ v = [0. 0.] and A (x+3v) = [2. 1.]
# prints: singular values: [2.11e+00 2.93e-06 2.03e-06 1.33e-06 5.67e-07]
# prints: default null_space: (5, 0)  matrix_rank: 5 / rcond=1e-4: (5, 4)  matrix_rank: 1
`}</Code>
      <InTheWild title="The camera center is a null space" field="Vision">
        <p>
          A camera maps a homogeneous world point (four numbers) to a homogeneous image point (three numbers) with a 3×4 matrix <M>{String.raw`P`}</M>. The one point that cannot be imaged, because it maps to the zero vector, is the camera center: Hartley and Zisserman&apos;s <em>Multiple View Geometry</em> (section 6.1) states that the camera center <M>{String.raw`\mathbf{C}`}</M> satisfies <M>{String.raw`P\mathbf{C} = \mathbf{0}`}</M>. A rank-3 matrix with 4 columns has a one-dimensional null space, so the center is its null vector, computed in practice with the SVD. The block below builds <M>{String.raw`P = K[R \mid -R\mathbf{c}]`}</M> and recovers the center. The full story is in <Link to="/deep/camera-matrix#the-camera-center-is-the-null-space-of-p">deep dive D1</Link>.
        </p>
      </InTheWild>
      <Code lang="python" file="camera_center.py">{String.raw`
import numpy as np
from scipy.linalg import null_space

K = np.array([[800.0, 0, 320], [0, 800.0, 240], [0, 0, 1]])
th = 0.3
R = np.array([[np.cos(th), 0, np.sin(th)], [0, 1, 0], [-np.sin(th), 0, np.cos(th)]])
C = np.array([1.0, 2.0, -3.0])                          # true camera center in world coordinates
P = K @ np.c_[R, -R @ C]                                # shape (3, 4)
Ch = null_space(P).ravel()                              # shape (4,), homogeneous
print("P", P.shape, "rank", np.linalg.matrix_rank(P), "null space dim", null_space(P).shape[1])
print("recovered center:", (Ch[:3] / Ch[3]).round(6))
# prints: P (3, 4) rank 3 null space dim 1 / recovered center: [ 1.  2. -3.]
`}</Code>

      <H3>Rank-nullity: dimensions add up</H3>
      <p>
        We have two subspaces now, one in the output space and one in the input space. Is there a relation between their sizes? Count on the example. The 3×4 matrix has 4 input directions. Its rank is 2, so two directions land on the sheet <M>{String.raw`C(A)`}</M>, and its null space has the 2 special solutions we found. Two survive, two are crushed, and <M>{String.raw`2 + 2 = 4`}</M>. The 2×2 example is the same story in miniature: rank 1, null space of dimension 1, total 2.
      </p>
      <p>
        <b>Result</b> (the <Term id="rank-nullity-theorem">rank-nullity theorem</Term>). For an <M>{String.raw`m \times n`}</M> matrix of rank <M>{String.raw`r`}</M>:
      </p>
      <Math>{String.raw`\dim C(A) + \dim N(A) = n \qquad\text{that is,}\quad r + (n - r) = n`}</Math>
      <p>
        <b>Intuition.</b> The input space splits into the part <M>{String.raw`A`}</M> carries faithfully onto its image and the part it crushes to zero, and together they fill <M>{String.raw`\mathbb{R}^n`}</M>. Predict first: a 5×8 matrix of rank 3 has a null space of dimension <M>{String.raw`8 - 3 = 5`}</M>, and its column space is a 3-dimensional sheet inside <M>{String.raw`\mathbb{R}^5`}</M>.
      </p>
      <h4>Derivation: rank-nullity from elimination</h4>
      <Math>{String.raw`\begin{aligned}
&\text{columns of } A = \underbrace{r \text{ pivot columns}}_{\text{independent}} + \underbrace{(n - r) \text{ free columns}}_{\text{each a combination of earlier ones}} \\
&\dim C(A) = r \quad \text{(pivot columns are a basis)} \\
&\text{one special solution per free column} \;\Rightarrow\; \dim N(A) = n - r \\
&\dim C(A) + \dim N(A) = r + (n - r) = n
\end{aligned}`}</Math>
      <p>
        Step 1: after elimination every one of the <M>{String.raw`n`}</M> columns is either a pivot column or a free column, with no third kind. Step 2: the pivot columns of the original matrix are independent and every free column is a combination of earlier ones, so they span <M>{String.raw`C(A)`}</M> and count its dimension as <M>{String.raw`r`}</M>. Step 3: each free column gives one special solution, and these are independent because each has its own 1 in a free position where all the others have 0, and they span the null space because a general null vector is fixed by its free entries. Step 4 adds the counts. The insight: a column is either new information (pivot) or a repeat (free), and each repeat is exactly one null direction.
      </p>
      <p>
        Play with the counter. It starts at the running example (3×4, rank 2). Press Step to lower the rank, or change <M>{String.raw`m`}</M> and <M>{String.raw`n`}</M>, and watch the crushed part and the unreachable part change. Sliding the rank to its maximum shows the two extremes the table below lists.
      </p>
      <DimensionCounter />
      <Table>
        <thead>
          <tr><th>Shape and rank</th><th>dim N(A)</th><th>Every b reachable?</th><th>Unique solution?</th></tr>
        </thead>
        <tbody>
          <tr><td>Tall, <M>{String.raw`r = n < m`}</M></td><td className="num">0</td><td>No (a sheet in <M>{String.raw`\mathbb{R}^m`}</M>)</td><td>Yes, when it exists</td></tr>
          <tr><td>Wide, <M>{String.raw`r = m < n`}</M></td><td className="num"><M>{String.raw`n - m > 0`}</M></td><td>Yes</td><td>No (a family)</td></tr>
          <tr><td>Square, <M>{String.raw`r = m = n`}</M></td><td className="num">0</td><td>Yes</td><td>Yes (invertible)</td></tr>
          <tr><td>Rank-deficient, <M>{String.raw`r < \min(m, n)`}</M></td><td className="num"><M>{String.raw`n - r > 0`}</M></td><td>No</td><td>No</td></tr>
        </tbody>
      </Table>
      <p>
        Two consequences deserve a name. A wide matrix always has a nonzero null vector, because <M>{String.raw`r \le m < n`}</M>, so a consistent system with more unknowns than equations has infinitely many solutions. A tall matrix with independent columns has null space <M>{String.raw`\{\mathbf{0}\}`}</M>, so it never loses information, although it still cannot reach every output. The outputs left over are not a mystery either: the unreachable directions number <M>{String.raw`m - r`}</M>, which is 1 for our 3×4 example (row 3 is row 1 plus row 2). <Link to="/course/05b-four-subspaces#row-space-and-left-null-space">Lesson 05B</Link> gives them their own name.
      </p>
      <Code lang="python" file="rank_nullity.py">{String.raw`
import numpy as np
from scipy.linalg import null_space

rng = np.random.default_rng(0)
A = rng.normal(size=(5, 3)) @ rng.normal(size=(3, 8))   # (5,3) @ (3,8): shape (5, 8), rank 3
N = null_space(A)                                       # shape (8, 5)
r = np.linalg.matrix_rank(A)
print("A", A.shape, "rank", r, "null_space", N.shape, "-> rank + nullity =", r + N.shape[1])
print("max |A @ N| =", np.abs(A @ N).max())

# wide system: more unknowns than equations, so many solutions
b = A @ rng.normal(size=8)                              # b is reachable by construction
x_min, *_ = np.linalg.lstsq(A, b, rcond=None)           # minimum-norm solution
x_other = x_min + N @ rng.normal(size=5)                # shift by any null vector
print("residuals", np.linalg.norm(A @ x_min - b), np.linalg.norm(A @ x_other - b))
print("same fit, different parameters: |x_min - x_other| =", round(np.linalg.norm(x_min - x_other), 3))
# prints: A (5, 8) rank 3 null_space (8, 5) -> rank + nullity = 8
# prints: residuals ~3e-15 and ~4e-15, |x_min - x_other| = 3.226
`}</Code>
      <p>
        A random 5×3 times a random 3×8 gives a 5×8 matrix of rank exactly 3, a trick worth remembering for building test matrices of a chosen rank. The rank and the nullity add to 8. The second half is the point of the next box: two parameter vectors 3.2 apart fit the data equally well, because their difference is a null vector.
      </p>
      <GoesWrong
        title="An estimator that ignores its null space"
        symptom={<>Pose or calibration parameters jump from run to run while the fit residual stays the same.</>}
        cause={<>The system has a nonzero null vector, so a whole family of parameters explains the data equally well and the solver picks a different member each time. This is the wide-matrix case above.</>}
        fix={<>Print <code>matrix_rank</code> next to the number of unknowns before trusting a solution. If they differ, add the missing constraint, such as a reference length, a fixed first camera, or a regularizer that picks the minimum-norm member.</>}
      />
      <InTheWild title="Self-motion of a redundant arm" field="Robotics">
        <p>
          A 7-joint arm doing a 6-DOF hand task has a 6×7 Jacobian <M>{String.raw`J`}</M>, mapping joint velocities to hand velocity. Rank-nullity gives a null space of dimension at least <M>{String.raw`7 - 6 = 1`}</M>. Joint motions in that null space leave the hand where it is: Elias and Wen write that a 7-DOF arm has &quot;one redundant DOF which does not change the motion of the end effector&quot; (<a href="https://arxiv.org/abs/2307.13122" target="_blank" rel="noreferrer">arXiv 2307.13122</a>). In practice the elbow swings around the shoulder-to-wrist line while the hand stays still, which is used to avoid obstacles and joint limits.
        </p>
      </InTheWild>

      <FurtherReading
        items={[
          { title: 'MIT 18.06 Linear Algebra, lecture 6: Column space and nullspace (Gilbert Strang, Spring 2010)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-6-column-space-and-nullspace/', why: 'The two subspaces of this lesson, taught from the column picture.' },
          { title: 'MIT 18.06 Linear Algebra, lecture 7: Solving Ax = 0: pivot variables, special solutions (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-7-solving-ax-0-pivot-variables-special-solutions/', why: 'Special solutions and the free-variable count worked on a full example.' },
          { title: 'Essence of linear algebra, chapter 7: Inverse matrices, column space and null space (3Blue1Brown)', href: 'https://www.3blue1brown.com/lessons/inverse-matrices', why: 'The same ideas as moving pictures of the grid.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Before debugging a solver or an estimator, call <code>matrix_rank</code> and <code>null_space</code> on its matrix. A nonzero null vector means a whole family of inputs (poses, parameters, joint angles) that the data cannot tell apart, and no amount of data or iterations will pin it down: add a constraint instead. When you test rank, print the singular values and pick the tolerance from the gap, not from the default.
        </p>
      </Note>

      <Checks>
        <Check q="A matrix sends two different inputs to the same output. What does that say about its null space, and does it depend on which output it is?">
          <p>
            If <M>{String.raw`A\mathbf{x} = A\mathbf{y}`}</M> with <M>{String.raw`\mathbf{x} \ne \mathbf{y}`}</M>, then <M>{String.raw`A(\mathbf{x} - \mathbf{y}) = \mathbf{0}`}</M> and <M>{String.raw`\mathbf{x} - \mathbf{y}`}</M> is a nonzero null vector, so the null space is bigger than <M>{String.raw`\{\mathbf{0}\}`}</M>. It does not depend on the output: for every reachable output, the inputs that land on it are one input plus the whole null space, so every reachable output has the same number of preimages, one if the null space is trivial and infinitely many otherwise.
          </p>
        </Check>
        <Check q="A 5×8 matrix has rank 3. Give the dimensions of its column space and null space, and say whether Ax = b can be solved for every b in R^5.">
          <p>
            The column space has dimension 3 (a flat sheet inside <M>{String.raw`\mathbb{R}^5`}</M>) and the null space has dimension <M>{String.raw`8 - 3 = 5`}</M>. It cannot be solved for every <M>{String.raw`\mathbf{b}`}</M>: a 3-dimensional sheet is a thin slice of <M>{String.raw`\mathbb{R}^5`}</M>, so a generic <M>{String.raw`\mathbf{b}`}</M> is off it, and solvability needs <M>{String.raw`r = m = 5`}</M>. When a solution does exist, it comes with a 5-parameter family of others.
          </p>
        </Check>
        <Check q="A 3×4 camera matrix has rank 3. What is the dimension of its null space, and what point of the world does a null vector represent?">
          <p>
            By rank-nullity the null space has dimension <M>{String.raw`4 - 3 = 1`}</M>, a single line of homogeneous 4-vectors. Scaling does not change a homogeneous point, so the line is one point of the world: the camera center, the one point that projects to the zero vector instead of to a pixel.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
