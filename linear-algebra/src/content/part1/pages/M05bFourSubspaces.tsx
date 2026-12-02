import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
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
          <li>From <Link to="/course/05a-column-and-null-space#column-space-every-output-you-can-reach">lesson 05A</Link>: the column space is every output <M>{String.raw`A\mathbf{x}`}</M> can reach, and <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> is solvable exactly when <M>{String.raw`\mathbf{b}`}</M> is in it.</li>
          <li>From <Link to="/course/05a-column-and-null-space#null-space-every-input-that-vanishes">lesson 05A</Link> and <Link to="/course/05a-column-and-null-space#rank-nullity-dimensions-add-up">rank-nullity</Link>: the null space is every input sent to zero, and <M>{String.raw`r + (n - r) = n`}</M>.</li>
          <li>From <Link to="/course/02-matrix-as-function">lesson 02</Link>: row <M>{String.raw`i`}</M> of <M>{String.raw`A\mathbf{x}`}</M> is one sum of products, row <M>{String.raw`i`}</M> of <M>{String.raw`A`}</M> times <M>{String.raw`\mathbf{x}`}</M>.</li>
        </ul>
      </Refresher>

      <p>
        A matrix squashes some inputs to zero and cannot reach some outputs. So far these were two separate facts, one about the input side and one about the output side. Is there one picture that shows what is lost, what is kept and how the two relate? There is, and it needs only two more subspaces, the ones you get by reading the matrix by rows instead of by columns. When you fit a homography to the shelf photo and some error refuses to go away, that picture tells you exactly where the leftover error lives.
      </p>

      <H3>Row space and left null space</H3>
      <p>
        Start with one matrix and keep it for the whole lesson. It has 3 rows and 4 columns, so it maps <M>{String.raw`\mathbb{R}^4`}</M> to <M>{String.raw`\mathbb{R}^3`}</M>:
      </p>
      <Math>{String.raw`A = \begin{bmatrix} 1 & 0 & 2 & 1 \\ 0 & 1 & 1 & 1 \\ 1 & 1 & 3 & 2 \end{bmatrix}`}</Math>
      <p>
        Read it by columns first, as in lesson 05A. The third column is <M>{String.raw`2\mathbf{a}_1 + \mathbf{a}_2`}</M> and the fourth is <M>{String.raw`\mathbf{a}_1 + \mathbf{a}_2`}</M>, so only the first two columns are independent. The rank is <M>{String.raw`r = 2`}</M>: the column space is a plane inside <M>{String.raw`\mathbb{R}^3`}</M>, and by rank-nullity the null space has dimension <M>{String.raw`4 - 2 = 2`}</M> inside <M>{String.raw`\mathbb{R}^4`}</M>.
      </p>
      <p>
        Now read it by rows. Each row has 4 entries, so each row is a vector in <M>{String.raw`\mathbb{R}^4`}</M>, a point in the <em>input</em> space. The third row is the sum of the first two: <M>{String.raw`(1,0,2,1) + (0,1,1,1) = (1,1,3,2)`}</M>. The <Term id="row-space">row space</Term>, written <M>{String.raw`C(A^\top)`}</M>, is the span of the rows. Here it is a plane in <M>{String.raw`\mathbb{R}^4`}</M>, spanned by the first two rows. Notice what happened: counting independent columns gave 2, and counting independent rows also gives 2.
      </p>
      <p>
        <b>Result.</b> The number of independent rows always equals the number of independent columns, and both equal the rank <M>{String.raw`r`}</M>. <b>Intuition.</b> Elimination only adds multiples of rows to other rows, so it never changes the row space, and the <M>{String.raw`r`}</M> nonzero rows it leaves behind are independent and span it. The pivots (<Link to="/course/04-solving-ax-b#elimination-pivots-and-rank">lesson 04</Link>) count both rows and columns at once. We will check this numerically below instead of proving it.
      </p>
      <p>
        The row space gives a fourth subspace for free. In lesson 05A you asked which inputs <M>{String.raw`\mathbf{x}`}</M> make <M>{String.raw`A\mathbf{x} = \mathbf{0}`}</M>. Ask the mirror question: which weights <M>{String.raw`\mathbf{y}`}</M> on the <em>rows</em> make the combination vanish, <M>{String.raw`\mathbf{y}^\top A = \mathbf{0}^\top`}</M>? These <M>{String.raw`\mathbf{y}`}</M> form the <Term id="left-null-space">left null space</Term>, called "left" because <M>{String.raw`\mathbf{y}^\top`}</M> multiplies <M>{String.raw`A`}</M> from the left. Taking the transpose of both sides gives <M>{String.raw`A^\top\mathbf{y} = \mathbf{0}`}</M>, so it is just the null space of <M>{String.raw`A^\top`}</M>, written <M>{String.raw`N(A^\top)`}</M>. A vector <M>{String.raw`\mathbf{y}`}</M> has one entry per row, so it lives in the <em>output</em> space <M>{String.raw`\mathbb{R}^m`}</M>.
      </p>
      <Note kind="question">
        <p>Predict first: how many dimensions does the left null space of our 3×4 matrix have? Apply rank-nullity to <M>{String.raw`A^\top`}</M>, which is <M>{String.raw`4\times 3`}</M> and has the same rank 2.</p>
      </Note>
      <p>
        <M>{String.raw`A^\top`}</M> has 3 columns and rank 2, so its null space has dimension <M>{String.raw`3 - 2 = 1`}</M>. In general it is <M>{String.raw`m - r`}</M>. Here the line is easy to find by hand, because we already noticed row 1 plus row 2 minus row 3 is zero. So <M>{String.raw`\mathbf{y} = (1, 1, -1)`}</M> works.
      </p>
      <h4>A left null vector is a recipe</h4>
      <p>
        Here is what that vector means for solving. Write <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> as three equations:
      </p>
      <Math>{String.raw`\begin{aligned} x_1 + 2x_3 + x_4 &= b_1 \\ x_2 + x_3 + x_4 &= b_2 \\ x_1 + x_2 + 3x_3 + 2x_4 &= b_3 \end{aligned}`}</Math>
      <p>
        Add the first two equations and subtract the third. All the <M>{String.raw`x`}</M> terms cancel and you are left with <M>{String.raw`0 = b_1 + b_2 - b_3`}</M>. That is the recipe <M>{String.raw`\mathbf{y} = (1, 1, -1)`}</M> in action. If <M>{String.raw`\mathbf{b} = (3, 2, 5)`}</M> the right side is <M>{String.raw`3 + 2 - 5 = 0`}</M> and you get the harmless <M>{String.raw`0 = 0`}</M>. If <M>{String.raw`\mathbf{b} = (3, 2, 6)`}</M> you get <M>{String.raw`0 = -1`}</M>, and no <M>{String.raw`\mathbf{x}`}</M> can fix that. A system is <Term id="consistent-system">consistent</Term>, meaning it has at least one solution, only if every recipe that cancels the left side also cancels the right side. The widget below uses the 3×3 version of this idea (drop the fourth column): slide the weight on equation 3 until the combined coefficients all become zero, and see what the right side says.
      </p>
      <CombineEquations />
      <p>
        With the default weights the combination is still an honest equation. Press Step to sweep the third weight from <M>{String.raw`-2`}</M> to <M>{String.raw`2`}</M>: at <M>{String.raw`-1`}</M> every bar on the left collapses. Then switch the right-hand side to <M>{String.raw`(3, 2, 6)`}</M> and the last bar refuses to collapse with it.
      </p>
      <p>
        We now have all four subspaces. The table collects where each lives, how big it is and how to get a basis from elimination (<M>{String.raw`A`}</M> is <M>{String.raw`m\times n`}</M> with rank <M>{String.raw`r`}</M>).
      </p>
      <Table>
        <thead>
          <tr><th>Subspace</th><th>Lives in</th><th>Dim</th><th>A basis</th><th>For <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M></th></tr>
        </thead>
        <tbody>
          <tr><td>Column space <M>{String.raw`C(A)`}</M></td><td><M>{String.raw`\mathbb{R}^m`}</M></td><td className="num"><M>{String.raw`r`}</M></td><td>The pivot columns of <M>{String.raw`A`}</M></td><td><M>{String.raw`\mathbf{b}`}</M> must be in it</td></tr>
          <tr><td>Null space <M>{String.raw`N(A)`}</M></td><td><M>{String.raw`\mathbb{R}^n`}</M></td><td className="num"><M>{String.raw`n-r`}</M></td><td>The special solutions, one per free column</td><td>Add any of it to a solution</td></tr>
          <tr><td>Row space <M>{String.raw`C(A^\top)`}</M></td><td><M>{String.raw`\mathbb{R}^n`}</M></td><td className="num"><M>{String.raw`r`}</M></td><td>The nonzero rows of the echelon form</td><td>Holds the one shortest solution</td></tr>
          <tr><td>Left null space <M>{String.raw`N(A^\top)`}</M></td><td><M>{String.raw`\mathbb{R}^m`}</M></td><td className="num"><M>{String.raw`m-r`}</M></td><td>The null space of <M>{String.raw`A^\top`}</M></td><td>Recipes that test whether <M>{String.raw`\mathbf{b}`}</M> is consistent</td></tr>
        </tbody>
      </Table>
      <p>
        Check the numbers on our matrix: in <M>{String.raw`\mathbb{R}^4`}</M> the row space (2) and null space (2) add to 4, and in <M>{String.raw`\mathbb{R}^3`}</M> the column space (2) and left null space (1) add to 3. The code finds all four bases with SciPy and confirms the dimensions. It also checks what the next section explains: rows are perpendicular to null vectors, and any input splits into a row part and a null part.
      </p>
      <Code lang="python" file="four_bases.py">{String.raw`
import numpy as np
from scipy.linalg import null_space, orth

A = np.array([[1.0, 0.0, 2.0, 1.0],
              [0.0, 1.0, 1.0, 1.0],
              [1.0, 1.0, 3.0, 2.0]])          # shape (3, 4), rank 2
m, n = A.shape
r = np.linalg.matrix_rank(A)
print("shape", A.shape, "rank", r)

col = orth(A)               # (3, r) basis of C(A), a subspace of R^3
left = null_space(A.T)      # (3, m - r) basis of N(A^T), in R^3
row = orth(A.T)             # (4, r) basis of C(A^T), a subspace of R^4
nul = null_space(A)         # (4, n - r) basis of N(A), in R^4
for name, B in [("C(A)", col), ("N(A^T)", left), ("C(A^T)", row), ("N(A)", nul)]:
    print(f"{name:7s} basis shape {B.shape}  dimension {B.shape[1]}")
print("R^3:", col.shape[1], "+", left.shape[1], "=", m)
print("R^4:", row.shape[1], "+", nul.shape[1], "=", n)

# every row dotted with every null vector, every column with every left null vector
print("max |row . null|   ", np.abs(A @ nul).max())
print("max |col . leftnull|", np.abs(A.T @ left).max())
print("max |C(A^T) vs N(A)|", np.abs(row.T @ nul).max())
print("left null vector (scaled):", (left[:, 0] / left[0, 0]).round(3))

# split a random input into a row-space part and a null part
x = np.random.default_rng(0).normal(size=n)         # shape (4,)
x_row = row @ (row.T @ x)                           # projection onto C(A^T)
x_null = x - x_row
print("A x == A x_row:", np.allclose(A @ x, A @ x_row), " A x_null max:", np.abs(A @ x_null).max())
print("|x|^2 =", round(x @ x, 6), " parts:", round(x_row @ x_row + x_null @ x_null, 6))
# prints: C(A) basis shape (3, 2), N(A^T) (3, 1), C(A^T) (4, 2), N(A) (4, 2)
#         R^3: 2 + 1 = 3 and R^4: 2 + 2 = 4
#         all three max values are about 1e-16, and the left null vector is [1, 1, -1]
`}</Code>
      <p>
        <code>orth</code> and <code>null_space</code> both use the SVD (lesson 12A) and return orthonormal columns, so a basis is not the hand-found one but spans the same subspace. That is why the last line rescales the left null vector to compare it with <M>{String.raw`(1, 1, -1)`}</M>.
      </p>
      <GoesWrong
        title="The null vector of the wrong matrix"
        symptom={<>The epipole you computed lands far from where the other camera is, or <code>F @ e</code> is nowhere near zero when you expected it to vanish.</>}
        cause={<>A matrix <code>F</code> has two null vectors, and they live in different spaces. The null space of <code>F</code> sits in the input space and the null space of <code>F.T</code> sits in the output space. Taking <code>null_space(F)</code> where you needed <code>null_space(F.T)</code> returns the epipole of the other image, which is a perfectly good unit vector that just solves a different equation.</>}
        fix={<>Name each vector by the side it lives on, and test both products against zero: <code>F @ e1</code> and <code>e2 @ F</code>. The code in the next callout shows the residuals for the right and the wrong choice.</>}
      />
      <InTheWild title="The epipole is a null vector" field="Vision">
        <p>
          Two photos of the same scene are related by a 3×3 <em>fundamental matrix</em> <M>{String.raw`F`}</M> that satisfies <M>{String.raw`\mathbf{x}'^\top F\mathbf{x} = 0`}</M> for matching points <M>{String.raw`\mathbf{x}`}</M> and <M>{String.raw`\mathbf{x}'`}</M>. It always has rank 2, so its null space is a line and its left null space is a line. The right null vector <M>{String.raw`\mathbf{e}`}</M> with <M>{String.raw`F\mathbf{e} = \mathbf{0}`}</M> is the epipole in the first image, the place where the second camera appears. The left null vector <M>{String.raw`\mathbf{e}'`}</M> with <M>{String.raw`\mathbf{e}'^\top F = \mathbf{0}^\top`}</M> is the epipole in the second image. The code builds <M>{String.raw`F`}</M> from two synthetic cameras and checks both (the rank-2 and kernel statements are summarized on <a href="https://en.wikipedia.org/wiki/Fundamental_matrix_(computer_vision)" target="_blank" rel="noreferrer">Wikipedia</a>; the convention <M>{String.raw`F\mathbf{e} = \mathbf{0}`}</M>, <M>{String.raw`F^\top\mathbf{e}' = \mathbf{0}`}</M> is the standard one in Hartley and Zisserman&apos;s textbook).
        </p>
      </InTheWild>
      <Code lang="python" file="epipole_null.py">{String.raw`
import numpy as np
from scipy.linalg import null_space

def skew(v):
    return np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])

K = np.array([[800.0, 0, 320], [0, 800, 240], [0, 0, 1]])
th = 0.2
R = np.array([[np.cos(th), 0, np.sin(th)], [0, 1, 0], [-np.sin(th), 0, np.cos(th)]])
t = np.array([1.0, 0.1, 0.2])                       # camera 2 = K [R | t], camera 1 = K [I | 0]

F = skew(K @ t) @ K @ R @ np.linalg.inv(K)          # fundamental matrix, shape (3, 3)
print("F", F.shape, "rank", np.linalg.matrix_rank(F))

e1 = null_space(F)[:, 0]                            # epipole in image 1: F e1 = 0
e2 = null_space(F.T)[:, 0]                          # epipole in image 2: e2^T F = 0
print("e1", e1.shape, " e2", e2.shape)
print("|F @ e1|  =", np.linalg.norm(F @ e1))
print("|e2 @ F|  =", np.linalg.norm(e2 @ F))
print("wrong way: |F @ e2| =", round(np.linalg.norm(F @ e2), 4), " |e1 @ F| =", round(np.linalg.norm(e1 @ F), 4))
print("e1 in pixels:", (e1[:2] / e1[2]).round(1), " e2 in pixels:", (e2[:2] / e2[2]).round(1))
# prints: F (3, 3) rank 2
#         |F @ e1| about 1e-12 and |e2 @ F| about 4e-13
#         wrong way: |F @ e2| = 40.9305  |e1 @ F| = 46.1139
`}</Code>
      <p>
        The right choices give residuals near 1e-12, the swapped ones give 40 and 46. The same idea shows up when you estimate a homography with the DLT: the 2N equations form a matrix <M>{String.raw`A`}</M> with 9 columns and rank 8, and the answer is its one-dimensional null vector.
      </p>

      <H3>Orthogonal pairs</H3>
      <p>
        The four subspaces are not four random pieces. In each space they come as a pair at a right angle. Start with the smallest case that has both a row space and a null space, the flat matrix from <Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>:
      </p>
      <Math>{String.raw`A = \begin{bmatrix} 1 & 2 \\ 0.5 & 1 \end{bmatrix}`}</Math>
      <p>
        Its second row is half the first, so the rank is 1 and the row space is the line through <M>{String.raw`(1, 2)`}</M>. The null space is the set of <M>{String.raw`\mathbf{x}`}</M> with <M>{String.raw`x_1 + 2x_2 = 0`}</M> (the second equation says the same thing), and <M>{String.raw`(2, -1)`}</M> works. Now compare the two lines by dot product, the sum of products (<Link to="/course/06-dot-products-and-projection#what-the-dot-product-measures">lesson 06</Link> builds the full meaning of it): <M>{String.raw`(1, 2)\cdot(2, -1) = 2 - 2 = 0`}</M>. Two nonzero vectors with dot product 0 are perpendicular, so the row line and the null line cross at a right angle.
      </p>
      <Note kind="question">
        <p>Predict first: a matrix with a single row <M>{String.raw`[a\ b\ c]`}</M> has a null space in <M>{String.raw`\mathbb{R}^3`}</M>. What shape is it, and how do you read a normal vector off it?</p>
      </Note>
      <p>
        The null space is every <M>{String.raw`(x, y, z)`}</M> with <M>{String.raw`ax + by + cz = 0`}</M>, a plane through the origin, and the row <M>{String.raw`(a, b, c)`}</M> is perpendicular to it. That is the familiar fact that the coefficients of a plane equation are its normal vector. Our 3×4 example shows the same thing: the rows <M>{String.raw`(1,0,2,1)`}</M> and <M>{String.raw`(0,1,1,1)`}</M> against the null vector <M>{String.raw`(-2,-1,1,0)`}</M> give <M>{String.raw`-2 + 0 + 2 + 0 = 0`}</M> and <M>{String.raw`0 - 1 + 1 + 0 = 0`}</M>.
      </p>
      <h4>Derivation: the row space is perpendicular to the null space</h4>
      <Math>{String.raw`A\mathbf{x} = \mathbf{0} \iff a_{i1}x_1 + a_{i2}x_2 + \dots + a_{in}x_n = 0 \quad\text{for every row } i`}</Math>
      <p>The first step is just how a matrix times a vector works: entry <M>{String.raw`i`}</M> of <M>{String.raw`A\mathbf{x}`}</M> is row <M>{String.raw`i`}</M> times <M>{String.raw`\mathbf{x}`}</M>, so <M>{String.raw`A\mathbf{x} = \mathbf{0}`}</M> says all of these sums of products are 0.</p>
      <Math>{String.raw`\mathbf{r}_i^\top \mathbf{x} = 0 \quad\text{for every row } \mathbf{r}_i \text{ of } A`}</Math>
      <p>A sum of products equal to zero is the dot product of the row with <M>{String.raw`\mathbf{x}`}</M>, so every row is perpendicular to every null vector <M>{String.raw`\mathbf{x}`}</M>.</p>
      <Math>{String.raw`(c_1\mathbf{r}_1 + c_2\mathbf{r}_2 + \dots)^\top \mathbf{x} = c_1\,\mathbf{r}_1^\top\mathbf{x} + c_2\,\mathbf{r}_2^\top\mathbf{x} + \dots = 0`}</Math>
      <p>A combination of rows then gives zero too, since each term is zero. Every vector in the row space is a combination of rows. The insight: &quot;sent to zero&quot; and &quot;perpendicular to every row&quot; are the same statement, read from the two sides of the same sum of products.</p>
      <p>
        The second pair costs nothing. Apply the argument to <M>{String.raw`A^\top`}</M>: its null space is the left null space <M>{String.raw`N(A^\top)`}</M>, its rows are the columns of <M>{String.raw`A`}</M>, and its row space is the column space <M>{String.raw`C(A)`}</M>. So the left null space is perpendicular to the column space, inside <M>{String.raw`\mathbb{R}^m`}</M>. In our 3×4 example the columns <M>{String.raw`(1,0,1)`}</M> and <M>{String.raw`(0,1,1)`}</M> both have dot product 0 with <M>{String.raw`(1,1,-1)`}</M>.
      </p>
      <p>
        Try it with the widget. The default matrix is the flat one above. On the input side the white arrow <M>{String.raw`\mathbf{x}`}</M> splits into a cyan part along the row line and a magenta part along the null line, drawn with a right-angle mark. The readout shows that <M>{String.raw`A\mathbf{x}`}</M> equals <M>{String.raw`A`}</M> applied to the cyan part alone: the magenta part is erased. Drag the tip, or press Step to sweep <M>{String.raw`\mathbf{x}`}</M> around a circle, and watch the magenta part change without ever changing <M>{String.raw`A\mathbf{x}`}</M> when <M>{String.raw`\mathbf{x}`}</M> moves along it. Switch the side to Output and the same picture appears for the column space and the left null space of <M>{String.raw`A`}</M>. Switch to the full-rank preset and the null space shrinks to the origin, so the whole plane becomes the row space.
      </p>
      <SubspaceExplorer />
      <p>
        This is also the answer to what the matrix does to a whole input space. <b>Result.</b> Every input splits in exactly one way as <M>{String.raw`\mathbf{x} = \mathbf{x}_{\text{row}} + \mathbf{x}_{\text{null}}`}</M>, a row-space part plus a null part, and likewise every output vector splits into a column part and a left-null part. <b>Intuition.</b> The two subspaces are perpendicular, so they share only the zero vector, and their dimensions <M>{String.raw`r`}</M> and <M>{String.raw`n - r`}</M> add up to <M>{String.raw`n`}</M>, which is just enough to fill the space. The matrix keeps the first part and throws the second one away: <M>{String.raw`A\mathbf{x} = A\mathbf{x}_{\text{row}}`}</M>.
      </p>
      <p>
        The code above also splits a random <M>{String.raw`\mathbf{x}`}</M> using the row-space basis. The two parts add back to <M>{String.raw`\mathbf{x}`}</M>, <M>{String.raw`A\mathbf{x}`}</M> equals <M>{String.raw`A\mathbf{x}_{\text{row}}`}</M>, and the squared lengths of the parts add up to the squared length of <M>{String.raw`\mathbf{x}`}</M>. That last line is the Pythagorean theorem, and it holds only because the parts are perpendicular.
      </p>

      <H3>The big picture of solvability</H3>
      <p>
        Put the pairs together into the <Term id="four-fundamental-subspaces">four fundamental subspaces</Term>. The input space <M>{String.raw`\mathbb{R}^n`}</M> splits into the row space and the null space. The output space <M>{String.raw`\mathbb{R}^m`}</M> splits into the column space and the left null space. The matrix is a map from the first space to the second, and the figure shows what it does to each piece.
      </p>
      <BigPictureFig />
      <p>
        On the row space <M>{String.raw`A`}</M> is one-to-one: two different row-space vectors never land on the same output, because their difference would be a row-space vector sent to zero, and a vector in both the row space and the null space is perpendicular to itself, so it is <M>{String.raw`\mathbf{0}`}</M>. The row space is carried onto the whole column space. The null space is crushed to the single point <M>{String.raw`\mathbf{0}`}</M>. And the left null space is never reached: that is the part of the output space no input can produce.
      </p>
      <p>
        This reads <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> at a glance. Split the target as <M>{String.raw`\mathbf{b} = \mathbf{b}_{\text{col}} + \mathbf{b}_{\text{left}}`}</M>. The matrix can only produce the first part, so the system is solvable exactly when <M>{String.raw`\mathbf{b}_{\text{left}} = \mathbf{0}`}</M>, which matches the recipe test of the first section. Do it by hand for our 3×3 matrix (the same one without its fourth column), <M>{String.raw`A = \begin{bmatrix} 1 & 0 & 2 \\ 0 & 1 & 1 \\ 1 & 1 & 3 \end{bmatrix}`}</M>, whose column space is the plane <M>{String.raw`z = x + y`}</M> and whose left null line is spanned by <M>{String.raw`\mathbf{n} = (1, 1, -1)`}</M>. Take <M>{String.raw`\mathbf{b} = (3, 2, 6)`}</M>. Its component along <M>{String.raw`\mathbf{n}`}</M> is <M>{String.raw`\dfrac{\mathbf{n}^\top\mathbf{b}}{\mathbf{n}^\top\mathbf{n}}\mathbf{n} = \dfrac{-1}{3}(1,1,-1)`}</M>, so <M>{String.raw`\mathbf{b}_{\text{left}} = (-\tfrac13, -\tfrac13, \tfrac13)`}</M>, of length <M>{String.raw`1/\sqrt3 \approx 0.577`}</M>, and <M>{String.raw`\mathbf{b}_{\text{col}} = (\tfrac{10}{3}, \tfrac73, \tfrac{17}{3})`}</M>, which does satisfy <M>{String.raw`z = x + y`}</M>. The leftover piece is unavoidable. The widget lets you move <M>{String.raw`\mathbf{b}`}</M> and watch it happen.
      </p>
      <SplitB />
      <p>
        Press Step to sweep <M>{String.raw`b_3`}</M> from <M>{String.raw`-3`}</M> to <M>{String.raw`3`}</M> with <M>{String.raw`b_1 = b_2 = 1`}</M>. The green arrow is the part the matrix can reach, and the dashed magenta arrow is the part it cannot. The dashed arrow shrinks as <M>{String.raw`\mathbf{b}`}</M> approaches the plane and vanishes at <M>{String.raw`b_3 = b_1 + b_2 = 2`}</M>, where the readout switches to &quot;has a solution&quot;. The picture is an oblique projection of 3D, so a right angle between the dashed arrow and the plane will not look square on screen.
      </p>
      <p>
        When <M>{String.raw`\mathbf{b}_{\text{left}} = \mathbf{0}`}</M> there are solutions, and the other half of the picture says which. <b>Result.</b> Exactly one solution lies in the row space, and every other solution is that one plus a null vector. <b>Intuition.</b> On the row space <M>{String.raw`A`}</M> loses nothing, so one input there reaches <M>{String.raw`\mathbf{b}`}</M>, and any null vector added to it lands on the same output.
      </p>
      <h4>Derivation: the solution in the row space is the shortest one</h4>
      <Math>{String.raw`A\mathbf{x}_1 = A\mathbf{x}_2 = \mathbf{b} \;\Rightarrow\; A(\mathbf{x}_1 - \mathbf{x}_2) = \mathbf{0}`}</Math>
      <p>Two solutions differ by a null vector. In particular, if both lie in the row space their difference is also in the row space.</p>
      <Math>{String.raw`\mathbf{d} = \mathbf{x}_1 - \mathbf{x}_2 \in C(A^\top)\cap N(A) \;\Rightarrow\; \mathbf{d}^\top\mathbf{d} = 0 \;\Rightarrow\; \mathbf{d} = \mathbf{0}`}</Math>
      <p>The vector <M>{String.raw`\mathbf{d}`}</M> is in the row space and the null space, which are perpendicular, so it is perpendicular to itself and has length 0. There is at most one solution in the row space.</p>
      <Math>{String.raw`\lVert \mathbf{x} \rVert^2 = \lVert \mathbf{x}_{\text{row}} \rVert^2 + \lVert \mathbf{x}_{\text{null}} \rVert^2 \;\ge\; \lVert \mathbf{x}_{\text{row}} \rVert^2`}</Math>
      <p>Any solution splits into a row part and a null part, and the row part alone is already a solution because the null part is erased. The two parts are perpendicular, so their squared lengths add, and dropping the null part can only shrink the vector. The insight: the row-space solution is both unique and the <Term id="minimum-norm-solution">minimum-norm solution</Term>.</p>
      <p>
        Check it on <M>{String.raw`\mathbf{b} = (3, 2, 5)`}</M> by hand. The equations <M>{String.raw`x_1 + 2x_3 = 3`}</M> and <M>{String.raw`x_2 + x_3 = 2`}</M> give the line of solutions <M>{String.raw`\mathbf{x} = (3 - 2t,\ 2 - t,\ t)`}</M>. The null vector is <M>{String.raw`(-2, -1, 1)`}</M>, so we need <M>{String.raw`\mathbf{x}\cdot(-2,-1,1) = -8 + 6t = 0`}</M>, which gives <M>{String.raw`t = \tfrac43`}</M> and <M>{String.raw`\mathbf{x} = (\tfrac13, \tfrac23, \tfrac43)`}</M>, of length 1.5275. The code finds the same point with <code>pinv</code> and <code>lstsq</code>, and shows that moving along the null vector keeps <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> but makes <M>{String.raw`\mathbf{x}`}</M> longer.
      </p>
      <Code lang="python" file="solvability.py">{String.raw`
import numpy as np
from scipy.linalg import null_space

A = np.array([[1.0, 0.0, 2.0],
              [0.0, 1.0, 1.0],
              [1.0, 1.0, 3.0]])               # rank 2
y = null_space(A.T)[:, 0]                      # left null vector, shape (3,)
n = null_space(A)[:, 0]                        # null vector, shape (3,)
print("left null direction", (y / y[0]).round(3), " null direction", (n / n[0]).round(3))

for b in (np.array([3.0, 2.0, 5.0]), np.array([3.0, 2.0, 6.0])):
    left_part = (y @ b) * y                    # y has unit length
    x, res, rank, sv = np.linalg.lstsq(A, b, rcond=None)
    print("b", b, " |left part| =", round(np.linalg.norm(left_part), 4),
          " |Ax - b| =", round(np.linalg.norm(A @ x - b), 4))

b = np.array([3.0, 2.0, 5.0])                  # in C(A)
x0 = np.linalg.pinv(A) @ b                     # the solution inside the row space
x1 = x0 + 2.0 * n                              # another exact solution
print("x0", x0.round(4), "A x0 =", (A @ x0).round(4))
print("x1", x1.round(4), "A x1 =", (A @ x1).round(4))
print("|x0| =", round(np.linalg.norm(x0), 4), " |x1| =", round(np.linalg.norm(x1), 4))
print("x0 . null =", round(float(x0 @ n), 10), " lstsq gives x0:", np.allclose(np.linalg.lstsq(A, b, rcond=None)[0], x0))
# prints: b [3. 2. 5.]  |left part| = 0.0  |Ax - b| = 0.0
#         b [3. 2. 6.]  |left part| = 0.5774  |Ax - b| = 0.5774
#         x0 [0.3333 0.6667 1.3333]  |x0| = 1.5275  |x1| = 2.5166
#         x0 . null = 0 and lstsq gives x0: True
`}</Code>
      <p>
        The residual of the best fit, <M>{String.raw`\lVert A\mathbf{x} - \mathbf{b} \rVert = 0.5774`}</M>, equals the length of the left-null part exactly. <code>lstsq</code> found the best <M>{String.raw`\mathbf{x}`}</M> it could, and the error it could not remove is <M>{String.raw`\mathbf{b}_{\text{left}}`}</M>. Its documentation says that when several solutions are equally good it returns the one with the smallest 2-norm, which is the row-space solution (<a href="https://numpy.org/doc/stable/reference/generated/numpy.linalg.lstsq.html" target="_blank" rel="noreferrer">numpy.linalg.lstsq</a>). Lesson 07 builds the least-squares fit properly on this split (<Link to="/course/07-least-squares#when-there-is-no-exact-answer">when there is no exact answer</Link>).
      </p>
      <h4>Running example: shelf counting</h4>
      <p>
        You match 6 points between the shelf photo and the shelf plane to estimate a homography <M>{String.raw`H`}</M>. Fix the last entry of <M>{String.raw`H`}</M> to 1 and keep the other 8 as unknowns. Each point match gives 2 equations, so you get 12 equations in 8 unknowns: a 12×8 matrix <M>{String.raw`A`}</M>, an unknown <M>{String.raw`\mathbf{h}`}</M> in <M>{String.raw`\mathbb{R}^8`}</M>, and a target <M>{String.raw`\mathbf{b}`}</M> in <M>{String.raw`\mathbb{R}^{12}`}</M> holding the pixel coordinates. If the rank is 8, the column space is an 8-dimensional subspace of <M>{String.raw`\mathbb{R}^{12}`}</M> and the left null space has dimension <M>{String.raw`12 - 8 = 4`}</M>. Noisy pixel measurements put <M>{String.raw`\mathbf{b}`}</M> off the column space, and the part of <M>{String.raw`\mathbf{b}`}</M> in those 4 directions is error that no homography of this form can remove. The code builds the system from noisy synthetic matches and checks that the residual of <code>lstsq</code> is exactly the length of that part. (This fit minimizes an algebraic error, not the pixel reprojection error, but the geometry of the split is the same.)
      </p>
      <Code lang="python" file="shelf_leftnull.py">{String.raw`
import numpy as np
from scipy.linalg import null_space

rng = np.random.default_rng(1)
H_true = np.array([[1.2, 0.1, 30.0], [0.05, 0.9, 12.0], [0.0004, 0.0002, 1.0]])
pts = rng.uniform(0, 400, size=(6, 2))                 # 6 points on the shelf plane, (6, 2)
ph = np.c_[pts, np.ones(6)] @ H_true.T                 # homogeneous image points
uv = ph[:, :2] / ph[:, 2:3] + rng.normal(scale=0.5, size=(6, 2))   # pixels with noise

rows, rhs = [], []
for (x, y), (u, v) in zip(pts, uv):                    # h33 fixed to 1, 8 unknowns
    rows.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); rhs.append(u)
    rows.append([0, 0, 0, x, y, 1, -v * x, -v * y]); rhs.append(v)
A, b = np.array(rows), np.array(rhs)
print("A", A.shape, "b", b.shape, "rank", np.linalg.matrix_rank(A))
L = null_space(A.T)                                    # basis of the left null space
print("left null space basis", L.shape)
h, *_ = np.linalg.lstsq(A, b, rcond=None)
print("|A h - b| =", round(np.linalg.norm(A @ h - b), 4))
print("|part of b in N(A^T)| =", round(np.linalg.norm(L.T @ b), 4))
# prints: A (12, 8) b (12,) rank 8
#         left null space basis (12, 4)
#         |A h - b| = 1.1471 and |part of b in N(A^T)| = 1.1471
`}</Code>
      <GoesWrong
        title="A minimum-norm answer mistaken for the truth"
        symptom={<>You fit an underdetermined system with <code>lstsq</code>. The parameters reproduce the data perfectly, yet they differ from the known ground truth by a consistent offset, and the offset points the same way on every run.</>}
        cause={<>When there are more unknowns than independent equations, the data cannot see the null-space part of the true parameters. <code>lstsq</code> returns the solution in the row space, the shortest one, which has no null-space part at all. The truth, with its hidden null part, is longer and different.</>}
        fix={<>Treat the null-space part as unknown. Fix it with an extra constraint (a known scale or a fixed entry), a prior, or more data that raises the rank, and do not read the shortest solution as the correct one. Check <code>matrix_rank(A)</code> against the number of unknowns before trusting any fitted parameter.</>}
      />
      <InTheWild title="The null space is the gauge freedom in structure from motion" field="Vision">
        <p>
          In the homogeneous form of the homography fit, the 12×9 matrix has rank 8, and the answer is not unique: any scalar multiple of the null vector solves <M>{String.raw`A\mathbf{h} = \mathbf{0}`}</M> too. The usual cure is to pick the unit-length null vector, or to fix <M>{String.raw`h_{33} = 1`}</M> as above. The same picture explains why the camera center is the null vector of the projection matrix <M>{String.raw`P`}</M> (<Link to="/deep/camera-matrix">the camera-matrix deep dive</Link>): the 3×4 matrix has rank 3, so its null space is exactly one line, and that line is the point that projects to nowhere.
        </p>
      </InTheWild>

      <FurtherReading
        items={[
          { title: 'The Fundamental Theorem of Linear Algebra (Gilbert Strang, American Mathematical Monthly 100(9), 1993, pp. 848 to 855)', href: 'https://www.math.utoronto.ca/nhoell/strang.pdf', why: 'Eight pages, picture-led, and the source of the two-spaces-split-in-two diagram used here.' },
          { title: 'MIT 18.06 Linear Algebra, Spring 2010, lecture 10: The four fundamental subspaces (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-10-the-four-fundamental-subspaces/', why: 'The same four subspaces, worked on small matrices at the board with the dimensions and bases.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          When <code>A x = b</code> has no exact solution, split <code>b</code> in your head: the column-space part is what a fit can match, and the left-null part is error you cannot remove with any parameters, so look for better features or equations rather than a better solver. When there are many exact solutions, <code>lstsq</code> and <code>pinv</code> return the shortest one, in the row space, so compare <code>matrix_rank(A)</code> with the number of unknowns first and treat the missing <code>n - r</code> directions as unknown. For a null vector, always check its shape and test the product against zero on the correct side (<code>F @ e1</code> and <code>e2 @ F</code>).
        </p>
      </Note>

      <Checks>
        <Check q={<>A 4×6 matrix has rank 3. Give the dimension of each of the four subspaces and say which live in <M>{String.raw`\mathbb{R}^6`}</M> and which in <M>{String.raw`\mathbb{R}^4`}</M>.</>}>
          <p>The matrix maps <M>{String.raw`\mathbb{R}^6`}</M> to <M>{String.raw`\mathbb{R}^4`}</M>, so <M>{String.raw`n = 6`}</M> and <M>{String.raw`m = 4`}</M>. The row space has dimension <M>{String.raw`r = 3`}</M> and the null space <M>{String.raw`n - r = 3`}</M>, both in <M>{String.raw`\mathbb{R}^6`}</M>, and <M>{String.raw`3 + 3 = 6`}</M>. The column space has dimension 3 and the left null space <M>{String.raw`m - r = 1`}</M>, both in <M>{String.raw`\mathbb{R}^4`}</M>, and <M>{String.raw`3 + 1 = 4`}</M>.</p>
        </Check>
        <Check q={<>A system <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> has two different solutions. What does their difference tell you, and can <M>{String.raw`A`}</M> be an invertible square matrix?</>}>
          <p>If <M>{String.raw`A\mathbf{x}_1 = A\mathbf{x}_2 = \mathbf{b}`}</M>, then <M>{String.raw`A(\mathbf{x}_1 - \mathbf{x}_2) = \mathbf{0}`}</M> and the difference is a nonzero null vector. So the null space is more than the origin, <M>{String.raw`n - r > 0`}</M>, and every <M>{String.raw`\mathbf{x}_1 + t(\mathbf{x}_1 - \mathbf{x}_2)`}</M> is a solution too, so there are infinitely many. An invertible square matrix has rank <M>{String.raw`n`}</M> and a null space of only <M>{String.raw`\mathbf{0}`}</M>, so it cannot be invertible.</p>
        </Check>
        <Check q={<>A 3×3 matrix has a null space spanned by (1, 1, 1). What must be true of every row, and what is the dimension of its row space?</>}>
          <p>Every row is perpendicular to the null vector, so its dot product with <M>{String.raw`(1,1,1)`}</M> is 0: the entries of every row add up to 0. The null space has dimension 1, so the rank is <M>{String.raw`3 - 1 = 2`}</M> and the row space is a plane in <M>{String.raw`\mathbb{R}^3`}</M>, namely the plane <M>{String.raw`x + y + z = 0`}</M> that is perpendicular to the null line.</p>
        </Check>
      </Checks>
    </div>
  )
}
