import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Sym, Table, Term } from '../../../components'
import { nullNb, reachNb } from '../notebooks/m05a'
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
          <li>From <Link to="/course/04-solving-ax-b#no-solution-or-infinitely-many">lesson 04</Link>: a solvable system has one particular solution plus anything the map crushes to zero.</li>
          <li>From <Link to="/course/01-vectors-and-spaces#linear-combinations-and-span">lesson 01</Link> and <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>: <M>{String.raw`A\mathbf{x}`}</M> is a mix of the columns of <M>{String.raw`A`}</M>, and all the mixes make the span.</li>
        </ul>
      </Refresher>

      <p>
        A matrix with 4 columns and 3 rows turns 4 numbers into 3, perhaps 4 model parameters into 3 measurements. <b>Which outputs can it ever produce, and which different inputs produce exactly the same output?</b> The first is about its <em>reach</em>, the second about its <em>blindness</em>. Each gets a name, a picture and a dimension, and the two dimensions are tied together.
      </p>

      <H3>Column space: every output you can reach</H3>
      <p>
        A shelf counter reports three numbers from two unknowns: the items on the left half, the items on the right half, and the total. Put it in a matrix whose columns are <Sym c="a">a1</Sym> = (1, 0, 1) (one item on the left) and <Sym c="b">a2</Sym> = (0, 1, 1) (one item on the right):
      </p>
      <Math>{String.raw`A\cd{\mathbf{x}} = \cd{x_1}\,\ca{\mathbf{a}_1} + \cd{x_2}\,\cb{\mathbf{a}_2} = \cc{(x_1,\; x_2,\; x_1 + x_2)}`}</Math>
      <p>
        In words: the third output is always the sum of the first two, so the outputs fill only the tilted plane <M>{String.raw`z = x + y`}</M>, a flat sheet through the origin. A true report such as (2, 3, 5) sits on it; a double count, (2, 3, 4), hangs off it. Drag the target, or press Step to slide it onto the sheet.
      </p>
      <Note kind="question" label="Predict first">
        <p>Two independent arrows in 3D: do their mixes fill space, a plane or a line? And if one were a multiple of the other?</p>
      </Note>
      <Reachability follow={{ nb: reachNb, name: 'b' }} />
      <p>
        The <Term id="column-space">column space</Term> <M>{String.raw`C(A)`}</M> is the set of every <M>{String.raw`A\mathbf{x}`}</M>, the <Link to="/course/01-vectors-and-spaces#linear-combinations-and-span">span</Link> of the columns. It lives in the <em>output</em> space <M>{String.raw`\mathbb{R}^m`}</M>, and its dimension is the rank. Switch the widget to dependent columns and the sheet collapses to a line.
      </p>
      <KeyIdea
        id="column-space-is-the-reach"
        breaks={<>The sheet always passes through the origin: a bias adds an offset and shifts it. Past three dimensions you cannot draw it, but the sentence still holds.</>}
      >
        <p>Every output is a mix of the columns, so the outputs fill <b>a flat sheet through the origin, the column space, whose dimension is the rank</b>. It is everything the map can reach, and nothing else.</p>
      </KeyIdea>
      <h4>Solvable means on the sheet</h4>
      <p>
        A recipe of column weights that builds <Sym c="c">b</Sym> exists exactly when <Sym c="c">b</Sym> is a mix of the columns: lesson 04&apos;s &quot;none or some&quot; as a picture. A clean test is to add <Sym c="c">b</Sym> as an extra column. On the sheet it adds no new direction and the rank stays put; off the sheet the rank goes up by one.
      </p>
      <PyStep nb={reachNb} id="sheet">
        <p>Guess first: which report leaves the rank at 2 when added as a third column? Then edit <code>b</code> and run again: the widget above follows.</p>
      </PyStep>
      <KeyIdea
        id="solvable-means-on-the-sheet"
        breaks={<>Noisy data is almost never exactly on the sheet. Then you ask for the closest point on it: least squares (<Link to="/course/07-least-squares#when-there-is-no-exact-answer">lesson 07</Link>).</>}
      >
        <p><b>Ax = b is solvable exactly when b lies on the sheet</b>, and equivalently when adding b as a column leaves the rank unchanged.</p>
      </KeyIdea>
      <h4>A few arrows cannot fill a big space</h4>
      <p>
        Two columns can only sweep a plane, and 3D needs three independent directions. That counting is why a tall matrix can never reach everything. The same holds inside networks: a layer from 64 numbers to 512 has 64 columns, so its outputs fill at most a 64-dimensional slice of the 512-dimensional output space. A layer from 512 to 64 has arrows to spare, but it forgets at least 448 input directions: the next section.
      </p>
      <KeyIdea
        id="few-arrows-cannot-fill"
        breaks={<>The column count is only an upper bound: dependent columns reach less, so the real number is the rank.</>}
      >
        <p>A matrix with n columns reaches <b>at most n dimensions of its output space</b>, so a tall matrix never reaches everything.</p>
      </KeyIdea>
      <ExplainBack prompt={<>Why can a 512×64 matrix (64 columns) never reach every vector in <M>{String.raw`\mathbb{R}^{512}`}</M>? Answer in two sentences, without a formula.</>}>
        <p>Its outputs are mixes of 64 columns, a sheet of at most 64 dimensions. Filling 512 takes 512 independent directions, so most targets hang off it.</p>
      </ExplainBack>

      <h4>Which columns form a basis?</h4>
      <p>
        The running example is a 3×4 matrix with rows (1, 2, 0, 2), (1, 2, 1, 3), (2, 4, 1, 5). Elimination (<Link to="/course/04-solving-ax-b#elimination-pivots-and-rank">lesson 04</Link>) leaves <M>{String.raw`R`}</M> with rows (1, 2, 0, 2), (0, 0, 1, 1), (0, 0, 0, 0): pivots in columns 1 and 3, rank 2, columns 2 and 4 free. A basis of <M>{String.raw`C(A)`}</M> is columns 1 and 3 of the <em>original</em> <M>{String.raw`A`}</M>, (1, 1, 2) and (0, 1, 1). Columns 1 and 3 of <M>{String.raw`R`}</M> span the floor <M>{String.raw`z = 0`}</M>, a different sheet.
      </p>
      <p>
        Elimination finds the right <em>positions</em> but not the right <em>vectors</em>: row operations change every column, but keep each dependency (if column 2 is twice column 1 before, it is after).
      </p>
      <KeyIdea
        id="elimination-keeps-column-relations"
        breaks={<>A pivot of 1e-17 is a zero in disguise, so real code decides &quot;new direction or not&quot; with a tolerance (the noise box, below).</>}
      >
        <p>Elimination <b>keeps how the columns depend on each other, not the columns themselves</b>. Read the pivot positions off R, then take those columns from the original A.</p>
      </KeyIdea>
      <PyStep nb={reachNb} id="basis">
        <p>Guess first: which columns raise the rank left to right, and is the first column of <code>R</code> on the sheet of <code>A</code>?</p>
      </PyStep>

      <H3>Null space: every input that vanishes</H3>
      <p>
        Now the other side: which inputs does the matrix send to zero? Take lesson 03&apos;s flattening map <M>{String.raw`A = \begin{bmatrix} 1 & 2 \\ 0.5 & 1 \end{bmatrix}`}</M>, whose second column is twice the first. Both rows of <M>{String.raw`A\mathbf{v} = \mathbf{0}`}</M> say <M>{String.raw`v_1 + 2v_2 = 0`}</M>, so <Sym c="e">v</Sym> = (−2, 1) works, and so does every multiple: a whole line of inputs lands on the origin.
      </p>
      <Math>{String.raw`N(A) = \{\,\ce{\mathbf{v}} : A\ce{\mathbf{v}} = \mathbf{0}\,\}`}</Math>
      <p>
        In words: the <Term id="null-space">null space</Term> is every input sent to zero. It lives in the <em>input</em> space <M>{String.raw`\mathbb{R}^n`}</M>, the opposite side from the column space. Any input <Sym c="d">x</Sym> plus a null vector keeps its output, <M>{String.raw`A(\cd{\mathbf{x}} + \ce{\mathbf{v}}) = A\cd{\mathbf{x}} + \mathbf{0}`}</M>, and so two inputs share an output exactly when they differ by a null vector. Mixes of null vectors are null vectors too, so the null space is a flat sheet through the origin.
      </p>
      <PyStep nb={nullNb} id="forget">
        <p>Guess first: what does <code>A @ v</code> print, and do <code>x</code> and <code>x + 3v</code> give the same output?</p>
      </PyStep>
      <KeyIdea
        id="null-space-is-what-the-map-forgets"
        breaks={<>A nonlinear model has no single null space: the directions it ignores change from point to point, so only a local one survives (<Link to="/course/14-derivative-is-linear">lesson 14</Link>).</>}
      >
        <p>The null space is <b>the part of the input the map cannot see</b>. Move an input along it and the output never changes, so it is exactly the information the map throws away.</p>
      </KeyIdea>
      <p>
        Slide along the dashed null line: the input point travels and the output point stays put. In 3×3 mode the null line is still one line, but the output fills a plane.
      </p>
      <CollapseExplorer />
      <ExplainBack prompt={<>Why is the null space the information a map throws away? Answer in two sentences, without a formula.</>}>
        <p>Inputs that differ by a null vector land on the same output, so the output can never tell them apart. Everything along the null directions is lost, and nothing else.</p>
      </ExplainBack>

      <h4>Special solutions: a null vector is a dependency</h4>
      <p>
        To find null vectors of the 3×4 matrix, set one free variable to 1, the others to 0, and let the pivot variables cancel it. Each result is a <Term id="special-solution">special solution</Term>: <M>{String.raw`\ce{\mathbf{s}_1} = (-2, 1, 0, 0)`}</M> from free column 2 and <M>{String.raw`\ce{\mathbf{s}_2} = (-2, 0, -1, 1)`}</M> from free column 4.
      </p>
      <p>
        Read <Sym c="e">s1</Sym> aloud as a recipe: <M>{String.raw`-2\,\ca{\mathbf{a}_1} + 1\,\cb{\mathbf{a}_2} = \mathbf{0}`}</M>. Column 2 is exactly twice column 1: a <b>dependency among the columns</b>. Every free column gives one such sentence, and together they span the null space, a plane inside <M>{String.raw`\mathbb{R}^4`}</M>. The code writes lesson 04&apos;s elimination as a short function.
      </p>
      <PyStep nb={nullNb} id="special">
        <p>Guess first: which columns hold pivots, and what does <code>A @ s1</code> print?</p>
      </PyStep>
      <KeyIdea
        id="null-vectors-are-column-dependencies"
        breaks={<>Exact dependencies need exact data. Measured columns are only <em>nearly</em> dependent (the noise box, below).</>}
      >
        <p>A null vector lists weights that make the columns cancel, so <b>every wasted column hands you one null direction</b>. That links the two spaces: arrows the output side wastes are directions the input side crushes.</p>
      </KeyIdea>
      <p>
        <Hi>The sheet of reach and the sheet of blindness are two views of one fact: which columns are repeats.</Hi>
      </p>

      <h4>Running example: food portion estimation, scale is a null direction</h4>
      <p>
        A pinhole camera sees a plate of width <M>{String.raw`w`}</M> at distance <M>{String.raw`d`}</M> as <M>{String.raw`p = f\,w/d`}</M> pixels. With <M>{String.raw`p = 200`}</M> px and <M>{String.raw`f = 800`}</M> px this is one equation in two unknowns, <M>{String.raw`w - 0.25\,d = 0`}</M>, with matrix <M>{String.raw`[1,\; -0.25]`}</M>. Its null line passes through <Sym c="e">v</Sym> = (0.25, 1): a 0.25 m plate at 1 m and a 0.5 m plate at 2 m give the same photo. Recovering 3D food size from 2D input is the central difficulty of dietary assessment (<a href="https://arxiv.org/abs/2602.05078" target="_blank" rel="noreferrer">Vinod and Zhu, 2026</a>). A reference card of known size adds a second equation, <M>{String.raw`d = 0.6`}</M>, and the ambiguity is gone.
      </p>
      <PyStep nb={nullNb} id="food">
        <p>Guess first: how wide do the two plates look, and what is the rank once the card is added?</p>
      </PyStep>
      <p>
        Fall detection has the same blindness. In the simplest camera model a 2D keypoint keeps (x, y) and drops the depth, so its matrix <M>{String.raw`\begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \end{bmatrix}`}</M> has the depth axis as its null space: a hip moving 0.8 m straight toward the camera moves no keypoint. A real pinhole camera is not linear, but the blindness survives: a point moving along its own line of sight stays on the same pixel.
      </p>
      <KeyIdea
        id="ambiguity-is-a-null-direction"
        breaks={<>A noisy extra equation pins the ambiguity down only loosely: a direction the data barely sees stays poorly determined (<Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link>).</>}
      >
        <p>Two answers fit the data equally well exactly when they differ by a null vector. <b>To remove an ambiguity, add an equation that sees the null direction</b>: a reference card for scale, a second camera for depth.</p>
      </KeyIdea>
      <InTheWild title="The camera center is a null space" field="Vision">
        <p>
          A camera maps a homogeneous world point (four numbers) to a homogeneous image point (three) with a 3×4 matrix <M>{String.raw`P`}</M>. The one point that cannot be imaged, because it maps to zero, is the camera center <M>{String.raw`\mathbf{C}`}</M>: Hartley and Zisserman&apos;s <em>Multiple View Geometry</em> (section 6.1) states <M>{String.raw`P\mathbf{C} = \mathbf{0}`}</M>. A rank-3 matrix with 4 columns has a one-dimensional null space, so the center is its null vector (<Link to="/deep/camera-matrix#the-camera-center-is-the-null-space-of-p">deep dive D1</Link>).
        </p>
      </InTheWild>
      <p>
        The code builds <M>{String.raw`P = K[R \mid -R\mathbf{c}]`}</M> and recovers the center by fixing its last coordinate to 1 and solving the remaining 3×3 system. Libraries use the SVD instead (SciPy&apos;s <code>null_space</code>, lesson 12A).
      </p>
      <PyStep nb={nullNb} id="camera">
        <p>Guess first: what is the rank of <code>P</code>, and which world point comes back?</p>
      </PyStep>

      <H3>Rank-nullity: dimensions add up</H3>
      <p>
        Count the two sheets on the 3×4 example, which has 4 input directions. Its rank is 2, so two land on <M>{String.raw`C(A)`}</M>, and its null space has 2 special solutions. Two kept, two crushed, <M>{String.raw`2 + 2 = 4`}</M>.
      </p>
      <Math>{String.raw`\dim C(A) + \dim N(A) = n \qquad\text{that is,}\quad r + (n - r) = n`}</Math>
      <p>
        In words: the <Term id="rank-nullity-theorem">rank-nullity theorem</Term> says the <M>{String.raw`n`}</M> input directions split into <M>{String.raw`r`}</M> that land on the column space and <M>{String.raw`n - r`}</M> that are crushed. A 5×8 matrix of rank 3 has a 5-dimensional null space.
      </p>
      <KeyIdea
        id="kept-plus-crushed"
        breaks={<>In floating point the rank comes from a tolerance. And the split counts dimensions, not coordinates: the crushed directions are rarely along the axes.</>}
      >
        <p>Every input direction is <b>either kept or crushed: r land on the column space and n minus r vanish</b>. Each column is new information or a repeat, and each repeat is exactly one crushed direction.</p>
      </KeyIdea>
      <Algebra title="rank-nullity from elimination" kind="derivation">
        <p>After elimination every one of the <M>{String.raw`n`}</M> columns is a pivot column or a free column, with no third kind.</p>
        <Math>{String.raw`\dim C(A) = r \quad (\text{pivot columns of } A \text{ are independent and span } C(A))`}</Math>
        <p>Every free column is a mix of earlier ones, so the pivot columns already reach everything the free ones do.</p>
        <Math>{String.raw`\dim N(A) = n - r \quad (\text{one special solution per free column})`}</Math>
        <p>The special solutions are independent because each has its own 1 where the others have 0, and they span the null space because a null vector is fixed by its free entries. Add the counts: <M>{String.raw`r + (n - r) = n`}</M>. A column is new information (pivot) or a repeat (free), and each repeat is one null direction.</p>
      </Algebra>
      <p>
        Press Step to lower the rank, or change <M>{String.raw`m`}</M> and <M>{String.raw`n`}</M>, and watch the crushed and unreachable parts change.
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
        A wide matrix always has a null vector, so more unknowns than equations means infinitely many solutions. A tall matrix with independent columns loses no information, yet cannot reach every output; its <M>{String.raw`m - r`}</M> unreachable directions get a name in <Link to="/course/05b-four-subspaces#row-space-and-left-null-space">lesson 05B</Link>.
      </p>
      <PyStep nb={nullNb} id="count">
        <p>Guess first: for a 6×8 matrix built as (6×2)(2×8), what are the rank and the null dimension, and what do two inputs that differ by a null vector do?</p>
      </PyStep>
      <p>
        A thin matrix times a flat one is the shape of a LoRA update, the paper line below, and a handy way to build a test matrix of a chosen rank.
      </p>
      <GoesWrong
        title="An estimator that ignores its null space"
        symptom={<>Pose or calibration parameters jump from run to run while the fit residual stays the same.</>}
        cause={<>A nonzero null vector means a whole family of parameters explains the data equally well, and the solver picks a different member each time.</>}
        fix={<>Print <code>matrix_rank</code> next to the number of unknowns. If they differ, add the missing constraint: a reference length, a fixed first camera, or a minimum-norm regularizer.</>}
      />
      <GoesWrong
        title="A null space that noise hides"
        symptom={<>The null space comes back empty for a matrix that should be rank-deficient, so the code treats the answer as unique.</>}
        cause={<>With noise, a repeated column is repeated only up to 1e-6, and a tolerance near machine precision counts that sliver as a new direction.</>}
        fix={<>Sweep the tolerance, find the plateau where the rank stops changing, and use a value inside it everywhere.</>}
      />
      <PyStep nb={nullNb} id="bug">
        <p>This cell has a bug and nothing crashes. Guess first: what rank does each tolerance report, and how many null directions should rank 1 in 5 parameters give?</p>
      </PyStep>
      <InTheWild title="Self-motion of a redundant arm" field="Robotics">
        <p>
          A 7-joint arm doing a 6-DOF hand task has a 6×7 Jacobian, so its null space has dimension at least <M>{String.raw`7 - 6 = 1`}</M>. Elias and Wen write that a 7-DOF arm has &quot;one redundant DOF which does not change the motion of the end effector&quot; (<a href="https://arxiv.org/abs/2307.13122" target="_blank" rel="noreferrer">arXiv 2307.13122</a>). The elbow swings around the shoulder-to-wrist line while the hand stays still, which is used to avoid obstacles.
        </p>
      </InTheWild>

      <PaperWrites
        paper="Hu et al., LoRA: Low-Rank Adaptation of Large Language Models (ICLR 2022)"
        href="https://arxiv.org/abs/2106.09685"
        tex={String.raw`h = W_0 x + \Delta W x = W_0 x + BAx`}
        where="Section 4.1, eq. (3)"
      >
        <p>{`The paper writes: "For a pre-trained weight matrix W0 ∈ R^{d×k}, we constrain its update by representing the latter with a low-rank decomposition W0 + ΔW = W0 + BA, where B ∈ R^{d×r}, A ∈ R^{r×k}, and the rank r ≪ min(d, k)." Decoded:`}</p>
        <ul>
          <li><M>{String.raw`x`}</M> is the input with <M>{String.raw`k`}</M> numbers and <M>{String.raw`h`}</M> the output with <M>{String.raw`d`}</M>. <M>{String.raw`\Delta W = BA`}</M> is a <M>{String.raw`d \times k`}</M> matrix, our <code>dW</code> in the cell.</li>
          <li>Its column space sits inside that of <M>{String.raw`B`}</M>, an <M>{String.raw`r`}</M>-dimensional sheet in <M>{String.raw`\mathbb{R}^d`}</M>: the update pushes outputs along only <M>{String.raw`r`}</M> directions.</li>
          <li>By rank-nullity its null space has dimension at least <M>{String.raw`k - r`}</M>, so almost every input direction is invisible to it.</li>
        </ul>
        <p>Notation clash: the paper&apos;s <M>{String.raw`A`}</M> is the <M>{String.raw`r \times k`}</M> down-projection (the cell&apos;s <code>down</code>), not this lesson&apos;s <M>{String.raw`A`}</M>. Its <M>{String.raw`d \times k`}</M> has <M>{String.raw`d`}</M> outputs and <M>{String.raw`k`}</M> inputs, and its <M>{String.raw`r`}</M> is our rank.</p>
      </PaperWrites>

      <FurtherReading
        items={[
          { title: 'MIT 18.06 Linear Algebra, lecture 6: Column space and nullspace (Gilbert Strang, Spring 2010)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-6-column-space-and-nullspace/', why: 'The two subspaces of this lesson, taught from the column picture.' },
          { title: 'MIT 18.06 Linear Algebra, lecture 7: Solving Ax = 0: pivot variables, special solutions (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-7-solving-ax-0-pivot-variables-special-solutions/', why: 'Special solutions and the free-variable count worked on a full example.' },
          { title: 'Essence of linear algebra, chapter 7: Inverse matrices, column space and null space (3Blue1Brown)', href: 'https://www.3blue1brown.com/lessons/inverse-matrices', why: 'The same ideas as moving pictures of the grid.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Before debugging a solver or an estimator, check the rank and null space of its matrix. A nonzero null vector means a family of inputs (poses, parameters, joint angles) that the data cannot tell apart, and no amount of data will pin it down: add a constraint. When you test rank, pick the tolerance from the plateau, not the default.
        </p>
      </Note>

      <CanSay>
        <li>The column space is everything the map can reach: a flat sheet whose dimension is the rank.</li>
        <li>Ax = b is solvable exactly when b is on the sheet, so adding b as a column leaves the rank unchanged.</li>
        <li>A few arrows cannot fill a big space, so a tall matrix never reaches every output.</li>
        <li>Elimination keeps how columns depend on each other, so take basis vectors from the original pivot columns.</li>
        <li>The null space is the part of the input the map cannot see: the information it throws away.</li>
        <li>A null vector is a dependency among the columns, and each free column gives one.</li>
        <li>Two answers fit equally well exactly when they differ by a null vector, so add an equation that sees it.</li>
        <li>Every input direction is kept or crushed, so r plus n minus r equals n.</li>
      </CanSay>

      <Checks>
        <Check q="A matrix sends two different inputs to the same output. What does that say about its null space, and does it depend on which output it is?">
          <p>
            Then <M>{String.raw`A(\mathbf{x} - \mathbf{y}) = \mathbf{0}`}</M>, so <M>{String.raw`\mathbf{x} - \mathbf{y}`}</M> is a nonzero null vector and the null space is bigger than <M>{String.raw`\{\mathbf{0}\}`}</M>. It does not depend on the output: every reachable output is hit by one input plus the whole null space.
          </p>
        </Check>
        <Check q="A 5×8 matrix has rank 3. Give the dimensions of its column space and null space, and say whether Ax = b can be solved for every b in R^5.">
          <p>
            The column space has dimension 3 and the null space <M>{String.raw`8 - 3 = 5`}</M>. It cannot be solved for every <M>{String.raw`\mathbf{b}`}</M>: a 3-dimensional sheet is a thin slice of <M>{String.raw`\mathbb{R}^5`}</M>, and solvability for all <M>{String.raw`\mathbf{b}`}</M> needs <M>{String.raw`r = m = 5`}</M>. When a solution exists it comes with a 5-parameter family of others.
          </p>
        </Check>
        <Check q="A 3×4 camera matrix has rank 3. What is the dimension of its null space, and what point of the world does a null vector represent?">
          <p>
            Dimension <M>{String.raw`4 - 3 = 1`}</M>, a single line of homogeneous 4-vectors. Scaling does not change a homogeneous point, so the line is one world point: the camera center, which projects to zero instead of to a pixel.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
