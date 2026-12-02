import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Term } from '../../../components'
import { RgbCubeFig } from '../widgets/m01/figures'
import { SpanExplorer } from '../widgets/m01/SpanExplorer'
import { TwoGrids } from '../widgets/m01/TwoGrids'
import { VectorOps } from '../widgets/m01/VectorOps'
import '../styles/m01.css'

export default function M01VectorsAndSpaces() {
  return (
    <div className="m01">
      <Refresher>
        <p>
          An array is a list of numbers with a shape: a color image is an array of shape (height, width, channels), see <Link to="/course/00-the-map#three-pictures-arrows-grids-and-data">the three pictures</Link>. In the plane a point is a pair of numbers, and you add two arrows by walking along one and then the other.
        </p>
      </Refresher>

      <p>
        A fall detector looks at a person and gets 17 body keypoints, each an (x, y) pair. A shelf counter looks at a photo and gets a 224 by 224 grid of three color values. Both hand the model a long list of numbers. Before any model touches them, three plain questions come up. Can you add two of these lists, or average them, and get something meaningful? What does it mean for two of them to be near each other? And what would it take to say where one of them is? This lesson answers the first and the third. The second needs length and angle, which arrive in <Link to="/course/06-dot-products-and-projection">lesson 06</Link>.
      </p>

      <H3>What a vector is</H3>
      <p>
        A <Term id="vector">vector</Term> has three faces, and each is the right one for some problem. It is an arrow with a length and a direction, which is how you picture a velocity or a step. It is a list of numbers, the <Term id="coordinates">coordinates</Term> you type into code. And it is anything you can add and scale, which is the face that matters most for the rest of the course.
      </p>
      <p>
        Work one case by hand. Take <M>{String.raw`\mathbf{u} = (2, 1)`}</M>: two steps right, one step up. Take <M>{String.raw`\mathbf{v} = (1, 2)`}</M>. To add them, walk along <M>{String.raw`\mathbf{u}`}</M>, then from where you stopped walk along <M>{String.raw`\mathbf{v}`}</M>. You end at <M>{String.raw`(2+1,\, 1+2) = (3, 3)`}</M>, so the sum is added entry by entry. Walk <M>{String.raw`\mathbf{v}`}</M> first and you end at the same place. To scale, multiply every entry: <M>{String.raw`2\mathbf{u} = (4, 2)`}</M> is the same arrow twice as long, and <M>{String.raw`-\mathbf{u} = (-2, -1)`}</M> is the arrow turned around. To subtract, note that <M>{String.raw`\mathbf{u} - \mathbf{v} = (1, -1)`}</M> is the arrow that goes from the tip of <M>{String.raw`\mathbf{v}`}</M> to the tip of <M>{String.raw`\mathbf{u}`}</M>, because walking <M>{String.raw`\mathbf{v}`}</M> and then that arrow lands you on <M>{String.raw`\mathbf{u}`}</M>.
      </p>
      <VectorOps />
      <p>
        Pick each operation in turn and press Step. In Add, the second arrow slides until its tail sits on the tip of the first, and the diagonal is the sum. Tick &quot;Walk v first&quot; and the two walks swap, yet the diagonal does not move. In Subtract, the arrow <M>{String.raw`\mathbf{u} - \mathbf{v}`}</M> starts at the tip of <M>{String.raw`\mathbf{v}`}</M> and slides back to the origin without changing direction or length. In Scale, the factor sweeps from -2 to 2, passing through 0, where the arrow collapses to a point, and through 1, where it is the original.
      </p>
      <p>
        <b>Result.</b> A vector space is any collection of objects that you can add and scale, with the usual rules (order does not matter, scaling distributes over addition, there is a zero object). <b>Intuition.</b> Every later use of the word &quot;linear&quot; in this course needs only these two operations, nothing else. That is why one theory covers arrows, rows of numbers, images and, in the last section, functions.
      </p>
      <p>
        A point and an arrow from the origin carry the same data: the arrow from the origin to <M>{String.raw`(3, 3)`}</M> and the point <M>{String.raw`(3, 3)`}</M> are interchangeable. The origin is the zero vector, <M>{String.raw`\mathbf{0} = (0, 0)`}</M>, the arrow of no steps. It will turn out to sit in everything we build below. Length and angle are not part of the definition. A vector space has no ruler yet.
      </p>
      <h4>Running example: a pose is a vector</h4>
      <p>
        A pose with 17 keypoints (the COCO layout: nose, eyes, ears, shoulders, elbows, wrists, hips, knees, ankles) is 17 pairs, so 34 numbers, one vector in <M>{String.raw`\mathbb{R}^{34}`}</M>. Averaging two poses is <M>{String.raw`\tfrac12 \mathbf{a} + \tfrac12 \mathbf{b}`}</M>, a vector operation. A clip of T frames, stacked end to end, is one vector in <M>{String.raw`\mathbb{R}^{34T}`}</M>. The pictures we draw in the plane describe all of these, just with more directions than we can draw.
      </p>
      <Note kind="key" label="Quick refresher: a vector in NumPy">
        <p>
          <code>np.array([2.0, 1.0])</code> has shape <code>(2,)</code>. A 1-D array has no orientation: it is neither a row nor a column, and this course writes <code>(n,)</code> for it. <code>u + v</code> and <code>2 * u</code> act entry by entry, which is exactly vector addition and scaling. The <code>*</code> between two arrays also acts entry by entry, so it is not a matrix product. Matrix products use <code>@</code>.
        </p>
      </Note>

      <H3>Linear combinations and span</H3>
      <p>
        Give yourself two arrows, <M>{String.raw`\mathbf{a}_1`}</M> and <M>{String.raw`\mathbf{a}_2`}</M>, and two sliders. Which points can you reach? You may stretch or flip the first arrow by any amount, do the same to the second, then walk one after the other. A sum of scaled arrows is a <Term id="linear-combination">linear combination</Term>, and the set of all of them is the <Term id="span">span</Term>.
      </p>
      <Math>{String.raw`c_1\mathbf{a}_1 + c_2\mathbf{a}_2 + \dots + c_k\mathbf{a}_k`}</Math>
      <p>
        By hand, take <M>{String.raw`\mathbf{a}_1 = (2, 1)`}</M> and <M>{String.raw`\mathbf{a}_2 = (1, 2)`}</M>. With <M>{String.raw`c_1 = 1`}</M> and <M>{String.raw`c_2 = 2`}</M> you reach <M>{String.raw`1\cdot(2,1) + 2\cdot(1,2) = (4, 5)`}</M>. Can you reach any point, say <M>{String.raw`(4, 5)`}</M> and then <M>{String.raw`(0, 0)`}</M>? The second is easy: all coefficients zero. Now change <M>{String.raw`\mathbf{a}_2`}</M> to <M>{String.raw`(4, 2)`}</M>, which points the same way as <M>{String.raw`\mathbf{a}_1`}</M>. Every combination becomes <M>{String.raw`c_1(2,1) + c_2(4,2) = (c_1 + 2c_2)\,(2, 1)`}</M>, a multiple of one arrow. You can only slide along a single line, and <M>{String.raw`(4, 5)`}</M> is out of reach. So two arrows in the plane reach the whole plane when they point in different directions, and only a line when they do not.
      </p>
      <Note kind="question" label="Predict first">
        <p>
          In <M>{String.raw`\mathbb{R}^3`}</M>, what do two arrows that are not parallel reach? What does a third arrow add if it lies in that set, and what if it sticks out of it? Decide, then open the 3D mode below.
        </p>
      </Note>
      <SpanExplorer />
      <p>
        In 2D, press Step: the tilt of <M>{String.raw`\mathbf{a}_2`}</M> sweeps from -1 to 1. Away from 0 the span is shaded over the whole plane, and the grey dots (every combination with whole coefficients from -3 to 3) form a skewed lattice. At tilt 0 the two arrows are parallel, the shading shrinks to a line and the dots pile onto it. Then drag the sliders <M>{String.raw`c_1`}</M> and <M>{String.raw`c_2`}</M> to land the black dot on the magenta target b = (3, -1). With a generic tilt you always can, and the readout gives the coefficients. At tilt 0 you can never do it, and the readout says so. In 3D, two arrows span the shaded plane. The third arrow, a3, starts inside it (lift 0) and adds nothing. Lift it and the combinations leave the plane: the span is now all of <M>{String.raw`\mathbb{R}^3`}</M>, and you can rotate the view to see the dot leave the plane.
      </p>
      <p>
        Two facts about every span follow from the definition. It always contains the origin, because setting every coefficient to 0 gives <M>{String.raw`\mathbf{0}`}</M>. And it is flat: add two combinations or scale one and you get another combination. A set of vectors with these properties, closed under adding and scaling, is a <Term id="subspace">subspace</Term>. Lines and planes through the origin are subspaces. A line that misses the origin is not, since scaling a point on it by 0 leaves it.
      </p>
      <p>
        Asking whether a target <M>{String.raw`\mathbf{b}`}</M> is in the span is asking for coefficients with <M>{String.raw`c_1\mathbf{a}_1 + c_2\mathbf{a}_2 = \mathbf{b}`}</M>. That is a linear system, and <Link to="/course/04-solving-ax-b">lesson 04</Link> is about solving it. For now, let NumPy do the search by least squares and report how far the best attempt misses.
      </p>
      <Code lang="python" file="span_in_plane.py">{String.raw`
import numpy as np

# two arrows in R^3 as the columns of A (shape (3, 2)): they span a plane through the origin
a1 = np.array([2.0, 0.0, 1.0])
a2 = np.array([0.0, 2.0, 1.0])
A = np.stack([a1, a2], axis=1)
print("A shape:", A.shape)

b_in = 1.5 * a1 - 0.5 * a2          # built from the arrows, so it is in the span
b_out = b_in + np.array([0.0, 0.0, 1.0])  # pushed 1 unit up, out of the plane

for name, b in [("b_in ", b_in), ("b_out", b_out)]:
    c, res, rank, sv = np.linalg.lstsq(A, b, rcond=None)
    miss = np.linalg.norm(A @ c - b)  # distance from b to the closest point of the span
    print(name, "coefficients", np.round(c, 3), " miss", f"{miss:.2e}")

# prints: A shape: (3, 2)
#         b_in  coefficients [ 1.5 -0.5]  miss 4.97e-16
#         b_out coefficients [ 1.667 -0.333]  miss 8.16e-01
`}</Code>
      <p>
        The first target was built as <M>{String.raw`1.5\,\mathbf{a}_1 - 0.5\,\mathbf{a}_2`}</M>, and <code>lstsq</code> recovers exactly those coefficients with a miss of about 5e-16, which is zero up to round-off. The second target was pushed one unit up, out of the plane. No coefficients reach it: the best combination still misses by 0.816, the distance from the target down to the plane. A residual near zero means &quot;in the span&quot;. A clearly nonzero residual means &quot;not in the span, and here is how far&quot;.
      </p>

      <H3>Independence, basis and dimension</H3>
      <p>
        In the 3D picture the third arrow, while it lay inside the plane, was wasted: it added no new reach. A set of arrows is <Term id="linear-independence">independent</Term> when none of them is already in the span of the others. Look at <M>{String.raw`(2, 1)`}</M> and <M>{String.raw`(4, 2)`}</M>. Since <M>{String.raw`2\cdot(2,1) - 1\cdot(4,2) = (0,0)`}</M>, the second is twice the first. The set is dependent, and the zero vector has a recipe with nonzero coefficients. Now try <M>{String.raw`(2,1)`}</M> and <M>{String.raw`(1,2)`}</M>. Setting <M>{String.raw`c_1(2,1) + c_2(1,2) = (0,0)`}</M> gives <M>{String.raw`2c_1 + c_2 = 0`}</M> and <M>{String.raw`c_1 + 2c_2 = 0`}</M>. The first gives <M>{String.raw`c_2 = -2c_1`}</M>, and the second becomes <M>{String.raw`c_1 - 4c_1 = 0`}</M>, so <M>{String.raw`c_1 = 0`}</M> and <M>{String.raw`c_2 = 0`}</M>. The only recipe for zero is the trivial one, so they are independent. That is the test: independent means the only combination equal to the zero vector has every coefficient 0.
      </p>
      <p>
        A <Term id="basis">basis</Term> is an independent set that spans the space: enough arrows, none wasted. The pair <M>{String.raw`(2,1), (1,2)`}</M> is a basis of the plane. A basis of <M>{String.raw`\mathbb{R}^3`}</M> needs three arrows. The number of arrows in a basis is the <Term id="dimension">dimension</Term> of the space.
      </p>
      <p>
        <b>Result.</b> Every basis of a given space has the same number of arrows, so dimension is well defined (we use this, we do not prove it). <b>Intuition.</b> A plane through the origin has dimension 2 whatever two arrows you pick to describe it, a line has dimension 1 even when it sits inside <M>{String.raw`\mathbb{R}^{100}`}</M>, and a plane can never hold three independent arrows, since the third would already be in the span of the first two.
      </p>
      <h4>Derivation: why a basis gives unique coordinates</h4>
      <Math>{String.raw`\mathbf{v} = c_1\mathbf{b}_1 + \dots + c_n\mathbf{b}_n \quad\text{and}\quad \mathbf{v} = d_1\mathbf{b}_1 + \dots + d_n\mathbf{b}_n`}</Math>
      <Math>{String.raw`\mathbf{0} = (c_1 - d_1)\mathbf{b}_1 + \dots + (c_n - d_n)\mathbf{b}_n`}</Math>
      <Math>{String.raw`c_i = d_i \quad\text{for every } i`}</Math>
      <p>
        Step 1: suppose the same vector has two coefficient lists, <M>{String.raw`c`}</M> and <M>{String.raw`d`}</M>. Step 2: subtract the two recipes. Both sides of the subtraction equal <M>{String.raw`\mathbf{v} - \mathbf{v} = \mathbf{0}`}</M>, so you get a combination of the basis arrows that equals the zero vector. Step 3: the basis is independent, and independence says the only such combination has every coefficient zero. So <M>{String.raw`c_i - d_i = 0`}</M> for each <M>{String.raw`i`}</M>. The insight: independence is exactly what makes a list of coordinates well defined. Spanning supplies at least one list, and independence makes it only one.
      </p>
      <p>
        Check it numerically. Stack three candidate arrows as the columns of a matrix <code>B</code> of shape <code>(3, 3)</code>, ask for its rank (the number of independent columns, a word <Link to="/course/05a-column-and-null-space">lesson 05A</Link> makes precise), and solve <M>{String.raw`B\mathbf{c} = \mathbf{v}`}</M> for the coordinates.
      </p>
      <Code lang="python" file="is_it_a_basis.py">{String.raw`
import numpy as np

# three candidate arrows in R^3, stacked as the columns of B (shape (3, 3))
B = np.array([[2.0, 0.0, 1.0],
              [0.0, 2.0, 1.0],
              [1.0, 1.0, 3.0]])
v = np.array([3.0, 1.0, 2.0])
print("rank:", np.linalg.matrix_rank(B))          # 3: independent, so B is a basis of R^3
c = np.linalg.solve(B, v)                          # the one and only coordinate list
print("coordinates:", np.round(c, 4), " rebuilt:", B @ c)

# make column 3 depend on columns 1 and 2: the third arrow now lies in their plane
B_dep = B.copy()
B_dep[:, 2] = 0.5 * B[:, 0] + 0.5 * B[:, 1]
print("dependent rank:", np.linalg.matrix_rank(B_dep))   # 2

# now nearly dependent: add 1e-10 noise to that column. Rank is a count decided by a tolerance
rng = np.random.default_rng(0)
B_near = B_dep + 1e-10 * rng.standard_normal(B_dep.shape)
s = np.linalg.svd(B_near, compute_uv=False)
tol = s.max() * max(B_near.shape) * np.finfo(B_near.dtype).eps
print("singular values:", s)
print("default tol:", f"{tol:.1e}", " rank:", np.linalg.matrix_rank(B_near))
print("rank with tol=1e-6:", np.linalg.matrix_rank(B_near, tol=1e-6))

# the symptom: solving with the nearly dependent matrix returns enormous coefficients
v_out = np.array([3.0, 1.0, 5.0])                  # a target that is not in the plane of the first two arrows
c_bad = np.linalg.solve(B_near, v_out)
print("largest coefficient from solve:", f"{np.abs(c_bad).max():.1e}")

# prints: rank: 3
#         coordinates: [1.5 0.5 0. ]  rebuilt: [3. 1. 2.]
#         dependent rank: 2
#         singular values: [3.00000000e+00 2.00000000e+00 1.62638025e-10]
#         default tol: 2.0e-15  rank: 3
#         rank with tol=1e-6: 2
#         largest coefficient from solve: 1.2e+10
`}</Code>
      <p>
        The first matrix has rank 3, so its columns are a basis of <M>{String.raw`\mathbb{R}^3`}</M> and <M>{String.raw`\mathbf{v}`}</M> gets the unique coordinates (1.5, 0.5, 0). Replace the third column by the average of the first two and the rank drops to 2: the third arrow is wasted. Then add noise of size 1e-10 to that column. The smallest singular value (a measure of how much room the column adds) is now 1.6e-10, above the default tolerance of 2e-15, so <code>matrix_rank</code> reports 3.
      </p>
      <GoesWrong
        title="Rank is a count decided by a tolerance"
        symptom={<>The rank of a feature matrix with a duplicated, slightly noisy column comes out full, and a later <code>solve</code> returns coefficients around 1e10.</>}
        cause={<>Independence is an exact yes or no, but floating point and measurement noise make dependent columns only nearly dependent. <code>matrix_rank</code> counts singular values above <code>S.max() * max(M, N) * eps</code> (the default from the NumPy documentation), so a noise-level singular value of 1e-10 counts as a real direction.</>}
        fix={<>Look at all the singular values (<Link to="/course/12a-svd">lesson 12A</Link>) instead of trusting one rank number, and pick the tolerance on purpose: <code>matrix_rank(B, tol=1e-6)</code> gives 2 here. Numerical rank comes back in <Link to="/course/17-numerics">lesson 17</Link>.</>}
      />

      <H3>Coordinates are a choice</H3>
      <p>
        A vector is an arrow. The pair (3, 2) is not the arrow, it is directions for finding it: how many steps along each arrow of a chosen basis. Change the basis and the same arrow has a different pair. Those pairs are its coordinates in the basis, and writing <M>{String.raw`(3, 2)`}</M> silently means &quot;3 steps along <M>{String.raw`\mathbf{e}_1`}</M>, 2 along <M>{String.raw`\mathbf{e}_2`}</M>&quot;, the standard basis.
      </p>
      <p>
        Do one case by hand. Keep <M>{String.raw`\mathbf{v} = (3, 2)`}</M> and use the basis <M>{String.raw`\mathbf{b}_1 = (1, 0)`}</M>, <M>{String.raw`\mathbf{b}_2 = (1, 1)`}</M>. We want <M>{String.raw`c_1\mathbf{b}_1 + c_2\mathbf{b}_2 = \mathbf{v}`}</M>. The second entry reads <M>{String.raw`c_2 = 2`}</M> because only <M>{String.raw`\mathbf{b}_2`}</M> has any height. The first entry reads <M>{String.raw`c_1 + c_2 = 3`}</M>, so <M>{String.raw`c_1 = 1`}</M>. The check is <M>{String.raw`1\cdot(1,0) + 2\cdot(1,1) = (3, 2)`}</M>. Same arrow, new pair: (1, 2). Now stretch both basis arrows by 2, to (2, 0) and (2, 2). Each step is twice as long, so you need half as many: the coordinates become (0.5, 1).
      </p>
      <TwoGrids />
      <p>
        The widget draws the standard grid in grey and the grid of the second basis in color. Look at the dashed path (the standard walk: along x, then along y) and the solid path (the basis walk: along <M>{String.raw`\mathbf{b}_1`}</M>, then along <M>{String.raw`\mathbf{b}_2`}</M>). Both end on the same arrow. Drag the tips of <M>{String.raw`\mathbf{b}_1`}</M>, <M>{String.raw`\mathbf{b}_2`}</M> and <M>{String.raw`\mathbf{v}`}</M> (or focus one and use the arrow keys), choose another basis from the menu, and press Step to sweep the stretch from 0.5 to 3: the coordinates fall as the basis arrows grow. Drag <M>{String.raw`\mathbf{b}_2`}</M> onto the line of <M>{String.raw`\mathbf{b}_1`}</M> and the coordinate pair disappears, because two parallel arrows are not a basis.
      </p>
      <Note kind="question" label="Predict first">
        <p>
          If a vector has coordinates (3, 1) in the standard basis and we use <M>{String.raw`\mathbf{b}_1 = (1, 0)`}</M>, <M>{String.raw`\mathbf{b}_2 = (1, 1)`}</M>, is its first coordinate bigger or smaller than 3? Decide from the picture, then check it in the answer to the second question at the end.
        </p>
      </Note>
      <p>
        <b>Result.</b> Collect the basis arrows as the columns of a matrix <M>B</M>. Then <M>{String.raw`B\mathbf{c}`}</M> is the combination with coefficients <M>{String.raw`\mathbf{c}`}</M>, so the coordinates solve <M>{String.raw`B\mathbf{c} = \mathbf{v}`}</M>. <b>Intuition.</b> A basis is a recipe for building vectors, and coordinates are the amounts in the recipe.
      </p>
      <Math>{String.raw`\mathbf{v} = B\mathbf{c} \quad\Longleftrightarrow\quad \mathbf{c} = B^{-1}\mathbf{v}`}</Math>
      <p>
        The inverse is the subject of <Link to="/course/04-solving-ax-b">lesson 04</Link>. In code you rarely form it: <code>np.linalg.solve(B, v)</code> is faster and more accurate. A matrix is a map written in some basis, and a different basis gives a different matrix for the same map (<Link to="/course/09-change-of-basis">lesson 09</Link>). The best basis makes the matrix simple (<Link to="/course/10a-eigenvectors">lesson 10A</Link> and <Link to="/course/12a-svd">lesson 12A</Link>).
      </p>
      <Code lang="python" file="two_coordinate_lists.py">{String.raw`
import numpy as np

v = np.array([3.0, 2.0])                      # the arrow, in the standard basis
E2 = np.eye(2)                                # columns e1, e2
B = np.array([[1.0, 1.0],
              [0.0, 1.0]])                    # columns b1 = (1, 0), b2 = (1, 1)

for name, M in [("standard", E2), ("skewed  ", B), ("stretched x2", 2 * B)]:
    c = np.linalg.solve(M, v)                 # solve M c = v
    print(f"{name:12s} coordinates {np.round(c, 3)}   rebuilt {M @ c}   same arrow: {np.allclose(M @ c, v)}")

# prints: standard     coordinates [3. 2.]   rebuilt [3. 2.]   same arrow: True
#         skewed       coordinates [1. 2.]   rebuilt [3. 2.]   same arrow: True
#         stretched x2 coordinates [0.5 1. ]   rebuilt [3. 2.]   same arrow: True
`}</Code>
      <p>
        The three printed lists are the same arrow as written in three bases. The reconstruction <code>M @ c</code> returns (3, 2) every time, and the stretched basis halves the pair, as the picture said.
      </p>
      <GoesWrong
        title="Pixel coordinates in the wrong order"
        symptom={<>Detections or keypoints drawn on an image appear mirrored across the diagonal, or land in the wrong place only when the image is not square.</>}
        cause={<>A point is a list of numbers in a chosen order. OpenCV and drawing code use (x, y), which is (column, row). NumPy arrays index <code>[row, col]</code>. Swapping them is invisible on a square image with a centered object.</>}
        fix={<>Name the order next to every variable (<code>xy</code> or <code>rc</code>) and test with a corner whose position you know, such as the top-right pixel of a non-square image: it is <code>(x, y) = (W - 1, 0)</code> and <code>img[0, W - 1]</code>.</>}
      />

      <H3>Images, embeddings and functions as vectors</H3>
      <p>
        The vector idea is not only for arrows. An image is a vector: read the pixels row by row into one long list. A 224 by 224 color image has <M>{String.raw`224 \times 224 \times 3 = 150{,}528`}</M> numbers, so it is one point in <M>{String.raw`\mathbb{R}^{150528}`}</M>. Adding two images blends them, scaling one dims it, and a pixel-wise blend <M>{String.raw`0.5\,\mathbf{a} + 0.5\,\mathbf{b}`}</M> is a linear combination exactly like the arrow sums above. Almost every point in that space looks like static. Natural images fill a thin sliver of it, an idea that <Link to="/course/13-pca-and-low-rank">lesson 13</Link> turns into PCA.
      </p>
      <p>
        An embedding is a vector a network produces for an image or a word, with the hope that nearby points mean similar content. &quot;Nearby&quot; needs a ruler, and a vector space does not have one yet. The ruler comes in <Link to="/course/06-dot-products-and-projection">lesson 06</Link>, where cosine similarity also turns out to have traps. Even then, picture-based intuition about distance fails in high dimension: the code below shows that from one random point, the nearest and farthest of 200 others differ by a factor of about 19 in the plane, but only by 1 percent in <M>{String.raw`\mathbb{R}^{150528}`}</M>.
      </p>
      <p>
        Functions are vectors too. Polynomials of degree at most 2 can be added and scaled, and <M>{String.raw`a + bx + cx^2`}</M> is the combination of the three functions <M>{String.raw`1, x, x^2`}</M> with coefficients <M>{String.raw`(a, b, c)`}</M>. They form a space of dimension 3 with basis <M>{String.raw`1, x, x^2`}</M>, and the coefficient triple is the coordinate list. Add <M>{String.raw`1 + 2x + 3x^2`}</M> and <M>{String.raw`-x + 4x^2`}</M> by adding coordinates, <M>{String.raw`(1, 2, 3) + (0, -1, 4) = (1, 1, 7)`}</M>, and the function you get is the sum of the two functions at every x. A sampled signal is a vector of its samples, a use <Link to="/deep/fourier">deep dive D2</Link> builds on for the Fourier transform.
      </p>
      <Code lang="python" file="vectors_everywhere.py">{String.raw`
import numpy as np

# 1. a pose: 17 keypoints, each (x, y), flattened to one vector in R^34
rng = np.random.default_rng(0)
pose_a = rng.uniform(0, 1, size=(17, 2))
pose_b = rng.uniform(0, 1, size=(17, 2))
va, vb = pose_a.reshape(-1), pose_b.reshape(-1)          # shape (34,), row by row: x0, y0, x1, y1, ...
mean_pose = (0.5 * va + 0.5 * vb).reshape(17, 2)
print("pose vector:", va.shape, " u+v == v+u:", np.array_equal(va + vb, vb + va))

# 2. an image: (224, 224, 3) array flattened to a vector in R^150528
img_a = rng.uniform(0, 255, size=(224, 224, 3))
img_b = rng.uniform(0, 255, size=(224, 224, 3))
blend = 0.5 * img_a + 0.5 * img_b
fa, fb = img_a.reshape(-1), img_b.reshape(-1)
print("image vector:", fa.shape, " blend matches vector blend:", np.allclose(blend.reshape(-1), 0.5 * fa + 0.5 * fb))

# 3. polynomials of degree <= 2 as coefficient vectors (c0, c1, c2) for c0 + c1 x + c2 x^2
p = np.array([1.0, 2.0, 3.0])                 # 1 + 2x + 3x^2
q = np.array([0.0, -1.0, 4.0])                # -x + 4x^2
x = np.linspace(-1, 1, 5)
ev = lambda c: np.polyval(c[::-1], x)         # polyval wants the highest power first
print("p+q evaluates to ev(p)+ev(q):", np.allclose(ev(p + q), ev(p) + ev(q)))
print("3p evaluates to 3 ev(p):    ", np.allclose(ev(3 * p), 3 * ev(p)))

# 4. high-dimensional distances: from one random point, how different are the distances to 200 others?
for d in (2, 150528):
    pts = rng.uniform(0, 1, size=(201, d))
    dist = np.linalg.norm(pts[1:] - pts[0], axis=1)           # shape (200,)
    print(f"d = {d:6d}: nearest {dist.min():8.3f}  farthest {dist.max():8.3f}  ratio {dist.max() / dist.min():5.2f}")

# prints: pose vector: (34,)  u+v == v+u: True
#         image vector: (150528,)  blend matches vector blend: True
#         p+q evaluates to ev(p)+ev(q): True
#         3p evaluates to 3 ev(p):     True
#         d =      2: nearest    0.042  farthest    0.796  ratio 18.83
#         d = 150528: nearest  157.863  farthest  159.038  ratio  1.01
`}</Code>
      <InTheWild title="Mixup: training on blends of images" field="Vision">
        <p>
          Zhang, Cisse, Dauphin and Lopez-Paz (ICLR 2018) train a classifier on linear combinations of two training images and of their labels, with weights drawn at random. The blended image is the arrow sum of this lesson applied to 150,528 numbers, and the paper reports that this reduces the memorization of corrupt labels and increases robustness to adversarial examples.
        </p>
      </InTheWild>
      <InTheWild title="Embeddings: nearby means similar" field="Search">
        <p>
          CLIP (Radford et al., 2021) trains an image encoder and a text encoder so that matching pictures and captions land near each other in a shared vector space. Retrieval then reduces to finding the stored vectors closest to a query vector, which is why the question of what &quot;closest&quot; means matters so much in lesson 06.
        </p>
      </InTheWild>
      <InTheWild title="RGB color space" field="Graphics">
        <p>
          Each pixel color is a 3-vector in the RGB cube, and a cross-fade between two colors, <M>{String.raw`(1-\alpha)\,\mathbf{c}_1 + \alpha\,\mathbf{c}_2`}</M>, is a linear combination that moves along the segment between them.
        </p>
        <RgbCubeFig />
      </InTheWild>

      <FurtherReading
        items={[
          {
            title: 'Essence of linear algebra, chapter 2: Linear combinations, span, and basis vectors (3Blue1Brown, 2016)',
            href: 'https://www.3blue1brown.com/lessons/span',
            why: 'This lesson in animation, with the same pictures of span and basis.',
          },
          {
            title: 'MIT 18.06 Linear Algebra, lecture 1: The geometry of linear equations (Gilbert Strang)',
            href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-1-the-geometry-of-linear-equations/',
            why: 'The same ideas in Strang’s own voice, with the row picture and the column picture side by side.',
          },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Before you trust a distance between embeddings or a regression on features, ask what the coordinates mean and how many independent directions they hold. Look at <code>np.linalg.svd(X, compute_uv=False)</code> rather than one <code>matrix_rank</code> number, since a tiny singular value means near-duplicate columns. Flatten images with <code>reshape(-1)</code> and keep a fixed order. Write the coordinate order (x, y or row, col) beside every point variable.
        </p>
      </Note>

      <Checks>
        <Check q={<>Three arrows in <M>{String.raw`\mathbb{R}^3`}</M> all lie in one plane. Can they be a basis? What is the dimension of their span, and what does that say about independence?</>}>
          <p>
            No. Take <M>{String.raw`(2,0,1)`}</M>, <M>{String.raw`(0,2,1)`}</M> and <M>{String.raw`(1,1,1)`}</M>, which lies in the plane of the first two. Then <M>{String.raw`0.5(2,0,1) + 0.5(0,2,1) - (1,1,1) = (0,0,0)`}</M>, a combination with nonzero coefficients that gives the zero vector, so the three are dependent. Their span is the plane, dimension 2, and a basis of <M>{String.raw`\mathbb{R}^3`}</M> needs exactly 3 independent arrows. Dimension 2 with three arrows means one arrow is wasted.
          </p>
        </Check>
        <Check q={<>The vector <M>{String.raw`\mathbf{v}`}</M> has coordinates (3, 1) in the standard basis. In the basis <M>{String.raw`\mathbf{b}_1 = (1,0), \mathbf{b}_2 = (1,1)`}</M>, is its first coordinate bigger or smaller than 3? Decide from the picture before computing.</>}>
          <p>
            Smaller. The arrow rises by 1, and only <M>{String.raw`\mathbf{b}_2`}</M> rises, so <M>{String.raw`c_2 = 1`}</M>. That one step along <M>{String.raw`\mathbf{b}_2`}</M> already carries the arrow 1 to the right, leaving <M>{String.raw`c_1 = 3 - 1 = 2`}</M>. Check: <M>{String.raw`2(1,0) + 1(1,1) = (3,1)`}</M>. The coordinates are (2, 1).
          </p>
        </Check>
        <Check q={<>A 28 by 28 grayscale image is a vector in <M>{String.raw`\mathbb{R}^{784}`}</M>. Is the set of all images with average brightness exactly 0.5 a subspace? Why or why not?</>}>
          <p>
            No. A subspace must contain the zero vector, the all-black image, whose average is 0, not 0.5. It also fails closure: the all-0.5 image is in the set, but doubling it gives an image of average 1. The set of images with average brightness exactly 0 is a subspace, since sums and scalings of zero-mean images stay zero-mean (though it contains negative pixel values, which are not real images).
          </p>
        </Check>
      </Checks>
    </div>
  )
}
