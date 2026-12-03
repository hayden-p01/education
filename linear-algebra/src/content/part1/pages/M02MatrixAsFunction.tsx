import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Sym, Table, Term } from '../../../components'
import { columnsNb, composeNb, frameNb } from '../notebooks/m02'
import { ComposePlayground } from '../widgets/m02/ComposePlayground'
import { MiniMap, ShiftFig } from '../widgets/m02/figures'
import { LiftFlatten } from '../widgets/m02/LiftFlatten'
import { MatrixViews } from '../widgets/m02/MatrixViews'
import '../styles/m02.css'

export default function M02MatrixAsFunction() {
  return (
    <div className="m02">
      <Refresher>
        <ul>
          <li>From <Link to="/course/01-vectors-and-spaces#idea-span-is-reach">lesson 01</Link>: a combination of arrows, and the span as every point you can reach.</li>
          <li>From <Link to="/course/01-vectors-and-spaces#idea-basis-is-recipe">lesson 01</Link>: a basis gives each vector exactly one list of coordinates.</li>
        </ul>
      </Refresher>

      <p>
        Multiplying a matrix by a vector looks like bookkeeping: pair a row with the column, add up the products. This lesson asks for something else. Given a 2×2 matrix, can you say what it does to a picture of a cat before you compute a single product?
      </p>

      <H3>Linear means straight grid lines</H3>
      <p>
        A <em>map</em> takes each point of the plane and says where it goes. Draw a square grid, apply a map to every point, and you see the whole grid move at once.
      </p>
      <KeyIdea
        id="matrix-is-a-function"
        breaks={<>You can only draw the grid in 2D and 3D. Bigger matrices are still functions, but you trust the algebra where the picture runs out. And a matrix is only the tame kind of function (next idea).</>}
      >
        <p>A matrix is a function. It takes <b>every point of the space and moves it, the whole grid at once</b>. So before you compute anything, ask what the grid looks like afterwards: stretched, turned, leaning, flattened.</p>
      </KeyIdea>
      <p>
        Most maps are wild: draw the grid after them and the lines bend. The maps that matrices describe are the tame ones. A <Term id="linear-map">linear map</Term> keeps grid lines straight, keeps parallel lines parallel, keeps equal spacing equal, and keeps the origin where it is.
      </p>
      <KeyIdea
        id="linear-keeps-grid-straight"
        breaks={<>A shift is not linear: it keeps every line straight but moves the origin. Shifts live in the affine family, below.</>}
      >
        <p>Linear means the grid <b>stays straight, parallel and evenly spaced, and the origin stays put</b>. That rigidity is why four numbers are enough to describe a map of the whole plane.</p>
      </KeyIdea>
      <p>
        Why do the four properties come as a package? Every grid point is a combination of the two basis arrows, and a map that respects combinations moves the grid as one frame. In algebra:
      </p>
      <Math>{String.raw`f(c_1\mathbf{u} + c_2\mathbf{v}) = c_1 f(\mathbf{u}) + c_2 f(\mathbf{v})`}</Math>
      <p>
        In words: mapping a mix equals mixing the mapped pieces. Check with <M>{String.raw`A = \begin{bmatrix} 2 & 1 \\ 0 & 1 \end{bmatrix}`}</M>, <M>{String.raw`\mathbf{u} = (1, 0)`}</M>, <M>{String.raw`\mathbf{v} = (1, 1)`}</M>, <M>{String.raw`c_1 = 2,\ c_2 = 3`}</M>: <M>{String.raw`A(2\mathbf{u} + 3\mathbf{v}) = A(5, 3) = (13, 3)`}</M>, and <M>{String.raw`2(2, 0) + 3(3, 1) = (13, 3)`}</M>. Same point.
      </p>
      <p>
        Now shift every point right by 1. The lines stay straight, parallel and evenly spaced, but the origin moves from <M>{String.raw`(0, 0)`}</M> to <M>{String.raw`(1, 0)`}</M>, so the shift is not linear. No matrix can shift points, because <M>{String.raw`A\mathbf{0} = \mathbf{0}`}</M> always.
      </p>
      <ShiftFig />
      <p>
        A linear map followed by a shift is an <Term id="affine-map">affine map</Term>, <M>{String.raw`\mathbf{y} = A\mathbf{x} + \mathbf{b}`}</M>. The <M>{String.raw`+\,\mathbf{b}`}</M> of a neural layer is exactly this, and so is a camera that moves. Adding a constant 1 to every vector turns the shift back into a matrix, which is the idea of <Term id="homogeneous-coordinates">homogeneous coordinates</Term> (<Link to="/deep/camera-matrix">deep dive D1</Link>).
      </p>
      <GoesWrong
        title="Rotating about the wrong point"
        symptom={<>An augmentation rotates keypoints or boxes and they swing out of the frame instead of turning about the image centre.</>}
        cause={<>A linear map fixes the origin, and the origin of pixel coordinates is the top-left corner, so the rotation turns the picture about the corner. A point 100 pixels right of the centre of a 640×480 image lands at (-240, 420), outside the frame.</>}
        fix={<>Shift the centre to the origin, rotate, and shift back, which is one composed matrix in homogeneous coordinates. Always check that the centre pixel stays put.</>}
      />
      <PyStep nb={frameNb} id="centre">
        <p>Guess first: where does the keypoint (420, 240) land when you rotate by 90° about the corner, and where about the centre (320, 240)?</p>
      </PyStep>
      <p>
        The 3×3 matrix <code>T(c) @ R3 @ T(-c)</code> reads right to left as "shift the centre to the origin, rotate, shift back". The centre stays put and the keypoint ends 100 pixels from it, in the rotated direction.
      </p>

      <H3>Columns are where the basis vectors land</H3>
      <p>
        Suppose someone tells you only where two points go: the arrow <M>{String.raw`\mathbf{e}_1 = (1, 0)`}</M> lands at <M>{String.raw`\mathbf{a}_1`}</M> and <M>{String.raw`\mathbf{e}_2 = (0, 1)`}</M> lands at <M>{String.raw`\mathbf{a}_2`}</M>. These two arrows are the <Term id="standard-basis">standard basis</Term> of the plane. Is that enough to know where every other point goes? The unit square becomes the parallelogram spanned by <M>{String.raw`\mathbf{a}_1`}</M> and <M>{String.raw`\mathbf{a}_2`}</M>, and since the grid stays straight and evenly spaced, the whole grid follows.
      </p>
      <Note kind="question" label="Predict first">
        <p>A linear map sends <M>{String.raw`\mathbf{e}_1`}</M> to <M>{String.raw`(1, 1)`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> to <M>{String.raw`(-1, 2)`}</M>. Where does the point <M>{String.raw`(3, 2)`}</M> land?</p>
      </Note>
      <p>
        The point <M>{String.raw`(3, 2)`}</M> is three steps along <M>{String.raw`\mathbf{e}_1`}</M> and two along <M>{String.raw`\mathbf{e}_2`}</M>. After the map the step counts are the same, along the new arrows: <M>{String.raw`3(1, 1) + 2(-1, 2) = (1, 7)`}</M>. <Hi>We found where (3, 2) goes without ever writing a matrix.</Hi>
      </p>
      <KeyIdea
        id="columns-are-landing-spots"
        breaks={<>You cannot draw it past 3D, but it survives in every dimension: an <M>{String.raw`m\times n`}</M> matrix has <M>{String.raw`n`}</M> columns, each the landing spot in <M>{String.raw`\mathbb{R}^m`}</M> of one basis arrow. It depends on the basis: these are landing spots of the standard basis (<Link to="/course/01-vectors-and-spaces#idea-coordinates-are-a-choice">lesson 01</Link>). And a bending map is not fixed by two landing spots.</>}
      >
        <p>The columns of a matrix are <b>where the basis vectors land</b>, and that is all a matrix is. Four numbers in 2D, because two arrows each have two coordinates; know where <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> go and you know where every point goes.</p>
      </KeyIdea>
      <p>
        From here on each symbol keeps one colour, in the text, the equations, the widget and the code: the input <Sym c="d">x</Sym> and its entries, the first column <Sym c="a">a1</Sym>, the second column <Sym c="b">a2</Sym>, and the output <Sym c="c">Ax</Sym>.
      </p>
      <Math>{String.raw`A = \begin{bmatrix} \ca{\mathbf{a}_1} & \cb{\mathbf{a}_2} \end{bmatrix} = \begin{bmatrix} 1 & -1 \\ 1 & 2 \end{bmatrix}, \qquad \cc{A\mathbf{x}} = \cd{x_1}\,\ca{\mathbf{a}_1} + \cd{x_2}\,\cb{\mathbf{a}_2}`}</Math>
      <p>
        In words: <Sym c="c">Ax</Sym> is a mix of the columns of <M>{String.raw`A`}</M>, weighted by the entries of <Sym c="d">x</Sym>. This is the whole definition of the <Term id="matrix-vector-product">matrix-vector product</Term>.
      </p>
      <Algebra title="why the columns are enough" kind="derivation">
        <Math>{String.raw`\mathbf{x} = x_1\mathbf{e}_1 + x_2\mathbf{e}_2`}</Math>
        <p>Every vector is a combination of the basis arrows (lesson 01), with its coordinates as weights.</p>
        <Math>{String.raw`A\mathbf{x} = x_1\,A\mathbf{e}_1 + x_2\,A\mathbf{e}_2`}</Math>
        <p>Linearity pushes the map through the sum and past the scalars.</p>
        <Math>{String.raw`A\mathbf{e}_1 = \mathbf{a}_1, \quad A\mathbf{e}_2 = \mathbf{a}_2`}</Math>
        <p>These two are by definition the landing arrows, so naming them as columns turns the line above into <M>{String.raw`A\mathbf{x} = x_1\mathbf{a}_1 + x_2\mathbf{a}_2`}</M>. A linear map is completely described by where it sends the basis, so a matrix is those landing points written as columns.</p>
      </Algebra>

      <h4>The column picture: walk along the landing arrows</h4>
      <KeyIdea
        id="ax-mixes-columns"
        breaks={<>The walk only reaches the span of the columns: with parallel columns every output lies on one line (the column space, lesson 05A).</>}
      >
        <p><b>Ax is a mix of A&apos;s columns, weighted by the entries of x.</b> Start at the origin, walk <Sym c="d">x1</Sym> steps along the first landing arrow <Sym c="a">a1</Sym>, then <Sym c="d">x2</Sym> steps along the second <Sym c="b">a2</Sym>, and you stand at <Sym c="c">Ax</Sym>. Same walk as lesson 01, with the arrows supplied by the matrix.</p>
      </KeyIdea>
      <PyStep nb={columnsNb} id="landing">
        <p>Guess first: what is <code>A @ x</code> for <code>x = [3, 2]</code>? Use the walk, not the rows.</p>
      </PyStep>
      <p>
        All three routes give (1, 7), and <code>A @ e1</code> is the first column. The widget shows the same matrix as numbers, as a warped grid, and as the code. Drag the two arrow tips or edit the entries, move <Sym c="d">x</Sym> with the sliders, and watch the walk. If you edit <code>A</code> in the cell above and run it, the widget follows.
      </p>
      <MatrixViews follow={{ nb: columnsNb, name: 'A' }} />

      <h4>The row picture: each output is a measurement</h4>
      <p>
        The same product has a second reading. Row 1 of <M>{String.raw`A`}</M> paired with <M>{String.raw`\mathbf{x}`}</M> gives <M>{String.raw`1\cdot 3 + (-1)\cdot 2 = 1`}</M> and row 2 gives <M>{String.raw`1\cdot 3 + 2\cdot 2 = 7`}</M>, the same (1, 7). Switch the widget to the row reading to see it.
      </p>
      <KeyIdea
        id="rows-are-measurements"
        breaks={<>The row view is hard to see on the grid: it says what each output number means, not where the grid goes. The sum of products is a dot product, which <Link to="/course/06-dot-products-and-projection">lesson 06</Link> turns into lengths, angles and projections, and <Link to="/course/05b-four-subspaces">lesson 05B</Link> builds the row space on it.</>}
      >
        <p>Each <b>row of A measures the input</b>: output <M>{String.raw`i`}</M> is row <M>{String.raw`i`}</M> paired with <Sym c="d">x</Sym>, a weighted sum of its entries. The column view tells you where the grid goes; the row view tells you what each output coordinate measures.</p>
      </KeyIdea>
      <GoesWrong
        title="x @ A instead of A @ x"
        symptom={<>A transform runs without any error and every point lands somewhere plausible but wrong, as if the rotation went the opposite way or the shear leaned the other way.</>}
        cause={<>A 1-D NumPy array has no orientation, so <code>x @ A</code> is accepted and computes <M>{String.raw`\mathbf{x}^\top A = (A^\top\mathbf{x})^\top`}</M>, the transpose of <M>{String.raw`A`}</M> applied to <M>{String.raw`\mathbf{x}`}</M>. For a square matrix the shapes still fit, so nothing complains. Here <code>x @ A</code> gives (5, 1) instead of (1, 7).</>}
        fix={<>Matrices act on the left, <code>A @ x</code>. For many points stored as rows of an <code>(N, 2)</code> array, write <code>X @ A.T</code>. Test on <code>e1</code> and <code>e2</code>: the results must be the columns of <code>A</code>.</>}
      />
      <PyStep nb={columnsNb} id="bug">
        <p>This cell has a bug and no shape error will show it. The only defence is a hand-predicted point.</p>
      </PyStep>
      <InTheWild title="Colour conversion is a matrix" field="Vision">
        <p>
          JPEG (in its JFIF form) stores colour as brightness plus two colour-difference channels, computed from red, green and blue (0 to 255) by one matrix and an offset: <M>{String.raw`Y' = 0.299\,R' + 0.587\,G' + 0.114\,B'`}</M>, <M>{String.raw`C_B = 128 - 0.168736\,R' - 0.331264\,G' + 0.5\,B'`}</M> and <M>{String.raw`C_R = 128 + 0.5\,R' - 0.418688\,G' - 0.081312\,B'`}</M>. Each output channel is one row, a weighted mix of the three inputs, and the 128 makes the whole thing affine. The coefficients are listed on <a href="https://en.wikipedia.org/wiki/YCbCr" target="_blank" rel="noreferrer">Wikipedia</a>.
        </p>
      </InTheWild>
      <PyStep nb={columnsNb} id="ycbcr">
        <p>Guess first: the grey pixel (100, 100, 100) has no colour. What should Cb and Cr be?</p>
      </PyStep>
      <ExplainBack prompt={<>Why is a matrix completely described by its columns? Answer in two sentences, without a formula.</>}>
        <p>Every input is some number of steps along <M>{String.raw`\mathbf{e}_1`}</M> plus some along <M>{String.raw`\mathbf{e}_2`}</M>, and a linear map keeps those step counts, so the output is the same number of steps along the landing arrows. Knowing the landing arrows therefore fixes every output, and the matrix is just those arrows written side by side.</p>
      </ExplainBack>

      <H3>A gallery of 2D maps</H3>
      <p>
        You now have a method for reading any 2×2 matrix: look at where it sends <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M>. Five families cover most of what you will meet: <em>scaling</em>, a <Term id="shear">shear</Term> that slides layers sideways, a <em>rotation</em>, a <Term id="reflection">reflection</Term> (a mirror flip) and a <em>projection</em> onto a line.
      </p>
      <p>
        Try the rotation by <M>{String.raw`\theta`}</M> without looking it up. The arrow <M>{String.raw`\mathbf{e}_1`}</M> turns into <M>{String.raw`(\cos\theta, \sin\theta)`}</M>, and <M>{String.raw`\mathbf{e}_2`}</M>, a quarter turn ahead, into <M>{String.raw`(-\sin\theta, \cos\theta)`}</M>. Those are the columns.
      </p>
      <Math>{String.raw`R_\theta = \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}`}</Math>
      <p>
        In words: the first column is where <M>{String.raw`\mathbf{e}_1`}</M> goes after the turn, the second is where <M>{String.raw`\mathbf{e}_2`}</M> goes. The table shows each family on the unit square and the letter F (dotted before, solid after); the widget above has every one as a preset.
      </p>
      <Table>
        <thead>
          <tr><th>Map</th><th>Matrix</th><th>e₁ lands, e₂ lands</th><th>Picture</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Scaling</td>
            <td><M>{String.raw`\begin{bmatrix} 2 & 0 \\ 0 & 0.5 \end{bmatrix}`}</M></td>
            <td>(2, 0), (0, 0.5)</td>
            <td><MiniMap m={[2, 0, 0, 0.5]} label="The unit square and the letter F stretched to twice as wide and half as tall." /></td>
          </tr>
          <tr>
            <td>Shear</td>
            <td><M>{String.raw`\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M></td>
            <td>(1, 0), (1, 1)</td>
            <td><MiniMap m={[1, 1, 0, 1]} label="The unit square and the letter F leaning to the right." /></td>
          </tr>
          <tr>
            <td>Rotation by 90°</td>
            <td><M>{String.raw`\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}`}</M></td>
            <td>(0, 1), (−1, 0)</td>
            <td><MiniMap m={[0, -1, 1, 0]} label="The unit square and the letter F turned a quarter turn counter-clockwise." /></td>
          </tr>
          <tr>
            <td>Reflection across y = x</td>
            <td><M>{String.raw`\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}`}</M></td>
            <td>(0, 1), (1, 0)</td>
            <td><MiniMap m={[0, 1, 1, 0]} label="The unit square and the letter F mirrored across the diagonal." /></td>
          </tr>
          <tr>
            <td>Projection onto y = x</td>
            <td><M>{String.raw`\begin{bmatrix} 0.5 & 0.5 \\ 0.5 & 0.5 \end{bmatrix}`}</M></td>
            <td>(0.5, 0.5), (0.5, 0.5)</td>
            <td><MiniMap m={[0.5, 0.5, 0.5, 0.5]} label="The unit square and the letter F squashed onto the diagonal line." /></td>
          </tr>
        </tbody>
      </Table>
      <p>
        The projection is the first map here that loses information: <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> land on the same point, so the plane collapses onto a line and no matrix can bring it back (<Link to="/course/05a-column-and-null-space">lesson 05A</Link>). Area scaling comes in <Link to="/course/03-determinant#how-much-does-a-map-scale-area">lesson 03</Link>, and rotations keep lengths and angles in <Link to="/course/08-orthogonal-matrices#rotations-and-reflections">lesson 08</Link>.
      </p>
      <InTheWild title="Augmentation warps are affine matrices" field="Vision">
        <p>
          torchvision&apos;s <code>RandomAffine</code> draws a random rotation, translation, scale and shear for each sample and warps the image with the combined affine map about the image centre, reduced internally to six numbers: this lesson&apos;s 2×2 matrix plus a shift column (<a href="https://docs.pytorch.org/vision/stable/generated/torchvision.transforms.RandomAffine.html" target="_blank" rel="noreferrer">documentation</a>). Keypoints and boxes must go through the same matrix as the pixels.
        </p>
      </InTheWild>

      <H3>Multiplication is composition, and order matters</H3>
      <p>
        What if you apply one map and then another? Apply <M>{String.raw`B`}</M> to the grid, then <M>{String.raw`A`}</M> to the result. The result is still a straight grid, so it is a single linear map, and its matrix is the product <M>{String.raw`AB`}</M>. This is <Term id="composition">composition</Term>.
      </p>
      <KeyIdea
        id="product-is-composition"
        breaks={<>The picture needs the output of one map to be the input of the next: the shape rule <M>{String.raw`(m\times n)(n\times p)`}</M>. It also hides cost: any bracketing gives the same answer, but not the same amount of arithmetic.</>}
      >
        <p>Multiplying matrices is <b>doing one function after another, right to left</b>. In <M>{String.raw`A(B\mathbf{x}) = (AB)\mathbf{x}`}</M> the matrix <M>{String.raw`B`}</M> touches <M>{String.raw`\mathbf{x}`}</M> first, as in <M>{String.raw`f(g(x))`}</M>. Column <M>{String.raw`j`}</M> of <M>{String.raw`AB`}</M> is where <M>{String.raw`\mathbf{e}_j`}</M> ends up: <M>{String.raw`B`}</M> moves it to <M>{String.raw`\mathbf{b}_j`}</M>, then <M>{String.raw`A`}</M> moves that arrow.</p>
      </KeyIdea>
      <Algebra title="column j of AB" kind="derivation">
        <Math>{String.raw`B\mathbf{e}_j = \mathbf{b}_j`}</Math>
        <p>After <M>{String.raw`B`}</M>, the arrow <M>{String.raw`\mathbf{e}_j`}</M> sits at <M>{String.raw`\mathbf{b}_j`}</M>, column <M>{String.raw`j`}</M> of <M>{String.raw`B`}</M>.</p>
        <Math>{String.raw`(AB)\mathbf{e}_j = A(B\mathbf{e}_j) = A\mathbf{b}_j`}</Math>
        <p>Then <M>{String.raw`A`}</M> carries that arrow to <M>{String.raw`A\mathbf{b}_j`}</M>.</p>
        <Math>{String.raw`AB = \begin{bmatrix} A\mathbf{b}_1 & A\mathbf{b}_2 & \cdots & A\mathbf{b}_p \end{bmatrix}`}</Math>
        <p>A matrix is its images of the basis, so these are the columns of <M>{String.raw`AB`}</M>. In words: each column of <M>{String.raw`AB`}</M> is <M>{String.raw`A`}</M> applied to the matching column of <M>{String.raw`B`}</M>. The shape rule is a statement about functions: <M>{String.raw`B`}</M> is <M>{String.raw`n\times p`}</M> and its outputs have <M>{String.raw`n`}</M> entries, so they must be the inputs of the <M>{String.raw`m\times n`}</M> matrix <M>{String.raw`A`}</M>, giving <M>{String.raw`m\times p`}</M>.</p>
      </Algebra>
      <p>
        Take a 90° rotation <M>{String.raw`R`}</M> and a shear <M>{String.raw`S`}</M>. Follow <M>{String.raw`\mathbf{e}_1`}</M> through <M>{String.raw`SR`}</M>: <M>{String.raw`R`}</M> sends it to <M>{String.raw`(0, 1)`}</M>, then <M>{String.raw`S`}</M> to <M>{String.raw`(1, 1)`}</M>. Through <M>{String.raw`RS`}</M> it goes to <M>{String.raw`(1, 0)`}</M>, then <M>{String.raw`(0, 1)`}</M>. Different arrows, different matrices.
      </p>
      <PyStep nb={composeNb} id="order">
        <p>Guess first: is column 2 of <code>S @ R</code> the same as column 2 of <code>R @ S</code>? Which column of <code>R</code> does <code>S</code> act on?</p>
      </PyStep>
      <p>
        <em>A note on the badge:</em> the Python in this page is a 32-bit build, so whole-number arrays like <code>SR</code> show <code>int32</code>; a laptop will usually show <code>int64</code>.
      </p>
      <p>
        In the playground, flip the toggle to swap the order; the dotted outline always shows where the other order puts the F. Then set both matrices to rotations and watch the two orders agree.
      </p>
      <ComposePlayground />
      <KeyIdea
        id="order-matters"
        breaks={<>Some pairs commute, such as two rotations of the plane. Order also reverses in <M>{String.raw`(AB)^\top = B^\top A^\top`}</M> and in the inverse of a product (<Link to="/course/04-solving-ax-b#the-inverse-undoes-the-map">lesson 04</Link>): socks and shoes.</>}
      >
        <p>Rotate-then-shear is <b>not the same as shear-then-rotate</b>. The product is read from the right, so the matrix you write first acts last. Swapping two steps of a pipeline changes where everything lands.</p>
      </KeyIdea>
      <h4>Running example: shelf counting, level then convert to centimetres</h4>
      <p>
        A shelf photo is tilted by 10° and its pixels are 0.20 cm wide and 0.25 cm tall. You level it with a rotation <M>{String.raw`R`}</M>, then convert to centimetres with <M>{String.raw`D = \mathrm{diag}(0.20, 0.25)`}</M>. The map is <M>{String.raw`DR`}</M>, rotation first, and a point 1000 pixels along the shelf edge should land at 200 cm on the shelf line.
      </p>
      <PyStep nb={composeNb} id="shelf">
        <p>Guess first: if you convert to centimetres first and then level, is the point still on the shelf line?</p>
      </PyStep>
      <GoesWrong
        title="Matrices multiplied in the wrong order"
        symptom={<>A transform pipeline looks right for each single step, but the combined warp lands in the wrong place, and no error appears.</>}
        cause={<>Two 2×2 or 3×3 matrices always multiply, so <code>R @ S</code> instead of <code>S @ R</code> runs without complaint. The product acts right to left, so the matrix you write first acts last.</>}
        fix={<>Read the chain from the right: <code>S @ R @ x</code> rotates, then shears. Test the product on the basis vectors and on one point whose landing you can predict by hand, as with the shelf point.</>}
      />
      <PyStep nb={composeNb} id="bug">
        <p>This cell has a bug: run it, read the error, then fix it. (The loud cousin of the silent order bug.)</p>
      </PyStep>
      <p>
        <Hi>A pipeline of ten steps collapses into one matrix</Hi>, since the bracketing never changes the answer. When one vector goes through a chain, apply the matrices to the vector from the right, which costs only matrix-vector products. When millions of vectors go through the same chain, multiply the matrices once first.
      </p>
      <InTheWild title="Model, view and projection" field="Graphics">
        <p>
          A renderer turns each vertex of a 3D object into screen coordinates with <M>{String.raw`V_{\text{clip}} = M_{\text{projection}}\, M_{\text{view}}\, M_{\text{model}}\, V_{\text{local}}`}</M>. The LearnOpenGL chapter on <a href="https://learnopengl.com/Getting-started/Coordinate-Systems" target="_blank" rel="noreferrer">coordinate systems</a> says to read the product from right to left: model first, then view, then projection. The three matrices are multiplied once per object, and that single matrix is applied to every vertex.
        </p>
      </InTheWild>
      <ExplainBack prompt={<>Why does <code>S @ R</code> apply <code>R</code> first? Answer in two sentences, using a point.</>}>
        <p>The product <M>{String.raw`SR`}</M> is the function <M>{String.raw`\mathbf{x}\mapsto S(R\mathbf{x})`}</M>, so the point meets <M>{String.raw`R`}</M> first and whatever <M>{String.raw`R`}</M> produces is what <M>{String.raw`S`}</M> receives. It is the same reason <M>{String.raw`f(g(x))`}</M> applies <M>{String.raw`g`}</M> first: the function nearest the input acts first.</p>
      </ExplainBack>

      <H3>Beyond square: maps between dimensions</H3>
      <p>
        Nothing so far needed the matrix to be square. An <M>{String.raw`m\times n`}</M> matrix has <M>{String.raw`n`}</M> columns, each an arrow in <M>{String.raw`\mathbb{R}^m`}</M>, and sends <M>{String.raw`\mathbb{R}^n`}</M> to <M>{String.raw`\mathbb{R}^m`}</M>. Rows are outputs, columns are inputs. Is every point of the output space reachable?
      </p>
      <p>
        Let <M>{String.raw`A = \begin{bmatrix} 1 & 0 \\ 0 & 1 \\ 0.5 & 0.5 \end{bmatrix}`}</M>, a 3×2 matrix. It takes <M>{String.raw`(x, y)`}</M> to <M>{String.raw`(x, y, 0.5x + 0.5y)`}</M>, so for <M>{String.raw`(2, 4)`}</M> that is <M>{String.raw`(2, 4, 3)`}</M>. Every output satisfies <M>{String.raw`z = 0.5x + 0.5y`}</M>: the plane is lifted into 3D as a flat tilted sheet.
      </p>
      <p>
        The other direction: <M>{String.raw`B = \begin{bmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \end{bmatrix}`}</M>, three arrows in the plane. Three arrows in a plane are dependent (lesson 01), so some mix of them is zero: <M>{String.raw`B(1, 1, -1) = (0, 0)`}</M>. That whole line of inputs is squashed to the origin, though <M>{String.raw`B`}</M> still reaches the whole plane.
      </p>
      <KeyIdea
        id="tall-lifts-wide-flattens"
        breaks={<>Shape only sets the ceiling. A tall matrix with parallel columns squashes too, and a wide matrix with redundant rows misses part of the plane. The exact count is rank, in <Link to="/course/05a-column-and-null-space">lesson 05A</Link>.</>}
      >
        <p>A <b>tall matrix lifts a plane into a bigger space but cannot fill it</b>: its few columns span only a sheet. A <b>wide matrix flattens</b>: it has more columns than the output has dimensions, so some mix of columns is zero and one direction of inputs is crushed to the origin.</p>
      </KeyIdea>
      <p>
        The widget draws both: the lifted sheet, and in flatten mode the cube mapped down with the squashed direction dashed.
      </p>
      <LiftFlatten />
      <InTheWild title="nn.Linear is a matrix" field="Deep learning">
        <p>
          A <code>torch.nn.Linear</code> layer computes <M>{String.raw`\mathbf{y} = \mathbf{x}W^\top + \mathbf{b}`}</M> on row-batched inputs, and the weight has shape <code>(out_features, in_features)</code> (<a href="https://docs.pytorch.org/docs/2.15/generated/torch.nn.modules.linear.Linear.html" target="_blank" rel="noreferrer">PyTorch documentation</a>). So <code>nn.Linear(768, 3072)</code> holds a 3072×768 matrix that lifts like our 3×2 example (shapes in code: <Link to="/course/02t-arrays-and-tensors">lesson 02T</Link>).
        </p>
      </InTheWild>
      <PaperWrites
        paper="Hu et al., LoRA: Low-Rank Adaptation of Large Language Models (arXiv 2021, ICLR 2022)"
        href="https://arxiv.org/abs/2106.09685"
        tex={String.raw`h = W_0 x + \Delta W x = W_0 x + B A x`}
        where="Section 4.1, eq. (3)"
      >
        <p>The paper adds: &quot;where <M>{String.raw`B \in \mathbb{R}^{d\times r}`}</M>, <M>{String.raw`A \in \mathbb{R}^{r\times k}`}</M>, and the rank <M>{String.raw`r \ll \min(d, k)`}</M>&quot;. It also says &quot;We use a random Gaussian initialization for A and zero for B, so <M>{String.raw`\Delta W = BA`}</M> is zero at the beginning of training.&quot; Decoded with this lesson:</p>
        <ul>
          <li><M>{String.raw`W_0 x`}</M> is a matrix acting on a column vector, <Sym c="c">h</Sym> = <code>W0 @ x</code> (before the update), with <M>{String.raw`W_0`}</M> of shape <M>{String.raw`d\times k`}</M> (the pretrained weight, kept frozen).</li>
          <li><M>{String.raw`BAx`}</M> is a composition read right to left: <M>{String.raw`A`}</M> acts first, a <b>wide</b> <M>{String.raw`r\times k`}</M> matrix that flattens <M>{String.raw`k`}</M> numbers down to <M>{String.raw`r`}</M>, then <M>{String.raw`B`}</M>, a <b>tall</b> <M>{String.raw`d\times r`}</M> matrix that lifts <M>{String.raw`r`}</M> numbers back up to <M>{String.raw`d`}</M>.</li>
          <li>The shapes chain by the inner-size rule, <M>{String.raw`(d\times r)(r\times k) = d\times k`}</M>, so <M>{String.raw`BA`}</M> can be added to <M>{String.raw`W_0`}</M>. It squeezes through <M>{String.raw`r`}</M> numbers, so its outputs fill a sheet of dimension at most <M>{String.raw`r`}</M>.</li>
          <li>With <M>{String.raw`B = 0`}</M>, every column of <M>{String.raw`BA`}</M> is zero, so training starts exactly at <M>{String.raw`W_0`}</M>.</li>
        </ul>
        <p>Notation clash: the paper&apos;s <M>{String.raw`A`}</M> and <M>{String.raw`B`}</M> are two specific factors, not this lesson&apos;s generic <M>{String.raw`A`}</M> and <M>{String.raw`B`}</M>, and the paper&apos;s <M>{String.raw`x`}</M> is a vector with <M>{String.raw`k`}</M> entries.</p>
      </PaperWrites>

      <FurtherReading
        items={[
          { title: 'Essence of linear algebra, chapter 3: Linear transformations and matrices (3Blue1Brown)', href: 'https://www.3blue1brown.com/lessons/linear-transformations', why: 'The same picture as this lesson, animated: columns as landing places of the basis.' },
          { title: 'Essence of linear algebra, chapter 4: Matrix multiplication as composition (3Blue1Brown)', href: 'https://www.3blue1brown.com/lessons/matrix-multiplication', why: 'Composition and why order matters, from the picture.' },
          { title: 'MIT 18.06 Linear Algebra (Spring 2010), lecture 3: Multiplication and inverse matrices (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-3-multiplication-and-inverse-matrices/', why: 'Strang looks at matrix multiplication from five points of view, including the column view used here.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>When a pipeline chains transforms (augmentations, camera matrices, model-view-projection), write the order right to left, multiply the chain once into a single matrix, and apply that. Test every chain on <code>e1</code>, <code>e2</code> and one point you can predict by hand.</p>
      </Note>

      <CanSay>
        <li>A matrix is a function that moves the whole grid at once, and linear means the grid stays straight and the origin stays put.</li>
        <li>The columns of a matrix are where the basis vectors land, and that is all a matrix is.</li>
        <li>Ax is a mix of the columns of A, weighted by the entries of x: walk x1 along the first landing arrow, then x2 along the second.</li>
        <li>Each row of A measures x: output i is row i paired with x.</li>
        <li>Multiplying matrices is doing one function after another, right to left, and column j of AB is A applied to column j of B.</li>
        <li>Rotate-then-shear is not shear-then-rotate, so the order of a pipeline matters.</li>
        <li>A tall matrix lifts a plane into a bigger space without filling it, and a wide matrix flattens and crushes some direction to zero.</li>
      </CanSay>

      <Checks>
        <Check q={<>A map sends <M>{String.raw`\mathbf{e}_1`}</M> to (2, 1) and <M>{String.raw`\mathbf{e}_2`}</M> to (−1, 3). Without multiplying a matrix, where does (3, −1) land? Could the map that shifts every point right by 1 be written this way, and why?</>}>
          <p>The point is <M>{String.raw`3\mathbf{e}_1 - \mathbf{e}_2`}</M>, so it lands at <M>{String.raw`3(2, 1) - (-1, 3) = (7, 0)`}</M>. The shift cannot be written this way: every linear map sends the origin to the origin, since <M>{String.raw`A\mathbf{0} = \mathbf{0}`}</M>, but the shift sends (0, 0) to (1, 0). It is affine, not linear.</p>
        </Check>
        <Check q={<>You apply a rotation <M>{String.raw`R`}</M> and then a shear <M>{String.raw`S`}</M> to a point and write the code <code>S @ R @ x</code>. Which acts first, and would swapping the two matrices change the picture?</>}>
          <p><code>R</code> acts first: the product is evaluated as <code>S @ (R @ x)</code>, so the rightmost matrix touches the point first. Swapping changes the picture. For the 90° rotation and the shear of this lesson, <M>{String.raw`SR`}</M> sends <M>{String.raw`\mathbf{e}_1`}</M> to (1, 1) while <M>{String.raw`RS`}</M> sends it to (0, 1).</p>
        </Check>
        <Check q={<>Which of a 2×3 matrix and a 3×2 matrix can possibly reach every vector in its output space? Argue from the columns alone.</>}>
          <p>The 2×3 matrix can. Its three columns are arrows in the plane, and two of them can already span it, as in <M>{String.raw`\begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \end{bmatrix}`}</M>. The 3×2 matrix has only two columns in <M>{String.raw`\mathbb{R}^3`}</M>, and two arrows span at most a plane, so it can never reach all of 3D, whatever its entries.</p>
        </Check>
      </Checks>
    </div>
  )
}
