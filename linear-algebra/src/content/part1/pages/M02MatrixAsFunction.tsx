import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { GridTransform } from '../widgets/GridTransform'
import { ComposePlayground } from '../widgets/m02/ComposePlayground'
import { MiniMap, ShiftFig } from '../widgets/m02/figures'
import { LiftFlatten } from '../widgets/m02/LiftFlatten'
import '../styles/m02.css'

export default function M02MatrixAsFunction() {
  return (
    <div className="m02">
      <Refresher>
        <ul>
          <li>From <Link to="/course/01-vectors-and-spaces#linear-combinations-and-span">lesson 01</Link>: a linear combination of arrows, and the span as every point you can reach.</li>
          <li>From <Link to="/course/01-vectors-and-spaces#independence-basis-and-dimension">lesson 01</Link>: a basis gives each vector exactly one list of coordinates.</li>
        </ul>
      </Refresher>

      <p>
        Multiplying a matrix by a vector looks like bookkeeping: take a row, pair it with the column, add up the products. This lesson asks for something else. Given a 2×2 matrix, can you say what it does to a picture of a cat before you compute a single product? Every image warp, camera model and network layer you have shipped is a matrix doing something to a space, and once you can see what, the arithmetic becomes a way to check the picture instead of a ritual.
      </p>

      <H3>Linear means straight grid lines</H3>
      <p>
        A <em>map</em> is a function from the plane to the plane: it takes each point and says where it goes. Most maps are wild. Draw a square grid, apply a map to every point, and the lines usually bend. The maps that matrices describe are the tame ones. A <Term id="linear-map">linear map</Term> keeps grid lines straight, keeps parallel lines parallel, keeps equal spacing equal, and keeps the origin where it is.
      </p>
      <p>
        Why would those four properties come as a package? Because of lesson 01. Every grid point is a combination of the two basis arrows, so a map that respects combinations can only move the whole grid as one rigid-looking frame. In algebra, respecting combinations means two things at once: adding then mapping gives the same answer as mapping then adding, and the same for scaling.
      </p>
      <Math>{String.raw`f(c_1\mathbf{u} + c_2\mathbf{v}) = c_1 f(\mathbf{u}) + c_2 f(\mathbf{v})`}</Math>
      <p>
        A hand check. Take <M>{String.raw`A = \begin{bmatrix} 2 & 1 \\ 0 & 1 \end{bmatrix}`}</M>, <M>{String.raw`\mathbf{u} = (1, 0)`}</M> and <M>{String.raw`\mathbf{v} = (1, 1)`}</M>, and test with <M>{String.raw`c_1 = 2,\ c_2 = 3`}</M>. The combination is <M>{String.raw`2\mathbf{u} + 3\mathbf{v} = (5, 3)`}</M>, and <M>{String.raw`A(5, 3) = (2\cdot 5 + 3,\ 3) = (13, 3)`}</M>. The other way round: <M>{String.raw`A\mathbf{u} = (2, 0)`}</M> and <M>{String.raw`A\mathbf{v} = (3, 1)`}</M>, so <M>{String.raw`2(2, 0) + 3(3, 1) = (13, 3)`}</M>. Same point. This holds for every matrix, and it is the reason a matrix can be read as a picture.
      </p>
      <Note kind="question" label="Predict first">
        <p>Shift every point of the plane right by 1. Do the grid lines stay straight, parallel and evenly spaced? Is the shift a linear map?</p>
      </Note>
      <p>
        The lines do stay straight, parallel and evenly spaced, but the origin moves from <M>{String.raw`(0, 0)`}</M> to <M>{String.raw`(1, 0)`}</M>, so the answer is no. The same test shows it: with the shift <M>{String.raw`f(\mathbf{p}) = \mathbf{p} + (1, 0)`}</M>, we get <M>{String.raw`f(2\mathbf{u} + 3\mathbf{v}) = (6, 3)`}</M> for the vectors above, but <M>{String.raw`2f(\mathbf{u}) + 3f(\mathbf{v}) = 2(2, 0) + 3(2, 1) = (10, 3)`}</M>. No matrix can shift points, because <M>{String.raw`A\mathbf{0} = \mathbf{0}`}</M> always.
      </p>
      <ShiftFig />
      <p>
        A linear map followed by a shift is called an <Term id="affine-map">affine map</Term>, <M>{String.raw`\mathbf{y} = A\mathbf{x} + \mathbf{b}`}</M>. The <M>{String.raw`+\,\mathbf{b}`}</M> of a neural layer is exactly this, and so is a camera that moves. The trick that turns a shift back into a matrix is to add a constant 1 to every vector, which is the idea behind <Term id="homogeneous-coordinates">homogeneous coordinates</Term> (<Link to="/deep/camera-matrix">deep dive D1</Link>).
      </p>
      <GoesWrong
        title="Rotating about the wrong point"
        symptom={<>An augmentation rotates keypoints or boxes and they swing out of the frame instead of turning about the image centre.</>}
        cause={<>A linear map fixes the origin, and the origin of pixel coordinates is the top-left corner, so the rotation turns the picture about the corner. In the code below a point 100 pixels right of the centre of a 640×480 image lands at (-240, 420), outside the frame.</>}
        fix={<>Shift the centre to the origin, rotate, and shift back, which is one composed matrix in homogeneous coordinates. Always check that the centre pixel stays put. (Note that pixel <M>{String.raw`y`}</M> points down, so a matrix that turns the plane counter-clockwise on paper turns the image clockwise on screen.)</>}
      />
      <Code lang="python" file="linearity.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
A = rng.normal(size=(2, 2))
u, v = rng.normal(size=2), rng.normal(size=2)
print("A", A.shape, "u", u.shape)

# 1. A matrix is linear: map-then-combine equals combine-then-map
lhs = A @ (2 * u + 3 * v)
rhs = 2 * (A @ u) + 3 * (A @ v)
print("matrix: max |difference| =", np.abs(lhs - rhs).max())

# 2. A shift p -> p + (1, 0) is not: the two sides differ by 4 * (1, 0)
shift = lambda p: p + np.array([1.0, 0.0])
print("shift:  max |difference| =", np.abs(shift(2 * u + 3 * v) - (2 * shift(u) + 3 * shift(v))).max())

# 3. Rotating a keypoint by 90 degrees about the image centre (c), not about the corner
R = np.array([[0.0, -1.0], [1.0, 0.0]])
c = np.array([320.0, 240.0])                  # centre of a 640 x 480 image
p = np.array([420.0, 240.0])                  # a keypoint 100 px right of the centre
print("about the corner:", R @ p)             # far outside the frame
print("about the centre:", R @ (p - c) + c)

# the same thing as ONE 3 x 3 matrix in homogeneous coordinates: shift, rotate, shift back
T = lambda t: np.array([[1, 0, t[0]], [0, 1, t[1]], [0, 0, 1.0]])
R3 = np.block([[R, np.zeros((2, 1))], [np.zeros((1, 2)), np.ones((1, 1))]])
M = T(c) @ R3 @ T(-c)
print("M", M.shape, "centre stays:", (M @ np.append(c, 1))[:2], "keypoint:", (M @ np.append(p, 1))[:2])
`}</Code>
      <p>
        The matrix passes the test to round-off (about <M>{String.raw`10^{-16}`}</M>), and the shift misses by exactly 4, which is <M>{String.raw`(2 + 3 - 1)`}</M> copies of the shift vector. The last lines show the repair: the 3×3 matrix <code>T(c) @ R3 @ T(-c)</code> reads right to left as "shift the centre to the origin, rotate, shift back". The centre stays at (320, 240) and the keypoint ends at (320, 340), 100 pixels from the centre in the rotated direction.
      </p>

      <H3>Columns are where the basis vectors land</H3>
      <p>
        Suppose someone tells you only where two points go: the arrow <M>{String.raw`\mathbf{e}_1 = (1, 0)`}</M> lands at <M>{String.raw`\mathbf{a}_1`}</M> and <M>{String.raw`\mathbf{e}_2 = (0, 1)`}</M> lands at <M>{String.raw`\mathbf{a}_2`}</M>. These two arrows are the <Term id="standard-basis">standard basis</Term> of the plane. Is that enough to know where every other point goes? Picture it: the unit square, spanned by <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M>, becomes the parallelogram spanned by <M>{String.raw`\mathbf{a}_1`}</M> and <M>{String.raw`\mathbf{a}_2`}</M>, and since the map keeps the grid straight and evenly spaced, the whole grid follows.
      </p>
      <Note kind="question" label="Predict first">
        <p>A linear map sends <M>{String.raw`\mathbf{e}_1`}</M> to <M>{String.raw`(1, 1)`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> to <M>{String.raw`(-1, 2)`}</M>. Where does the point <M>{String.raw`(3, 2)`}</M> land?</p>
      </Note>
      <p>
        The point <M>{String.raw`(3, 2)`}</M> is three steps along <M>{String.raw`\mathbf{e}_1`}</M> and two along <M>{String.raw`\mathbf{e}_2`}</M>. After the map, the steps are the same count but along the new arrows: <M>{String.raw`3(1, 1) + 2(-1, 2) = (3 - 2,\ 3 + 4) = (1, 7)`}</M>. We wrote the answer without a matrix. Now write the two landing arrows as columns:
      </p>
      <Math>{String.raw`A = \begin{bmatrix} \mathbf{a}_1 & \mathbf{a}_2 \end{bmatrix} = \begin{bmatrix} 1 & -1 \\ 1 & 2 \end{bmatrix}, \qquad A\mathbf{x} = x_1\mathbf{a}_1 + x_2\mathbf{a}_2`}</Math>
      <p>
        That is the whole definition of the <Term id="matrix-vector-product">matrix-vector product</Term>: <M>{String.raw`A\mathbf{x}`}</M> is a combination of the columns of <M>{String.raw`A`}</M>, with the entries of <M>{String.raw`\mathbf{x}`}</M> as the weights. So the set of all possible outputs is the span of the columns, which gets the name column space in <Link to="/course/05a-column-and-null-space">lesson 05A</Link>.
      </p>
      <h4>Derivation: columns are the images of the basis vectors</h4>
      <Math>{String.raw`\mathbf{x} = x_1\mathbf{e}_1 + x_2\mathbf{e}_2`}</Math>
      <p>Every vector is a combination of the basis arrows (lesson 01), with its coordinates as weights.</p>
      <Math>{String.raw`A\mathbf{x} = x_1\,A\mathbf{e}_1 + x_2\,A\mathbf{e}_2`}</Math>
      <p>Linearity pushes the map through the sum and past the scalars.</p>
      <Math>{String.raw`A\mathbf{e}_1 = \mathbf{a}_1, \quad A\mathbf{e}_2 = \mathbf{a}_2`}</Math>
      <p>The two vectors <M>{String.raw`A\mathbf{e}_1`}</M> and <M>{String.raw`A\mathbf{e}_2`}</M> are by definition the landing arrows, so naming them as columns turns the line above into <M>{String.raw`A\mathbf{x} = x_1\mathbf{a}_1 + x_2\mathbf{a}_2`}</M>. The insight: a linear map is completely described by where it sends the basis, so a matrix is nothing more than those landing points written as columns. In 2D that is four numbers for a map of the whole plane.</p>
      <p>
        The widget below shows this. Drag the two arrow tips, or type entries, and watch the grid, the unit square and an asymmetric letter F follow. It starts at the matrix above, so <M>{String.raw`\mathbf{a}_1`}</M> sits at <M>{String.raw`(1, 1)`}</M> and <M>{String.raw`\mathbf{a}_2`}</M> at <M>{String.raw`(-1, 2)`}</M>. The animate button morphs the identity into your matrix, which shows the grid being carried to its landing place.
      </p>
      <GridTransform initial={[1, -1, 1, 2]} />
      <p>
        The same product has a second reading, by rows. Output entry <M>{String.raw`i`}</M> is row <M>{String.raw`i`}</M> of <M>{String.raw`A`}</M> paired with <M>{String.raw`\mathbf{x}`}</M> as a sum of products: for our example <M>{String.raw`1\cdot 3 + (-1)\cdot 2 = 1`}</M> and <M>{String.raw`1\cdot 3 + 2\cdot 2 = 7`}</M>, the same <M>{String.raw`(1, 7)`}</M>. A sum of products like that is a dot product, which <Link to="/course/06-dot-products-and-projection">lesson 06</Link> names and uses. The column reading tells you where the grid goes; the row reading tells you what each output coordinate measures. <Link to="/course/05b-four-subspaces">Lesson 05B</Link> builds on the row view.
      </p>
      <Code lang="python" file="three_ways.py">{String.raw`
import numpy as np

A = np.array([[1.0, -1.0],
              [1.0,  2.0]])      # columns (1, 1) and (-1, 2)
x = np.array([3.0, 2.0])
print("A", A.shape, "x", x.shape, "A @ x", (A @ x).shape)

direct = A @ x
by_columns = x[0] * A[:, 0] + x[1] * A[:, 1]       # combination of the columns
by_rows = np.array([sum(A[i, j] * x[j] for j in range(2)) for i in range(2)])  # row i, summed products
print(direct, by_columns, by_rows)
print("max difference", max(np.abs(direct - by_columns).max(), np.abs(direct - by_rows).max()))

# a matrix IS its landing points: stack where e1 and e2 land as columns
a1, a2 = np.array([1.0, 1.0]), np.array([-1.0, 2.0])
B = np.column_stack([a1, a2])
print("same matrix:", np.array_equal(A, B), " A @ e1 =", A @ np.array([1.0, 0.0]), " A @ e2 =", A @ np.array([0.0, 1.0]))

# the silent bug: x @ A is not A @ x, it is A.T @ x, and it still runs for square A
print("A @ x =", A @ x, "  x @ A =", x @ A, "  A.T @ x =", A.T @ x)
`}</Code>
      <p>
        All three agree. Note the shapes: an <code>(m, n)</code> matrix times an <code>(n,)</code> vector gives an <code>(m,)</code> vector. The column-stacked matrix <code>B</code> equals <code>A</code>, which is the lesson in one line: the columns are where <code>e1</code> and <code>e2</code> land. The last line is a warning, covered next.
      </p>
      <GoesWrong
        title="x @ A instead of A @ x"
        symptom={<>A transform runs without any error and every point lands somewhere plausible but wrong, typically as if the rotation went the opposite way or the shear leaned the other way.</>}
        cause={<>A 1-D NumPy array has no orientation, so <code>x @ A</code> is accepted and computes <M>{String.raw`\mathbf{x}^\top A = (A^\top\mathbf{x})^\top`}</M>, which applies the transpose of <M>{String.raw`A`}</M>. For a square matrix the shapes still fit, so nothing complains. In the code above <code>x @ A</code> gives (5, 1) instead of (1, 7).</>}
        fix={<>In this course matrices act on the left, <code>A @ x</code>. For many points stored as rows of an <code>(N, 2)</code> array, write <code>X @ A.T</code>. Test on <code>e1</code> and <code>e2</code>: the results must be the columns of <code>A</code>.</>}
      />
      <InTheWild title="Colour conversion is a matrix" field="Vision">
        <p>
          JPEG (in its JFIF form) stores colour as brightness plus two colour-difference channels, computed from the red, green and blue values (0 to 255) by one matrix and an offset. The brightness row is <M>{String.raw`Y' = 0.299\,R' + 0.587\,G' + 0.114\,B'`}</M>, and the other two rows are <M>{String.raw`C_B = 128 - 0.168736\,R' - 0.331264\,G' + 0.5\,B'`}</M> and <M>{String.raw`C_R = 128 + 0.5\,R' - 0.418688\,G' - 0.081312\,B'`}</M>. Each output channel is one row, a weighted mix of the three inputs, and the 128 makes the whole thing affine. The coefficients are listed in the <a href="https://en.wikipedia.org/wiki/YCbCr" target="_blank" rel="noreferrer">Wikipedia article on YCbCr</a>.
        </p>
      </InTheWild>

      <H3>A gallery of 2D maps</H3>
      <p>
        You now have a method for reading any 2×2 matrix: look at where it sends <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M>. Five families cover most of what you will meet. <em>Scaling</em> stretches along the axes. A <Term id="shear">shear</Term> slides layers sideways, so a point moves along one direction by an amount proportional to how far it sits from a line. A <em>rotation</em> turns the grid rigidly. A <Term id="reflection">reflection</Term> flips it like a mirror. A <em>projection</em> squashes the plane onto a line.
      </p>
      <Note kind="question" label="Predict first">
        <p>A rotation by an angle <M>{String.raw`\theta`}</M> turns the whole plane counter-clockwise. Where do <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> land? Can you write the matrix without looking it up?</p>
      </Note>
      <p>
        The arrow <M>{String.raw`\mathbf{e}_1`}</M> has length 1 and points along the x-axis, so after turning by <M>{String.raw`\theta`}</M> it is the unit arrow at angle <M>{String.raw`\theta`}</M>, namely <M>{String.raw`(\cos\theta, \sin\theta)`}</M>. The arrow <M>{String.raw`\mathbf{e}_2`}</M> starts a quarter turn ahead, so it ends at angle <M>{String.raw`\theta + 90^\circ`}</M>, namely <M>{String.raw`(-\sin\theta, \cos\theta)`}</M>. Writing these as columns gives the matrix. For 30°, <M>{String.raw`\cos 30^\circ \approx 0.866`}</M> and <M>{String.raw`\sin 30^\circ = 0.5`}</M>, so the columns are <M>{String.raw`(0.866, 0.5)`}</M> and <M>{String.raw`(-0.5, 0.866)`}</M>.
      </p>
      <Math>{String.raw`R_\theta = \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}`}</Math>
      <p>
        The table lists the five families with a before and after picture of the unit square (cyan) and the letter F (dotted before, solid after). Read each row the same way: columns first, then the picture, then the area the map scales by (the determinant, <Link to="/course/03-determinant#how-much-does-a-map-scale-area">lesson 03</Link>) and whether it can be undone.
      </p>
      <Table>
        <thead>
          <tr><th>Map</th><th>Matrix</th><th>e₁ lands, e₂ lands</th><th>Picture</th><th>Area scale</th><th>Undo?</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Scaling</td>
            <td><M>{String.raw`\begin{bmatrix} 2 & 0 \\ 0 & 0.5 \end{bmatrix}`}</M></td>
            <td>(2, 0), (0, 0.5)</td>
            <td><MiniMap m={[2, 0, 0, 0.5]} label="The unit square and the letter F stretched to twice as wide and half as tall." /></td>
            <td className="num">1</td>
            <td>Yes, scale by 1/2 and 2</td>
          </tr>
          <tr>
            <td>Shear</td>
            <td><M>{String.raw`\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M></td>
            <td>(1, 0), (1, 1)</td>
            <td><MiniMap m={[1, 1, 0, 1]} label="The unit square and the letter F leaning to the right." /></td>
            <td className="num">1</td>
            <td>Yes, shear by −1</td>
          </tr>
          <tr>
            <td>Rotation by 90°</td>
            <td><M>{String.raw`\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}`}</M></td>
            <td>(0, 1), (−1, 0)</td>
            <td><MiniMap m={[0, -1, 1, 0]} label="The unit square and the letter F turned a quarter turn counter-clockwise." /></td>
            <td className="num">1</td>
            <td>Yes, rotate by −90°</td>
          </tr>
          <tr>
            <td>Reflection across y = x</td>
            <td><M>{String.raw`\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}`}</M></td>
            <td>(0, 1), (1, 0)</td>
            <td><MiniMap m={[0, 1, 1, 0]} label="The unit square and the letter F mirrored across the diagonal." /></td>
            <td className="num">1, flipped</td>
            <td>Yes, it is its own inverse</td>
          </tr>
          <tr>
            <td>Projection onto y = x</td>
            <td><M>{String.raw`\begin{bmatrix} 0.5 & 0.5 \\ 0.5 & 0.5 \end{bmatrix}`}</M></td>
            <td>(0.5, 0.5), (0.5, 0.5)</td>
            <td><MiniMap m={[0.5, 0.5, 0.5, 0.5]} label="The unit square and the letter F squashed onto the diagonal line." /></td>
            <td className="num">0</td>
            <td>No, both arrows land at one point</td>
          </tr>
        </tbody>
      </Table>
      <p>
        Two things are worth reading off the table. The stretch changes shapes but keeps area, which is why area alone does not say what a map does. And the projection is the first map we have seen that loses information: <M>{String.raw`\mathbf{e}_1`}</M> and <M>{String.raw`\mathbf{e}_2`}</M> land on the same point, so the whole plane collapses onto a line and no matrix can bring it back. Forward notes: rotations keep lengths and angles (<Link to="/course/08-orthogonal-matrices#rotations-and-reflections">lesson 08</Link>), a reflection flips the page over, which is the sign of the determinant, and a projection loses a direction, which <Link to="/course/05a-column-and-null-space">lesson 05A</Link> names. Pick each preset in the grid transform above to see these live. The reflection across the x-axis and the projection onto the x-axis are there too.
      </p>
      <Code lang="python" file="gallery_square.py">{String.raw`
import numpy as np

th = np.pi / 6
maps = {
    "stretch":            np.array([[2.0, 0.0], [0.0, 0.5]]),
    "shear":              np.array([[1.0, 1.0], [0.0, 1.0]]),
    "rotation 30 deg":    np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]]),
    "rotation 90 deg":    np.array([[0.0, -1.0], [1.0, 0.0]]),
    "reflect y = x":      np.array([[0.0, 1.0], [1.0, 0.0]]),
    "flip x sign":        np.array([[-1.0, 0.0], [0.0, 1.0]]),
    "project onto y = x": np.array([[0.5, 0.5], [0.5, 0.5]]),
}

square = np.array([[0, 1, 1, 0],
                   [0, 0, 1, 1]], dtype=float)     # corners as columns, shape (2, 4)
print("square", square.shape)
for name, M in maps.items():
    img = M @ square                                # (2, 2) @ (2, 4) -> (2, 4)
    print(f"{name:20s} e1 -> {np.round(M[:, 0], 3)}  e2 -> {np.round(M[:, 1], 3)}  "
          f"det {np.linalg.det(M):6.3f}  rank {np.linalg.matrix_rank(M)}  image {img.shape}")

print("90 deg turns e1 into e2:", np.allclose(maps["rotation 90 deg"] @ [1, 0], [0, 1]))
print("flip x sign changes one coordinate:", maps["flip x sign"] @ [3.0, 2.0])
print("reflect y = x swaps the coordinates:", maps["reflect y = x"] @ [3.0, 2.0])
`}</Code>
      <p>
        Every image has shape <code>(2, 4)</code>: corners are columns, so <code>M @ square</code> maps all four at once. The 90° rotation sends <code>e1</code> to <code>e2</code>, the sign flip changes one coordinate of (3, 2), and the reflection swaps them. The two flips have determinant −1 and the projection has rank 1, matching the table.
      </p>
      <InTheWild title="Augmentation warps are affine matrices" field="Vision">
        <p>
          torchvision&apos;s <code>RandomAffine</code> draws a random rotation (<code>degrees</code>), translation, scale and shear for each sample, and warps the image with the combined affine map about the image centre. Internally it reduces the warp to six numbers, the 2×2 matrix from this lesson plus a shift column. See the <a href="https://docs.pytorch.org/vision/stable/generated/torchvision.transforms.RandomAffine.html" target="_blank" rel="noreferrer">RandomAffine documentation</a>. The keypoints and boxes must be pushed through the same matrix as the pixels.
        </p>
      </InTheWild>

      <H3>Multiplication is composition, and order matters</H3>
      <p>
        What if you apply one map and then another? Apply <M>{String.raw`B`}</M> to the grid, then apply <M>{String.raw`A`}</M> to the result. Two moves, but the result is still a grid with straight lines, so it must be a single linear map, and the matrix of that map is the product <M>{String.raw`AB`}</M>. This is the idea of <Term id="composition">composition</Term>, and it is why matrix multiplication is defined the way it is. Because <M>{String.raw`A(B\mathbf{x}) = (AB)\mathbf{x}`}</M>, the right factor <M>{String.raw`B`}</M> acts first, as in <M>{String.raw`f(g(x))`}</M>.
      </p>
      <p>
        Take a rotation by 90° and a shear, <M>{String.raw`R = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}`}</M> and <M>{String.raw`S = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M>. Follow <M>{String.raw`\mathbf{e}_1`}</M> through <M>{String.raw`SR`}</M>, which applies <M>{String.raw`R`}</M> first: <M>{String.raw`R\mathbf{e}_1 = (0, 1)`}</M>, then <M>{String.raw`S(0, 1) = (1, 1)`}</M>. Follow <M>{String.raw`\mathbf{e}_2`}</M>: <M>{String.raw`R\mathbf{e}_2 = (-1, 0)`}</M>, then <M>{String.raw`S(-1, 0) = (-1, 0)`}</M>. So the columns of <M>{String.raw`SR`}</M> are <M>{String.raw`(1, 1)`}</M> and <M>{String.raw`(-1, 0)`}</M>. Now the other order, <M>{String.raw`RS`}</M>, shear first: <M>{String.raw`S\mathbf{e}_1 = (1, 0)`}</M>, then <M>{String.raw`R(1, 0) = (0, 1)`}</M>, and <M>{String.raw`S\mathbf{e}_2 = (1, 1)`}</M>, then <M>{String.raw`R(1, 1) = (-1, 1)`}</M>. The columns of <M>{String.raw`RS`}</M> are <M>{String.raw`(0, 1)`}</M> and <M>{String.raw`(-1, 1)`}</M>. Different matrices, different pictures.
      </p>
      <Note kind="question" label="Predict first">
        <p>Column <M>{String.raw`j`}</M> of <M>{String.raw`AB`}</M> is where <M>{String.raw`\mathbf{e}_j`}</M> ends up. Without any new rule, what must that column be in terms of <M>{String.raw`A`}</M> and the columns of <M>{String.raw`B`}</M>?</p>
      </Note>
      <h4>Derivation: column j of AB</h4>
      <Math>{String.raw`B\mathbf{e}_j = \mathbf{b}_j`}</Math>
      <p>After <M>{String.raw`B`}</M>, the arrow <M>{String.raw`\mathbf{e}_j`}</M> sits at <M>{String.raw`\mathbf{b}_j`}</M>, column <M>{String.raw`j`}</M> of <M>{String.raw`B`}</M>, by the last section.</p>
      <Math>{String.raw`(AB)\mathbf{e}_j = A(B\mathbf{e}_j) = A\mathbf{b}_j`}</Math>
      <p>Then <M>{String.raw`A`}</M> carries that arrow to <M>{String.raw`A\mathbf{b}_j`}</M>.</p>
      <Math>{String.raw`AB = \begin{bmatrix} A\mathbf{b}_1 & A\mathbf{b}_2 & \cdots & A\mathbf{b}_p \end{bmatrix}`}</Math>
      <p>A matrix is its images of the basis, so these images are the columns of <M>{String.raw`AB`}</M>. The insight: matrix multiplication is composition of functions, and the shape rule is a statement about functions, not a convention. <M>{String.raw`A`}</M> is <M>{String.raw`m\times n`}</M> and <M>{String.raw`B`}</M> is <M>{String.raw`n\times p`}</M>, giving <M>{String.raw`m\times p`}</M>, because the outputs of <M>{String.raw`B`}</M> (vectors with <M>{String.raw`n`}</M> entries) must be the inputs of <M>{String.raw`A`}</M>. Check with the example: <M>{String.raw`SR`}</M> column 1 is <M>{String.raw`S`}</M> applied to <M>{String.raw`R`}</M>&apos;s column 1, which is <M>{String.raw`(0, 1)`}</M>, giving <M>{String.raw`(1, 1)`}</M>. ✓</p>
      <p>
        Try it in the playground. It starts with the shear as <M>{String.raw`A`}</M> and the rotation as <M>{String.raw`B`}</M>. In the AB order the plane first rotates and then shears; flip the toggle and it shears first. The dotted outline always shows where the other order would put the F. Then set both matrices to rotations and watch the two orders agree. In the readout, <M>{String.raw`\det`}</M> of both products is the same, because area scales multiply and multiplication of numbers commutes, even though the pictures differ.
      </p>
      <ComposePlayground />
      <p>
        Order matters in general: two rotations in the plane commute, since both turn about the same point, but a shear and a rotation do not, and neither do 3D rotations about different axes (<Link to="/course/08-orthogonal-matrices#rotations-in-3d">lesson 08</Link>). Order reverses in two more places. Think of socks and shoes: the last item put on is the first off, so <M>{String.raw`(AB)^\top = B^\top A^\top`}</M>, and the inverse of a product also reverses order (<Link to="/course/04-solving-ax-b#the-inverse-undoes-the-map">lesson 04</Link>). A long chain <M>{String.raw`ABC`}</M> means the same thing however you bracket it, because composition of functions is associative, so a pipeline of ten steps collapses into one matrix.
      </p>
      <h4>Running example: shelf counting, level then convert to centimetres</h4>
      <p>
        A shelf photo is tilted by 10° and its pixels are not square: each is 0.20 cm wide and 0.25 cm tall. To measure along the shelf you level the photo with a rotation <M>{String.raw`R`}</M> (by −10°), then convert pixels to centimetres with <M>{String.raw`D = \mathrm{diag}(0.20, 0.25)`}</M>. The combined map is <M>{String.raw`DR`}</M>, with the rotation acting first. Take a point 1000 pixels along the shelf edge. Levelling puts it at <M>{String.raw`(1000, 0)`}</M>, and then <M>{String.raw`D`}</M> gives <M>{String.raw`(200, 0)`}</M>: 200 cm, right on the shelf line. With the wrong order, <M>{String.raw`RD`}</M>, the code below puts the point at (201.5, 8.6), more than 8 cm off the line. Because the pixels are not square, scaling does not commute with rotation here.
      </p>
      <GoesWrong
        title="Matrices multiplied in the wrong order"
        symptom={<>A transform pipeline looks right for each single step, but the combined warp lands in the wrong place, and no error appears.</>}
        cause={<>Any two 2×2 or 3×3 matrices multiply, so <code>R @ S</code> instead of <code>S @ R</code> runs without complaint. The product acts right to left, so the matrix you write first acts last.</>}
        fix={<>Read the chain from the right: <code>S @ R @ x</code> rotates, then shears. Test the product on the basis vectors and on one point whose landing you can predict by hand, as with the shelf point above.</>}
      />
      <Code lang="python" file="compose_cost.py">{String.raw`
import time
import numpy as np

th = np.pi / 2
R = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])   # rotate 90 deg
S = np.array([[1.0, 1.0], [0.0, 1.0]])                                  # shear
print("S @ R =\n", np.round(S @ R, 3), "\nR @ S =\n", np.round(R @ S, 3))

rng = np.random.default_rng(0)
X = rng.normal(size=(100, 2))                    # 100 points as rows, shape (100, 2)
two_steps = (X @ R.T) @ S.T                      # R acts first, then S
one_step = X @ (S @ R).T                         # the product S @ R acts right to left
print("two steps vs product:", np.abs(two_steps - one_step).max())
print("wrong order R @ S differs by:", np.abs(X @ (R @ S).T - one_step).max())

# shelf photo: shelf tilted by 10 degrees, pixels are 0.20 cm wide and 0.25 cm tall
t = np.deg2rad(10)
level = np.array([[np.cos(-t), -np.sin(-t)], [np.sin(-t), np.cos(-t)]])
to_cm = np.diag([0.20, 0.25])
p = 1000 * np.array([np.cos(t), np.sin(t)])      # a point 1000 px along the shelf edge
print("level, then cm :", np.round(to_cm @ level @ p, 2))   # (200, 0): on the shelf line
print("cm, then level :", np.round(level @ to_cm @ p, 2))   # off the line by several cm

# shape rule: (m, n) @ (n, p) -> (m, p)
print("(3, 2) @ (2, 4) ->", (np.ones((3, 2)) @ np.ones((2, 4))).shape)

# cost: two matrix-vector products versus one matrix-matrix product first
n = 2000
A, B, x = rng.normal(size=(n, n)), rng.normal(size=(n, n)), rng.normal(size=n)
t0 = time.perf_counter(); y1 = A @ (B @ x); t1 = time.perf_counter()
y2 = (A @ B) @ x; t2 = time.perf_counter()
print(f"A @ (B @ x): {1000 * (t1 - t0):.1f} ms   (A @ B) @ x: {1000 * (t2 - t1):.1f} ms")
print("same answer:", np.allclose(y1, y2))
`}</Code>
      <p>
        The product matrix gives the same points as the two steps, to round-off. The two orders differ by 2.4, which is large. The last lines are about cost, and they are numbers from one run, so yours will vary. <code>A @ (B @ x)</code> is two matrix-vector products of about <M>{String.raw`n^2`}</M> multiplications each. <code>(A @ B) @ x</code> forms a matrix-matrix product first, which is about <M>{String.raw`n^3`}</M>. The answers agree, and for 2000×2000 the second took about 70 times longer in this run. When one vector goes through a chain, apply the matrices to the vector from the right. When millions of vectors go through the same chain, multiply the matrices once.
      </p>
      <InTheWild title="Model, view and projection" field="Graphics">
        <p>
          A renderer turns each vertex of a 3D object into screen coordinates with <M>{String.raw`V_{\text{clip}} = M_{\text{projection}}\, M_{\text{view}}\, M_{\text{model}}\, V_{\text{local}}`}</M>. The LearnOpenGL chapter on <a href="https://learnopengl.com/Getting-started/Coordinate-Systems" target="_blank" rel="noreferrer">coordinate systems</a> says to read the product from right to left: the model matrix acts first, then the view, then the projection. The three matrices are multiplied once per object, and that single matrix is applied to every vertex.
        </p>
      </InTheWild>

      <H3>Beyond square: maps between dimensions</H3>
      <p>
        Nothing so far needed the matrix to be square. A matrix with <M>{String.raw`m`}</M> rows and <M>{String.raw`n`}</M> columns has <M>{String.raw`n`}</M> columns, each an arrow in <M>{String.raw`\mathbb{R}^m`}</M>, and sends <M>{String.raw`\mathbb{R}^n`}</M> to <M>{String.raw`\mathbb{R}^m`}</M>. Rows are outputs, columns are inputs. Is every point of the output space reachable?
      </p>
      <p>
        Do one by hand. Let <M>{String.raw`A = \begin{bmatrix} 1 & 0 \\ 0 & 1 \\ 0.5 & 0.5 \end{bmatrix}`}</M>, a 3×2 matrix. It takes a point <M>{String.raw`(x, y)`}</M> of the plane to <M>{String.raw`(x, y, 0.5x + 0.5y)`}</M>. For <M>{String.raw`(2, 4)`}</M> that is <M>{String.raw`(2, 4, 3)`}</M>. Every output satisfies <M>{String.raw`z = 0.5x + 0.5y`}</M>, so the plane is lifted into 3D as a flat tilted sheet. Two columns span at most a plane, so a 3×2 matrix can never reach all of <M>{String.raw`\mathbb{R}^3`}</M>.
      </p>
      <p>
        The other direction. Let <M>{String.raw`B = \begin{bmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \end{bmatrix}`}</M>, a 2×3 matrix, three arrows <M>{String.raw`(1, 0), (0, 1), (1, 1)`}</M> in the plane. It takes <M>{String.raw`(x, y, z)`}</M> to <M>{String.raw`(x + z,\ y + z)`}</M>. Three arrows in the plane are dependent (lesson 01), so some combination of them is zero: <M>{String.raw`B(1, 1, -1) = (0, 0)`}</M>. That whole line of inputs is squashed to the origin. This one does reach the whole plane, because two of its columns already span it. The names for what is reachable and what is lost come in <Link to="/course/05a-column-and-null-space">lesson 05A</Link>.
      </p>
      <p>
        The widget draws both. In lift mode you see the sheet, its normal <M>{String.raw`\mathbf{n} = \mathbf{a}_1\times\mathbf{a}_2`}</M> (the cross product, a vector perpendicular to both columns) and the readout check that <M>{String.raw`\mathbf{n}`}</M> is perpendicular to the output of <M>{String.raw`A(1, 1)`}</M>, and so to every output. Turn the view with the angle slider or Play to see it is flat. Choose the parallel-columns preset and the sheet collapses to a line. In flatten mode the cube on top maps to the shape below, the dashed line is the direction that is squashed to the origin, and the readout prints <M>{String.raw`B\mathbf{n} = (0, 0)`}</M>.
      </p>
      <LiftFlatten />
      <p>
        <b>Result.</b> A 3×2 matrix cannot reach all of <M>{String.raw`\mathbb{R}^3`}</M>, and a 2×3 matrix must squash at least a line of inputs to zero. <b>Intuition.</b> Two arrows span at most a plane, and three arrows in a plane cannot all be independent. This is how a layer changes width and how a camera drops from 3D to 2D: the depth direction is the squashed one.
      </p>
      <InTheWild title="nn.Linear is a matrix" field="Deep learning">
        <p>
          A <code>torch.nn.Linear</code> layer computes <M>{String.raw`\mathbf{y} = \mathbf{x}W^\top + \mathbf{b}`}</M> on row-batched inputs, and the weight has shape <code>(out_features, in_features)</code> (see the <a href="https://docs.pytorch.org/docs/2.15/generated/torch.nn.modules.linear.Linear.html" target="_blank" rel="noreferrer">PyTorch documentation</a>). So <code>nn.Linear(768, 3072)</code> holds a 3072×768 matrix: a map from <M>{String.raw`\mathbb{R}^{768}`}</M> to <M>{String.raw`\mathbb{R}^{3072}`}</M> that lifts like our 3×2 example, and whose outputs lie in a subspace of dimension at most 768. The shapes in code are the topic of <Link to="/course/02t-arrays-and-tensors">lesson 02T</Link>.
        </p>
      </InTheWild>

      <FurtherReading
        items={[
          { title: 'Essence of linear algebra, chapter 3: Linear transformations and matrices (3Blue1Brown)', href: 'https://www.3blue1brown.com/lessons/linear-transformations', why: 'The same picture as this lesson, animated: columns as landing places of the basis.' },
          { title: 'Essence of linear algebra, chapter 4: Matrix multiplication as composition (3Blue1Brown)', href: 'https://www.3blue1brown.com/lessons/matrix-multiplication', why: 'Composition and why order matters, from the picture.' },
          { title: 'MIT 18.06 Linear Algebra (Spring 2010), lecture 3: Multiplication and inverse matrices (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-3-multiplication-and-inverse-matrices/', why: 'Strang looks at matrix multiplication from five points of view, including the column view used here.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>When a pipeline chains transforms (augmentations, camera matrices, model-view-projection), write the order right to left, multiply the chain once into a single matrix, and apply that. Test every chain on <code>e1</code>, <code>e2</code> and one point you can predict by hand, and rotate about the image centre, not the corner. If a shape error appears, the output space of one step is not the input space of the next.</p>
      </Note>

      <Checks>
        <Check q={<>A map sends <M>{String.raw`\mathbf{e}_1`}</M> to (2, 1) and <M>{String.raw`\mathbf{e}_2`}</M> to (−1, 3). Without multiplying a matrix, where does (3, −1) land? Could the map that shifts every point right by 1 be written this way, and why?</>}>
          <p>The point is <M>{String.raw`3\mathbf{e}_1 - \mathbf{e}_2`}</M>, so it lands at <M>{String.raw`3(2, 1) - (-1, 3) = (6 + 1,\ 3 - 3) = (7, 0)`}</M>. The shift cannot be written this way: every linear map sends the origin to the origin, since <M>{String.raw`A\mathbf{0} = \mathbf{0}`}</M>, but the shift sends (0, 0) to (1, 0). It is affine, not linear.</p>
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
