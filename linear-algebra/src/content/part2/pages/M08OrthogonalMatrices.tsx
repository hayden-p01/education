import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoDeeper, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Sym, Table, Term } from '../../../components'
import { degreesNb, driftNb, gsNb, lsNb, orderNb, rigidNb, rulerNb } from '../notebooks/m08'
import { GramSchmidtStepper } from '../widgets/m08/GramSchmidtStepper'
import { RigidMapExplorer } from '../widgets/m08/RigidMapExplorer'
import { RotationComposer } from '../widgets/m08/RotationComposer'
import { MirrorFig, RopeFig, RulersFig } from '../widgets/m08/figures'
import '../styles/m08.css'

export default function M08OrthogonalMatrices() {
  return (
    <div className="m08">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/06-dot-products-and-projection#idea-unit-vector-is-a-ruler">lesson 06</Link>: a unit vector is a ruler, so dotting with it reads a coordinate, and a projection leaves a <Link to="/course/06-dot-products-and-projection#idea-best-miss-is-perpendicular">leftover at a right angle</Link>.
          </li>
          <li>
            From <Link to="/course/02-matrix-as-function#idea-columns-are-landing-spots">lesson 02</Link>: the columns are where the grid arrows land. From <Link to="/course/07-least-squares#idea-normal-equations-are-dot-products">lesson 07</Link>: <M>{String.raw`A^\top A`}</M> is a table of dot products of the columns.
          </li>
        </ul>
      </Refresher>

      <p>
        A handheld camera pans along a shelf, and every frame carries a rotation matrix <M>{String.raw`R`}</M>. To go from camera back to world you need <M>{String.raw`R^{-1}`}</M>, and production code writes <M>{String.raw`R^\top`}</M>, which is free. What makes it free, and how do you build such columns from slanted ones?
      </p>

      <H3>Maps that keep lengths and angles</H3>
      <p>
        Spin a sheet of graph paper on a table. Nothing stretches or shears: every grid square stays a unit square, and every length and every angle is kept. Drag the angle below, then try the other two maps.
      </p>
      <RigidMapExplorer follow={{ nb: rigidNb, name: 'angle' }} />
      <p>
        The two <Sym c="a">teal</Sym> arrows are the columns of <M>{String.raw`Q`}</M>, where the grid arrows land. In every rotation and mirror they keep length 1 and a right angle. The slanted map breaks both, and the test vectors change length and angle with it.
      </p>
      <KeyIdea
        id="orthogonal-is-a-rigid-move"
        breaks={<>A matrix always fixes the origin. A rigid move that also shifts everything, like a camera travelling along the shelf, is a rotation plus a separate shift (<Link to="/course/09-change-of-basis">lesson 09</Link>).</>}
      >
        <p>A map that keeps every length and every angle moves the plane like a solid object: it can turn it or flip it over, but it never stretches, squashes or shears it. <b>Such a map is called orthogonal: a rigid move.</b></p>
      </KeyIdea>
      <p>
        Why must the columns be perpendicular unit rulers? The grid arrows <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> have length 1 and meet at a right angle, and a rigid move keeps both facts, so the columns of <M>{String.raw`Q`}</M> are <Term id="orthonormal">orthonormal</Term>. Write that for every pair of columns at once. Entry (i, j) of <M>{String.raw`Q^\top Q`}</M> is column i dotted with column j, with 1 on the diagonal (unit length) and 0 elsewhere (right angles):
      </p>
      <Math>{String.raw`\ca{Q}^\top \ca{Q} = I`}</Math>
      <p>
        In words: each column overlaps only with itself. A square matrix with this property is an <Term id="orthogonal-matrix">orthogonal matrix</Term>.
      </p>
      <KeyIdea
        id="columns-are-a-perpendicular-ruler-set"
        breaks={<>A tall matrix can have orthonormal columns too (5×2, <M>{String.raw`Q^\top Q = I_2`}</M>). It keeps lengths, but <M>{String.raw`QQ^\top`}</M> is a 5×5 matrix of rank 2, not <M>{String.raw`I`}</M>, so it is not invertible. Only a square <M>{String.raw`Q`}</M> is called orthogonal.</>}
      >
        <p>The columns of an orthogonal matrix are rulers of length 1 laid at right angles, like the x and y axes of graph paper but turned. <b><M>{String.raw`Q^\top Q = I`}</M> says exactly that, as a table of dot products.</b></p>
      </KeyIdea>
      <p>
        Check: the columns <M>{String.raw`(0.6,\,0.8)`}</M> and <M>{String.raw`(-0.8,\,0.6)`}</M> give dot products <M>{String.raw`0.36 + 0.64 = 1`}</M> and <M>{String.raw`-0.48 + 0.48 = 0`}</M>, and <M>{String.raw`\mathbf{x} = (2, 1)`}</M> goes to <M>{String.raw`(0.4,\, 2.2)`}</M>, with squared length 5 before and after.
      </p>
      <PyStep nb={rigidNb} id="rigid">
        <p>Guess first: a phone is rolled 30 degrees and a fall-detection skeleton turns with it. Do the torso length and the torso-thigh angle change? Edit <code>angle</code> and the widget follows. NumPy&apos;s trig takes radians, so the cell uses <code>np.radians</code>, new here.</p>
      </PyStep>
      <Algebra title="keeping lengths keeps angles" kind="derivation">
        <Math>{String.raw`Q^\top Q = I \iff \lVert Q\mathbf{x}\rVert = \lVert\mathbf{x}\rVert\ \ \forall\,\mathbf{x} \iff (Q\mathbf{x})^\top(Q\mathbf{y}) = \mathbf{x}^\top\mathbf{y}\ \ \forall\,\mathbf{x},\mathbf{y}`}</Math>
        <p>Since <M>{String.raw`\lVert Q\mathbf{x}\rVert^2 = \mathbf{x}^\top Q^\top Q\,\mathbf{x}`}</M>, the middle statement says <M>{String.raw`Q^\top Q`}</M> acts like <M>{String.raw`I`}</M> on every vector. Angles come along because a dot product can be recovered from lengths: <M>{String.raw`\mathbf{x}^\top\mathbf{y} = \tfrac14\left(\lVert\mathbf{x}+\mathbf{y}\rVert^2 - \lVert\mathbf{x}-\mathbf{y}\rVert^2\right)`}</M>. Such a map never amplifies an error either: its condition number is 1 (<Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link>).</p>
      </Algebra>

      <H3>Rotations and reflections</H3>
      <p>
        Which orthogonal matrices exist in the plane? Take the first column as a unit vector at angle <M>{String.raw`\theta`}</M>, <M>{String.raw`(\cos\theta,\ \sin\theta)`}</M>. The second column must be a unit vector at a right angle to it, and only two vectors qualify: <M>{String.raw`(-\sin\theta,\ \cos\theta)`}</M> and its negative. The first choice is a turn and the second is a mirror:
      </p>
      <Math>{String.raw`R(\theta) = \begin{bmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{bmatrix}\ (\det = +1),\qquad F(\theta) = \begin{bmatrix}\cos\theta & \sin\theta\\ \sin\theta & -\cos\theta\end{bmatrix}\ (\det = -1)`}</Math>
      <p>
        In words: the <Term id="rotation-matrix">rotation matrix</Term> turns the grid and keeps its handedness, and the <Term id="reflection">reflection</Term> flips the page over, like a mirror whose line sits at half the angle (set the widget above to Reflection). The determinants are <M>{String.raw`\cos^2\theta + \sin^2\theta = 1`}</M> and its negative, the sign of <Link to="/course/03-determinant#idea-sign-is-orientation">lesson 03</Link>.
      </p>
      <KeyIdea
        id="turn-or-mirror"
        breaks={<>A mirror is rigid, but no physical motion produces it: it turns a left hand into a right hand. A fit that returns determinant −1 has silently mirrored your skeleton (<Link to="/course/03-determinant#the-sign-orientation-and-flips">lesson 03</Link> shows the fix).</>}
      >
        <p>In the plane an orthogonal matrix is a turn (det +1) or a mirror (det −1), and nothing else. <b>The only rigid moves are turns and mirrors.</b> In 3D the same split holds.</p>
      </KeyIdea>
      <p>
        A mirror in any dimension: pick a unit vector <M>{String.raw`\ca{\mathbf{v}}`}</M> and mirror across the plane (the line, in 2D) perpendicular to it.
      </p>
      <MirrorFig />
      <p>
        The shadow of <M>{String.raw`\mathbf{x}`}</M> on <M>{String.raw`\mathbf{v}`}</M> is <M>{String.raw`(\mathbf{v}^\top\mathbf{x})\mathbf{v}`}</M> (lesson 06). Remove it once and you land on the mirror; remove it twice and you land at the mirror image:
      </p>
      <Math>{String.raw`H\mathbf{x} = \mathbf{x} - 2(\ca{\mathbf{v}}^\top\mathbf{x})\,\ca{\mathbf{v}} \quad\Longrightarrow\quad H = I - 2\,\ca{\mathbf{v}}\ca{\mathbf{v}}^\top`}</Math>
      <p>
        In words: subtract the shadow twice. This is a <Term id="householder-reflection">Householder reflection</Term>, and it will return inside <code>np.linalg.qr</code>.
      </p>
      <PyStep nb={rigidNb} id="mirror">
        <p>Guess first: for <code>v = (1, 1)/√2</code> and <code>x = (2, 1)</code>, where does <code>H x</code> land, and what is <code>det H</code>?</p>
      </PyStep>
      <p>
        Two facts follow. <M>{String.raw`H`}</M> is its own inverse, and a product of orthogonal matrices is orthogonal, since each factor keeps every length. So a chain of camera turns is a turn, and a turn after a mirror is a mirror: determinants multiply, <M>{String.raw`(+1)(-1) = -1`}</M>.
      </p>

      <H3>The inverse is the transpose</H3>
      <p>
        Why is undoing a rigid move free? Think of reading coordinates. Take <M>{String.raw`\mathbf{b} = (1, 2)`}</M> and the rulers <Sym c="a">q₁</Sym> = (0.6, 0.8) and <Sym c="a">q₂</Sym> = (−0.8, 0.6), and drop a perpendicular from <M>{String.raw`\mathbf{b}`}</M> onto each.
      </p>
      <RulersFig />
      <p>
        By lesson 06, a ruler of length 1 turns a shadow into a dot product, and since the rulers are at right angles the two readings do not interfere. <Hi>Reading coordinates in a ruler set is just dot products, with no equations to solve.</Hi> Here they are <M>{String.raw`(\cd{2.2},\ \cd{0.4})`}</M>, and <M>{String.raw`2.2\,\mathbf{q}_1 + 0.4\,\mathbf{q}_2 = (1, 2)`}</M> rebuilds <M>{String.raw`\mathbf{b}`}</M>.
      </p>
      <KeyIdea
        id="transpose-reads-the-coordinates"
        breaks={<>Only perpendicular unit rulers read cleanly. With slanted columns each dot product mixes in the others, and undoing the map takes elimination (<Link to="/course/04-solving-ax-b#idea-inverse-undoes-the-map">lesson 04</Link>). For a tall <M>{String.raw`Q`}</M>, <M>{String.raw`QQ^\top`}</M> is the projection onto the rulers&apos; span (lesson 06), not <M>{String.raw`I`}</M>: rebuilding returns only the part of <M>{String.raw`\mathbf{b}`}</M> the rulers can see.</>}
      >
        <p>The rows of <M>{String.raw`Q^\top`}</M> are the columns of <M>{String.raw`Q`}</M>, so <M>{String.raw`Q^\top\mathbf{b}`}</M> dots <M>{String.raw`\mathbf{b}`}</M> with each ruler and lists its coordinates. <M>{String.raw`Q`}</M> turns them back into <M>{String.raw`\mathbf{b}`}</M>. <b>Reading and rebuilding undo each other, so the inverse is the transpose.</b></p>
      </KeyIdea>
      <p>
        As matrices: multiply <M>{String.raw`Q\mathbf{x} = \mathbf{b}`}</M> by <M>{String.raw`Q^\top`}</M> and let <M>{String.raw`Q^\top Q = I`}</M> collapse the left side.
      </p>
      <Math>{String.raw`Q\mathbf{x} = \mathbf{b} \;\Longrightarrow\; \cd{\mathbf{x}} = Q^\top\mathbf{b},\qquad Q^{-1} = Q^\top,\quad QQ^\top = Q^\top Q = I`}</Math>
      <p>
        In words: the coordinates are the dots of <M>{String.raw`\mathbf{b}`}</M> with the columns. For square <M>{String.raw`Q`}</M>, <M>{String.raw`Q^\top Q = I`}</M> forces <M>{String.raw`QQ^\top = I`}</M>, since a left inverse of a square matrix is its inverse. Lesson 04 needed elimination to undo a map; here it is a few dot products.
      </p>
      <PyStep nb={rulerNb} id="ruler">
        <p>Guess first: <code>Q.T @ b</code> reads a shelf direction in the camera&apos;s axes. With only two columns kept, is <code>T @ T.T</code> the identity?</p>
      </PyStep>
      <p>
        In least squares (<Link to="/course/07-least-squares#the-error-is-perpendicular-the-normal-equations">lesson 07</Link>) this makes the normal equations collapse to <M>{String.raw`\hat{\mathbf{x}} = Q^\top\mathbf{b}`}</M>, with <M>{String.raw`P = QQ^\top`}</M>. Next: getting such columns from slanted ones.
      </p>
      <ExplainBack prompt={<>Why is the inverse of an orthogonal matrix its transpose? Answer in two sentences.</>}>
        <p>The transpose dots a vector with each perpendicular unit ruler, which reads off its coordinates. The matrix rebuilds the vector from those coordinates, so the transpose undoes the matrix.</p>
      </ExplainBack>

      <H3>Gram-Schmidt and QR: straightening a basis</H3>
      <p>
        Measured directions and design-matrix columns come slanted. Can you straighten them into a ruler set with the same span? Step through the hand example, then squash the second arrow toward the first.
      </p>
      <GramSchmidtStepper follow={{ nb: gsNb, name: 'A' }} />
      <KeyIdea
        id="straighten-by-removing-shadows"
        breaks={<>If a new arrow lies almost in the span of the earlier ones, the leftover is mostly rounding noise, and scaling it to length 1 turns the noise into a full-size ruler that is no longer perpendicular. The squash slider shows the leftover shrinking; zero means no ruler exists.</>}
      >
        <p>Keep the first arrow&apos;s direction. From each new arrow, remove its shadows on the unit arrows already built (lesson 06&apos;s projection). What remains is the best miss, so it is perpendicular to all of them, and <b>scaling it to length 1 gives the next ruler</b>.</p>
      </KeyIdea>
      <p>
        By hand, take <M>{String.raw`\mathbf{a}_1 = (3, 4)`}</M> and <M>{String.raw`\mathbf{a}_2 = (1, 3)`}</M>. Its length is 5, so <M>{String.raw`\mathbf{q}_1 = (0.6,\,0.8)`}</M>. The shadow of <M>{String.raw`\mathbf{a}_2`}</M> on it has length <M>{String.raw`\mathbf{q}_1^\top\mathbf{a}_2 = 3`}</M>, so the leftover is <M>{String.raw`\mathbf{a}_2 - 3\mathbf{q}_1 = (-0.8,\,0.6)`}</M>. It already has length 1, so <M>{String.raw`\mathbf{q}_2 = (-0.8,\,0.6)`}</M>: the matrix <M>{String.raw`Q`}</M> of section 1. The numbers 5, 3 and 1 are the bookkeeping, since <M>{String.raw`\mathbf{a}_1 = 5\mathbf{q}_1`}</M> and <M>{String.raw`\mathbf{a}_2 = 3\mathbf{q}_1 + 1\mathbf{q}_2`}</M>:
      </p>
      <Math>{String.raw`\underbrace{\begin{bmatrix}3 & 1\\ 4 & 3\end{bmatrix}}_{A} = \underbrace{\ca{\begin{bmatrix}0.6 & -0.8\\ 0.8 & 0.6\end{bmatrix}}}_{Q}\ \underbrace{\cd{\begin{bmatrix}5 & 3\\ 0 & 1\end{bmatrix}}}_{R}`}</Math>
      <p>
        In general, step <M>{String.raw`k`}</M> is:
      </p>
      <Math>{String.raw`\cd{r_{jk}} = \ca{\mathbf{q}_j}^\top\mathbf{a}_k,\qquad \cb{\mathbf{v}_k} = \mathbf{a}_k - \sum_{j<k}\cd{r_{jk}}\,\ca{\mathbf{q}_j},\qquad \cd{r_{kk}} = \lVert\cb{\mathbf{v}_k}\rVert,\qquad \ca{\mathbf{q}_k} = \cb{\mathbf{v}_k}/\cd{r_{kk}}`}</Math>
      <p>
        In words: measure the shadows, subtract them, divide by the leftover&apos;s length. This loop is <Term id="gram-schmidt">Gram-Schmidt</Term>.
      </p>
      <KeyIdea
        id="qr-is-the-bookkeeping"
        breaks={<>Signs are a choice: flip a ruler and the matching row of <M>{String.raw`R`}</M> (<code>np.linalg.qr</code> often returns negative diagonal entries). A dependent column makes <M>{String.raw`r_{kk} = 0`}</M>, and plain QR has no ruler for it.</>}
      >
        <p>Nothing is thrown away. Column <M>{String.raw`k`}</M> of <M>{String.raw`A`}</M> is a mix of the rulers with the weights in column <M>{String.raw`k`}</M> of <M>{String.raw`R`}</M>. <b><M>{String.raw`A = QR`}</M> is the columns of <M>{String.raw`A`}</M> written as coordinates along the straightened rulers</b>, and <M>{String.raw`R`}</M> is upper triangular because arrow <M>{String.raw`k`}</M> only needed the arrows before it. <Hi>LU saved elimination; QR saves straightening.</Hi> This is the <Term id="qr-decomposition">QR decomposition</Term>; for a square <M>{String.raw`A`}</M>, <M>{String.raw`\lvert\det A\rvert`}</M> is the product of the diagonal of <M>{String.raw`R`}</M>.</p>
      </KeyIdea>
      <Algebra title="why the leftover is perpendicular and R is triangular" kind="derivation">
        <p>Dot the leftover <M>{String.raw`\mathbf{v}_k`}</M> with an earlier ruler <M>{String.raw`\mathbf{q}_i`}</M>. Only the <M>{String.raw`j = i`}</M> term of the sum survives, because <M>{String.raw`\mathbf{q}_i^\top\mathbf{q}_j`}</M> is 1 for <M>{String.raw`j = i`}</M> and 0 otherwise, so <M>{String.raw`\mathbf{q}_i^\top\mathbf{v}_k = r_{ik} - r_{ik} = 0`}</M>. Now rearrange the definition of <M>{String.raw`\mathbf{v}_k`}</M>:</p>
        <Math>{String.raw`\mathbf{a}_k = r_{1k}\mathbf{q}_1 + \dots + r_{k-1,k}\mathbf{q}_{k-1} + r_{kk}\mathbf{q}_k`}</Math>
        <p>In words: <M>{String.raw`\mathbf{a}_k`}</M> uses only the first <M>{String.raw`k`}</M> rulers, which is column <M>{String.raw`k`}</M> of <M>{String.raw`QR`}</M> with zeros below the diagonal.</p>
      </Algebra>
      <PyStep nb={gsNb} id="gs">
        <p>Guess first: three measured camera axes, near right angles. Which entries of <code>R</code> are zero? Edit <code>A</code> and the widget follows (it switches to three vectors). <code>np.linalg.qr</code> is new: it returns the same <code>Q</code> and <code>R</code>, computed by the Householder mirrors of section 2 rather than this loop, more stably, so its signs may differ.</p>
      </PyStep>
      <p>
        Now fitting. Put <M>{String.raw`A = QR`}</M> into lesson 07&apos;s normal equations <M>{String.raw`A^\top A\hat{\mathbf{x}} = A^\top\mathbf{b}`}</M>. Since <M>{String.raw`A^\top A = R^\top R`}</M> and <M>{String.raw`A^\top\mathbf{b} = R^\top Q^\top\mathbf{b}`}</M>, cancelling <M>{String.raw`R^\top`}</M> leaves
      </p>
      <Math>{String.raw`\cd{R}\,\cd{\hat{\mathbf{x}}} = \cd{Q^\top\mathbf{b}}`}</Math>
      <p>
        In words: read <M>{String.raw`\mathbf{b}`}</M> along the rulers, then undo the triangle <M>{String.raw`R`}</M>.
      </p>
      <KeyIdea
        id="qr-makes-least-squares-a-back-substitution"
        breaks={<>QR protects the arithmetic, not the model. With nearly parallel columns <M>{String.raw`R`}</M> has a tiny diagonal entry and the coefficients still swing (lesson 07): drop a feature or add a ridge term.</>}
      >
        <p>The last row of <M>{String.raw`R`}</M> has one unknown, the row above it two, so solve from the bottom row up. <b>No table <M>{String.raw`A^\top A`}</M> is formed, so the conditioning is not squared</b>: <M>{String.raw`R`}</M> has the condition number of <M>{String.raw`A`}</M>, because <M>{String.raw`Q`}</M> never stretches anything.</p>
      </KeyIdea>
      <PyStep nb={lsNb} id="qrls">
        <p>Guess first: lesson 07&apos;s float32 matrix, where the normal equations returned NaN. Does QR recover (1, 1)? (<code>solve</code> ignores that <code>R</code> is triangular; by hand you would go from the bottom row up.) Compare the three condition numbers.</p>
      </PyStep>
      <ExplainBack prompt={<>What do Q and R each record about the straightening? Answer in two sentences.</>}>
        <p>Q holds the straightened unit arrows. R holds the shadows removed and each leftover&apos;s length, so Q times R rebuilds the original columns.</p>
      </ExplainBack>

      <H3>Rotations in 3D</H3>
      <p>
        A rotation of 3D space turns everything about one axis through the origin, and the axis itself does not move. Does the order of two turns matter? Try a book: 90 degrees about x then 90 about z, against z first. The widget follows the two angles in the cell below.
      </p>
      <RotationComposer follow={{ nb: orderNb, x: 'turn_x', z: 'turn_z' }} />
      <KeyIdea
        id="turn-order-matters"
        breaks={<>Tiny turns nearly commute, and turns about one axis commute exactly. The trap is a config file that lists Euler angles without their order.</>}
      >
        <p>A turn moves the axes that the next turn is measured against. <b>Turning about x and then z ends somewhere different from z and then x.</b> In the plane every turn shares one axis, so order never mattered there.</p>
      </KeyIdea>
      <p>
        Follow the top of the book, <M>{String.raw`\mathbf{e}_3 = (0,0,1)`}</M>. About x first it goes to <M>{String.raw`(0,-1,0)`}</M>, then about z to <M>{String.raw`(1,0,0)`}</M>. About z first it stays put, then about x it goes to <M>{String.raw`(0,-1,0)`}</M>. So <M>{String.raw`R_zR_x \ne R_xR_z`}</M>, where the matrix on the right acts first (lesson 02).
      </p>
      <PyStep nb={orderNb} id="order">
        <p>Guess first: how far apart do the two orders point the camera after a 30 degree pan and a 10 degree roll? Edit <code>turn_x</code> and <code>turn_z</code> and the widget follows.</p>
      </PyStep>
      <p>
        In the shelf pan, the motion between frames is <M>{String.raw`\Delta R = R_{i+1}R_i^\top`}</M>, a product of orthogonal matrices, so orthogonal with det +1, with a free inverse. Two numbers per frame, <M>{String.raw`\lVert R^\top R - I\rVert`}</M> and <M>{String.raw`\det R - 1`}</M>, are a one-line health test for a tracker (camera frames: <Link to="/course/09-change-of-basis#camera-world-and-object-frames">lesson 09</Link>).
      </p>
      <KeyIdea
        id="three-numbers-are-enough"
        breaks={<>Three numbers count the freedom but cannot cover every rotation smoothly. <Term id="euler-angles">Euler angles</Term> hit <Term id="gimbal-lock">gimbal lock</Term>, where two axes line up and one number stops mattering, and an axis has no direction at angle 0. Four numbers (a quaternion) or nine (the matrix) avoid it; Zhou et al. (below) show no representation in four or fewer numbers is continuous.</>}
      >
        <p>The nine entries of <M>{String.raw`R`}</M> must satisfy <M>{String.raw`R^\top R = I`}</M>: three unit lengths and three perpendicular pairs, six conditions, so <M>{String.raw`9 - 6 = 3`}</M> numbers are free. <b>An axis (two numbers, a point on a sphere) and an angle (one number) fix a 3D rotation.</b> Several encodings exist, each with a catch.</p>
      </KeyIdea>
      <Table label="Four ways to store a 3D rotation">
        <thead>
          <tr>
            <th>Form</th>
            <th>Numbers</th>
            <th>Catch</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Rotation matrix</td>
            <td className="num">9</td>
            <td>Composes by a product, but drifts from orthogonal (box below)</td>
          </tr>
          <tr>
            <td>Axis and angle (<code>cv2.Rodrigues</code>)</td>
            <td className="num">3</td>
            <td>Angle 0 has no axis</td>
          </tr>
          <tr>
            <td>Euler angles</td>
            <td className="num">3</td>
            <td>Axis order matters; gimbal lock</td>
          </tr>
          <tr>
            <td>Unit <Term id="quaternion">quaternion</Term></td>
            <td className="num">4</td>
            <td>q and −q are the same rotation</td>
          </tr>
        </tbody>
      </Table>
      <p>
        Libraries convert between these (Rodrigues&apos; formula, the unit quaternion <M>{String.raw`(\cos\tfrac\theta2,\ \sin\tfrac\theta2\,\mathbf{k})`}</M>), so you mainly need the catches. Switch the composer to Gimbal lock and raise the pitch: the two axis lines merge, a 1 degree nudge makes yaw or roll jump by tens of degrees, and the quaternion moves by under 0.01.
      </p>
      <GoesWrong
        title="A rotation matrix that drifts from orthogonal"
        symptom={<>After thousands of pose updates the scene slowly shears or rescales, and <code>R.T @ R</code> no longer prints the identity. Nothing crashes.</>}
        cause={<>Each update <code>R = dR @ R</code> rounds a little (about 6e-8 in float32) and the errors add up, so <code>R</code> slides off the set of rotations and <code>R.T</code> stops being its inverse.</>}
        fix={<>Track <code>np.linalg.norm(R.T @ R - np.eye(3))</code>, and every few hundred updates straighten the columns with QR, or store a unit quaternion and renormalize it.</>}
      />
      <PyStep nb={driftNb} id="drift">
        <p>Find the bug: the camera turns 0.001 radians per frame in float32, and the cell asserts that <code>R</code> is still a rotation after 10,000 frames. Does it hold? The fix straightens <code>R</code> with QR every 100 frames.</p>
      </PyStep>
      <GoesWrong
        title="Degrees where radians were expected"
        symptom={<>A 90 degree pan comes out as some other angle, yet <M>{String.raw`R^\top R = I`}</M> and <M>{String.raw`\det R = 1`}</M> still hold, so no orthogonality check complains.</>}
        cause={<><code>np.sin</code>, <code>np.cos</code>, <code>cv2.Rodrigues</code> and SciPy rotation vectors use radians, while configs and labels often use degrees. A wrong unit gives a perfect rotation of the wrong size.</>}
        fix={<>Convert once at the boundary with <code>np.radians</code>, and test a known case: 90 degrees about z must send <code>(1, 0, 0)</code> to <code>(0, 1, 0)</code>.</>}
      />
      <PyStep nb={degreesNb} id="degrees">
        <p>Find the bug: the cell builds a 90 degree pan and asserts where <code>(1, 0, 0)</code> goes. Does it hold, and which checks still pass?</p>
      </PyStep>
      <InTheWild title="Orientation in robots and drones" field="Robotics">
        <p>
          Joan Solà&apos;s report <cite>Quaternion kinematics for the error-state Kalman filter</cite> treats IMU orientation as a unit quaternion, whose inverse is its conjugate (eq. 30): the free inverse of <M>{String.raw`R^\top`}</M> in four numbers kept at length 1.
        </p>
      </InTheWild>
      <InTheWild title="Rotary position embeddings" field="LLMs">
        <p>
          Many language models inject word order by rotating, not adding. In RoPE (Su et al., RoFormer) query and key vectors are cut into 2D pairs, and the pair at position m is rotated by <M>{String.raw`m\theta_i`}</M>. Since <M>{String.raw`R_m^\top R_n = R_{n-m}`}</M>, the query-key dot product depends on positions only through <M>{String.raw`n-m`}</M> (Sec. 3.2.2, Eq. 16).
        </p>
        <RopeFig />
      </InTheWild>
      <InTheWild title="Orthogonal weight initialization" field="Deep learning">
        <p>
          <code>torch.nn.init.orthogonal_</code> fills a weight tensor with a (semi) orthogonal matrix, following Saxe et al. (2013) per the PyTorch source. A square one keeps <M>{String.raw`\lVert W\mathbf{x}\rVert = \lVert\mathbf{x}\rVert`}</M>: the layer neither shrinks nor inflates its input.
        </p>
      </InTheWild>
      <PaperWrites
        paper="Zhou, Barnes, Lu, Yang and Li, On the Continuity of Rotation Representations in Neural Networks (CVPR 2019)"
        href="https://arxiv.org/abs/1812.07035"
        tex={String.raw`b_i = \left[\begin{cases} N(a_1) & \text{if } i = 1\\ N\big(a_2 - (b_1\cdot a_2)\,b_1\big) & \text{if } i = 2\\ b_1\times b_2 & \text{if } i = 3 \end{cases}\right]^{T}`}
        where="arXiv version, Appendix B (supplementary material) '6D Representation for the 3D Rotations', eq. (16); the n-dimensional form is eq. (7) in Sec. 4.2"
      >
        <p>A network outputs two 3-vectors <M>{String.raw`a_1, a_2`}</M>, and this turns them into a valid rotation matrix <M>{String.raw`[\,b_1\ b_2\ b_3\,]`}</M>: Gram-Schmidt on two arrows plus a free third ruler. Decoded:</p>
        <ul>
          <li><M>{String.raw`a_1, a_2`}</M> are the slanted input columns and <M>{String.raw`b_1, b_2, b_3`}</M> the columns of the result, our <M>{String.raw`\mathbf{q}_1, \mathbf{q}_2, \mathbf{q}_3`}</M>. Clash: the paper&apos;s <M>{String.raw`b_i`}</M> are not our data vector <M>{String.raw`\mathbf{b}`}</M>.</li>
          <li><M>{String.raw`N(q) = q/\lVert q\rVert`}</M> (their Sec. 4.1) is our divide by <M>{String.raw`r_{kk}`}</M>. In the <M>{String.raw`i = 2`}</M> line, <M>{String.raw`b_1\cdot a_2`}</M> is the shadow length <M>{String.raw`r_{12}`}</M> and the bracket is the leftover <M>{String.raw`\mathbf{v}_2`}</M>.</li>
          <li>The <M>{String.raw`i = 3`}</M> line is the twist: the third column is the cross product <M>{String.raw`b_1\times b_2`}</M>, the unit vector perpendicular to both that keeps det +1 (a third Gram-Schmidt step could give a mirror). The final <M>{String.raw`T`}</M> only means each <M>{String.raw`b_i`}</M> is a column.</li>
        </ul>
        <p>The paper claims that no representation of 3D rotations in four or fewer numbers is continuous, while this 6D one is, backed by a proof and experiments on an autoencoder, point-cloud rotation and inverse kinematics.</p>
      </PaperWrites>
      <GoDeeper to="/advanced/lie-groups#why-you-cannot-add-rotations">Why you cannot add or average rotation matrices, and how optimizers update them.</GoDeeper>
      <FurtherReading
        items={[
          {
            title: 'MIT 18.06 Linear Algebra (Spring 2010), Lecture 17: Orthogonal matrices and Gram-Schmidt',
            href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-17-orthogonal-matrices-and-gram-schmidt/',
            why: 'Strang builds Q and R in the order of this lesson, with the hand calculations at the board.',
          },
          {
            title: 'Numerical Linear Algebra (Trefethen and Bau, SIAM 1997)',
            href: 'https://people.maths.ox.ac.uk/trefethen/text.html',
            why: 'The standard text on why classical Gram-Schmidt loses orthogonality and Householder does not.',
          },
          {
            title: 'RoFormer: Enhanced Transformer with Rotary Position Embedding (Su et al.)',
            href: 'https://arxiv.org/abs/2104.09864',
            why: 'Its key step, Sec. 3.2, is the orthogonal-matrix identity of this lesson.',
          },
        ]}
      />
      <Note label="Practical takeaway">
        <p>
          After building or updating any rotation, check <code>norm(R.T @ R - I)</code> and <code>det(R) = 1</code>; <code>R.T</code> is its inverse only while they hold. Store long-running orientation as a unit quaternion, or straighten the matrix with QR every few hundred updates. Convert degrees to radians once, at the boundary. Solve least squares with <code>lstsq</code> or QR, never <code>inv(A.T @ A)</code>, and call <code>np.linalg.qr</code> rather than a hand-written Gram-Schmidt.
        </p>
      </Note>

      <CanSay>
        <li>An orthogonal matrix is a rigid move: it keeps every length and angle, so it only turns or flips.</li>
        <li>Its columns are unit rulers at right angles, and <M>{String.raw`Q^\top Q = I`}</M> is that as a table of dot products.</li>
        <li>A rigid move is a turn (det +1) or a mirror (det −1), and the transpose reads coordinates along the rulers, so it is the inverse.</li>
        <li>Gram-Schmidt removes each arrow&apos;s shadows on the earlier ones and scales the leftover to length 1; <M>{String.raw`A = QR`}</M> keeps the receipt, and <M>{String.raw`R\hat{\mathbf{x}} = Q^\top\mathbf{b}`}</M> solves least squares without squaring the conditioning.</li>
        <li>In 3D the order of two turns matters, and three numbers count a rotation but no flat triple covers them all smoothly.</li>
      </CanSay>

      <Checks>
        <Check q="A 3×3 matrix has columns of length 1, but two of them have a dot product of 0.1. Is the map length-preserving? Which property of the inverse do you lose?">
          <p>
            No. <M>{String.raw`Q^\top Q`}</M> has 0.1 off the diagonal, so <M>{String.raw`\lVert Q\mathbf{x}\rVert^2 = \mathbf{x}^\top Q^\top Q\mathbf{x}`}</M> differs from <M>{String.raw`\lVert\mathbf{x}\rVert^2`}</M>: if columns 2 and 3 are the pair and <M>{String.raw`\mathbf{x} = (0,1,1)`}</M>, it is <M>{String.raw`1 + 1 + 2(0.1) = 2.2`}</M> instead of 2. You also lose <M>{String.raw`Q^{-1} = Q^\top`}</M>: dot products now mix in the neighboring ruler, so <M>{String.raw`Q^\top Q\mathbf{x} \neq \mathbf{x}`}</M> and you must solve a real system.
          </p>
        </Check>
        <Check q="You run Gram-Schmidt on three vectors and the third leftover has length 1e-12. What does this say about the vectors, and what do you do before trusting the third q?">
          <p>
            The third vector lies, to within 1e-12 of its size, in the plane of the first two: the three are numerically dependent (rank 2). The leftover is mostly rounding noise, so <M>{String.raw`\mathbf{q}_3`}</M> is an arbitrary direction, not reliably perpendicular to the others. Compare <M>{String.raw`r_{33}`}</M> with a tolerance, then drop that column or use Householder QR (<code>np.linalg.qr</code>).
          </p>
        </Check>
        <Check q="You solve a least-squares problem with QR instead of the normal equations. How many digits can you trust in float32, and why?">
          <p>
            Errors grow with the condition number of the matrix you factor: <M>{String.raw`\kappa(A)^2`}</M> for the normal equations, <M>{String.raw`\kappa(A)`}</M> for QR. In the cell these are <M>{String.raw`2\times10^8`}</M> and <M>{String.raw`1.4\times10^4`}</M>. Float32 keeps about 7 digits, so QR leaves about 3 and the normal equations none, which is the NaN of lesson 07.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
