import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Term } from '../../../components'
import { CosineSpread } from '../widgets/m06/CosineSpread'
import { ProjectionPlayground } from '../widgets/m06/ProjectionPlayground'
import { RowVectorContours } from '../widgets/m06/RowVectorContours'
import { LevelSets, TemplateMatchFig, ThreeSigns } from '../widgets/m06/figures'
import '../styles/m06.css'

export default function M06DotProductsAndProjection() {
  return (
    <div className="m06">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/05a-column-and-null-space">lesson 05A</Link>: the column space <M>{String.raw`C(A)`}</M> is every combination of the columns, and <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> is solvable exactly when <M>{String.raw`\mathbf{b}`}</M> lies in it.
          </li>
          <li>
            From <Link to="/course/02-matrix-as-function">lesson 02</Link>: a matrix times a vector is a set of row-by-vector sums of products. This lesson gives that sum a name, the dot product, and a picture.
          </li>
        </ul>
      </Refresher>

      <p>
        A shelf detector crops a product and an embedding model turns the crop into a vector. You compare it with a gallery of known products and get a score of 0.8. Is that a match? To answer, you need to know what a dot product measures, why the score changes when a vector gets longer, and what a row of weights in a linear layer does to its input. The one idea behind all three is the shadow one arrow casts on another.
      </p>

      <H3>What the dot product measures</H3>
      <p>
        Take two arrows from the origin. How much does one point the way the other does? Start with numbers. Let <M>{String.raw`\mathbf{a} = (3, 1)`}</M> and <M>{String.raw`\mathbf{b} = (1, 3)`}</M>. Multiply matching entries and add: <M>{String.raw`3\cdot 1 + 1\cdot 3 = 6`}</M>. That sum is the <Term id="dot-product">dot product</Term> <M>{String.raw`\mathbf{a}^\top\mathbf{b}`}</M>, the same row-times-column sum you used to multiply a matrix by a vector.
      </p>
      <p>
        Now the picture. Shine a light straight down onto the line through <M>{String.raw`\mathbf{a}`}</M> and look at the shadow of <M>{String.raw`\mathbf{b}`}</M>. The dot product is the length of <M>{String.raw`\mathbf{a}`}</M> times the signed length of that shadow. The sign says which way the shadow points: forward along <M>{String.raw`\mathbf{a}`}</M> is positive, backward is negative. If <M>{String.raw`\mathbf{b}`}</M> is <Term id="orthogonal">perpendicular</Term> to <M>{String.raw`\mathbf{a}`}</M> there is no shadow, so the product is zero.
      </p>
      <ThreeSigns />
      <Note kind="question" label="Predict first">
        <p>Let <M>{String.raw`\mathbf{u}`}</M> be a unit vector (length 1). What is <M>{String.raw`\mathbf{u}^\top\mathbf{b}`}</M> in the picture? And if you rotate the whole drawing, does the number change?</p>
      </Note>
      <p>
        With length 1 the formula says the dot product is just the shadow of <M>{String.raw`\mathbf{b}`}</M> on the line through <M>{String.raw`\mathbf{u}`}</M>. Rotating the drawing rotates both arrows and the shadow with them, so the number cannot change. That is a real fact about the dot product: it does not depend on which axes you chose to write the coordinates in. Lesson 08 builds on it.
      </p>
      <p>
        In the example, both arrows have <Term id="norm">length</Term> <M>{String.raw`\lVert\mathbf{a}\rVert = \sqrt{3^2 + 1^2} = \sqrt{10}`}</M> (the length is the square root of the vector's dot product with itself). So the product of lengths is 10 and the dot product is 6, which means the shadow shrinks it by a factor 0.6. That factor is <M>{String.raw`\cos\theta`}</M>, and the angle is about 53 degrees. The two ways of computing the number agree:
      </p>
      <Math>{String.raw`\mathbf{a}^\top\mathbf{b} = \sum_i a_i b_i = \lVert\mathbf{a}\rVert\,\lVert\mathbf{b}\rVert \cos\theta`}</Math>
      <p>
        <b>Result.</b> The sum of products (the algebra) and length times length times cosine (the geometry) are the same number in any dimension. <b>Intuition.</b> Expand <M>{String.raw`\lVert\mathbf{b}-\mathbf{a}\rVert^2`}</M> by multiplying out: it is <M>{String.raw`\lVert\mathbf{a}\rVert^2 + \lVert\mathbf{b}\rVert^2 - 2\,\mathbf{a}^\top\mathbf{b}`}</M>. The law of cosines on the triangle with sides a, b and b − a says the same quantity is <M>{String.raw`\lVert\mathbf{a}\rVert^2 + \lVert\mathbf{b}\rVert^2 - 2\lVert\mathbf{a}\rVert\lVert\mathbf{b}\rVert\cos\theta`}</M>. Comparing the two gives the identity. The sign then reads the angle: positive when it is acute, zero at a right angle, negative when obtuse.
      </p>

      <H3>Projection onto a line</H3>
      <p>
        Here is a different question. Given <M>{String.raw`\mathbf{a}`}</M> and <M>{String.raw`\mathbf{b}`}</M>, which point on the line through <M>{String.raw`\mathbf{a}`}</M> is closest to <M>{String.raw`\mathbf{b}`}</M>? Drop a perpendicular from the tip of <M>{String.raw`\mathbf{b}`}</M> onto the line. The foot is the <Term id="projection">projection</Term> <M>{String.raw`\mathbf{p}`}</M>. What is left, <M>{String.raw`\mathbf{e} = \mathbf{b}-\mathbf{p}`}</M>, is the <Term id="residual">residual</Term>: the part of <M>{String.raw`\mathbf{b}`}</M> that the line cannot explain. It is perpendicular to <M>{String.raw`\mathbf{a}`}</M>. The foot is the closest point because any other point <M>{String.raw`\mathbf{q}`}</M> on the line forms a right triangle with hypotenuse <M>{String.raw`\mathbf{b}-\mathbf{q}`}</M>, and a hypotenuse is longer than the leg <M>{String.raw`\mathbf{e}`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p><M>{String.raw`\mathbf{p}`}</M> must be a multiple of <M>{String.raw`\mathbf{a}`}</M>, say <M>{String.raw`\mathbf{p} = c\,\mathbf{a}`}</M>, and <M>{String.raw`\mathbf{e}`}</M> must have zero dot product with <M>{String.raw`\mathbf{a}`}</M>. Can you solve for <M>{String.raw`c`}</M> yourself before reading on?</p>
      </Note>
      <p>
        Do it with <M>{String.raw`\mathbf{a} = (3,1)`}</M> and <M>{String.raw`\mathbf{b} = (1,3)`}</M>. The condition is <M>{String.raw`\mathbf{a}^\top(\mathbf{b} - c\,\mathbf{a}) = 0`}</M>. Expand: <M>{String.raw`\mathbf{a}^\top\mathbf{b} - c\,\mathbf{a}^\top\mathbf{a} = 0`}</M>, which is <M>{String.raw`6 - 10c = 0`}</M>, so <M>{String.raw`c = 0.6`}</M>. Then <M>{String.raw`\mathbf{p} = 0.6\,(3,1) = (1.8, 0.6)`}</M> and <M>{String.raw`\mathbf{e} = (1,3) - (1.8, 0.6) = (-0.8, 2.4)`}</M>. Check: <M>{String.raw`\mathbf{a}^\top\mathbf{e} = 3(-0.8) + 1(2.4) = 0`}</M>. Solving the one equation for <M>{String.raw`c`}</M> in general gives the formula:
      </p>
      <Math>{String.raw`\mathbf{p} = \frac{\mathbf{a}^\top \mathbf{b}}{\mathbf{a}^\top \mathbf{a}}\,\mathbf{a}`}</Math>
      <p>
        Play with it. Drag the tips of <M>{String.raw`\mathbf{a}`}</M> and <M>{String.raw`\mathbf{b}`}</M>, or press Step to turn <M>{String.raw`\mathbf{b}`}</M> around the origin in 15 degree steps and watch the shadow change sign.
      </p>
      <ProjectionPlayground />
      <p>
        <b>Result.</b> Projection is a linear map, so it is a matrix, the <Term id="projection-matrix">projection matrix</Term> <M>{String.raw`P = \mathbf{a}\mathbf{a}^\top / \mathbf{a}^\top\mathbf{a}`}</M>. <b>Intuition.</b> Read <M>{String.raw`P\mathbf{b} = \mathbf{a}\,(\mathbf{a}^\top\mathbf{b})/(\mathbf{a}^\top\mathbf{a})`}</M> right to left: dot <M>{String.raw`\mathbf{b}`}</M> with <M>{String.raw`\mathbf{a}`}</M> to get one number, then scale <M>{String.raw`\mathbf{a}`}</M> by it. A column times a row is an outer product with rank 1 (every output lies on the line), as in <Link to="/course/02-matrix-as-function">lesson 02</Link>. For our numbers:
      </p>
      <Math>{String.raw`P = \frac{1}{10}\begin{bmatrix}3\\1\end{bmatrix}\begin{bmatrix}3 & 1\end{bmatrix} = \begin{bmatrix}0.9 & 0.3\\ 0.3 & 0.1\end{bmatrix}, \qquad P\begin{bmatrix}1\\3\end{bmatrix} = \begin{bmatrix}1.8\\0.6\end{bmatrix}`}</Math>
      <p>
        Two properties follow from the picture. Projecting twice equals projecting once, <M>{String.raw`P^2 = P`}</M>, because after the first step you already sit on the line and there is nothing left to drop. And <M>{String.raw`P`}</M> is symmetric, <M>{String.raw`P^\top = P`}</M>. Multiply the matrix above by itself to see <M>{String.raw`P^2 = P`}</M> for yourself. Its eigenvalues are 1 (for vectors on the line) and 0 (for vectors perpendicular to it).
      </p>
      <Code lang="python" file="dot_and_projection.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)

# 1. Two definitions of the dot product, on 1000 random pairs of 2D vectors
worst = 0.0
for _ in range(1000):
    a, b = rng.normal(size=2), rng.normal(size=2)
    algebra = a @ b
    theta = np.arctan2(b[1], b[0]) - np.arctan2(a[1], a[0])
    geometry = np.linalg.norm(a) * np.linalg.norm(b) * np.cos(theta)
    worst = max(worst, abs(algebra - geometry))
print("largest gap between the two definitions:", f"{worst:.1e}")
# prints: largest gap between the two definitions: 2.2e-15

# 2. The worked example: a = (3, 1), b = (1, 3)
a, b = np.array([3.0, 1.0]), np.array([1.0, 3.0])
c = (a @ b) / (a @ a)
p = c * a
e = b - p
print("c =", c, " p =", p, " e =", e, " a.e =", a @ e)
# prints: c = 0.6  p = [1.8 0.6]  e = [-0.8  2.4]  a.e = 4.440892098500626e-16

# 3. The same projection as a matrix
P = np.outer(a, a) / (a @ a)            # (2,) outer (2,) gives (2, 2)
print("P shape", P.shape, " rank", np.linalg.matrix_rank(P))
print("P @ P - P max :", np.abs(P @ P - P).max())
print("P - P.T max   :", np.abs(P - P.T).max())
print("eigenvalues   :", np.round(np.linalg.eigvalsh(P), 12))
print("P @ b equals p:", np.allclose(P @ b, p))
# prints: P shape (2, 2)  rank 1
# prints: P @ P - P max : 5.551115123125783e-17
# prints: P - P.T max   : 0.0
# prints: eigenvalues   : [0. 1.]
# prints: P @ b equals p: True
`}</Code>
      <p>
        Both definitions agree to round-off (about 1e-15), and the leftover <M>{String.raw`\mathbf{e}`}</M> has a dot product of 4e-16 with <M>{String.raw`\mathbf{a}`}</M>, which is zero for any practical purpose.
      </p>

      <H3>Projection onto a subspace</H3>
      <p>
        What if one line is not enough? Suppose <M>{String.raw`\mathbf{b}`}</M> lives in <M>{String.raw`\mathbb{R}^3`}</M> and you may only use combinations of two columns. Those combinations form a plane, the column space <M>{String.raw`C(A)`}</M> from <Link to="/course/05a-column-and-null-space">lesson 05A</Link>. If <M>{String.raw`\mathbf{b}`}</M> is not in the plane, <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> has no solution. The next best thing is the closest point in the plane, <M>{String.raw`\mathbf{p} = A\hat{\mathbf{x}}`}</M>, with the error <M>{String.raw`\mathbf{e} = \mathbf{b}-\mathbf{p}`}</M> standing straight out of the plane. Switch the playground above to <b>Plane in 3D</b> to see it. The sliders move <M>{String.raw`\mathbf{b}`}</M>, and the last line of the readout stays at zero.
      </p>
      <Note kind="question" label="Predict first">
        <p>The error must be perpendicular to the whole plane, which means perpendicular to each of the two columns. Write that as one matrix equation in <M>{String.raw`A`}</M> and <M>{String.raw`\mathbf{e}`}</M>. Can you guess the equation for <M>{String.raw`\hat{\mathbf{x}}`}</M>?</p>
      </Note>
      <p>
        The same split works for any subspace <M>{String.raw`V`}</M>: every <M>{String.raw`\mathbf{b}`}</M> is <M>{String.raw`\mathbf{p} + \mathbf{e}`}</M> with <M>{String.raw`\mathbf{p}`}</M> in <M>{String.raw`V`}</M> and <M>{String.raw`\mathbf{e}`}</M> in the <Term id="orthogonal-complement">orthogonal complement</Term> <M>{String.raw`V^\perp`}</M>, the set of all vectors perpendicular to everything in <M>{String.raw`V`}</M>. Their dimensions add up to the whole space: <M>{String.raw`\dim V + \dim V^\perp = n`}</M>.
      </p>
      <h4>Derivation: the normal equations from a right angle</h4>
      <p>Let <M>{String.raw`A`}</M> have independent columns <M>{String.raw`\mathbf{a}_1, \dots, \mathbf{a}_k`}</M>. We want the combination <M>{String.raw`\hat{\mathbf{x}}`}</M> whose error is perpendicular to every column.</p>
      <ol>
        <li>The foot is some combination of the columns, <M>{String.raw`\mathbf{p} = A\hat{\mathbf{x}}`}</M>, and the error is <M>{String.raw`\mathbf{e} = \mathbf{b} - A\hat{\mathbf{x}}`}</M>.</li>
        <li>Perpendicular to every column means <M>{String.raw`\mathbf{a}_j^\top\mathbf{e} = 0`}</M> for each j. The rows of <M>{String.raw`A^\top`}</M> are those columns, so all k conditions stack into one equation:</li>
      </ol>
      <Math>{String.raw`A^\top(\mathbf{b} - A\hat{\mathbf{x}}) = \mathbf{0}`}</Math>
      <ol start={3}>
        <li>Move the second term across: <M>{String.raw`A^\top A\,\hat{\mathbf{x}} = A^\top\mathbf{b}`}</M>. These are the normal equations, the subject of <Link to="/course/07-least-squares">lesson 07</Link>.</li>
        <li>With independent columns <M>{String.raw`A^\top A`}</M> is invertible, so solve and then multiply by <M>{String.raw`A`}</M>:</li>
      </ol>
      <Math>{String.raw`\hat{\mathbf{x}} = (A^\top A)^{-1}A^\top \mathbf{b}, \qquad \mathbf{p} = A\hat{\mathbf{x}} = P\mathbf{b}, \qquad P = A(A^\top A)^{-1}A^\top`}</Math>
      <p>
        The insight: the whole formula is "k dot products must vanish". With one column, <M>{String.raw`A = \mathbf{a}`}</M>, step 3 reads <M>{String.raw`(\mathbf{a}^\top\mathbf{a})\hat{x} = \mathbf{a}^\top\mathbf{b}`}</M>, which is the line formula from the last section.
      </p>
      <p>Now the numbers. Take</p>
      <Math>{String.raw`A = \begin{bmatrix}1 & 0\\1 & 1\\1 & 2\end{bmatrix},\quad \mathbf{b} = \begin{bmatrix}6\\0\\0\end{bmatrix},\quad A^\top A = \begin{bmatrix}3 & 3\\3 & 5\end{bmatrix},\quad A^\top\mathbf{b} = \begin{bmatrix}6\\0\end{bmatrix}`}</Math>
      <p>
        The equations <M>{String.raw`3x_1 + 3x_2 = 6`}</M> and <M>{String.raw`3x_1 + 5x_2 = 0`}</M> give <M>{String.raw`x_2 = -3`}</M> and <M>{String.raw`x_1 = 5`}</M>. So <M>{String.raw`\mathbf{p} = 5\,(1,1,1) - 3\,(0,1,2) = (5, 2, -1)`}</M> and <M>{String.raw`\mathbf{e} = (1,-2,1)`}</M>. Check both columns: <M>{String.raw`1-2+1 = 0`}</M> and <M>{String.raw`0-2+2 = 0`}</M>. The errors are perpendicular, and the shapes are <M>{String.raw`A^\top A`}</M> of 2×2 (always k×k, whatever m is) and <M>{String.raw`P`}</M> of 3×3.
      </p>
      <p>
        <b>Result.</b> <M>{String.raw`A^\top A`}</M> is invertible exactly when the columns of <M>{String.raw`A`}</M> are independent. <M>{String.raw`P`}</M> is symmetric with <M>{String.raw`P^2 = P`}</M>, its trace is the dimension of the subspace, and <M>{String.raw`I - P`}</M> projects onto the leftover <M>{String.raw`V^\perp`}</M>. <b>Intuition.</b> Dependent columns leave several <M>{String.raw`\hat{\mathbf{x}}`}</M> that give the same foot, so there is no unique answer to solve for. If the columns are already orthonormal (call the matrix <M>{String.raw`Q`}</M>), then <M>{String.raw`Q^\top Q = I`}</M> and <M>{String.raw`P = QQ^\top`}</M> needs no inverse. Lesson 08 shows how to straighten any basis into that form.
      </p>
      <p>
        This also explains <Link to="/course/05b-four-subspaces">lesson 05B</Link>. A vector <M>{String.raw`\mathbf{x}`}</M> is in <M>{String.raw`N(A)`}</M> exactly when every row of <M>{String.raw`A`}</M> dotted with <M>{String.raw`\mathbf{x}`}</M> is zero, that is, when <M>{String.raw`\mathbf{x}`}</M> is perpendicular to the row space. So <M>{String.raw`N(A) = C(A^\top)^\perp`}</M>, and by the same argument on <M>{String.raw`A^\top`}</M>, <M>{String.raw`N(A^\top) = C(A)^\perp`}</M>. The error <M>{String.raw`\mathbf{e}`}</M> above lives in <M>{String.raw`N(A^\top)`}</M>, which is why <M>{String.raw`A^\top\mathbf{e} = \mathbf{0}`}</M>.
      </p>
      <Code lang="python" file="project_onto_column_space.py">{String.raw`
import numpy as np
from scipy.linalg import null_space

rng = np.random.default_rng(1)
A = rng.normal(size=(5, 2))             # two columns in R^5
b = rng.normal(size=5)

xhat = np.linalg.solve(A.T @ A, A.T @ b)    # normal equations, shape (2,)
P = A @ np.linalg.solve(A.T @ A, A.T)       # (5, 2) @ (2, 5) -> (5, 5)
p = P @ b
e = b - p
print("shapes: A", A.shape, " xhat", xhat.shape, " P", P.shape)
print("A^T e              :", np.abs(A.T @ e).max())
print("P @ P - P          :", np.abs(P @ P - P).max())
print("trace(P)           :", round(np.trace(P), 12), "(dimension of C(A))")
print("p equals A @ xhat  :", np.allclose(p, A @ xhat))

N = null_space(A.T)                         # basis of N(A^T), shape (5, 3)
print("N(A^T) basis shape :", N.shape, " dot with columns:", np.abs(A.T @ N).max())
print("e lies in N(A^T)   :", np.allclose(N @ (N.T @ e), e))

# the worked example from the text
A2 = np.array([[1.0, 0.0], [1.0, 1.0], [1.0, 2.0]])
b2 = np.array([6.0, 0.0, 0.0])
x2 = np.linalg.solve(A2.T @ A2, A2.T @ b2)
print("xhat", x2, " p", A2 @ x2, " e", b2 - A2 @ x2)
# prints: shapes: A (5, 2)  xhat (2,)  P (5, 5)
# prints: A^T e              : 3.0531133177191805e-16
# prints: P @ P - P          : 1.1102230246251565e-16
# prints: trace(P)           : 2.0 (dimension of C(A))
# prints: p equals A @ xhat  : True
# prints: N(A^T) basis shape : (5, 3)  dot with columns: 1.8455278187411924e-16
# prints: e lies in N(A^T)   : True
# prints: xhat [ 5. -3.]  p [ 5.  2. -1.]  e [ 1. -2.  1.]
`}</Code>
      <p>
        The trace of <M>{String.raw`P`}</M> is 2, the dimension of the column space, and the 3-dimensional null space of <M>{String.raw`A^\top`}</M> is perpendicular to both columns. The dimensions 2 + 3 add up to <M>{String.raw`m = 5`}</M>. (The code solves with <code>np.linalg.solve</code> rather than forming an inverse, as the conventions page recommends.)
      </p>

      <H3>A row vector is a function</H3>
      <p>
        So far a vector was an arrow. Turn the question around: what does a single row of a matrix do? A row <M>{String.raw`\mathbf{w}^\top`}</M> is a 1×n matrix, the simplest map there is. It takes a vector <M>{String.raw`\mathbf{x}`}</M> in <M>{String.raw`\mathbb{R}^n`}</M> and returns one number <M>{String.raw`\mathbf{w}^\top\mathbf{x}`}</M>, flattening the whole space onto a number line. This is the <Term id="dual-vector">row vector as a function</Term>.
      </p>
      <Note kind="question" label="Predict first">
        <p>Take <M>{String.raw`\mathbf{w} = (2, 1)`}</M>. Where in the plane is <M>{String.raw`\mathbf{w}^\top\mathbf{x} = 0`}</M>? Where is <M>{String.raw`\mathbf{w}^\top\mathbf{x} = 1`}</M>? What happens to the picture if you double <M>{String.raw`\mathbf{w}`}</M>?</p>
      </Note>
      <p>
        The value 0 happens when <M>{String.raw`2x_1 + x_2 = 0`}</M>, the line <M>{String.raw`x_2 = -2x_1`}</M>, which is exactly the null space of the 1×2 matrix, and it is perpendicular to <M>{String.raw`\mathbf{w}`}</M> (zero dot product). The value 1 gives <M>{String.raw`x_2 = 1 - 2x_1`}</M>, a parallel line through <M>{String.raw`(0,1)`}</M> and <M>{String.raw`(\tfrac12, 0)`}</M>. How far apart are they? The point of the second line closest to the origin is <M>{String.raw`\mathbf{w}/\mathbf{w}^\top\mathbf{w} = (0.4, 0.2)`}</M>, at distance <M>{String.raw`0.447 = 1/\sqrt{5} = 1/\lVert\mathbf{w}\rVert`}</M>. Every <Term id="level-set">level set</Term> <M>{String.raw`\{\mathbf{x} : \mathbf{w}^\top\mathbf{x} = c\}`}</M> is a line like this, evenly spaced, like the contour lines of a hill. Doubling <M>{String.raw`\mathbf{w}`}</M> doubles every value, so the lines pack twice as tightly.
      </p>
      <LevelSets />
      <p>
        Drag the tip of <M>{String.raw`\mathbf{w}`}</M> and the test point <M>{String.raw`\mathbf{x}`}</M> below. The lines rotate and tighten with <M>{String.raw`\mathbf{w}`}</M>, and the green segment from the origin is the shadow of <M>{String.raw`\mathbf{x}`}</M> on <M>{String.raw`\mathbf{w}`}</M>. Its length times <M>{String.raw`\lVert\mathbf{w}\rVert`}</M> is the value <M>{String.raw`\mathbf{w}^\top\mathbf{x}`}</M>, which is also the number of sheets the point sits past.
      </p>
      <RowVectorContours />
      <p>
        This gives two views of one object. As an arrow, <M>{String.raw`\mathbf{w}`}</M> is a direction, and you use dot products and projections. As a stack of sheets, <M>{String.raw`\mathbf{w}^\top`}</M> is a measuring instrument, and you count the sheets <M>{String.raw`\mathbf{x}`}</M> pierces. That is duality: vectors are arrows, row vectors are the functions that measure them. Both views give the same number.
      </p>
      <p>
        <b>Result.</b> Every linear function <M>{String.raw`f:\mathbb{R}^n\to\mathbb{R}`}</M> is a row vector, with entries <M>{String.raw`w_i = f(\mathbf{e}_i)`}</M>. <b>Intuition.</b> This is lesson 02 again: the columns of a matrix are where the basis vectors land. A 1×n matrix has n columns, each a single number, and those numbers are the entries of the row. So a layer <code>nn.Linear(n, 1)</code> is one row (weight shape <code>(1, n)</code>), and <M>{String.raw`A\mathbf{x}`}</M> is a stack of m such measurements, one per row. A smooth nonlinear function looks like one of these rows if you zoom in far enough, and that row is the gradient. <Link to="/course/14-derivative-is-linear">Lesson 14</Link> builds on that.
      </p>
      <Note kind="key" label="Quick refresher: shapes (n,), (n, 1) and (1, n)">
        <p>A NumPy array of shape <code>(n,)</code> has no orientation: it is neither a row nor a column, and <code>w @ x</code> of two such arrays is a plain number. Shape <code>(n, 1)</code> is a true column and <code>(1, n)</code> is a true row, and a product with one of these keeps both axes. When two arrays of different shapes meet in <code>-</code> or <code>+</code>, broadcasting stretches size-1 axes: <code>(5, 1) - (5,)</code> becomes <code>(5, 5)</code>.</p>
      </Note>
      <Code lang="python" file="row_vector_black_box.py">{String.raw`
import numpy as np

rng = np.random.default_rng(2)

def f(x):                       # a black box: we only call it, we never see its weights
    return 2 * x[0] + 1 * x[1]

# feed in the basis vectors and read off the row
w = np.array([f(np.array([1.0, 0.0])), f(np.array([0.0, 1.0]))])
print("recovered w:", w)

# distance between the lines w.x = 0 and w.x = 1
x1 = w / (w @ w)                # the point of w.x = 1 closest to the origin
print("w @ x1 =", w @ x1, " distance =", round(np.linalg.norm(x1), 4), " 1/||w|| =", round(1 / np.linalg.norm(w), 4))

# one row is nn.Linear(n, 1); N samples stacked as rows give (N, n) @ (n,) -> (N,)
X = rng.normal(size=(5, 2))
print("X @ w shape:", (X @ w).shape)

# the silent shape bug: weights stored as a column
w_col = w.reshape(-1, 1)        # (2, 1)
y = rng.normal(size=5)          # targets, shape (5,)
good = X @ w - y                # (5,) - (5,) -> (5,)
bad = X @ w_col - y             # (5, 1) - (5,) -> (5, 5)
print("good", good.shape, " bad", bad.shape)
# prints: recovered w: [2. 1.]
# prints: w @ x1 = 1.0  distance = 0.4472  1/||w|| = 0.4472
# prints: X @ w shape: (5,)
# prints: good (5,)  bad (5, 5)
`}</Code>
      <p>
        Two calls to the black box recovered the whole function, because a linear function is fully fixed by what it does to the basis vectors. The distance between the lines <M>{String.raw`\mathbf{w}^\top\mathbf{x}=0`}</M> and <M>{String.raw`=1`}</M> is 0.4472, as the picture predicted.
      </p>
      <GoesWrong
        title="A row vector that is secretly a column"
        symptom={<>A loss that should be a single number per sample comes out as an <code>(N, N)</code> matrix, or a score has shape <code>(1, 1)</code> where you expected a scalar. Nothing crashes, and the training loss is just wrong. The last two lines of the code above show it: <code>(5, 1) - (5,)</code> broadcasts to <code>(5, 5)</code>.</>}
        cause={<>A 1-D array of shape <code>(n,)</code> has no row or column orientation, while <code>(n, 1)</code> and <code>(1, n)</code> do. A weight vector stored as <code>(n, 1)</code> turns <code>X @ w</code> into <code>(N, 1)</code>, and subtracting a <code>(N,)</code> target makes NumPy broadcast the pair into a full <code>(N, N)</code> table, which a mean then averages into a plausible number.</>}
        fix={<>Print shapes at every step. Keep weights as <code>(n,)</code> with the <code>@</code> operator, or keep <code>(n, 1)</code> everywhere and reshape the targets too. Add <code>assert score.shape == (N,)</code> after the product.</>}
      />

      <H3>Cosine similarity and its traps</H3>
      <p>
        Back to the opening score of 0.8. A dot product mixes two things: how much the arrows agree in direction, and how long they are. If you want direction only, divide the lengths out. With the same <M>{String.raw`\mathbf{a} = (3,1)`}</M> and <M>{String.raw`\mathbf{b} = (1,3)`}</M>: the unit vectors are <M>{String.raw`\hat{\mathbf{a}} = (0.949, 0.316)`}</M> and <M>{String.raw`\hat{\mathbf{b}} = (0.316, 0.949)`}</M>, and their dot product is <M>{String.raw`0.3 + 0.3 = 0.6`}</M>, which is <M>{String.raw`\cos\theta`}</M>. This number is the <Term id="cosine-similarity">cosine similarity</Term>:
      </p>
      <Math>{String.raw`\cos\theta = \frac{\mathbf{a}^\top\mathbf{b}}{\lVert\mathbf{a}\rVert\,\lVert\mathbf{b}\rVert}`}</Math>
      <Note kind="question" label="Predict first">
        <p>If every vector is scaled to length 1 once, an inner-product search ranks the gallery in the same order as cosine similarity. Does it also rank in the same order as Euclidean distance?</p>
      </Note>
      <p>
        Yes. The <Term id="l2-normalization">L2 normalization</Term> step (divide by the length) makes <M>{String.raw`\lVert\mathbf{a}-\mathbf{b}\rVert^2 = 2 - 2\cos\theta`}</M>, so a smaller distance means a larger cosine. For our unit vectors: <M>{String.raw`\hat{\mathbf{a}}-\hat{\mathbf{b}} = (0.632, -0.632)`}</M> has squared length 0.8, and <M>{String.raw`2 - 2(0.6) = 0.8`}</M>. Cosine, inner product and distance are one ranking after you normalize.
      </p>
      <h4>Trap 1: the scale of the number</h4>
      <p>
        Is a cosine of 0.3 large? It depends on the dimension. Two random directions in <M>{String.raw`\mathbb{R}^d`}</M> are rarely aligned, and the typical cosine has spread about <M>{String.raw`1/\sqrt{d}`}</M>. In 3 dimensions that is 0.58, so 0.3 means nothing. In 768 dimensions it is 0.036, so 0.3 is eight times the usual noise.
      </p>
      <Note kind="key" label="Quick refresher: spread of a sum">
        <p>The standard deviation is the typical distance of a random number from its mean; the variance is its square. When you add independent random numbers, their variances add. Add d independent products that each have variance 1 and the sum has variance d, so its standard deviation is <M>{String.raw`\sqrt{d}`}</M>.</p>
      </Note>
      <p>
        The refresher explains both numbers. A raw dot product of two random vectors with unit-variance entries is a sum of d such products, so its spread is <M>{String.raw`\sqrt{d}`}</M>. Dividing by the two lengths (each about <M>{String.raw`\sqrt{d}`}</M>) leaves <M>{String.raw`1/\sqrt{d}`}</M>. Try it below: press Step to move through the dimensions.
      </p>
      <CosineSpread />
      <h4>Trap 2: a narrow cone</h4>
      <p>
        The slider "Shared offset" adds the same amount to every entry of every vector. The cosines no longer sit around zero: with offset 1 the mean cosine is 0.5, because the vectors now share a big common component. This is not only a toy. Embedding vectors from real models tend to be far from isotropic, which is the technical word for "pointing in every direction equally" (Ethayarajh measured it for BERT, ELMo and GPT-2 representations), so all vectors fall into a narrow cone and unrelated pairs still score 0.7 or 0.8. Mu and Viswanath removed the common mean vector (and a few dominating directions) from word vectors as a simple postprocessing step. Tick "Subtract the mean vector" to see the idea: the pile of cosines slides back to zero, and the spread returns to <M>{String.raw`1/\sqrt{d}`}</M>.
      </p>
      <p>
        So a score of 0.82 in a model with a narrow cone and 0.82 in a model whose vectors spread freely do not mean the same thing. Compare a score to the cosines you see for pairs you know are unrelated, and decide with a ranking or a threshold you calibrated on your own data, not with a number from a blog post.
      </p>
      <h4>Trap 3: the norm is thrown away</h4>
      <p>
        Normalizing discards the length. In some models the length carries information, such as how confident the embedding is, or how much of the object was visible. If you need that, keep the norm as a separate number instead of mixing it into the similarity.
      </p>
      <Code lang="python" file="random_cosines.py">{String.raw`
import numpy as np

rng = np.random.default_rng(3)

def stats(d, offset=0.0, n=2000):
    A = rng.normal(size=(n, d)) + offset        # offset shifts every vector the same way
    B = rng.normal(size=(n, d)) + offset
    dots = np.einsum("ij,ij->i", A, B)          # row-by-row dot products, shape (n,)
    cos = dots / (np.linalg.norm(A, axis=1) * np.linalg.norm(B, axis=1))
    return dots, cos

print("d     std(cos)  1/sqrt(d)   std(dot)  sqrt(d)")
for d in (3, 64, 768):
    dots, cos = stats(d)
    print(f"{d:<5} {cos.std():.4f}    {1/np.sqrt(d):.4f}      {dots.std():7.2f}   {np.sqrt(d):6.2f}")

# a narrow cone: add the same offset to every embedding
d = 768
_, cos = stats(d, offset=1.0)
print("with a shared offset: mean cos", round(cos.mean(), 3), " std", round(cos.std(), 3))

# centering: subtract the mean vector, then compare
A = rng.normal(size=(2000, d)) + 1.0
Ac = A - A.mean(axis=0)
An = Ac / np.linalg.norm(Ac, axis=1, keepdims=True)
cc = An[:1000] @ An[1000:].T
print("after centering:   mean cos", round(cc.mean(), 3), " std", round(cc.std(), 3))

# after L2 normalization, squared distance is 2 - 2 cos
u = A[0] / np.linalg.norm(A[0]); v = A[1] / np.linalg.norm(A[1])
print("||u-v||^2 =", round(np.sum((u - v) ** 2), 6), "  2 - 2 u.v =", round(2 - 2 * u @ v, 6))
# prints: d     std(cos)  1/sqrt(d)   std(dot)  sqrt(d)
# prints: 3     0.5815    0.5774         1.77     1.73
# prints: 64    0.1262    0.1250         8.06     8.00
# prints: 768   0.0359    0.0361        27.53    27.71
# prints: with a shared offset: mean cos 0.501  std 0.023
# prints: after centering:   mean cos -0.0  std 0.036
# prints: ||u-v||^2 = 1.03369   2 - 2 u.v = 1.03369
`}</Code>
      <Note kind="key" label="Quick refresher: einsum 'ij,ij->i'">
        <p>The letters name the axes of each input. Letters that appear in both inputs and in the output (here <code>i</code>) are kept; letters missing from the output (<code>j</code>) are multiplied entry by entry and summed. So <code>"ij,ij-&gt;i"</code> is one dot product per row, the same as <code>(A * B).sum(axis=1)</code>, and it never builds the full N×N table.</p>
      </Note>
      <p>
        The standard deviations match <M>{String.raw`1/\sqrt{d}`}</M> and <M>{String.raw`\sqrt{d}`}</M> to a few percent. A shared offset of 1 raises the mean cosine from 0 to 0.5, and subtracting the mean vector brings it back to 0. The last line confirms the distance identity.
      </p>
      <p>
        <b>Running example: shelf counting.</b> A shelf detector crops each product, an embedding model turns the crop into a vector, and the crop is compared with every vector in the SKU gallery. The best cosine decides the label. Treat those cosines as a ranking, not as probabilities. The best score of 0.82 tells you the first gallery entry beats the second; it does not tell you there is an 82 percent chance it is right. Choose a rejection threshold from crops you know are not in the gallery, as above.
      </p>
      <GoesWrong
        title="Cosine on unnormalized embeddings"
        symptom={<>The same product photographed in bright and in dim light gets different match scores, and one long vector wins every comparison no matter what it shows.</>}
        cause={<>A raw dot product scales with both lengths, so the norm of the embedding (which can track image contrast or crop size) leaks into the score. You called it cosine, but it is not.</>}
        fix={<>L2-normalize every vector once, at ingest and for each query. Then assert it: <code>np.abs(np.linalg.norm(E, axis=1) - 1).max() &lt; 1e-6</code>, before you build an inner-product index.</>}
      />
      <InTheWild title="Cosine similarity in vector search and RAG" field="Search">
        <p>
          To search by cosine similarity, the FAISS library asks you to normalize the stored vectors and the query (<code>faiss.normalize_L2</code> on a float32 array) and use an inner-product index such as <code>IndexFlatIP</code>. The score is then the cosine. The FAISS wiki also notes that on normalized vectors the squared L2 distance equals 2 minus twice the inner product, so an L2 index ranks the same way. This is the identity from this section.
        </p>
      </InTheWild>
      <InTheWild title="Attention scores and the square root of d" field="LLMs">
        <p>
          In the Transformer of Vaswani et al. (2017), each attention score is a query-key dot product divided by <M>{String.raw`\sqrt{d_k}`}</M>. Their footnote assumes the entries of <M>{String.raw`\mathbf{q}`}</M> and <M>{String.raw`\mathbf{k}`}</M> are independent with mean 0 and variance 1, so the dot product has mean 0 and variance <M>{String.raw`d_k`}</M>. Without scaling, large <M>{String.raw`d_k`}</M> pushes the softmax into regions where it has extremely small gradients. The scale factor is the <M>{String.raw`\sqrt{d}`}</M> column of the code output above.
        </p>
      </InTheWild>
      <InTheWild title="Template matching is a cosine" field="Vision">
        <p>
          OpenCV's <code>cv2.matchTemplate</code> with <code>TM_CCORR_NORMED</code> scores each window by the cosine between the patch and the template, both flattened into vectors. <code>TM_CCOEFF_NORMED</code> subtracts each one's mean first, so it is the cosine of the mean-removed patches, the same centering trick as above. On bright images the plain version gives high scores everywhere, which is the narrow cone again.
        </p>
        <TemplateMatchFig />
      </InTheWild>
      <GoDeeper to="/advanced/random-projections#the-johnson-lindenstrauss-lemma">A random projection keeps all these dot products and distances nearly intact with far fewer dimensions.</GoDeeper>

      <FurtherReading
        items={[
          { title: 'Essence of linear algebra, chapter 9: Dot products and duality (3Blue1Brown)', href: 'https://www.3blue1brown.com/lessons/dot-products', why: 'The clearest picture of why a row vector is a function.' },
          { title: 'MIT 18.06 Linear Algebra, lecture 15: Projections onto subspaces (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-15-projections-onto-subspaces/', why: 'The same normal-equations argument worked out step by step; lecture 14 before it covers orthogonal subspaces.' },
          { title: 'FAISS wiki: MetricType and distances', href: 'https://github.com/facebookresearch/faiss/wiki/MetricType-and-distances', why: 'Exactly how to get cosine similarity from an inner-product index.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>Normalize embeddings once at ingest, assert that every norm is 1, and use an inner-product index; then cosine, dot product and L2 distance all rank alike. Only compare scores from one model, calibrate a threshold on pairs you know are unrelated, and center the vectors first if they sit in a narrow cone. In code, keep weights as <code>(n,)</code> and assert output shapes.</p>
      </Note>
      <Checks>
        <Check q="A vector search returns cosine 0.82 for one pair in a 768-dimensional embedding space and 0.82 for another pair in a model whose vectors all sit in a narrow cone. Which score would you trust more, and what would you compute to decide?">
          <p>
            Trust the first more. In 768 dimensions random pairs score about 0 with spread 0.036, so 0.82 is far above noise. In a narrow-cone model, unrelated pairs may already score 0.7 or 0.8, so 0.82 may be barely above background. To decide, compute the cosines of many pairs you know are unrelated, look at their mean and spread, and judge 0.82 against that. Subtracting the mean vector and recomputing is the cheap fix.
          </p>
        </Check>
        <Check q={<>The row vector <M>{String.raw`\mathbf{w} = (3, 4)`}</M> defines the function <M>{String.raw`\mathbf{w}^\top\mathbf{x}`}</M>. Where is the line <M>{String.raw`\mathbf{w}^\top\mathbf{x} = 10`}</M>, how far is it from the line <M>{String.raw`\mathbf{w}^\top\mathbf{x} = 0`}</M>, and in which direction does the value increase fastest?</>}>
          <p>
            The line <M>{String.raw`3x_1 + 4x_2 = 10`}</M> is perpendicular to <M>{String.raw`\mathbf{w}`}</M> and passes through <M>{String.raw`\mathbf{w}\cdot 10/25 = (1.2, 1.6)`}</M>. Check: <M>{String.raw`3(1.2)+4(1.6) = 10`}</M>. Its distance from the zero line is <M>{String.raw`10/\lVert\mathbf{w}\rVert = 10/5 = 2`}</M>. The value increases fastest in the direction of <M>{String.raw`\mathbf{w}`}</M> itself, the arrow (3, 4), because that is the direction that crosses the sheets most quickly (each unit of length along it adds <M>{String.raw`\lVert\mathbf{w}\rVert = 5`}</M> to the value).
          </p>
        </Check>
        <Check q="You project b onto a plane and the error e is not perpendicular to one of the columns of A. What does that say about your arithmetic, and which equation does it violate?">
          <p>
            Then <M>{String.raw`\hat{\mathbf{x}}`}</M> is wrong: the vector you called the projection is not the closest point of the plane, since a closer one exists. The violated equation is <M>{String.raw`A^\top(\mathbf{b} - A\hat{\mathbf{x}}) = \mathbf{0}`}</M>, one of whose entries is that column's dot product with <M>{String.raw`\mathbf{e}`}</M>. In the worked example, if you had used <M>{String.raw`\hat{\mathbf{x}} = (5, -2)`}</M> you would get <M>{String.raw`\mathbf{e} = (1, -3, -1)`}</M> and <M>{String.raw`A^\top\mathbf{e} = (-3, -5)`}</M>, which is not zero. Common causes are a sign error, using <M>{String.raw`AA^\top`}</M> instead of <M>{String.raw`A^\top A`}</M>, or dependent columns.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
