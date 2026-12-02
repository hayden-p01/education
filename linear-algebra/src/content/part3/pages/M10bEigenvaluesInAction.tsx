import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { ShearFig } from '../widgets/m10b/figures'
import { FivePageRank } from '../widgets/m10b/FivePageRank'
import { RepeatedMap } from '../widgets/m10b/RepeatedMap'
import '../styles/m10b.css'

export default function M10bEigenvaluesInAction() {
  return (
    <div className="m10b">
      <Refresher>
        <ul>
          <li>From <Link to="/course/10a-eigenvectors#directions-that-do-not-turn">lesson 10A</Link>: an eigenvector is only scaled by its eigenvalue, so applying the matrix to it is a single multiplication.</li>
          <li>From <Link to="/course/10a-eigenvectors#diagonalization-the-best-basis">lesson 10A</Link>: diagonalization writes <M>{String.raw`A = PDP^{-1}`}</M>, with the eigenvectors as the columns of <M>{String.raw`P`}</M> and the eigenvalues on the diagonal of <M>{String.raw`D`}</M>.</li>
        </ul>
      </Refresher>

      <p>
        A fall detector tracks each body keypoint from frame to frame. Every frame it applies the same small matrix to its estimate of the position and the velocity, thirty times a second. Apply the same matrix a hundred times: does the point blow up, die out, settle down or spin? You will see that the eigenvalues answer this without running anything, and also that they sometimes fail to answer it, which is when a matrix cannot be diagonalized.
      </p>

      <H3>Powers and dynamics</H3>
      <p>
        Start with a small case you can finish by hand. A two-state <Term id="markov-chain">Markov chain</Term> is a process that jumps between a few states with fixed probabilities that depend only on the current state. Say a pixel is either in state 1 or in state 2. Each step, 10% of state 1 moves to state 2, and 20% of state 2 moves to state 1. Write the shares as <M>{String.raw`\mathbf{x} = (x_1, x_2)`}</M> and the step as <M>{String.raw`\mathbf{x}_{k+1} = A\mathbf{x}_k`}</M> with
      </p>
      <Math>{String.raw`A = \begin{bmatrix} 0.9 & 0.2 \\ 0.1 & 0.8 \end{bmatrix}`}</Math>
      <Note kind="key" label="Quick refresher: columns that sum to 1">
        <p>
          Column <M>{String.raw`j`}</M> of <M>{String.raw`A`}</M> says where state <M>{String.raw`j`}</M> sends its share: (0.9, 0.1) means 90% stays and 10% moves. Each column sums to 1, so total share is conserved. A matrix with nonnegative entries and columns that sum to 1 is <Term id="column-stochastic">column-stochastic</Term>. Starting from <M>{String.raw`(1, 0)`}</M>, everything in state 1, one step gives <M>{String.raw`(0.9, 0.1)`}</M>, and the two numbers still add to 1.
        </p>
      </Note>
      <p>
        Apply it twice by hand: <M>{String.raw`A(0.9, 0.1)^\top = (0.81 + 0.02,\; 0.09 + 0.08) = (0.83, 0.17)`}</M>. Doing that a hundred times would be tedious, so use lesson 10A's recipe instead. The trace is 1.7 and the determinant is <M>{String.raw`0.72 - 0.02 = 0.70`}</M>, so the eigenvalues solve <M>{String.raw`\lambda^2 - 1.7\lambda + 0.7 = (\lambda - 1)(\lambda - 0.7) = 0`}</M>. The eigenvectors are <M>{String.raw`\mathbf{v}_1 = (2, 1)`}</M> for <M>{String.raw`\lambda_1 = 1`}</M> and <M>{String.raw`\mathbf{v}_2 = (1, -1)`}</M> for <M>{String.raw`\lambda_2 = 0.7`}</M>: check <M>{String.raw`A(2,1)^\top = (1.8 + 0.2,\; 0.2 + 0.8) = (2, 1)`}</M> and <M>{String.raw`A(1,-1)^\top = (0.7, -0.7)`}</M>. Now write the start in that basis: <M>{String.raw`(1, 0) = \tfrac13 (2, 1) + \tfrac13 (1, -1)`}</M>. Each piece is only scaled by its eigenvalue, so after <M>{String.raw`k`}</M> steps
      </p>
      <Math>{String.raw`\mathbf{x}_k = \tfrac13 \cdot 1^{k} \begin{bmatrix} 2 \\ 1 \end{bmatrix} + \tfrac13 \cdot 0.7^{k} \begin{bmatrix} 1 \\ -1 \end{bmatrix}`}</Math>
      <p>
        For <M>{String.raw`k = 1`}</M> this gives <M>{String.raw`(\tfrac23 + \tfrac{0.7}{3},\; \tfrac13 - \tfrac{0.7}{3}) = (0.9, 0.1)`}</M>, which matches. For <M>{String.raw`k = 100`}</M> the second piece is <M>{String.raw`0.7^{100} \approx 3 \times 10^{-16}`}</M>, gone. What is left is <M>{String.raw`(\tfrac23, \tfrac13)`}</M>, the eigenvector for <M>{String.raw`\lambda = 1`}</M>. It is the <Term id="stationary-distribution">stationary distribution</Term> of the chain: a share vector that one more step leaves unchanged, whatever you started from.
      </p>
      <p>
        Now watch it happen. Press Play or Step below. The dashed lines are the eigen directions, the green dot is the start and the orange dot is the current point. The default is the matrix above, so the point slides along the direction of <M>{String.raw`\mathbf{v}_2`}</M> toward the line of <M>{String.raw`\mathbf{v}_1`}</M> and stops there. Then try the other presets and predict each one first.
      </p>
      <RepeatedMap />
      <p>
        Try three things. Pick &quot;Grows along a line&quot; and read the ratio of lengths: it settles to <M>{String.raw`\lambda_1 \approx 1.34`}</M> while the angle readout falls to zero. Turn on &quot;Normalize each step&quot; and the same trajectory becomes a point hopping on the unit circle toward the <M>{String.raw`\mathbf{v}_1`}</M> line, which is power iteration, explained below. Pick &quot;Flips each step&quot; and see the point alternate sides: a negative eigenvalue flips the direction every step.
      </p>
      <p>
        The pattern is this. After many steps every start lines up with the eigenvector of largest <M>{String.raw`|\lambda|`}</M>, and its length is multiplied by that <M>{String.raw`|\lambda|`}</M> each step. Here is why.
      </p>
      <h4>Derivation: why repeated multiplication finds the top eigenvector</h4>
      <p>Write the start in the eigenbasis (lesson 10A), then apply <M>{String.raw`A`}</M> to each piece.</p>
      <Math>{String.raw`\mathbf{x}_0 = c_1 \mathbf{v}_1 + c_2 \mathbf{v}_2 + \dots + c_n \mathbf{v}_n`}</Math>
      <p>Each <M>{String.raw`\mathbf{v}_i`}</M> is only scaled, so one step multiplies piece <M>{String.raw`i`}</M> by <M>{String.raw`\lambda_i`}</M>.</p>
      <Math>{String.raw`A\mathbf{x}_0 = c_1 \lambda_1 \mathbf{v}_1 + c_2 \lambda_2 \mathbf{v}_2 + \dots`}</Math>
      <p>Repeat <M>{String.raw`k`}</M> times. The eigenvalues pick up a power, nothing else changes.</p>
      <Math>{String.raw`A^{k}\mathbf{x}_0 = c_1 \lambda_1^{k} \mathbf{v}_1 + c_2 \lambda_2^{k} \mathbf{v}_2 + \dots + c_n \lambda_n^{k} \mathbf{v}_n`}</Math>
      <p>Factor out <M>{String.raw`\lambda_1^{k}`}</M>, taking <M>{String.raw`|\lambda_1| > |\lambda_2| \ge \dots`}</M> and <M>{String.raw`c_1 \ne 0`}</M>.</p>
      <Math>{String.raw`A^{k}\mathbf{x}_0 = \lambda_1^{k} \left( c_1 \mathbf{v}_1 + c_2 \left(\tfrac{\lambda_2}{\lambda_1}\right)^{k} \mathbf{v}_2 + \dots \right)`}</Math>
      <p>
        Every ratio <M>{String.raw`|\lambda_i / \lambda_1|`}</M> is below 1, so its power goes to zero and only <M>{String.raw`c_1 \mathbf{v}_1`}</M> survives. The insight: whichever eigenvalue is largest in size drowns out the rest, and the second one sets how fast, as <M>{String.raw`|\lambda_2 / \lambda_1|^{k}`}</M>. The same line also gives the matrix power in one move. In matrix form it is <M>{String.raw`A^{k} = P D^{k} P^{-1}`}</M>, because in <M>{String.raw`A \cdot A = PDP^{-1}PDP^{-1}`}</M> the inner <M>{String.raw`P^{-1}P`}</M> cancels. A power of <M>{String.raw`A`}</M> is a power of each scalar on the diagonal.
      </p>
      <h4>Stability and power iteration</h4>
      <p>
        <b>Result.</b> The system <M>{String.raw`\mathbf{x}_{k+1} = A\mathbf{x}_k`}</M> goes to zero from every start exactly when every <M>{String.raw`|\lambda| < 1`}</M>. The largest <M>{String.raw`|\lambda|`}</M> is the <Term id="spectral-radius">spectral radius</Term> <M>{String.raw`\rho(A)`}</M>. Above 1 the dominant piece grows without limit, and at exactly 1 it neither grows nor decays, as with the chain above. <b>Intuition.</b> Each eigen-direction is an independent one-number system <M>{String.raw`c\,\lambda^{k}`}</M>, and a product of numbers shrinks only if each one is smaller than 1 in size. Complex eigenvalues count by their modulus, as the last section shows.
      </p>
      <p>
        Turn the drowning-out into an algorithm. <Term id="power-iteration">Power iteration</Term> multiplies by <M>{String.raw`A`}</M> and then rescales to length 1 after every step, so the numbers neither overflow nor vanish. The vector converges to the top eigenvector, and the eigenvalue estimate is the Rayleigh quotient <M>{String.raw`\mathbf{x}^\top A \mathbf{x} / \mathbf{x}^\top \mathbf{x}`}</M>, which is just <M>{String.raw`\mathbf{x}^\top A\mathbf{x}`}</M> when <M>{String.raw`\lVert \mathbf{x} \rVert = 1`}</M>. The cost is one matrix-vector product per step, which is why it is used on matrices too big to factor. The catch is the rate: the error shrinks by <M>{String.raw`|\lambda_2 / \lambda_1|`}</M> per step, so eigenvalues 4 and 3.9 give a ratio of 0.975 and hundreds of steps. The block below runs 12 steps on a 3×3 with eigenvalues 4, 2 and 1, so the ratio is 0.5. It also checks the Fibonacci callout further down, and the 1.02 example in the warning box.
      </p>
      <Code lang="python" file="power_iteration.py">{String.raw`
import numpy as np

# A symmetric 3x3 with eigenvalues 4, 2, 1 (so |lam2 / lam1| = 0.5)
rng = np.random.default_rng(0)
Q, _ = np.linalg.qr(rng.standard_normal((3, 3)))   # orthonormal columns, shape (3, 3)
A = Q @ np.diag([4.0, 2.0, 1.0]) @ Q.T
w, V = np.linalg.eigh(A)                           # ascending eigenvalues
lam1, v1 = w[-1], V[:, -1]
print("A", A.shape, "true eigenvalues", np.round(w[::-1], 4))

x = rng.standard_normal(3)
x /= np.linalg.norm(x)
prev_rq = prev_ang = None
print("k  rayleigh  angle to v1   angle ratio  rayleigh-error ratio")
for k in range(1, 13):
    x = A @ x
    x /= np.linalg.norm(x)                         # normalize after every multiply
    rq = x @ A @ x                                 # Rayleigh quotient x^T A x (x has length 1)
    ang = np.arccos(min(1.0, abs(x @ v1)))         # how far x is from the eigenvector
    r_ang = ang / prev_ang if prev_ang else float("nan")
    r_rq = abs(rq - lam1) / prev_rq if prev_rq else float("nan")
    print(f"{k:2d} {rq:9.6f} {ang:12.3e} {r_ang:12.3f} {r_rq:12.3f}")
    prev_rq, prev_ang = abs(rq - lam1), ang
print("|lam2 / lam1| =", 2 / 4, "  its square =", (2 / 4) ** 2)

# Fibonacci is the same story: a matrix power whose top eigenvalue is the golden ratio
F = np.array([[1, 1], [1, 0]])
print("eig of Fibonacci matrix:", np.round(np.linalg.eigvals(F), 6), "golden ratio:", round((1 + 5 ** 0.5) / 2, 6))
v = np.array([1, 0])
for _ in range(30):
    v = F @ v
print("F_31 / F_30 =", v[0] / v[1])

# A slightly unstable recurrence: fine for 20 steps, wrong at 200
print("1.02**20 =", round(1.02 ** 20, 3), " 1.02**200 =", round(1.02 ** 200, 1))
`}</Code>
      <p>
        Read the table of ratios. The angle to the true eigenvector shrinks by 0.5 per step, exactly <M>{String.raw`|\lambda_2 / \lambda_1|`}</M>. The Rayleigh quotient error shrinks by 0.25, the square, because for a symmetric matrix the eigenvalue estimate is accurate to second order in the vector error. Both rates appear after a few steps, once the third eigen-piece is gone.
      </p>
      <InTheWild title="PageRank is a power iteration" field="Search">
        <p>
          Brin and Page rank web pages by the following rule. Each page splits its rank evenly among the pages it links to, and a page&apos;s new rank is the sum of what arrives. That is a Markov chain on pages, so the rank vector is a stationary distribution, the eigenvector for eigenvalue 1 of the link matrix. Real link matrices have a problem (pages with no out-links, and separate clusters), so the paper blends in a random jump: with probability <M>{String.raw`d`}</M> the surfer follows a link, otherwise lands on a random page. The paper usually sets the <Term id="damping-factor">damping factor</Term> <M>{String.raw`d = 0.85`}</M>. With <M>{String.raw`N`}</M> pages the whole step is one matrix, the Google matrix
        </p>
        <Math>{String.raw`G = d\,M + \frac{1 - d}{N}\,\mathbf{1}\mathbf{1}^\top, \qquad \mathbf{r}_{k+1} = G\,\mathbf{r}_k`}</Math>
        <p>
          where <M>{String.raw`M`}</M> is the column-stochastic link matrix and <M>{String.raw`\mathbf{1}\mathbf{1}^\top`}</M> is the all-ones matrix. The paper says PageRank &quot;can be calculated using a simple iterative algorithm&quot; and that it &quot;corresponds to the principal eigenvector of the normalized link matrix of the Web&quot;. That algorithm is power iteration, and it needs no normalization step here because every <M>{String.raw`G`}</M> keeps the entries summing to 1. The rate is set by the other eigenvalues. Each step shrinks the distance to the answer by at least a factor <M>{String.raw`d`}</M>, since the random-jump part does nothing to differences between two rank vectors, so <M>{String.raw`0.85^{k}`}</M> reaches a millionth within about 85 steps in the worst case. In the demo below the second eigenvalue is 0.60, so it is faster. Click link boxes to rewire the five pages and move the damping slider.
        </p>
        <FivePageRank />
        <p>
          The same demo is checked in code. The block prints the rank vector, then confirms that the eigenvector of <M>{String.raw`G`}</M> for eigenvalue 1 matches.
        </p>
        <Code lang="python" file="pagerank.py">{String.raw`
import numpy as np

# 5 pages A..E. links[i] lists the pages that page i links to.
links = {0: [1, 2], 1: [2], 2: [0], 3: [2, 4], 4: [2, 3]}
N, d = 5, 0.85
M = np.zeros((N, N))                               # column j spreads page j's rank over its out-links
for j, outs in links.items():
    M[outs, j] = 1.0 / len(outs)
print("column sums of M:", M.sum(axis=0))

G = d * M + (1 - d) / N * np.ones((N, N))          # Google matrix, column-stochastic, shape (5, 5)
r = np.full(N, 1 / N)
for k in range(1, 61):
    r_new = G @ r
    if k in (1, 2, 5, 10, 20, 60):
        print("step %2d  r = %s  |r_new - r|_1 = %.2e" % (k, np.round(r_new, 4), np.abs(r_new - r).sum()))
    r = r_new

w, V = np.linalg.eig(G)
order = np.argsort(-np.abs(w))
print("top |eigenvalues|:", np.round(np.abs(w[order]), 4))
v = V[:, order[0]].real
v = v / v.sum()                                    # scale so the entries sum to 1
print("eigenvector for 1:", np.round(v, 4), " matches power iteration:", np.allclose(v, r, atol=1e-8))
print("G r - r =", np.abs(G @ r - r).max(), " sum(r) =", r.sum())
`}</Code>
        <p>
          Any Markov chain works this way: the stationary distribution is the eigenvector for eigenvalue 1, and the second-largest <M>{String.raw`|\lambda|`}</M> sets how fast the chain forgets where it started.
        </p>
      </InTheWild>
      <InTheWild title="Fibonacci and the golden ratio" field="Algorithms">
        <p>
          The step <M>{String.raw`\begin{bmatrix} F_{n+1} \\ F_n \end{bmatrix} = \begin{bmatrix} 1 & 1 \\ 1 & 0 \end{bmatrix} \begin{bmatrix} F_n \\ F_{n-1} \end{bmatrix}`}</M> is a matrix power. Its eigenvalues solve <M>{String.raw`\lambda^2 - \lambda - 1 = 0`}</M>, so they are <M>{String.raw`(1 \pm \sqrt{5})/2`}</M>: the golden ratio 1.618 and its partner <M>{String.raw`-0.618`}</M>. The dominant one wins, so each Fibonacci number is about 1.618 times the last. The code above prints <M>{String.raw`F_{31}/F_{30} = 1.6180339887\ldots`}</M>. The same factorization gives a closed form for the <M>{String.raw`n`}</M>-th Fibonacci number, computed with two scalar powers instead of <M>{String.raw`n`}</M> additions.
        </p>
      </InTheWild>
      <InTheWild title="Exploding and vanishing gradients in RNNs" field="Deep learning">
        <p>
          Backpropagating through <M>{String.raw`T`}</M> time steps multiplies by the same recurrent weight matrix <M>{String.raw`T`}</M> times. Pascanu, Mikolov and Bengio (&quot;On the difficulty of training recurrent neural networks&quot;, 2013) state it in terms of the largest eigenvalue of the recurrent weight matrix: it is sufficient for it to be smaller than 1 for long-term components to vanish, and necessary for it to be larger than 1 for gradients to explode (Section 2.1, &quot;The mechanics&quot;). With a nonlinearity whose slope is bounded by <M>{String.raw`\gamma`}</M> the threshold becomes <M>{String.raw`1/\gamma`}</M>. Their proof is the derivation above, a power iteration argument. Their remedy for explosions is clipping the gradient norm.
        </p>
      </InTheWild>
      <GoesWrong
        title="A recurrence that is fine for 20 steps and wrong at 200"
        symptom={<>A linear state update or an RNN looks stable on short test sequences, then diverges on long ones.</>}
        cause={<>Its spectral radius is slightly above 1, say 1.02. Then <code>1.02**20</code> is 1.49, which nobody notices, and <code>1.02**200</code> is about 52.5.</>}
        fix={<>Compute <code>np.max(np.abs(np.linalg.eigvals(A)))</code> for the repeated matrix, and test on sequences as long as the longest ones you will meet in production.</>}
      />
      <GoDeeper to="/advanced/iterative-solvers#power-iteration-properly">The advanced lesson on iterative solvers (A8) proves the convergence rate of power iteration and shows what to use when the top eigenvalues are close.</GoDeeper>

      <H3>When it fails: defective matrices</H3>
      <p>
        Diagonalizing needs <M>{String.raw`n`}</M> independent eigenvectors, so that <M>{String.raw`P`}</M> can be inverted. Does a matrix always have enough? No, and the simplest counterexample is the shear <M>{String.raw`A = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M>. Run lesson 10A&apos;s recipe. The determinant <M>{String.raw`\det(A - \lambda I) = (1 - \lambda)^2`}</M> is zero at <M>{String.raw`\lambda = 1`}</M> twice. For the eigenvectors, <M>{String.raw`A - I = \begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}`}</M>, and its null space (<Link to="/course/05a-column-and-null-space#null-space-every-input-that-vanishes">lesson 05A</Link>) is the vectors with <M>{String.raw`y = 0`}</M>: the x axis only, dimension 1. Two eigenvalues but one eigen line. Compare the identity, where <M>{String.raw`I - I = 0`}</M> has null space of dimension 2 and every direction is an eigenvector. A repeated root can mean plenty of eigenvectors or too few, and the null-space dimension of <M>{String.raw`A - \lambda I`}</M> tells you which. A matrix with too few is called <Term id="defective-matrix">defective</Term>.
      </p>
      <ShearFig />
      <p>
        The damage shows up in powers. Multiply the shear by itself: <M>{String.raw`A^2 = \begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}`}</M>, and in general <M>{String.raw`A^{k} = \begin{bmatrix} 1 & k \\ 0 & 1 \end{bmatrix}`}</M>, so <M>{String.raw`(0, 1)`}</M> goes to <M>{String.raw`(k, 1)`}</M>. The growth is linear in <M>{String.raw`k`}</M>, not <M>{String.raw`\lambda^{k} = 1`}</M>. A defective matrix generally grows like <M>{String.raw`k\,\lambda^{k-1}`}</M>, a polynomial factor on top of the eigenvalue power, because there is no second eigen-direction to absorb the sliding. Try it in the first widget: pick &quot;Shear&quot; and press Play.
      </p>
      <h4>Running example: a tracker that drifts</h4>
      <p>
        The constant-velocity model of the fall detector is exactly this matrix. A keypoint has position <M>{String.raw`p`}</M> in pixels and velocity <M>{String.raw`v`}</M> in pixels per frame, and each frame it predicts <M>{String.raw`p \leftarrow p + v`}</M>, <M>{String.raw`v \leftarrow v`}</M>, which is <M>{String.raw`F = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}`}</M>, the shear. Its eigenvalues are 1 and 1, so it neither decays nor explodes by the spectral radius rule, yet a velocity error of 2 pixels per frame turns into a position error of <M>{String.raw`2k`}</M>: 30 pixels after 15 frames, half a second at 30 frames per second. With no detections to correct it, the prediction drifts steadily. The next section shows what a measurement update does to this matrix.
      </p>
      <p>
        There is a second danger, nearly defective matrices. Take <M>{String.raw`\begin{bmatrix} 1 & 1 \\ \varepsilon & 1 \end{bmatrix}`}</M>. Its eigenvalues are <M>{String.raw`1 \pm \sqrt{\varepsilon}`}</M>, so a nudge of <M>{String.raw`10^{-8}`}</M> moves them by <M>{String.raw`10^{-4}`}</M>, much more than the nudge. Its eigenvectors are <M>{String.raw`(1, \sqrt{\varepsilon})`}</M> and <M>{String.raw`(1, -\sqrt{\varepsilon})`}</M>, nearly parallel, so <M>{String.raw`P`}</M> is nearly singular. The code shows all of it, and also a case where the spectral radius is below 1 and yet the length grows to 39 before it falls, because the matrix is defective.
      </p>
      <Code lang="python" file="defective.py">{String.raw`
import numpy as np
import scipy.linalg as sla

A = np.array([[1.0, 1.0],
              [0.0, 1.0]])                          # the shear, shape (2, 2)
w, P = np.linalg.eig(A)
print("eigenvalues", w)
print("eigenvector columns of P:\n", P)
print("cond(P) = %.3e" % np.linalg.cond(P))
print("reconstruction error |P D P^-1 - A| = %.3e" % np.abs(P @ np.diag(w) @ np.linalg.inv(P) - A).max())

# powers grow linearly (k * lam^(k-1)) instead of like lam^k = 1
for k in (1, 10, 100):
    print("A^%d[0, 1] =" % k, np.linalg.matrix_power(A, k)[0, 1])

# nearly defective: perturb the lower-left corner by eps
for eps in (1e-4, 1e-6, 1e-8):
    B = A + np.array([[0.0, 0.0], [eps, 0.0]])
    wb, Pb = np.linalg.eig(B)
    print("eps=%.0e  eigenvalues moved by %.1e (sqrt(eps)=%.1e)  cond(P)=%.1e"
          % (eps, np.abs(wb - 1).max(), np.sqrt(eps), np.linalg.cond(Pb)))

# the safe alternative for the nearly defective B: Schur form B = Z T Z^T, Z orthogonal
T, Z = sla.schur(B)                                  # real Schur form, T upper triangular here
print("Schur T diagonal:", np.diag(T), " cond(Z) =", np.linalg.cond(Z), " |Z T Z^T - B| =", np.abs(Z @ T @ Z.T - B).max())

# spectral radius below 1 does not mean "shrinks every step": eigenvalue 0.9 twice, but defective
S = np.array([[0.9, 10.0], [0.0, 0.9]])
x = np.array([0.0, 1.0])
for k in range(1, 51):
    x = S @ x
    if k in (1, 10, 20, 50):
        print("step %2d  |x| = %.2f" % (k, np.linalg.norm(x)))
`}</Code>
      <p>
        Compare the numbers. NumPy returns two eigenvector columns that are the same line (up to sign), a condition number near <M>{String.raw`10^{16}`}</M> and a reconstruction that is off by 1. The perturbed eigenvalues move like <M>{String.raw`\sqrt{\varepsilon}`}</M>, and the condition number of <M>{String.raw`P`}</M> grows like <M>{String.raw`1/\sqrt{\varepsilon}`}</M>. The Schur form (<code>scipy.linalg.schur</code> returns <M>{String.raw`T`}</M> and an orthogonal <M>{String.raw`Z`}</M> with <M>{String.raw`B = Z T Z^\top`}</M>, eigenvalues on the diagonal of <M>{String.raw`T`}</M>) has condition number 1 for the same matrix.
      </p>
      <GoesWrong
        title="A diagonalization that reconstructs badly"
        symptom={<><code>P @ np.diag(lam) @ np.linalg.inv(P)</code> does not match <code>A</code>, or <code>inv(P)</code> returns huge numbers, for a matrix you expected to be fine.</>}
        cause={<>The matrix is nearly defective, so two eigenvector columns of <code>P</code> are almost parallel and <code>P</code> is ill-conditioned.</>}
        fix={<>Print <code>np.linalg.cond(P)</code> after every <code>eig</code>. When it is large, do not build the decomposition. Use the Schur form from <code>scipy.linalg.schur</code>, whose basis is orthogonal, or the SVD (<Link to="/course/12a-svd">lesson 12A</Link>) if you only need a stable factorization.</>}
      />
      <p>
        <b>Result.</b> Symmetric matrices are never defective: they always have a full set of perpendicular eigenvectors (<Link to="/course/11-symmetric-matrices">lesson 11</Link>). The SVD (<Link to="/course/12a-svd">lesson 12A</Link>) needs no eigenvectors of <M>{String.raw`A`}</M> at all and exists for every matrix. <b>Intuition.</b> Defectiveness is an accident of asking one basis to serve both input and output. Symmetry rules it out, and the SVD sidesteps it by using two different bases.
      </p>

      <H3>Complex eigenvalues are rotations</H3>
      <p>
        Take the 90 degree rotation <M>{String.raw`R = \begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}`}</M>. It turns every direction, so no real vector is merely scaled. Run the recipe anyway: <M>{String.raw`\det(R - \lambda I) = \lambda^2 + 1 = 0`}</M>, so <M>{String.raw`\lambda = \pm i`}</M> where <M>{String.raw`i^2 = -1`}</M>. The algebra still works, and the eigenvalues now carry the rotation. For the rotate-and-scale matrix <M>{String.raw`\begin{bmatrix} a & -b \\ b & a \end{bmatrix}`}</M> the polynomial is <M>{String.raw`\lambda^2 - 2a\lambda + (a^2 + b^2) = 0`}</M>, so <M>{String.raw`\lambda = a \pm ib`}</M>.
      </p>
      <Note kind="key" label="Quick refresher: complex numbers as arrows">
        <p>
          The number <M>{String.raw`a + ib`}</M> is the point <M>{String.raw`(a, b)`}</M> in a plane. Its modulus is <M>{String.raw`r = \sqrt{a^2 + b^2}`}</M>, its distance from 0, and its angle <M>{String.raw`\theta`}</M> is measured from the positive real axis. So <M>{String.raw`a + ib = r(\cos\theta + i\sin\theta) = r\,e^{i\theta}`}</M>. Multiplying two such numbers multiplies the moduli and adds the angles, so the <M>{String.raw`k`}</M>-th power has modulus <M>{String.raw`r^{k}`}</M> and angle <M>{String.raw`k\theta`}</M>. Example: <M>{String.raw`0.78 + 0.45i`}</M> has <M>{String.raw`r = 0.9`}</M> and <M>{String.raw`\theta = 30^\circ`}</M>.
        </p>
      </Note>
      <Math>{String.raw`\lambda = a \pm ib = r\,e^{\pm i\theta}`}</Math>
      <p>
        Here is why that is a rotation. Repeated multiplication gives <M>{String.raw`\lambda^{k} = r^{k} e^{ik\theta}`}</M>: each step the length is multiplied by <M>{String.raw`r`}</M> and the direction turns by <M>{String.raw`\theta`}</M>. So <M>{String.raw`r < 1`}</M> spirals in, <M>{String.raw`r = 1`}</M> circles forever, and <M>{String.raw`r > 1`}</M> spirals out. Try it in the widget below: the sliders set <M>{String.raw`r`}</M> and <M>{String.raw`\theta`}</M>, the readout recovers them from the eigenvalues, and the stability rule is the one from the first section, every <M>{String.raw`|\lambda| < 1`}</M>.
      </p>
      <RepeatedMap mode="polar" id="m10b-spiral" title="Rotate and scale" />
      <p>
        <b>Result.</b> A real matrix has complex eigenvalues in conjugate pairs <M>{String.raw`a \pm ib`}</M>. On the real plane a pair acts as &quot;turn by <M>{String.raw`\theta`}</M> and scale by <M>{String.raw`r`}</M>&quot; each step, with <M>{String.raw`r`}</M> the modulus and <M>{String.raw`\theta`}</M> the angle of <M>{String.raw`a + ib`}</M>. A general 2×2 matrix with such eigenvalues traces tilted ellipses rather than circles, but the shrink factor and the turn per step are the same. <b>Intuition.</b> A 2D rotation has no invariant direction in the real plane, so its eigen-structure has to live in the complex plane, where it is simply the number <M>{String.raw`e^{i\theta}`}</M>. In 3D a rotation keeps one real eigenvector, its axis, with eigenvalue 1, and a complex pair of modulus 1 for the turn.
      </p>
      <Table label="Eigenvalue type and behavior">
        <thead>
          <tr><th>Eigenvalues</th><th>Trajectory</th><th>Stability</th><th>Example</th></tr>
        </thead>
        <tbody>
          <tr><td>Real, <M>{String.raw`\lambda > 1`}</M></td><td>Stretches along its eigen line</td><td>Unstable</td><td>Preset &quot;Grows&quot;</td></tr>
          <tr><td>Real, <M>{String.raw`0 < \lambda < 1`}</M></td><td>Slides into the origin along its line</td><td>Stable</td><td>Preset &quot;Dies out&quot;</td></tr>
          <tr><td>Real, <M>{String.raw`\lambda < 0`}</M></td><td>Alternates sides each step</td><td>Stable if <M>{String.raw`\lvert\lambda\rvert < 1`}</M></td><td>Preset &quot;Flips&quot;</td></tr>
          <tr><td>Complex, <M>{String.raw`\lvert\lambda\rvert < 1`}</M></td><td>Spiral in</td><td>Stable</td><td>0.9, 30°</td></tr>
          <tr><td>Complex, <M>{String.raw`\lvert\lambda\rvert = 1`}</M></td><td>Circle or ellipse</td><td>Neither grows nor decays</td><td>Pure rotation</td></tr>
          <tr><td>Complex, <M>{String.raw`\lvert\lambda\rvert > 1`}</M></td><td>Spiral out</td><td>Unstable</td><td>1.08, 30°</td></tr>
          <tr><td>Repeated, defective</td><td>Slides sideways, grows like <M>{String.raw`k`}</M></td><td>Unstable at <M>{String.raw`\lvert\lambda\rvert = 1`}</M>, long transient below</td><td>The shear</td></tr>
        </tbody>
      </Table>
      <p>
        Read the angle off numerically. The block builds a rotation by 30 degrees scaled by 0.9, recovers both numbers from <code>eigvals</code>, finds the axis of a 3D rotation, and closes the loop on the tracker.
      </p>
      <Code lang="python" file="rotation_eigs.py">{String.raw`
import numpy as np

# rotate by 30 degrees and scale by 0.9
th, r = np.radians(30.0), 0.9
A = r * np.array([[np.cos(th), -np.sin(th)],
                  [np.sin(th),  np.cos(th)]])       # shape (2, 2)
lam = np.linalg.eigvals(A)
print("eigenvalues", np.round(lam, 4))
print("moduli", np.round(np.abs(lam), 4), " angles (deg)", np.round(np.degrees(np.angle(lam)), 2))

# 100 steps: the length shrinks by 0.9 each step, the direction turns by 30 degrees each step
x = np.array([1.0, 0.0])
for _ in range(100):
    x = A @ x
print("after 100 steps: |x| = %.3e, 0.9**100 = %.3e" % (np.linalg.norm(x), 0.9 ** 100))

# a 3D rotation about the axis (1, 2, 2)/3 by 50 degrees: the axis is the eigenvector for eigenvalue 1
axis = np.array([1.0, 2.0, 2.0]) / 3.0
K = np.array([[0, -axis[2], axis[1]], [axis[2], 0, -axis[0]], [-axis[1], axis[0], 0]])
t = np.radians(50.0)
R = np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K   # Rodrigues formula, shape (3, 3)
w, V = np.linalg.eig(R)
print("3D eigenvalues", np.round(w, 4), " angles (deg)", np.round(np.degrees(np.angle(w)), 2))
i = np.argmin(np.abs(w - 1))
print("eigenvector for 1:", np.round(V[:, i].real, 4), " axis:", np.round(axis, 4))

# the fall-detection tracker (alpha-beta filter, dt = 1): error dynamics E = (I - K H) F
alpha, beta = 0.5, 0.2
F = np.array([[1.0, 1.0], [0.0, 1.0]])             # constant velocity: a shear
KH = np.array([[alpha, 0.0], [beta, 0.0]])         # gain times H = [1, 0]
E = (np.eye(2) - KH) @ F
lam = np.linalg.eigvals(E)
print("predict only, eigenvalues of F:", np.linalg.eigvals(F))
print("with measurements, E =", E.tolist(), " eigenvalues", np.round(lam, 4), " |lam| =", np.round(np.abs(lam), 4))
print("spectral radius:", np.max(np.abs(lam)), " 0.707**10 =", round(0.7071 ** 10, 4))
`}</Code>
      <p>
        The last lines finish the running example. A tracker that blends each detection into its prediction moves the position estimate a fraction <M>{String.raw`\alpha`}</M> toward the detection and the velocity estimate by <M>{String.raw`\beta`}</M> times the miss. Write the error as (position, velocity). Prediction applies the shear <M>{String.raw`F`}</M>, and the correction removes a share <M>{String.raw`\alpha`}</M> of the position error and subtracts <M>{String.raw`\beta`}</M> times it from the velocity error, so the error matrix is <M>{String.raw`E = \begin{bmatrix} 1-\alpha & 0 \\ -\beta & 1 \end{bmatrix} F = \begin{bmatrix} 1-\alpha & 1-\alpha \\ -\beta & 1-\beta \end{bmatrix}`}</M>. With <M>{String.raw`\alpha = 0.5`}</M> and <M>{String.raw`\beta = 0.2`}</M> its eigenvalues are <M>{String.raw`0.65 \pm 0.28i`}</M>, modulus 0.71. The error spirals into zero and shrinks about 29% per frame, so after 10 frames it is 3% of its start. The measurement update moved the eigenvalues from the defective pair at 1 to a stable complex pair inside the unit circle. A Kalman filter with its gain frozen is such a tracker, with gains chosen from the noise levels. If a gain is set badly the pair can sit outside, and the track diverges.
      </p>

      <ReadingPaper
        paper="Brin and Page, The Anatomy of a Large-Scale Hypertextual Web Search Engine (Computer Networks, 1998)"
        href="https://research.google/pubs/the-anatomy-of-a-large-scale-hypertextual-web-search-engine/"
        read={[
          <>Section 2.1, &quot;PageRank: bringing order to the Web&quot;, and Section 2.1.1, &quot;Description of PageRank calculation&quot;: the definition, the damping factor and the one-line formula.</>,
          <>Section 2.1.2, &quot;Intuitive justification&quot;: the random surfer.</>,
          <>The &quot;bill clinton&quot; sample results (&quot;Figure 4. Sample Results from Google&quot; in Section 5, Results and Performance, of the online version at infolab.stanford.edu): the paper&apos;s worked example of what the rank does to a result list.</>,
        ]}
        skip={[
          <>The architecture, crawling, indexing and storage sections: a systems tour of the 1998 prototype. Interesting, but not about eigenvalues.</>,
          <>Section 2.2 on anchor text, and the discussion of related work, until you want the search-engine context.</>,
        ]}
        notation={[
          ['PR(A)', <M key="ra">{String.raw`r_A`}</M>, <>Rank of page A, one entry of the rank vector</>],
          ['d', <M key="d">{String.raw`d`}</M>, <>The damping factor, usually 0.85</>],
          [<>T₁, …, Tₙ</>, <>pages linking to A</>, <>The nonzero entries of row A of the link matrix</>],
          [<>C(T)</>, <>out-link count of page T</>, <>Each nonzero entry in column T of M is 1/C(T)</>],
          [<>&quot;principal eigenvector of the normalized link matrix&quot;</>, <>eigenvector of <M>{String.raw`G`}</M> for eigenvalue 1</>, <>The stationary distribution of the chain</>],
        ]}
        keyFigure={
          <>
            The formula after &quot;PageRank is defined as follows&quot; in Section 2.1.1: <M>{String.raw`PR(A) = (1-d) + d\,\bigl(PR(T_1)/C(T_1) + \dots + PR(T_n)/C(T_n)\bigr)`}</M>. Each page&apos;s rank is a fixed mix of a constant and the shares its in-linking pages hand over. Read it as one row of <M>{String.raw`\mathbf{r} = d\,M\mathbf{r} + \text{const}`}</M>, then as one step of power iteration. Watch two traps. The paper also says the ranks sum to one, but with the constant <M>{String.raw`(1-d)`}</M> as printed they would sum to the number of pages, so our <M>{String.raw`G`}</M> uses <M>{String.raw`(1-d)/N`}</M>, which differs only by a factor <M>{String.raw`N`}</M>. And the surfer paragraph says <M>{String.raw`d`}</M> is the chance of getting bored, while the formula uses <M>{String.raw`d`}</M> as the chance of following a link; the formula and the value 0.85 are the ones to trust.
          </>
        }
        claims={[
          [<>A link-based rank, computed offline for the whole web, orders pages by importance better than text matching alone.</>, <>Example queries such as &quot;bill clinton&quot; in the sample results of Section 5, which the authors judge to be good. There is no controlled benchmark or user study. They say a complete user evaluation is beyond the paper.</>],
          [<>The rank is cheap enough to compute at web scale.</>, <>&quot;a PageRank for 26 million Web pages can be computed in a few hours on a medium size workstation.&quot; The paper&apos;s link maps hold as many as 518 million hyperlinks.</>],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'MIT 18.06 Linear Algebra, lecture 22: Diagonalization and powers of A (Gilbert Strang, Spring 2010)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-22-diagonalization-and-powers-of-a/', why: 'Diagonalizing a matrix to compute its powers and to solve difference equations, worked step by step on the board.' },
          { title: 'Numerical Linear Algebra, Lecture 27: Rayleigh quotient, inverse iteration (Trefethen and Bau, SIAM, 1997)', href: 'https://doi.org/10.1137/1.9780898719574', why: 'Power iteration, its convergence rate and the Rayleigh quotient, with the shifted fix for close eigenvalues, in a few pages.' },
          { title: 'On the difficulty of training recurrent neural networks (Pascanu, Mikolov and Bengio, 2013)', href: 'https://arxiv.org/abs/1211.5063', why: 'The eigenvalue argument for exploding and vanishing gradients, as a short paper to practice reading on.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Before trusting any iterated linear system (a tracker, a recurrent layer, a power method), compute <code>np.max(np.abs(np.linalg.eigvals(A)))</code> for the repeated matrix. Above 1 it explodes, below 1 it decays, and at 1 look for a defective matrix that drifts. Check <code>np.linalg.cond(P)</code> after every <code>eig</code>, and fall back on Schur or the SVD when it is large. In an RNN the number to watch is the largest eigenvalue magnitude of the recurrent matrix: clip gradients, and initialize it near 1.
        </p>
      </Note>

      <Checks>
        <Check q="A 2×2 matrix has eigenvalues 2 and 0.5. Start from a generic point and apply the matrix 20 times. Where does the point end up, and what happens if the eigenvalues are 1 and 0.5 instead?">
          <p>
            Write the start as <M>{String.raw`c_1 \mathbf{v}_1 + c_2 \mathbf{v}_2`}</M>. After 20 steps it is <M>{String.raw`c_1 2^{20} \mathbf{v}_1 + c_2 0.5^{20} \mathbf{v}_2`}</M>. The first piece has grown by <M>{String.raw`2^{20} \approx 10^{6}`}</M> and the second shrank to about <M>{String.raw`10^{-6}`}</M>, a ratio near <M>{String.raw`10^{-12}`}</M>. So the point sits a million times further out, on the line of <M>{String.raw`\mathbf{v}_1`}</M> up to numerical error. With eigenvalues 1 and 0.5 the first piece stays <M>{String.raw`c_1 \mathbf{v}_1`}</M> and the second dies, so the point settles to the fixed point <M>{String.raw`c_1 \mathbf{v}_1`}</M>: not zero, and its place on the line depends on the start, as with the chain of the first section.
          </p>
        </Check>
        <Check q="Your RNN training loss blows up after about 50 time steps. What would you compute about the recurrent weight matrix to confirm the diagnosis, and what is the symptom if the opposite happens?">
          <p>
            Compute its spectral radius, <code>np.max(np.abs(np.linalg.eigvals(W)))</code>. With a spectral radius of 1.1, <M>{String.raw`1.1^{50} \approx 117`}</M>: a factor that was invisible at 10 steps (<M>{String.raw`1.1^{10} \approx 2.6`}</M>) has exploded by step 50. Pascanu et al. say the radius above 1 is necessary for explosion (above <M>{String.raw`1/\gamma`}</M> for a nonlinearity with slope bound <M>{String.raw`\gamma`}</M>), so a value well below it rules the diagnosis out. The opposite is a spectral radius of 0.9: <M>{String.raw`0.9^{50} \approx 0.005`}</M>, so the gradient from step 50 reaches the first step at half a percent of its size and the network cannot learn long-range dependencies. Training then looks fine and the loss is stuck, instead of blowing up. The fixes differ: clip the gradient norm for explosions, and initialize or constrain the radius near 1 for vanishing.
          </p>
        </Check>
        <Check q="A matrix has eigenvalues 0.8 ± 0.6i. Describe the trajectory of repeated multiplication, and say what changes if they become 0.7 ± 0.6i.">
          <p>
            The modulus is <M>{String.raw`\sqrt{0.8^2 + 0.6^2} = 1`}</M> and the angle is <M>{String.raw`\arctan(0.6/0.8) \approx 36.9^\circ`}</M>. So each step turns by 36.9 degrees and keeps the size scale: a circle or an ellipse, and one full turn takes about 9.8 steps. Nothing grows or decays. With <M>{String.raw`0.7 \pm 0.6i`}</M> the modulus is <M>{String.raw`\sqrt{0.85} \approx 0.92`}</M> and the angle is about 40.6 degrees, so the path spirals in: after 20 steps the length is <M>{String.raw`0.92^{20} \approx 0.2`}</M> of the start. A change of 0.1 in one entry moved the matrix from neutrally stable to stable, which is why a modulus near 1 needs care.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
