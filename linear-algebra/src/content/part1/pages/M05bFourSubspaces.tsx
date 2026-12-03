import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Sym, Table, Term } from '../../../components'
import { subspacesNb } from '../notebooks/m05b'
import { CombineEquations } from '../widgets/m05b/CombineEquations'
import { BigPictureFig } from '../widgets/m05b/figures'
import { SplitB } from '../widgets/m05b/SplitB'
import { SubspaceExplorer } from '../widgets/m05b/SubspaceExplorer'
import '../styles/m05b.css'

export default function M05bFourSubspaces() {
  return (
    <div className="m05b">
      <Refresher>
        <ul>
          <li>From <Link to="/course/05a-column-and-null-space#column-space-every-output-you-can-reach">lesson 05A</Link>: the column space is every output <M>{String.raw`A\mathbf{x}`}</M> can reach, the <Link to="/course/05a-column-and-null-space#null-space-every-input-that-vanishes">null space</Link> is every input sent to zero, and <Link to="/course/05a-column-and-null-space#rank-nullity-dimensions-add-up">rank-nullity</Link> says <M>{String.raw`r + (n - r) = n`}</M>.</li>
          <li>From <Link to="/course/02-matrix-as-function">lesson 02</Link>: entry <M>{String.raw`i`}</M> of <M>{String.raw`A\mathbf{x}`}</M> is row <M>{String.raw`i`}</M> of <M>{String.raw`A`}</M> times <M>{String.raw`\mathbf{x}`}</M>. From <Link to="/course/01-vectors-and-spaces">lesson 01</Link>: a basis is a recipe.</li>
        </ul>
      </Refresher>

      <p>
        A matrix forgets some inputs and cannot make some outputs. Lesson 05A treated these as two separate facts. Is there one picture that shows what the map keeps, loses and can never produce? There is, and it needs only two more subspaces: the ones you get by reading the matrix by rows. When a fit to the shelf photo leaves error that will not go away, this picture says where it lives.
      </p>
      <BigPictureFig />
      <p>
        The lesson fills this picture in piece by piece. In four plain sentences:
      </p>
      <ul>
        <li><Sym c="a">Row space</Sym>: what the map can <b>see</b>, the inputs it responds to.</li>
        <li><Sym c="e">Null space</Sym>: what it is <b>blind</b> to, the inputs it sends to zero.</li>
        <li><Sym c="c">Column space</Sym>: what it can <b>produce</b>, every output it reaches.</li>
        <li><Sym c="b">Left null space</Sym>: what it can <b>never produce</b>, which becomes a consistency check and the leftover error.</li>
      </ul>

      <H3>Row space and left null space</H3>
      <p>
        Keep one matrix for the whole lesson. It has 3 rows and 4 columns, so it maps <M>{String.raw`\mathbb{R}^4`}</M> to <M>{String.raw`\mathbb{R}^3`}</M>:
      </p>
      <Math>{String.raw`A = \begin{bmatrix} 1 & 0 & 2 & 1 \\ 0 & 1 & 1 & 1 \\ 1 & 1 & 3 & 2 \end{bmatrix}`}</Math>
      <p>
        By columns (lesson 05A): column 3 is <M>{String.raw`2\mathbf{a}_1 + \mathbf{a}_2`}</M> and column 4 is <M>{String.raw`\mathbf{a}_1 + \mathbf{a}_2`}</M>, so the rank is <M>{String.raw`r = 2`}</M> and the null space has dimension 2. Now read it by rows. Each row has 4 entries, so each is a vector in the <em>input</em> space, and by lesson 02 entry <M>{String.raw`i`}</M> of <M>{String.raw`A\mathbf{x}`}</M> is row <M>{String.raw`i`}</M> times <M>{String.raw`\mathbf{x}`}</M>. <b>Each row is a measurement of the input</b>, and <M>{String.raw`A\mathbf{x}`}</M> is what the three sensors report. The span of the rows is the <Term id="row-space">row space</Term>, written <M>{String.raw`C(A^\top)`}</M>.
      </p>
      <KeyIdea
        id="row-space-is-what-the-map-sees"
        breaks={<>&quot;Sees&quot; means &quot;responds to&quot;, not &quot;reports faithfully&quot;: the map may stretch one row direction far more than another (<Link to="/course/12a-svd">lesson 12A</Link>). What it cannot respond to at all is the null space, next.</>}
      >
        <p>Each row of <M>{String.raw`A`}</M> is a measurement direction in the input space, and <M>{String.raw`A\mathbf{x}`}</M> only reports how <M>{String.raw`\mathbf{x}`}</M> lines up with the rows. <b>The row space is every direction the map can see</b>; the rest of the input space is invisible to it.</p>
      </KeyIdea>
      <h4>Rows and columns agree on the rank</h4>
      <p>
        The third row is the sum of the first two, so the third sensor adds nothing: two rows are independent. Counting independent columns also gave 2. Is that a coincidence?
      </p>
      <PyStep nb={subspacesNb} id="rows">
        <p>Guess first: what is the rank of <code>A</code> and of <code>A.T</code>? And which weights on the three rows make a combination that cancels completely?</p>
      </PyStep>
      <KeyIdea
        id="rank-counts-from-both-sides"
        breaks={<>It holds for every matrix, but with measured data &quot;independent&quot; needs a tolerance: the rank is where the gap in the singular values falls (<Link to="/course/12a-svd">lesson 12A</Link>). We check it numerically here, not prove it.</>}
      >
        <p>Elimination only adds multiples of rows to rows, so it never changes the row space, and <b>each pivot sits in exactly one row and one column</b>. Counting independent rows and counting independent columns therefore find the same number, the rank.</p>
      </KeyIdea>
      <h4>The mirror question: weights on the rows</h4>
      <p>
        Lesson 05A asked which inputs make <M>{String.raw`A\mathbf{x} = \mathbf{0}`}</M>. Ask the mirror question: which weights <Sym c="b">y</Sym> on the <em>rows</em> make the combination vanish, <M>{String.raw`\cb{\mathbf{y}}^\top A = \mathbf{0}^\top`}</M>? In words: <b>a left null vector is a recipe of rows that cancels completely</b>. These vectors form the <Term id="left-null-space">left null space</Term>, <M>{String.raw`N(A^\top)`}</M>: &quot;left&quot; because <M>{String.raw`\mathbf{y}^\top`}</M> multiplies from the left, and the null space of <M>{String.raw`A^\top`}</M> because transposing gives <M>{String.raw`A^\top\mathbf{y} = \mathbf{0}`}</M>. One weight per row, so <M>{String.raw`\mathbf{y}`}</M> lives in the output space <M>{String.raw`\mathbb{R}^m`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>How many dimensions does the left null space of our matrix have? Apply rank-nullity to <M>{String.raw`A^\top`}</M>: it has 3 columns and the same rank 2.</p>
      </Note>
      <p>
        <M>{String.raw`3 - 2 = 1`}</M>, in general <M>{String.raw`m - r`}</M>, and the line is the recipe we spotted: <M>{String.raw`\cb{\mathbf{y}} = (1, 1, -1)`}</M>. What is it good for? Write <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> as three equations, add the first two and subtract the third:
      </p>
      <Math>{String.raw`\begin{aligned} x_1 + 2x_3 + x_4 &= b_1 \\ x_2 + x_3 + x_4 &= b_2 \\ x_1 + x_2 + 3x_3 + 2x_4 &= b_3 \end{aligned} \qquad\Longrightarrow\qquad 0 = b_1 + b_2 - b_3`}</Math>
      <p>
        Every <M>{String.raw`x`}</M> cancels, so the right side must too, or the system is not <Term id="consistent-system">consistent</Term>. For <M>{String.raw`\mathbf{b} = (3, 2, 5)`}</M> you get the harmless <M>{String.raw`0 = 0`}</M>. For <M>{String.raw`\mathbf{b} = (3, 2, 6)`}</M> you get <M>{String.raw`0 = -1`}</M>, and no <M>{String.raw`\mathbf{x}`}</M> can fix that.
      </p>
      <KeyIdea
        id="left-null-is-a-consistency-check"
        breaks={<>With noisy data nothing is exactly in the left null space: the recipe returns a small nonzero number, and how small is acceptable is a least-squares question (<Link to="/course/07-least-squares#when-there-is-no-exact-answer">lesson 07</Link>).</>}
      >
        <p>A recipe of equations that cancels every unknown must also cancel the right-hand side. <b>If it leaves <M>{String.raw`0 = \text{something}`}</M>, the system is contradictory</b>: redundant sensors that disagree. This turns 05A&apos;s &quot;b is off the sheet&quot; into a test.</p>
      </KeyIdea>
      <p>
        The widget uses the 3×3 version (drop the fourth column). Sweep the weight on equation 3: the left bars collapse at <M>{String.raw`-1`}</M>. Then switch to <M>{String.raw`\mathbf{b} = (3, 2, 6)`}</M> and the right bar refuses to.
      </p>
      <CombineEquations />
      <p>
        The shelf counter from lesson 05A makes this concrete. It reports (left count, right count, total), so it has three outputs from two unknowns. The recipe <M>{String.raw`\cb{\mathbf{y}} = (1, 1, -1)`}</M> says &quot;left plus right minus total&quot;: it cancels both unknown counts, so every real report must give 0.
      </p>
      <PyStep nb={subspacesNb} id="consistency">
        <p>Guess first: which of the five reports is impossible, and what does <code>reports @ y</code> show for it?</p>
      </PyStep>
      <p>
        These are the <Term id="four-fundamental-subspaces">four fundamental subspaces</Term> (<M>{String.raw`A`}</M> is <M>{String.raw`m\times n`}</M> of rank <M>{String.raw`r`}</M>):
      </p>
      <Table>
        <thead>
          <tr><th>Subspace</th><th>Lives in</th><th>Dim</th><th>In words</th><th>A basis</th></tr>
        </thead>
        <tbody>
          <tr><td><Sym c="a">Row space</Sym> <M>{String.raw`C(A^\top)`}</M></td><td><M>{String.raw`\mathbb{R}^n`}</M></td><td className="num"><M>{String.raw`r`}</M></td><td>What the map sees</td><td>Nonzero rows of the echelon form</td></tr>
          <tr><td><Sym c="e">Null space</Sym> <M>{String.raw`N(A)`}</M></td><td><M>{String.raw`\mathbb{R}^n`}</M></td><td className="num"><M>{String.raw`n-r`}</M></td><td>What it is blind to</td><td>Special solutions, one per free column</td></tr>
          <tr><td><Sym c="c">Column space</Sym> <M>{String.raw`C(A)`}</M></td><td><M>{String.raw`\mathbb{R}^m`}</M></td><td className="num"><M>{String.raw`r`}</M></td><td>What it can produce</td><td>Pivot columns of <M>{String.raw`A`}</M></td></tr>
          <tr><td><Sym c="b">Left null space</Sym> <M>{String.raw`N(A^\top)`}</M></td><td><M>{String.raw`\mathbb{R}^m`}</M></td><td className="num"><M>{String.raw`m-r`}</M></td><td>What it can never produce</td><td>Null space of <M>{String.raw`A^\top`}</M></td></tr>
        </tbody>
      </Table>
      <p>
        On our matrix the input space has <M>{String.raw`2 + 2 = 4`}</M> dimensions and the output space <M>{String.raw`2 + 1 = 3`}</M>. The cell finds all four bases with the elimination of lessons 04 and 05A (SciPy&apos;s <code>null_space</code> and <code>orth</code> do it through the SVD, <Link to="/course/12a-svd">lesson 12A</Link>).
      </p>
      <PyStep nb={subspacesNb} id="bases">
        <p>Guess first: how many columns will each basis have, and what should a row-space basis times a null basis be?</p>
      </PyStep>
      <InTheWild title="The epipole is a null vector" field="Vision">
        <p>
          Two photos of one scene are related by a 3×3 <em>fundamental matrix</em> <M>{String.raw`F`}</M> of rank 2, so both its null spaces are lines. The null vector <M>{String.raw`\mathbf{e}`}</M> with <M>{String.raw`F\mathbf{e} = \mathbf{0}`}</M> is the epipole in the first image, and the left null vector <M>{String.raw`\mathbf{e}'`}</M> with <M>{String.raw`\mathbf{e}'^\top F = \mathbf{0}^\top`}</M> is the epipole in the second (convention of Hartley and Zisserman&apos;s textbook, summarized on <a href="https://en.wikipedia.org/wiki/Fundamental_matrix_(computer_vision)" target="_blank" rel="noreferrer">Wikipedia</a>).
        </p>
      </InTheWild>
      <GoesWrong
        title="The null vector of the wrong matrix"
        symptom={<>The epipole you computed lands far from where the other camera is, or <code>F @ e</code> is nowhere near zero when you expected it to vanish.</>}
        cause={<>A matrix <code>F</code> has two null vectors that live in different spaces: the null space of <code>F</code> is in the input space, and the null space of <code>F.T</code> is in the output space. Taking the first where you needed the second returns a perfectly good unit vector that solves a different equation.</>}
        fix={<>Name each vector by the side it lives on and test both products against zero: <code>F @ e1</code> and <code>e2 @ F</code>.</>}
      />
      <PyStep nb={subspacesNb} id="epipole">
        <p>This cell has a bug and NumPy raises nothing. Guess first: will the computed <code>e2</code> land where camera 1 really appears in image 2, and will <code>e2 @ F</code> be zero?</p>
      </PyStep>

      <H3>Orthogonal pairs</H3>
      <p>
        The four subspaces come as two pairs at right angles. Start with the smallest case, the flat matrix of <Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>, <M>{String.raw`\begin{bmatrix} 1 & 2 \\ 0.5 & 1 \end{bmatrix}`}</M>. The second row is half the first, so the rank is 1 and the row space is the line through <M>{String.raw`\ca{(1, 2)}`}</M>. The null vector is <M>{String.raw`\ce{(-2, 1)}`}</M>. Their dot product (the sum of products, which <Link to="/course/06-dot-products-and-projection#what-the-dot-product-measures">lesson 06</Link> builds out) is <M>{String.raw`1\cdot(-2) + 2\cdot 1 = 0`}</M>, so the two lines cross at a right angle.
      </p>
      <p>
        The same holds for a single row <M>{String.raw`[a\ b\ c]`}</M>: its null space is the plane <M>{String.raw`ax + by + cz = 0`}</M>, and the row <M>{String.raw`(a, b, c)`}</M> is the plane&apos;s normal vector.
      </p>
      <KeyIdea
        id="zero-means-perpendicular-to-rows"
        breaks={<>&quot;Perpendicular&quot; here means only &quot;the sum of products is zero&quot;. <Link to="/course/06-dot-products-and-projection">Lesson 06</Link> turns that into length and angle.</>}
      >
        <p>Entry <M>{String.raw`i`}</M> of <M>{String.raw`A\mathbf{x}`}</M> is row <M>{String.raw`i`}</M> dotted with <M>{String.raw`\mathbf{x}`}</M>. <b>Sent to zero means perpendicular to every row</b>, so the null space is exactly what stands at a right angle to the row space.</p>
      </KeyIdea>
      <Algebra title="why the row space is perpendicular to the null space" kind="derivation">
        <p>If <M>{String.raw`A\mathbf{x} = \mathbf{0}`}</M>, every entry is zero, and entry <M>{String.raw`i`}</M> is the dot product <M>{String.raw`\mathbf{r}_i^\top\mathbf{x}`}</M> of row <M>{String.raw`i`}</M> with <M>{String.raw`\mathbf{x}`}</M>. So <M>{String.raw`\mathbf{x}`}</M> is perpendicular to every row. Any vector in the row space is a combination of rows, and that is perpendicular too, term by term:</p>
        <Math>{String.raw`(c_1\mathbf{r}_1 + c_2\mathbf{r}_2 + \dots)^\top\mathbf{x} = c_1\,\mathbf{r}_1^\top\mathbf{x} + c_2\,\mathbf{r}_2^\top\mathbf{x} + \dots = 0`}</Math>
        <p>Run it backwards and a vector perpendicular to every row makes every entry of <M>{String.raw`A\mathbf{x}`}</M> zero. The two statements are the same sum of products read from two sides.</p>
      </Algebra>
      <p>
        The second pair is free. Apply the argument to <M>{String.raw`A^\top`}</M>: its rows are the columns of <M>{String.raw`A`}</M>, so <M>{String.raw`N(A^\top)`}</M> is perpendicular to <M>{String.raw`C(A)`}</M>. Our columns <M>{String.raw`(1,0,1)`}</M> and <M>{String.raw`(0,1,1)`}</M> have dot product 0 with <M>{String.raw`(1,1,-1)`}</M>.
      </p>
      <p>
        Try it. On the input side the violet arrow <Sym c="d">x</Sym> splits into a teal part along the row line and an amber part along the null line. Drag the tip: the amber part changes, yet <M>{String.raw`A\mathbf{x}`}</M> follows only the teal part. Switch to Output for the column space and left null space, or to a full-rank preset, where the null space shrinks to a point.
      </p>
      <SubspaceExplorer follow={{ nb: subspacesNb, x: 'x', matrix: 'M' }} />
      <KeyIdea
        id="every-input-splits"
        breaks={<>In higher dimensions you cannot draw it, but the counts still hold: the pieces have <M>{String.raw`r`}</M> and <M>{String.raw`n-r`}</M> dimensions and fill <M>{String.raw`\mathbb{R}^n`}</M>. For a noisy measured matrix the exact null space is usually just <M>{String.raw`\mathbf{0}`}</M>; the &quot;nearly blind&quot; directions are the small singular values of <Link to="/course/12a-svd">lesson 12A</Link>.</>}
      >
        <p>The two subspaces are perpendicular and their dimensions add up to <M>{String.raw`n`}</M>, so they fill the space. <b>Every input is exactly one seen part plus one unseen part</b>, and the map keeps the first and erases the second. The output side splits the same way.</p>
      </KeyIdea>
      <Math>{String.raw`\cd{\mathbf{x}} = \ca{\mathbf{x}_{\text{row}}} + \ce{\mathbf{x}_{\text{null}}}, \qquad A\mathbf{x} = A\,\ca{\mathbf{x}_{\text{row}}} + \underbrace{A\,\ce{\mathbf{x}_{\text{null}}}}_{\mathbf{0}}`}</Math>
      <p>
        In words: split <Sym c="d">x</Sym> into what the rows can see and what they cannot, and the map only ever uses the first. <Hi>The matrix cannot tell x from its row-space part.</Hi> How do you compute the two parts? A basis is a recipe (lesson 01): put a row-space basis and a null basis side by side. Together they fill the space, so that square matrix is invertible, <code>solve</code> returns the recipe for <Sym c="d">x</Sym>, and the two halves of the recipe are the two parts.
      </p>
      <PyStep nb={subspacesNb} id="split">
        <p>Guess first: for <code>x = (3, 0)</code>, what do <code>M @ x</code> and <code>M @ x_row</code> give, and do the squared lengths of the two parts add up to that of <code>x</code> (Pythagoras, because they are perpendicular)? Edit <code>x</code> and watch the widget follow.</p>
      </PyStep>
      <ExplainBack prompt={<>Why is every vector that a matrix sends to zero perpendicular to every row of it? Answer in two sentences, without a formula.</>}>
        <p>Each entry of the output is one row dotted with the input. If all entries are zero, the input has zero dot product with every row, which is what perpendicular means, and so with every combination of rows too.</p>
      </ExplainBack>

      <H3>The big picture of solvability</H3>
      <p>
        Back to the opening figure, now with every piece earned. The input space splits into <Sym c="a">row space</Sym> and <Sym c="e">null space</Sym>, the output space into <Sym c="c">column space</Sym> and <Sym c="b">left null space</Sym>. On the row space the map is one to one: two different row-space vectors never land together, because their difference would be a row-space vector sent to zero, and a vector in both perpendicular subspaces is perpendicular to itself, so it is <M>{String.raw`\mathbf{0}`}</M>.
      </p>
      <KeyIdea
        id="row-space-to-column-space"
        breaks={<>&quot;Perfect&quot; means invertible, not distance-preserving: the correspondence may stretch some directions and squash others (<Link to="/course/12a-svd">lesson 12A</Link>). And the picture draws lines; in <M>{String.raw`\mathbb{R}^n`}</M> the numbers <M>{String.raw`r,\ n-r,\ r,\ m-r`}</M> are what stays true.</>}
      >
        <p>The map is a perfect correspondence between two spaces of the same dimension <M>{String.raw`r`}</M>: <b>the row space is carried one to one onto the column space</b>. Everything else is lost on the way in (the null space goes to 0) or never reached on the way out (the left null space).</p>
      </KeyIdea>
      <p>
        That reads <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> at a glance. Split the target the same way as the input:
      </p>
      <Math>{String.raw`\mathbf{b} = \cc{\mathbf{b}_{\text{col}}} + \cb{\mathbf{b}_{\text{left}}}`}</Math>
      <p>
        In words: the matrix can produce the first part and never the second, so <b>the system is solvable exactly when <M>{String.raw`\cb{\mathbf{b}_{\text{left}}} = \mathbf{0}`}</M></b>, the same test as the recipe above. The widget uses the 3×3 matrix again. Sweep <M>{String.raw`b_3`}</M>: the dashed pink arrow shrinks as <M>{String.raw`\mathbf{b}`}</M> nears the plane and vanishes at <M>{String.raw`b_3 = b_1 + b_2`}</M>. (It is a 3D sketch, so right angles will not look square.)
      </p>
      <SplitB follow={{ nb: subspacesNb, name: 'b' }} />
      <PyStep nb={subspacesNb} id="bsplit">
        <p>Guess first: for <code>b = (3, 2, 6)</code>, which way does <code>b_left</code> point along <code>(1, 1, -1)</code>, and how long is it? Edit <code>b</code> and watch the widget follow.</p>
      </PyStep>
      <KeyIdea
        id="leftover-is-unfixable-error"
        breaks={<>With noisy data <M>{String.raw`\mathbf{b}`}</M> is almost never exactly in the column space, so the left part is never exactly 0. The real question is whether it is noise-sized or a sign that the model is wrong (<Link to="/course/07-least-squares#when-there-is-no-exact-answer">lesson 07</Link>).</>}
      >
        <p>When <M>{String.raw`\mathbf{b}`}</M> is off the column space, the best input still matches <M>{String.raw`\cc{\mathbf{b}_{\text{col}}}`}</M> and misses <M>{String.raw`\mathbf{b}`}</M> by exactly <M>{String.raw`\cb{\mathbf{b}_{\text{left}}}`}</M>. <b>That leftover is error no input can fix</b>; only different features, more parameters or different equations can.</p>
      </KeyIdea>
      <p>
        The shelf homography shows it. Matching 6 points with <M>{String.raw`h_{33} = 1`}</M> gives 12 equations in 8 unknowns, a 12×8 matrix of rank 8. The column space has 8 dimensions inside <M>{String.raw`\mathbb{R}^{12}`}</M>, so the left null space has 4, and the part of the pixel measurements in those 4 directions is error no homography of this form can remove.
      </p>
      <h4>When there are many solutions</h4>
      <p>
        If <M>{String.raw`\cb{\mathbf{b}_{\text{left}}} = \mathbf{0}`}</M> there are solutions, and the picture says which. Exactly one lies in the row space, and every other solution is that one plus a null vector, because the matrix loses nothing on the row space and erases the null part.
      </p>
      <KeyIdea
        id="shortest-solution-has-no-null-part"
        breaks={<>The shortest solution is the tidiest, not the true one: if the true parameters have a null part, the data cannot see it and the solver drops it (box below).</>}
      >
        <p>All solutions are one solution plus null vectors, and the null part is perpendicular to the row part, so it only adds length. <b>The solution inside the row space is the shortest</b>, the <Term id="minimum-norm-solution">minimum-norm solution</Term> that <code>lstsq</code> and <code>pinv</code> return.</p>
      </KeyIdea>
      <Algebra title="why the row-space solution is the shortest" kind="derivation">
        <p>Split any solution as <M>{String.raw`\ca{\mathbf{x}_{\text{row}}} + \ce{\mathbf{x}_{\text{null}}}`}</M>. The null part is erased, so <M>{String.raw`\ca{\mathbf{x}_{\text{row}}}`}</M> alone is already a solution. The parts are perpendicular, so their squared lengths add, and dropping the null part can only shrink the vector:</p>
        <Math>{String.raw`\lVert\mathbf{x}\rVert^2 = \lVert\ca{\mathbf{x}_{\text{row}}}\rVert^2 + \lVert\ce{\mathbf{x}_{\text{null}}}\rVert^2 \;\ge\; \lVert\ca{\mathbf{x}_{\text{row}}}\rVert^2`}</Math>
        <p>Two row-space solutions would differ by a vector in both the row space and the null space, which is perpendicular to itself and so zero. There is only one.</p>
      </Algebra>
      <PyStep nb={subspacesNb} id="shortest">
        <p>Guess first: which member of the family of solutions is the shortest, and how long does it get when you slide along the null vector?</p>
      </PyStep>
      <p>
        NumPy&apos;s <code>lstsq</code> documents that it returns the smallest 2-norm among equally good solutions (<a href="https://numpy.org/doc/stable/reference/generated/numpy.linalg.lstsq.html" target="_blank" rel="noreferrer">numpy.linalg.lstsq</a>), and <Link to="/course/07-least-squares#when-there-is-no-exact-answer">lesson 07</Link> builds least squares on this split.
      </p>
      <GoesWrong
        title="A minimum-norm answer mistaken for the truth"
        symptom={<>You fit an underdetermined system with <code>lstsq</code>. The parameters reproduce the data perfectly, yet they differ from the known ground truth by a consistent offset, in the same direction on every run.</>}
        cause={<>With more unknowns than independent equations, the data cannot see the null part of the true parameters. <code>lstsq</code> returns the row-space solution, which has none. The truth, with its hidden part, is longer.</>}
        fix={<>Treat the null part as unknown: fix it with a constraint (a known scale, a fixed entry), a prior, or data that raises the rank, and compare <code>matrix_rank(A)</code> with the number of unknowns first.</>}
      />
      <InTheWild title="The null space is the gauge freedom" field="Vision">
        <p>
          In the homogeneous homography fit the 12×9 matrix has rank 8, so any multiple of the null vector solves <M>{String.raw`A\mathbf{h} = \mathbf{0}`}</M> too. The usual cure is the unit-length null vector, or fixing <M>{String.raw`h_{33} = 1`}</M>. The same picture says the camera center is the null vector of the 3×4 projection matrix (<Link to="/deep/camera-matrix">the camera-matrix deep dive</Link>): rank 3 leaves a one-line null space, the point that projects to nowhere.
        </p>
      </InTheWild>
      <ExplainBack prompt={<>Why can no input make the left-null part of <M>{String.raw`\mathbf{b}`}</M>? Answer in two sentences.</>}>
        <p>Every output of the matrix is a combination of its columns, and the left null space is perpendicular to every column. So every output has zero left-null part, whatever the input, and a target with a left-null part cannot be built.</p>
      </ExplainBack>
      <PaperWrites
        paper="Fang et al., AlphaEdit: Null-Space Constrained Knowledge Editing for Language Models (ICLR 2025)"
        href="https://arxiv.org/abs/2410.02355"
        tex={String.raw`(\boldsymbol{W} + \boldsymbol{\Delta}\boldsymbol{P})\boldsymbol{K}_0 = \boldsymbol{W}\boldsymbol{K}_0 = \boldsymbol{V}_0`}
        where="Section 3.2, eq. (10)"
      >
        <p>The abstract says the method &quot;projects perturbation onto the null space of the preserved knowledge before applying it to the parameters&quot;. Decoded:</p>
        <ul>
          <li><M>{String.raw`\boldsymbol{W}`}</M> is a layer&apos;s weight matrix, the columns of <M>{String.raw`\boldsymbol{K}_0`}</M> are the input vectors (&quot;keys&quot;) of the facts to preserve, and <M>{String.raw`\boldsymbol{V}_0 = \boldsymbol{W}\boldsymbol{K}_0`}</M> are the outputs to keep.</li>
          <li><M>{String.raw`\boldsymbol{\Delta}`}</M> is the edit. After the edit each key gives <M>{String.raw`\boldsymbol{W}\boldsymbol{k} + \boldsymbol{\Delta}\boldsymbol{P}\boldsymbol{k}`}</M>, so the output is unchanged exactly when <M>{String.raw`\boldsymbol{\Delta}\boldsymbol{P}\boldsymbol{K}_0 = \boldsymbol{0}`}</M>.</li>
          <li>In this lesson&apos;s terms, the edit <M>{String.raw`\boldsymbol{\Delta}\boldsymbol{P}`}</M> sends every preserved key to zero, so every key is in its null space; equivalently, every row of the edit is perpendicular to every key. <M>{String.raw`\boldsymbol{P}`}</M> keeps only directions no key uses.</li>
        </ul>
        <p>Notation clashes: the paper&apos;s <M>{String.raw`\boldsymbol{P}`}</M> is a projection, not lesson 04&apos;s permutation. What the paper calls the null space of <M>{String.raw`\boldsymbol{K}_0`}</M> is, in this lesson&apos;s naming, the left null space <M>{String.raw`N(\boldsymbol{K}_0^\top)`}</M>, because the edit multiplies <M>{String.raw`\boldsymbol{K}_0`}</M> from the left. Its cut-off, eigenvalues of <M>{String.raw`\boldsymbol{K}_0\boldsymbol{K}_0^\top`}</M> below 1e-2, is lesson 05A&apos;s &quot;tolerance from the gap&quot;.</p>
      </PaperWrites>

      <FurtherReading
        items={[
          { title: 'The Fundamental Theorem of Linear Algebra (Gilbert Strang, American Mathematical Monthly 100(9), 1993, pp. 848 to 855)', href: 'https://www.math.utoronto.ca/nhoell/strang.pdf', why: 'Eight pages, picture-led, and the source of the two-spaces-split-in-two diagram used here.' },
          { title: 'MIT 18.06 Linear Algebra, Spring 2010, lecture 10: The four fundamental subspaces (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-10-the-four-fundamental-subspaces/', why: 'The same four subspaces, worked on small matrices at the board with the dimensions and bases.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          When <code>A x = b</code> has no exact solution, split <code>b</code> in your head: the column-space part is what a fit can match, and the left-null part is error no parameters can remove, so look for better features or equations rather than a better solver. When there are many solutions, <code>lstsq</code> and <code>pinv</code> return the shortest, so compare <code>matrix_rank(A)</code> with the number of unknowns and treat the missing <code>n - r</code> directions as unknown. For a null vector, check its shape and test the product against zero on the correct side.
        </p>
      </Note>

      <CanSay>
        <li>The row space is what the map can see: each row is a measurement direction in the input space.</li>
        <li>Counting independent rows and independent columns gives the same number, the rank.</li>
        <li>A left null vector is a recipe of equations that must cancel b too, so it is a consistency check.</li>
        <li>Sent to zero means perpendicular to every row, so the null space is the right-angle partner of the row space.</li>
        <li>Every input is one seen part plus one unseen part, and the map keeps only the seen part.</li>
        <li>The matrix carries the row space one to one onto the column space, crushes the null space, and never reaches the left null space.</li>
        <li>The left-null part of b is error no input can fix.</li>
        <li>The shortest solution lies in the row space and has no null part.</li>
      </CanSay>

      <Checks>
        <Check q={<>A 4×6 matrix has rank 3. Give the dimension of each of the four subspaces and say which live in <M>{String.raw`\mathbb{R}^6`}</M> and which in <M>{String.raw`\mathbb{R}^4`}</M>.</>}>
          <p>The matrix maps <M>{String.raw`\mathbb{R}^6`}</M> to <M>{String.raw`\mathbb{R}^4`}</M>. Row space 3 and null space <M>{String.raw`6 - 3 = 3`}</M> live in <M>{String.raw`\mathbb{R}^6`}</M> (3 + 3 = 6). Column space 3 and left null space <M>{String.raw`4 - 3 = 1`}</M> live in <M>{String.raw`\mathbb{R}^4`}</M> (3 + 1 = 4).</p>
        </Check>
        <Check q={<>A system <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> has two different solutions. What does their difference tell you, and can <M>{String.raw`A`}</M> be an invertible square matrix?</>}>
          <p>The difference is a nonzero null vector, so there are infinitely many solutions. An invertible square matrix has only <M>{String.raw`\mathbf{0}`}</M> in its null space, so <M>{String.raw`A`}</M> cannot be one.</p>
        </Check>
        <Check q={<>A 3×3 matrix has a null space spanned by (1, 1, 1). What must be true of every row, and what is the dimension of its row space?</>}>
          <p>Every row is perpendicular to the null vector, so its entries add up to 0. The null space has dimension 1, so the rank is 2 and the row space is the plane <M>{String.raw`x + y + z = 0`}</M>, perpendicular to the null line.</p>
        </Check>
      </Checks>
    </div>
  )
}
