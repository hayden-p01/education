import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { CharPolyShift } from '../widgets/m10a/CharPolyShift'
import { EigenFinder } from '../widgets/m10a/EigenFinder'
import { EigenbasisStages } from '../widgets/m10a/EigenbasisStages'
import '../styles/m10a.css'

export default function M10aEigenvectors() {
  return (
    <div className="m10a">
      <Refresher>
        <ul>
          <li>From <Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>: the determinant is the area scale, and it is zero exactly when a matrix squashes something flat.</li>
          <li>From <Link to="/course/05a-column-and-null-space#null-space-every-input-that-vanishes">lesson 05A</Link>: the null space is every input a matrix sends to zero, and a nonzero null vector exists only when the matrix is singular.</li>
          <li>From <Link to="/course/09-change-of-basis#same-map-different-matrix">lesson 09</Link>: the same map has a different matrix in each basis, and the matrix in basis <M>{String.raw`P`}</M> is <M>{String.raw`P^{-1} A P`}</M>.</li>
        </ul>
      </Refresher>

      <p>
        Push every vector through the same matrix and almost all of them swing to a new direction. A few do not turn at all: they only get longer, shorter or flipped. Which ones are they, and why would you go looking for them? A fall detector gives a first reason. The pixels of a person&apos;s silhouette form a cloud, and the matrix that describes how that cloud spreads has one special direction along the body. If you know that direction, you know whether the person is upright or lying down. This lesson finds such directions, shows how to compute them for a 2×2 matrix, and then uses them as a new grid in which the matrix becomes simple.
      </p>

      <H3>Directions that do not turn</H3>
      <Note kind="question" label="Predict first">
        <p>For <M>{String.raw`\operatorname{diag}(3, 1)`}</M>, which directions do not turn? Then guess the answer for a shear, for a reflection across the line <M>{String.raw`y = x`}</M>, and for a 90° rotation. The answers come after the widget.</p>
      </Note>
      <p>
        Start by hand with the matrix <M>{String.raw`\operatorname{diag}(3, 1)`}</M>. It sends <M>{String.raw`(1, 0)`}</M> to <M>{String.raw`(3, 0)`}</M>: same direction, three times as long. It sends <M>{String.raw`(0, 1)`}</M> to <M>{String.raw`(0, 1)`}</M>: unchanged. Any other vector, say <M>{String.raw`(1, 1)`}</M>, goes to <M>{String.raw`(3, 1)`}</M>, which points more to the right than where it started. So for this matrix the two coordinate axes are the special directions, with scale factors 3 and 1.
      </p>
      <p>
        Now a matrix that mixes the coordinates, <M>{String.raw`A = \begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}`}</M>. Try the obvious candidates. <M>{String.raw`A(1, 0) = (4, 2)`}</M> and <M>{String.raw`A(0, 1) = (1, 3)`}</M>: both turn. Try <M>{String.raw`(1, 1)`}</M>: the first row gives <M>{String.raw`4 + 1 = 5`}</M> and the second <M>{String.raw`2 + 3 = 5`}</M>, so <M>{String.raw`A(1, 1) = (5, 5) = 5\,(1, 1)`}</M>. The vector did not turn. Try <M>{String.raw`(-1, 2)`}</M>: <M>{String.raw`A(-1, 2) = (-4 + 2,\; -2 + 6) = (-2, 4) = 2\,(-1, 2)`}</M>. Another one, with scale factor 2. I found these by lucky guessing. The next section shows how to find them on purpose.
      </p>
      <p>
        The pattern has a name. An <Term id="eigenvector">eigenvector</Term> of a square matrix <M>{String.raw`A`}</M> is a nonzero vector that <M>{String.raw`A`}</M> only scales. The scale factor is its <Term id="eigenvalue">eigenvalue</Term> <M>{String.raw`\lambda`}</M>. The word comes from the German for &quot;own&quot;: these are the matrix&apos;s own directions.
      </p>
      <Math>{String.raw`A \mathbf{v} = \lambda \mathbf{v}, \qquad \mathbf{v} \ne \mathbf{0}`}</Math>
      <p>
        Two details are worth fixing now. First, if <M>{String.raw`\mathbf{v}`}</M> is an eigenvector, so is every nonzero multiple of it, because scaling both sides of the equation changes nothing. So an eigenvector really names a line through the origin, and any vector on it will do. Second, the zero vector is excluded, since <M>{String.raw`A \mathbf{0} = \lambda \mathbf{0}`}</M> holds for every <M>{String.raw`\lambda`}</M> and says nothing. The eigenvalue itself may be zero. The sign and size of <M>{String.raw`\lambda`}</M> say what the matrix does along the line:
      </p>
      <Table>
        <thead>
          <tr><th>Eigenvalue</th><th>What happens along the eigen line</th></tr>
        </thead>
        <tbody>
          <tr><td><M>{String.raw`\lambda > 1`}</M></td><td>stretched, same side of the origin</td></tr>
          <tr><td><M>{String.raw`0 < \lambda < 1`}</M></td><td>shrunk toward the origin</td></tr>
          <tr><td><M>{String.raw`\lambda = 1`}</M></td><td>every point on the line stays where it is</td></tr>
          <tr><td><M>{String.raw`\lambda < 0`}</M></td><td>flipped through the origin, then scaled by <M>{String.raw`|\lambda|`}</M></td></tr>
          <tr><td><M>{String.raw`\lambda = 0`}</M></td><td>collapsed to the origin: the line lies in the null space</td></tr>
        </tbody>
      </Table>
      <p>
        Now look at it. The widget below pushes a unit vector <M>{String.raw`\mathbf{v}`}</M> (cyan) around the circle and draws <M>{String.raw`A\mathbf{v}`}</M> (magenta) next to it. The magenta tip traces the ellipse that the whole circle becomes. The lower plot shows the 2D cross product <M>{String.raw`\mathbf{v} \times A\mathbf{v}`}</M>, which is zero exactly when the two arrows are parallel. Sweep the angle, watch the curve, and stop where it crosses zero. When the arrow turns green, <M>{String.raw`A\mathbf{v}`}</M> lies on the line of <M>{String.raw`\mathbf{v}`}</M>. The readout then gives <M>{String.raw`\lambda`}</M>.
      </p>
      <EigenFinder />
      <p>
        Do four things. With the example matrix, find the two crossings and read 5.00 and 2.00; switch on &quot;Reveal the eigen lines&quot; to check. Pick the diagonal matrix and see the axes light up. Pick the shear: there is only one eigen line, the horizontal one, and the curve touches zero without crossing it. Pick the reflection: the lines at 45° and 135° have <M>{String.raw`\lambda = +1`}</M> and <M>{String.raw`\lambda = -1`}</M>, the second one a flip. Finally pick the rotation and look at the curve: it sits at the constant value 1, since <M>{String.raw`A\mathbf{v}`}</M> is always a quarter turn from <M>{String.raw`\mathbf{v}`}</M>. A rotation has no real eigenvector. It is not broken: its eigenvalues are complex, and <Link to="/course/10b-eigenvalues-in-action#complex-eigenvalues-are-rotations">lesson 10B</Link> shows that this is how a computer says &quot;this map rotates&quot;.
      </p>
      <p>
        The next block repeats the experiment without a picture. It sweeps 3601 angles, finds where the cross product changes sign, and compares those directions with <code>np.linalg.eig</code>. Note the last detail: depending on the NumPy version, <code>eig</code> may hand back a complex dtype even when every imaginary part is zero, so the code converts with <code>np.real_if_close</code> before using the result.
      </p>
      <Code lang="python" file="brute_force_eig.py">{String.raw`
import numpy as np

A = np.array([[4.0, 1.0],
              [2.0, 3.0]])

# sweep the angle of a unit vector v and compute the 2D cross product v x (A v)
theta = np.linspace(0, 2 * np.pi, 3601)               # shape (3601,)
V = np.stack([np.cos(theta), np.sin(theta)])          # shape (2, 3601): one unit vector per column
AV = A @ V                                            # shape (2, 3601)
cross = V[0] * AV[1] - V[1] * AV[0]                   # zero when Av is parallel to v
print("shapes", V.shape, AV.shape, cross.shape)

# zero crossings: where the sign changes between neighbouring angles
idx = np.where(np.sign(cross[:-1]) * np.sign(cross[1:]) < 0)[0]
found = np.degrees(theta[idx]) % 180                  # fold v and -v together
print("brute force directions (deg, mod 180):", np.unique(np.round(found, 1)))

lam, P = np.linalg.eig(A)
lam, P = np.real_if_close(lam), np.real_if_close(P)   # eig may return complex dtype with zero imaginary part
print('dtypes', lam.dtype, P.dtype)
dirs = np.degrees(np.arctan2(P[1], P[0])) % 180
print("np.linalg.eig directions (deg):       ", np.sort(np.round(dirs, 1)))
print("eigenvalues:", lam)
# the stretch factor along a found direction is |Av| (sign: + if Av points the same way as v)
k = idx[0]
print("lambda from the sweep:", round(float(np.sign(V[:, k] @ AV[:, k]) * np.linalg.norm(AV[:, k])), 2))
`}</Code>
      <p>
        Both methods agree on 45° and about 116.6°, which is the direction of <M>{String.raw`(-1, 2)`}</M>; the sweep only resolves it to its 0.1° grid. The brute force check is slow and only works in 2D, but it shows what <code>eig</code> is promising: the directions where the matrix does not turn a vector.
      </p>
      <h4>Running example: fall detection</h4>
      <p>
        Take the silhouette pixels of a person as points <M>{String.raw`(x, y)`}</M>, subtract their mean, and summarize the spread with the 2×2 matrix <M>{String.raw`C`}</M> of how <M>{String.raw`x`}</M> and <M>{String.raw`y`}</M> vary together (the covariance matrix; <Link to="/course/11-symmetric-matrices#covariance-matrices-and-their-square-roots">lesson 11</Link> builds it properly). Suppose <M>{String.raw`C = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}`}</M>. Then <M>{String.raw`C(1, 1) = (3, 3) = 3\,(1, 1)`}</M> and <M>{String.raw`C(1, -1) = (1, -1)`}</M>. The cloud is long along the 45° line (eigenvalue 3) and short across it (eigenvalue 1). A standing person gives an eigen line near vertical, a fallen one gives a line near horizontal, and the angle of the long eigenvector is a single feature that tells them apart.
      </p>

      <H3>Finding them: det(A − λI) = 0</H3>
      <p>
        Guessing found two eigenvectors of a 2×2 matrix. How do we find them when guessing fails? The trick is to treat the unknown <M>{String.raw`\lambda`}</M> as a knob. Take the matrix <M>{String.raw`A - \lambda I`}</M>, which subtracts <M>{String.raw`\lambda`}</M> from each diagonal entry. For most values of the knob this matrix is perfectly healthy: it sends the unit square to a parallelogram with positive or negative area. At a few special values it squashes the plane flat, and a squashed plane has a nonzero vector that is sent to zero. That vector is exactly an eigenvector. Slide <M>{String.raw`\lambda`}</M> in the widget below and watch the parallelogram thin out as the cursor on the lower plot approaches a green ring.
      </p>
      <CharPolyShift />
      <h4>Derivation: why det(A − λI) = 0</h4>
      <Math>{String.raw`A\mathbf{v} = \lambda \mathbf{v} \;\Longleftrightarrow\; A\mathbf{v} - \lambda I \mathbf{v} = \mathbf{0} \;\Longleftrightarrow\; (A - \lambda I)\,\mathbf{v} = \mathbf{0}`}</Math>
      <p>The first step moves everything to one side and writes <M>{String.raw`\lambda \mathbf{v}`}</M> as <M>{String.raw`\lambda I \mathbf{v}`}</M>, so that <M>{String.raw`\mathbf{v}`}</M> can be factored out. The second step is a plain factorization.</p>
      <Math>{String.raw`\mathbf{v} \ne \mathbf{0} \text{ and } (A - \lambda I)\mathbf{v} = \mathbf{0} \;\Longrightarrow\; N(A - \lambda I) \ne \{\mathbf{0}\}`}</Math>
      <p>The equation says the nonzero vector <M>{String.raw`\mathbf{v}`}</M> lies in the null space of <M>{String.raw`A - \lambda I`}</M> (<Link to="/course/05a-column-and-null-space#null-space-every-input-that-vanishes">lesson 05A</Link>). So that null space is bigger than just the zero vector.</p>
      <Math>{String.raw`A - \lambda I \text{ squashes a nonzero vector to } \mathbf{0} \;\Longrightarrow\; A - \lambda I \text{ is singular} \;\Longrightarrow\; \det(A - \lambda I) = 0`}</Math>
      <p>A matrix that sends a nonzero vector to zero cannot be undone, so it is singular, and its determinant is zero (<Link to="/course/03-determinant#zero-means-squashed">lesson 03</Link>). The insight: eigenvalues are the shifts that make the matrix lose a dimension. The same argument runs backwards, so every root of <M>{String.raw`\det(A - \lambda I)`}</M> is an eigenvalue.</p>
      <p>
        Now do it for <M>{String.raw`A = \begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}`}</M>, step by step. Subtract <M>{String.raw`\lambda`}</M> from the diagonal and take the determinant:
      </p>
      <Math>{String.raw`\det\begin{bmatrix} 4 - \lambda & 1 \\ 2 & 3 - \lambda \end{bmatrix} = (4 - \lambda)(3 - \lambda) - 2 = \lambda^{2} - 7\lambda + 10 = (\lambda - 5)(\lambda - 2)`}</Math>
      <p>
        The roots are 5 and 2, the same numbers the widget&apos;s green rings sit at. That expression is the <Term id="characteristic-polynomial">characteristic polynomial</Term> of <M>{String.raw`A`}</M>. For each root, find the eigenvector as a null vector of <M>{String.raw`A - \lambda I`}</M>. For <M>{String.raw`\lambda = 5`}</M>:
      </p>
      <Math>{String.raw`\begin{bmatrix} -1 & 1 \\ 2 & -2 \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix} = \mathbf{0} \;\Longrightarrow\; -x + y = 0 \;\Longrightarrow\; \mathbf{v}_1 = \begin{bmatrix} 1 \\ 1 \end{bmatrix}`}</Math>
      <p>
        The second row says the same thing (it is twice the first, negated), which is what singular means. For <M>{String.raw`\lambda = 2`}</M>, the matrix is <M>{String.raw`\begin{bmatrix} 2 & 1 \\ 2 & 1 \end{bmatrix}`}</M>, so <M>{String.raw`2x + y = 0`}</M> and <M>{String.raw`\mathbf{v}_2 = (-1, 2)`}</M>; <M>{String.raw`(1, -2)`}</M> is equally good. Both match what guessing gave.
      </p>
      <p>
        <b>Result.</b> For any 2×2 matrix with entries <M>{String.raw`a, b, c, d`}</M> the expansion of the determinant is
      </p>
      <Math>{String.raw`\det(A - \lambda I) = \lambda^{2} - \operatorname{tr}(A)\,\lambda + \det(A) = 0, \qquad \operatorname{tr}(A) = a + d`}</Math>
      <p>
        <b>Intuition.</b> The <Term id="trace">trace</Term> is the sum of the diagonal entries. A quadratic whose roots are <M>{String.raw`\lambda_1, \lambda_2`}</M> is <M>{String.raw`\lambda^{2} - (\lambda_1 + \lambda_2)\lambda + \lambda_1\lambda_2`}</M>, so the eigenvalues add up to the trace and multiply to the determinant. Check with the example: <M>{String.raw`5 + 2 = 7 = 4 + 3`}</M> and <M>{String.raw`5 \cdot 2 = 10 = 12 - 2`}</M>. The second fact is the area picture of lesson 03: along the two eigen lines the matrix is a pure stretch by <M>{String.raw`\lambda_1`}</M> and <M>{String.raw`\lambda_2`}</M>, so a patch of area 1 becomes a patch of area <M>{String.raw`\lambda_1 \lambda_2`}</M>. Only the diagonal entries and the determinant are needed, so the roots come straight from the quadratic formula, <M>{String.raw`\lambda = \tfrac{\operatorname{tr}}{2} \pm \sqrt{(\tfrac{\operatorname{tr}}{2})^{2} - \det}`}</M>. When the number under the root is negative there is no real eigenvalue. The 90° rotation has trace 0 and determinant 1, so <M>{String.raw`\lambda^{2} + 1 = 0`}</M>: pick it in the widget and see that the curve never reaches zero.
      </p>
      <p>
        The covariance matrix from the fall detector works the same way. <M>{String.raw`C = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}`}</M> has trace 4 and determinant 3, so <M>{String.raw`\lambda^{2} - 4\lambda + 3 = (\lambda - 3)(\lambda - 1)`}</M>, giving 3 and 1, as we saw by hand. No guessing was needed.
      </p>
      <Note kind="warn" label="An honest caveat">
        <p>The characteristic polynomial is a teaching tool for small matrices. A matrix of size <M>{String.raw`n`}</M> gives a polynomial of degree <M>{String.raw`n`}</M>, and for degree 5 and up there is no general formula for its roots. Software never builds the polynomial. <code>np.linalg.eig</code> calls the LAPACK routine <code>geev</code>, which finds eigenvalues by an iterative method instead. What the polynomial gives you is the meaning: eigenvalues are where <M>{String.raw`A - \lambda I`}</M> becomes singular.</p>
      </Note>
      <p>
        The code below checks every claim of this section on one matrix: the eigenvalues sum to the trace, they multiply to the determinant, the coefficients of the characteristic polynomial are <M>{String.raw`1, -\operatorname{tr}, \det`}</M>, and <M>{String.raw`(A - \lambda I)\mathbf{v}`}</M> is zero up to round-off for each eigenpair.
      </p>
      <Code lang="python" file="trace_det_nullspace.py">{String.raw`
import numpy as np

A = np.array([[1.0, 2.0],
              [3.0, 4.0]])                    # float64, shape (2, 2)
lam, V = np.linalg.eig(A)                             # lam: (2,), V: (2, 2) with eigenvectors as columns
lam, V = np.real_if_close(lam), np.real_if_close(V)   # drop a zero imaginary part if eig returned complex dtype
print("A =\n", A.round(3))
print("eigenvalues", lam.round(4), "dtype", lam.dtype)
print("sum  =", lam.sum().round(6), " trace =", np.trace(A).round(6))
print("prod =", lam.prod().round(6), " det   =", np.linalg.det(A).round(6))

I = np.eye(2)
for i in range(2):
    v = V[:, i]
    r = (A - lam[i] * I) @ v                          # null-space check: A - lambda I kills v
    print(f"pair {i}: lambda={lam[i]:.4f}  |(A - lam I) v| = {np.linalg.norm(r):.1e}  |A v - lam v| = {np.linalg.norm(A @ v - lam[i] * v):.1e}")

# the characteristic polynomial coefficients are 1, -trace, det
print("np.poly(A) =", np.poly(A).round(6), " expected 1,", -np.trace(A), ",", np.linalg.det(A).round(6))
`}</Code>
      <p>
        Every residual is at the level of floating-point round-off, about <M>{String.raw`10^{-16}`}</M>. That is the test to trust: an eigenpair is correct when <M>{String.raw`A\mathbf{v} - \lambda\mathbf{v}`}</M> is tiny, not when the numbers look plausible.
      </p>

      <H3>Diagonalization: the best basis</H3>
      <p>
        Suppose we draw a new grid whose two axes run along the eigenvectors. What does the matrix do in that grid? Work it out for <M>{String.raw`A`}</M> and the point <M>{String.raw`\mathbf{p} = (1, 0.5)`}</M> by hand. The direct answer is <M>{String.raw`A\mathbf{p} = (4 + 0.5,\; 2 + 1.5) = (4.5, 3.5)`}</M>. Now do it through the eigenvectors, in three steps.
      </p>
      <ol>
        <li><b>Convert to eigen coordinates.</b> Write <M>{String.raw`\mathbf{p} = c_1\mathbf{v}_1 + c_2\mathbf{v}_2`}</M> with <M>{String.raw`\mathbf{v}_1 = (1, 1)`}</M> and <M>{String.raw`\mathbf{v}_2 = (-1, 2)`}</M>. The equations <M>{String.raw`c_1 - c_2 = 1`}</M> and <M>{String.raw`c_1 + 2c_2 = 0.5`}</M> give <M>{String.raw`c_2 = -\tfrac{1}{6}`}</M> and <M>{String.raw`c_1 = \tfrac{5}{6}`}</M>.</li>
        <li><b>Scale each coordinate by its eigenvalue.</b> There is no mixing: <M>{String.raw`5 \cdot \tfrac{5}{6} = \tfrac{25}{6}`}</M> and <M>{String.raw`2 \cdot (-\tfrac{1}{6}) = -\tfrac{1}{3}`}</M>.</li>
        <li><b>Convert back.</b> <M>{String.raw`\tfrac{25}{6}(1, 1) - \tfrac{1}{3}(-1, 2) = (\tfrac{25}{6} + \tfrac{2}{6},\; \tfrac{25}{6} - \tfrac{4}{6}) = (4.5, 3.5)`}</M>.</li>
      </ol>
      <p>
        Same answer. In the eigen grid the matrix is a pure stretch of each axis, one by 5 and one by 2. Written as three matrices, step 1 is multiplication by <M>{String.raw`P^{-1}`}</M>, where the columns of <M>{String.raw`P`}</M> are the eigenvectors, step 2 is the diagonal matrix <M>{String.raw`D`}</M> of eigenvalues, and step 3 is multiplication by <M>{String.raw`P`}</M>. This is <Term id="diagonalization">diagonalization</Term>, and the grid it uses is an <Term id="eigenbasis">eigenbasis</Term>.
      </p>
      <Math>{String.raw`A = P D P^{-1}, \qquad P = \begin{bmatrix} 1 & -1 \\ 1 & 2 \end{bmatrix}, \quad D = \begin{bmatrix} 5 & 0 \\ 0 & 2 \end{bmatrix}, \quad P^{-1} = \tfrac{1}{3}\begin{bmatrix} 2 & 1 \\ -1 & 1 \end{bmatrix}`}</Math>
      <p>
        <b>Result.</b> If <M>{String.raw`A`}</M> has <M>{String.raw`n`}</M> independent eigenvectors, then <M>{String.raw`A = P D P^{-1}`}</M>. <b>Intuition.</b> The matrix equation <M>{String.raw`AP = PD`}</M> is just <M>{String.raw`A\mathbf{v}_i = \lambda_i\mathbf{v}_i`}</M> written for all columns at once, and <M>{String.raw`P`}</M> must be invertible to move it to the other side. This is also the lesson 09 statement <M>{String.raw`D = P^{-1} A P`}</M>: the matrix of the same map in the eigenbasis, which is the simplest matrix this map has in any basis.
      </p>
      <p>
        Run it. The widget draws the plane at each stage: a standard grid (or the eigen grid, with the toggle), the two eigen lines, your point <M>{String.raw`\mathbf{p}`}</M>, and where it currently sits. Press Step three times, or drag the Stage slider. Stage 0 to 1 shows the plane in eigen coordinates, where the eigen lines have become the axes. Stage 1 to 2 stretches those axes by 5 and 2. Stage 2 to 3 converts back, and the point lands on <M>{String.raw`A\mathbf{p}`}</M>. The readout matches the hand numbers above.
      </p>
      <EigenbasisStages />
      <p>
        Turn on &quot;Draw the eigen grid&quot; and compare. In the standard grid the final picture is a tilted, sheared grid: <M>{String.raw`A`}</M> mixes the coordinates. In the eigen grid the cells of the final picture are still parallelograms aligned with the same two lines, just stretched. Then pick the shear: it has only one eigen line, so there is no second axis to build a grid from, and the widget can only morph straight to <M>{String.raw`A`}</M>. That is the condition in the result. Distinct eigenvalues always give independent eigenvectors, so a matrix with <M>{String.raw`n`}</M> different eigenvalues is safe. Repeated eigenvalues may or may not leave enough eigenvectors; <Link to="/course/10b-eigenvalues-in-action#when-it-fails-defective-matrices">lesson 10B</Link> shows what happens when they do not.
      </p>
      <p>
        The payoff is that anything you do to <M>{String.raw`A`}</M> acts directly on the eigenvalues, while the eigenvectors stay put. If <M>{String.raw`A\mathbf{v} = 5\mathbf{v}`}</M>, then <M>{String.raw`A^2\mathbf{v} = A(5\mathbf{v}) = 25\mathbf{v}`}</M>, and so on.
      </p>
      <Table>
        <thead>
          <tr><th>Matrix</th><th>Eigenvalues for the example</th><th>Why no new work is needed</th></tr>
        </thead>
        <tbody>
          <tr><td><M>{String.raw`A`}</M></td><td className="num">5, 2</td><td>the definition</td></tr>
          <tr><td><M>{String.raw`A^{2}`}</M></td><td className="num">25, 4</td><td><M>{String.raw`A(A\mathbf{v}) = A(\lambda\mathbf{v}) = \lambda^{2}\mathbf{v}`}</M></td></tr>
          <tr><td><M>{String.raw`A - 2I`}</M></td><td className="num">3, 0</td><td><M>{String.raw`(A - 2I)\mathbf{v} = \lambda\mathbf{v} - 2\mathbf{v}`}</M></td></tr>
          <tr><td><M>{String.raw`A^{-1}`}</M></td><td className="num">1/5, 1/2</td><td>apply <M>{String.raw`A^{-1}`}</M> to <M>{String.raw`A\mathbf{v} = \lambda\mathbf{v}`}</M> to get <M>{String.raw`\mathbf{v} = \lambda A^{-1}\mathbf{v}`}</M></td></tr>
        </tbody>
      </Table>
      <p>
        The same idea gives <M>{String.raw`A^k = P D^k P^{-1}`}</M>, where raising a diagonal matrix to a power means raising each eigenvalue to it. <Link to="/course/10b-eigenvalues-in-action#powers-and-dynamics">Lesson 10B</Link> uses that for repeated application, from Markov chains to PageRank. The code below rebuilds <M>{String.raw`A`}</M> from its eigenpairs, shows that <M>{String.raw`P^{-1}AP`}</M> is diagonal, and confirms the table.
      </p>
      <Code lang="python" file="rebuild_from_eigenpairs.py">{String.raw`
import numpy as np

A = np.array([[4.0, 1.0],
              [2.0, 3.0]])
lam, P = np.linalg.eig(A)                             # P: (2, 2), columns are unit eigenvectors
lam, P = np.real_if_close(lam), np.real_if_close(P)
D = np.diag(lam)
print("lam", lam, " P shape", P.shape)

rebuilt = P @ D @ np.linalg.inv(P)
print("max |A - P D P^-1| =", np.abs(A - rebuilt).max())
print("P^-1 A P =\n", (np.linalg.inv(P) @ A @ P).round(12))   # diagonal: the map in the eigenbasis

# no new work for functions of A: same eigenvectors, transformed eigenvalues
for name, M, expect in [("A^2", A @ A, lam**2), ("A - 2I", A - 2 * np.eye(2), lam - 2), ("A^-1", np.linalg.inv(A), 1 / lam)]:
    w = np.real_if_close(np.linalg.eigvals(M))
    print(f"{name:7s} eigenvalues", np.sort(w).round(4), " predicted", np.sort(expect).round(4))
    print("        same eigenvector still works:", np.allclose(M @ P[:, 0], expect[0] * P[:, 0]))
`}</Code>
      <p>
        The rebuild error is about <M>{String.raw`10^{-16}`}</M>, <M>{String.raw`P^{-1}AP`}</M> is <M>{String.raw`\operatorname{diag}(5, 2)`}</M> (the <code>-0.</code> is a signed zero and harmless), and the eigenvalues of <M>{String.raw`A^2`}</M>, <M>{String.raw`A - 2I`}</M> and <M>{String.raw`A^{-1}`}</M> match the table.
      </p>
      <InTheWild title="Spectral clustering and normalized cuts" field="Vision">
        <p>
          Shi and Malik (IEEE TPAMI, 2000) segment an image by treating pixels as the nodes of a graph, with edge weights that say how similar neighbouring pixels are. The best way to cut the graph into two groups, measured by their normalized cut, is found from an eigenvector: the one for the second smallest eigenvalue of <M>{String.raw`(D - W)\mathbf{y} = \lambda D\mathbf{y}`}</M>, where <M>{String.raw`W`}</M> holds the edge weights and <M>{String.raw`D`}</M> is the diagonal matrix of their row sums. The signs of the entries of that eigenvector tell which pixels go to which side. The idea reappears as spectral clustering for general data. <Link to="/course/11-symmetric-matrices#why-symmetric-matrices-are-special">Lesson 11</Link> explains why matrices of this kind have such well-behaved eigenvectors.
        </p>
      </InTheWild>
      <GoesWrong
        title="Eigenvector signs and order change between calls"
        symptom={<>A feature built from the first eigenvector flips sign from one frame to the next, or the eigenvalues come back in a different order after a small change to the data or the library call, and a downstream classifier sees jumps.</>}
        cause={<>An eigenvector is only defined up to scale, so <code>v</code> and <code>-v</code> are both correct. The <code>np.linalg.eig</code> documentation also says the eigenvalues are &quot;not necessarily ordered&quot;, so the order may differ between matrices and between library versions.</>}
        fix={<>Sort by eigenvalue yourself, fix the sign by a rule (for example make the largest-magnitude entry positive, or choose the sign whose dot product with the previous frame&apos;s vector is positive), and compare eigenvectors by <code>abs(v1 @ v2)</code>, never by value.</>}
      />
      <GoesWrong
        title="Taking .real of a complex result"
        symptom={<>A rotation-like transform gives eigenvalues that are all zero, or a rotation angle that is always 0, after <code>np.linalg.eig(...)[0].real</code>. Elsewhere, code that expects floats receives a complex dtype and fails in a later step.</>}
        cause={<><code>eig</code> returns complex numbers when a real matrix has no real eigenvalues, as for a rotation, and in some NumPy versions it returns a complex dtype even when all imaginary parts are zero. Calling <code>.real</code> blindly discards the part that carries the answer.</>}
        fix={<>Test <code>np.allclose(w.imag, 0)</code> first. If it is true, use <code>np.real_if_close</code>. If not, treat the eigenvalues as complex (<Link to="/course/10b-eigenvalues-in-action#complex-eigenvalues-are-rotations">lesson 10B</Link>) and do not drop the imaginary part.</>}
      />
      <Code lang="python" file="eig_pitfalls.py">{String.raw`
import numpy as np

A = np.array([[2.0, 1.0, 0.0],
              [1.0, 3.0, 1.0],
              [0.0, 1.0, 4.0]])
lam, V = np.linalg.eig(A)
lam, V = np.real_if_close(lam), np.real_if_close(V)
print("eig order, 3x3:", lam.round(4))
print("eig order, 2x2:", np.real_if_close(np.linalg.eigvals(np.array([[4.0, 1.0], [2.0, 3.0]]))), "(no promised order)")

# canonical form: sort by eigenvalue, then fix each sign by a rule
order = np.argsort(lam)[::-1]
lam, V = lam[order], V[:, order]
for j in range(V.shape[1]):
    k = np.argmax(np.abs(V[:, j]))
    V[:, j] *= np.sign(V[k, j])                       # largest-magnitude entry is positive
print("sorted:", lam.round(4))
print("v1 =", V[:, 0].round(4))
print("-v1 is just as valid, residual:", np.linalg.norm(A @ (-V[:, 0]) - lam[0] * (-V[:, 0])).round(12))

# a tiny data change must not flip the feature: compare by |v1 . v2|, not by the values
rng = np.random.default_rng(1)
B = A + 1e-3 * rng.normal(size=A.shape)
B = (B + B.T) / 2
lamB, VB = np.linalg.eig(B)
lamB, VB = np.real_if_close(lamB), np.real_if_close(VB)
vB = VB[:, np.argmax(lamB)]
print("alignment |v1 . v1'| =", abs(V[:, 0] @ vB).round(6), " signed dot =", (V[:, 0] @ vB).round(6))

# rotation: eig returns complex numbers, and taking .real silently throws the rotation away
R = np.array([[0.0, -1.0], [1.0, 0.0]])
w, _ = np.linalg.eig(R)
print("rotation eigenvalues:", w, w.dtype, " .real ->", w.real)
print("safe check: np.allclose(w.imag, 0) is", np.allclose(w.imag, 0))
`}</Code>
      <p>
        The 3×3 matrix and the 2×2 matrix come back in opposite orders, <M>{String.raw`-\mathbf{v}_1`}</M> passes the residual check as well as <M>{String.raw`\mathbf{v}_1`}</M>, and the rotation&apos;s eigenvalues are <M>{String.raw`\pm i`}</M>, which <code>.real</code> would turn into two zeros.
      </p>

      <FurtherReading
        items={[
          { title: 'MIT 18.06 Linear Algebra (Spring 2010), Lecture 21: Eigenvalues and eigenvectors, Gilbert Strang', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-21-eigenvalues-and-eigenvectors/', why: 'A hand-worked 2×2 and 3×3 walk through the characteristic polynomial, the same route as this lesson.' },
          { title: 'MIT 18.06 Linear Algebra (Spring 2010), Lecture 22: Diagonalization and powers of A, Gilbert Strang', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-22-diagonalization-and-powers-of-a/', why: 'The A = PDP⁻¹ factorization and why it makes powers easy, with worked examples.' },
          { title: 'Essence of linear algebra, chapter 14: Eigenvectors and eigenvalues, 3Blue1Brown (2016)', href: 'https://www.3blue1brown.com/lessons/eigenvalues', why: 'The picture of vectors that stay on their own line, drawn before any formula.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>Do not solve a characteristic polynomial in code. Call <code>np.linalg.eig</code> (or <code>np.linalg.eigh</code> for symmetric matrices), then check <code>A @ v - lam * v</code>: an eigenpair is trustworthy only if that residual is near 1e-15 times the size of <code>A</code>. Sort the eigenvalues and fix the sign of each eigenvector yourself before using them as features, and test <code>w.imag</code> before dropping it. When you need <code>A</code> applied many times, diagonalize once.</p>
      </Note>

      <Checks>
        <Check q={<>A matrix has eigenvalue 3 with eigenvector <M>{String.raw`\mathbf{v}`}</M>. What are the eigenvalue and eigenvector of <M>{String.raw`A^{2}`}</M>, of <M>{String.raw`A - 2I`}</M> and of <M>{String.raw`A^{-1}`}</M>, and why does no new work have to be done?</>}>
          <p>The same <M>{String.raw`\mathbf{v}`}</M> is an eigenvector of all three. <M>{String.raw`A^2\mathbf{v} = A(3\mathbf{v}) = 9\mathbf{v}`}</M>, so the eigenvalue is 9. <M>{String.raw`(A - 2I)\mathbf{v} = 3\mathbf{v} - 2\mathbf{v} = 1\cdot\mathbf{v}`}</M>, so the eigenvalue is 1. Applying <M>{String.raw`A^{-1}`}</M> to <M>{String.raw`A\mathbf{v} = 3\mathbf{v}`}</M> gives <M>{String.raw`\mathbf{v} = 3A^{-1}\mathbf{v}`}</M>, so the eigenvalue is 1/3 (and 3 cannot be 0, so <M>{String.raw`A^{-1}`}</M> exists along this line). No new work is needed because each of these matrices is built from <M>{String.raw`A`}</M> and <M>{String.raw`I`}</M>, and both act on <M>{String.raw`\mathbf{v}`}</M> by plain scaling.</p>
        </Check>
        <Check q={<>A 2×2 matrix has trace 5 and determinant 6. What are its eigenvalues, and what area scale does it apply to the unit square?</>}>
          <p>The characteristic polynomial is <M>{String.raw`\lambda^{2} - 5\lambda + 6 = (\lambda - 2)(\lambda - 3)`}</M>, so the eigenvalues are 2 and 3. They add to 5 and multiply to 6. The area scale is the determinant, 6, and it is positive, so orientation is kept: the unit square becomes a parallelogram of area 6, and along the eigen lines it is stretched by 2 and by 3.</p>
        </Check>
        <Check q={<>A 90° rotation matrix has no real eigenvector. What does the eigen-direction finder show for it, and what does that say about diagonalizing it over the real numbers?</>}>
          <p>The finder shows <M>{String.raw`A\mathbf{v}`}</M> always a quarter turn from <M>{String.raw`\mathbf{v}`}</M>, and the curve of <M>{String.raw`\mathbf{v} \times A\mathbf{v}`}</M> stays at the constant 1, never crossing zero. Algebraically, trace 0 and determinant 1 give <M>{String.raw`\lambda^{2} + 1 = 0`}</M>, which has no real root. With no real eigenvector there is no real eigenbasis, so <M>{String.raw`P`}</M> and <M>{String.raw`D`}</M> would have to be complex. Over the real numbers the rotation cannot be diagonalized, and <Link to="/course/10b-eigenvalues-in-action#complex-eigenvalues-are-rotations">lesson 10B</Link> shows what the eigenvalues <M>{String.raw`\pm i`}</M> still tell us.</p>
        </Check>
      </Checks>
    </div>
  )
}
