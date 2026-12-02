import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { GramSchmidtStepper } from '../widgets/m08/GramSchmidtStepper'
import { RigidMapExplorer } from '../widgets/m08/RigidMapExplorer'
import { RotationComposer } from '../widgets/m08/RotationComposer'
import { RigidTurnFig, RopeFig } from '../widgets/m08/figures'
import '../styles/m08.css'

export default function M08OrthogonalMatrices() {
  return (
    <div className="m08">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/06-dot-products-and-projection#projection-onto-a-line">lesson 06</Link>: the dot product is a shadow length, and the projection of <M>{String.raw`\mathbf{b}`}</M> onto a unit vector <M>{String.raw`\mathbf{u}`}</M> is <M>{String.raw`(\mathbf{u}^\top\mathbf{b})\,\mathbf{u}`}</M>, with a leftover perpendicular to <M>{String.raw`\mathbf{u}`}</M>.
          </li>
          <li>
            From <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>: the columns of a matrix are where the basis vectors land. A map that moves the grid without bending it must therefore have columns that are unit vectors at right angles.
          </li>
        </ul>
      </Refresher>

      <p>
        A handheld camera pans along a shelf. Each frame carries a rotation matrix <M>{String.raw`R`}</M> that turns world directions into camera directions, and to go the other way you need <M>{String.raw`R^{-1}`}</M>. Production code never computes that inverse. It writes <M>{String.raw`R^\top`}</M>, which costs nothing. What property of the columns of a rotation makes inverting free, how do you recognise other matrices with that property, and how do you build such columns from vectors that are not at right angles?
      </p>

      <H3>Maps that keep lengths and angles</H3>
      <p>
        Picture a rigid turn of the whole grid, like spinning a sheet of graph paper on a table. Nothing stretches and nothing shears. Every unit square stays a unit square, every vector keeps its length, and the angle between any two vectors stays the same.
      </p>
      <RigidTurnFig />
      <Note kind="question" label="Predict first">
        <p>
          Lesson 02 says the columns of a matrix are where <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> land. If the map keeps lengths and angles, what must be true of those two landing points? Can you turn that into one matrix equation using dot products of the columns?
        </p>
      </Note>
      <p>
        The landing points must be unit vectors, because <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> have length 1, and they must be at right angles, because <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> are. Columns like that are called <Term id="orthonormal">orthonormal</Term>: unit length and mutually perpendicular. Now stack the condition. Entry (i, j) of <M>{String.raw`Q^\top Q`}</M> is the dot product of column i with column j, so "unit and perpendicular" says every diagonal entry is 1 and every other entry is 0:
      </p>
      <Math>{String.raw`Q^\top Q = I`}</Math>
      <p>
        A square matrix with this property is an <Term id="orthogonal-matrix">orthogonal matrix</Term>. Take the columns <M>{String.raw`(0.6,\,0.8)`}</M> and <M>{String.raw`(-0.8,\,0.6)`}</M>:
      </p>
      <Math>{String.raw`Q = \begin{bmatrix}0.6 & -0.8\\ 0.8 & 0.6\end{bmatrix},\qquad Q^\top Q = \begin{bmatrix}0.36+0.64 & -0.48+0.48\\ -0.48+0.48 & 0.64+0.36\end{bmatrix} = \begin{bmatrix}1 & 0\\ 0 & 1\end{bmatrix}`}</Math>
      <p>
        The length check is just as quick. For <M>{String.raw`\mathbf{x} = (2, 1)`}</M> we get <M>{String.raw`Q\mathbf{x} = (0.6\cdot 2 - 0.8\cdot 1,\ 0.8\cdot 2 + 0.6\cdot 1) = (0.4,\ 2.2)`}</M>. The squared lengths are <M>{String.raw`2^2 + 1^2 = 5`}</M> before and <M>{String.raw`0.4^2 + 2.2^2 = 0.16 + 4.84 = 5`}</M> after. The map turned the vector and left its length alone.
      </p>
      <p>
        <b>Result.</b> For a matrix <M>{String.raw`Q`}</M> the three statements below are equivalent.
      </p>
      <Math>{String.raw`Q^\top Q = I \iff \lVert Q\mathbf{x}\rVert = \lVert\mathbf{x}\rVert\ \ \forall\,\mathbf{x} \iff (Q\mathbf{x})^\top(Q\mathbf{y}) = \mathbf{x}^\top\mathbf{y}\ \ \forall\,\mathbf{x},\mathbf{y}`}</Math>
      <p>
        <b>Intuition.</b> Since <M>{String.raw`\lVert Q\mathbf{x}\rVert^2 = \mathbf{x}^\top Q^\top Q\,\mathbf{x}`}</M>, the middle statement says <M>{String.raw`Q^\top Q`}</M> acts like <M>{String.raw`I`}</M> on every vector. Angles come along for free, because a dot product can be recovered from lengths alone: <M>{String.raw`\mathbf{x}^\top\mathbf{y} = \tfrac14\left(\lVert\mathbf{x}+\mathbf{y}\rVert^2 - \lVert\mathbf{x}-\mathbf{y}\rVert^2\right)`}</M>. A map that preserves every length preserves every dot product, so it preserves angles.
      </p>
      <p>
        One caveat for later. A tall matrix whose columns are orthonormal, say 5×2, still keeps lengths (it embeds the plane in <M>{String.raw`\mathbb{R}^5`}</M>) and still has <M>{String.raw`Q^\top Q = I`}</M>. It is not invertible, and <M>{String.raw`QQ^\top`}</M> is a 5×5 matrix of rank 2, not the identity. The word "orthogonal matrix" is reserved for the square case. Engineers also like <M>{String.raw`Q`}</M> for a numerical reason: it never stretches anything, so it never amplifies an error. Its condition number is exactly 1, the best possible (<Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link>).
      </p>

      <H3>Rotations and reflections</H3>
      <p>
        Which orthogonal matrices exist in 2D? Start with the rotation and write it before looking it up. Turn the grid by an angle <M>{String.raw`\theta`}</M>. The vector <M>{String.raw`\mathbf{e}_1 = (1,0)`}</M> lands at <M>{String.raw`(\cos\theta,\ \sin\theta)`}</M> on the unit circle. The vector <M>{String.raw`\mathbf{e}_2`}</M> is <M>{String.raw`\mathbf{e}_1`}</M> turned by 90 degrees, so it lands at <M>{String.raw`\mathbf{e}_1`}</M>'s image turned by 90 degrees, which is <M>{String.raw`(-\sin\theta,\ \cos\theta)`}</M>. Those two landing points are the columns:
      </p>
      <Math>{String.raw`R(\theta) = \begin{bmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{bmatrix}`}</Math>
      <p>
        For 30 degrees the columns are <M>{String.raw`(0.87,\,0.5)`}</M> and <M>{String.raw`(-0.5,\,0.87)`}</M>. The determinant is <M>{String.raw`\cos^2\theta + \sin^2\theta = 1`}</M>: area is kept and the orientation is kept. This is the <Term id="rotation-matrix">rotation matrix</Term>.
      </p>
      <p>
        Now the second family. Keep the first column <M>{String.raw`(\cos\theta,\sin\theta)`}</M>, a unit vector. The second column must be a unit vector perpendicular to it, and in the plane only two vectors qualify: <M>{String.raw`(-\sin\theta,\cos\theta)`}</M> and its negative. The first choice is the rotation. The second, <M>{String.raw`(\sin\theta,\,-\cos\theta)`}</M>, gives a <Term id="reflection">reflection</Term> with determinant <M>{String.raw`-1`}</M>: it flips the page over, like a mirror. So in 2D every orthogonal matrix is a rotation (det +1) or a reflection (det −1), and nothing else (see <Link to="/course/03-determinant#the-sign-orientation-and-flips">lesson 03</Link> for what the sign of the determinant means). Try all three kinds below. The third option has slanted columns, so it is not orthogonal: watch <M>{String.raw`Q^\top Q`}</M> drift away from <M>{String.raw`I`}</M> and the lengths change.
      </p>
      <RigidMapExplorer />
      <p>
        There is a recipe that builds reflections in any dimension. Take a unit vector <M>{String.raw`\mathbf{v}`}</M> and reflect across the plane (or line, in 2D) perpendicular to it. The component of <M>{String.raw`\mathbf{x}`}</M> along <M>{String.raw`\mathbf{v}`}</M> is the shadow <M>{String.raw`(\mathbf{v}^\top\mathbf{x})\mathbf{v}`}</M> from lesson 06. A mirror flips that component and keeps the rest, which means subtracting the shadow once to remove it and a second time to reverse it:
      </p>
      <Math>{String.raw`H\mathbf{x} = \mathbf{x} - 2(\mathbf{v}^\top\mathbf{x})\,\mathbf{v} \quad\Longrightarrow\quad H = I - 2\mathbf{v}\mathbf{v}^\top,\qquad \lVert\mathbf{v}\rVert = 1`}</Math>
      <p>
        Two small cases. With <M>{String.raw`\mathbf{v} = (0,1)`}</M>, <M>{String.raw`\mathbf{v}\mathbf{v}^\top`}</M> has a single 1 in the bottom corner, so <M>{String.raw`H = \begin{bmatrix}1&0\\0&-1\end{bmatrix}`}</M>, the flip of the y axis. With <M>{String.raw`\mathbf{v} = (1,1)/\sqrt2`}</M>, <M>{String.raw`\mathbf{v}\mathbf{v}^\top`}</M> is all entries <M>{String.raw`\tfrac12`}</M>, so <M>{String.raw`H = \begin{bmatrix}0&-1\\-1&0\end{bmatrix}`}</M>, which sends <M>{String.raw`(1,0)`}</M> to <M>{String.raw`(0,-1)`}</M>. This is a <Term id="householder-reflection">Householder reflection</Term>, and it will return as the tool inside <code>np.linalg.qr</code>.
      </p>
      <p>
        <b>Result.</b> <M>{String.raw`H`}</M> is orthogonal, symmetric, and its own inverse (<M>{String.raw`H^2 = I`}</M>, reflect twice and you are back). A product of orthogonal matrices is orthogonal. <b>Intuition.</b> Each factor keeps every length, so the product keeps every length too. This is why a chain of camera rotations is still a rotation, and why rotation times reflection is a reflection (determinants multiply, and −1 times +1 is −1).
      </p>
      <p>
        A warning from lesson 03: when you <em>fit</em> the best orthogonal matrix to data, the answer may be a reflection with determinant −1, and the fitted "rotation" silently mirrors your skeleton. The box in <Link to="/course/03-determinant#the-sign-orientation-and-flips">lesson 03</Link> shows the symptom and the fix, so it is not repeated here.
      </p>
      <Code lang="python" file="orthogonal_basics.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)

# 1. A random orthogonal Q: the Q factor of a random square matrix
Q, _ = np.linalg.qr(rng.normal(size=(4, 4)))
print("Q shape", Q.shape, " max |Q^T Q - I|:", np.abs(Q.T @ Q - np.eye(4)).max())

X = rng.normal(size=(4, 10))                 # ten vectors as columns, shape (4, 10)
before = np.linalg.norm(X, axis=0)
after = np.linalg.norm(Q @ X, axis=0)
print("lengths match:", np.allclose(before, after), " worst gap", np.abs(before - after).max())

def cos(u, v):
    return u @ v / (np.linalg.norm(u) * np.linalg.norm(v))
u, v = X[:, 0], X[:, 1]
print("cosine before", cos(u, v), " after", cos(Q @ u, Q @ v))
print("condition number of Q:", np.linalg.cond(Q))

# 2. A tall matrix with orthonormal columns keeps lengths but is not invertible
T, _ = np.linalg.qr(rng.normal(size=(5, 2)))  # shape (5, 2)
x = rng.normal(size=2)
print("T shape", T.shape, " T^T T = I:", np.allclose(T.T @ T, np.eye(2)),
      " |Tx| = |x|:", np.isclose(np.linalg.norm(T @ x), np.linalg.norm(x)))
print("T T^T = I:", np.allclose(T @ T.T, np.eye(5)), " rank of T T^T:", np.linalg.matrix_rank(T @ T.T))

# 3. Householder reflection H = I - 2 v v^T
v = rng.normal(size=3)
v /= np.linalg.norm(v)
H = np.eye(3) - 2 * np.outer(v, v)           # (3,) outer (3,) -> (3, 3)
w = np.cross(v, [1.0, 0.0, 0.0])             # a vector perpendicular to v
print("H v = -v:", np.allclose(H @ v, -v), " H w = w:", np.allclose(H @ w, w))
print("det H:", round(np.linalg.det(H), 12), " max |H H - I|:", np.abs(H @ H - np.eye(3)).max(), " symmetric:", np.allclose(H, H.T))

th = 0.7                                      # radians
R = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
print("rotation: det", round(np.linalg.det(R), 12), " columns", R[:, 0].round(3), R[:, 1].round(3))
# prints: Q shape (4, 4)  max |Q^T Q - I|: 4.440892098500626e-16
# prints: lengths match: True  worst gap 6.661338147750939e-16
# prints: cosine before 0.9395074694297517  after 0.9395074694297517
# prints: condition number of Q: 1.0000000000000007
# prints: T shape (5, 2)  T^T T = I: True  |Tx| = |x|: True
# prints: T T^T = I: False  rank of T T^T: 2
# prints: H v = -v: True  H w = w: True
`}</Code>
      <p>
        Lengths and the cosine agree to about 1e-16, the size of rounding error in float64, and the condition number is 1 up to rounding. The tall <M>{String.raw`T`}</M> keeps lengths but <M>{String.raw`TT^\top`}</M> has rank 2. The reflection flips its own direction (<M>{String.raw`H\mathbf{v} = -\mathbf{v}`}</M>), leaves a perpendicular vector alone and has determinant −1.
      </p>

      <H3>The inverse is the transpose</H3>
      <p>
        Why is inverting free? Look at what <M>{String.raw`Q^\top`}</M> does. Its rows are the columns of <M>{String.raw`Q`}</M>, so multiplying by it takes the dot product of <M>{String.raw`\mathbf{x}`}</M> with each column in turn. In an orthonormal basis each dot product is exactly the coordinate along that direction: no equations to solve, just one shadow per axis. So <M>{String.raw`Q^\top\mathbf{x}`}</M> lists the coordinates of <M>{String.raw`\mathbf{x}`}</M> in the basis formed by the columns of <M>{String.raw`Q`}</M>, and <M>{String.raw`Q`}</M> turns those coordinates back into <M>{String.raw`\mathbf{x}`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>
          Solve <M>{String.raw`Q\mathbf{x} = \mathbf{b}`}</M> for the 3-4-5 matrix above with <M>{String.raw`\mathbf{b} = (1, 2)`}</M>, without elimination. What single product gives <M>{String.raw`\mathbf{x}`}</M>?
        </p>
      </Note>
      <p>
        Multiply both sides by <M>{String.raw`Q^\top`}</M>. Because <M>{String.raw`Q^\top Q = I`}</M>, the left side collapses to <M>{String.raw`\mathbf{x}`}</M>, so <M>{String.raw`\mathbf{x} = Q^\top\mathbf{b}`}</M>. Here the rows of <M>{String.raw`Q^\top`}</M> are <M>{String.raw`(0.6,\,0.8)`}</M> and <M>{String.raw`(-0.8,\,0.6)`}</M>, giving <M>{String.raw`\mathbf{x} = (0.6 + 1.6,\ -0.8 + 1.2) = (2.2,\ 0.4)`}</M>. Check by multiplying back: <M>{String.raw`Q\mathbf{x} = (1.32 - 0.32,\ 1.76 + 0.24) = (1,\ 2)`}</M>. Compare with <Link to="/course/04-solving-ax-b#the-inverse-undoes-the-map">lesson 04</Link>, where undoing a map took elimination: here it is two dot products.
      </p>
      <p>
        <b>Result.</b> For a square matrix, <M>{String.raw`Q^\top Q = I`}</M> already implies <M>{String.raw`QQ^\top = I`}</M>, so a left inverse is also a right inverse. <b>Intuition.</b> A square matrix with independent columns has a two-sided inverse, and <M>{String.raw`Q^\top`}</M> is already a left inverse, so it must be that inverse.
      </p>
      <Math>{String.raw`Q^{-1} = Q^\top,\qquad QQ^\top = Q^\top Q = I`}</Math>
      <p>
        This is also the payoff for least squares (<Link to="/course/07-least-squares#the-error-is-perpendicular-the-normal-equations">lesson 07</Link>). With orthonormal columns, <M>{String.raw`Q^\top Q = I`}</M>, so the normal equations <M>{String.raw`Q^\top Q\,\hat{\mathbf{x}} = Q^\top\mathbf{b}`}</M> collapse to <M>{String.raw`\hat{\mathbf{x}} = Q^\top\mathbf{b}`}</M> and the projection matrix is <M>{String.raw`P = QQ^\top`}</M> with no inverse in sight. Every coefficient is its own independent dot product. The rest of this lesson is about getting such columns when you do not start with them.
      </p>
      <Note kind="key" label="Quick refresher: float32 and float64">
        <p>
          A <code>float64</code> number keeps about 16 significant digits and a <code>float32</code> about 7. Every multiply rounds the result to the nearest representable number, so a small error of about 1e-16 (float64) or 6e-8 (float32) enters with each operation. One error is harmless. The question is what a long chain of them does.
        </p>
      </Note>
      <Code lang="python" file="inverse_is_transpose.py">{String.raw`
import numpy as np

rng = np.random.default_rng(1)
Q, _ = np.linalg.qr(rng.normal(size=(3, 3)))       # (3, 3) orthogonal
b = rng.normal(size=3)

# the inverse is the transpose, and solving is one product
print("inv(Q) equals Q.T:", np.allclose(np.linalg.inv(Q), Q.T))
x_solve = np.linalg.solve(Q, b)
x_dot = Q.T @ b
print("solve vs Q.T @ b:", np.allclose(x_solve, x_dot), " residual", np.abs(Q @ x_dot - b).max())

# coordinates in the basis made of Q's columns: each is one dot product
coords = np.array([Q[:, j] @ b for j in range(3)])
print("coordinates are Q.T @ b:", np.allclose(coords, Q.T @ b), " rebuild b:", np.allclose(Q @ coords, b))

# drift: compose 10 000 small rotations about the z axis in float32
def rz(t, dtype):
    c, s = np.cos(t), np.sin(t)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], dtype=dtype)

def defect(R):
    R = R.astype(np.float64)
    return np.linalg.norm(R.T @ R - np.eye(3))

R = np.eye(3, dtype=np.float32)
dR = rz(0.001, np.float32)                          # a 0.001 radian turn per update
for k in range(1, 10_001):
    R = dR @ R
    if k in (1, 100, 1000, 10_000):
        print(f"after {k:>6} updates: |R^T R - I| = {defect(R):.2e}  (dtype {R.dtype})")

# repair: the nearest rotation through the SVD (lesson 12A)
U, S, Vt = np.linalg.svd(R.astype(np.float64))
R_fixed = U @ Vt
print("after SVD repair   : |R^T R - I| =", f"{defect(R_fixed):.2e}", " det", round(np.linalg.det(R_fixed), 12))
print("moved by repair    :", f"{np.linalg.norm(R_fixed - R):.2e}")
# prints: inv(Q) equals Q.T: True
# prints: solve vs Q.T @ b: True  residual 1.6653345369377348e-16
# prints: after      1 updates: |R^T R - I| = 6.55e-08  (dtype float32)
# prints: after    100 updates: |R^T R - I| = 6.31e-06  (dtype float32)
# prints: after   1000 updates: |R^T R - I| = 6.44e-05  (dtype float32)
# prints: after  10000 updates: |R^T R - I| = 6.26e-04  (dtype float32)
# prints: after SVD repair   : |R^T R - I| = 0.00e+00  det 1.0
`}</Code>
      <p>
        The first lines confirm that <code>solve</code> and one transpose product agree. The loop shows the catch. A single float32 update is off from orthogonal by 6.6e-8, about one rounding step. After 10,000 updates the error has grown to 6.3e-4, roughly linearly, because each update inherits the previous error and adds its own. The SVD repair (<M>{String.raw`R \leftarrow UV^\top`}</M> from the SVD of <M>{String.raw`R`}</M>, see <Link to="/course/12a-svd#every-matrix-is-rotate-stretch-rotate">lesson 12A</Link>) moves the matrix by only 3e-4 and brings the error back to rounding level.
      </p>
      <GoesWrong
        title="A rotation matrix that drifts from orthogonal"
        symptom={<>After thousands of incremental pose updates the camera slowly shears or rescales the scene, and <code>R.T @ R</code> no longer prints the identity. The code above shows it: <code>|R^T R - I|</code> climbs from 6.6e-8 to 6.3e-4.</>}
        cause={<>Every update <code>R = dR @ R</code> rounds a little, and the rounding errors add up, so <code>R</code> slides off the set of rotations. The matrix is still close to orthogonal, so nothing crashes. It just stops being a rigid map.</>}
        fix={<>Track <code>np.linalg.norm(R.T @ R - np.eye(3))</code>. Every few hundred updates replace <code>R</code> by its nearest rotation, <code>U @ Vt</code> from <code>np.linalg.svd(R)</code>, or store a unit quaternion and renormalize four numbers (more on quaternions below).</>}
      />

      <H3>Gram-Schmidt and QR: straightening a basis</H3>
      <p>
        We now like orthonormal columns. But the columns you are handed, from a design matrix or from three measured directions, are slanted. Can you straighten them without changing what they span? The picture: keep the direction of the first vector. Take the second vector and remove its shadow on the first, so what is left stands at a right angle. Take the third vector and remove its shadows on both. Each removal is the residual of a projection from <Link to="/course/06-dot-products-and-projection#projection-onto-a-subspace">lesson 06</Link>. Finally scale each leftover to length 1.
      </p>
      <Note kind="question" label="Predict first">
        <p>
          Straighten <M>{String.raw`\mathbf{a}_1 = (3,4)`}</M> and <M>{String.raw`\mathbf{a}_2 = (1,3)`}</M> by hand. What is <M>{String.raw`\mathbf{q}_1`}</M>? How long is the shadow of <M>{String.raw`\mathbf{a}_2`}</M> on it, and what is left after removing it?
        </p>
      </Note>
      <p>
        The length of <M>{String.raw`\mathbf{a}_1`}</M> is 5, so <M>{String.raw`\mathbf{q}_1 = (0.6,\,0.8)`}</M>. The shadow of <M>{String.raw`\mathbf{a}_2`}</M> on it has length <M>{String.raw`\mathbf{q}_1^\top\mathbf{a}_2 = 0.6 + 2.4 = 3`}</M>, and as a vector it is <M>{String.raw`3\mathbf{q}_1 = (1.8,\,2.4)`}</M>. The leftover is <M>{String.raw`\mathbf{a}_2 - 3\mathbf{q}_1 = (-0.8,\,0.6)`}</M>. It already has length 1, so <M>{String.raw`\mathbf{q}_2 = (-0.8,\,0.6)`}</M>. These are the columns of the matrix <M>{String.raw`Q`}</M> from the start of the lesson. Keep the numbers 5, 3 and 1, because they are the bookkeeping: <M>{String.raw`\mathbf{a}_1 = 5\mathbf{q}_1`}</M> and <M>{String.raw`\mathbf{a}_2 = 3\mathbf{q}_1 + 1\mathbf{q}_2`}</M>. Written as matrices:
      </p>
      <Math>{String.raw`\underbrace{\begin{bmatrix}3 & 1\\ 4 & 3\end{bmatrix}}_{A} = \underbrace{\begin{bmatrix}0.6 & -0.8\\ 0.8 & 0.6\end{bmatrix}}_{Q}\underbrace{\begin{bmatrix}5 & 3\\ 0 & 1\end{bmatrix}}_{R}`}</Math>
      <p>
        That is the <Term id="qr-decomposition">QR decomposition</Term>, and the procedure that produced it is <Term id="gram-schmidt">Gram-Schmidt</Term>. Below, step through it on two vectors in the plane or three in space. Watch the matrix R fill in as each shadow is measured, and then drag the squash slider to make the vectors nearly parallel.
      </p>
      <GramSchmidtStepper />
      <p>
        The squash slider shows the weak point: when <M>{String.raw`\mathbf{a}_2`}</M> almost lies along <M>{String.raw`\mathbf{a}_1`}</M>, the leftover is tiny, and <M>{String.raw`r_{22}`}</M> tells you how tiny. Now the derivation that turns the procedure into a factorization.
      </p>
      <h4>Derivation: Gram-Schmidt gives QR</h4>
      <p>Let <M>{String.raw`A`}</M> have independent columns <M>{String.raw`\mathbf{a}_1,\dots,\mathbf{a}_n`}</M>. Suppose orthonormal <M>{String.raw`\mathbf{q}_1,\dots,\mathbf{q}_{k-1}`}</M> are already built, spanning the same space as <M>{String.raw`\mathbf{a}_1,\dots,\mathbf{a}_{k-1}`}</M>.</p>
      <ol>
        <li>The shadow of <M>{String.raw`\mathbf{a}_k`}</M> on each earlier <M>{String.raw`\mathbf{q}_j`}</M> is <M>{String.raw`r_{jk}\mathbf{q}_j`}</M> with <M>{String.raw`r_{jk} = \mathbf{q}_j^\top\mathbf{a}_k`}</M>, since <M>{String.raw`\mathbf{q}_j`}</M> has length 1 (lesson 06). Subtract all of them:</li>
      </ol>
      <Math>{String.raw`\mathbf{v}_k = \mathbf{a}_k - \sum_{j<k} r_{jk}\,\mathbf{q}_j`}</Math>
      <ol start={2}>
        <li>The leftover is perpendicular to every earlier <M>{String.raw`\mathbf{q}_i`}</M>. Take the dot product with <M>{String.raw`\mathbf{q}_i`}</M>: <M>{String.raw`\mathbf{q}_i^\top\mathbf{v}_k = r_{ik} - r_{ik} = 0`}</M>, because <M>{String.raw`\mathbf{q}_i^\top\mathbf{q}_j`}</M> is 1 when <M>{String.raw`j=i`}</M> and 0 otherwise, so only the <M>{String.raw`j=i`}</M> term survives the sum.</li>
        <li>The leftover is not zero, since that would put <M>{String.raw`\mathbf{a}_k`}</M> in the span of the earlier columns. Normalize: <M>{String.raw`r_{kk} = \lVert\mathbf{v}_k\rVert > 0`}</M> and <M>{String.raw`\mathbf{q}_k = \mathbf{v}_k / r_{kk}`}</M>.</li>
        <li>Rearrange step 1 for <M>{String.raw`\mathbf{a}_k`}</M>:</li>
      </ol>
      <Math>{String.raw`\mathbf{a}_k = r_{1k}\mathbf{q}_1 + \dots + r_{k-1,k}\mathbf{q}_{k-1} + r_{kk}\mathbf{q}_k`}</Math>
      <p>
        This says column k of <M>{String.raw`A`}</M> is the combination of the first k columns of <M>{String.raw`Q`}</M> with weights from column k of <M>{String.raw`R`}</M>, which is column k of the product <M>{String.raw`QR`}</M> (lesson 02). The weights beyond k are zero, so <M>{String.raw`R`}</M> is upper triangular, and its diagonal <M>{String.raw`r_{kk}`}</M> is positive. The insight: <M>{String.raw`R`}</M> is the receipt. It records how much of each shadow was removed, so nothing is lost, and <M>{String.raw`A = QR`}</M> is just the column picture of <M>{String.raw`A`}</M> written in the straightened basis.
      </p>
      <p>
        <b>Result.</b> The columns of <M>{String.raw`Q`}</M> span the same space as the columns of <M>{String.raw`A`}</M>, step by step: <M>{String.raw`\text{span}(\mathbf{q}_1..\mathbf{q}_k) = \text{span}(\mathbf{a}_1..\mathbf{a}_k)`}</M>. For a square <M>{String.raw`A`}</M>, <M>{String.raw`\lvert\det A\rvert = \prod_k r_{kk}`}</M> (our example: <M>{String.raw`5\cdot 1 = 5 = 3\cdot3 - 1\cdot4`}</M>), which is the volume of the box built from the perpendicular leftovers. <b>Intuition.</b> Straightening a basis changes the shape of the grid cell into a rectangle with the same area. Reduced QR keeps <M>{String.raw`Q`}</M> at m×n, and full QR completes it to m×m, where the extra columns span the left null space <M>{String.raw`N(A^\top)`}</M>.
      </p>
      <p>
        <b>Use.</b> Substitute <M>{String.raw`A = QR`}</M> into the normal equations <M>{String.raw`A^\top A\hat{\mathbf{x}} = A^\top\mathbf{b}`}</M>. Since <M>{String.raw`A^\top A = R^\top Q^\top Q R = R^\top R`}</M> and <M>{String.raw`A^\top\mathbf{b} = R^\top Q^\top\mathbf{b}`}</M>, cancelling <M>{String.raw`R^\top`}</M> leaves
      </p>
      <Math>{String.raw`R\,\hat{\mathbf{x}} = Q^\top\mathbf{b}`}</Math>
      <p>
        a triangular system, solved by back substitution from the last row up. Nothing is squared: the condition number of <M>{String.raw`R`}</M> equals that of <M>{String.raw`A`}</M>, while the normal equations square it (<Link to="/course/07-least-squares#solving-it-well">lesson 07</Link>).
      </p>
      <p>
        <b>Failure modes.</b> A vector that depends on the earlier ones leaves a leftover of exactly zero in theory, which is how QR reveals rank. A vector that is <em>nearly</em> dependent leaves a leftover made mostly of rounding noise, so <M>{String.raw`\mathbf{q}_k`}</M> is a normalized scrap of noise, no longer perpendicular to the earlier columns. Classical Gram-Schmidt, the formula above, suffers most. The modified version subtracts each shadow from the <em>running</em> leftover instead of from the original <M>{String.raw`\mathbf{a}_k`}</M>, which helps a lot. Libraries use neither. They use Householder reflections, the <M>{String.raw`I - 2\mathbf{v}\mathbf{v}^\top`}</M> of the last section: each reflection zeroes out part of a column, and a product of orthogonal matrices stays orthogonal to rounding level. NumPy's <code>np.linalg.qr</code> is an interface to LAPACK's Householder routines <code>dgeqrf</code> and <code>dorgqr</code>.
      </p>
      <Code lang="python" file="gram_schmidt_qr.py">{String.raw`
import numpy as np
from scipy.linalg import solve_triangular

def gram_schmidt(A, modified=False):
    """Columns of A (m, n) -> Q (m, n) with orthonormal columns and R (n, n) upper triangular."""
    m, n = A.shape
    Q = np.zeros((m, n))
    R = np.zeros((n, n))
    for k in range(n):
        v = A[:, k].copy()
        for j in range(k):
            # classical: shadow of the original column; modified: shadow of the running leftover
            R[j, k] = Q[:, j] @ (v if modified else A[:, k])
            v = v - R[j, k] * Q[:, j]
        R[k, k] = np.linalg.norm(v)
        Q[:, k] = v / R[k, k]
    return Q, R

# the hand example from the text
A = np.array([[3.0, 1.0], [4.0, 3.0]])
Q, R = gram_schmidt(A)
print("Q =", Q.round(3).tolist(), " R =", R.round(3).tolist(), " QR = A:", np.allclose(Q @ R, A))

# a random tall matrix, compared with LAPACK's Householder QR
rng = np.random.default_rng(0)
A = rng.normal(size=(6, 3))
Q, R = gram_schmidt(A)
Qn, Rn = np.linalg.qr(A)
print("shapes: Q", Q.shape, " R", R.shape, "  numpy:", Qn.shape, Rn.shape)
s = np.sign(np.diag(Rn))                      # numpy's R can have negative diagonal entries
print("same as numpy up to signs:", np.allclose(Q, Qn * s), np.allclose(R, (Rn.T * s).T), " diag(R):", np.diag(Rn).round(2))

# nearly dependent columns (a Lauchli matrix): three columns, almost the same direction
eps = 1e-8
B = np.array([[1.0, 1.0, 1.0], [eps, 0, 0], [0, eps, 0], [0, 0, eps]])   # (4, 3)
print("cond(B) = %.1e" % np.linalg.cond(B))
for name, mod in [("classical", False), ("modified", True)]:
    Qb, _ = gram_schmidt(B, modified=mod)
    print(f"{name:>11} GS: |Q^T Q - I| = {np.abs(Qb.T @ Qb - np.eye(3)).max():.1e}")
Qh, _ = np.linalg.qr(B)
print(f"{'Householder':>11} QR: |Q^T Q - I| = {np.abs(Qh.T @ Qh - np.eye(3)).max():.1e}")

# least squares on a badly conditioned fit: R x = Q^T b against the normal equations
t = np.linspace(0, 1, 40)
V = np.vander(t, 10, increasing=True)         # degree-9 polynomial fit, shape (40, 10)
x_true = np.ones(10)
b = V @ x_true
print("cond(V) = %.1e   cond(V^T V) = %.1e" % (np.linalg.cond(V), np.linalg.cond(V.T @ V)))
Qv, Rv = np.linalg.qr(V)                      # (40, 10) and (10, 10)
x_qr = solve_triangular(Rv, Qv.T @ b)
x_ne = np.linalg.solve(V.T @ V, V.T @ b)
x_ls = np.linalg.lstsq(V, b, rcond=None)[0]
for name, x in [("QR", x_qr), ("normal eqs", x_ne), ("lstsq", x_ls)]:
    print(f"{name:>10}: max error in x = {np.abs(x - x_true).max():.1e}")
print("cond(R) = %.1e  (same as cond(V))" % np.linalg.cond(Rv))
# prints: Q = [[0.6, -0.8], [0.8, 0.6]]  R = [[5.0, 3.0], [0.0, 1.0]]  QR = A: True
# prints: classical GS: |Q^T Q - I| = 5.0e-01
# prints:  modified GS: |Q^T Q - I| = 7.1e-09
# prints: Householder QR: |Q^T Q - I| = 6.7e-16
# prints:         QR: max error in x = 1.8e-10
# prints: normal eqs: max error in x = 3.1e-04
`}</Code>
      <p>
        The first line reproduces the hand example exactly. On the Läuchli matrix, whose three columns point almost the same way, classical Gram-Schmidt returns "orthonormal" columns whose dot products are as large as 0.5, so it has lost orthogonality completely. The modified version keeps 8 digits of error, and Householder QR is orthogonal to rounding. On the degree-9 fit, the condition number of <M>{String.raw`V^\top V`}</M> is the square of that of <M>{String.raw`V`}</M> (3.5e6 against 1.2e13), so the normal equations lose about 12 of 16 digits (error 3e-4), while QR loses only 6 (error 2e-10).
      </p>

      <H3>Rotations in 3D</H3>
      <p>
        Every rotation of 3D space, however you compose it, turns space about one axis through the origin by one angle. The axis does not move: <M>{String.raw`R\mathbf{k} = \mathbf{k}`}</M>, so it is a direction the map does not turn (an eigenvector with eigenvalue 1, <Link to="/course/10a-eigenvectors#directions-that-do-not-turn">lesson 10A</Link>). A 3×3 matrix has 9 numbers, but a rotation has far fewer degrees of freedom.
      </p>
      <Note kind="question" label="Predict first">
        <p>
          Count them. The 9 entries must satisfy <M>{String.raw`R^\top R = I`}</M>: each of the 3 columns has length 1 (3 conditions), and each of the 3 pairs of columns is perpendicular (3 more conditions). How many free numbers remain? And does it matter whether you turn a book 90° about x and then 90° about z, or z first?
        </p>
      </Note>
      <p>
        <M>{String.raw`9 - 3 - 3 = 3`}</M>: two numbers pick the axis (a point on a sphere) and one is the angle. Order matters in 3D. Take the 90° turns <M>{String.raw`R_x`}</M> and <M>{String.raw`R_z`}</M> and follow the book's top direction <M>{String.raw`\mathbf{e}_3 = (0,0,1)`}</M>. Turn about x first: <M>{String.raw`R_x\mathbf{e}_3 = (0,-1,0)`}</M> (the third column of <M>{String.raw`R_x`}</M>), then about z: <M>{String.raw`R_z(0,-1,0) = (1,0,0)`}</M>. Turn about z first: <M>{String.raw`R_z\mathbf{e}_3 = \mathbf{e}_3`}</M> (the axis does not move), then about x: <M>{String.raw`R_x\mathbf{e}_3 = (0,-1,0)`}</M>. The top ends up pointing along <M>{String.raw`+x`}</M> in one case and along <M>{String.raw`-y`}</M> in the other, so <M>{String.raw`R_zR_x \ne R_xR_z`}</M>. Try it on a book:
      </p>
      <RotationComposer />
      <h4>Running example: camera rotations between frames</h4>
      <p>
        In the shelf-counting pan, frame i has a world-to-camera rotation <M>{String.raw`R_i`}</M>. The motion between consecutive frames is <M>{String.raw`\Delta R = R_{i+1}R_i^\top`}</M>, a product of orthogonal matrices, so it must itself be orthogonal with det +1. Two numbers per frame, <M>{String.raw`\lVert R^\top R - I\rVert`}</M> and <M>{String.raw`\det R - 1`}</M>, are a one-line health test for the whole tracker. The same chain also tells you a swap hazard: <M>{String.raw`R_zR_x`}</M> and <M>{String.raw`R_xR_z`}</M> are different cameras, so the order of Euler angles in a config file is part of the data (the camera frame <M>{String.raw`\mathbf{x}_{\text{cam}} = R\,\mathbf{x}_{\text{world}} + \mathbf{t}`}</M> is explained in <Link to="/course/09-change-of-basis#camera-world-and-object-frames">lesson 09</Link>).
      </p>
      <p>
        There are four common ways to store a 3D rotation, and each trades something away.
      </p>
      <Table label="Four ways to store a 3D rotation">
        <thead>
          <tr>
            <th>Form</th>
            <th>Numbers</th>
            <th>Composing</th>
            <th>Catch</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Rotation matrix</td>
            <td className="num">9</td>
            <td>Matrix product</td>
            <td>Drifts from orthogonal; repair with the SVD or QR</td>
          </tr>
          <tr>
            <td>Axis and angle (rotation vector, <code>cv2.Rodrigues</code>)</td>
            <td className="num">3</td>
            <td>Convert to a matrix first</td>
            <td>Angle 0 has no axis; angle near 180 degrees is delicate</td>
          </tr>
          <tr>
            <td><Term id="euler-angles">Euler angles</Term></td>
            <td className="num">3</td>
            <td>Convert to a matrix first</td>
            <td>Order of axes matters; <Term id="gimbal-lock">gimbal lock</Term></td>
          </tr>
          <tr>
            <td>Unit <Term id="quaternion">quaternion</Term></td>
            <td className="num">4</td>
            <td>Short product, cheap</td>
            <td>q and −q are the same rotation; keep the length 1</td>
          </tr>
        </tbody>
      </Table>
      <p>
        <b>Result.</b> The rotation about a unit axis <M>{String.raw`\mathbf{k}`}</M> by an angle <M>{String.raw`\theta`}</M> is given by Rodrigues' formula, <M>{String.raw`R = \cos\theta\, I + \sin\theta\,[\mathbf{k}]_\times + (1-\cos\theta)\,\mathbf{k}\mathbf{k}^\top`}</M>, where <M>{String.raw`[\mathbf{k}]_\times\mathbf{v} = \mathbf{k}\times\mathbf{v}`}</M> is the cross-product matrix. <b>Intuition.</b> Split <M>{String.raw`\mathbf{v}`}</M> into its part along the axis (the shadow <M>{String.raw`\mathbf{k}\mathbf{k}^\top\mathbf{v}`}</M>, which stays) and the part around it (which turns like the 2D rotation, with <M>{String.raw`\mathbf{k}\times\mathbf{v}`}</M> playing the role of the second axis). The angle can be read back from <M>{String.raw`\operatorname{tr}R = 1 + 2\cos\theta`}</M>. Its unit quaternion is <M>{String.raw`(\cos\tfrac\theta2,\ \sin\tfrac\theta2\,\mathbf{k})`}</M>, four numbers of total length 1.
      </p>
      <p>
        Euler angles describe a rotation as yaw about z, then pitch about y, then roll about x, so <M>{String.raw`R = R_z(\text{yaw})R_y(\text{pitch})R_x(\text{roll})`}</M>. They are easy to read and awful to compute with. At pitch ±90 degrees the roll axis lines up with the yaw axis: turning yaw by +30 and turning roll by −30 give the same orientation, so one degree of freedom has vanished. This is <em>gimbal lock</em>, and near it a tiny physical turn needs a huge change in the angles. Switch the composer above to <b>Gimbal lock</b> and raise the pitch: the two axis lines merge, and a 1 degree nudge makes the yaw and roll jump by tens of degrees, while the quaternion changes by less than 0.01. That is why animation and flight code stores quaternions and shows Euler angles only to humans.
      </p>
      <Code lang="python" file="rotations_3d.py">{String.raw`
import numpy as np
import cv2
from scipy.spatial.transform import Rotation

axis = np.array([1.0, 2.0, 2.0]) / 3.0            # a unit vector (length 1)
theta = np.deg2rad(40.0)                           # radians, converted once at the boundary

R_cv, _ = cv2.Rodrigues(axis * theta)              # rotation vector = axis * angle
R_sp = Rotation.from_rotvec(axis * theta).as_matrix()
print("OpenCV and SciPy agree:", np.allclose(R_cv, R_sp), " shape", R_sp.shape)
print("R @ axis = axis:", np.allclose(R_sp @ axis, axis))
print("det R:", round(np.linalg.det(R_sp), 12), " max|R^T R - I|:", np.abs(R_sp.T @ R_sp - np.eye(3)).max())

# Rodrigues' formula by hand: R = cos I + sin [k]x + (1 - cos) k k^T
K = np.array([[0, -axis[2], axis[1]], [axis[2], 0, -axis[0]], [-axis[1], axis[0], 0]])
R_formula = np.cos(theta) * np.eye(3) + np.sin(theta) * K + (1 - np.cos(theta)) * np.outer(axis, axis)
print("formula matches:", np.allclose(R_formula, R_sp))
print("angle from the trace (deg):", np.rad2deg(np.arccos((np.trace(R_sp) - 1) / 2)))

# rotations do not commute: 90 degrees about x and about z
Rx = Rotation.from_euler("x", 90, degrees=True).as_matrix()
Rz = Rotation.from_euler("z", 90, degrees=True).as_matrix()
e3 = np.array([0.0, 0.0, 1.0])
print("Rz @ Rx @ e3 =", np.round(Rz @ Rx @ e3, 6), "  Rx @ Rz @ e3 =", np.round(Rx @ Rz @ e3, 6))
print("Rz @ Rx == Rx @ Rz:", np.allclose(Rz @ Rx, Rx @ Rz))

# quaternions: four numbers, scalar LAST in SciPy: (x, y, z, w)
q = Rotation.from_rotvec(axis * theta).as_quat()
print("quaternion (x, y, z, w):", q.round(4), " norm", np.linalg.norm(q).round(12))
print("w = cos(theta/2):", np.isclose(q[3], np.cos(theta / 2)), " xyz = sin(theta/2) * axis:", np.allclose(q[:3], np.sin(theta / 2) * axis))
print("q and -q are the same rotation:", np.allclose(Rotation.from_quat(-q).as_matrix(), R_sp))

# gimbal lock: at pitch 90 degrees, yaw 30 and roll -30 give the same orientation
a = Rotation.from_euler("ZYX", [30, 90, 0], degrees=True).as_matrix()    # [yaw, pitch, roll]
b = Rotation.from_euler("ZYX", [0, 90, -30], degrees=True).as_matrix()
print("yaw 30 equals roll -30 at pitch 90:", np.allclose(a, b))
# prints: OpenCV and SciPy agree: True  shape (3, 3)
# prints: R @ axis = axis: True
# prints: Rz @ Rx @ e3 = [ 1. -0.  0.]   Rx @ Rz @ e3 = [ 0. -1.  0.]
# prints: quaternion (x, y, z, w): [0.114  0.228  0.228  0.9397]  norm 1.0
# prints: yaw 30 equals roll -30 at pitch 90: True
`}</Code>
      <p>
        The OpenCV and SciPy matrices agree, the axis is fixed, <M>{String.raw`R^\top R = I`}</M> and the determinant is 1. The two orders of the book turns give different final directions, exactly as in the widget. The quaternion is <M>{String.raw`(\sin 20^\circ\,\mathbf{k},\ \cos 20^\circ)`}</M> with scalar part last in SciPy's convention (check the convention of any library before you pass quaternions between systems), and the last line reproduces gimbal lock.
      </p>
      <GoesWrong
        title="Degrees where radians were expected"
        symptom={<>A 90 degree turn comes out as a tiny wobble or a wrong angle, and a matrix built from <code>np.cos(90)</code> is a rotation by 5156 degrees, not 90. Nothing complains, because <M>{String.raw`R^\top R = I`}</M> still holds for any angle.</>}
        cause={<>NumPy trig, <code>cv2.Rodrigues</code> and SciPy rotation vectors work in radians, while many configs and labels use degrees. A wrong unit gives a perfectly valid rotation of the wrong size, so the orthogonality check does not catch it.</>}
        fix={<>Convert once at the boundary with <code>np.deg2rad</code> and name variables <code>theta_rad</code> and <code>theta_deg</code>. Test with a known case: a 90 degree turn about z must send <code>(1, 0, 0)</code> to <code>(0, 1, 0)</code>.</>}
      />
      <InTheWild title="Rotations in robotics and graphics" field="Robotics">
        <p>
          Orientation estimators in robots and drones update the pose many times per second from gyroscope readings. Reports on inertial navigation, for example Solà's <cite>Quaternion kinematics for the error-state Kalman filter</cite>, describe orientation with unit quaternions: four numbers that compose by a short product and are kept at length 1, instead of a 3×3 matrix that must be re-orthogonalized. A matrix is converted at the edges, when a camera pose or a transform is needed.
        </p>
      </InTheWild>
      <InTheWild title="Rotary position embeddings" field="LLMs">
        <p>
          Many language models inject word order by rotating, not adding. In RoPE (Su et al., RoFormer, 2021) the query and key vectors are cut into 2D pairs, and the pair at position m is rotated by an angle <M>{String.raw`m\theta_i`}</M>, using a different frequency <M>{String.raw`\theta_i`}</M> for each pair. Because rotations are orthogonal, <M>{String.raw`R_m^\top R_n = R_{n-m}`}</M>, so the dot product of a query at position m and a key at position n depends on the positions only through <M>{String.raw`n-m`}</M> (Sec. 3.2.2, Eq. 16). The rotation keeps vector lengths, so only the angle between query and key carries the position.
        </p>
        <RopeFig />
      </InTheWild>
      <InTheWild title="Orthogonal weight initialization" field="Deep learning">
        <p>
          <code>torch.nn.init.orthogonal_</code> fills a weight tensor with a (semi) orthogonal matrix, following Saxe et al. (2013), according to the PyTorch documentation. For a square weight this is exactly an orthogonal matrix, so <M>{String.raw`\lVert W\mathbf{x}\rVert = \lVert\mathbf{x}\rVert`}</M>: the layer neither shrinks nor inflates the size of its input, and a stack of such layers does not make signals blow up or fade through the matrix products alone.
        </p>
      </InTheWild>
      <GoDeeper to="/advanced/lie-groups#why-you-cannot-add-rotations">Why you cannot add or average rotation matrices, and how optimizers update them.</GoDeeper>
      <FurtherReading
        items={[
          {
            title: 'MIT 18.06 Linear Algebra (Spring 2010), Lecture 17: Orthogonal matrices and Gram-Schmidt',
            href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-17-orthogonal-matrices-and-gram-schmidt/',
            why: 'Gilbert Strang builds Q and R in the same order as this lesson, with the hand calculations done at the board.',
          },
          {
            title: 'Trefethen and Bau, Numerical Linear Algebra (SIAM, 1997)',
            href: 'https://people.maths.ox.ac.uk/trefethen/papers.html',
            why: 'The standard text on why classical Gram-Schmidt loses orthogonality and Householder triangularization does not; start with the chapters on QR factorization and Gram-Schmidt.',
          },
          {
            title: 'RoFormer: Enhanced Transformer with Rotary Position Embedding (Su et al.)',
            href: 'https://arxiv.org/abs/2104.09864',
            why: 'A short paper whose key step, Sec. 3.2, is the orthogonal-matrix identity from this lesson.',
          },
        ]}
      />
      <Note label="Practical takeaway">
        <p>
          Store rotations as unit quaternions, or keep matrices and re-orthonormalize them every few hundred updates (<code>U @ Vt</code> from the SVD), and check <code>norm(R.T @ R - I)</code> and <code>det(R) = 1</code> after building any rotation. Convert degrees to radians once, at the boundary. Solve least squares with <code>np.linalg.lstsq</code> or QR, never with <code>inv(A.T @ A)</code>, and call <code>np.linalg.qr</code> instead of a hand-written Gram-Schmidt.
        </p>
      </Note>
      <Checks>
        <Check q="A 3×3 matrix has columns of length 1, but two of them have a dot product of 0.1. Is the map length-preserving? Which property of the inverse do you lose?">
          <p>
            No. <M>{String.raw`Q^\top Q`}</M> has 1 on the diagonal but 0.1 in two off-diagonal places, so <M>{String.raw`\lVert Q\mathbf{x}\rVert^2 = \mathbf{x}^\top Q^\top Q\mathbf{x}`}</M> differs from <M>{String.raw`\lVert\mathbf{x}\rVert^2`}</M>. For example, if columns 2 and 3 are the offending pair and <M>{String.raw`\mathbf{x} = (0,1,1)`}</M>, then <M>{String.raw`\lVert Q\mathbf{x}\rVert^2 = 1 + 1 + 2(0.1) = 2.2`}</M> instead of 2.
          </p>
          <p>
            You also lose <M>{String.raw`Q^{-1} = Q^\top`}</M>. Using the transpose to undo the map would give <M>{String.raw`Q^\top Q\mathbf{x} \neq \mathbf{x}`}</M>, an error of about 10 percent of the neighbouring coordinate, and you would have to solve a real system instead.
          </p>
        </Check>
        <Check q="You run Gram-Schmidt on three vectors and the third leftover has length 1e-12. What does this say about the vectors, and what do you do before trusting the third q?">
          <p>
            The third vector lies, to within about 1e-12 relative to its own size, in the plane of the first two: the three are numerically dependent and the matrix has rank 2. The leftover is mostly rounding noise, so <M>{String.raw`\mathbf{q}_3 = \mathbf{v}_3/\lVert\mathbf{v}_3\rVert`}</M> is an arbitrary direction that is not reliably perpendicular to <M>{String.raw`\mathbf{q}_1,\mathbf{q}_2`}</M>.
          </p>
          <p>
            Compare <M>{String.raw`r_{33}`}</M> with the size of <M>{String.raw`\mathbf{a}_3`}</M> and a tolerance, then drop that column or switch to Householder QR (<code>np.linalg.qr</code>) or the SVD for rank decisions. A second Gram-Schmidt pass on <M>{String.raw`\mathbf{q}_3`}</M> also repairs the orthogonality but does not make the direction meaningful.
          </p>
        </Check>
        <Check q="You solve a least-squares problem with QR instead of the normal equations. How many digits can you trust, and why?">
          <p>
            Rounding errors in a solve grow with the condition number of the matrix you actually factor. The normal equations factor <M>{String.raw`A^\top A`}</M>, whose condition number is <M>{String.raw`\kappa(A)^2`}</M>. QR factors <M>{String.raw`R`}</M>, which has the same condition number as <M>{String.raw`A`}</M>, because <M>{String.raw`Q`}</M> never stretches anything.
          </p>
          <p>
            In float64 with <M>{String.raw`\kappa(A) = 3.5\times10^6`}</M> as in the code, the normal equations see <M>{String.raw`10^{13}`}</M> and lose about 12 of 16 digits (error 3e-4 measured), while QR loses about 6 (error 2e-10 measured). Squaring the condition number is the whole difference.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
