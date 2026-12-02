import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { RayleighDeflate } from '../widgets/a2/RayleighDeflate'
import { SvdFromAtA } from '../widgets/a2/SvdFromAtA'
import { TryToBeat } from '../widgets/a2/TryToBeat'
import '../styles/a2.css'

const row = (paper: ReactNode, lesson: ReactNode, meaning: ReactNode): [ReactNode, ReactNode, ReactNode] => [paper, lesson, meaning]

export default function A2WhySpectralAndSvd() {
  return (
    <div className="a2">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/11-symmetric-matrices#the-spectral-theorem-rotate-scale-rotate-back">lesson 11</Link>: a symmetric matrix <M>{String.raw`S`}</M> has real eigenvalues and orthogonal eigenvectors, <M>{String.raw`S = Q \Lambda Q^\top`}</M>. This lesson shows why.
          </li>
          <li>
            From <Link to="/course/12a-svd#where-the-svd-comes-from">lesson 12A</Link>: <M>{String.raw`A = U \Sigma V^\top`}</M>, and the right singular vectors are eigenvectors of <M>{String.raw`A^\top A`}</M>. 12A derives that; here we go one level down.
          </li>
          <li>
            From <Link to="/course/12b-using-the-svd#low-rank-the-eckart-young-theorem">lesson 12B</Link>: truncating the SVD gives the best low-rank approximation. This lesson shows why no other matrix can beat it.
          </li>
        </ul>
      </Refresher>

      <p>
        A paper on compressing the feature matrix of a shelf-counting model says &ldquo;by the spectral theorem we may assume the covariance is diagonal&rdquo; and moves on to the next line. You have used the spectral theorem, the SVD and the best low-rank approximation for several lessons as facts. Why is a symmetric matrix always diagonalizable with orthogonal eigenvectors, why does every matrix have an SVD, and why is truncating the SVD the best you can do? All three answers turn out to be one idea used three times: ask for the direction where something is largest, and see what the answer must look like. By the end you can read those one-line citations as proofs you could reconstruct, and you can read the 1936 paper that started the low-rank story.
      </p>

      <H3>Reading a proof as an engineer</H3>
      <p>
        You do not need to verify every line of a proof to use a theorem well. You need three things: what is <b>assumed</b> (the hypotheses), what is <b>claimed</b> (the conclusion, in plain words), and the <b>one trick</b> that connects them. Most proofs in linear algebra have a single move and a lot of bookkeeping around it. If you can name the move, and say what would break if each hypothesis were dropped, you have read the proof in the way an engineer needs.
      </p>
      <p>
        Two habits make this fast. First, test the claim on a 2×2 example before reading on, so that every symbol has a number behind it. Second, ask of each hypothesis where the proof uses it. A hypothesis that is never used is a sign of a slip or a stronger theorem. A hypothesis that is used exactly once tells you which line to check when the theorem fails in practice. The table fills this in for the spectral theorem as a model, and sketches the same rows for the other two results of this lesson.
      </p>
      <Table label="Proof reading checklist">
        <thead>
          <tr>
            <th>Question</th>
            <th>Spectral theorem</th>
            <th>SVD</th>
            <th>Eckart-Young</th>
          </tr>
        </thead>
        <tbody className="a2-check">
          <tr>
            <th scope="row">Assumed</th>
            <td>
              <M>{String.raw`S`}</M> real with <M>{String.raw`S = S^\top`}</M>
            </td>
            <td>Any real <M>{String.raw`m \times n`}</M> matrix</td>
            <td>The SVD of <M>{String.raw`A`}</M>; a competitor <M>{String.raw`B`}</M> of rank at most <M>{String.raw`k`}</M></td>
          </tr>
          <tr>
            <th scope="row">Claimed</th>
            <td>An orthonormal basis of eigenvectors, real eigenvalues</td>
            <td>
              <M>{String.raw`A = U\Sigma V^\top`}</M> with orthonormal columns in <M>{String.raw`U`}</M> and <M>{String.raw`V`}</M>
            </td>
            <td>
              <M>{String.raw`\lVert A - B \rVert_2 \ge \sigma_{k+1}`}</M> for every such <M>{String.raw`B`}</M>
            </td>
          </tr>
          <tr>
            <th scope="row">The one trick</th>
            <td>
              A maximum of <M>{String.raw`\mathbf{x}^\top S\mathbf{x}`}</M> on the unit sphere exists and is an eigenvector
            </td>
            <td>
              Apply the spectral theorem to <M>{String.raw`A^\top A`}</M>, which is symmetric
            </td>
            <td>A dimension count forces a null vector of <M>{String.raw`B`}</M> into the top singular subspace</td>
          </tr>
          <tr>
            <th scope="row">Where each hypothesis is used</th>
            <td>
              Symmetry: in the derivative <M>{String.raw`2\mathbf{w}^\top S\mathbf{v}`}</M>, and to show the perpendicular complement stays invariant. Real: a maximum needs real numbers to compare.
            </td>
            <td>
              <M>{String.raw`A^\top A`}</M> is symmetric for any <M>{String.raw`A`}</M>, so nothing is needed
            </td>
            <td>
              Rank at most <M>{String.raw`k`}</M>: that is what gives <M>{String.raw`B`}</M> a big null space
            </td>
          </tr>
          <tr>
            <th scope="row">Small example that confirms it</th>
            <td>
              <M>{String.raw`\begin{bmatrix}2&1\\1&2\end{bmatrix}`}</M>: eigenvalues 3 and 1, eigenvectors <M>{String.raw`(1,1)`}</M> and <M>{String.raw`(1,-1)`}</M>
            </td>
            <td>
              <M>{String.raw`\begin{bmatrix}2&2\\-1&1\end{bmatrix}`}</M>: <M>{String.raw`\sigma = 2\sqrt2,\ \sqrt2`}</M>
            </td>
            <td>The same matrix: the best rank-1 error is <M>{String.raw`\sqrt2`}</M></td>
          </tr>
          <tr>
            <th scope="row">What fails without a hypothesis</th>
            <td>
              Rotation by 90°: no real eigenvector. Shear <M>{String.raw`\begin{bmatrix}1&1\\0&1\end{bmatrix}`}</M>: eigenvectors not orthogonal, and only one direction
            </td>
            <td>Nothing: this is why the SVD is the universal tool</td>
            <td>Allow rank above <M>{String.raw`k`}</M>, and a better <M>{String.raw`B`}</M> trivially exists</td>
          </tr>
        </tbody>
      </Table>
      <p>
        The trick in all three columns is the same family: turn a question about eigenvectors into an optimization over the unit sphere, and use the two facts that a continuous function on a closed bounded set has a maximum and that a maximum is flat in every allowed direction. The next section does it once, carefully. After that the other two proofs are short.
      </p>

      <H3>The spectral theorem: maximize, deflate, repeat</H3>
      <p>
        Take the symmetric matrix <M>{String.raw`S = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}`}</M> and ask a different question from &ldquo;what are its eigenvectors?&rdquo;. Ask: among all unit vectors <M>{String.raw`\mathbf{x}`}</M>, which one does S stretch the most? The stretch along <M>{String.raw`\mathbf{x}`}</M> is measured by the <Term id="rayleigh-quotient">Rayleigh quotient</Term>
      </p>
      <Math>{String.raw`R(\mathbf{x}) = \frac{\mathbf{x}^\top S\mathbf{x}}{\mathbf{x}^\top \mathbf{x}}`}</Math>
      <p>
        For a unit vector at angle θ, <M>{String.raw`\mathbf{x} = (\cos\theta, \sin\theta)^\top`}</M>, we get <M>{String.raw`R = 2\cos^2\theta + 2\sin\theta\cos\theta + 2\sin^2\theta = 2 + \sin 2\theta`}</M>. That is a wave between 1 and 3. The top is at θ = 45°, where <M>{String.raw`\mathbf{x} = (1,1)^\top/\sqrt2`}</M> and <M>{String.raw`S\mathbf{x} = (3,3)^\top/\sqrt2 = 3\mathbf{x}`}</M>: the maximizer is an eigenvector, and the maximum value 3 is its eigenvalue. The bottom is at 135°, the other eigenvector, with value 1. The widget shows this wave, and the arrow <M>{String.raw`S\mathbf{x}`}</M> that leans sideways everywhere except at the two special angles.
      </p>
      <RayleighDeflate />
      <p>
        Start in the 2×2 mode with the default matrix. Drag the angle: the short highlighted sideways pull (the part of <M>{String.raw`S\mathbf{x}`}</M> that is not along <M>{String.raw`\mathbf{x}`}</M>) shrinks to zero exactly where R is at its peak or its trough. Press Step to sweep the angle. Now switch on Deflate and drag again: once v₁ is removed, only the perpendicular direction is left, and R there is λ₂ whatever you do. Switch to the 3×3 mode: the bright patch of the heat map is the maximizer, its antipode is the same vector, and Deflate restricts you to a circle in which the best value is λ₂. Choose the preset with two equal top eigenvalues and the bright patch becomes a whole ring. We come back to that in the warning below.
      </p>
      <p>
        <b>Claim.</b> A real symmetric <M>{String.raw`S`}</M> has an orthonormal basis of eigenvectors with real eigenvalues. <b>Plan of the proof.</b> Find one eigenvector as a maximizer. Show that the perpendicular complement of an eigenvector is still &ldquo;closed&rdquo; under S. Apply the same argument inside that smaller space and keep going. The first step is the derivation.
      </p>
      <h4>Derivation: the maximizer of the Rayleigh quotient is an eigenvector</h4>
      <Math>{String.raw`\mathbf{v} = \arg\max_{\lVert\mathbf{x}\rVert = 1} \mathbf{x}^\top S\mathbf{x} \quad\text{exists}`}</Math>
      <Math>{String.raw`g(t) = (\cos t\,\mathbf{v} + \sin t\,\mathbf{w})^\top S\,(\cos t\,\mathbf{v} + \sin t\,\mathbf{w}) = \cos^2 t\;\mathbf{v}^\top S\mathbf{v} + 2\sin t\cos t\;\mathbf{w}^\top S\mathbf{v} + \sin^2 t\;\mathbf{w}^\top S\mathbf{w}`}</Math>
      <Math>{String.raw`g'(0) = 2\,\mathbf{w}^\top S\mathbf{v} = 0 \quad\text{for every unit } \mathbf{w}\perp\mathbf{v} \;\Rightarrow\; S\mathbf{v} \parallel \mathbf{v} \;\Rightarrow\; S\mathbf{v} = \lambda\mathbf{v}, \quad \lambda = \mathbf{v}^\top S\mathbf{v} = \max R`}</Math>
      <p>
        Step 1: the unit sphere is closed and bounded and <M>{String.raw`\mathbf{x}\mapsto\mathbf{x}^\top S\mathbf{x}`}</M> is continuous, so a maximum is reached at some real vector v. No eigenvalue has been mentioned yet, so no complex number can sneak in: this is why the eigenvalues come out real. Step 2: take any unit w perpendicular to v. The curve <M>{String.raw`\cos t\,\mathbf{v} + \sin t\,\mathbf{w}`}</M> stays on the sphere and passes through v at t = 0, so g has its maximum at t = 0. The two cross terms are equal, <M>{String.raw`\mathbf{v}^\top S\mathbf{w} = \mathbf{w}^\top S\mathbf{v}`}</M>, because S is symmetric, and that is the first place symmetry is used. Step 3: a maximum has zero slope, so <M>{String.raw`\mathbf{w}^\top S\mathbf{v} = 0`}</M> for every w perpendicular to v. A vector perpendicular to everything that is perpendicular to v must point along v. The insight: <Term id="stationary-point">stationary points</Term> of the stretch are the eigenvectors. Nothing about eigenvectors was assumed, and the maximum is what finds one.
      </p>
      <p>
        <b>Result.</b> After finding <M>{String.raw`\mathbf{v}_1`}</M> with <M>{String.raw`S\mathbf{v}_1 = \lambda_1\mathbf{v}_1`}</M>, the set of vectors perpendicular to <M>{String.raw`\mathbf{v}_1`}</M> is an <Term id="invariant-subspace">invariant subspace</Term>: if <M>{String.raw`\mathbf{w}\perp\mathbf{v}_1`}</M>, then <M>{String.raw`(S\mathbf{w})^\top\mathbf{v}_1 = \mathbf{w}^\top S\mathbf{v}_1 = \lambda_1\mathbf{w}^\top\mathbf{v}_1 = 0`}</M>, so <M>{String.raw`S\mathbf{w}`}</M> is perpendicular to <M>{String.raw`\mathbf{v}_1`}</M> too. This is the second place symmetry is used. Inside that smaller space S is again symmetric, so the same argument gives <M>{String.raw`\mathbf{v}_2`}</M>, the maximizer of R among vectors perpendicular to <M>{String.raw`\mathbf{v}_1`}</M>. This <Term id="deflation">deflation</Term> repeated n times gives n orthonormal eigenvectors with <M>{String.raw`\lambda_1 \ge \lambda_2 \ge \cdots \ge \lambda_n`}</M>, which is <M>{String.raw`S = Q\Lambda Q^\top`}</M>. <b>Intuition.</b> The eigenvalues are the successive maxima of the stretch, each found after the previous direction is taken out. In the 2×2 example the deflated space is one line, spanned by <M>{String.raw`(1,-1)^\top/\sqrt2`}</M>, and the maximum there is <M>{String.raw`\lambda_2 = 1`}</M>.
      </p>
      <p>
        This is the same story you met elsewhere. Power iteration (<Link to="/course/10b-eigenvalues-in-action#powers-and-dynamics">lesson 10B</Link>) is a way of climbing toward the maximizer, and PCA (<Link to="/course/13-pca-and-low-rank#the-direction-of-most-variance">lesson 13</Link>) asks for the direction of largest variance, which is the maximizer of R for the covariance matrix. The code below does the proof literally: gradient ascent on the sphere, project out the directions already found, repeat.
      </p>
      <Code lang="python" file="maximize_deflate.py">{String.raw`import numpy as np

rng = np.random.default_rng(1)
M = rng.standard_normal((5, 5))
S = (M + M.T) / 2                                # (5, 5) symmetric
R = lambda x: x @ S @ x / (x @ x)                # Rayleigh quotient

basis = []                                       # eigenvectors found so far
found = []
for round_ in range(5):
    x = rng.standard_normal(5)
    for _ in range(3000):                        # projected gradient ascent on the unit sphere
        for v in basis:
            x = x - (v @ x) * v                  # deflate: stay perpendicular to what is found
        g = S @ x - R(x) * x                     # gradient of R, with its radial part removed
        x = x + 0.2 * g
        x = x / np.linalg.norm(x)
    for v in basis:
        x = x - (v @ x) * v
    x = x / np.linalg.norm(x)
    basis.append(x)
    found.append(R(x))
    print(f"round {round_ + 1}: R = {R(x):+.6f}   |Sx - Rx| = {np.linalg.norm(S @ x - R(x) * x):.1e}")

print("eigh values:", np.round(np.linalg.eigvalsh(S)[::-1], 6))
# prints: eigh values: [ 0.894913 -0.382296 -0.667656 -1.300455 -2.965399] (rounds 1-5 above match, in order of discovery)
V = np.array(basis).T                            # (5, 5)
print("orthonormal basis:", np.allclose(V.T @ V, np.eye(5)))
print("V diag(found) V^T = S:", np.allclose(V @ np.diag(found) @ V.T, S))`}</Code>
      <p>
        The five rounds return the five eigenvalues in descending order, each with a sideways pull of order 1e-16, and the five vectors form an orthonormal basis that rebuilds S. Nothing in the loop calls an eigenvalue solver.
      </p>
      <GoesWrong
        title="Repeated eigenvalues make eigenvectors unstable"
        symptom="The principal axes of a covariance matrix rotate or flip between two runs, or between two almost identical data sets, and a downstream feature that used one axis jumps."
        cause="An eigenvector is only defined up to sign. When two eigenvalues are equal or nearly equal, the maximizer in the deflated space is not unique: any orthonormal basis of the shared eigenspace is a valid answer, and a perturbation of size 1e-9 can pick a different one. In the heat map the maximum was a ring, not a point."
        fix="Never compare raw eigenvectors across runs. Compare subspaces (principal angles) or fix a sign convention, and look at the eigenvalue gap first: a gap that is tiny relative to the perturbation means the pair is one object."
      />
      <Code lang="python" file="unstable_eigvecs.py">{String.raw`import numpy as np
from scipy.linalg import subspace_angles

rng = np.random.default_rng(2)
Q, _ = np.linalg.qr(rng.standard_normal((6, 6)))
lam = np.array([5.0, 3.0, 3.0, 1.0, 0.5, 0.2])   # a repeated eigenvalue 3
C = Q @ np.diag(lam) @ Q.T                       # (6, 6)
E = 1e-9 * rng.standard_normal((6, 6))
C2 = C + (E + E.T) / 2                           # a nearly identical covariance

w1, V1 = np.linalg.eigh(C)
w2, V2 = np.linalg.eigh(C2)
w1, V1, w2, V2 = w1[::-1], V1[:, ::-1], w2[::-1], V2[:, ::-1]
print("gap lambda1 - lambda2:", round(w1[0] - w1[1], 3), "  gap lambda2 - lambda3:", f"{w1[1] - w1[2]:.1e}")
for i in range(4):
    c = abs(V1[:, i] @ V2[:, i])
    print(f"eigenvector {i + 1}: |cos(angle between runs)| = {c:.6f}")
ang = subspace_angles(V1[:, 1:3], V2[:, 1:3])
print("angle between the 2-D eigenspaces (rad):", np.round(ang, 12))
# prints: eigenvectors 2 and 3: |cos| = 0.321563 each; eigenspace angles about 7e-10 and 4e-10`}</Code>
      <p>
        With the gap of 2 around the top eigenvector, two runs agree to six decimals. The two eigenvectors that share the eigenvalue 3 point in directions with cosine 0.32 between runs, a rotation of about 71° inside their plane, yet the plane itself moved by under 1e-9 radians. The eigenspace is stable; its individual basis vectors are not.
      </p>

      <H3>The SVD from the spectral theorem</H3>
      <p>
        <Link to="/course/12a-svd#where-the-svd-comes-from">Lesson 12A</Link> built the SVD from the eigenvectors of <M>{String.raw`A^\top A`}</M>. Here we ask why that construction cannot fail, and what the same idea looks like as a maximization. The matrix <M>{String.raw`A^\top A`}</M> is symmetric for every A, and it is also <Term id="positive-definite">positive semi-definite</Term>: <M>{String.raw`\mathbf{x}^\top A^\top A\mathbf{x} = \lVert A\mathbf{x}\rVert^2 \ge 0`}</M>. So the spectral theorem applies with no assumption on A: <M>{String.raw`A^\top A = V\Lambda V^\top`}</M> with every <M>{String.raw`\lambda_i \ge 0`}</M>. The square roots <M>{String.raw`\sigma_i = \sqrt{\lambda_i}`}</M> are real, which is where the nonnegative singular values come from.
      </p>
      <p>
        Work one by hand. Take <M>{String.raw`A = \begin{bmatrix} 2 & 2 \\ -1 & 1 \end{bmatrix}`}</M>. Then <M>{String.raw`A^\top A = \begin{bmatrix} 5 & 3 \\ 3 & 5 \end{bmatrix}`}</M>, whose eigenvalues are 8 and 2 with eigenvectors <M>{String.raw`\mathbf{v}_1 = (1,1)^\top/\sqrt2`}</M> and <M>{String.raw`\mathbf{v}_2 = (-1,1)^\top/\sqrt2`}</M>. So <M>{String.raw`\sigma_1 = \sqrt8 = 2\sqrt2`}</M> and <M>{String.raw`\sigma_2 = \sqrt2`}</M>. Now push the eigenvectors through A:
      </p>
      <Math>{String.raw`A\mathbf{v}_1 = \tfrac{1}{\sqrt2}\begin{bmatrix}4\\0\end{bmatrix} = \begin{bmatrix}2\sqrt2\\0\end{bmatrix}, \qquad A\mathbf{v}_2 = \tfrac{1}{\sqrt2}\begin{bmatrix}0\\2\end{bmatrix} = \begin{bmatrix}0\\\sqrt2\end{bmatrix}`}</Math>
      <p>
        The two images are perpendicular, and their lengths are exactly <M>{String.raw`\sigma_1`}</M> and <M>{String.raw`\sigma_2`}</M>. Dividing by the lengths gives <M>{String.raw`\mathbf{u}_1 = (1,0)^\top`}</M> and <M>{String.raw`\mathbf{u}_2 = (0,1)^\top`}</M>, and indeed <M>{String.raw`\sigma_1\mathbf{u}_1\mathbf{v}_1^\top + \sigma_2\mathbf{u}_2\mathbf{v}_2^\top = \begin{bmatrix}2&2\\0&0\end{bmatrix} + \begin{bmatrix}0&0\\-1&1\end{bmatrix} = A`}</M>. The widget runs these same steps for any 2×2 matrix.
      </p>
      <SvdFromAtA />
      <p>
        Step through the four stages with the worked example selected. Stage 1 shows the eigenvectors of AᵀA on the input circle. Stage 2 shows their images on the output ellipse: they land on its two axes, perpendicular, with lengths σ. Stage 3 divides each by its length, giving unit vectors u. Stage 4 rebuilds A from the three factors and checks both identities. Then choose the rank-1 preset: σ₂ = 0, so Av₂ = 0 and the division is impossible. That case is the one place the construction needs a patch: u₂ can be any unit vector perpendicular to u₁.
      </p>
      <p>
        <b>Result.</b> The vectors <M>{String.raw`\mathbf{u}_i = A\mathbf{v}_i/\sigma_i`}</M> are automatically orthonormal, for <M>{String.raw`\sigma_i, \sigma_j > 0`}</M>:
      </p>
      <Math>{String.raw`\mathbf{u}_i^\top\mathbf{u}_j = \frac{(A\mathbf{v}_i)^\top(A\mathbf{v}_j)}{\sigma_i\sigma_j} = \frac{\mathbf{v}_i^\top A^\top A\,\mathbf{v}_j}{\sigma_i\sigma_j} = \frac{\lambda_j\,\mathbf{v}_i^\top\mathbf{v}_j}{\sigma_i\sigma_j} = \begin{cases} 1 & i = j \\ 0 & i \ne j \end{cases}`}</Math>
      <p>
        Columns with <M>{String.raw`\sigma_i = 0`}</M> are completed to an orthonormal basis by any means, since they multiply a zero. <b>Intuition.</b> The eigenvectors of <M>{String.raw`A^\top A`}</M> are orthogonal in the input, and that makes their images orthogonal in the output: A sends the perpendicular frame <M>{String.raw`\mathbf{v}_i`}</M> to a perpendicular frame, which is the whole content of &ldquo;a circle becomes an ellipse&rdquo;.
      </p>
      <h4>The same proof as a maximization</h4>
      <p>
        The maximize, deflate, repeat loop also works directly on A. The longest vector the unit sphere is sent to is found by maximizing <M>{String.raw`\lVert A\mathbf{x}\rVert^2 = \mathbf{x}^\top A^\top A\mathbf{x}`}</M>, which is exactly the Rayleigh quotient of <M>{String.raw`A^\top A`}</M>. Its maximizer is <M>{String.raw`\mathbf{v}_1`}</M> and the maximum is <M>{String.raw`\sigma_1^2`}</M>. Deflate (restrict to inputs perpendicular to <M>{String.raw`\mathbf{v}_1`}</M>) and the next maximizer is <M>{String.raw`\mathbf{v}_2`}</M>, with maximum <M>{String.raw`\sigma_2^2`}</M>, and so on. This gives a reading you will use constantly: <M>{String.raw`\sigma_1 = \max_{\lVert\mathbf{x}\rVert = 1}\lVert A\mathbf{x}\rVert = \lVert A\rVert_2`}</M>, the longest semi-axis of the ellipse, and <M>{String.raw`\sigma_2`}</M> is the longest semi-axis once the first direction has been removed. It is also the reason Eckart-Young works, as the next section shows. The spectral norm gets its own lesson in <Link to="/advanced/matrix-norms">A3</Link>.
      </p>
      <Code lang="python" file="svd_from_eigh.py">{String.raw`import numpy as np

rng = np.random.default_rng(0)
A = rng.standard_normal((6, 4))                  # (6, 4)

w, V = np.linalg.eigh(A.T @ A)                   # eigh sorts ascending: w (4,), V (4, 4)
w, V = w[::-1], V[:, ::-1]                       # largest first
S = np.sqrt(w)                                   # (4,) singular values
U = A @ V / S                                    # (6, 4): u_i = A v_i / sigma_i, broadcast over columns
print("shapes:", A.shape, V.shape, S.shape, U.shape)       # prints: shapes: (6, 4) (4, 4) (4,) (6, 4)
print("U^T U = I:", np.allclose(U.T @ U, np.eye(4)))
print("U S V^T = A:", np.allclose(U @ np.diag(S) @ V.T, A))

U2, S2, Vt2 = np.linalg.svd(A, full_matrices=False)
print("max |sigma - sigma_lapack|:", np.abs(S - S2).max())
print("vectors agree up to sign:", np.allclose(np.abs(np.sum(V * Vt2.T, axis=0)), 1))

# the price: forming A^T A squares the condition number
Q1, _ = np.linalg.qr(rng.standard_normal((50, 5)))
Q2, _ = np.linalg.qr(rng.standard_normal((5, 5)))
sig = np.array([1.0, 1e-2, 1e-4, 1e-6, 1e-8])
B = Q1 @ np.diag(sig) @ Q2.T                     # (50, 5), known singular values
s_eigh = np.sqrt(np.clip(np.linalg.eigvalsh(B.T @ B)[::-1], 0, None))
s_svd = np.linalg.svd(B, compute_uv=False)
for t, a, b in zip(sig, s_eigh, s_svd):
    print(f"true {t:.0e}   via eigh(B^T B) {a:.3e}   via svd {b:.3e}")
# prints, last line: true 1e-08   via eigh(B^T B) 1.138e-08   via svd 1.000e-08`}</Code>
      <p>
        The SVD built from <code>eigh</code> agrees with LAPACK to 1e-15, and the vectors match up to sign. The last lines show the price of the shortcut: forming <M>{String.raw`A^\top A`}</M> squares the condition number, so the smallest singular value (1e-8, whose square 1e-16 sits at the rounding level of the largest eigenvalue 1) comes back 14% wrong while <code>np.linalg.svd</code> gets it exactly. This is a proof, not an algorithm. Library SVDs never form <M>{String.raw`A^\top A`}</M>; they work on A directly, as <Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link> explains.
      </p>

      <H3>Eckart-Young: why truncation is optimal</H3>
      <p>
        Keep the first k terms of the SVD and you get <M>{String.raw`A_k = \sum_{i\le k}\sigma_i\mathbf{u}_i\mathbf{v}_i^\top`}</M>. <Link to="/course/12b-using-the-svd#low-rank-the-eckart-young-theorem">Lesson 12B</Link> told you this is the closest matrix of rank at most k to A, the <Term id="eckart-young-theorem">Eckart-Young theorem</Term>. The error is exactly the part you threw away. For the worked example with k = 1, <M>{String.raw`A_1 = \begin{bmatrix}2&2\\0&0\end{bmatrix}`}</M> and <M>{String.raw`A - A_1 = \begin{bmatrix}0&0\\-1&1\end{bmatrix}`}</M>. Its largest stretch is <M>{String.raw`\sqrt2 = \sigma_2`}</M> and its Frobenius norm is also <M>{String.raw`\sqrt2`}</M>, because only one singular value is left over. Could some other rank-1 matrix come closer? Try <M>{String.raw`B = \begin{bmatrix}2&1\\0&0\end{bmatrix}`}</M>: the difference is <M>{String.raw`\begin{bmatrix}0&1\\-1&1\end{bmatrix}`}</M>, with Frobenius norm <M>{String.raw`\sqrt3 > \sqrt2`}</M>. The theorem says every attempt loses.
      </p>
      <Math>{String.raw`\min_{\operatorname{rank}(B) \le k} \lVert A - B \rVert_{2} = \sigma_{k+1}, \qquad \min_{\operatorname{rank}(B) \le k} \lVert A - B \rVert_{F} = \sqrt{\textstyle\sum_{i > k} \sigma_i^{2}}`}</Math>
      <p>
        The spectral-norm statement has a short proof, and it is the second derivation of this lesson. The idea: a low-rank B has to have a big null space, and a big null space has to bump into something A stretches by at least <M>{String.raw`\sigma_{k+1}`}</M>.
      </p>
      <h4>Derivation: no rank-k matrix beats the (k+1)-th singular value</h4>
      <Math>{String.raw`\dim\operatorname{null}(B) \ge n-k, \qquad \dim W = k+1 \text{ for } W = \operatorname{span}(\mathbf{v}_1,\dots,\mathbf{v}_{k+1}), \qquad (n-k)+(k+1) = n+1 > n`}</Math>
      <Math>{String.raw`\exists\ \mathbf{x}\in\operatorname{null}(B)\cap W,\ \lVert\mathbf{x}\rVert = 1: \qquad \lVert A\mathbf{x}\rVert^2 = \Big\lVert \sum_{i\le k+1} c_i\sigma_i\mathbf{u}_i \Big\rVert^2 = \sum_{i\le k+1}\sigma_i^2c_i^2 \ge \sigma_{k+1}^2 \sum c_i^2 = \sigma_{k+1}^2`}</Math>
      <Math>{String.raw`\lVert A - B\rVert_2 \;\ge\; \lVert (A-B)\mathbf{x}\rVert \;=\; \lVert A\mathbf{x}\rVert \;\ge\; \sigma_{k+1}`}</Math>
      <p>
        Step 1 is rank-nullity from <Link to="/course/05a-column-and-null-space#rank-nullity-dimensions-add-up">lesson 05A</Link>: a matrix of rank at most k with n columns has a null space of dimension at least n − k. The span W of the top k + 1 right singular vectors has dimension k + 1. Two subspaces of an n-dimensional space whose dimensions add to more than n must share a nonzero vector, so pick a unit vector x in both. Step 2: because x is in W, write <M>{String.raw`\mathbf{x} = \sum_{i\le k+1}c_i\mathbf{v}_i`}</M> with <M>{String.raw`\sum c_i^2 = 1`}</M>. The images <M>{String.raw`A\mathbf{v}_i = \sigma_i\mathbf{u}_i`}</M> are orthogonal, so their squared lengths add, and every <M>{String.raw`\sigma_i`}</M> in the sum is at least <M>{String.raw`\sigma_{k+1}`}</M>. Step 3: B kills x, so (A − B) acts on x exactly as A does, and the largest stretch of A − B is at least the stretch of this one vector. The insight: low rank forces a hole, and the hole lands on something A cares about. The truncation A_k attains the bound, because <M>{String.raw`A - A_k`}</M> has top singular value <M>{String.raw`\sigma_{k+1}`}</M>, so it is a true minimum.
      </p>
      <p>
        <b>Result (Frobenius).</b> The Frobenius statement also holds, with error <M>{String.raw`\sqrt{\sigma_{k+1}^2 + \sigma_{k+2}^2 + \cdots}`}</M>. <b>Intuition.</b> The Frobenius norm is the square root of the sum of all squared singular values of the difference, so you need every singular value of <M>{String.raw`A - B`}</M> to be large, not just the top one. The tool is the <Term id="weyl-inequality">Weyl inequality</Term> for singular values, <M>{String.raw`\sigma_{i+j-1}(X+Y) \le \sigma_i(X) + \sigma_j(Y)`}</M>, which we cite rather than rederive. Put <M>{String.raw`X = A - B`}</M>, <M>{String.raw`Y = B`}</M> and <M>{String.raw`j = k+1`}</M>. Since B has rank at most k, <M>{String.raw`\sigma_{k+1}(B) = 0`}</M>, so <M>{String.raw`\sigma_{k+i}(A) \le \sigma_i(A-B)`}</M> for every i. Squaring and summing gives <M>{String.raw`\lVert A-B\rVert_F^2 \ge \sum_{i>k}\sigma_i(A)^2`}</M>, and truncation reaches it. The code below checks all of it, including the dimension-count argument run on a random B.
      </p>
      <Code lang="python" file="eckart_young.py">{String.raw`import numpy as np

rng = np.random.default_rng(3)
A = rng.standard_normal((8, 6))                  # (8, 6)
U, s, Vt = np.linalg.svd(A, full_matrices=False)  # (8, 6), (6,), (6, 6)
k = 2
Ak = U[:, :k] * s[:k] @ Vt[:k]                   # (8, 6), rank 2
print("rank of A_k:", np.linalg.matrix_rank(Ak))
print("spectral error  :", np.linalg.norm(A - Ak, 2), "  sigma_{k+1} =", s[k])
print("Frobenius error :", np.linalg.norm(A - Ak, "fro"), "  sqrt(tail) =", np.sqrt((s[k:] ** 2).sum()))

best_f, best_s = np.inf, np.inf
for _ in range(20000):
    scale = rng.choice([0.01, 0.1, 0.5, 2.0])
    X = U[:, :k] * s[:k] + scale * rng.standard_normal((8, k))   # start near the optimum and wiggle
    Y = Vt[:k].T + scale * rng.standard_normal((6, k))
    B = X @ Y.T                                  # (8, 6), rank <= 2 by construction
    best_f = min(best_f, np.linalg.norm(A - B, "fro"))
    best_s = min(best_s, np.linalg.norm(A - B, 2))
print("best random competitor, Frobenius:", best_f, ">=", np.sqrt((s[k:] ** 2).sum()))
print("best random competitor, spectral :", best_s, ">=", s[k])

# the dimension-count proof, run: a rank-k B has a null vector inside span(v_1..v_{k+1})
B = rng.standard_normal((8, k)) @ rng.standard_normal((k, 6))    # any rank-2 matrix
V3 = Vt[: k + 1].T                               # (6, 3): top k+1 right singular vectors
_, _, Wt = np.linalg.svd(B @ V3)                 # B V3 is (8, 3) with rank <= 2, so it has a null vector c
c = Wt[-1]
x = V3 @ c                                       # unit vector in span(v_1..v_3) with B x = 0
print("|x| =", round(np.linalg.norm(x), 12), "  |Bx| =", f"{np.linalg.norm(B @ x):.1e}", "  |Ax| =", round(np.linalg.norm(A @ x), 4), ">= sigma_3 =", round(s[k], 4))
print("|(A - B)x| =", round(np.linalg.norm((A - B) @ x), 4), "<= spectral error of B =", round(np.linalg.norm(A - B, 2), 4))
w = np.linalg.svd(A - B, compute_uv=False)       # (6,)
print("Weyl: sigma_{k+i}(A) <= sigma_i(A - B) for all i:", bool(np.all(s[k:] <= w[: len(s) - k] + 1e-12)))`}</Code>
      <p>
        The truncation hits both bounds to 15 digits, and 20,000 random rank-2 competitors, most of them wiggles around the optimum, never go below. The last two lines run the proof: a random rank-2 B, a vector x in the top-3 singular subspace that B sends to 1.7e-15, and an A that stretches it by 4.16, above <M>{String.raw`\sigma_3 = 2.88`}</M>. The widget lets you try to win yourself.
      </p>
      <TryToBeat />
      <p>
        Pick the fast-decay spectrum with k = 2 and the Frobenius norm. Press Step a few times: grey dots are the error of each competitor, and the thick line is the best so far. Random search creeps down slowly because the factors have 22 free numbers at k = 2 and blind moves rarely help. Switch to gradient descent and the line dives to the dashed floor and sits on it. Raise k and the floor falls; choose the slow-decay spectrum and notice that the floor barely moves, which is the numerical meaning of &ldquo;this matrix is not low rank&rdquo;. In every setting the readout&apos;s gap stays at or above zero.
      </p>
      <p>
        Two caveats keep the statement honest. The minimizer is unique only when <M>{String.raw`\sigma_k > \sigma_{k+1}`}</M>; with a tie, any rotation inside the tied pair gives another best answer, the same non-uniqueness as in the warning above. And the Frobenius case is the one Eckart and Young proved in 1936, with a different method from the one above. The statement for the spectral norm, and for every <Term id="unitarily-invariant-norm">unitarily invariant norm</Term>, is due to Mirsky, in 1960. Norms are the subject of <Link to="/advanced/matrix-norms">lesson A3</Link>.
      </p>
      <InTheWild title="Why PCA and weight compression are provably the best linear choice" field="Machine learning">
        <p>
          Eckart-Young is the guarantee behind PCA reconstructions (the rank-k reconstruction of centered data has the least squared error among all rank-k reconstructions) and behind compressing a trained weight matrix by a truncated SVD, as in Xue, Li and Gong (Interspeech 2013), who factored the weight matrices of speech-recognition networks and cut the model size by more than 80% before fine-tuning. For a fixed rank, no other pair of factors of the same size is closer to the original matrix. It says nothing about whether the remaining error matters for your task, which is why compressed networks are usually fine-tuned afterwards.
        </p>
      </InTheWild>

      <ReadingPaper
        paper="Eckart and Young, The approximation of one matrix by another of lower rank (Psychometrika 1(3), 1936, pp. 211-218)"
        href="https://doi.org/10.1007/BF02288367"
        read={[
          'The abstract and the Introduction (p. 211), up to the definition of the scalar product, equation (1), and the length of a matrix, which is our Frobenius norm. Look for the statement of the problem: the matrix of rank r with no other matrix of rank r closer to the given one.',
          'Theorem I and equations (10) and (10.1) (p. 213): the canonic resolution, which is the SVD. The paper states it without proof and cites Courant and Hilbert.',
          'The paragraph after (10.1) on how to compute it from the matrix times its transpose: the same route as this lesson.',
          '"Solution of the problem" (pp. 214-216): equations (11) to (15), where the distance is rewritten in canonic form and set stationary, then equation (11.1) and the result that follows it.',
        ]}
        skip={[
          'The preliminary equations (2) to (9) on first reading. Only the last one matters: (9), which says that multiplying by orthogonal matrices does not change the length.',
          'Theorem II (p. 214) on matrices that are diagonalized together: it is used once, as a tool, in the solution.',
          '"Concerning a hypothetical interpretation of the canonic components" (pp. 216-218), equations (18) to (21): a discussion of factor analysis in psychology. The authors themselves call one interpretation "not a tenable interpretation".',
        ]}
        notation={[
          row('α, β (n × N matrices)', <M>{String.raw`A,\ B`}</M>, 'the given matrix and its approximation; the paper works with an n × N score matrix of N individuals by n tests'),
          row('canonic resolution, (10)', <M>{String.raw`A = U\Sigma V^\top`}</M>, 'the SVD; the rows of the paper’s orthogonal factors are our singular vectors'),
          row('multipliers λᵢ', <M>{String.raw`\sigma_i`}</M>, 'the diagonal entries; the paper takes the name “canonical multipliers” from Sylvester (1889)'),
          row('rank r', <M>{String.raw`k`}</M>, 'the rank of the approximation'),
          row('length, from (α, α) (eq. 1)', <M>{String.raw`\lVert A\rVert_F`}</M>, 'the Frobenius norm; the paper notes that Frobenius called its square the “span”'),
          row('(11.1): sum of (λᵢ − μᵢ)²', <M>{String.raw`\sum_i(\sigma_i(A) - \sigma_i(B))^2`}</M>, 'the squared distance, once both matrices are in canonic form; μᵢ are the multipliers of the approximation'),
        ]}
        keyFigure={
          <p>
            The paper has no figures. The part that matters is the pair (11.1) and the sentence after it: once both matrices are written in canonic form, the squared distance is a sum of squared differences of multipliers, and with only r multipliers allowed to be nonzero, the minimum keeps the r largest. Compare it with the Frobenius result above: the same answer, <M>{String.raw`\sqrt{\sum_{i>k}\sigma_i^2}`}</M>, reached by calculus on orthogonal matrices (the variation of an orthogonal matrix, equation (13)) instead of by a dimension count. The paper also states that the solution is unique unless the r-th and (r+1)-th multipliers are equal, the caveat we stated above.
          </p>
        }
        claims={[
          ['Every real matrix has a canonic resolution into two orthogonal matrices and a nonnegative diagonal matrix (Theorem I).', 'Stated without proof, with references to Courant and Hilbert (1924) and MacDuffee; the multipliers are computed from the eigenvalues of the matrix times its transpose.'],
          ['The best rank-r approximation in the least-squares sense keeps the r largest multipliers and zeroes the rest, and the squared error is the sum of the squares of the discarded ones.', 'A derivation: set the first variation of the distance to zero, deduce that the approximation times the transpose of the original is symmetric, use Theorem II to diagonalize both together, and minimize the sum in (11.1). It assumes a minimizer exists.'],
          ['The best rank-r approximation to a matrix also yields the best rank-r approximations of its two correlation matrices.', 'Stated as a consequence “readily supplied from the foregoing results”, without a separate proof.'],
          ['The paper’s measure of closeness is the least-squares length only.', 'It treats no other norm. The spectral-norm and general versions came later, from Mirsky (1960).'],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'Numerical Linear Algebra (Trefethen and Bau, SIAM 1997), Lectures 4 and 5', href: 'https://www.ime.unicamp.br/~pulino/MS512/livros/trefethen', why: 'Lecture 4 (The SVD) and Lecture 5 (More on the SVD) give the geometric picture of the SVD and the best low-rank approximation theorem in the same engineer-friendly voice as this lesson.' },
          { title: 'What Is a Unitarily Invariant Norm? (Nick Higham)', href: 'https://nhigham.com/2021/02/02/what-is-a-unitarily-invariant-norm/', why: 'A two-page blog post that states the generalization of Eckart-Young to every unitarily invariant norm and quotes Mirsky’s theorem; a good next stop before lesson A3.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          You can trust the SVD to exist for any matrix and the truncated SVD to be the best rank-k approximation, so use it as the benchmark: for a given rank, the error <M>{String.raw`\sigma_{k+1}`}</M> (spectral) or <M>{String.raw`\sqrt{\sum_{i>k}\sigma_i^2}`}</M> (Frobenius) is a floor. Any cheaper low-rank method, such as a random sketch, alternating least squares or gradient-trained factors, can be judged by how close it gets to that floor. When you meet &ldquo;by the spectral theorem&rdquo; in a paper, check that the matrix is symmetric, and when you compare principal axes across runs, compare subspaces, not single eigenvectors, unless the eigenvalue gap is large.
        </p>
      </Note>

      <Checks>
        <Check q={<>A paper says &ldquo;by the spectral theorem we may assume <M>{String.raw`S`}</M> is diagonal.&rdquo; Name the hypothesis on <M>{String.raw`S`}</M> that makes this legal, and a matrix where it fails.</>}>
          <p>
            The hypothesis is that S is real and symmetric (<M>{String.raw`S = S^\top`}</M>). Symmetry is used twice in the proof: the derivative <M>{String.raw`2\mathbf{w}^\top S\mathbf{v}`}</M> only combines the cross terms because <M>{String.raw`\mathbf{v}^\top S\mathbf{w} = \mathbf{w}^\top S\mathbf{v}`}</M>, and the complement of an eigenvector is only invariant for the same reason. It fails for the rotation by 90°, <M>{String.raw`\begin{bmatrix}0&-1\\1&0\end{bmatrix}`}</M>, which has no real eigenvector (and its Rayleigh quotient is 0 for every x, so there is nothing to maximize), and for the shear <M>{String.raw`\begin{bmatrix}1&1\\0&1\end{bmatrix}`}</M>, which has only one eigenvector direction. Note that &ldquo;assume S is diagonal&rdquo; means &ldquo;after an orthogonal change of basis&rdquo;, which is the <M>{String.raw`Q`}</M> in <M>{String.raw`Q\Lambda Q^\top`}</M>.
          </p>
        </Check>
        <Check q={<>Why is every eigenvalue of <M>{String.raw`A^\top A`}</M> nonnegative, and what does that let you do with <M>{String.raw`\sigma_i`}</M>?</>}>
          <p>
            If <M>{String.raw`A^\top A\mathbf{v} = \lambda\mathbf{v}`}</M> with <M>{String.raw`\lVert\mathbf{v}\rVert = 1`}</M>, then <M>{String.raw`\lambda = \mathbf{v}^\top A^\top A\mathbf{v} = \lVert A\mathbf{v}\rVert^2 \ge 0`}</M>. In the worked example the eigenvalues 8 and 2 are the squared lengths of <M>{String.raw`A\mathbf{v}_1 = (2\sqrt2, 0)`}</M> and <M>{String.raw`A\mathbf{v}_2 = (0,\sqrt2)`}</M>. Because they are nonnegative real numbers you can define <M>{String.raw`\sigma_i = \sqrt{\lambda_i}`}</M> as the actual stretch factors (here <M>{String.raw`2\sqrt2`}</M> and <M>{String.raw`\sqrt2`}</M>), and divide by them to get the unit vectors <M>{String.raw`\mathbf{u}_i`}</M>, except where <M>{String.raw`\sigma_i = 0`}</M>.
          </p>
        </Check>
        <Check q={<>A rank-5 approximation of a matrix leaves spectral-norm error 0.3. Without computing anything else, what is <M>{String.raw`\sigma_6`}</M> at best, and can any other rank-5 matrix get below 0.3?</>}>
          <p>
            Eckart-Young says no rank-5 matrix has spectral error below <M>{String.raw`\sigma_6`}</M>, and the truncated SVD attains exactly <M>{String.raw`\sigma_6`}</M>. Your approximation is some rank-5 matrix with error 0.3, so <M>{String.raw`\sigma_6 \le 0.3`}</M>: 0.3 is an upper bound on <M>{String.raw`\sigma_6`}</M>, and the best case is that <M>{String.raw`\sigma_6`}</M> equals 0.3 and your approximation is already optimal. Another rank-5 matrix can get below 0.3 only if <M>{String.raw`\sigma_6 < 0.3`}</M>, and none can get below <M>{String.raw`\sigma_6`}</M>. Computing <M>{String.raw`\sigma_6`}</M> (or estimating it with a randomized SVD) tells you how much room is left.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
