import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { RouteFig } from '../widgets/m00/figures'
import { LayerShapes } from '../widgets/m00/LayerShapes'
import { ThreeReadings } from '../widgets/m00/ThreeReadings'
import '../styles/m00.css'

export default function M00TheMap() {
  return (
    <div className="m00">
      <Refresher>
        <ul>
          <li>Arrays: a vector is a 1D NumPy array, a matrix is a 2D array, and <code>A @ x</code> multiplies them. You print <code>.shape</code> without thinking about it. <Link to="/course/02t-arrays-and-tensors#shapes-axes-and-memory">Lesson 02T</Link> comes back to shapes properly.</li>
          <li>The plane: a point is a pair of coordinates, and the grid is the set of horizontal and vertical lines through the whole numbers.</li>
        </ul>
      </Refresher>

      <p>
        A 224×224 photo goes into your network and a label comes out. What, geometrically, happened to the photo on the way? And which of the objects you meet in every vision paper (matrices, subspaces, Jacobians) are doing the work? This page answers the first question in outline and tells you where the course answers the second, one picture at a time.
      </p>

      <H3>Why linear algebra keeps showing up</H3>
      <p>
        Start with what a network actually receives. A color photo is an array of shape <code>(224, 224, 3)</code>. Read its numbers row by row and you get one long list of 150,528 numbers, a <Term id="vector">vector</Term>. Everything a vision system does is a rule that turns lists of numbers into other lists of numbers: pixels into features, features into scores, scores into a label. Near any one input, such a rule behaves like a <Term id="matrix">matrix</Term>, a grid of numbers that sends one vector to another. Far from that input it is that matrix plus a bend. The matrix part is the skeleton, and it is the part you can reason about and debug.
      </p>
      <p>
        Here is the smallest version of that claim in code. A <Term id="linear-layer">linear layer</Term> that maps the flattened photo to 10 class scores is a matrix with 10 rows and 150,528 columns.
      </p>
      <Code lang="python" file="photo_is_vector.py">{String.raw`
import numpy as np
import torch
import torch.nn as nn

rng = np.random.default_rng(0)
photo = rng.random((224, 224, 3), dtype=np.float32)   # H, W, C
x = photo.reshape(-1)                                  # one long vector
print("photo", photo.shape, "-> vector", x.shape)

layer = nn.Linear(x.size, 10)
print("weight", tuple(layer.weight.shape), "(out, in)")
print("parameters", sum(p.numel() for p in layer.parameters()))
scores = layer(torch.from_numpy(x))
print("output", tuple(scores.shape))
# prints: photo (224, 224, 3) -> vector (150528,)
#         weight (10, 150528) (out, in)
#         parameters 1505290
#         output (10,)
`}</Code>
      <p>
        The weight has 10 × 150,528 = 1,505,280 numbers, and the 10 bias numbers bring the total to 1,505,290. Every one of them is an entry of a single matrix. Where do such matrices hide in a vision pipeline? Everywhere you have already worked, usually under another name.
      </p>
      <Table>
        <thead>
          <tr><th>Station</th><th>The matrix</th><th>Shape</th><th>Where the course explains it</th></tr>
        </thead>
        <tbody>
          <tr><td>Camera intrinsics</td><td>K, the calibration matrix</td><td className="num">3×3</td><td><Link to="/course/02-matrix-as-function">Lesson 02</Link>, then <Link to="/deep/camera-matrix">D1</Link></td></tr>
          <tr><td>Camera pose</td><td>A rotation R</td><td className="num">3×3</td><td><Link to="/course/08-orthogonal-matrices">Lesson 08</Link></td></tr>
          <tr><td>Warping to the shelf plane</td><td>A homography H</td><td className="num">3×3</td><td><Link to="/course/12b-using-the-svd#solving-ah-0">Lesson 12B</Link></td></tr>
          <tr><td>A convolution layer</td><td>A large, mostly empty matrix</td><td className="num">pixels × pixels</td><td><Link to="/deep/fourier">D2</Link></td></tr>
          <tr><td>Attention scores</td><td>Q Kᵀ</td><td className="num">tokens × tokens</td><td><Link to="/course/06-dot-products-and-projection">Lesson 06</Link></td></tr>
        </tbody>
      </Table>
      <p>
        Why not just learn the formulas? Because you can multiply matrices correctly and still not know why a camera center is a null space, or why every matrix has an SVD. A formula you memorized gives you nothing to check a surprising result against. A picture does: you can ask what the grid looks like after the map. This course draws the picture first and gives the formula once you could have guessed it.
      </p>
      <InTheWild title="A vision transformer starts with one matrix" field="Vision">
        <p>
          The Vision Transformer (Dosovitskiy et al., &quot;An Image is Worth 16x16 Words&quot;, 2020) cuts the image into 16×16 patches. Section 3.1 of the paper says it flattens the patches and maps them &quot;to D dimensions with a trainable linear projection&quot;. For a color patch, the flattened vector has 16 × 16 × 3 = 768 entries, so the first learned operation of the whole network is one matrix applied to a vector of that length. For the ViT-Base model the paper lists D = 768 in its Table 1. See the paper at <a href="https://arxiv.org/abs/2010.11929" target="_blank" rel="noreferrer">arXiv 2010.11929</a>.
        </p>
      </InTheWild>

      <h4>Derivation: why a layer is a matrix</h4>
      <p>
        You can see a matrix inside any linear layer without opening it. Take a layer you can only call, with no bias, so that it satisfies <M>{String.raw`f(c\mathbf{u} + d\mathbf{v}) = c f(\mathbf{u}) + d f(\mathbf{v})`}</M>. Suppose it takes 2 numbers in and gives 2 numbers out, and you feed it the two basis vectors <M>{String.raw`\mathbf{e}_1 = (1, 0)`}</M> and <M>{String.raw`\mathbf{e}_2 = (0, 1)`}</M>. It answers <M>{String.raw`f(\mathbf{e}_1) = (2, 1)`}</M> and <M>{String.raw`f(\mathbf{e}_2) = (0, 3)`}</M>. Now ask for the input <M>{String.raw`(4, -1)`}</M>. Write it as <M>{String.raw`4\mathbf{e}_1 - 1\mathbf{e}_2`}</M> and use the rule above:
      </p>
      <Math>{String.raw`f(4, -1) = 4\,f(\mathbf{e}_1) - 1\,f(\mathbf{e}_2) = 4\begin{bmatrix} 2 \\ 1 \end{bmatrix} - \begin{bmatrix} 0 \\ 3 \end{bmatrix} = \begin{bmatrix} 8 \\ 1 \end{bmatrix}`}</Math>
      <p>
        Nothing else about the layer was needed. Put the two answers side by side as columns and the same computation is a matrix times a vector:
      </p>
      <Math>{String.raw`W = \begin{bmatrix} 2 & 0 \\ 1 & 3 \end{bmatrix}, \qquad W\begin{bmatrix} 4 \\ -1 \end{bmatrix} = 4\begin{bmatrix} 2 \\ 1 \end{bmatrix} + (-1)\begin{bmatrix} 0 \\ 3 \end{bmatrix} = \begin{bmatrix} 8 \\ 1 \end{bmatrix}`}</Math>
      <p>
        For <M>{String.raw`n`}</M> inputs the same argument works: every input is <M>{String.raw`x_1\mathbf{e}_1 + \dots + x_n\mathbf{e}_n`}</M>, so the output is <M>{String.raw`x_1 f(\mathbf{e}_1) + \dots + x_n f(\mathbf{e}_n)`}</M>, which is <M>{String.raw`W\mathbf{x}`}</M> with column <M>{String.raw`j`}</M> of <M>{String.raw`W`}</M> equal to <M>{String.raw`f(\mathbf{e}_j)`}</M>. The insight is that a linear function is completely determined by what it does to the basis arrows, and the matrix is just that list written down. <Link to="/course/02-matrix-as-function">Lesson 02</Link> builds on this single idea. You can confirm it on a real layer:
      </p>
      <Code lang="python" file="layer_columns.py">{String.raw`
import numpy as np
import torch
import torch.nn as nn

torch.manual_seed(0)
layer = nn.Linear(3, 2, bias=False)        # weight shape (2, 3)
with torch.no_grad():
    E = torch.eye(3)                       # rows are e1, e2, e3
    outs = layer(E)                        # shape (3, 2): row j is layer(e_j)
    W = layer.weight.numpy()               # shape (2, 3)
    print("layer(e_j) as columns:\n", outs.numpy().T.round(3))
    print("weight:\n", W.round(3))
    print("columns match weight:", np.allclose(outs.numpy().T, W))

    x = torch.tensor([2.0, -1.0, 0.5])
    print("layer(x) == W @ x:", np.allclose(layer(x).numpy(), W @ x.numpy()))
# prints: columns match weight: True
#         layer(x) == W @ x: True
`}</Code>

      <H3>Three pictures: arrows, grids and data</H3>
      <p>
        One matrix can be read in three ways, and the skill this course trains is knowing which reading answers the question in front of you. Take <M>{String.raw`A = \begin{bmatrix} 2 & 1 \\ 0 & 1 \end{bmatrix}`}</M> and work it by hand each way.
      </p>
      <p>
        <b>Arrows.</b> A vector is an arrow from the origin, and <M>{String.raw`A`}</M> sends arrows to arrows. The arrow <M>{String.raw`(1, 1)`}</M> becomes <M>{String.raw`(2\cdot 1 + 1\cdot 1,\; 0\cdot 1 + 1\cdot 1) = (3, 1)`}</M>. Use this reading when you ask where one particular input lands, for example one SKU embedding or one 3D point. It is the subject of <Link to="/course/01-vectors-and-spaces">lesson 01</Link>.
      </p>
      <p>
        <b>Grids.</b> The matrix moves the whole plane at once. The unit square with corners <M>{String.raw`(0,0), (1,0), (1,1), (0,1)`}</M> lands on <M>{String.raw`(0,0), (2,0), (3,1), (1,1)`}</M>: a parallelogram, with straight grid lines still straight and evenly spaced. Its edges are the columns of <M>{String.raw`A`}</M>, which is where the two basis arrows landed. The parallelogram has area 2, and <M>{String.raw`\det A = 2\cdot 1 - 1\cdot 0 = 2`}</M>. Use this reading when you ask what a map does to shapes, as in a warp from a photo to a shelf plane (<Link to="/course/02-matrix-as-function">lesson 02</Link> and <Link to="/course/03-determinant">lesson 03</Link>).
      </p>
      <p>
        <b>Data.</b> A table of numbers with one row per sample is a cloud of points. Apply the matrix to every point and a round cloud becomes an ellipse. The shape of that ellipse is the covariance of the data, and the SVD and PCA (<Link to="/course/12a-svd">lesson 12A</Link> and <Link to="/course/13-pca-and-low-rank">lesson 13</Link>) are about reading a matrix off its ellipse.
      </p>
      <p>
        Try all three on one matrix. Pick a preset or move the four sliders, switch the reading, and watch the same four numbers drive each picture. Press Step to morph from the identity matrix toward your matrix.
      </p>
      <Note kind="question" label="Predict first">
        <p>Pick &quot;Squash to a line&quot; and switch to the Grid reading. What area do you expect for the image of the unit square, and what do you expect the Cloud reading to show?</p>
      </Note>
      <ThreeReadings />
      <p>
        The squash preset has <M>{String.raw`\det A = 1\cdot 0.5 - 1\cdot 0.5 = 0`}</M>, so the square collapses to a segment of area 0, and the cloud is flattened onto a line. A matrix that loses a dimension looks the same in all three pictures, which is why the three readings are one idea.
      </p>
      <h4>Running example: shelf counting</h4>
      <p>
        A shelf photo for product counting contains all three. Each detection box center is a point, so the set of detections is a cloud, and the spread of that cloud tells you whether the facings lie in a neat row. The warp from the photo to the shelf plane is a grid map, and it decides how pixel area converts to centimetres. Each product embedding is an arrow, and matching a box to a SKU compares arrows. The same matrix language covers all three, and the route below names the lesson that follows each picture.
      </p>
      <p>
        <b>Result.</b> If a cloud has covariance <M>{String.raw`C`}</M> and you map every point by <M>{String.raw`A`}</M>, the new covariance is <M>{String.raw`A C A^\top`}</M>. <b>Intuition.</b> Stretching the plane stretches the spread, and the transpose appears because covariance multiplies two coordinates together, so both get stretched. The code below checks all three numbers at once: the arrows, the area factor and the covariance.
      </p>
      <Code lang="python" file="three_readings.py">{String.raw`
import numpy as np

A = np.array([[1.5, 0.5],
              [0.5, 1.0]])

# Arrows: three columns, shape (2, 3)
arrows = np.array([[1, -0.5, 1],
                   [0.5, 1, -1]])
print("arrows", arrows.shape, "->", (A @ arrows).shape)
print(np.round(A @ arrows, 3))

# Grid: the unit square (corners as columns) lands on a parallelogram
square = np.array([[0, 1, 1, 0],
                   [0, 0, 1, 1]])
def area(P):                       # shoelace formula
    x, y = P
    return 0.5 * abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))
print("area before", area(square), "after", round(area(A @ square), 3), "det", round(np.linalg.det(A), 3))

# Data: 500 round points become an ellipse; covariance goes C -> A C A^T
rng = np.random.default_rng(0)
X = rng.normal(size=(2, 500))      # one point per column
C0 = np.cov(X, bias=True)
C1 = np.cov(A @ X, bias=True)
print("cov before\n", C0.round(2))
print("cov after\n", C1.round(2))
print("A C A^T matches:", np.allclose(C1, A @ C0 @ A.T))
# prints: arrows (2, 3) -> (2, 3)
#         area before 1.0 after 1.25 det 1.25
#         A C A^T matches: True
`}</Code>

      <H3>The route through the course</H3>
      <p>
        There are 24 lessons including this one, each about one sitting of 20 to 30 minutes. Topics too big for one sitting are split into A and B halves (05, 10, 12, 15 and 16). Every lesson lists what it builds on at the top, and none depends on a later one, so you can follow the order below or jump to the lesson you need. The course has four parts, and each answers one question.
      </p>
      <RouteFig />
      <Table>
        <thead>
          <tr><th>Part</th><th>The question it answers</th><th>Lessons</th><th>What it unlocks in vision</th></tr>
        </thead>
        <tbody>
          <tr><td>1. What a matrix is</td><td>What does a matrix do to the plane, and when can you undo it?</td><td><Link to="/course/01-vectors-and-spaces">01</Link>, <Link to="/course/02-matrix-as-function">02</Link>, <Link to="/course/02t-arrays-and-tensors">02T</Link>, <Link to="/course/03-determinant">03</Link>, <Link to="/course/04-solving-ax-b">04</Link>, <Link to="/course/05a-column-and-null-space">05A</Link>, <Link to="/course/05b-four-subspaces">05B</Link></td><td>Pixels as vectors, camera matrices, tensor shapes, solving for unknowns</td></tr>
          <tr><td>2. Length, angle and best fits</td><td>How do you measure similarity and fit a model to noisy data?</td><td><Link to="/course/06-dot-products-and-projection">06</Link>, <Link to="/course/07-least-squares">07</Link>, <Link to="/course/08-orthogonal-matrices">08</Link>, <Link to="/course/09-change-of-basis">09</Link></td><td>Embedding similarity, line and plane fitting, rotations, camera frames</td></tr>
          <tr><td>3. The structure inside a matrix</td><td>Which directions does a matrix treat specially?</td><td><Link to="/course/10a-eigenvectors">10A</Link>, <Link to="/course/10b-eigenvalues-in-action">10B</Link>, <Link to="/course/11-symmetric-matrices">11</Link>, <Link to="/course/12a-svd">12A</Link>, <Link to="/course/12b-using-the-svd">12B</Link>, <Link to="/course/13-pca-and-low-rank">13</Link></td><td>The SVD, homographies, PCA, low-rank adapters</td></tr>
          <tr><td>4. Calculus meets linear algebra</td><td>How do you change a model's numbers to reduce its error?</td><td><Link to="/course/14-derivative-is-linear">14</Link>, <Link to="/course/15a-matrix-gradients">15A</Link>, <Link to="/course/15b-backprop">15B</Link>, <Link to="/course/16a-curvature-and-newton">16A</Link>, <Link to="/course/16b-gauss-newton-and-lm">16B</Link>, <Link to="/course/17-numerics">17</Link></td><td>Backprop, optimizers, nonlinear least squares, numerical stability</td></tr>
        </tbody>
      </Table>
      <p>
        After the four parts come three deep dives, each applying the whole toolkit to one object: <Link to="/deep/camera-matrix">D1 The camera matrix</Link>, <Link to="/deep/fourier">D2 Fourier as a change of basis</Link> and <Link to="/deep/neural-networks">D3 A neural network as linear maps</Link>. They open once the lessons they name are done.
      </p>
      <p>
        There is also an optional advanced track of 8 lessons (A1 to A8) with research-level depth: random projections, why the spectral theorem and the SVD are true, matrix norms, randomized SVD, Kronecker products, Lie groups for rotations, sparse matrices and iterative solvers. It is off by default. Switch it on with the advanced toggle in the top bar, and core lessons then show &quot;Go deeper&quot; links at the end of the sections that have an advanced counterpart. With it off, the course you see is exactly the core course.
      </p>

      <H3>How each lesson works</H3>
      <p>
        Every lesson opens with a question and answers it in the same order: the picture first, usually a widget you drag; the formula once you could have guessed it; a NumPy check; and then where the idea runs in real systems. A short refresher at the top recalls what the lesson needs, with links to the exact sections.
      </p>
      <p>
        The widgets are meant to be touched. A &quot;Predict first&quot; line, like the one above, asks you to guess an outcome before you change a slider. The guess is the point: a wrong guess is where the picture teaches you something. Code cards are short and each confirms one intuition, so guess the printout before you run it.
      </p>
      <p>
        Three boxes recur. &quot;In the wild&quot; shows one concrete use in a real system. &quot;How this goes wrong&quot; shows a real bug with its symptom, cause and fix, such as the transposed-weight bug below. &quot;Practical takeaway&quot; says what changes in how you build things. The lesson ends with three questions that ask you to predict or decide, never to recite. Each term is defined once, at its first use, and links to the <Link to="/glossary">glossary</Link>, which you can also search with the command key plus K. Lessons also name the Pixels to Worlds lessons that lean on them.
      </p>

      <H3>Conventions and setup in one screen</H3>
      <p>
        Linear algebra books disagree on small choices, and a wrong choice in code gives no error. So this course fixes them once. Vectors are columns and matrices act on the left: <M>{String.raw`\mathbf{y} = A\mathbf{x}`}</M>. A product <M>{String.raw`AB`}</M> applies <M>{String.raw`B`}</M> first. A matrix <M>{String.raw`A`}</M> with <M>{String.raw`m`}</M> rows and <M>{String.raw`n`}</M> columns takes an input with <M>{String.raw`n`}</M> entries and gives an output with <M>{String.raw`m`}</M> entries.
      </p>
      <Math>{String.raw`\mathbf{y} = A\mathbf{x}, \qquad A\ \text{is}\ m \times n,\qquad \mathbb{R}^n \to \mathbb{R}^m`}</Math>
      <p>
        Take <M>{String.raw`A = \begin{bmatrix} 1 & 0 & 2 \\ 0 & 1 & -1 \end{bmatrix}`}</M>, which is <M>{String.raw`2 \times 3`}</M>. It accepts a 3-vector and returns a 2-vector: <M>{String.raw`A(1, 2, 3)^\top = (1 + 6,\; 2 - 3) = (7, -1)`}</M>. The columns have 2 entries because they live in the output space.
      </p>
      <p>
        There is one place where the course flips rows and columns, and it is the one that bites. PyTorch stores the weight of <code>nn.Linear(in, out)</code> with shape <code>(out, in)</code>, which is exactly the matrix <M>{String.raw`A`}</M> above. But it processes a <Term id="batch">batch</Term> of inputs stored as rows, shape <code>(batch, in)</code>, so it computes <M>{String.raw`XW^\top + \mathbf{b}`}</M>. The PyTorch documentation gives the weight shape as <code>(out_features, in_features)</code> and the formula as <M>{String.raw`y = xA^\top + b`}</M>. Set the sizes below and watch the shapes line up. Then tick the box to see what a forgotten transpose does.
      </p>
      <LayerShapes />
      <Code lang="python" file="layer_rows.py">{String.raw`
import sys
import numpy as np
import torch
import torch.nn as nn

print("python", sys.version.split()[0], "numpy", np.__version__, "torch", torch.__version__.split("+")[0])
torch.manual_seed(0)
layer = nn.Linear(3, 2)
W = layer.weight.detach().numpy()          # (2, 3)
b = layer.bias.detach().numpy()            # (2,)
x = np.array([1.0, -2.0, 0.5], dtype=np.float32)
X = np.random.default_rng(0).normal(size=(5, 3)).astype(np.float32)

one = layer(torch.from_numpy(x)).detach().numpy()
many = layer(torch.from_numpy(X)).detach().numpy()
print("one input :", one.shape, "matches W @ x + b:", np.allclose(one, W @ x + b, atol=1e-6))
print("batch     :", many.shape, "matches X @ W.T + b:", np.allclose(many, X @ W.T + b, atol=1e-6))

try:
    torch.from_numpy(X) @ torch.from_numpy(W)   # forgot the transpose
except RuntimeError as e:
    print("X @ W fails:", e)

sq = nn.Linear(3, 3)
Ws = sq.weight.detach().numpy()
Y = sq(torch.from_numpy(X)).detach().numpy()
print("square layer, X @ W silently wrong:", not np.allclose(Y, X @ Ws + sq.bias.detach().numpy(), atol=1e-5))
# prints: one input : (2,) matches W @ x + b: True
#         batch     : (5, 2) matches X @ W.T + b: True
#         X @ W fails: mm: mat1 and mat2 shapes cannot be multiplied (5x3 and 2x3)
#         square layer, X @ W silently wrong: True
`}</Code>
      <GoesWrong
        title="A silently transposed weight"
        symptom={<>A hand-written layer gives different outputs from <code>nn.Linear</code> on the same weights, but throws no error. It happens when the layer is square, for example 512 in and 512 out.</>}
        cause={<><code>nn.Linear</code> stores the weight as <code>(out, in)</code> and computes <code>x @ W.T</code> on row-batched inputs. A square weight multiplies fine in either order, so the shape check that would catch the mistake never fires, and the result is simply wrong.</>}
        fix={<>Compare against <code>layer(x)</code> on one input with <code>np.allclose</code>, never by eye. Test every hand-written layer with a non-square size such as <code>(3, 2)</code>, so a wrong shape fails loudly. And print <code>.shape</code> before every matrix product.</>}
      />
      <p>
        The rest of the vocabulary is introduced where it first matters, but here it is in one place. The conventions below are a reference to keep open while reading.
      </p>
      <Table>
        <thead>
          <tr><th>Symbol</th><th>Meaning</th><th>Shape</th><th>Introduced in</th></tr>
        </thead>
        <tbody>
          <tr><td><M>{String.raw`\mathbf{x}`}</M></td><td>A column vector</td><td className="num">n × 1</td><td><Link to="/course/01-vectors-and-spaces">Lesson 01</Link></td></tr>
          <tr><td><M>{String.raw`A`}</M></td><td>A matrix; column j is <M>{String.raw`A\mathbf{e}_j`}</M></td><td className="num">m × n</td><td><Link to="/course/02-matrix-as-function">Lesson 02</Link></td></tr>
          <tr><td><M>{String.raw`C(A),\ N(A)`}</M></td><td>Column space, null space</td><td className="num">in R^m, R^n</td><td><Link to="/course/05a-column-and-null-space">Lesson 05A</Link></td></tr>
          <tr><td><M>{String.raw`A = U\Sigma V^\top`}</M></td><td>The SVD</td><td className="num">U m×m, V n×n</td><td><Link to="/course/12a-svd">Lesson 12A</Link></td></tr>
          <tr><td><M>{String.raw`J`}</M></td><td>Jacobian of <M>{String.raw`f:\mathbb{R}^n \to \mathbb{R}^m`}</M></td><td className="num">m × n</td><td><Link to="/course/14-derivative-is-linear">Lesson 14</Link></td></tr>
          <tr><td><M>{String.raw`P = K[R\,|\,\mathbf{t}]`}</M></td><td>The camera, with center <M>{String.raw`C = -R^\top\mathbf{t}`}</M></td><td className="num">3 × 4</td><td><Link to="/deep/camera-matrix">D1</Link></td></tr>
        </tbody>
      </Table>
      <p>
        For setup, you need Python 3 with NumPy, Matplotlib for plots, and PyTorch only where a lesson flags it. Two habits save hours later. Compare floats with <code>np.allclose</code> and never with <code>==</code>, because a number like 1e-16 is a zero that did not round to zero. And call <code>np.linalg.solve</code> rather than <code>inv</code> for <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M>; <Link to="/course/04-solving-ax-b">lesson 04</Link> and <Link to="/course/17-numerics">lesson 17</Link> say why.
      </p>

      <FurtherReading
        items={[
          { title: 'Essence of linear algebra, chapter 1: Vectors (3Blue1Brown, Grant Sanderson)', href: 'https://www.3blue1brown.com/lessons/vectors', why: 'The arrow picture this course starts from, animated, in about ten minutes.' },
          { title: 'MIT 18.06 Linear Algebra, Spring 2010 (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/', why: 'The standard picture-first university course; the videos follow the same order of ideas as Parts 1 to 3.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Before you debug a model, read it as matrices with shapes. Print <code>.shape</code> before every product, remember that vectors are columns and <code>nn.Linear</code> weights are <code>(out, in)</code>, and test hand-written layers with non-square sizes so a transposed weight fails loudly. When a result surprises you, ask which of the three pictures (arrows, grid, cloud) the question lives in, and draw that one.
        </p>
      </Note>

      <Checks>
        <Check q="A friend says &quot;a neural network layer is just a matrix times a vector&quot;. Name one thing that statement leaves out, and say where in a pipeline it matters.">
          <p>
            It leaves out the bias and the nonlinearity. A real layer computes <M>{String.raw`\sigma(W\mathbf{x} + \mathbf{b})`}</M>. The bias makes the map affine, so it no longer sends the zero vector to zero, and the activation (ReLU, say) bends the map. That matters when you reason with matrices: the matrix picture is exact for the linear part and for small changes around one input, and it is only an approximation of the whole network. <Link to="/course/14-derivative-is-linear">Lesson 14</Link> makes that precise.
          </p>
        </Check>
        <Check q={<>You write a camera pipeline as <M>{String.raw`P = K[R\,|\,\mathbf{t}]`}</M>. Which of the two factors touches the world point first, and how does the order of the product show it?</>}>
          <p>
            <M>{String.raw`[R\,|\,\mathbf{t}]`}</M> touches it first. A product applies its rightmost factor first, so <M>{String.raw`P\mathbf{X} = K\,([R\,|\,\mathbf{t}]\,\mathbf{X})`}</M>: the pose moves the world point into the camera frame, and then <M>{String.raw`K`}</M> turns camera coordinates into pixels. Swapping the order would apply the pixel scaling before the rotation and give nonsense.
          </p>
        </Check>
        <Check q={<><code>nn.Linear(3, 2).weight</code> has shape <code>(2, 3)</code>. Is that the <M>{String.raw`A`}</M> of <M>{String.raw`\mathbf{y} = A\mathbf{x}`}</M> or its transpose, and what shape must a batch of inputs have?</>}>
          <p>
            It is <M>{String.raw`A`}</M> itself: a 2×3 matrix that maps 3 inputs to 2 outputs. The transpose appears only in the batched formula. A batch of 5 inputs must have shape <code>(5, 3)</code>, one example per row, and the layer computes <code>X @ W.T + b</code> with shapes <code>(5, 3) @ (3, 2) = (5, 2)</code>. Each row of the result is the same <M>{String.raw`A\mathbf{x}`}</M> you would get from that input as a column.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
