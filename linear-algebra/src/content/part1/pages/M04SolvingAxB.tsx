import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Sym, Table, Term } from '../../../components'
import { elimNb, inverseNb, luNb, solveNb } from '../notebooks/m04'
import { EliminationStepper } from '../widgets/m04/EliminationStepper'
import { RowColumnPicture } from '../widgets/m04/RowColumnPicture'
import '../styles/m04.css'

export default function M04SolvingAxB() {
  return (
    <div className="m04">
      <Refresher>
        <ul>
          <li>From <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>: <M>{String.raw`A\mathbf{x}`}</M> is a combination of the columns of <M>{String.raw`A`}</M>, so solving means finding the weights.</li>
          <li>From <Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>: a product applies its right factor first.</li>
          <li>From <Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>: a nonzero determinant means the map squashes nothing, and zero means different inputs share one output.</li>
        </ul>
      </Refresher>

      <p>
        You click the four corners of a shelf face in a photo, and you know where they sit on the shelf plane. Somewhere there is a matrix that maps one to the other, and you want it: I know what a map did, so which input produced it? As an equation it is <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M>: the matrix and the output are known, the input is not. This lesson asks when such an input exists, how many there are, and how a computer finds it.
      </p>

      <H3>Which input lands on b?</H3>
      <p>
        Take a system small enough to do by hand: <M>{String.raw`A = \begin{bmatrix} 2 & -1 \\ 1 & 2 \end{bmatrix}`}</M> and <M>{String.raw`\mathbf{b} = (3, 4)`}</M>. We want <M>{String.raw`\mathbf{x} = (x_1, x_2)`}</M> with <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M>. This one equation can be read two ways.
      </p>
      <h4>The row picture: lines that cross</h4>
      <p>
        Read the matrix a row at a time and you get two ordinary equations, <M>{String.raw`2x_1 - x_2 = 3`}</M> and <M>{String.raw`x_1 + 2x_2 = 4`}</M>. Each is a straight line in the <M>{String.raw`(x_1, x_2)`}</M> plane, and a solution is a point on both. They cross at <M>{String.raw`(2, 1)`}</M>: <M>{String.raw`2\cdot 2 - 1 = 3`}</M> and <M>{String.raw`2 + 2\cdot 1 = 4`}</M>.
      </p>
      <h4>The column picture: a recipe</h4>
      <p>
        Read it a column at a time, as in <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>. The columns are <Sym c="a">a1</Sym> = (2, 1) and <Sym c="b">a2</Sym> = (−1, 2), and the target is <Sym c="c">b</Sym> = (3, 4).
      </p>
      <Math>{String.raw`\cd{x_1}\,\ca{\mathbf{a}_1} + \cd{x_2}\,\cb{\mathbf{a}_2} = \cc{\mathbf{b}}, \qquad \cd{2}\begin{bmatrix} 2 \\ 1 \end{bmatrix} + \cd{1}\begin{bmatrix} -1 \\ 2 \end{bmatrix} = \begin{bmatrix} 3 \\ 4 \end{bmatrix}`}</Math>
      <p>
        In words: walk <Sym c="d">x1</Sym> steps along the first column, then <Sym c="d">x2</Sym> steps along the second, and you must land on <Sym c="c">b</Sym>. The same (2, 1) appears, now as a recipe.
      </p>
      <KeyIdea
        id="solving-finds-the-recipe"
        breaks={<>There may be no recipe, or many (the idea after next). And with noisy data you do not want an exact recipe but the best approximate one, which is least squares (<Link to="/course/07-least-squares#when-there-is-no-exact-answer">lesson 07</Link>).</>}
      >
        <p>Ax = b asks for <b>the recipe of columns that builds b</b>. The matrix is a map and b is an output we saw, so solving means running the map backwards: which input landed on b?</p>
      </KeyIdea>
      <KeyIdea
        id="lines-cross-columns-combine"
        breaks={<>Past three unknowns you cannot draw the hyperplanes the equations become, but the column picture still reads in words: a recipe of columns.</>}
      >
        <p>One system has two pictures: <b>the rows are lines that cross, and the columns are a recipe</b>. The crossing point and the recipe weights are the same numbers.</p>
      </KeyIdea>
      <PyStep nb={solveNb} id="which">
        <p>Guess first: what weights does <code>solve</code> return, and what should <code>x1 a1 + x2 a2</code> rebuild? Then edit <code>b</code>, run again, and watch the widget below follow.</p>
      </PyStep>
      <p>
        The residual <M>{String.raw`A\mathbf{x} - \mathbf{b}`}</M> is what is left when you plug the answer back in: about <M>{String.raw`10^{-16}`}</M> on general data, which is rounding, so compare floats with <code>np.allclose</code>, never <code>==</code>. The same question runs lesson 02&apos;s colour conversion backwards: a camera hands you (Y, Cb, Cr), so which (R, G, B) pixel produced it? That is <M>{String.raw`K\mathbf{x} = \mathbf{b}`}</M> with lesson 02&apos;s matrix <M>{String.raw`K`}</M>.
      </p>
      <PyStep nb={solveNb} id="ycbcr">
        <p>Guess first: which pixel comes back for the orange label?</p>
      </PyStep>

      <h4>How many answers can there be?</h4>
      <p>
        Two lines in a plane do one of three things: cross at one point, run parallel and never meet, or lie on top of each other. They cannot meet at exactly two points, because a straight line is fixed by any two of its points. So a linear system has <b>one solution, none, or infinitely many</b>, and nothing in between.
      </p>
      <Note kind="question" label="Predict first">
        <p>Take a square matrix with <M>{String.raw`\det A \ne 0`}</M>. How many solutions does <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> have, for every possible <M>{String.raw`\mathbf{b}`}</M>? Think about what a nonzero determinant says the map does to the plane (<Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>).</p>
      </Note>
      <p>
        Exactly one, for every <M>{String.raw`\mathbf{b}`}</M>: nothing is squashed, so no two inputs share an output, and the columns span the plane, so every output is reached.
      </p>
      <KeyIdea
        id="one-none-or-infinite"
        breaks={<>Nearly parallel lines technically cross once, but the crossing jumps wildly when the data moves a little. That fragility is the condition number of <Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link>.</>}
      >
        <p>A linear system has <b>one, none or infinitely many solutions, never exactly two</b>. The count is decided by two questions: does the map squash (determinant zero), and does b lie in the set the columns can reach?</p>
      </KeyIdea>
      <p>
        Press Play to slide the second column toward the first: the determinant falls to zero and the lines turn parallel. Drag <Sym c="c">b</Sym> onto the grey band the columns span and the lines merge.
      </p>
      <RowColumnPicture follow={{ nb: solveNb, name: 'b' }} />
      <h4>Running example: shelf counting, four corners to a homography</h4>
      <p>
        A homography is the 3×3 matrix that warps the shelf plane into the photo, with 8 free numbers (9 entries, defined up to scale). Each corner gives two linear equations, so four corners give an 8×8 system with a unique answer exactly when that matrix is invertible. Three corners on one line make the equations dependent (section 4).
      </p>
      <InTheWild title="Fitting a warp from point pairs" field="Vision">
        <p>
          OpenCV&apos;s <code>cv2.getAffineTransform</code> takes three pairs of points and returns the 2×3 affine matrix, and <code>cv2.getPerspectiveTransform</code> takes four pairs and returns the 3×3 perspective matrix. Each builds a linear system like the one above (6 equations for 6 unknowns, and 8 for 8) and solves it. The perspective version&apos;s <code>solveMethod</code> defaults to LU decomposition, the last section of this lesson.
        </p>
      </InTheWild>
      <ExplainBack prompt={<>Why can a linear system never have exactly two solutions? Answer in two sentences, without a formula.</>}>
        <p>Two different solutions are two different points that both sit on every equation&apos;s line (or plane). A straight line through two points contains the whole line between and beyond them, so every point of it is a solution too, and two answers force infinitely many.</p>
      </ExplainBack>

      <H3>The inverse undoes the map</H3>
      <p>
        If <M>{String.raw`A`}</M> moves the grid, can we run the movie backwards? Yes, exactly when no two inputs share an output. The matrix that does it is the <Term id="inverse">inverse</Term>, <M>{String.raw`A^{-1}`}</M>, with <M>{String.raw`A^{-1}A = I`}</M>: apply <M>{String.raw`A`}</M>, then <M>{String.raw`A^{-1}`}</M>, and every point returns home. So <M>{String.raw`\mathbf{x} = A^{-1}\mathbf{b}`}</M>.
      </p>
      <p>
        A map that squashes the plane onto a line has no inverse: afterwards you cannot tell which of many inputs you started from. By <Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>, the inverse exists exactly when <M>{String.raw`\det A \ne 0`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>For a 2×2 matrix with entries <M>{String.raw`a, b, c, d`}</M>, the map scales area by <M>{String.raw`ad - bc`}</M>. Undoing it must scale area by the reciprocal. What factor must appear in front of the inverse?</p>
      </Note>
      <p>
        It must be <M>{String.raw`1/(ad - bc)`}</M>, and that is what the formula shows, with a hand check on our matrix, where <M>{String.raw`ad - bc = 5`}</M>:
      </p>
      <Math>{String.raw`\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1} = \frac{1}{ad-bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}, \qquad \begin{bmatrix} 2 & -1 \\ 1 & 2 \end{bmatrix}^{-1} = \frac15\begin{bmatrix} 2 & 1 \\ -1 & 2 \end{bmatrix}`}</Math>
      <p>
        In words: swap the diagonal, negate the off-diagonal, and scale by the reciprocal of the area factor. On <M>{String.raw`\mathbf{b} = (3, 4)`}</M> it gives <M>{String.raw`\frac15(10, 5) = (2, 1)`}</M>, as before. When <M>{String.raw`ad - bc = 0`}</M> the division is impossible, which is the formula&apos;s way of saying the map is flat.
      </p>
      <p>
        Now a product. You put on socks, then shoes, and you undo it by taking off the shoes first. A product applies its right factor first (<Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>), so its inverse undoes the left factor first: <M>{String.raw`(AB)^{-1} = B^{-1}A^{-1}`}</M>. Area factors multiply on the way in and divide on the way out.
      </p>
      <KeyIdea
        id="inverse-undoes-the-map"
        breaks={<>Knowing the inverse exists does not mean you should compute it. To solve a system, call <code>solve</code>: it is less work and more accurate (below).</>}
      >
        <p>The inverse <b>plays the map backwards, and exists exactly when nothing is squashed</b>. The inverse of a product undoes the steps in reverse order, and its area factor is the reciprocal 1/det.</p>
      </KeyIdea>
      <PyStep nb={inverseNb} id="undo">
        <p>Guess first: with a stretch <code>S</code> and a shear <code>H</code>, which of <code>H⁻¹S⁻¹</code> and <code>S⁻¹H⁻¹</code> equals <code>(SH)⁻¹</code>?</p>
      </PyStep>
      <p>
        The engineering rule is <b>solve the system, do not form the inverse</b>. The inverse of a nearly flat matrix has enormous entries that amplify rounding error, and forming it costs more. <code>np.linalg.solve(A, b)</code> eliminates directly (next section). The standard test is the 12×12 Hilbert matrix, with entries <M>{String.raw`1/(i + j + 1)`}</M>, which is nearly singular.
      </p>
      <GoesWrong
        title="An explicit inverse that loses the answer"
        symptom={<><code>inv(A) @ b</code> returns an answer that does not satisfy the equations, or huge values that a later step turns into <code>inf</code> or NaN, while <code>solve(A, b)</code> stays sane.</>}
        cause={<>For a nearly singular <code>A</code> the explicit inverse amplifies rounding error, and forming it costs several times more than solving once.</>}
        fix={<>Call <code>solve</code>, print the residual <code>A @ x - b</code> and <code>np.linalg.cond(A)</code>, and treat a huge condition number as a modelling problem, not a numerical one (<Link to="/course/17-numerics#never-invert-explicitly">lesson 17</Link>).</>}
      />
      <PyStep nb={inverseNb} id="bug">
        <p>This cell has a bug and NumPy raises nothing. Guess first: will the residual of <code>inv(M) @ b</code> be near 1e-16, like a healthy solve?</p>
      </PyStep>

      <H3>Elimination, pivots and rank</H3>
      <p>
        How does <code>solve</code> find <M>{String.raw`\mathbf{x}`}</M>? It does what you do on paper: <Term id="elimination">elimination</Term>. For <M>{String.raw`2x_1 + x_2 = 5`}</M> and <M>{String.raw`x_1 + 3x_2 = 10`}</M>, subtract half of the first equation from the second to get <M>{String.raw`2.5x_2 = 7.5`}</M>, so <M>{String.raw`x_2 = 3`}</M>, and then <M>{String.raw`x_1 = 1`}</M>.
      </p>
      <p>
        Why is that allowed? Replacing an equation by itself minus a multiple of another pivots its line about the crossing point. <Hi>The crossing does not move, because it satisfies both equations, so it satisfies any combination of them.</Hi> In matrix terms it multiplies both sides by a shear <M>{String.raw`E = \begin{bmatrix} 1 & 0 \\ -\tfrac12 & 1 \end{bmatrix}`}</M> (<Link to="/course/03-determinant#idea-shears-keep-area">lesson 03</Link>), which can be undone.
      </p>
      <KeyIdea
        id="elimination-keeps-the-crossing"
        breaks={<>If a pivot is tiny, dividing by it amplifies rounding error, so real code swaps the largest entry up first (partial pivoting).</>}
      >
        <p>Each row operation is a reversible shear of the equations, so <b>elimination moves the lines but never the crossing</b>. Repeat until the system is triangular (zeros below the diagonal), then <Term id="back-substitution">back-substitute</Term> from the last unknown up.</p>
      </KeyIdea>
      <p>
        The 3×3 rows are <M>{String.raw`(2, 1, 1 \mid 7)`}</M>, <M>{String.raw`(4, 3, 3 \mid 19)`}</M> and <M>{String.raw`(8, 7, 9 \mid 49)`}</M>, where the last number is <M>{String.raw`\mathbf{b}`}</M>. Clear the first column, then the second:
      </p>
      <Math>{String.raw`\begin{aligned}
R_2 &\leftarrow R_2 - 2R_1: & (0, 1, 1 \mid 5) \\
R_3 &\leftarrow R_3 - 4R_1: & (0, 3, 5 \mid 21) \\
R_3 &\leftarrow R_3 - 3R_2: & (0, 0, 2 \mid 6)
\end{aligned}`}</Math>
      <p>
        Back-substitute: <M>{String.raw`x_3 = 3`}</M>, then <M>{String.raw`x_2 = 2`}</M>, then <M>{String.raw`x_1 = 1`}</M>. The leading entries 2, 1 and 2 are the <Term id="pivot">pivots</Term>. The widget replays this system and four others one row operation at a time: in the 2×2 system the lines pivot while the green solution point never moves.
      </p>
      <EliminationStepper />
      <PyStep nb={elimNb} id="eliminate">
        <p>Guess first: which multipliers will the loop record, and what will the diagonal of the triangular matrix be?</p>
      </PyStep>
      <h4>Pivots count the new directions</h4>
      <p>
        Now a matrix with a wasted arrow: <M>{String.raw`\begin{bmatrix} 1 & 1 & 2 \\ 2 & 3 & 5 \\ 3 & 4 & 7 \end{bmatrix}`}</M>, whose third column is the sum of the first two. Eliminate, and rows 2 and 3 both become <M>{String.raw`(0, 1, 1)`}</M>, so one is wiped to zeros and column 3 never gets a pivot (try the &quot;rank 2&quot; systems in the widget).
      </p>
      <KeyIdea
        id="pivots-count-new-directions"
        breaks={<>In floating point a pivot of <M>{String.raw`10^{-17}`}</M> is a zero in disguise, so <code>np.linalg.matrix_rank</code> does not count pivots: it counts singular values above a tolerance (<Link to="/course/12a-svd">lesson 12A</Link>).</>}
      >
        <p>A pivot column <b>brings a direction the earlier columns could not make</b>; a <Term id="free-column">free column</Term> is a wasted arrow. The <Term id="rank">rank</Term> is the number of pivots, which is the dimension of everything the map can reach.</p>
      </KeyIdea>
      <Math>{String.raw`r = \#\text{pivots} = \text{number of independent columns} = \dim(\text{outputs the map can reach})`}</Math>
      <p>
        In words: rank 2 in a 3×3 matrix means the outputs form a flat sheet. For a square matrix, <M>{String.raw`\det A \ne 0`}</M> says the same as <M>{String.raw`r = n`}</M>, since the determinant is the product of the pivots up to sign (<Link to="/course/03-determinant#products-and-how-to-compute-it">lesson 03</Link>).
      </p>
      <InTheWild title="Implicit time stepping" field="Physics simulation">
        <p>
          &quot;Large Steps in Cloth Simulation&quot; (Baraff and Witkin, SIGGRAPH 1998) made big time steps stable with implicit integration: each step solves a large sparse linear system for the next velocities, this lesson&apos;s question at scale.
        </p>
      </InTheWild>

      <H3>No solution or infinitely many</H3>
      <p>
        Take <M>{String.raw`A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}`}</M>: the second column is twice the first, so every output lies on the line through <M>{String.raw`(1, 2)`}</M>. For <M>{String.raw`\mathbf{b} = (3, 6)`}</M>, on that line, the equations <M>{String.raw`x_1 + 2x_2 = 3`}</M> and <M>{String.raw`2x_1 + 4x_2 = 6`}</M> are the same line twice, so every point on it works, such as <M>{String.raw`(3, 0)`}</M> and <M>{String.raw`(1, 1)`}</M>. With <M>{String.raw`\mathbf{b} = (3, 7)`}</M>, off the line, subtracting twice the first equation from the second gives <M>{String.raw`0 = 1`}</M>: no point works.
      </p>
      <p>
        Elimination exposes both cases mechanically. A row that reduces to <M>{String.raw`0 = c`}</M> with <M>{String.raw`c \ne 0`}</M> means no solution. Rows that reduce to <M>{String.raw`0 = 0`}</M> are redundant and leave <M>{String.raw`n - r`}</M> free variables, one per free column. The last two stepper systems show both.
      </p>
      <Note kind="question" label="Predict first">
        <p>Three equations in two unknowns are three lines in a plane. Two equations in three unknowns are two planes in space. Which usually has no solution, and which usually has a whole line of them?</p>
      </Note>
      <p>
        Three generic lines share no point; two planes meet along a line. The rank <M>{String.raw`r`}</M> of an <M>{String.raw`m \times n`}</M> matrix decides the &quot;usually&quot;:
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
      <p>
        When there are infinitely many solutions they are not scattered: they form a flat family. <Hi>Every solution is one particular solution plus an input the map crushes to zero.</Hi>
      </p>
      <KeyIdea
        id="solutions-are-a-shifted-null-space"
        breaks={<>The set of all vanishing inputs gets its name, the null space, and its full picture in <Link to="/course/05a-column-and-null-space#null-space-every-input-that-vanishes">lesson 05A</Link>.</>}
      >
        <p>If <Sym c="d">xp</Sym> is one solution and <Sym c="e">v</Sym> is an input the map crushes to zero, then <b>every solution is xp plus something that vanishes</b>: a copy of the vanishing directions, shifted away from the origin. A free column is what gives you such a <Sym c="e">v</Sym>.</p>
      </KeyIdea>
      <Math>{String.raw`\cd{\mathbf{x}} = \cd{\mathbf{x}_p} + t\,\ce{\mathbf{v}}, \qquad A\cd{\mathbf{x}_p} = \cc{\mathbf{b}}, \quad A\ce{\mathbf{v}} = \mathbf{0}`}</Math>
      <p>
        In words: start at one answer and slide in any direction the map ignores, by any amount <M>{String.raw`t`}</M>; the output never changes.
      </p>
      <Algebra title="why xp + t v is every solution" kind="derivation">
        <Math>{String.raw`A(\mathbf{x}_p + t\mathbf{v}) = A\mathbf{x}_p + t\,A\mathbf{v} = \mathbf{b} + t\,\mathbf{0} = \mathbf{b}`}</Math>
        <p>So every <M>{String.raw`\mathbf{x}_p + t\mathbf{v}`}</M> is a solution: the map ignores the <M>{String.raw`\mathbf{v}`}</M> part.</p>
        <Math>{String.raw`A(\mathbf{x} - \mathbf{x}_p) = A\mathbf{x} - A\mathbf{x}_p = \mathbf{b} - \mathbf{b} = \mathbf{0}`}</Math>
        <p>Run it backwards: if <M>{String.raw`\mathbf{x}`}</M> is any other solution, the difference <M>{String.raw`\mathbf{x} - \mathbf{x}_p`}</M> is killed by <M>{String.raw`A`}</M>, so it is a vanishing input.</p>
      </Algebra>
      <p>
        For the rank-2 matrix with <M>{String.raw`\mathbf{b} = (3, 8, 11)`}</M>, set the free variable <M>{String.raw`x_3 = t`}</M>. The second row gives <M>{String.raw`x_2 = 2 - t`}</M> and the first gives <M>{String.raw`x_1 = 1 - t`}</M>, so <M>{String.raw`\mathbf{x} = (1, 2, 0) + t(-1, -1, 1)`}</M>.
      </p>
      <PyStep nb={elimNb} id="rank">
        <p>Guess first: which columns hold pivots, and what is <code>R @ (xp + t v)</code> for any <code>t</code>?</p>
      </PyStep>
      <p>
        Now the failure. If <M>{String.raw`\mathbf{b}`}</M> is off the reachable sheet, no recipe exists, yet a numerical library still has to answer. With <M>{String.raw`\mathbf{b} = (3, 8, 12)`}</M> on this rank-2 matrix, <code>solve</code> returns numbers around <M>{String.raw`10^{15}`}</M> with no warning, on a laptop as in this page: rounding left a tiny nonzero pivot where a zero belongs. Desktop NumPy raises <code>LinAlgError: Singular matrix</code> only when elimination meets an exact zero pivot (this browser build returns NaN instead), so the error is luck, not a check.
      </p>
      <GoesWrong
        title="A singular-matrix error from degenerate data"
        symptom={<><code>LinAlgError: Singular matrix</code> when fitting a warp or a calibration from point pairs, but only on some images. On other degenerate inputs there is no error at all, just NaN or absurd values.</>}
        cause={<>The chosen points are dependent (three on one line, or duplicated), so the equations are redundant or inconsistent. Whether you get an exception depends on rounding, so the error is not a reliable alarm.</>}
        fix={<>Check <code>np.linalg.matrix_rank</code> (or <code>cond</code>) before solving, reject or resample degenerate point sets, and use more points with least squares (<Link to="/course/07-least-squares#when-there-is-no-exact-answer">lesson 07</Link>).</>}
      />
      <PyStep nb={elimNb} id="bug">
        <p>This cell has a bug. Guess first: with three corners on one line, what rank will the 8×8 corner matrix have?</p>
      </PyStep>
      <InTheWild title="Calibration as the forward link" field="Vision">
        <p>
          OpenCV&apos;s <code>cv2.findHomography</code> accepts any number of pairs and, by default, fits all of them by least squares. With more equations than unknowns an exact solution usually does not exist, so the best fit of <Link to="/course/07-least-squares#when-there-is-no-exact-answer">lesson 07</Link> takes over. Its RANSAC mode fits random subsets of four pairs and discards collinear ones, the singular case above.
        </p>
      </InTheWild>
      <ExplainBack prompt={<>Why are all the solutions of a system one particular solution plus the inputs that vanish? Answer in two sentences, without a formula.</>}>
        <p>Moving from one solution to another leaves the output at b, so the change in the input contributed nothing: it is an input the map crushes to zero. Conversely, adding any such input to a solution changes nothing.</p>
      </ExplainBack>

      <H3>LU: elimination saved as a matrix</H3>
      <p>
        One camera setup can give thousands of right-hand sides <M>{String.raw`\mathbf{b}`}</M> for one matrix <M>{String.raw`A`}</M>, and elimination on <M>{String.raw`[A \mid \mathbf{b}]`}</M> repeats all the work on <M>{String.raw`A`}</M> each time. So record what elimination did. That record is the <Term id="lu-factorization">LU factorization</Term>: <M>{String.raw`A = LU`}</M>, where <M>{String.raw`U`}</M> is the triangular matrix elimination ends with and <M>{String.raw`L`}</M> holds the multipliers.
      </p>
      <Note kind="question" label="Predict first">
        <p>In the 3×3 example the multipliers were 2 (row 2 minus 2 times row 1), 4 (row 3 minus 4 times row 1) and 3 (row 3 minus 3 times the new row 2). Where would you put them in a lower triangular matrix with ones on the diagonal?</p>
      </Note>
      <p>
        Each multiplier goes in the position it cleared: 2 at row 2 column 1, 4 at row 3 column 1, 3 at row 3 column 2.
      </p>
      <Math>{String.raw`\underbrace{\begin{bmatrix} 2 & 1 & 1 \\ 4 & 3 & 3 \\ 8 & 7 & 9 \end{bmatrix}}_{A} = \underbrace{\begin{bmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ 4 & 3 & 1 \end{bmatrix}}_{L}\underbrace{\begin{bmatrix} 2 & 1 & 1 \\ 0 & 1 & 1 \\ 0 & 0 & 2 \end{bmatrix}}_{U}`}</Math>
      <p>
        In words: each row of <M>{String.raw`A`}</M> is rebuilt from the rows of <M>{String.raw`U`}</M> using the multipliers as weights. Row 3 is <M>{String.raw`4(2, 1, 1) + 3(0, 1, 1) + 1(0, 0, 2) = (8, 7, 9)`}</M>. Elimination subtracted those multiples, and <M>{String.raw`L`}</M> adds them back (turn on &quot;Show L and U&quot; in the stepper).
      </p>
      <KeyIdea
        id="lu-is-saved-elimination"
        breaks={<>With row swaps it becomes <M>{String.raw`PA = LU`}</M>, and the LU of a nearly singular matrix is still only as good as its condition number allows.</>}
      >
        <p><b>LU is elimination written down once</b>: U is where elimination ends, and L is the undo record of its multipliers. A new b then costs two cheap triangular sweeps instead of a fresh elimination.</p>
      </KeyIdea>
      <p>
        With the factors saved, <M>{String.raw`A\mathbf{x} = L(U\mathbf{x}) = \mathbf{b}`}</M> splits in two. First solve <M>{String.raw`L\mathbf{c} = \mathbf{b}`}</M> from the top down (forward substitution): for <M>{String.raw`\mathbf{b} = (7, 19, 49)`}</M> that gives <M>{String.raw`\mathbf{c} = (7, 5, 6)`}</M>, the right-hand column of the elimination above. Then back-substitution on <M>{String.raw`U\mathbf{x} = \mathbf{c}`}</M> gives <M>{String.raw`(1, 2, 3)`}</M>. The determinant is the product of the diagonal of <M>{String.raw`U`}</M>, up to a sign per row swap: <M>{String.raw`2\cdot 1\cdot 2 = 4`}</M>.
      </p>
      <PyStep nb={luNb} id="lu">
        <p>Guess first: will <code>L @ U</code> rebuild <code>A</code> exactly, and what is the product of the pivots?</p>
      </PyStep>
      <p>
        Factoring costs about <M>{String.raw`n^3/3`}</M> multiply-adds and each sweep about <M>{String.raw`n^2`}</M>, so for <M>{String.raw`n = 500`}</M> a new <M>{String.raw`\mathbf{b}`}</M> costs well under 1% of a fresh solve. Row swaps go into a permutation matrix <M>{String.raw`P`}</M>: SciPy&apos;s <code>scipy.linalg.lu</code> returns <M>{String.raw`A = PLU`}</M>, and <code>lu_factor</code> with <code>lu_solve</code> is the pair for a real project (this page has no SciPy). NumPy&apos;s <code>solve</code> factors once when you pass many right-hand sides as columns.
      </p>
      <PyStep nb={luNb} id="reuse">
        <p>Guess first: is one <code>solve(A, B)</code> with 100 columns faster than 100 separate calls, and by roughly how much?</p>
      </PyStep>
      <PaperWrites
        paper="Kingma and Dhariwal, Glow: Generative Flow with Invertible 1×1 Convolutions (NeurIPS 2018)"
        href="https://arxiv.org/abs/1807.03039"
        tex={String.raw`\mathbf{W} = \mathbf{P}\mathbf{L}(\mathbf{U} + \operatorname{diag}(\mathbf{s})), \qquad \log|\det(\mathbf{W})| = \operatorname{sum}(\log|\mathbf{s}|)`}
        where="Section 3.2, eqs. (10) and (11)"
      >
        <p>The paper says the determinant cost &quot;can be reduced from O(c^3) to O(c) by parameterizing W directly in its LU decomposition&quot;. Decoded:</p>
        <ul>
          <li><M>{String.raw`\mathbf{W}`}</M> is a <M>{String.raw`c\times c`}</M> matrix (<M>{String.raw`c`}</M> channels), applied at every pixel by a 1×1 convolution. The flow needs its log-determinant (<Link to="/course/03-determinant">lesson 03</Link>).</li>
          <li><M>{String.raw`\mathbf{P}\mathbf{L}(\mathbf{U} + \operatorname{diag}(\mathbf{s}))`}</M> is this lesson&apos;s LU with row swaps: <M>{String.raw`\mathbf{L}`}</M> holds multipliers with ones on the diagonal, <M>{String.raw`\mathbf{P}`}</M> records the swaps, and <M>{String.raw`\mathbf{s}`}</M> holds the pivots on the diagonal.</li>
          <li>Both <M>{String.raw`\mathbf{P}`}</M> (a reordering) and <M>{String.raw`\mathbf{L}`}</M> (ones on the diagonal) keep area, so <M>{String.raw`|\det| = 1`}</M> for them. A triangular matrix&apos;s area factor is the product of its diagonal (lesson 03), so <M>{String.raw`\log|\det\mathbf{W}| = \sum_i \log|s_i|`}</M>: a sum of <M>{String.raw`c`}</M> numbers. <M>{String.raw`\mathbf{W}`}</M> stays invertible while no <M>{String.raw`s_i`}</M> is zero, which is &quot;no zero pivot&quot;.</li>
                  </ul>
        <p>Notation clash: the paper&apos;s order <M>{String.raw`\mathbf{P}\mathbf{L}\mathbf{U}`}</M> matches SciPy&apos;s <M>{String.raw`A = PLU`}</M>, not the textbook <M>{String.raw`PA = LU`}</M>, and the paper&apos;s <M>{String.raw`\mathbf{U}`}</M> has zeros on its diagonal, unlike this lesson&apos;s.</p>
      </PaperWrites>

      <FurtherReading
        items={[
          { title: 'MIT 18.06 Linear Algebra (Spring 2010), lecture 2: Elimination with matrices', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-2-elimination-with-matrices/', why: 'Gilbert Strang does exactly this lesson’s elimination by hand, with the row and column pictures; lecture 4 on OCW (Factorization into A = LU) continues with L.' },
          { title: 'Essence of linear algebra, chapter 7: Inverse matrices, column space and null space (3Blue1Brown, 2016)', href: 'https://www.3blue1brown.com/lessons/inverse-matrices', why: 'The grid-movie-backwards picture of the inverse, and when a system has zero, one or many solutions.' },
          { title: 'Numerical Linear Algebra, Trefethen and Bau (SIAM, 1997), lecture 20: Gaussian Elimination', href: 'https://doi.org/10.1137/1.9780898719574', why: 'How LU is computed in practice, and why unpivoted elimination is unsafe; read after lesson 17.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>Call <code>np.linalg.solve(A, b)</code>, not <code>inv(A) @ b</code>, and factor once when one matrix has many right-hand sides. Before you trust a solve on data you did not construct, print <code>matrix_rank(A)</code>, <code>cond(A)</code> and the residual <code>A @ x - b</code>, and prefer more points with least squares to the bare minimum.</p>
      </Note>

      <CanSay>
        <li>Solving Ax = b means finding the recipe of columns that builds b, which is running the map backwards.</li>
        <li>The rows are lines that cross, the columns are a recipe, and both give the same answer.</li>
        <li>A linear system has one solution, none or infinitely many, never exactly two.</li>
        <li>The inverse plays the map backwards and exists exactly when nothing is squashed.</li>
        <li>Elimination moves the lines but never the crossing, because each row operation is reversible.</li>
        <li>Pivots count the new directions: the rank is the dimension of what the map can reach.</li>
        <li>All solutions are one particular solution plus anything the map crushes to zero.</li>
        <li>LU is elimination written down once, so each new b costs two cheap sweeps.</li>
      </CanSay>

      <Checks>
        <Check q={<>A 3×3 system has a unique solution for one right-hand side <M>{String.raw`\mathbf{b}_1`}</M> but no solution for another, <M>{String.raw`\mathbf{b}_2`}</M>. Is that possible? Argue from the columns.</>}>
          <p>No. A unique solution for <M>{String.raw`\mathbf{b}_1`}</M> means no nonzero input vanishes: one would give a second solution <M>{String.raw`\mathbf{x} + \mathbf{v}`}</M>. So the three columns are independent, there are 3 pivots, the rank is 3 and <M>{String.raw`\det A \ne 0`}</M>. Three independent columns span 3D, so <M>{String.raw`\mathbf{b}_2`}</M> is reachable, in exactly one way.</p>
        </Check>
        <Check q={<>After elimination, a 3×4 system has pivots in columns 1, 2 and 4. How many free variables does it have, and what shape is the solution set when a solution exists?</>}>
          <p>There are 4 columns and 3 pivots, so column 3 is free and <M>{String.raw`n - r = 4 - 3 = 1`}</M> variable can be chosen freely. The rank equals the number of rows, so no row reads <M>{String.raw`0 = c`}</M> and a solution exists. The solutions are <M>{String.raw`\mathbf{x}_p + t\mathbf{v}`}</M>: a line in <M>{String.raw`\mathbb{R}^4`}</M>.</p>
        </Check>
        <Check q={<>You must solve <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> for 10,000 different <M>{String.raw`\mathbf{b}`}</M> with the same 500×500 matrix <M>{String.raw`A`}</M>. What do you do, and why not compute <M>{String.raw`A^{-1}`}</M>?</>}>
          <p>Factor once with <code>lu_factor(A)</code> (about <M>{String.raw`4\times 10^7`}</M> multiply-adds), then call <code>lu_solve</code> for each <M>{String.raw`\mathbf{b}`}</M> (about <M>{String.raw`2.5\times 10^5`}</M> each): roughly <M>{String.raw`2.5\times 10^9`}</M> in total, against <M>{String.raw`4\times 10^{11}`}</M> for 10,000 fresh solves. Forming <M>{String.raw`A^{-1}`}</M> costs more than the factorization and is less accurate near singular (the Hilbert cell).</p>
        </Check>
      </Checks>
    </div>
  )
}
