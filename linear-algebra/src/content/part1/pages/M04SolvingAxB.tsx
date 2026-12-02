import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { EliminationStepper } from '../widgets/m04/EliminationStepper'
import { RowColumnPicture } from '../widgets/m04/RowColumnPicture'
import '../styles/m04.css'

export default function M04SolvingAxB() {
  return (
    <div className="m04">
      <Refresher>
        <ul>
          <li>From <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>: <M>{String.raw`A\mathbf{x}`}</M> is a combination of the columns of <M>{String.raw`A`}</M>, so solving means finding the weights.</li>
          <li>From <Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>: a product applies its right factor first, and a shear tilts the output grid without changing area.</li>
          <li>From <Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>: a nonzero determinant means the map squashes nothing, and zero means it flattens space so that different inputs share one output.</li>
        </ul>
      </Refresher>

      <p>
        You click the four corners of a shelf face in a photo, and you know where those corners sit on the shelf plane. Somewhere there is a matrix that maps one to the other, and you want it. That is a question of the form: I know what a map did, so which input produced it? Written as an equation it is <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M>: the matrix and the output are known, the input is not. This lesson asks when such an input exists, how many there are, and what a computer does to find it.
      </p>

      <H3>Which input lands on b?</H3>
      <p>
        Start with a system small enough to do by hand. Let <M>{String.raw`A = \begin{bmatrix} 2 & -1 \\ 1 & 2 \end{bmatrix}`}</M> and <M>{String.raw`\mathbf{b} = (3, 4)`}</M>. We want <M>{String.raw`\mathbf{x} = (x_1, x_2)`}</M> with <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M>. There are two ways to read this one equation, and both are useful.
      </p>
      <p>
        <b>The row picture.</b> Read the matrix a row at a time and you get two ordinary equations, <M>{String.raw`2x_1 - x_2 = 3`}</M> and <M>{String.raw`x_1 + 2x_2 = 4`}</M>. Each one is a straight line in the <M>{String.raw`(x_1, x_2)`}</M> plane, and a solution is a point on both lines. They cross at <M>{String.raw`(2, 1)`}</M>: check <M>{String.raw`2\cdot 2 - 1 = 3`}</M> and <M>{String.raw`2 + 2\cdot 1 = 4`}</M>.
      </p>
      <p>
        <b>The column picture.</b> Read the matrix a column at a time, as in <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>. The columns are <M>{String.raw`\mathbf{a}_1 = (2, 1)`}</M> and <M>{String.raw`\mathbf{a}_2 = (-1, 2)`}</M>, and the equation says <M>{String.raw`x_1\mathbf{a}_1 + x_2\mathbf{a}_2 = \mathbf{b}`}</M>. Walk two steps along <M>{String.raw`\mathbf{a}_1`}</M>, then one step along <M>{String.raw`\mathbf{a}_2`}</M>: <M>{String.raw`2(2,1) + 1(-1,2) = (3, 4)`}</M>. The same <M>{String.raw`(2, 1)`}</M> appears, now as a recipe: the weights that build the target <M>{String.raw`\mathbf{b}`}</M> out of the columns. The map moved the grid, and <M>{String.raw`\mathbf{b}`}</M> is a spot on the moved grid. We are reading off which grid point it is.
      </p>
      <p>
        How many answers can there be? Two straight lines in a plane do one of exactly three things. They cross at one point, they run parallel and never meet, or they lie on top of each other and meet everywhere. They cannot meet at exactly two points, because a straight line is determined by any two of its points. So a linear system has <b>one solution, none, or infinitely many</b>, and nothing in between. In the column picture the three cases read: the columns reach <M>{String.raw`\mathbf{b}`}</M> in exactly one way; they cannot reach <M>{String.raw`\mathbf{b}`}</M> at all; or they reach it in a whole family of ways.
      </p>
      <Note kind="question" label="Predict first">
        <p>Take a square matrix with <M>{String.raw`\det A \ne 0`}</M>. Before you look at any <M>{String.raw`\mathbf{b}`}</M>, how many solutions must <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> have, for every possible <M>{String.raw`\mathbf{b}`}</M>? Think about what a nonzero determinant says the map does to the plane (<Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>).</p>
      </Note>
      <p>
        <b>Result.</b> If <M>{String.raw`A`}</M> is square and <M>{String.raw`\det A \ne 0`}</M>, every <M>{String.raw`\mathbf{b}`}</M> has exactly one solution. <b>Intuition.</b> A nonzero determinant means nothing is squashed, so no two inputs share an output (at most one solution), and the columns span the whole plane, so every output is reached (at least one). The widget lets you break this on purpose. Press Play to slide the second column toward the first. The determinant falls to zero, the two lines become parallel, and the columns line up. Then the picture splits in two depending on where <M>{String.raw`\mathbf{b}`}</M> sits.
      </p>
      <RowColumnPicture />
      <p>
        Try three things. Pick the case &quot;None&quot; and drag the magenta tip of <M>{String.raw`\mathbf{b}`}</M> onto the grey band, the line the columns span: the case flips to infinite, and the two lines in the left panel merge into one. Then pull <M>{String.raw`\mathbf{b}`}</M> off the band by one grid step and they separate into parallel lines again. Finally set the squash slider to 0.9 and look at the left panel: the lines still cross, but far from where they would cross for a healthy matrix. A nearly parallel pair of lines makes the crossing point jump wildly when the data moves a little. That fragility returns in <Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link>.
      </p>
      <h4>Running example: shelf counting, four corners to a homography</h4>
      <p>
        A homography is the 3×3 matrix that warps the shelf plane into the photo. It has 9 entries but only 8 free numbers, because it acts on homogeneous coordinates and is defined up to scale. So we fix the last entry to 1 and look for 8 unknowns. One corner at <M>{String.raw`(x, y)`}</M> in the shelf plane that lands at pixel <M>{String.raw`(u, v)`}</M> gives two equations that are linear in the unknowns, one for <M>{String.raw`u`}</M> and one for <M>{String.raw`v`}</M>. Four corners give 8 equations in 8 unknowns: an 8×8 system <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> where the unknown <M>{String.raw`\mathbf{x}`}</M> holds the eight entries. It has a unique solution exactly when that 8×8 matrix is invertible. If three of the four clicked corners lie on one line, the equations become dependent, the matrix is singular, and no unique warp exists. Section 4 checks this numerically.
      </p>
      <p>
        First, the small check. Solve the 2×2 system above with NumPy, print the shapes, and confirm the answer both ways: the residual <M>{String.raw`A\mathbf{x} - \mathbf{b}`}</M> (what is left over when you plug the answer back in) should be zero up to rounding, and the weights should rebuild <M>{String.raw`\mathbf{b}`}</M> from the columns.
      </p>
      <Code lang="python" file="solve_2x2.py">{String.raw`
import numpy as np

A = np.array([[2.0, -1.0],
              [1.0,  2.0]])
b = np.array([3.0, 4.0])
print("shapes", A.shape, b.shape)          # (2, 2) (2,)

x = np.linalg.solve(A, b)
print("x =", x)
print("residual A @ x - b =", A @ x - b)

# the column picture: the same x is the weights of a combination of the columns
combo = x[0] * A[:, 0] + x[1] * A[:, 1]
print("x1 * a1 + x2 * a2 =", combo, " equals b:", np.allclose(combo, b))
`}</Code>
      <p>
        The answer is <code>[2. 1.]</code> and the residual is exactly zero here. On general data the residual is about <M>{String.raw`10^{-16}`}</M>, which is rounding, not error. Compare floats with <code>np.allclose</code>, never <code>==</code>.
      </p>
      <InTheWild title="Fitting a warp from point pairs" field="Vision">
        <p>
          OpenCV's <code>cv2.getAffineTransform</code> takes three pairs of points and returns the 2×3 affine matrix, and <code>cv2.getPerspectiveTransform</code> takes four pairs and returns the 3×3 perspective matrix. Each one builds exactly the kind of linear system above (6 equations for 6 unknowns, and 8 for 8) and solves it. The perspective version takes a <code>solveMethod</code> argument that defaults to LU decomposition, which is the last section of this lesson.
        </p>
      </InTheWild>

      <H3>The inverse undoes the map</H3>
      <p>
        If <M>{String.raw`A`}</M> moves the grid, can we run the movie backwards? Yes, exactly when no two inputs share an output. The matrix that runs the movie backwards is the <Term id="inverse">inverse</Term>, written <M>{String.raw`A^{-1}`}</M>. It satisfies <M>{String.raw`A^{-1}A = I`}</M>: apply <M>{String.raw`A`}</M>, then <M>{String.raw`A^{-1}`}</M>, and every point returns home. Then the solution of <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> is <M>{String.raw`\mathbf{x} = A^{-1}\mathbf{b}`}</M>, because applying <M>{String.raw`A^{-1}`}</M> to both sides undoes <M>{String.raw`A`}</M> on the left.
      </p>
      <p>
        Easy cases first. To undo a rotation by 30°, rotate by −30°. To undo <M>{String.raw`\mathrm{diag}(2, 3)`}</M>, divide: <M>{String.raw`\mathrm{diag}(1/2, 1/3)`}</M>. To undo a shear that slides rows to the right, slide them to the left. A map that squashes the plane onto a line has no inverse, because after the squash you cannot tell which of the many inputs you started from. By <Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>, the inverse exists exactly when <M>{String.raw`\det A \ne 0`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>For the 2×2 matrix with entries <M>{String.raw`a, b, c, d`}</M>, the map scales area by <M>{String.raw`ad - bc`}</M>. Undoing it must scale area by the reciprocal. What factor must appear in front of the inverse?</p>
      </Note>
      <p>
        It must be <M>{String.raw`1/(ad - bc)`}</M>, and that is what the formula shows. Here it is, with a hand check on our matrix, where <M>{String.raw`ad - bc = 4 + 1 = 5`}</M>:
      </p>
      <Math>{String.raw`\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1} = \frac{1}{ad-bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}, \qquad \begin{bmatrix} 2 & -1 \\ 1 & 2 \end{bmatrix}^{-1} = \frac15\begin{bmatrix} 2 & 1 \\ -1 & 2 \end{bmatrix}`}</Math>
      <p>
        Multiply it by <M>{String.raw`\mathbf{b} = (3, 4)`}</M>: <M>{String.raw`\frac15(2\cdot 3 + 1\cdot 4,\; -3 + 2\cdot 4) = \frac15(10, 5) = (2, 1)`}</M>, the same answer as before. To see why the formula works, multiply the matrix by the second one without its factor: the product is <M>{String.raw`\begin{bmatrix} ad - bc & 0 \\ 0 & ad - bc \end{bmatrix}`}</M>, which is <M>{String.raw`(ad - bc)I`}</M>, so dividing by <M>{String.raw`ad - bc`}</M> gives the identity. When <M>{String.raw`ad - bc = 0`}</M> the division is impossible, which is the formula's way of saying the map is flat.
      </p>
      <p>
        <b>Result.</b> <M>{String.raw`(AB)^{-1} = B^{-1}A^{-1}`}</M>. <b>Intuition.</b> Socks and shoes: you put on socks, then shoes, and you undo it by taking off the shoes first. A product applies its right factor first (<Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>), so its inverse undoes the left factor first. Check with <M>{String.raw`S = \mathrm{diag}(2, 1)`}</M> and the shear <M>{String.raw`H = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M>. Then <M>{String.raw`SH = \begin{bmatrix} 2 & 2 \\ 0 & 1 \end{bmatrix}`}</M> has inverse <M>{String.raw`\begin{bmatrix} 1/2 & -1 \\ 0 & 1 \end{bmatrix}`}</M>. The product <M>{String.raw`H^{-1}S^{-1} = \begin{bmatrix} 1 & -1 \\ 0 & 1 \end{bmatrix}\mathrm{diag}(\tfrac12, 1)`}</M> equals it, while <M>{String.raw`S^{-1}H^{-1}`}</M> has <M>{String.raw`-\tfrac12`}</M> in the corner instead of <M>{String.raw`-1`}</M>.
      </p>
      <p>
        Now the engineering rule: to solve a system, do not compute <M>{String.raw`A^{-1}`}</M>. It is more work, and it is less accurate, because the inverse of a nearly flat matrix has enormous entries that amplify rounding error. Call <code>np.linalg.solve(A, b)</code>, which eliminates directly (next section). The code below checks the 2×2 formula and the socks-and-shoes rule, then compares both methods on the 12×12 Hilbert matrix, a standard nearly singular matrix whose entries are <M>{String.raw`1/(i + j + 1)`}</M>. All arrays are float64.
      </p>
      <Code lang="python" file="inverse_checks.py">{String.raw`
import numpy as np

A = np.array([[2.0, -1.0], [1.0, 2.0]])
a, b_, c, d = A.ravel()
Ainv = np.array([[d, -b_], [-c, a]]) / (a * d - b_ * c)
print("formula == np.linalg.inv:", np.allclose(Ainv, np.linalg.inv(A)))
print("A^-1 b =", Ainv @ np.array([3.0, 4.0]))

# socks and shoes: (SH)^-1 = H^-1 S^-1, not S^-1 H^-1
S = np.diag([2.0, 1.0])
H = np.array([[1.0, 1.0], [0.0, 1.0]])
inv = np.linalg.inv
print("(SH)^-1 == H^-1 S^-1:", np.allclose(inv(S @ H), inv(H) @ inv(S)))
print("(SH)^-1 == S^-1 H^-1:", np.allclose(inv(S @ H), inv(S) @ inv(H)))

# a nearly singular matrix: the 12 x 12 Hilbert matrix, H[i, j] = 1 / (i + j + 1)
n = 12
i, j = np.indices((n, n))
Hil = 1.0 / (i + j + 1)
x_true = np.ones(n)
rhs = Hil @ x_true
print("shape", Hil.shape, " cond = %.2e" % np.linalg.cond(Hil))
for name, x in [("solve", np.linalg.solve(Hil, rhs)), ("inv @ b", inv(Hil) @ rhs)]:
    print(f"{name:8s} residual {np.linalg.norm(Hil @ x - rhs):.2e}   error in x {np.linalg.norm(x - x_true):.2e}")
`}</Code>
      <p>
        Both lines of the first part print <code>True</code> and <code>False</code> as predicted. In the second part the condition number is about <M>{String.raw`10^{16}`}</M>, the edge of what float64 can resolve. <code>solve</code> still leaves a residual near <M>{String.raw`10^{-16}`}</M>, while <code>inv(H) @ b</code> leaves a residual of about 0.1 and an error in <M>{String.raw`\mathbf{x}`}</M> of about 12. Neither recovers the true <M>{String.raw`\mathbf{x}`}</M> exactly (the matrix is too close to flat for that), but the explicit inverse is far worse, and it also costs more.
      </p>
      <GoesWrong
        title="NaNs from an explicit inverse"
        symptom={<><code>inv(A) @ b</code> returns huge values, and a later step turns them into <code>inf</code> or NaN, while <code>solve(A, b)</code> stays sane or at least warns.</>}
        cause={<>For a nearly singular <code>A</code> the explicit inverse amplifies rounding error, and forming it costs several times more than solving once.</>}
        fix={<>Call <code>solve</code>, print the residual <code>A @ x - b</code> and <code>np.linalg.cond(A)</code>, and treat a huge condition number as a modelling problem, not a numerical one (<Link to="/course/17-numerics#never-invert-explicitly">lesson 17</Link>).</>}
      />

      <H3>Elimination, pivots and rank</H3>
      <p>
        How does <code>solve</code> actually find <M>{String.raw`\mathbf{x}`}</M>? It does what you do on paper: <Term id="elimination">elimination</Term>. Take the system <M>{String.raw`2x_1 + x_2 = 5`}</M> and <M>{String.raw`x_1 + 3x_2 = 10`}</M>. Subtract half of the first equation from the second. The second becomes <M>{String.raw`0\cdot x_1 + 2.5x_2 = 7.5`}</M>, so <M>{String.raw`x_2 = 3`}</M>. Put that into the first equation: <M>{String.raw`2x_1 + 3 = 5`}</M>, so <M>{String.raw`x_1 = 1`}</M>.
      </p>
      <p>
        Why is that allowed? In the row picture, replacing an equation by itself minus a multiple of another pivots its line about the crossing point. The point does not move, because it satisfies both equations, so it satisfies any combination of them. The step can also be reversed (add the multiple back), so no solution was gained or lost. In matrix terms the step multiplies both sides by <M>{String.raw`E = \begin{bmatrix} 1 & 0 \\ -\tfrac12 & 1 \end{bmatrix}`}</M>, a shear of the output space (<Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>). Since <M>{String.raw`E`}</M> can be undone, <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> and <M>{String.raw`EA\mathbf{x} = E\mathbf{b}`}</M> have the same solutions. Repeat until the system is triangular, with zeros below the diagonal, and then <Term id="back-substitution">back-substitute</Term> from the last unknown up, as we just did.
      </p>
      <p>
        The 3×3 case follows the same pattern. Take the system whose rows are <M>{String.raw`(2, 1, 1 \mid 7)`}</M>, <M>{String.raw`(4, 3, 3 \mid 19)`}</M> and <M>{String.raw`(8, 7, 9 \mid 49)`}</M>, where the last number is <M>{String.raw`\mathbf{b}`}</M>. Clear the first column, then the second:
      </p>
      <Math>{String.raw`\begin{aligned}
R_2 &\leftarrow R_2 - 2R_1: & (0, 1, 1 \mid 5) \\
R_3 &\leftarrow R_3 - 4R_1: & (0, 3, 5 \mid 21) \\
R_3 &\leftarrow R_3 - 3R_2: & (0, 0, 2 \mid 6)
\end{aligned}`}</Math>
      <p>
        The last row says <M>{String.raw`2x_3 = 6`}</M>, so <M>{String.raw`x_3 = 3`}</M>. The second row gives <M>{String.raw`x_2 = 5 - 3 = 2`}</M>, and the first gives <M>{String.raw`x_1 = (7 - 2 - 3)/2 = 1`}</M>. The leading entries 2, 1 and 2 on the diagonal are the <Term id="pivot">pivots</Term>. The widget replays this system, and four others, one row operation at a time. In the 2×2 system the two lines pivot on screen and the green solution point never moves. If a pivot position holds a zero, elimination swaps in a row from below, as the &quot;row swap&quot; system shows. Real code also swaps to bring up the largest entry, to keep rounding error small.
      </p>
      <EliminationStepper />
      <p>
        Now the rank-2 systems. Take <M>{String.raw`A = \begin{bmatrix} 1 & 1 & 2 \\ 2 & 3 & 5 \\ 3 & 4 & 7 \end{bmatrix}`}</M>, where the third column is the sum of the first two. Eliminate: after clearing below the first pivot, rows 2 and 3 are <M>{String.raw`(0, 1, 1)`}</M> and <M>{String.raw`(0, 1, 1)`}</M>, so subtracting one from the other leaves a row of zeros. Column 3 never receives a pivot. Pick the &quot;rank 2&quot; systems in the widget and step through to see the pivot column headers light up and column 3 is marked as free. A column with a pivot brings a new direction that the earlier columns could not make. A column without one is a <Term id="free-column">free column</Term>: it is a combination of the earlier columns and adds nothing. Elimination tells you which columns are redundant before you solve anything.
      </p>
      <p>
        <b>Result.</b> The <Term id="rank">rank</Term> <M>{String.raw`r`}</M> of a matrix is its number of pivots, which equals its number of independent columns. <b>Intuition.</b> The rank counts how many genuinely different directions the columns provide, so it is the dimension of the set of outputs the map can reach: rank 2 in a 3×3 matrix means the image is a flat sheet in 3D. It always satisfies <M>{String.raw`r \le \min(m, n)`}</M> for an <M>{String.raw`m \times n`}</M> matrix. For a square matrix, <M>{String.raw`\det A \ne 0`}</M> is the same statement as <M>{String.raw`r = n`}</M> (<Link to="/course/03-determinant#products-and-how-to-compute-it">lesson 03</Link> showed the determinant is the product of the pivots, up to sign). The number of independent rows is the same number, which <Link to="/course/05b-four-subspaces">lesson 05B</Link> explains. In floating-point code, <code>np.linalg.matrix_rank</code> does not count pivots. It counts singular values above a tolerance, because a pivot of <M>{String.raw`10^{-17}`}</M> is a zero that rounding disguised (<Link to="/course/12a-svd">lesson 12A</Link>).
      </p>
      <Math>{String.raw`r = \#\text{pivots} = \text{number of independent columns}`}</Math>
      <p>
        The next section runs this elimination loop in NumPy on the rank-2 matrix and checks the pivots against <code>matrix_rank</code>.
      </p>
      <InTheWild title="Implicit time stepping" field="Physics simulation">
        <p>
          Cloth simulation made large time steps stable with implicit integration, in the paper &quot;Large Steps in Cloth Simulation&quot; by David Baraff and Andrew Witkin (SIGGRAPH 1998). Each step of the simulation generates a large sparse linear system that must be solved for the next velocities, and the paper solves it with a modified conjugate gradient method. The idea is this lesson's question at scale: given where the forces push the cloth, which new velocities satisfy the equations?
        </p>
      </InTheWild>

      <H3>No solution or infinitely many</H3>
      <p>
        What does the failure look like in the simplest case? Take <M>{String.raw`A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}`}</M>. The second column is twice the first, so every output <M>{String.raw`x_1(1, 2) + x_2(2, 4)`}</M> lies on the line through <M>{String.raw`(1, 2)`}</M>. Choose <M>{String.raw`\mathbf{b} = (3, 6)`}</M>, which is on that line. The equations are <M>{String.raw`x_1 + 2x_2 = 3`}</M> and <M>{String.raw`2x_1 + 4x_2 = 6`}</M>: the same line twice, so every point on it works, for example <M>{String.raw`(3, 0)`}</M>, <M>{String.raw`(1, 1)`}</M> and <M>{String.raw`(-1, 2)`}</M>. Now choose <M>{String.raw`\mathbf{b} = (3, 7)`}</M>, off the line. Subtract twice the first equation from the second and you get <M>{String.raw`0 = 1`}</M>. No point satisfies that, so there is no solution. In the widget above, these are the &quot;infinite&quot; and &quot;none&quot; cases.
      </p>
      <p>
        Elimination exposes both cases mechanically. A row that reduces to <M>{String.raw`0 = c`}</M> with <M>{String.raw`c \ne 0`}</M> means no solution. Rows that reduce to <M>{String.raw`0 = 0`}</M> are redundant, and they leave <M>{String.raw`n - r`}</M> free variables that you may choose, one per free column. The last two systems of the stepper show this: the same matrix with <M>{String.raw`\mathbf{b} = (3, 8, 11)`}</M> ends in <M>{String.raw`0 = 0`}</M>, and with <M>{String.raw`\mathbf{b} = (3, 8, 12)`}</M> it ends in <M>{String.raw`0 = 1`}</M>. Drag the free-variable slider on the first and watch the solution slide along a line.
      </p>
      <Note kind="question" label="Predict first">
        <p>Three equations in two unknowns are three lines in a plane. Two equations in three unknowns are two planes in space. Which of these usually has no solution, and which usually has a whole line of them?</p>
      </Note>
      <p>
        Three generic lines do not pass through one common point, so three equations in two unknowns usually have no solution. Two planes in space usually meet along a line, so two equations in three unknowns usually have a line of solutions. &quot;Usually&quot; is carried by the rank, as the table shows. Here <M>{String.raw`A`}</M> is <M>{String.raw`m \times n`}</M> with rank <M>{String.raw`r`}</M>.
      </p>
      <Table>
        <thead>
          <tr><th>Case</th><th>Meaning</th><th>Solutions of <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M></th></tr>
        </thead>
        <tbody>
          <tr><td><M>{String.raw`r = m = n`}</M></td><td>square, invertible</td><td>exactly one, for every <M>{String.raw`\mathbf{b}`}</M></td></tr>
          <tr><td><M>{String.raw`r = n < m`}</M></td><td>tall, columns independent</td><td>none or one</td></tr>
          <tr><td><M>{String.raw`r = m < n`}</M></td><td>wide, every output reachable</td><td>infinitely many, for every <M>{String.raw`\mathbf{b}`}</M></td></tr>
          <tr><td><M>{String.raw`r < m`}</M> and <M>{String.raw`r < n`}</M></td><td>flat and squashing</td><td>none or infinitely many</td></tr>
        </tbody>
      </Table>
      <h4>Derivation: solutions are a shifted null space</h4>
      <p>
        When there are infinitely many solutions, they are not scattered. They form a flat family with a clear shape, and two lines of algebra show it. Suppose <M>{String.raw`\mathbf{x}_p`}</M> is one solution, so <M>{String.raw`A\mathbf{x}_p = \mathbf{b}`}</M>, and <M>{String.raw`\mathbf{v}`}</M> is an input the map crushes to zero, so <M>{String.raw`A\mathbf{v} = \mathbf{0}`}</M> (such a <M>{String.raw`\mathbf{v}`}</M> exists whenever there is a free column; <Link to="/course/05a-column-and-null-space#null-space-every-input-that-vanishes">lesson 05A</Link> gives the set of all of them a name, the null space).
      </p>
      <Math>{String.raw`\begin{aligned}
A(\mathbf{x}_p + t\mathbf{v}) &= A\mathbf{x}_p + t\,A\mathbf{v} = \mathbf{b} + t\,\mathbf{0} = \mathbf{b} \\
A(\mathbf{x} - \mathbf{x}_p) &= A\mathbf{x} - A\mathbf{x}_p = \mathbf{b} - \mathbf{b} = \mathbf{0}
\end{aligned}`}</Math>
      <p>
        The first line says every point <M>{String.raw`\mathbf{x}_p + t\mathbf{v}`}</M> is a solution, for any number <M>{String.raw`t`}</M>, because the map ignores the <M>{String.raw`\mathbf{v}`}</M> part. The second line runs the argument backwards: if <M>{String.raw`\mathbf{x}`}</M> is any other solution, the difference <M>{String.raw`\mathbf{x} - \mathbf{x}_p`}</M> is killed by <M>{String.raw`A`}</M>, so it is a null vector. The insight: one particular solution plus the whole null space is every solution, a copy of the null space shifted away from the origin.
      </p>
      <p>
        Numbers for the rank-2 system with <M>{String.raw`\mathbf{b} = (3, 8, 11)`}</M>: setting the free variable <M>{String.raw`x_3 = t`}</M>, the second row gives <M>{String.raw`x_2 = 2 - t`}</M> and the first gives <M>{String.raw`x_1 = 1 - t`}</M>. So <M>{String.raw`\mathbf{x} = (1, 2, 0) + t(-1, -1, 1)`}</M>, with <M>{String.raw`\mathbf{x}_p = (1, 2, 0)`}</M> and <M>{String.raw`\mathbf{v} = (-1, -1, 1)`}</M>. Check <M>{String.raw`A\mathbf{v} = (-1 - 1 + 2,\; -2 - 3 + 5,\; -3 - 4 + 7) = \mathbf{0}`}</M>. The widget's last readout line shows the same <M>{String.raw`\mathbf{x}_p`}</M> and <M>{String.raw`\mathbf{v}`}</M>. This also settles an earlier claim: a square system with one solution for some <M>{String.raw`\mathbf{b}`}</M> has no null vector, since a null vector would give a second solution.
      </p>
      <p>
        The code runs the elimination loop for this system, checks the shifted-null-space family, and then shows what a numerical library does with a singular matrix. It also returns to the shelf: the 8×8 corner system from section 1, built for four generic corners and for three corners on one line. The pixel values are made up for the example.
      </p>
      <Code lang="python" file="elimination_singular.py">{String.raw`
import numpy as np

def eliminate(Ab, tol=1e-12):
    """Forward elimination on an augmented matrix [A | b]. Returns the echelon form and the pivot columns."""
    M = Ab.astype(float).copy()
    m, n = M.shape[0], M.shape[1] - 1
    pivots, row = [], 0
    for col in range(n):
        if row == m:
            break
        nz = [r for r in range(row, m) if abs(M[r, col]) > tol]
        if not nz:
            continue                                  # no pivot in this column: a free column
        M[[row, nz[0]]] = M[[nz[0], row]]             # swap a nonzero entry up
        for r in range(row + 1, m):
            M[r] -= (M[r, col] / M[row, col]) * M[row]
        pivots.append(col)
        row += 1
    return M, pivots

A = np.array([[1, 1, 2], [2, 3, 5], [3, 4, 7]], dtype=float)   # column 3 = column 1 + column 2
b = np.array([3.0, 8.0, 11.0])
U, pivots = eliminate(np.c_[A, b])
print(U)
print("pivot columns (0-based):", pivots, " rank:", len(pivots), " matrix_rank:", np.linalg.matrix_rank(A))

# free column 2: x_p sets x3 = 0, and v is a null vector. Every x_p + t v solves the system.
xp = np.array([1.0, 2.0, 0.0])
v = np.array([-1.0, -1.0, 1.0])
print("A @ v =", A @ v)
for t in (-2.0, 0.5, 3.0):
    print(f"t = {t:4}: A @ (xp + t v) - b =", A @ (xp + t * v) - b)

# a singular matrix in floating point: sometimes solve raises, sometimes it returns garbage
try:
    np.linalg.solve(np.array([[1.0, 2.0], [2.0, 4.0]]), np.array([3.0, 6.0]))
except np.linalg.LinAlgError as e:
    print("exact zero pivot -> LinAlgError:", e)
bad = np.array([3.0, 8.0, 12.0])                     # the inconsistent right-hand side: no solution exists
x = np.linalg.solve(A, bad)
print("solve on the rank-2 matrix: x =", x, " residual =", A @ x - bad, " cond = %.1e" % np.linalg.cond(A))
x, _, rank, sv = np.linalg.lstsq(A, b, rcond=None)
print("lstsq on the consistent system:", np.round(x, 4), " rank", rank, " x - xp parallel to v:", np.allclose(np.cross(x - xp, v), 0))

# shelf corners: the 8 x 8 system for a homography with h33 = 1
def corner_system(src, dst):
    rows, rhs = [], []
    for (x, y), (u, w) in zip(src, dst):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -w * x, -w * y]]
        rhs += [u, w]
    return np.array(rows, float), np.array(rhs, float)

pixels = [(102, 80), (511, 95), (498, 402), (90, 380)]
for name, src in [("generic corners", [(0, 0), (4, 0), (4, 3), (0, 3)]), ("three collinear", [(0, 0), (2, 0), (4, 0), (0, 3)])]:
    D, r = corner_system(src, pixels)
    print(f"{name:16s} matrix {D.shape} rank {np.linalg.matrix_rank(D)}")
`}</Code>
      <p>
        Read the output in four parts. The elimination ends in a row of zeros with pivots in columns 0 and 1 (counting from 0), so rank 2, matching <code>matrix_rank</code>. Every <M>{String.raw`\mathbf{x}_p + t\mathbf{v}`}</M> leaves a zero residual. The singular-matrix part is the surprise: an exactly zero pivot raises <code>LinAlgError</code>, but the rank-2 float matrix has a condition number near <M>{String.raw`10^{17}`}</M> and a rounding error can leave a tiny nonzero pivot, so <code>solve</code> returns numbers around <M>{String.raw`10^{15}`}</M> with a residual of order 1 and no warning at all. Last, four generic corners give rank 8, so a unique warp exists, and three collinear corners give rank 7, so none does.
      </p>
      <GoesWrong
        title="A singular-matrix error from degenerate data"
        symptom={<><code>LinAlgError: Singular matrix</code> when fitting a warp or a calibration from point pairs, but only on some images. On other degenerate inputs there is no error at all, just absurd output values.</>}
        cause={<>The chosen points are dependent (three on one line, or duplicated), so the columns of the system are dependent and the equations are redundant or inconsistent. Whether you get an exception depends on whether rounding leaves an exact zero pivot, so the error is not a reliable alarm.</>}
        fix={<>Check <code>np.linalg.matrix_rank</code> (or <code>cond</code>) before solving, reject or resample degenerate point sets, and use more points with least squares (<Link to="/course/07-least-squares#when-there-is-no-exact-answer">lesson 07</Link>). Read the error as &quot;these equations are redundant or inconsistent&quot;, not as a bug to silence.</>}
      />
      <InTheWild title="Calibration as the forward link" field="Vision">
        <p>
          Practical homography fitting uses more point pairs than the minimum of four. OpenCV's <code>cv2.findHomography</code> accepts any number of pairs and, with its default method, uses all of them in a least-squares fit that minimizes the back-projection error. With more equations than unknowns an exact solution usually does not exist, so the best fit of <Link to="/course/07-least-squares#when-there-is-no-exact-answer">lesson 07</Link> takes over. Its robust modes (RANSAC and others) fit random subsets of four pairs and discard collinear ones, which is the singular case above.
        </p>
      </InTheWild>

      <H3>LU: elimination saved as a matrix</H3>
      <p>
        Suppose the same camera setup gives you thousands of right-hand sides <M>{String.raw`\mathbf{b}`}</M> with one matrix <M>{String.raw`A`}</M>. Elimination on <M>{String.raw`[A \mid \mathbf{b}]`}</M> repeats all the work on <M>{String.raw`A`}</M> for every new <M>{String.raw`\mathbf{b}`}</M>. The fix is to record what elimination did to <M>{String.raw`A`}</M> instead of throwing it away. That record is the <Term id="lu-factorization">LU factorization</Term>: <M>{String.raw`A = LU`}</M>, where <M>{String.raw`U`}</M> is the triangular matrix elimination ends with and <M>{String.raw`L`}</M> holds the multipliers.
      </p>
      <Note kind="question" label="Predict first">
        <p>In the 3×3 example above, the multipliers were 2 (row 2 minus 2 times row 1), 4 (row 3 minus 4 times row 1) and 3 (row 3 minus 3 times the new row 2). Where would you put them in a lower triangular matrix with ones on the diagonal?</p>
      </Note>
      <p>
        Each multiplier goes in the position it eliminated: 2 at row 2, column 1, 4 at row 3, column 1, and 3 at row 3, column 2. With the pivots in <M>{String.raw`U`}</M>:
      </p>
      <Math>{String.raw`\underbrace{\begin{bmatrix} 2 & 1 & 1 \\ 4 & 3 & 3 \\ 8 & 7 & 9 \end{bmatrix}}_{A} = \underbrace{\begin{bmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ 4 & 3 & 1 \end{bmatrix}}_{L}\underbrace{\begin{bmatrix} 2 & 1 & 1 \\ 0 & 1 & 1 \\ 0 & 0 & 2 \end{bmatrix}}_{U}`}</Math>
      <p>
        Check the third row of the product: <M>{String.raw`4(2, 1, 1) + 3(0, 1, 1) + 1(0, 0, 2) = (8, 7, 9)`}</M>. This is what <M>{String.raw`L`}</M> means: each row of <M>{String.raw`A`}</M> is rebuilt from the rows of <M>{String.raw`U`}</M>, using the multipliers as weights. Elimination subtracted those multiples to get <M>{String.raw`U`}</M>, and <M>{String.raw`L`}</M> adds them back. Turn on &quot;Show L and U&quot; in the stepper and press Step: the multiplier appears in <M>{String.raw`L`}</M> exactly as it is used, and the product <M>{String.raw`LU`}</M> equals <M>{String.raw`A`}</M> at every step. <b>Result.</b> <M>{String.raw`A = LU`}</M>, and the multipliers drop into <M>{String.raw`L`}</M> without mixing, so you can write <M>{String.raw`L`}</M> straight from your elimination record. <b>Intuition.</b> Each elimination step is a shear that is undone by the opposite shear, and the undoing steps compose into a lower triangular matrix whose entries are the multipliers themselves.
      </p>
      <p>
        With the factors saved, a new <M>{String.raw`\mathbf{b}`}</M> takes two cheap steps, since <M>{String.raw`A\mathbf{x} = L(U\mathbf{x}) = \mathbf{b}`}</M>. First solve <M>{String.raw`L\mathbf{c} = \mathbf{b}`}</M> from the top down (forward substitution): for <M>{String.raw`\mathbf{b} = (7, 19, 49)`}</M> that gives <M>{String.raw`c_1 = 7`}</M>, <M>{String.raw`c_2 = 19 - 2\cdot 7 = 5`}</M>, <M>{String.raw`c_3 = 49 - 4\cdot 7 - 3\cdot 5 = 6`}</M>, the right-hand column of the elimination above. Then solve <M>{String.raw`U\mathbf{x} = \mathbf{c}`}</M> by back-substitution and get <M>{String.raw`(1, 2, 3)`}</M>. Factoring costs about <M>{String.raw`n^3/3`}</M> multiply-adds, and each triangular solve costs about <M>{String.raw`n^2/2`}</M>, so about <M>{String.raw`n^2`}</M> for the pair. For <M>{String.raw`n = 500`}</M> that is about <M>{String.raw`4\times 10^7`}</M> for the factor and <M>{String.raw`2.5\times 10^5`}</M> per right-hand side: after the first, a new <M>{String.raw`\mathbf{b}`}</M> costs well under 1% of a fresh solve. The determinant also comes free as the product of the diagonal of <M>{String.raw`U`}</M>, with a sign flip per row swap (<Link to="/course/03-determinant#products-and-how-to-compute-it">lesson 03</Link>): here <M>{String.raw`2\cdot 1\cdot 2 = 4`}</M>.
      </p>
      <Math>{String.raw`A = LU \qquad\text{(with row swaps: } PA = LU\text{)}`}</Math>
      <p>
        When rows are swapped, the swaps are recorded in a permutation matrix <M>{String.raw`P`}</M>. SciPy's <code>scipy.linalg.lu</code> returns <code>P, L, U</code> with <M>{String.raw`A = PLU`}</M>, so its <code>P</code> is the transpose of the <M>{String.raw`P`}</M> in <M>{String.raw`PA = LU`}</M>. SciPy always swaps the largest entry up, so for our example it swaps even though no zero appears, and its <code>L</code> and <code>U</code> differ from the hand ones. The code builds the hand factors with a no-swap loop, then calls SciPy and times the saving, with float64 data.
      </p>
      <Code lang="python" file="lu_factor_solve.py">{String.raw`
import time
import numpy as np
from scipy.linalg import lu, lu_factor, lu_solve

A = np.array([[2.0, 1.0, 1.0], [4.0, 3.0, 3.0], [8.0, 7.0, 9.0]])
n = 3
L, U = np.eye(n), A.copy()
for col in range(n - 1):                          # elimination without swaps, recording the multipliers
    for r in range(col + 1, n):
        L[r, col] = U[r, col] / U[col, col]
        U[r] -= L[r, col] * U[col]
print("L =\n", L, "\nU =\n", U)
print("A == L U:", np.allclose(A, L @ U), "  det A =", round(np.linalg.det(A), 6), "  prod(diag U) =", np.prod(np.diag(U)))

P, L2, U2 = lu(A)                                 # SciPy swaps the largest entry up: A = P L U
print("SciPy swapped rows:", not np.allclose(P, np.eye(n)), "  A == P L U:", np.allclose(A, P @ L2 @ U2))

rng = np.random.default_rng(0)
n, k = 500, 300
A = rng.normal(size=(n, n))
B = rng.normal(size=(n, k))                       # k right-hand sides, one per column
t0 = time.perf_counter()
X1 = np.column_stack([np.linalg.solve(A, B[:, i]) for i in range(k)])    # re-eliminates for every b
t1 = time.perf_counter()
lu_piv = lu_factor(A)                                                    # factor once
X2 = np.column_stack([lu_solve(lu_piv, B[:, i]) for i in range(k)])      # then two triangular solves each
t2 = time.perf_counter()
print(f"solve x{k}: {t1 - t0:.2f} s   lu_factor + lu_solve x{k}: {t2 - t1:.2f} s")
print("same answers:", np.allclose(X1, X2), " max residual", np.abs(A @ X2 - B).max())
`}</Code>
      <p>
        The hand loop reproduces the matrices above and confirms the determinant 4. The timing line depends on your machine, but <code>lu_solve</code> should come out roughly an order of magnitude or more faster than calling <code>solve</code> every time, with identical answers. You can also pass all the right-hand sides to <code>lu_solve</code> as the columns of one matrix, which is faster still.
      </p>

      <FurtherReading
        items={[
          { title: 'MIT 18.06 Linear Algebra (Spring 2010), lecture 2: Elimination with matrices', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-2-elimination-with-matrices/', why: 'Gilbert Strang does exactly this lesson’s elimination by hand, with the row and column pictures; lecture 4 on OCW (Factorization into A = LU) continues with L.' },
          { title: 'Essence of linear algebra, chapter 7: Inverse matrices, column space and null space (3Blue1Brown, 2016)', href: 'https://www.3blue1brown.com/lessons/inverse-matrices', why: 'The grid-movie-backwards picture of the inverse, and when a system has zero, one or many solutions.' },
          { title: 'Numerical Linear Algebra, Trefethen and Bau (SIAM, 1997), lecture 20: Gaussian Elimination', href: 'https://doi.org/10.1137/1.9780898719574', why: 'How LU is computed in practice, and why unpivoted elimination is unsafe; read after lesson 17.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>Call <code>np.linalg.solve(A, b)</code> instead of <code>inv(A) @ b</code>, and when you have many right-hand sides for one matrix, call <code>lu_factor</code> once and <code>lu_solve</code> for each. Before you trust a solve on data you did not construct, print <code>matrix_rank(A)</code> and <code>cond(A)</code> and the residual <code>A @ x - b</code>. Read a singular-matrix error as &quot;these equations are redundant or inconsistent&quot;, not as a bug to silence, and prefer more data with least squares to the bare minimum number of points.</p>
      </Note>

      <Checks>
        <Check q={<>A 3×3 system has a unique solution for one right-hand side <M>{String.raw`\mathbf{b}_1`}</M> but no solution for another, <M>{String.raw`\mathbf{b}_2`}</M>. Is that possible? Argue from the columns.</>}>
          <p>No. A unique solution for <M>{String.raw`\mathbf{b}_1`}</M> means the null space holds only <M>{String.raw`\mathbf{0}`}</M>: a null vector <M>{String.raw`\mathbf{v} \ne \mathbf{0}`}</M> would give a second solution <M>{String.raw`\mathbf{x} + \mathbf{v}`}</M>. No null vector means the three columns are independent, so there are 3 pivots, the rank is 3 and <M>{String.raw`\det A \ne 0`}</M>. Three independent columns in 3D span all of 3D, so every <M>{String.raw`\mathbf{b}`}</M>, including <M>{String.raw`\mathbf{b}_2`}</M>, is reachable, in exactly one way.</p>
        </Check>
        <Check q={<>After elimination, a 3×4 system has pivots in columns 1, 2 and 4. How many free variables does it have, and what shape is the solution set when a solution exists?</>}>
          <p>There are 4 columns and 3 pivots, so column 3 is free and <M>{String.raw`n - r = 4 - 3 = 1`}</M> variable can be chosen freely. The rank equals the number of rows, so there is no row of the form <M>{String.raw`0 = c`}</M> and a solution always exists. The solution set is <M>{String.raw`\mathbf{x}_p + t\mathbf{v}`}</M>: a line in <M>{String.raw`\mathbb{R}^4`}</M>, a shifted copy of the one-dimensional null space.</p>
        </Check>
        <Check q={<>You must solve <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> for 10,000 different <M>{String.raw`\mathbf{b}`}</M> with the same 500×500 matrix <M>{String.raw`A`}</M>. What do you do, and why not compute <M>{String.raw`A^{-1}`}</M>?</>}>
          <p>Factor once with <code>lu_factor(A)</code>, about <M>{String.raw`500^3/3 \approx 4\times 10^7`}</M> multiply-adds, then call <code>lu_solve</code> for each <M>{String.raw`\mathbf{b}`}</M> at about <M>{String.raw`500^2 = 2.5\times 10^5`}</M> each, so about <M>{String.raw`2.5\times 10^9`}</M> in total against about <M>{String.raw`4\times 10^{11}`}</M> for 10,000 fresh solves. Computing <M>{String.raw`A^{-1}`}</M> costs about as much as the factorization several times over, and applying it costs the same <M>{String.raw`n^2`}</M> per right-hand side as the two triangular solves, so it saves nothing. It is also less accurate when <M>{String.raw`A`}</M> is close to singular, as the Hilbert example showed.</p>
        </Check>
      </Checks>
    </div>
  )
}
