import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Sym, Table, Term } from '../../../components'
import { areaNb, chainNb, flatNb, signNb } from '../notebooks/m03'
import { ChainOfMaps } from '../widgets/m03/ChainOfMaps'
import { AdBcFig, CollapseFig } from '../widgets/m03/figures'
import { SignedArea } from '../widgets/m03/SignedArea'
import '../styles/m03.css'

export default function M03Determinant() {
  return (
    <div className="m03">
      <Refresher>
        <ul>
          <li>From <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>: the columns of a matrix are where the basis arrows land, so the unit square lands on the parallelogram those two columns span.</li>
          <li>From <Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>: <M>{String.raw`AB`}</M> applies <M>{String.raw`B`}</M> first, and a reflection flips the picture like a mirror.</li>
        </ul>
      </Refresher>

      <p>
        Facings near the lens fill many pixels on a shelf photo and far ones few, yet the boxes are the same size. To count by area, or turn a pixel blob into square centimetres, you need to know how much a map stretches or shrinks area. Can one number say how much area a map gains or loses, and what happens to it when the map flips the page like a mirror?
      </p>

      <H3>How much does a map scale area?</H3>
      <p>
        Start with the simplest map, <M>{String.raw`A = \mathrm{diag}(2, 3)`}</M>. Its columns are <M>{String.raw`(2, 0)`}</M> and <M>{String.raw`(0, 3)`}</M>, so the unit square lands on a rectangle 2 wide and 3 tall. Area 1 became area 6.
      </p>
      <Note kind="question" label="Predict first">
        <p>By what factor does this map change the area of a unit circle? Decide before you read on.</p>
      </Note>
      <p>
        The circle lands on an ellipse of area <M>{String.raw`\pi\cdot 2\cdot 3 = 6\pi`}</M>, again 6 times. The shear <M>{String.raw`\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M> leans the square into a parallelogram with base 1 and height 1, so its area stays 1: sliding layers sideways keeps base and height.
      </p>
      <p>
        Why does the square tell you about the circle? A linear map treats every spot alike (<Link to="/course/02-matrix-as-function#linear-means-straight-grid-lines">lesson 02</Link>): grid lines stay straight and evenly spaced, so every tiny cell becomes a copy of the same parallelogram. <Hi>A circle, a cat and a food blob are all piles of tiny cells, so they grow by the same factor.</Hi>
      </p>
      <KeyIdea
        id="det-is-area-scale"
        breaks={<>Only square matrices have one. A curved warp (a camera, a homography) obeys this only near one point, where it looks like a matrix. And it says how much, not how: section 5.</>}
      >
        <p>The <b>determinant is the area scale factor</b> of a map: the area of the parallelogram the columns span, which is where the unit square lands. Every region grows by that same factor.</p>
      </KeyIdea>
      <p>
        We write it <Term id="determinant">determinant</Term>, <M>{String.raw`\det A`}</M>. For <M>{String.raw`\mathrm{diag}(a, b)`}</M> it is <M>{String.raw`ab`}</M>, and for the shear it is 1. In 3D the unit cube lands on a slanted box, a <Term id="parallelepiped">parallelepiped</Term>, and <M>{String.raw`\det A`}</M> is its volume. For any region <M>{String.raw`S`}</M>:
      </p>
      <Math>{String.raw`\cc{\text{area}(A\,S)} = |\det A|\cdot\cd{\text{area}(S)}`}</Math>
      <p>
        In words: area after the map is the size of the determinant times area before. The bars drop the sign. A <Term id="signed-area">signed area</Term> is positive when you walk the boundary counter-clockwise and negative when clockwise, and the determinant keeps that sign (next section).
      </p>
      <p>
        Drag the two arrow tips or type entries. The F is the same shape each time, so its area ratio is a second proof that one number is enough. The default columns <M>{String.raw`(3, 1)`}</M> and <M>{String.raw`(1, 2)`}</M> give area 5 (section 4 shows why). Drag one tip onto the line through the other and the area falls to 0.
      </p>
      <SignedArea follow={{ nb: areaNb, name: 'A' }} />
      <h4>Running example: shelf counting and food portions</h4>
      <p>
        Near any one point, a warp from shelf to photo acts like a 2×2 matrix, its local linear part. Say <M>{String.raw`\mathrm{diag}(4, 3)`}</M> pixels per cm near a front facing and <M>{String.raw`\mathrm{diag}(2, 1.5)`}</M> near a back one: determinants 12 and 3. A 200 cm² facing covers 2400 pixels at the front and 600 at the back; backwards, one pixel is 1/12 cm² at the front and 1/3 cm² at the back.
      </p>
      <p>
        Same idea for a food portion. The cell finds a blob&apos;s area (in cm) with the <Term id="shoelace-formula">shoelace formula</Term>, sends its corners through a camera matrix, and compares areas. Rows of <code>blob_cm</code> are points, so the mapped batch is <code>blob_cm @ A.T</code>. Edit <code>A</code> and run it: the widget follows (entries between −3 and 3).
      </p>
      <PyStep nb={areaNb} id="blob">
        <p>Guess first: <code>A</code> has determinant 3. What is the ratio of pixel area to cm² area, whatever the blob&apos;s shape?</p>
      </PyStep>
      <p>
        Dividing a pixel area by the determinant gives square centimetres. <b>The determinant of the local linear part is the conversion factor between pixel area and plate area.</b>
      </p>

      <H3>The sign: orientation and flips</H3>
      <p>
        Walk from <M>{String.raw`\mathbf{e}_1`}</M> to <M>{String.raw`\mathbf{e}_2`}</M>: a counter-clockwise quarter turn. Now follow the landed arrows <Sym c="a">a1</Sym> and <Sym c="b">a2</Sym>. If the walk from <Sym c="a">a1</Sym> to <Sym c="b">a2</Sym> is still counter-clockwise, the map kept the <Term id="orientation">orientation</Term> of the page. If clockwise, it flipped the page like a mirror.
      </p>
      <p>
        Example: reflecting across <M>{String.raw`y = x`}</M> sends <M>{String.raw`\mathbf{e}_1`}</M> to <M>{String.raw`(0, 1)`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> to <M>{String.raw`(1, 0)`}</M>. The unit square lands on itself, but the arrows traded places, a clockwise walk. The F in the widget is a mirror image that no rotation of the page can undo.
      </p>
      <KeyIdea
        id="sign-is-orientation"
        breaks={<>In 3D the sign is the handedness of three arrows (right hand or left hand); beyond 3D it is only algebra. And the sign does not say which axis was mirrored, only that the number of mirrors is odd.</>}
      >
        <p>The sign of the determinant says whether the page flipped: <b>negative means the walk from the first landing arrow to the second turned clockwise</b>, so the picture came out mirrored, like a left hand becoming a right hand.</p>
      </KeyIdea>
      <p>
        Swapping the columns reverses the walk, so the determinant changes sign, and to go from positive to negative it must pass through zero: <Sym c="b">a2</Sym> swings across the line of <Sym c="a">a1</Sym>, the parallelogram flattens to a segment, then opens on the other side. Drag one tip across the other to watch.
      </p>
      <Table>
        <thead>
          <tr><th>Map</th><th>Matrix</th><th>det</th><th>What it does</th></tr>
        </thead>
        <tbody>
          <tr><td>Rotation by 30°</td><td><M>{String.raw`\begin{bmatrix} 0.87 & -0.5 \\ 0.5 & 0.87 \end{bmatrix}`}</M></td><td className="num">+1</td><td>Keeps area and orientation</td></tr>
          <tr><td>Stretch</td><td><M>{String.raw`\mathrm{diag}(2, 3)`}</M></td><td className="num">+6</td><td>Area times 6</td></tr>
          <tr><td>Shear</td><td><M>{String.raw`\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M></td><td className="num">+1</td><td>Tilts, keeps area</td></tr>
          <tr><td>Reflection</td><td><M>{String.raw`\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}`}</M></td><td className="num">−1</td><td>Mirror image, same area</td></tr>
          <tr><td>Columns swapped</td><td><M>{String.raw`\begin{bmatrix} 1 & 3 \\ 2 & 1 \end{bmatrix}`}</M></td><td className="num">−5</td><td>Columns (3, 1), (1, 2) mirrored</td></tr>
          <tr><td>Projection onto <M>{String.raw`y = x`}</M></td><td><M>{String.raw`\begin{bmatrix} 0.5 & 0.5 \\ 0.5 & 0.5 \end{bmatrix}`}</M></td><td className="num">0</td><td>Squashes the plane onto a line</td></tr>
        </tbody>
      </Table>
      <PyStep nb={areaNb} id="gallery">
        <p>Guess first: which of the five maps will give a negative area ratio, and which will give zero?</p>
      </PyStep>
      <p>
        A horizontal flip augmentation is one of these maps, <M>{String.raw`\mathrm{diag}(-1, 1)`}</M>, determinant −1. On a fall-detection skeleton, the signed area of the torso triangle (left shoulder, right shoulder, mid-hip) is the sign test of this section.
      </p>
      <PyStep nb={signNb} id="pose">
        <p>Guess first: what will the flip do to the sign of the torso area?</p>
      </PyStep>
      <GoesWrong
        title="A mirror sneaks into the pipeline"
        symptom={<>A fall detector trained with horizontal-flip augmentation confuses a person&apos;s left and right sides. Or a skeleton aligned to a reference by a fitted &quot;rotation&quot; comes out mirrored, with left and right swapped, while the fit error is tiny.</>}
        cause={<>A flip is a map with determinant −1: the point labelled <code>left_shoulder</code> now sits on the person&apos;s right, though the picture still looks like a person. Fitting has the same trap: the best <em>orthogonal</em> matrix may have determinant −1, a reflection (<Link to="/course/08-orthogonal-matrices">lesson 08</Link>), when the target is a mirror image.</>}
        fix={<>Flip the coordinates and swap the labels. Detectron2 keeps a <a href="https://github.com/facebookresearch/detectron2/blob/main/detectron2/data/datasets/builtin_meta.py" target="_blank" rel="noreferrer">list of left and right pairs</a> for its COCO keypoints, and its <a href="https://github.com/facebookresearch/detectron2/blob/main/detectron2/data/detection_utils.py" target="_blank" rel="noreferrer">data loader</a> reorders the keypoints with it after every flip. For fitted rotations, check <code>det(R)</code> is +1. If it is −1, the Kabsch correction (<Link to="/course/12b-using-the-svd#solving-ah-0">lesson 12B</Link>) flips the last singular direction, and a jump in the error means your inputs disagree about handedness.</>}
      />
      <PyStep nb={signNb} id="bug">
        <p>This cell has a bug and nothing crashes. The only defence is the sign test.</p>
      </PyStep>
      <InTheWild title="Back-face culling" field="Graphics">
        <p>
        A renderer finds back-facing triangles with the sign of this determinant: the two screen-space edge vectors of a triangle form a 2×2 matrix whose determinant is twice the signed area. OpenGL treats counter-clockwise triangles as front-facing and can skip the rest (<code>glCullFace(GL_BACK)</code>). See <a href="https://learnopengl.com/Advanced-OpenGL/Face-culling" target="_blank" rel="noreferrer">LearnOpenGL on face culling</a>.
      </p>
      </InTheWild>

      <H3>Zero means squashed</H3>
      <p>
        What if the columns point along one line? Take <M>{String.raw`A = \begin{bmatrix} 1 & 2 \\ 0.5 & 1 \end{bmatrix}`}</M>: the second column is twice the first, the parallelogram is a segment of area 0, and every output <M>{String.raw`(x + 2y)(1, 0.5)`}</M> lies on one line.
      </p>
      <p>
        See what that costs. The inputs <M>{String.raw`\mathbf{p} = (2, 0)`}</M> and <M>{String.raw`\mathbf{q} = (0, 1)`}</M> both land on <M>{String.raw`(2, 1)`}</M>, so their difference <M>{String.raw`(2, -1)`}</M> and every multiple of it goes to zero: a whole line of inputs collapses to one point.
      </p>
      <CollapseFig />
      <KeyIdea
        id="zero-means-squashed"
        breaks={<>In floating point an exact zero is rare, and a tiny determinant does not mean a near-collapse (section 5). In 3D, three columns in one plane make a box with no thickness.</>}
      >
        <p>A <b>zero determinant means a direction was crushed</b>: the parallelogram collapsed to a segment, a whole line of inputs lands on one point, and so the map cannot be undone and misses most outputs.</p>
      </KeyIdea>
      <p>
        We call such a matrix <Term id="singular-matrix">singular</Term>. It cannot be undone, since the output <M>{String.raw`(2, 1)`}</M> does not say whether the input was <M>{String.raw`\mathbf{p}`}</M> or <M>{String.raw`\mathbf{q}`}</M>, and it misses every output off the line. <Link to="/course/04-solving-ax-b">Lesson 04</Link> turns both facts into rules for solving <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M>, and <Link to="/course/05a-column-and-null-space">lesson 05A</Link> names the two lines.
      </p>
      <Math>{String.raw`\det A = 0 \iff \text{the columns are dependent} \iff A\ \text{squashes space}`}</Math>
      <p>
        In words: dependent columns do not cover the plane, so the box they span is flat. Pick the flat preset, nudge an entry and watch it reopen. The cell shows the same thing in colour to grey conversion, where the crushed direction is <Sym c="e">n</Sym>.
      </p>
      <PyStep nb={flatNb} id="grey">
        <p>Guess first: can two different colours land on the same grey?</p>
      </PyStep>
      <ExplainBack prompt={<>Why can a map with determinant zero never be undone? Answer in two sentences, without a formula.</>}>
        <p>
        A zero determinant means a whole line of inputs lands on one point, so two different inputs share an output. Going backwards would have to choose one, and the output does not say which.
      </p>
      </ExplainBack>

      <H3>Products, and how to compute it</H3>
      <p>
        What does a chain of two maps do to area? Take the stretch <M>{String.raw`A = \mathrm{diag}(2, 1)`}</M> (area times 2) and the shear <M>{String.raw`B = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M> (area times 1). Apply <M>{String.raw`B`}</M> first, then <M>{String.raw`A`}</M>: the chain multiplies area by 1, then 2. The product matrices agree: <M>{String.raw`AB = \begin{bmatrix} 2 & 2 \\ 0 & 1 \end{bmatrix}`}</M> has <M>{String.raw`2\cdot 1 - 2 \cdot 0 = 2`}</M>, and <M>{String.raw`BA = \begin{bmatrix} 2 & 1 \\ 0 & 1 \end{bmatrix}`}</M> also has 2.
      </p>
      <KeyIdea
        id="scale-factors-multiply"
        breaks={<>It is only about products: <M>{String.raw`\det(A + B)`}</M> is not <M>{String.raw`\det A + \det B`}</M>. And the same area factor does not mean the same map, as the next paragraph shows.</>}
      >
        <p>Area factors <b>multiply along a chain</b>, in either order. Undoing a map divides: <M>{String.raw`\det(A^{-1}) = 1/\det A`}</M>.</p>
      </KeyIdea>
      <Math>{String.raw`\cc{\det(AB)} = \det A\,\det B`}</Math>
      <p>
        In words: the area factor of the whole chain (green) is the product of its steps&apos; factors. This does not contradict <M>{String.raw`AB \neq BA`}</M> (<Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>): different orders give different maps with the same area scale. The dotted outline is the F from the other order; press Step for the two phases.
      </p>
      <ChainOfMaps />
      <PyStep nb={chainNb} id="chain">
        <p>Guess first: what is the determinant of the chain, and does the order change it?</p>
      </PyStep>
      <p>
        The 0.05 is cm² per pixel. Undoing the chain divides: 1/0.05 = 20 pixels per cm², the 5 pixels per cm in one direction times the 4 in the other.
      </p>
      <h4>Where the formula comes from</h4>
      <p>
        The area of the parallelogram on columns <M>{String.raw`(a, c)`}</M> and <M>{String.raw`(b, d)`}</M> has a picture: put it in the smallest rectangle that holds it and cut away the four corners.
      </p>
      <AdBcFig />
      <Math>{String.raw`\det\begin{bmatrix} \ca{a} & \cb{b} \\ \ca{c} & \cb{d} \end{bmatrix} = \ca{a}\,\cb{d} - \cb{b}\,\ca{c}`}</Math>
      <p>
        In words: top of column 1 times bottom of column 2, minus top of column 2 times bottom of column 1. For columns (3, 1) and (1, 2) that is <M>{String.raw`6 - 1 = 5`}</M>, the number in the first widget. Swapping the columns flips the sign for free.
      </p>
      <Algebra title="why ad − bc, as rectangle minus corners" kind="derivation">
        <Math>{String.raw`\begin{aligned}
\text{rectangle} &= (a + b)(c + d) = ac + ad + bc + bd \\
\text{two triangles, base } a \text{ height } c &= 2 \cdot \tfrac12 ac = ac \\
\text{two triangles, base } b \text{ height } d &= 2 \cdot \tfrac12 bd = bd \\
\text{two corner rectangles, } b \times c &= 2bc \\
\text{parallelogram} &= (ac + ad + bc + bd) - ac - bd - 2bc = ad - bc
\end{aligned}`}</Math>
        <p>
        The first line is the bounding rectangle, the next two remove the triangle pairs, the fourth the two corner rectangles. What is left is <M>{String.raw`ad - bc`}</M>.
      </p>
      </Algebra>
      <h4>How a computer does it: shears</h4>
      <p>
        Elimination subtracts a multiple of one row from another. As a map that is a shear: layers slide sideways, base and height stay, so area stays. It ends at a triangular matrix <M>{String.raw`\begin{bmatrix} p & q \\ 0 & r \end{bmatrix}`}</M> with the same determinant. Its columns <M>{String.raw`(p, 0)`}</M> and <M>{String.raw`(q, r)`}</M> span a parallelogram with base <M>{String.raw`p`}</M> and height <M>{String.raw`r`}</M>, whatever <M>{String.raw`q`}</M> is, since <M>{String.raw`q`}</M> only leans the top. <Hi>Elimination never changes the area, so the area is waiting on the diagonal.</Hi> This is how computers find determinants: about <M>{String.raw`n^3`}</M> steps, where expanding entry by entry would take <M>{String.raw`n!`}</M> terms (20! is about <M>{String.raw`2.4 \times 10^{18}`}</M>).
      </p>
      <KeyIdea
        id="shears-keep-area"
        breaks={<>Each row swap flips the sign (a mirror, as in section 2), so count the swaps. The full elimination recipe, with its pivots and swaps, is <Link to="/course/04-solving-ax-b#elimination-pivots-and-rank">lesson 04</Link>.</>}
      >
        <p>A shear keeps base and height, so it keeps area. <b>Elimination is a chain of shears</b> ending at a triangular matrix, whose area is the product of its diagonal, the pivots.</p>
      </KeyIdea>
      <p>
        On <M>{String.raw`\begin{bmatrix} 3 & 1 \\ 1 & 2 \end{bmatrix}`}</M>: the first pivot is 3, subtracting one third of row 1 from row 2 leaves <M>{String.raw`2 - \tfrac13 = \tfrac53`}</M> as the second pivot, and <M>{String.raw`3 \cdot \tfrac53 = 5`}</M>.
      </p>
      <PyStep nb={chainNb} id="pivots">
        <p>Guess first: what is the determinant of the elimination shear, and what do the 3×3 pivots multiply to?</p>
      </PyStep>
      <p>
        The numbers can still overflow: a 500×500 determinant easily leaves what a float64 can hold, so use <code>np.linalg.slogdet</code>, which returns the sign and the natural log (<code>np.log</code>) of the absolute value.
      </p>
      <PyStep nb={chainNb} id="big">
        <p>Guess first: what does <code>det</code> give for 0.1 times the 500×500 identity (true value 10<sup>−500</sup>)?</p>
      </PyStep>
      <ExplainBack prompt={<>Why do area factors multiply along a chain even though <M>{String.raw`AB \neq BA`}</M>? Answer in two sentences, without a formula.</>}>
        <p>
        Each map multiplies the area it is given by its own factor, and multiplication does not care which comes first. The two orders make different pictures, both scaled by the same total.
      </p>
      </ExplainBack>
      <InTheWild title="Normalizing flows" field="Generative models">
        <p>
        A flow chains invertible maps, and the change-of-variables formula adds <M>{String.raw`\log|\det J|`}</M> of each map to the log-likelihood: this lesson&apos;s local area scaling. A general determinant is too slow for training, so Real NVP uses coupling layers with a triangular Jacobian, whose determinant is the product of its diagonal, the shortcut of the shear picture (Section 3.3, equation 6 of <a href="https://arxiv.org/abs/1605.08803" target="_blank" rel="noreferrer">the paper</a>).
      </p>
      </InTheWild>

      <H3>What the determinant does not tell you</H3>
      <p>
        The determinant measures one thing, area, and ignores how it is arranged. Take <M>{String.raw`D = \mathrm{diag}(10^6, 10^{-6})`}</M>: one direction stretched a million-fold, the other squeezed a million-fold, determinant <M>{String.raw`10^6 \cdot 10^{-6} = 1`}</M>, the same as the identity. <Hi>A determinant of exactly 1 can hide a needle a million times longer than it is wide.</Hi>
      </p>
      <p>
        The opposite misleads too: <M>{String.raw`0.1\,I`}</M> in 100 dimensions has determinant <M>{String.raw`10^{-100}`}</M>, yet it shrinks every direction equally and is as well behaved as a matrix can be.
      </p>
      <KeyIdea
        id="area-hides-shape"
        breaks={<>The full story, the stretch along each perpendicular direction, is the SVD of <Link to="/course/12a-svd">lesson 12A</Link>. How close a matrix is to squashed is the condition number of <Link to="/course/17-numerics">lesson 17</Link>.</>}
      >
        <p>The determinant multiplies every stretch into one number, so <b>it cannot tell a needle from a disc of the same area</b>, or a harmless shrink from a near-collapse.</p>
      </KeyIdea>
      <p>
        Behind the number: <M>{String.raw`|\det A| = \sigma_1\cdots\sigma_n`}</M>, the product of the stretches along perpendicular directions (singular values, <Link to="/course/12a-svd">lesson 12A</Link>). A matrix is nearly singular when its smallest stretch is tiny <em>compared with</em> the largest, so <b>the ratio <M>{String.raw`\kappa = \sigma_1/\sigma_n`}</M> matters, not the product</b>. That ratio is the <em>condition number</em>, <code>np.linalg.cond</code> in code.
      </p>
      <GoesWrong
        title="Using the determinant as a singularity alarm"
        symptom={<>A check like <code>abs(det(A)) &lt; 1e-10</code> rejects healthy matrices, for example <code>0.1 * np.eye(100)</code>, and accepts a badly stretched one whose determinant is near 1.</>}
        cause={<>The determinant is the product of all the stretch factors, so its size depends on the dimension and the units, not on how close the matrix is to singular.</>}
        fix={<>Test <code>np.linalg.cond</code> (the biggest stretch divided by the smallest, lesson 17), or the rank (<Link to="/course/04-solving-ax-b">lesson 04</Link>), and use <code>slogdet</code> when you need the determinant itself.</>}
      />
      <PyStep nb={flatNb} id="alarm">
        <p>This cell has a bug. Which matrix does the guard reject first, and is that right?</p>
      </PyStep>
      <InTheWild title="Texture filtering looks at columns, not the determinant" field="Graphics">
        <p>
        A GPU maps a texture with a 2×2 Jacobian of screen-to-texture derivatives, whose determinant is this lesson&apos;s area scale. The OpenGL 4.6 specification does not use it to pick a mip level. It uses the lengths of the two columns and their ratio, which sets how many samples anisotropic filtering takes: a footprint stretched 8 to 1 and a round one of equal area need different filtering, exactly what the determinant throws away. See the <a href="https://registry.khronos.org/OpenGL/specs/gl/glspec46.core.pdf" target="_blank" rel="noreferrer">OpenGL 4.6 core specification</a>.
      </p>
      </InTheWild>

      <PaperWrites
        paper="Dinh, Sohl-Dickstein and Bengio, Density estimation using Real NVP (ICLR 2017)"
        href="https://arxiv.org/abs/1605.08803"
        tex={String.raw`p_X(x) = p_Z\big(f(x)\big)\left|\det\left(\frac{\partial f(x)}{\partial x^{T}}\right)\right|`}
        where="Section 3.1, eq. (2)"
      >
        <p>The paper introduces it as the change of variable formula that &quot;defines a model distribution on X by&quot; this line. Decoded:</p>
        <ul>
          <li><M>{String.raw`x`}</M> is a data point, such as an image, and <M>{String.raw`f`}</M> is an invertible map that sends it to a latent point <M>{String.raw`z = f(x)`}</M>. <M>{String.raw`p_Z`}</M> is the simple density of <M>{String.raw`z`}</M> (a Gaussian), and <M>{String.raw`p_X`}</M> is the density the model gives <M>{String.raw`x`}</M>.</li>
          <li><M>{String.raw`\partial f(x)/\partial x^{T}`}</M> is the matrix that the map looks like near <M>{String.raw`x`}</M>, its local linear part (the Jacobian of <Link to="/course/14-derivative-is-linear">lesson 14</Link>). Its <M>{String.raw`|\det|`}</M> is this lesson&apos;s area scale factor, for volume.</li>
          <li>Why multiply: a density is probability per unit volume. A tiny blob of volume <M>{String.raw`V`}</M> around <M>{String.raw`x`}</M> lands on a blob of volume <M>{String.raw`|\det|\,V`}</M> around <M>{String.raw`z`}</M> holding the same probability, so the density at <M>{String.raw`x`}</M> is <M>{String.raw`|\det|`}</M> times the density at <M>{String.raw`z`}</M>. The bars drop the sign: a mirror changes orientation, not volume.</li>
        </ul>
        <p>Notation clash: here <M>{String.raw`x`}</M> is a data point, not the input vector of a matrix, and the <M>{String.raw`T`}</M> in <M>{String.raw`x^{T}`}</M> only fixes the Jacobian&apos;s layout (one row per output, one column per input, as in this course).</p>
      </PaperWrites>

      <FurtherReading
        items={[
          { title: 'Essence of linear algebra, chapter 6: The determinant (3Blue1Brown, 2016)', href: 'https://www.3blue1brown.com/lessons/determinant', why: 'The area-scaling and sign picture of this lesson, animated.' },
          { title: 'MIT 18.06 Linear Algebra, lecture 18: Properties of determinants (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-18-properties-of-determinants/', why: 'The product rule and the pivot formula, derived from three basic properties.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
        Use the determinant as a sign test (<code>det(R) &gt; 0</code> after every fit) and a zero test (is this warp invertible), and as an area factor between pixel and world area. Never use it to ask whether a matrix is close to singular: check <code>np.linalg.cond</code>, and use <code>slogdet</code> beyond a few dozen dimensions.
      </p>
      </Note>

      <CanSay>
        <li>The determinant is how much a map scales area, the same factor for every region, because every grid cell becomes the same parallelogram.</li>
        <li>Its sign says whether the picture got mirrored: negative means the walk from the first landing arrow to the second turned clockwise.</li>
        <li>Zero means a direction was crushed: the plane lands on a line, so the map cannot be undone.</li>
        <li>Area factors multiply along a chain, so det(AB) = det A times det B, even though AB and BA are different maps.</li>
        <li>Shears keep area, so the determinant is the product of the pivots on the diagonal of the triangular matrix elimination ends at.</li>
        <li>The determinant hides the shape: a needle and a disc can share an area, so use the condition number, not the determinant, to ask how close a matrix is to singular.</li>
      </CanSay>

      <Checks>
        <Check q="A 3×3 matrix sends three different vectors to the same output. What can you say about its determinant, and why?">
          <p>
        Its determinant is 0. From <M>{String.raw`A\mathbf{u} = A\mathbf{v} = A\mathbf{w}`}</M> we get <M>{String.raw`A(\mathbf{u} - \mathbf{v}) = \mathbf{0}`}</M>: a nonzero vector is crushed to zero, so some combination of the columns is zero, the columns are dependent, and the box they span is flat. In section 3, <M>{String.raw`(2, 0)`}</M> and <M>{String.raw`(0, 1)`}</M> both landed on <M>{String.raw`(2, 1)`}</M> for this reason.
      </p>
        </Check>
        <Check q="A 2×2 map has determinant −3. What does it do to a picture of a left hand (size and handedness)? What is the determinant of applying it twice, and what does the second application do to handedness?">
          <p>
        It makes the picture 3 times larger in area and mirrors it, so the left hand comes out as a right hand. Twice gives determinant <M>{String.raw`(-3)(-3) = 9`}</M>, and the second flip undoes the first, so the hand is a left hand again.
      </p>
        </Check>
        <Check q="A colleague calls a matrix with determinant 1e-8 nearly singular and one with determinant 1e8 well behaved. Give a matrix with a tiny determinant that is perfectly well behaved.">
          <p>
        Take <M>{String.raw`0.01\,I`}</M> in 4 dimensions: its determinant is <M>{String.raw`0.01^4 = 10^{-8}`}</M>, yet all four stretches are equal, so the condition number is 1. The reverse fails too: <M>{String.raw`\mathrm{diag}(10^8, 1)`}</M> has determinant <M>{String.raw`10^8`}</M> but condition number <M>{String.raw`10^8`}</M>. Look at the ratio of largest to smallest stretch, not the product.
      </p>
        </Check>
      </Checks>
    </div>
  )
}
