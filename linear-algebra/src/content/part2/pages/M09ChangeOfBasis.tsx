import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Sym, Table, Term } from '../../../components'
import { coordsNb, dctNb, framesNb, mapNb } from '../notebooks/m09'
import { BasisPath } from '../widgets/m09/BasisPath'
import { FramesPlayground } from '../widgets/m09/FramesPlayground'
import { SameMap } from '../widgets/m09/SameMap'
import { DctBasisFig, OneArrowFig } from '../widgets/m09/figures'
import '../styles/m09.css'

export default function M09ChangeOfBasis() {
  return (
    <div className="m09">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/01-vectors-and-spaces#idea-coordinates-are-a-choice">lesson 01</Link>: one arrow has a different list of coordinates in each basis, and the arrow itself never moves.
          </li>
          <li>
            From <Link to="/course/02-matrix-as-function#idea-ax-mixes-columns">lesson 02</Link> and <Link to="/course/04-solving-ax-b#idea-inverse-undoes-the-map">lesson 04</Link>: <M>{String.raw`B\mathbf{c}`}</M> mixes the columns of <M>B</M>, and <M>{String.raw`B\mathbf{c} = \mathbf{x}`}</M> has exactly one answer, <M>{String.raw`\mathbf{c} = B^{-1}\mathbf{x}`}</M>, when <M>B</M> is square and invertible.
          </li>
          <li>
            From <Link to="/course/08-orthogonal-matrices#idea-transpose-reads-the-coordinates">lesson 08</Link>: when the columns are perpendicular unit arrows, <M>{String.raw`Q^{-1} = Q^\top`}</M> and the transpose reads the coordinates as dot products.
          </li>
        </ul>
      </Refresher>

      <p>
        A robot arm reports a point as (0.2, 0.0, 0.5) and a camera reports the same point as (−0.1, 0.3, 1.4). Both are right. What connects the two lists, and which way does it go? The same question hides in shelf counting: the detector gives pixels, the planogram wants centimeters. Almost every pose bug in vision and robotics is a change of basis applied in the wrong direction. This lesson gives one picture and one rule for the direction, then uses them for coordinates, for maps, and for camera, world and object frames.
      </p>

      <H3>Same vector, different coordinates</H3>
      <p>
        Draw one arrow and lay two rulers over it: the square grid, and a skewed grid with steps <M>{String.raw`\ca{\mathbf{b}_1} = (2, 0)`}</M> and <M>{String.raw`\ca{\mathbf{b}_2} = (1, 1)`}</M>. The square grid says 3 steps right and 2 up. The skewed grid says half a step along <Sym c="a">b₁</Sym> and two along <Sym c="a">b₂</Sym>.
      </p>
      <OneArrowFig />
      <KeyIdea
        id="coordinates-describe-one-arrow"
        breaks={<>A grid has to be a <Term id="basis">basis</Term>, independent arrows. A nearly parallel one still describes every arrow, but with huge numbers: on (1, 0) and (1, 0.01) the arrow (0, 1) reads (−100, 100), and noise is multiplied by about that factor, the <Term id="condition-number">condition number</Term>. The first cell prints it.</>}
      >
        <p>
          The arrow is one object. (3, 2) and (0.5, 2) are two descriptions of it, one per grid. <b>Change the grid and the <Term id="coordinates">coordinates</Term> change, but the arrow never moves.</b> <Hi>Coordinates describe an arrow; they are not the arrow.</Hi>
        </p>
      </KeyIdea>
      <p>
        Now the algebra. Put the grid arrows as the columns of a matrix <Sym c="a">B</Sym>. &quot;<Sym c="d">c₁</Sym> steps along <Sym c="a">b₁</Sym> plus <Sym c="d">c₂</Sym> steps along <Sym c="a">b₂</Sym>&quot; is the product <M>{String.raw`\ca{B}\,\cd{\mathbf{c}}`}</M>, a mix of the columns of B (lesson 02). We write <M>{String.raw`\cd{[\mathbf{x}]_B}`}</M> for these steps, the <Sym c="d">B-coordinates</Sym> of <M>{String.raw`\mathbf{x}`}</M>.
      </p>
      <Math>{String.raw`\mathbf{x} = \ca{B}\,\cd{[\mathbf{x}]_B}, \qquad \cd{[\mathbf{x}]_B} = \ca{B}^{-1}\mathbf{x}`}</Math>
      <p>
        In words: <b>B takes steps and returns the arrow in standard coordinates</b>; B inverse takes the arrow and returns the steps. By hand for <M>{String.raw`\mathbf{x} = (3, 2)`}</M>: only <Sym c="a">b₂</Sym> has height, so <M>{String.raw`c_2 = 2`}</M>; then <M>{String.raw`2c_1 + 2 = 3`}</M> gives <M>{String.raw`c_1 = 0.5`}</M>.
      </p>
      <KeyIdea
        id="b-turns-b-coordinates-into-standard"
        breaks={<>&quot;Old&quot; and &quot;new&quot; are relative. The rule is: a matrix whose columns are the arrows of grid X, written in grid Y, turns X-coordinates into Y-coordinates. Say which two grids you mean every time. Section 5 uses the same rule for frames.</>}
      >
        <p>
          The columns of <Sym c="a">B</Sym> are the new arrows written in the old grid, so it is tempting to say &quot;B converts old to new&quot;. It does the opposite. <b>B turns B-coordinates into standard ones</b>, and the way back needs B⁻¹. Feed in (1, 0), &quot;one step along <Sym c="a">b₁</Sym>&quot;, and out comes <Sym c="a">b₁</Sym> itself, the first column. That one test catches the direction mistake.
        </p>
      </KeyIdea>
      <p>
        The shelf photo is the same story. In pixels (y down), the shelf&apos;s bottom-left corner is at (100, 400). One centimeter along the shelf is the pixel step (8, −1), because the shelf tilts a little, and one centimeter up is (1, −8): the columns of the shelf&apos;s B. A product is detected at pixel (260, 330). Subtract the corner, then solve for the steps.
      </p>
      <PyStep nb={coordsNb} id="shelf">
        <p>Guess first: the product is 160 pixels right of the corner and 70 up. At roughly 8 pixels per centimeter, about how many centimeters along and up? And how large are the coordinates when the two grid arrows are almost parallel (last line)?</p>
      </PyStep>
      <p>
        The cell solves instead of inverting, the lesson 04 habit. Subtracting the corner is the part a plain matrix cannot do, because a matrix keeps the origin fixed; section 5 adds the shift. True perspective needs the homography of the <Link to="/deep/camera-matrix">camera deep dive</Link>.
      </p>

      <H3>The change-of-basis matrix</H3>
      <p>
        Now two grids, <Sym c="a">B</Sym> and <Sym c="c">C</Sym>, and an arrow known in grid B. There are three places to stand: B-coordinates, standard coordinates and C-coordinates. Step through the widget, drag the tip of the arrow, and choose &quot;Nearly parallel&quot; to watch the B-coordinates explode. The arrow stays put.
      </p>
      <BasisPath follow={{ nb: coordsNb, x: 'x', B: 'B' }} />
      <p>
        You own both moves: B goes from B-coordinates to standard, C⁻¹ from standard to C-coordinates. A <Term id="change-of-basis-matrix">change-of-basis matrix</Term> is their product, with the first move next to the input, on the right:
      </p>
      <Math>{String.raw`\cd{[\mathbf{x}]_C} = \cc{C}^{-1}\,\ca{B}\,\cd{[\mathbf{x}]_B}`}</Math>
      <p>
        In words: B turns steps along the B arrows into the arrow, then C⁻¹ reads that arrow in steps along the C arrows. For a turned grid <M>{String.raw`\cc{C}^{-1} = \cc{C}^\top`}</M>, so each C-coordinate is a dot product of the arrow with a column of C (<Link to="/course/08-orthogonal-matrices#idea-columns-are-a-perpendicular-ruler-set">lesson 08</Link>). For a skew grid the rows of B⁻¹ are the readers, and <M>{String.raw`B^{-1}\mathbf{b}_1 = \mathbf{e}_1`}</M>.
      </p>
      <KeyIdea
        id="change-matrices-chain-right-to-left"
        breaks={<>The standard grid is a way to think, not always a way to compute: when B or C is badly conditioned the middle step magnifies noise, so use <code>solve</code>. The matrix converts the numbers of one arrow and moves no arrow.</>}
      >
        <p>
          Go through the standard grid: B on the way in, C⁻¹ on the way out. <b>The change matrix is C⁻¹B, read right to left</b>, like any product of functions (lesson 02).
        </p>
      </KeyIdea>
      <PyStep nb={coordsNb} id="chain">
        <p>Guess first: C is a grid turned by 30 degrees. Will the C-coordinates of the arrow (3, 2) have the same length as (3, 2)? The widget above follows <code>x</code> and <code>B</code>: edit either, run again, and compare with the readout.</p>
      </PyStep>
      <Table label="Which way does the matrix go?">
        <thead>
          <tr><th>You have</th><th>You want</th><th>Multiply by</th><th>Sanity check</th></tr>
        </thead>
        <tbody>
          <tr><td>B-coordinates</td><td>standard</td><td><M>{String.raw`\ca{B}`}</M></td><td><M>{String.raw`B\mathbf{e}_1`}</M> is column 1</td></tr>
          <tr><td>standard</td><td>B-coordinates</td><td><M>{String.raw`\ca{B}^{-1}`}</M></td><td><M>{String.raw`B^{-1}\mathbf{b}_1 = \mathbf{e}_1`}</M></td></tr>
          <tr><td>B-coordinates</td><td>C-coordinates</td><td><M>{String.raw`\cc{C}^{-1}\ca{B}`}</M></td><td>C = B gives I</td></tr>
        </tbody>
      </Table>
      <GoesWrong
        title="Using B where B inverse was needed"
        symptom={<>A point lands somewhere plausible but wrong: the right length, turned the wrong way. The bug vanishes for the identity grid, so a test with a simple grid passes.</>}
        cause={<>The columns of <M>B</M> are the new arrows in old coordinates, so it is tempting to say &quot;B converts old to new&quot;. It converts new to old: when the grid turns one way, the coordinates turn the other way.</>}
        fix={<>Ask what the input is. Steps along grid arrows need B, a plain standard arrow needs B⁻¹, in code <code>np.linalg.solve(B, x)</code>. Test with a grid that is not the identity, and check that (1, 0) lands on column 1 of B.</>}
      />
      <PyStep nb={coordsNb} id="direction">
        <p>Guess first: the cell asserts that a grid turned by +30 degrees reads the arrow (3, 2) as (3.60, 0.23). The wrong product has the same length. Does the assertion pass?</p>
      </PyStep>
      <ExplainBack prompt={<>Why does B, whose columns are written in the old grid, turn the new coordinates into old ones? Answer in two sentences.</>}>
        <p>Feeding B the list (1, 0) means one step along the first grid arrow, so the output must be that arrow written in the old grid: the first column of B. Every other list is a mix of such steps, so B always returns old coordinates.</p>
      </ExplainBack>

      <H3>Same map, different matrix</H3>
      <p>
        Now describe a map instead of an arrow. The widget applies <M>{String.raw`A = \begin{bmatrix}2&1\\1&2\end{bmatrix}`}</M> to a circle, which becomes a tilted ellipse, and draws a grid of your choice with where the map sends its arrows. Slide the basis from &quot;standard&quot; to &quot;aligned&quot; and watch the matrix <M>M</M> in the readout. The ellipse never changes, only the matrix does. Try the rotation and shear too.
      </p>
      <SameMap follow={{ nb: mapNb, name: 'A' }} />
      <p>
        By hand, with <Sym c="a">b₁</Sym> = (1, 1) and <Sym c="a">b₂</Sym> = (1, −1): <M>{String.raw`A\mathbf{b}_1 = (3, 3) = 3\,\mathbf{b}_1`}</M> and <M>{String.raw`A\mathbf{b}_2 = (1, -1) = 1\,\mathbf{b}_2`}</M>. In this grid the map says &quot;stretch the first arrow by 3, leave the second alone&quot;, the matrix <M>{String.raw`\operatorname{diag}(3, 1)`}</M>. In the standard grid the same map is a tangle of entries.
      </p>
      <KeyIdea
        id="one-map-many-matrices"
        breaks={<>This is one grid for both input and output. When they differ the matrix is <M>{String.raw`C^{-1}AB`}</M>, and choosing the best pair is the SVD story of <Link to="/course/12a-svd#every-matrix-is-rotate-stretch-rotate">lesson 12A</Link>. Also, matrices of one map share area scale, trace and rank, but not their shape.</>}
      >
        <p>
          A matrix is a map written in one grid (lesson 02: its columns are where the grid arrows land). <b>The same map written in grid B has the matrix <M>{String.raw`M = \ca{B}^{-1}A\,\ca{B}`}</M></b>: translate into the grid, act, translate back.
        </p>
      </KeyIdea>
      <Math>{String.raw`M = \ca{B}^{-1}A\,\ca{B}, \qquad \cd{[A\mathbf{x}]_B} = M\,\cd{[\mathbf{x}]_B}`}</Math>
      <p>
        In words, right to left: B turns B-coordinates into an arrow, A acts on it, B⁻¹ reads the result in B-coordinates.
      </p>
      <Algebra title="why column j of M says where b_j lands" kind="derivation">
        <p>Feed <M>{String.raw`M`}</M> the list <M>{String.raw`\mathbf{e}_j`}</M>, &quot;one step along <M>{String.raw`\mathbf{b}_j`}</M>&quot;. <M>{String.raw`B\mathbf{e}_j = \mathbf{b}_j`}</M> turns it into the arrow, the map sends it to <M>{String.raw`A\mathbf{b}_j`}</M>, and <M>{String.raw`B^{-1}`}</M> counts that in grid steps. So column <M>j</M> of <M>M</M> is <M>{String.raw`[A\mathbf{b}_j]_B`}</M>: lesson 02&apos;s &quot;columns are landing spots&quot;, with the new grid as the ruler. In the example <M>{String.raw`A\mathbf{b}_1 = 3\mathbf{b}_1 + 0\mathbf{b}_2`}</M> gives column (3, 0), and <M>{String.raw`A\mathbf{b}_2 = 0\mathbf{b}_1 + 1\mathbf{b}_2`}</M> gives column (0, 1).</p>
      </Algebra>
      <PyStep nb={mapNb} id="similar">
        <p>Guess first: the hand check gives <M>{String.raw`M = \operatorname{diag}(3,1)`}</M>. For the arbitrary grid <code>Bo</code>, will <code>Mo</code> be diagonal, and which of det, trace and rank stay at 3, 4 and 2? The widget follows <code>A</code>: edit it and run again.</p>
      </PyStep>
      <p>
        Matrices related by <M>{String.raw`M = B^{-1}AB`}</M> are called <Term id="similar-matrices">similar</Term>, and what they share are the <Term id="invariant">invariants</Term> of the map. Area scaling is one: <M>{String.raw`\det(B^{-1}AB) = \det(B^{-1})\det(A)\det(B) = \det A`}</M>, because translating back undoes the grid&apos;s own area factor (lesson 03: scale factors multiply). Trace and rank survive too, and so do the eigenvalues of lesson 10A. What does not survive is the look of the matrix: <code>Mo</code> is not diagonal.
      </p>

      <H3>Choosing a basis that makes a problem easy</H3>
      <p>
        Slide the widget to &quot;aligned&quot; again. The ellipse is tilted, but the grid arrows lie along its axes, so each is only stretched. That grid has a name and a recipe, coming in <Link to="/course/10a-eigenvectors#diagonalization-the-best-basis">lesson 10A</Link>. Here we take (1, 1) and (1, −1) as given and ask what we gain.
      </p>
      <KeyIdea
        id="a-good-basis-makes-a-map-simple"
        breaks={<>Not every map has such a grid: a rotation turns every direction and a shear keeps only one (try both), so no real grid makes them diagonal. And finding the grid costs work, so it pays when you reuse it.</>}
      >
        <p>
          If the map only stretches each grid arrow, its matrix in that grid is diagonal, <M>{String.raw`D`}</M>, and every coordinate evolves alone, with no mixing between axes. <b>Then powers of the map are powers of the diagonal entries.</b>
        </p>
      </KeyIdea>
      <Math>{String.raw`A = \ca{B}\,D\,\ca{B}^{-1}, \qquad A^k = \ca{B}\,D^k\,\ca{B}^{-1}`}</Math>
      <p>
        In words: translate in once, stretch k times, translate out once, because every inner <M>{String.raw`B^{-1}B`}</M> cancels.
      </p>
      <PyStep nb={mapNb} id="powers">
        <p>Guess first: the diagonal entries are 3 and 1. What are the entries of <M>{String.raw`A^{10}`}</M>, given <M>{String.raw`3^{10} = 59049`}</M>? <code>np.linalg.matrix_power(A, k)</code> is new: a square matrix multiplied by itself k times.</p>
      </PyStep>
      <p>
        Diagonalizing is one way a grid helps. The Fourier grid turns convolution into scaling (<Link to="/deep/fourier#why-fourier-diagonalizes-convolution">Fourier deep dive</Link>), principal axes make a covariance diagonal (<Link to="/course/13-pca-and-low-rank#the-direction-of-most-variance">lesson 13</Link>), and an orthonormal grid turns least squares into dot products (<Link to="/course/07-least-squares">lesson 07</Link>). JPEG picks a grid for smooth pixels, and the cell builds it from <code>np.cos</code>. Its rows are the grid arrows, so <M>{String.raw`B = Q^\top`}</M> and the coordinates are <M>{String.raw`Q\mathbf{x}`}</M>.
      </p>
      <PyStep nb={dctNb} id="dct">
        <p>Guess first: this row of eight pixels rises smoothly. How many of its eight cosine coordinates will be large?</p>
      </PyStep>
      <InTheWild title="JPEG rewrites each 8 by 8 block in a cosine basis" field="Signal processing">
        <p>
          The JPEG standard (ITU-T T.81, 1992, also ISO/IEC 10918-1) splits an image into 8 by 8 blocks, shifts the values to center them on zero, applies a two-dimensional discrete cosine transform to each block and quantizes the 64 coefficients. The transform is a change of basis, as in the cell: 64 pixels become 64 coordinates along the cosine images below, and the matrix is orthogonal, so decoding uses its transpose. Smooth blocks have small coordinates for the fine images, which quantizing turns into zeros that compress well.
        </p>
        <DctBasisFig />
      </InTheWild>

      <H3>Camera, world and object frames</H3>
      <p>
        Back to the opening robot and camera. A scene has a world frame, an object frame glued to the object and a camera frame glued to the camera. In the top view below, drag the point and the camera, turn the frames, and press Step to see the point&apos;s list in each frame and then along the chained route.
      </p>
      <FramesPlayground />
      <KeyIdea
        id="a-frame-is-a-basis-plus-an-origin"
        breaks={<>This is the rigid case: the new grid is a turned copy of the old one. A real camera adds intrinsics, a focal length and a pixel offset, which is more than a rigid change of frame (<Link to="/deep/camera-matrix">camera deep dive</Link>).</>}
      >
        <p>
          A <Term id="reference-frame">frame</Term> is a basis plus an origin, and a point has a list of numbers in each frame. Changing frame is a change of basis plus a shift of the origin: <b>a rigid change of frame is a rotation followed by a shift.</b>
        </p>
      </KeyIdea>
      <Math>{String.raw`\mathbf{x}_{\text{cam}} = R\,\mathbf{x}_{\text{world}} + \mathbf{t}`}</Math>
      <p>
        In words: rotate the world numbers into the camera&apos;s directions, then shift the origin. This is section 1 again: put the camera&apos;s axes, written in world coordinates, as the columns of B. Then <M>{String.raw`R = B^{-1} = B^\top`}</M>, so <M>R</M> reads coordinates by dot products (a <Term id="rigid-transformation">rigid transformation</Term> keeps lengths and angles). If the camera sits at the world point <M>{String.raw`\mathbf{C}`}</M> (bold, the camera center, not section 2&apos;s basis C), the formula is <M>{String.raw`\mathbf{x}_{\text{cam}} = B^{-1}(\mathbf{x}_{\text{world}} - \mathbf{C})`}</M>: subtract the origin, then read the coordinates. Expanding gives <M>{String.raw`\mathbf{t} = -R\mathbf{C}`}</M>.
      </p>
      <Algebra title="the inverse, and where the camera is" kind="derivation">
        <Math>{String.raw`\begin{aligned}
\mathbf{x}_{\text{cam}} - \mathbf{t} &= R\,\mathbf{x}_{\text{world}} &&\text{(undo the shift)}\\
R^\top(\mathbf{x}_{\text{cam}} - \mathbf{t}) &= R^\top R\,\mathbf{x}_{\text{world}} = \mathbf{x}_{\text{world}} &&\text{(undo the rotation, } R^{-1} = R^\top\text{)}\\
\mathbf{x}_{\text{cam}} = \mathbf{0} \;&\Rightarrow\; \mathbf{x}_{\text{world}} = -R^\top\mathbf{t} = \mathbf{C} &&\text{(the camera is the origin of its own frame)}
\end{aligned}`}</Math>
        <p>The first two lines undo the frame change with lesson 08&apos;s <M>{String.raw`R^{-1} = R^\top`}</M>. The third asks which world point lands at the camera origin, and that point is where the camera is.</p>
      </Algebra>
      <KeyIdea
        id="camera-center-is-not-t"
        breaks={<>It holds for a pose that maps world to camera. Some libraries store camera to world and call it &quot;the camera pose&quot;. There the translation really is the camera position, so check which direction your library means.</>}
      >
        <p>
          Put <M>{String.raw`\mathbf{x}_{\text{world}} = \mathbf{0}`}</M> in the formula and you get <M>{String.raw`\mathbf{x}_{\text{cam}} = \mathbf{t}`}</M>. <b>The vector t is where the world&apos;s origin appears in the camera frame, so the camera sits at <M>{String.raw`\mathbf{C} = -R^\top\mathbf{t}`}</M>, not at t.</b> <Hi>t is the world as the camera sees it, not the camera as the world sees it.</Hi>
        </p>
      </KeyIdea>
      <PyStep nb={framesNb} id="pose">
        <p>Guess first: a calibration gives <M>{String.raw`t = (-0.1, 0.1, 0.9)`}</M> and a quarter turn about the vertical axis. Is the camera at t? The cell packs <M>R</M> and <M>t</M> into one 4 by 4 matrix by appending a 1 to the point, so a frame change is a plain matrix product.</p>
      </PyStep>
      <GoesWrong
        title="World-to-camera used as camera-to-world"
        symptom={<>The calibrated camera lands in the wrong place, the shelf appears behind the camera, and projected points are plausible but off by a rotation.</>}
        cause={<>Calibration gives <M>R</M> and <M>t</M> that map world coordinates to camera coordinates. Reading <M>t</M> as the camera position, or using <M>R</M> where <M>{String.raw`R^\top`}</M> was needed, uses the transform backwards.</>}
        fix={<>Name each transform for what goes in and what comes out, and check that <M>{String.raw`-R^\top\mathbf{t}`}</M> maps to the camera origin, as the cell does in one line.</>}
      />
      <PyStep nb={framesNb} id="tbug">
        <p>Guess first: the cell asserts that the guessed camera lands at the camera&apos;s own origin. Where does t land instead?</p>
      </PyStep>
      <KeyIdea
        id="labels-cancel"
        breaks={<>Labels catch direction and order mistakes, not wrong numbers. Two libraries can use one name for opposite directions, so read each one&apos;s definition.</>}
      >
        <p>
          Write <M>{String.raw`T_{a\leftarrow b}`}</M> for &quot;coordinates in <M>b</M> in, coordinates in <M>a</M> out&quot;. <b>In a product the touching labels must match and cancel, like units in a physics formula</b>, and an inverse swaps the labels.
        </p>
      </KeyIdea>
      <Math>{String.raw`T_{\text{cam}\leftarrow\text{obj}} = T_{\text{cam}\leftarrow\text{world}}\;T_{\text{world}\leftarrow\text{obj}}, \qquad T_{\text{world}\leftarrow\text{cam}} = T_{\text{cam}\leftarrow\text{world}}^{-1}`}</Math>
      <p>
        In words: object to world, then world to camera, and the two <em>world</em>s meet in the middle. That is the last stage of the playground and the end of the cell, where <M>{String.raw`T = \begin{bmatrix}R & \mathbf{t}\\ \mathbf{0}^\top & 1\end{bmatrix}`}</M> is the 4 by 4 matrix.
      </p>
      <p>
        Axis conventions are changes of basis too. OpenCV camera axes are x right, y down, z forward; OpenGL camera axes are x right, y up, z backward. They differ by <M>{String.raw`\operatorname{diag}(1,-1,-1)`}</M>, a half turn about x. ROS body frames have x forward, y left, z up, and its camera optical frames z forward, x right, y down, another fixed matrix.
      </p>
      <InTheWild title="From a calibrated camera to a renderer" field="Vision">
        <p>
          Calibration gives the extrinsic pose <M>{String.raw`[R \mid \mathbf{t}]`}</M> from world to camera in OpenCV axes. A renderer in the OpenGL convention looks down negative z with y up, so the pose needs the <M>{String.raw`\operatorname{diag}(1,-1,-1)`}</M> flip on the camera axes, and often an inverse, before it can place a virtual camera. The <a href="https://camtools.readthedocs.io/en/stable/camera.html">CamTools conventions page</a> lists both.
        </p>
      </InTheWild>
      <InTheWild title="Robot transform trees" field="Robotics">
        <p>
          The ROS library tf2, per its README, &quot;maintains the relationship between coordinate frames in a tree structure buffered in time&quot; and lets you transform data between any two frames at any point in time. Each link of the tree is a rigid change of frame like this section's, and chaining links is the labels-cancel rule above.</p>
      </InTheWild>
      <ExplainBack prompt={<>A colleague reads the translation t of a world-to-camera pose as the camera position. What is t really, and where is the camera? Answer in two sentences.</>}>
        <p>The translation t is where the world origin appears in the camera frame: it is the camera numbers of the world point (0, 0, 0). The camera is the world point that maps to the camera origin, minus R transpose times t.</p>
      </ExplainBack>
      <PaperWrites
        paper="Kerbl, Kopanas, Leimkühler and Drettakis, 3D Gaussian Splatting for Real-Time Radiance Field Rendering (ACM SIGGRAPH 2023)"
        href="https://arxiv.org/abs/2308.04079"
        tex={String.raw`\Sigma' = J\,W\,\Sigma\,W^{\top}J^{\top}, \qquad \Sigma = R\,S\,S^{\top}R^{\top}`}
        where="Section 4, Differentiable 3D Gaussian Splatting, eqs. (5) and (6) (arXiv v1)"
      >
        <p>The paper renders a scene as many 3D blobs, each with a symmetric 3 by 3 matrix <M>{String.raw`\Sigma`}</M>, its covariance (lesson 13; read it for now as &quot;the shape of a blob, written in a grid&quot;). Equation (5) writes that shape in camera coordinates, and (6) builds it from a stretch and a turn. Decoded:</p>
        <ul>
          <li><M>W</M> is the paper&apos;s &quot;viewing transformation&quot;, the world-to-camera change of frame of this section, whose turning part is this lesson&apos;s <M>R</M> (a clash). When <M>W</M> is a rotation, <M>{String.raw`W^\top = W^{-1}`}</M>, so <M>{String.raw`W\Sigma W^\top`}</M> is <M>{String.raw`B^{-1}AB`}</M> with <M>{String.raw`B = W^\top`}</M>: the same blob shape, written in the camera&apos;s grid.</li>
          <li><M>J</M> is, in the paper&apos;s words, the Jacobian of the affine approximation of the projective transformation: perspective near the blob, not a change of basis.</li>
          <li>In (6), <M>S</M> is a scaling matrix and <M>R</M> a rotation, so <M>{String.raw`RSS^\top R^\top = (RS)(RS)^\top`}</M>: stretch a sphere, then turn it. This <M>R</M> is the blob&apos;s own tilt (a second clash), stored as a quaternion.</li>
        </ul>
      </PaperWrites>

      <FurtherReading
        items={[
          { title: '3Blue1Brown, Essence of linear algebra, chapter 13: Change of basis', href: 'https://www.3blue1brown.com/lessons/change-of-basis', why: 'The two-grids picture, and the matrix and its inverse in both directions.' },
          { title: 'MIT 18.06 Linear Algebra (Spring 2010), Lecture 31: Change of basis; image compression', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-31-change-of-basis-image-compression/', why: 'Strang on similar matrices and the JPEG story above.' },
          { title: 'REP 103: Standard Units of Measure and Coordinate Conventions (ROS)', href: 'https://www.ros.org/reps/rep-0103.html', why: 'The body and camera optical axis conventions robotics code assumes.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>
          Name every transform <code>T_a_from_b</code> and check that the labels cancel before you multiply. Never read <M>{String.raw`\mathbf{t}`}</M> as the camera position: it is <M>{String.raw`-R^\top\mathbf{t}`}</M>. When a result looks right but is rotated, suspect a swapped direction first, and test with a pose whose rotation is not the identity. Use <code>np.linalg.solve(B, x)</code>, not <M>{String.raw`B^{-1}`}</M>, and avoid nearly parallel bases.
        </p>
      </Note>

      <CanSay>
        <li>An arrow is one object; change the grid and its numbers change, never the arrow.</li>
        <li>B turns B-coordinates into standard ones, so getting B-coordinates needs B inverse (a solve), and B e₁ must be column 1.</li>
        <li>B-coordinates to C-coordinates is C⁻¹B, read right to left, through the standard grid.</li>
        <li>One map has the matrix B⁻¹AB in grid B: translate in, act, translate back.</li>
        <li>Area scale, trace and rank belong to the map, not the grid.</li>
        <li>A grid that only stretches the map&apos;s arrows makes its matrix diagonal, so powers are powers of the entries.</li>
        <li>A frame is a basis plus an origin; a rigid change of frame is a rotation plus a shift.</li>
        <li>Name transforms T_a_from_b so labels cancel, and the camera center is −Rᵀt, not t.</li>
      </CanSay>

      <Checks>
        <Check q={<>The basis <M>B</M> has columns (1, 0) and (1, 1). A vector has B-coordinates (2, 3). What are its standard coordinates, and what quick check would catch you if you had used <M>{String.raw`B^{-1}`}</M> by mistake?</>}>
          <p>
            <M>{String.raw`B\,(2,3) = 2(1,0) + 3(1,1) = (5, 3)`}</M>. <M>{String.raw`B^{-1}`}</M> would give (−1, 3). The quick check: the list (0, 1) must give the second column (1, 1), and positive steps along both grid arrows cannot produce a negative entry here.
          </p>
        </Check>
        <Check q={<>You have the matrix <M>A</M> of a map in the standard basis and a basis in which the map is a pure stretch. Which product gives the matrix in the new basis, and which quantities must it share with <M>A</M>?</>}>
          <p>
            <M>{String.raw`M = B^{-1}AB`}</M>, with the basis vectors as the columns of <M>B</M>. For a pure stretch <M>M</M> is diagonal with the stretch factors, and it shares the determinant, trace and rank with <M>A</M> (3, 4 and 2 in the lesson&apos;s example).
          </p>
        </Check>
        <Check q={<>A camera pose is given as <M>{String.raw`[R \mid \mathbf{t}]`}</M> from world to camera. A colleague reads <M>{String.raw`\mathbf{t}`}</M> as the camera position. Where is the camera really, and how would you verify it with one line of code?</>}>
          <p>
            The camera is at <M>{String.raw`\mathbf{C} = -R^\top\mathbf{t}`}</M>, the world point whose camera coordinates are zero. For a quarter turn about z and <M>{String.raw`\mathbf{t} = (1,0,0)`}</M> that is (0, 1, 0), not (1, 0, 0). One line: <code>np.allclose(R @ C + t, 0)</code>, true for <code>C = -R.T @ t</code> and false for <code>C = t</code>.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
