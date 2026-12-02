import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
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
        A shelf camera sees a row of product facings. The ones near the lens fill many pixels and the ones far away fill few, yet the boxes on the shelf are the same size. To count by area, or to convert a pixel blob into square centimetres, you need to know how much a map between two planes stretches or shrinks area. This lesson asks: can one number say how much area a map gains or loses, and what happens to that number when the map flips the page over like a mirror?
      </p>

      <H3>How much does a map scale area?</H3>
      <p>
        Start with the simplest case, by hand. Take the matrix <M>{String.raw`A = \begin{bmatrix} 2 & 0 \\ 0 & 3 \end{bmatrix}`}</M>. Its columns are <M>{String.raw`(2, 0)`}</M> and <M>{String.raw`(0, 3)`}</M>, so the unit square lands on a rectangle 2 wide and 3 tall. Area 1 became area 6. A unit circle lands on an ellipse with half-axes 2 and 3, whose area is <M>{String.raw`\pi \cdot 2 \cdot 3 = 6\pi`}</M>, again 6 times the circle's area <M>{String.raw`\pi`}</M>. Now take the shear <M>{String.raw`\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M>. The first column stays <M>{String.raw`(1, 0)`}</M> and the second becomes <M>{String.raw`(1, 1)`}</M>. The square tips over into a parallelogram with base 1 and height 1, so its area is still 1: sliding layers sideways does not change base or height.
      </p>
      <p>
        The pattern: the area of the parallelogram that the columns span is the number we want. We call it the <Term id="determinant">determinant</Term> of the matrix and write <M>{String.raw`\det A`}</M>. For <M>{String.raw`\mathrm{diag}(a, b)`}</M> it is <M>{String.raw`ab`}</M>, and for the shear it is 1. In 3D the unit cube lands on a slanted box, a <Term id="parallelepiped">parallelepiped</Term>, and the determinant is its volume.
      </p>
      <p>
        Why does one number cover every shape, not just the unit square? Because a linear map treats every spot of the plane alike (<Link to="/course/02-matrix-as-function#linear-means-straight-grid-lines">lesson 02</Link>): the grid lines stay straight and evenly spaced, so every tiny grid square, wherever it sits, is turned into a copy of the same parallelogram. Any region, a circle or the outline of a cat, is a pile of tiny squares, so its area is multiplied by the same factor. That factor is <M>{String.raw`|\det A|`}</M>, and the sign has to wait for the next section.
      </p>
      <Math>{String.raw`\text{area}(A\,S) = |\det A|\cdot\text{area}(S)`}</Math>
      <p>
        The sign matters because an area can be walked in two directions. A <Term id="signed-area">signed area</Term> is positive when you traverse the boundary counter-clockwise and negative when you traverse it clockwise. The widget below uses it. Drag the two arrow tips, or type matrix entries, and watch the area of the parallelogram and of the letter F. The F is the same shape each time, so its area ratio is a second proof that one number is enough. The default matrix has columns <M>{String.raw`(3, 1)`}</M> and <M>{String.raw`(1, 2)`}</M>, and its area is 5; section 4 shows where that 5 comes from.
      </p>
      <SignedArea />
      <p>
        Try three things. Switch the preset to the scale matrix and read 6. Drag the green tip until it sits on the line through the blue one and watch the area fall to 0. Then switch to 3×3 mode, pick the flat preset, and see the box collapse into a sheet.
      </p>
      <h4>Running example: shelf counting</h4>
      <p>
        A warp from the shelf plane to the photo is not linear over the whole picture, but near any one point it behaves like a 2×2 matrix, its local linear part. Suppose near a front facing that part is <M>{String.raw`\mathrm{diag}(4, 3)`}</M> pixels per centimetre, and near a facing at the back it is <M>{String.raw`\mathrm{diag}(2, 1.5)`}</M>. The determinants are 12 and 3. A facing of 10 cm by 20 cm (200 cm²) covers <M>{String.raw`12 \times 200 = 2400`}</M> pixels at the front and <M>{String.raw`3 \times 200 = 600`}</M> at the back. Run it backwards and one pixel is <M>{String.raw`1/12 \approx 0.083`}</M> cm² at the front and <M>{String.raw`1/3 \approx 0.33`}</M> cm² at the back. The determinant of the local linear part is the conversion factor between pixel area and shelf area.
      </p>
      <p>
        The code below checks the claim on a random seven-sided polygon, using the <Term id="shoelace-formula">shoelace formula</Term> for its area. Rows of <M>{String.raw`P`}</M> are points, so the batch of transformed points is <code>P @ A.T</code> (each row <M>{String.raw`\mathbf{x}^\top`}</M> becomes <M>{String.raw`(A\mathbf{x})^\top = \mathbf{x}^\top A^\top`}</M>). Compare the area ratio with the determinant, and look at the signs of the gallery maps.
      </p>
      <Code lang="python" file="area_scale.py">{String.raw`
import numpy as np

def shoelace(P):
    """Signed area of a polygon, P has shape (n, 2), vertices in order."""
    x, y = P[:, 0], P[:, 1]
    return 0.5 * np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)

# an irregular polygon, counter-clockwise, shape (7, 2)
theta = np.sort(np.random.default_rng(0).uniform(0, 2 * np.pi, 7))
P = np.c_[np.cos(theta), np.sin(theta)] * np.random.default_rng(1).uniform(0.5, 2, (7, 1))
print("polygon", P.shape, "area", round(shoelace(P), 4))

A = np.array([[3.0, 1.0],
              [1.0, 2.0]])
Q = P @ A.T                      # each row x becomes (A x)^T, so the batch is X @ A.T
print("det A", np.linalg.det(A), "area ratio", shoelace(Q) / shoelace(P))

th = np.pi / 6
gallery = {
    "rotation 30 deg": np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]]),
    "reflection y=x": np.array([[0.0, 1.0], [1.0, 0.0]]),
    "A with columns swapped": A[:, ::-1],
    "A": A,
    "flat (col2 = 2 col1)": np.array([[1.0, 2.0], [0.5, 1.0]]),
}
for name, M in gallery.items():
    ratio = shoelace(P @ M.T) / shoelace(P)
    print(f"{name:24s} det {np.linalg.det(M):7.3f}  signed area ratio {ratio:7.3f}")
`}</Code>
      <p>
        The ratio matches the determinant to every printed digit, including the sign, for every map. Note the last row: a flat matrix sends the polygon to a sliver of area 0.
      </p>

      <H3>The sign: orientation and flips</H3>
      <p>
        Walk from <M>{String.raw`\mathbf{e}_1`}</M> to <M>{String.raw`\mathbf{e}_2`}</M>: that is a counter-clockwise quarter turn. Now look at where the two arrows landed, <M>{String.raw`\mathbf{a}_1`}</M> and <M>{String.raw`\mathbf{a}_2`}</M>. If the walk from <M>{String.raw`\mathbf{a}_1`}</M> to <M>{String.raw`\mathbf{a}_2`}</M> is still counter-clockwise, the map kept the <Term id="orientation">orientation</Term> of the page. If it is clockwise, the map flipped the page over like a mirror, and the determinant is negative.
      </p>
      <p>
        Hand example: the reflection across the line <M>{String.raw`y = x`}</M> swaps the coordinates, so <M>{String.raw`\mathbf{e}_1 \mapsto (0, 1)`}</M> and <M>{String.raw`\mathbf{e}_2 \mapsto (1, 0)`}</M>. The unit square lands on itself, so the area scale is 1, but the arrows have traded places: the first now points up and the second right, which is a clockwise walk. The determinant is <M>{String.raw`-1`}</M>. The F in the widget above shows it in the most direct way: when the determinant is negative the F is a mirror image and no rotation of the page can turn it back.
      </p>
      <p>
        This gives a prediction for free. Swapping the two columns of a matrix swaps <M>{String.raw`\mathbf{a}_1`}</M> and <M>{String.raw`\mathbf{a}_2`}</M>, which reverses the walk, so the new determinant must be the negative of the old one. And to go from positive to negative, the determinant has to pass through zero: as <M>{String.raw`\mathbf{a}_2`}</M> swings across the line of <M>{String.raw`\mathbf{a}_1`}</M>, the parallelogram first flattens to a segment and then opens on the other side. Drag one tip across the other in the widget to see it. In 3D the same idea separates a right hand from a left hand: a negative volume means the three columns form a left-handed frame.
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
          <tr><td>Columns swapped</td><td><M>{String.raw`\begin{bmatrix} 1 & 3 \\ 2 & 1 \end{bmatrix}`}</M></td><td className="num">−5</td><td>The matrix with columns (3, 1), (1, 2), mirrored</td></tr>
          <tr><td>Projection onto <M>{String.raw`y = x`}</M></td><td><M>{String.raw`\begin{bmatrix} 0.5 & 0.5 \\ 0.5 & 0.5 \end{bmatrix}`}</M></td><td className="num">0</td><td>Squashes the plane onto a line</td></tr>
        </tbody>
      </Table>
      <GoesWrong
        title="A reflection sneaks into a fitted rotation"
        symptom={<>A skeleton aligned to a reference by a fitted &quot;rotation&quot; comes out mirrored, with left and right swapped, while the fit error is tiny.</>}
        cause={<>The best <em>orthogonal</em> matrix is allowed to have determinant −1, which is a reflection (<Link to="/course/08-orthogonal-matrices">lesson 08</Link>). When the target really is a mirror image of the source, for example because one dataset uses a left-handed axis convention, the reflection fits better than any rotation.</>}
        fix={<>After every fit, check <code>det(R)</code> is +1. If it is −1, flip the sign of the last singular direction (the Kabsch correction, the same recipe as in <Link to="/course/12b-using-the-svd#solving-ah-0">lesson 12B</Link>). If the error then jumps, as below, your inputs disagree about handedness: fix the convention upstream instead of hiding it.</>}
      />
      <Code lang="python" file="signs_kabsch.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(20, 3))                 # 20 reference joints, shape (20, 3)
X -= X.mean(axis=0)

# the target skeleton is a MIRRORED copy (x flipped, as a left-handed camera frame would do) plus noise
mirror = np.diag([-1.0, 1.0, 1.0])
Y = X @ mirror.T + 0.01 * rng.normal(size=X.shape)

H = X.T @ Y                                  # (3, 3) cross-covariance
U, S, Vt = np.linalg.svd(H)
R_naive = Vt.T @ U.T                         # best orthogonal matrix, maybe a reflection
d = np.sign(np.linalg.det(R_naive))
R_fixed = Vt.T @ np.diag([1.0, 1.0, d]) @ U.T   # flip the last singular direction when det is -1

for name, R in [("naive", R_naive), ("fixed", R_fixed)]:
    err = np.linalg.norm(X @ R.T - Y) / np.sqrt(len(X))
    print(f"{name}: det(R) = {np.linalg.det(R):+.0f}, rms error = {err:.3f}")
# prints: naive: det(R) = -1, rms error = 0.017
#         fixed: det(R) = +1, rms error = 1.387
`}</Code>
      <p>
        The naive fit has an error of 0.017 and a determinant of −1: it found the mirror. Forcing +1 raises the error to 1.387 because no rotation can turn a mirrored skeleton into the original. The jump is the useful message.
      </p>
      <InTheWild title="Back-face culling" field="Graphics">
        <p>
          A renderer decides which triangles face away from the camera with the sign of exactly this 2×2 determinant. After projection to the screen, the two edge vectors of a triangle form a 2×2 matrix, and its determinant is twice the signed area. OpenGL treats triangles whose vertices are counter-clockwise on screen as front-facing by default, and can skip the back-facing ones (<code>glCullFace(GL_BACK)</code>), which saves work for closed shapes whose far side is never visible. See the <a href="https://learnopengl.com/Advanced-OpenGL/Face-culling" target="_blank" rel="noreferrer">face culling chapter of LearnOpenGL</a>.
        </p>
      </InTheWild>

      <H3>Zero means squashed</H3>
      <p>
        What if the columns point along one line? Take <M>{String.raw`A = \begin{bmatrix} 1 & 2 \\ 0.5 & 1 \end{bmatrix}`}</M>. Its columns are <M>{String.raw`(1, 0.5)`}</M> and <M>{String.raw`(2, 1)`}</M>, and the second is twice the first. The parallelogram is a segment with area 0. Every output has the form <M>{String.raw`x(1, 0.5) + y(2, 1) = (x + 2y)(1, 0.5)`}</M>, so the whole plane lands on one line through the origin.
      </p>
      <p>
        Now see what that costs. Two different inputs, <M>{String.raw`\mathbf{p} = (2, 0)`}</M> and <M>{String.raw`\mathbf{q} = (0, 1)`}</M>, give <M>{String.raw`A\mathbf{p} = (2, 1)`}</M> and <M>{String.raw`A\mathbf{q} = (2, 1)`}</M>: the same output. Their difference <M>{String.raw`(2, -1)`}</M> is sent to zero, and so is every multiple of it, so a whole line of inputs collapses to a single point.
      </p>
      <CollapseFig />
      <p>
        This is what it means to call such a matrix <Term id="singular-matrix">singular</Term>. Two consequences follow, and they are the heart of the next two lessons. First, the map cannot be undone: given the output <M>{String.raw`(2, 1)`}</M>, nothing says whether the input was <M>{String.raw`\mathbf{p}`}</M> or <M>{String.raw`\mathbf{q}`}</M>. Second, not every output can be reached, since only the line is hit. <Link to="/course/04-solving-ax-b">Lesson 04</Link> turns these two facts into rules about solving <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M>, and <Link to="/course/05a-column-and-null-space">lesson 05A</Link> names the line of reachable outputs and the line of vanishing inputs.
      </p>
      <p>
        The same holds in 3D. If the three columns lie in one plane, the box has no thickness, its volume is 0, and a whole line of inputs collapses to a point. <b>Result.</b> A square matrix has determinant 0 exactly when its columns are dependent, which is exactly when it squashes space. <b>Intuition.</b> Dependent columns mean the images of the basis arrows do not cover the full plane or space, so the box they span is flat.
      </p>
      <Math>{String.raw`\det A = 0 \iff \text{the columns are dependent} \iff A\ \text{squashes space}`}</Math>
      <p>
        The widget makes this concrete: pick the preset &quot;Flat: second column = 2 x first&quot; and the area reads 0, then nudge one entry and watch the parallelogram open again. The next section turns the picture into a formula.
      </p>

      <H3>Products, and how to compute it</H3>
      <p>
        What does a chain of two maps do to area? Take the stretch <M>{String.raw`A = \mathrm{diag}(2, 1)`}</M> (area times 2) and the shear <M>{String.raw`B = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M> (area times 1). Apply <M>{String.raw`B`}</M> first, then <M>{String.raw`A`}</M>. The first map multiplies area by <M>{String.raw`\det B = 1`}</M>, and the second multiplies the result by <M>{String.raw`\det A = 2`}</M>, so the chain multiplies area by 2. Check with the product matrices: <M>{String.raw`AB = \begin{bmatrix} 2 & 2 \\ 0 & 1 \end{bmatrix}`}</M> has area scale <M>{String.raw`2\cdot 1 - 2 \cdot 0 = 2`}</M>, and the other order <M>{String.raw`BA = \begin{bmatrix} 2 & 1 \\ 0 & 1 \end{bmatrix}`}</M> also has 2.
      </p>
      <p>
        <b>Result.</b> <M>{String.raw`\det(AB) = \det A \,\det B`}</M>, and so <M>{String.raw`\det(A^{-1}) = 1/\det A`}</M>. <b>Intuition.</b> Scale factors multiply along a chain, and undoing a map must undo its area change. This does not contradict <M>{String.raw`AB \neq BA`}</M> from <Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>: the two orders give different maps (different pictures) with the same area scale. In the widget below the dotted outline is the F you would get from the other order. Press Step to watch the two phases.
      </p>
      <ChainOfMaps />
      <h4>Derivation: why ad − bc</h4>
      <p>
        We have used the area of the parallelogram on columns <M>{String.raw`(a, c)`}</M> and <M>{String.raw`(b, d)`}</M> without a formula. Here it is, from base-times-height bookkeeping. Put the parallelogram inside the smallest rectangle that holds it, and subtract the leftovers.
      </p>
      <AdBcFig />
      <Math>{String.raw`\begin{aligned}
\text{rectangle} &= (a + b)(c + d) = ac + ad + bc + bd \\
\text{two triangles, base } a \text{ height } c &= 2 \cdot \tfrac12 ac = ac \\
\text{two triangles, base } b \text{ height } d &= 2 \cdot \tfrac12 bd = bd \\
\text{two corner rectangles, } b \times c &= 2bc \\
\text{parallelogram} &= (ac + ad + bc + bd) - ac - bd - 2bc = ad - bc
\end{aligned}`}</Math>
      <p>
        Step 1 is the area of the bounding rectangle, whose sides are the horizontal and vertical extents of the two columns. Step 2 removes the pair of triangles that sit on the edge of the first column, and step 3 the pair on the second column. Step 4 removes the two small rectangles in opposite corners. What is left is <M>{String.raw`ad - bc`}</M>. For the matrix with columns <M>{String.raw`(3, 1)`}</M> and <M>{String.raw`(1, 2)`}</M> this is <M>{String.raw`6 - 1 = 5`}</M>, the number in the first widget. The insight: the formula is not a definition to memorize. It is the rectangle minus the corners. Its sign comes for free, since swapping the columns swaps <M>{String.raw`ad - bc`}</M> into <M>{String.raw`bc - ad`}</M>.
      </p>
      <p>
        In 3D the same bookkeeping becomes a signed sum of 2×2 determinants along a row. For <M>{String.raw`M = \begin{bmatrix} 2 & 0 & 1 \\ 0 & 3 & 0 \\ 1 & 0 & 1 \end{bmatrix}`}</M> expand along the middle row, where only the 3 survives: <M>{String.raw`\det M = 3\cdot\det\begin{bmatrix} 2 & 1 \\ 1 & 1 \end{bmatrix} = 3(2 - 1) = 3`}</M>. Geometrically it is base area times height, the triple product that <Link to="/course/06-dot-products-and-projection">lesson 06</Link> will rebuild from dot products.
      </p>
      <p>
        Do not use this expansion for big matrices. An <M>{String.raw`n \times n`}</M> determinant expands into <M>{String.raw`n!`}</M> terms, and 20! is about <M>{String.raw`2.4 \times 10^{18}`}</M>. Elimination does it in about <M>{String.raw`n^3`}</M> steps: the determinant is the product of the pivots, with a sign flip for each row swap (<Link to="/course/04-solving-ax-b#elimination-pivots-and-rank">lesson 04</Link>). By hand on our matrix <M>{String.raw`\begin{bmatrix} 3 & 1 \\ 1 & 2 \end{bmatrix}`}</M>: the first pivot is 3, subtracting one third of row 1 from row 2 leaves <M>{String.raw`2 - \tfrac13 = \tfrac53`}</M> as the second pivot, and <M>{String.raw`3 \cdot \tfrac53 = 5`}</M>. Each elimination step is a shear, which keeps area, and the triangular matrix that remains has the pivots on its diagonal, which is why they multiply. The numbers can still overflow: a 500×500 matrix easily has a determinant beyond what a float64 holds, so use <code>np.linalg.slogdet</code>, which returns the sign and the logarithm of the absolute value.
      </p>
      <Code lang="python" file="product_rule.py">{String.raw`
import numpy as np
from scipy.linalg import lu_factor

rng = np.random.default_rng(0)
A = rng.normal(size=(3, 3))
B = rng.normal(size=(3, 3))
print("det(AB) ", np.linalg.det(A @ B))
print("detA detB", np.linalg.det(A) * np.linalg.det(B))
print("det(BA) ", np.linalg.det(B @ A))
print("AB == BA ?", np.allclose(A @ B, B @ A))
print("det(inv A) * det A =", np.linalg.det(np.linalg.inv(A)) * np.linalg.det(A))

# determinant from elimination: product of the pivots, sign flipped once per row swap
lu, piv = lu_factor(A)
swaps = np.sum(piv != np.arange(3))
print("pivots", np.round(np.diag(lu), 4), "swaps", swaps)
print("pivot product", (-1) ** swaps * np.prod(np.diag(lu)), "vs det", np.linalg.det(A))

# big matrix: det over/underflows, slogdet does not
M = rng.normal(size=(500, 500))
print("det of 0.1 I (500)  :", np.linalg.det(0.1 * np.eye(500)))
print("slogdet of 0.1 I    :", np.linalg.slogdet(0.1 * np.eye(500)))
print("det of random 500x500:", np.linalg.det(M))
sign, logabs = np.linalg.slogdet(M)
print("slogdet:", sign, round(logabs, 2), "so |det| = 10 **", round(logabs / np.log(10), 1))
`}</Code>
      <p>
        Read the output in three parts. The first three lines show the product rule holding to rounding error while <M>{String.raw`AB`}</M> and <M>{String.raw`BA`}</M> differ. The pivot line reproduces the determinant from the diagonal of the LU factor. The last lines show the overflow problem: <code>det</code> of <M>{String.raw`0.1\,I`}</M> underflows to 0.0 although the true value is <M>{String.raw`10^{-500}`}</M>, while <code>slogdet</code> returns the finite number −1151.29 (the NumPy documentation shows the same example). For the random 500×500 matrix, <code>det</code> overflows to <code>inf</code>, while <code>slogdet</code> reports <M>{String.raw`\log|\det| = 1303.6`}</M>, so <M>{String.raw`|\det| \approx 10^{566}`}</M>.
      </p>
      <InTheWild title="Normalizing flows" field="Generative models">
        <p>
          A normalizing flow builds a density by chaining invertible maps, and the change-of-variables formula adds <M>{String.raw`\log|\det J|`}</M> of each map to the log-likelihood. That is the area (volume) scaling of this lesson, applied locally at each point. A general <M>{String.raw`D \times D`}</M> determinant is far too slow inside a training loop, so Real NVP (Dinh, Sohl-Dickstein and Bengio, ICLR 2017) uses coupling layers whose Jacobian is triangular. Its determinant is the product of the diagonal entries, <M>{String.raw`\exp\big[\sum_j s(\mathbf{x}_{1:d})_j\big]`}</M> in the paper&apos;s notation (Section 3.3, equation 6). See <a href="https://arxiv.org/abs/1605.08803" target="_blank" rel="noreferrer">Density estimation using Real NVP</a>.
        </p>
      </InTheWild>

      <H3>What the determinant does not tell you</H3>
      <p>
        The determinant measures one thing, area, and ignores how the area is arranged. Take <M>{String.raw`D = \mathrm{diag}(10^6, 10^{-6})`}</M>. It stretches one direction a million-fold and squeezes the other a million-fold, and the determinant is <M>{String.raw`10^6 \cdot 10^{-6} = 1`}</M>, the same as the identity. A shear also has determinant 1 while tilting every shape. The opposite case is just as misleading: <M>{String.raw`0.1\,I`}</M> in 100 dimensions has determinant <M>{String.raw`0.1^{100} = 10^{-100}`}</M>, yet it merely shrinks every direction by the same factor and is as well behaved as a matrix can be.
      </p>
      <p>
        <b>Result.</b> <M>{String.raw`|\det A| = \sigma_1\sigma_2\cdots\sigma_n`}</M>, the product of the stretch factors (singular values) along a set of perpendicular directions (<Link to="/course/12a-svd">lesson 12A</Link>). <b>Intuition.</b> Any matrix is a rotation, then a stretch along perpendicular axes, then another rotation, and rotations keep area, so only the stretches change it. A matrix is nearly singular when its smallest stretch is tiny <em>compared with</em> the largest, which is the ratio <M>{String.raw`\kappa = \sigma_1/\sigma_n`}</M> (<Link to="/course/17-numerics">lesson 17</Link>), not their product. The determinant also exists only for square matrices, and it does not say which directions collapse; that is the null space of <Link to="/course/05a-column-and-null-space#null-space-every-input-that-vanishes">lesson 05A</Link>.
      </p>
      <GoesWrong
        title="Using the determinant as a singularity alarm"
        symptom={<>A check like <code>abs(det(A)) &lt; 1e-10</code> rejects healthy matrices, for example <code>0.1 * np.eye(100)</code>, and accepts a badly stretched one whose determinant is near 1.</>}
        cause={<>The determinant is the product of all the stretch factors, so its size depends on the dimension and the units, not on how close the matrix is to singular.</>}
        fix={<>Test <code>np.linalg.matrix_rank</code> or <code>np.linalg.cond</code>, and use <code>slogdet</code> when you need the determinant itself.</>}
      />
      <Code lang="python" file="flat_vs_conditioned.py">{String.raw`
import numpy as np

a = np.array([1.0, 2.0, 3.0]).reshape(3, 1)
b = np.array([1.0, -1.0, 2.0]).reshape(1, 3)
A = a @ b                                      # rank 1, shape (3, 3): every column is a multiple of a
print("det", np.linalg.det(A), "rank", np.linalg.matrix_rank(A))

x = np.array([1.0, 2.0, 0.0])
n = np.array([1.0, 0.0, -0.5])                 # b @ n = 1 - 1 = 0, so A sends n to zero
print("b @ n =", (b @ n).item(), " A n =", A @ n)
print("A x       =", A @ x)
print("A (x + 5n) =", A @ (x + 5 * n), " (a different input, the same output)")

for name, M in {"diag(1e6, 1e-6)": np.diag([1e6, 1e-6]), "0.1 * eye(100)": 0.1 * np.eye(100)}.items():
    print(f"{name:16s} det {np.linalg.det(M):9.3g}  cond {np.linalg.cond(M):9.3g}  rank {np.linalg.matrix_rank(M)}")
`}</Code>
      <p>
        The first part builds a rank-1 3×3 matrix: its determinant is 0, its rank is 1, and a second input <M>{String.raw`\mathbf{x} + 5\mathbf{n}`}</M> gives the same output as <M>{String.raw`\mathbf{x}`}</M>. The second part is the trap: <M>{String.raw`\mathrm{diag}(10^6, 10^{-6})`}</M> has determinant 1 and condition number 10<sup>12</sup>, while <M>{String.raw`0.1\,I`}</M> has determinant 10<sup>−100</sup> and condition number 1.
      </p>
      <InTheWild title="Texture filtering looks at columns, not the determinant" field="Graphics">
        <p>
          When a GPU maps a texture onto a surface, the screen-to-texture derivatives form a 2×2 Jacobian, and its determinant is the local area scale of this lesson. The OpenGL 4.6 specification does not use the determinant to pick a mip level, though. It computes the lengths <M>{String.raw`\rho_x`}</M> and <M>{String.raw`\rho_y`}</M> of the two columns of that Jacobian and takes <M>{String.raw`\rho_{\max}`}</M> and their ratio, which sets how many samples anisotropic filtering takes along the long direction. A footprint stretched 8 to 1 and one that is round with the same area need very different filtering, which is exactly the information the determinant throws away. See the <a href="https://registry.khronos.org/OpenGL/specs/gl/glspec46.core.pdf" target="_blank" rel="noreferrer">OpenGL 4.6 core specification</a>, anisotropic texture filtering.
        </p>
      </InTheWild>

      <FurtherReading
        items={[
          { title: 'Essence of linear algebra, chapter 6: The determinant (3Blue1Brown, 2016)', href: 'https://www.3blue1brown.com/lessons/determinant', why: 'The area-scaling and sign picture of this lesson, animated.' },
          { title: 'MIT 18.06 Linear Algebra, lecture 18: Properties of determinants (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-18-properties-of-determinants/', why: 'The product rule and the pivot formula, derived from three basic properties.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Use the determinant as a sign test and a zero test: is this transform a rotation or a mirror (<code>det(R) &gt; 0</code> after every alignment fit), and is this warp invertible. Use it as an area factor when you convert between pixel and world area. Never use it to decide whether a matrix is close to singular: check <code>np.linalg.cond</code> or <code>matrix_rank</code>, and call <code>slogdet</code> instead of <code>det</code> for anything bigger than a few dozen dimensions.
        </p>
      </Note>

      <Checks>
        <Check q="A 3×3 matrix sends three different vectors to the same output. What can you say about its determinant, and why?">
          <p>
            Its determinant is 0. If <M>{String.raw`A\mathbf{u} = A\mathbf{v} = A\mathbf{w}`}</M>, then <M>{String.raw`A(\mathbf{u} - \mathbf{v}) = \mathbf{0}`}</M>, and the difference is a nonzero vector that the matrix crushes to zero. A nonzero vector sent to zero means some combination of the columns is zero, so the columns are dependent, the box they span is flat, and the volume is 0. In the section 3 example the inputs <M>{String.raw`(2, 0)`}</M> and <M>{String.raw`(0, 1)`}</M> both landed on <M>{String.raw`(2, 1)`}</M> for exactly this reason.
          </p>
        </Check>
        <Check q="A 2×2 map has determinant −3. What does it do to a picture of a left hand (size and handedness)? What is the determinant of applying it twice, and what does the second application do to handedness?">
          <p>
            It makes the picture 3 times larger in area and mirrors it, so the left hand comes out as a right hand. Applying it twice multiplies the determinants: <M>{String.raw`(-3)(-3) = 9`}</M>, so the area grows 9-fold, and the second flip undoes the first, so the hand is a left hand again (positive determinant, orientation kept).
          </p>
        </Check>
        <Check q="A colleague calls a matrix with determinant 1e-8 nearly singular and one with determinant 1e8 well behaved. Give a matrix with a tiny determinant that is perfectly well behaved.">
          <p>
            Take <M>{String.raw`0.01\,I`}</M> in 4 dimensions: its determinant is <M>{String.raw`0.01^4 = 10^{-8}`}</M>, yet all four singular values are equal, so the condition number is 1 and nothing is badly stretched. The reverse also fails: <M>{String.raw`\mathrm{diag}(10^8, 1)`}</M> has determinant <M>{String.raw`10^8`}</M> but condition number <M>{String.raw`10^8`}</M>, which is badly behaved in floating point. Look at the ratio of the largest to the smallest singular value, not at the product.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
