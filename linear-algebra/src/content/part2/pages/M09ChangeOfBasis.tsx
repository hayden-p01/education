import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { BasisPath } from '../widgets/m09/BasisPath'
import { FramesPlayground } from '../widgets/m09/FramesPlayground'
import { SameMap } from '../widgets/m09/SameMap'
import { DctBasisFig } from '../widgets/m09/figures'
import '../styles/m09.css'

export default function M09ChangeOfBasis() {
  return (
    <div className="m09">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/01-vectors-and-spaces#coordinates-are-a-choice">lesson 01</Link>: one arrow has a different coordinate list in each basis, and the arrow itself never moves.
          </li>
          <li>
            From <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>: <M>{String.raw`B\mathbf{c}`}</M> is the combination of the columns of <M>B</M> weighted by the entries of <M>{String.raw`\mathbf{c}`}</M>.
          </li>
          <li>
            From <Link to="/course/04-solving-ax-b#the-inverse-undoes-the-map">lesson 04</Link>: if <M>B</M> is square and invertible, <M>{String.raw`B\mathbf{c} = \mathbf{x}`}</M> has exactly one solution, <M>{String.raw`\mathbf{c} = B^{-1}\mathbf{x}`}</M>.
          </li>
        </ul>
      </Refresher>

      <p>
        A robot arm reports a point as (0.2, 0.0, 0.5) and a camera reports the same point as (−0.1, 0.3, 1.4). Both are right. What is the matrix that connects the two lists, and how do you decide which way it goes? The same question hides inside shelf counting: a detector gives a box position in pixels, but a planogram wants centimeters along the shelf. Every one of these is a change of basis, and almost every pose bug in vision and robotics is a change of basis applied in the wrong direction. This lesson gives you one rule for the direction, and then uses it three ways: to translate coordinates, to see that a single map has many matrices, and to keep camera, world and object frames straight.
      </p>

      <H3>Same vector, different coordinates</H3>
      <p>
        <Link to="/course/01-vectors-and-spaces#coordinates-are-a-choice">Lesson 01</Link> showed that <Term id="coordinates">coordinates</Term> are a recipe: a list of how much of each basis arrow to use. Here we turn that recipe into a matrix, so that translation between two recipes becomes a matrix product. Take the basis <M>{String.raw`\mathbf{b}_1 = (2, 0)`}</M>, <M>{String.raw`\mathbf{b}_2 = (1, 1)`}</M> and the arrow <M>{String.raw`\mathbf{x} = (3, 2)`}</M>. We want <M>{String.raw`c_1\mathbf{b}_1 + c_2\mathbf{b}_2 = \mathbf{x}`}</M>. The second entry says <M>{String.raw`c_2 = 2`}</M>, because only <M>{String.raw`\mathbf{b}_2`}</M> has height. The first says <M>{String.raw`2c_1 + c_2 = 3`}</M>, so <M>{String.raw`c_1 = 0.5`}</M>. Check: <M>{String.raw`0.5\,(2,0) + 2\,(1,1) = (3, 2)`}</M>. Same arrow, new list: (0.5, 2).
      </p>
      <p>
        Now pack the basis arrows as the columns of a matrix <M>B</M>. The sum <M>{String.raw`c_1\mathbf{b}_1 + c_2\mathbf{b}_2`}</M> is exactly the product <M>{String.raw`B\mathbf{c}`}</M> from lesson 02. We write <M>{String.raw`[\mathbf{x}]_B`}</M> for the coordinates of <M>{String.raw`\mathbf{x}`}</M> in basis <M>B</M>, so
      </p>
      <Math>{String.raw`\mathbf{x} = B\,[\mathbf{x}]_B, \qquad [\mathbf{x}]_B = B^{-1}\mathbf{x}`}</Math>
      <p>
        Read the first equation as a machine: feed it a list of steps, get the arrow in standard coordinates. The matrix <M>B</M> eats B-coordinates and returns standard ones. This is the opposite of what the word "inverse" tempts you to say about the columns, and it is the direction bug this lesson keeps returning to. The columns of <M>B</M> are written in the old coordinates, yet <M>B</M> converts new to old. <b>Result.</b> Going from B-coordinates to standard needs <M>B</M>, going back needs <M>B^{-1}</M>. <b>Intuition.</b> Feeding in the list <M>(1, 0)</M> means "one step along <M>{String.raw`\mathbf{b}_1`}</M>, none along <M>{String.raw`\mathbf{b}_2`}</M>", so the output must be the first column of <M>B</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>
          With the basis above, what are the standard coordinates of the arrow whose B-coordinates are (0, 1)? You can read the answer straight off <M>B</M> without computing anything. The widget in the next section lets you check it.
        </p>
      </Note>
      <h4>Running example: shelf-plane coordinates</h4>
      <p>
        A shelf photo is taken nearly head on. In pixels (x right, y down), the left end of the shelf's bottom edge sits at <M>{String.raw`\mathbf{o} = (100, 400)`}</M>. One centimeter along the shelf is the pixel step <M>{String.raw`\mathbf{b}_1 = (8, -1)`}</M> (the shelf tilts slightly in the image), and one centimeter up is <M>{String.raw`\mathbf{b}_2 = (1, -8)`}</M>. A detector reports a product at pixel <M>{String.raw`\mathbf{p} = (260, 330)`}</M>. First subtract the origin, <M>{String.raw`\mathbf{d} = \mathbf{p} - \mathbf{o} = (160, -70)`}</M>, then solve <M>{String.raw`B\mathbf{c} = \mathbf{d}`}</M> with <M>B</M> having columns <M>{String.raw`\mathbf{b}_1, \mathbf{b}_2`}</M>. The determinant of <M>B</M> is <M>{String.raw`8\cdot(-8) - 1\cdot(-1) = -63`}</M>, and the solution is <M>{String.raw`\mathbf{c} \approx (19.2, 6.3)`}</M>: the box sits 19.2 cm along the shelf and 6.3 cm above its edge. The subtraction of the origin is the part a plain matrix cannot do, and section 5 fixes that with frames. True perspective needs the homography of the <Link to="/deep/camera-matrix">camera deep dive</Link>.
      </p>
      <Code lang="python" file="coordinates_skew_basis.py">{String.raw`
import numpy as np

B = np.array([[2.0, 1.0],
              [0.0, 1.0]])           # columns b1 = (2, 0), b2 = (1, 1)
x = np.array([3.0, 2.0])             # the arrow, in standard coordinates

c = np.linalg.solve(B, x)            # B-coordinates: solve B c = x
print("c =", c, " B @ c =", B @ c, " shapes", c.shape, B.shape)

# The direction check: the B-coordinates (0, 1) must land on the second column of B
print("B @ [0, 1] =", B @ np.array([0.0, 1.0]), " second column:", B[:, 1])

# Shelf example: subtract the origin first, then solve
Bs = np.array([[8.0, 1.0], [-1.0, -8.0]])
print("shelf cm:", np.round(np.linalg.solve(Bs, np.array([260.0, 330.0]) - np.array([100.0, 400.0])), 2))

# Nearly parallel basis vectors: a small arrow needs enormous coordinates
Bp = np.array([[1.0, 1.0], [0.0, 0.01]])
print("cond =", round(np.linalg.cond(Bp), 1), " coords of (0, 1):", np.linalg.solve(Bp, [0.0, 1.0]))

# prints: c = [0.5 2. ]  B @ c = [3. 2.]  shapes (2,) (2, 2)
#         B @ [0, 1] = [1. 1.]  second column: [1. 1.]
#         shelf cm: [19.21  6.35]
#         cond = 200.0  coords of (0, 1): [-100.  100.]
`}</Code>
      <p>
        The last two lines are the reason to prefer bases that are not nearly parallel: the picture is the same arrow, but the recipe needs 100 steps forward and 100 back, and any noise in the arrow is magnified by that factor, the condition number of <M>B</M>. Lesson 01's widget shows the same effect as the two basis arrows approach each other.
      </p>

      <H3>The change-of-basis matrix</H3>
      <p>
        Now two bases, <M>B</M> and <M>C</M>, and a list of B-coordinates. How do you get the C-coordinates? There are three places to stand: B-coordinates, standard coordinates and C-coordinates. You know how to go from the first to the second (multiply by <M>B</M>) and from the second to the third (multiply by <M>C^{-1}</M>). The <Term id="change-of-basis-matrix">change-of-basis matrix</Term> from B to C is the product of the two steps. Matrices act on the left, so the step that happens first sits on the right:
      </p>
      <Math>{String.raw`[\mathbf{x}]_C = C^{-1}B\,[\mathbf{x}]_B`}</Math>
      <p>
        Work one case by hand. Keep <M>B</M> from before, with <M>{String.raw`[\mathbf{x}]_B = (0.5, 2)`}</M>, and let <M>C</M> be the rotation by 30 degrees, whose columns are <M>{String.raw`(0.866, 0.5)`}</M> and <M>{String.raw`(-0.5, 0.866)`}</M>. Step one gives <M>{String.raw`\mathbf{x} = B(0.5, 2) = (3, 2)`}</M>. Step two needs <M>C^{-1}</M>, and for a rotation that is just the transpose (the reason is in <Link to="/course/08-orthogonal-matrices#the-inverse-is-the-transpose">lesson 08</Link>): <M>{String.raw`C^\top\mathbf{x} = (0.866\cdot 3 + 0.5\cdot 2,\; -0.5\cdot 3 + 0.866\cdot 2) = (3.60, 0.23)`}</M>. The same arrow now reads (3.60, 0.23) because the C grid is the standard grid turned by 30 degrees. Step through it below: stage 0 draws the walk along <M>{String.raw`\mathbf{b}_1, \mathbf{b}_2`}</M>, stage 1 the standard walk, stage 2 the walk along the C grid, and stage 3 shows that <M>{String.raw`C^{-1}B`}</M> takes the first list to the last in one move.
      </p>
      <BasisPath />
      <p>
        Drag the tip of <M>{String.raw`\mathbf{x}`}</M>, change either basis and watch the readout. Choose "Nearly parallel" for B and the B-coordinates explode. The last readout line is the sanity check from the previous section: <M>{String.raw`B\mathbf{e}_1`}</M> is always the first column of <M>B</M>.
      </p>
      <Table label="Which way does the matrix go?">
        <thead>
          <tr><th>You have</th><th>You want</th><th>Multiply by</th><th>Columns of that matrix</th><th>Sanity check</th></tr>
        </thead>
        <tbody>
          <tr><td>B-coordinates</td><td>standard</td><td><M>B</M></td><td>basis vectors in standard coordinates</td><td><M>{String.raw`B\mathbf{e}_1`}</M> is column 1</td></tr>
          <tr><td>standard</td><td>B-coordinates</td><td><M>{String.raw`B^{-1}`}</M></td><td>standard vectors in B-coordinates</td><td><M>{String.raw`B^{-1}\mathbf{b}_1 = \mathbf{e}_1`}</M></td></tr>
          <tr><td>B-coordinates</td><td>C-coordinates</td><td><M>{String.raw`C^{-1}B`}</M></td><td>the B vectors in C-coordinates</td><td>if <M>{String.raw`C = B`}</M> you get <M>I</M></td></tr>
        </tbody>
      </Table>
      <Note kind="question" label="Predict first">
        <p>
          In the table, the second row says <M>{String.raw`B^{-1}\mathbf{b}_1 = \mathbf{e}_1`}</M>. Why must that be true, in words, before you compute anything?
        </p>
      </Note>
      <p>
        The answer is that <M>{String.raw`\mathbf{b}_1`}</M> is by definition "one step along <M>{String.raw`\mathbf{b}_1`}</M>", whose B-coordinates are (1, 0). That also explains the rows of <M>{String.raw`B^{-1}`}</M>. Row <M>i</M> is a row vector (<Link to="/course/06-dot-products-and-projection">lesson 06</Link>) whose dot product with <M>{String.raw`\mathbf{x}`}</M> is the coordinate <M>{String.raw`c_i`}</M>: it equals 1 on <M>{String.raw`\mathbf{b}_i`}</M> and 0 on the other basis vector. For an orthonormal basis <M>{String.raw`B^{-1} = B^\top`}</M>, the rows are the basis vectors themselves, and each coordinate is the plain dot product <M>{String.raw`\mathbf{b}_i^\top\mathbf{x}`}</M>. For a skew basis the reader rows differ from the basis vectors, and the code below prints both.
      </p>
      <Code lang="python" file="conversion_and_readers.py">{String.raw`
import numpy as np

B = np.array([[2.0, 1.0], [0.0, 1.0]])
th = np.deg2rad(30)
C = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
x = np.array([3.0, 2.0])
cB = np.linalg.solve(B, x)                       # (0.5, 2)

via_standard = np.linalg.solve(C, B @ cB)        # B first, then C^-1
direct = np.linalg.solve(C, B) @ cB              # one matrix C^-1 B
print("C coords:", np.round(via_standard, 4), np.round(direct, 4))

Binv = np.linalg.inv(B)
print("rows of B^-1:\n", Binv, "\nrows @ x =", Binv @ x, "(the B-coordinates)")
print("B^-1 B = I:", np.allclose(Binv @ B, np.eye(2)))

# Orthonormal basis: inverse is transpose, coordinates are dot products
print("C^-1 == C.T:", np.allclose(np.linalg.inv(C), C.T))
print("dot products:", np.round([C[:, 0] @ x, C[:, 1] @ x], 4))

# prints: C coords: [3.5981 0.2321] [3.5981 0.2321]
#         rows of B^-1: [[ 0.5 -0.5] [ 0. 1. ]]   rows @ x = [0.5 2.]
#         B^-1 B = I: True
#         C^-1 == C.T: True
#         dot products: [3.5981 0.2321]
`}</Code>
      <GoesWrong
        title="Using B where B inverse was needed"
        symptom={<>A point lands somewhere plausible but wrong, usually rotated or stretched the wrong way, and the error disappears when the basis is the identity or a rotation by 0 degrees.</>}
        cause={<>The columns of <M>B</M> are the new basis vectors written in old coordinates, so it is tempting to say "B converts old to new". It converts new to old. When the grid turns one way, the coordinates turn the other way.</>}
        fix={<>Before you multiply, ask what the input is: a list of steps along basis vectors needs <M>B</M>, a plain standard vector needs <M>B^{-1}</M> (or <code>np.linalg.solve(B, x)</code>). Test with a basis that is not a rotation by 0 degrees, and check that (1, 0) in B-coordinates lands on the first column of <M>B</M>.</>}
      />

      <H3>Same map, different matrix</H3>
      <p>
        So far the vector was the thing being described. Now describe a map. Take <M>{String.raw`A = \begin{bmatrix}2&1\\1&2\end{bmatrix}`}</M>. In the standard grid it looks like a tangle of entries. Try the basis <M>{String.raw`\mathbf{b}_1 = (1,1)`}</M>, <M>{String.raw`\mathbf{b}_2 = (1,-1)`}</M>. Apply <M>A</M> to each: <M>{String.raw`A\mathbf{b}_1 = (3, 3) = 3\,\mathbf{b}_1`}</M> and <M>{String.raw`A\mathbf{b}_2 = (1, -1) = 1\,\mathbf{b}_2`}</M>. In the new grid the map says "stretch the first arrow by 3, leave the second alone". Write the results as columns of B-coordinates and you get the matrix of the same map in the new basis, <M>{String.raw`M = \begin{bmatrix}3&0\\0&1\end{bmatrix}`}</M>. The map did not change. Its description did.
      </p>
      <p>
        The general recipe is the three-places-to-stand idea applied twice. To apply the map to a list of B-coordinates, convert to standard (multiply by <M>B</M>), apply <M>A</M>, and convert back (multiply by <M>B^{-1}</M>).
      </p>
      <h4>Derivation: the matrix of a map in a new basis</h4>
      <Math>{String.raw`\begin{aligned}
[\mathbf{x}]_B &\;\xrightarrow{\;B\;}\; \mathbf{x} &&\text{(B-coordinates to standard)}\\
\mathbf{x} &\;\xrightarrow{\;A\;}\; A\mathbf{x} = AB[\mathbf{x}]_B &&\text{(the map acts on the real arrow)}\\
A\mathbf{x} &\;\xrightarrow{\;B^{-1}\;}\; B^{-1}AB\,[\mathbf{x}]_B &&\text{(read the result in B-coordinates)}
\end{aligned}`}</Math>
      <Math>{String.raw`M = B^{-1}AB, \qquad [A\mathbf{x}]_B = M\,[\mathbf{x}]_B`}</Math>
      <p>
        Column <M>j</M> of <M>M</M> is what you get by feeding in <M>{String.raw`\mathbf{e}_j`}</M>, that is, the arrow <M>{String.raw`\mathbf{b}_j`}</M>: it says where <M>{String.raw`\mathbf{b}_j`}</M> lands, counted in B-coordinates. That is the same "columns are where the basis vectors land" idea from lesson 02, now with a custom grid. The insight is that only the bookkeeping changed, and anything that belongs to the map and not to the grid must survive.
      </p>
      <p>
        Matrices related by <M>{String.raw`M = B^{-1}AB`}</M> are called <Term id="similar-matrices">similar</Term>. The things they share are the <Term id="invariant">invariants</Term> of the map. <b>Result.</b> Similar matrices have the same determinant, trace, rank and eigenvalues. <b>Intuition.</b> The determinant is how the map scales area, a fact about the map itself (<Link to="/course/03-determinant#how-much-does-a-map-scale-area">lesson 03</Link>), and B only relabels the grid. Algebraically, <M>{String.raw`\det(B^{-1}AB) = \det(B^{-1})\det(A)\det(B) = \det A`}</M>, the trace identity <M>{String.raw`\operatorname{tr}(XY) = \operatorname{tr}(YX)`}</M> gives <M>{String.raw`\operatorname{tr}(B^{-1}(AB)) = \operatorname{tr}(A)`}</M>, and <M>{String.raw`\det(M - \lambda I) = \det(B^{-1}(A - \lambda I)B)`}</M> has the same roots as <M>{String.raw`\det(A - \lambda I)`}</M>. The matrix <M>{String.raw`C^{-1}AB`}</M> appears when input and output use different bases, and the best choice of both is the SVD (<Link to="/course/12a-svd#every-matrix-is-rotate-stretch-rotate">lesson 12A</Link>).
      </p>
      <SameMap />
      <p>
        Slide the basis from the standard one toward the eigenbasis and watch <M>M</M> in the readout lose its off-diagonal entries while determinant and trace stay put. The cyan arrows are the basis, the magenta arrows are their images under <M>A</M>, and in the eigenbasis each magenta arrow lies along its cyan partner. Add a tilt to leave the eigenbasis again and the off-diagonal entries return. Try the shear (only one direction survives, so no basis makes it diagonal) and the rotation (no real direction survives at all).
      </p>

      <H3>Choosing a basis that makes a problem easy</H3>
      <p>
        If the basis vectors are not turned by <M>A</M>, so <M>{String.raw`A\mathbf{b}_i = \lambda_i\mathbf{b}_i`}</M>, then every column of <M>M</M> is a multiple of one basis vector, and <M>M</M> is diagonal. Call it <M>D</M>. Each coordinate then evolves on its own, with no mixing between axes. Rearranged, <M>{String.raw`A = BDB^{-1}`}</M>, and powers become cheap because the inner <M>{String.raw`B^{-1}B`}</M> cancels:
      </p>
      <Math>{String.raw`A^k = BDB^{-1}\,BDB^{-1}\cdots BDB^{-1} = B\,D^k B^{-1}`}</Math>
      <p>
        Check with <M>{String.raw`A = \begin{bmatrix}2&1\\1&2\end{bmatrix}`}</M>, <M>{String.raw`B = \begin{bmatrix}1&1\\1&-1\end{bmatrix}`}</M> and <M>{String.raw`D = \operatorname{diag}(3,1)`}</M>. Then <M>{String.raw`D^2 = \operatorname{diag}(9,1)`}</M> and <M>{String.raw`B D^2 B^{-1} = \tfrac12\begin{bmatrix}9&1\\9&-1\end{bmatrix}\begin{bmatrix}1&1\\1&-1\end{bmatrix} = \begin{bmatrix}5&4\\4&5\end{bmatrix}`}</M>, which is <M>A^2</M> computed the slow way. For <M>{String.raw`A^{10}`}</M> only the diagonal changes, <M>{String.raw`3^{10} = 59049`}</M> and <M>{String.raw`1^{10} = 1`}</M>, so the entries are <M>{String.raw`(59049+1)/2 = 29525`}</M> and <M>{String.raw`(59049-1)/2 = 29524`}</M>. Finding such bases is the subject of <Link to="/course/10a-eigenvectors#diagonalization-the-best-basis">lesson 10A</Link>, and here we only use <code>np.linalg.eig</code> as a black box.
      </p>
      <Code lang="python" file="similar_and_powers.py">{String.raw`
import numpy as np
from scipy.fft import dct

A = np.array([[2.0, 1.0], [1.0, 2.0]])
B = np.array([[1.0, 2.0], [1.0, 1.0]])          # some other invertible basis
M = np.linalg.inv(B) @ A @ B                     # same map, written in basis B
for name, m in [("A", A), ("M", M)]:
    ev = np.sort(np.linalg.eigvals(m).real)
    print(name, "det %.3f trace %.3f rank %d eigenvalues %s" % (np.linalg.det(m), np.trace(m), np.linalg.matrix_rank(m), np.round(ev, 3)))

w, V = np.linalg.eig(A)                          # eigenvectors as columns: the best basis
w, V = w.real, V.real
print("V^-1 A V =\n", np.round(np.linalg.inv(V) @ A @ V, 6))
A10 = np.linalg.matrix_power(A, 10)
print("A^10 =", A10.tolist(), " same via V D^10 V^-1:", np.allclose(A10, V @ np.diag(w**10) @ np.linalg.inv(V)))

# The 8-point cosine basis behind JPEG is orthogonal, so its inverse is its transpose
Q = dct(np.eye(8), norm="ortho", axis=0)         # columns of Q^T are the cosine vectors
print("DCT matrix orthogonal:", np.allclose(Q @ Q.T, np.eye(8)), Q.shape)

# prints: A det 3.000 trace 4.000 rank 2 eigenvalues [1. 3.]
#         M det 3.000 trace 4.000 rank 2 eigenvalues [1. 3.]
#         A^10 = [[29525.0, 29524.0], [29524.0, 29525.0]]  same via V D^10 V^-1: True
#         DCT matrix orthogonal: True (8, 8)
`}</Code>
      <p>
        Diagonalizing is one way a basis helps. Others you will meet: an orthonormal basis turns least squares into dot products (<Link to="/course/07-least-squares">lesson 07</Link>), the Fourier basis turns convolution into scaling (<Link to="/deep/fourier#why-fourier-diagonalizes-convolution">Fourier deep dive</Link>), the principal axes of a data cloud make its covariance diagonal (<Link to="/course/13-pca-and-low-rank#the-direction-of-most-variance">lesson 13</Link>), and a camera frame makes projection simple (next section). In the widget above, a tilted ellipse becomes axis-aligned when the basis follows its axes.
      </p>
      <InTheWild title="JPEG rewrites each 8 by 8 block in a cosine basis" field="Signal processing">
        <p>
          The JPEG standard (ITU-T T.81, 1992, also ISO/IEC 10918-1) splits an image into blocks of 8 by 8 pixels, converts each block with a two-dimensional discrete cosine transform, and quantizes the resulting amplitudes. The transform is a change of basis: the 64 pixel values of a block are re-expressed as 64 coordinates along the cosine images below. The 8-point cosine matrix is orthogonal (checked in the code above), so decoding is multiplication by its transpose. Natural blocks are smooth, so most coordinates for the fine, high-frequency images are small, and quantization turns them into zeros that compress well.
        </p>
        <DctBasisFig />
      </InTheWild>

      <H3>Camera, world and object frames</H3>
      <p>
        Back to the opening question. A scene has a world frame, an object frame glued to the object, and a camera frame glued to the camera. A <Term id="reference-frame">frame</Term> is a basis plus an origin, and one point has a coordinate list in each. Going between frames is a change of basis, plus one extra thing the previous sections did not have: the origins differ, so there is a shift. Using the camera's own orientation as the new basis and its position as the new origin gives a <Term id="rigid-transformation">rigid change of frame</Term>, a rotation <M>R</M> (an orthogonal matrix with <M>{String.raw`R^\top R = I`}</M>) followed by a shift <M>{String.raw`\mathbf{t}`}</M>:
      </p>
      <Math>{String.raw`\mathbf{x}_{\text{cam}} = R\,\mathbf{x}_{\text{world}} + \mathbf{t}`}</Math>
      <p>
        Here is the opening example with numbers. Say <M>{String.raw`R = \begin{bmatrix}0&-1&0\\1&0&0\\0&0&1\end{bmatrix}`}</M> (a quarter turn about the vertical axis) and <M>{String.raw`\mathbf{t} = (-0.1, 0.1, 0.9)`}</M>. The robot's point <M>{String.raw`(0.2, 0, 0.5)`}</M> becomes <M>{String.raw`R(0.2,0,0.5) = (0, 0.2, 0.5)`}</M>, and adding <M>{String.raw`\mathbf{t}`}</M> gives (−0.1, 0.3, 1.4), the camera's list. So the connecting map is this <M>R</M> and <M>{String.raw`\mathbf{t}`}</M>, and it goes from robot to camera: the robot coordinates are the input.
      </p>
      <h4>Derivation: the inverse, and where the camera is</h4>
      <Math>{String.raw`\begin{aligned}
\mathbf{x}_{\text{cam}} - \mathbf{t} &= R\,\mathbf{x}_{\text{world}} &&\text{(undo the shift)}\\
R^\top(\mathbf{x}_{\text{cam}} - \mathbf{t}) &= R^\top R\,\mathbf{x}_{\text{world}} = \mathbf{x}_{\text{world}} &&\text{(undo the rotation: } R^{-1} = R^\top\text{)}\\
\mathbf{x}_{\text{cam}} = \mathbf{0} \;&\Rightarrow\; \mathbf{x}_{\text{world}} = -R^\top\mathbf{t} =: \mathbf{C} &&\text{(the camera is the origin of its own frame)}
\end{aligned}`}</Math>
      <p>
        The camera's position in the world is <M>{String.raw`\mathbf{C} = -R^\top\mathbf{t}`}</M>, not <M>{String.raw`\mathbf{t}`}</M>. In the example, <M>{String.raw`R^\top\mathbf{t} = (0.1, 0.1, 0.9)`}</M>, so <M>{String.raw`\mathbf{C} = (-0.1, -0.1, -0.9)`}</M>, and <M>{String.raw`R\mathbf{C} + \mathbf{t} = (0.1,-0.1,-0.9) + (-0.1,0.1,0.9) = \mathbf{0}`}</M> as promised. The vector <M>{String.raw`\mathbf{t}`}</M> is where the world's origin appears in the camera's frame, which is a different thing.
      </p>
      <Note kind="question" label="Predict first">
        <p>
          In the playground below, the camera's center sits at <M>{String.raw`\mathbf{C} = (3, -3)`}</M>. Will the translation <M>{String.raw`\mathbf{t}`}</M> read in the readout be the same pair? Turn on the "wrong guess" toggle and rotate the camera to see when the guess coincides with the truth.
        </p>
      </Note>
      <p>
        The shift makes the map affine, not linear, but there is a standard trick: append a 1 to the point and put <M>R</M> and <M>{String.raw`\mathbf{t}`}</M> into one bigger matrix. Then frame changes are matrix products, and chains of frames are products of matrices:
      </p>
      <Math>{String.raw`\begin{bmatrix}\mathbf{x}_{\text{cam}}\\1\end{bmatrix} = \underbrace{\begin{bmatrix}R&\mathbf{t}\\ \mathbf{0}^\top&1\end{bmatrix}}_{T}\begin{bmatrix}\mathbf{x}_{\text{world}}\\1\end{bmatrix}`}</Math>
      <p>
        The naming rule that prevents most bugs: write <M>{String.raw`T_{a\leftarrow b}`}</M> for "coordinates in <M>b</M> in, coordinates in <M>a</M> out". Then adjacent labels cancel when you multiply, like units in a physics formula: <M>{String.raw`T_{c\leftarrow o} = T_{c\leftarrow w}\,T_{w\leftarrow o}`}</M> (the <M>w</M>s meet in the middle), and the inverse swaps the labels, <M>{String.raw`T_{w\leftarrow c} = T_{c\leftarrow w}^{-1}`}</M>. The four-step playground below is exactly this rule in 2D, where <M>T</M> is a 3 by 3 matrix. Drag the point and the camera center, turn the frames, and press Step to move from the world list to the object list, the camera list and the chained route.
      </p>
      <FramesPlayground />
      <p>
        Axis conventions are changes of basis too. OpenCV camera axes are x right, y down, z forward. OpenGL camera axes are x right, y up, z backward (the camera looks down negative z). They differ by <M>{String.raw`\operatorname{diag}(1,-1,-1)`}</M>, which flips two axes and is itself a rotation (a half turn about x). ROS publishes body frames with x forward, y left, z up, and camera optical frames with z forward, x right, y down, so converting between them is another fixed matrix.
      </p>
      <Code lang="python" file="frames_in_a_chain.py">{String.raw`
import numpy as np

def rigid(R, t):
    T = np.eye(4)
    T[:3, :3], T[:3, 3] = R, t
    return T

Rz = np.array([[0.0, -1.0, 0.0], [1.0, 0.0, 0.0], [0.0, 0.0, 1.0]])
t = np.array([-0.1, 0.1, 0.9])
T_cam_from_world = rigid(Rz, t)

p_world = np.array([0.2, 0.0, 0.5, 1.0])         # homogeneous point
print("p_cam =", (T_cam_from_world @ p_world)[:3])

C = -Rz.T @ t                                     # camera center in world coordinates
print("C =", C, " maps to", (T_cam_from_world @ np.append(C, 1.0))[:3])
print("wrong guess C = t maps to", (T_cam_from_world @ np.append(t, 1.0))[:3])

# Chain: the labels cancel, cam<-world then world<-obj gives cam<-obj
T_world_from_obj = rigid(np.eye(3), np.array([1.0, 0.0, 0.0]))
T_cam_from_obj = T_cam_from_world @ T_world_from_obj
print("T_cam_from_obj shift:", T_cam_from_obj[:3, 3])
print("T @ inv(T) = I:", np.allclose(T_cam_from_world @ np.linalg.inv(T_cam_from_world), np.eye(4)))

# OpenCV (x right, y down, z forward) to OpenGL (x right, y up, z backward)
flip = np.diag([1.0, -1.0, -1.0])
print("OpenCV (0.5, 0.2, 2) -> OpenGL", flip @ np.array([0.5, 0.2, 2.0]), " det =", np.linalg.det(flip))

# ROS body frame (x forward, y left, z up) to optical frame (z forward, x right, y down)
R_opt_from_body = np.array([[0.0, -1.0, 0.0], [0.0, 0.0, -1.0], [1.0, 0.0, 0.0]])
print("body forward (1,0,0) ->", R_opt_from_body @ np.array([1.0, 0.0, 0.0]), " det =", round(np.linalg.det(R_opt_from_body), 3))

# prints: p_cam = [-0.1  0.3  1.4]
#         C = [-0.1 -0.1 -0.9] maps to [0. 0. 0.]
#         wrong guess C = t maps to [-0.2  0.   1.8]
#         T_cam_from_obj shift: [-0.1  1.1  0.9]
#         T @ inv(T) = I: True
#         OpenCV (0.5, 0.2, 2) -> OpenGL [ 0.5 -0.2 -2. ]  det = 1.0
#         body forward (1,0,0) -> [0. 0. 1.]  det = 1.0
`}</Code>
      <GoesWrong
        title="World-to-camera used as camera-to-world"
        symptom={<>The calibrated camera center lands in the wrong place, the shelf appears behind the camera, and projected points are plausible but off by a rotation.</>}
        cause={<>The calibration gives <M>R</M> and <M>{String.raw`\mathbf{t}`}</M> that map world coordinates to camera coordinates. Reading <M>{String.raw`\mathbf{t}`}</M> as the camera position, or applying <M>R</M> where <M>R^\top</M> was needed, uses the transform in the wrong direction.</>}
        fix={<>Name each transform <code>T_cam_from_world</code>, check that the labels cancel before you multiply, and verify that <M>{String.raw`\mathbf{C} = -R^\top\mathbf{t}`}</M> maps to the origin of the camera frame, as the code above does in one line.</>}
      />
      <InTheWild title="From a calibrated camera to a renderer" field="Vision">
        <p>
          Calibration (see <a href="https://learnopencv.com/geometry-of-image-formation/">this OpenCV-based explainer</a>) gives the extrinsic matrix <M>{String.raw`[R \mid \mathbf{t}]`}</M> from world to camera in OpenCV axes. A renderer that follows the OpenGL convention looks down negative z with y up, so the pose must be multiplied by <M>{String.raw`\operatorname{diag}(1,-1,-1)`}</M> on the camera axes, and often inverted, before it can place a virtual camera. Both steps are the changes of basis above.
        </p>
      </InTheWild>
      <InTheWild title="Robot transform trees" field="Robotics">
        <p>
          The ROS transform library tf2 tracks many coordinate frames (world, base, gripper, head) as a tree with a rigid transform on each edge, over time. To answer "where is this point in the gripper frame", it multiplies and inverts transforms along the path through the tree, which is the <M>{String.raw`T_{a\leftarrow b}`}</M> chain from this section.
        </p>
      </InTheWild>

      <FurtherReading
        items={[
          { title: '3Blue1Brown, Essence of linear algebra, chapter 13: Change of basis', href: 'https://www.3blue1brown.com/lessons/change-of-basis', why: 'The two-grids picture with a friend using different basis vectors, and the matrix and its inverse in both directions.' },
          { title: 'MIT 18.06 Linear Algebra (Spring 2010), Lecture 31: Change of basis; image compression', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-31-change-of-basis-image-compression/', why: 'Strang works out similar matrices and links the idea to image compression, the JPEG story above.' },
          { title: 'REP 103: Standard Units of Measure and Coordinate Conventions (ROS)', href: 'https://www.ros.org/reps/rep-0103.html', why: 'A short, concrete list of the body and camera optical axis conventions robotics code assumes.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>
          Name every transform <code>T_a_from_b</code> and check that the labels cancel before you multiply. Never read <M>{String.raw`\mathbf{t}`}</M> as the camera position: it is <M>{String.raw`-R^\top\mathbf{t}`}</M>. When a result looks right but is rotated, suspect a swapped direction first, and test with a pose whose rotation is not the identity. Prefer <code>np.linalg.solve(B, x)</code> to forming <M>{String.raw`B^{-1}`}</M>, and prefer a basis that is not nearly parallel.
        </p>
      </Note>
      <Checks>
        <Check q={<>The basis <M>B</M> has columns (1, 0) and (1, 1). A vector has B-coordinates (2, 3). What are its standard coordinates, and what quick check would catch you if you had used <M>B^{-1}</M> by mistake?</>}>
          <p>
            <M>{String.raw`B\,(2,3) = 2(1,0) + 3(1,1) = (5, 3)`}</M>. With <M>{String.raw`B^{-1} = \begin{bmatrix}1&-1\\0&1\end{bmatrix}`}</M> you would get <M>{String.raw`(2-3, 3) = (-1, 3)`}</M>. The quick check: B-coordinates (0, 1) must give the second column (1, 1), and the answer must be 2 steps of <M>{String.raw`\mathbf{b}_1`}</M> plus 3 of <M>{String.raw`\mathbf{b}_2`}</M>, which has positive entries here. (−1, 3) fails both.
          </p>
        </Check>
        <Check q={<>You have the matrix <M>A</M> of a map in the standard basis and a basis in which the map is a pure stretch. Which product gives the matrix in the new basis, and what three quantities must it share with <M>A</M>?</>}>
          <p>
            <M>{String.raw`M = B^{-1}AB`}</M>, with the basis vectors as the columns of <M>B</M>. For a pure stretch along the basis vectors <M>M</M> is diagonal with the stretch factors. It shares the determinant, the trace and the eigenvalues with <M>A</M> (and also the rank). For <M>{String.raw`A = \begin{bmatrix}2&1\\1&2\end{bmatrix}`}</M> and the basis (1,1), (1,−1), both have determinant 3, trace 4 and eigenvalues 3 and 1.
          </p>
        </Check>
        <Check q={<>A camera pose is given as <M>{String.raw`[R \mid \mathbf{t}]`}</M> from world to camera. A colleague reads <M>{String.raw`\mathbf{t}`}</M> as the camera position. Where is the camera really, and how would you verify it with one line of code?</>}>
          <p>
            The camera is at <M>{String.raw`\mathbf{C} = -R^\top\mathbf{t}`}</M>, because that is the world point whose camera coordinates are zero. For a quarter turn about z and <M>{String.raw`\mathbf{t} = (1,0,0)`}</M>, <M>{String.raw`\mathbf{C} = (0, 1, 0)`}</M>, not (1, 0, 0). One line: <code>np.allclose(R @ C + t, 0)</code>. It is true for <code>C = -R.T @ t</code> and false for <code>C = t</code>.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
