import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { CurveFitStepper } from '../widgets/m16b/CurveFitStepper'
import { DampingDial } from '../widgets/m16b/DampingDial'
import { BaSparsityFig } from '../widgets/m16b/figures'
import '../styles/m16b.css'

export default function M16bGaussNewtonAndLm() {
  return (
    <div className="m16b">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/07-least-squares#the-error-is-perpendicular-the-normal-equations">lesson 07</Link>: least squares minimizes the sum of squared residuals, and its answer solves the <Term id="normal-equations">normal equations</Term> <M>{String.raw`A^\top A\,\mathbf{x} = A^\top\mathbf{b}`}</M>, because the leftover error is perpendicular to the columns of A.
          </li>
          <li>
            From <Link to="/course/14-derivative-is-linear#linearizing-a-model">lesson 14</Link>: near a point a function is its value plus the <Term id="jacobian">Jacobian</Term> times the step, and an m×n Jacobian maps n parameter changes to m output changes.
          </li>
          <li>
            From <Link to="/course/16a-curvature-and-newton#newton-s-method">lesson 16A</Link>: Newton solves <M>{String.raw`H\boldsymbol\delta = -\nabla f`}</M>, and a Hessian with a tiny or negative eigenvalue makes that step unsafe.
          </li>
        </ul>
      </Refresher>

      <p>
        Your shelf-counting pipeline has a first guess of the camera pose and wants the best one. Your calibration script has a lens model with a dozen numbers and wants the values that make the checkerboard corners land where they were seen. Both are least-squares problems, but the model is not linear in the numbers you are solving for, so <Link to="/course/07-least-squares">lesson 07</Link> does not apply directly. Can its machinery still do the work, and what stops a step from flinging you off into nowhere?
      </p>

      <H3>Nonlinear least squares</H3>
      <p>
        Start with what we measure and what the model predicts. For each of m measurements, the <b>residual</b> is the data minus the model's prediction. Stack the m residuals into a vector <M>{String.raw`\mathbf{r}(\mathbf{x}) \in \mathbb{R}^m`}</M>, where <M>{String.raw`\mathbf{x}\in\mathbb{R}^n`}</M> holds the n parameters. The cost is half the sum of squares, <M>{String.raw`f(\mathbf{x}) = \tfrac12\lVert\mathbf{r}(\mathbf{x})\rVert^2`}</M>. The half is only there to cancel a 2 later. Each term of <M>{String.raw`\mathbf{r}`}</M> is a <Term id="residual">residual</Term> as in lesson 06.
      </p>
      <p>
        In lesson 07 the model was linear, <M>{String.raw`\mathbf{r} = \mathbf{b} - A\mathbf{x}`}</M>. Every residual is a flat function of x, so the cost is a perfect bowl, and one solve of the normal equations reaches the bottom. In <Term id="nonlinear-least-squares">nonlinear least squares</Term> the model bends: an exponential, a camera projection, a lens distortion. The bowl bends too, and no single solve reaches the bottom. The plan is to keep what worked, a bowl we can solve exactly, and rebuild it at every step.
      </p>
      <h4>By hand: two measurements, one parameter</h4>
      <p>
        Take the model <M>{String.raw`y = e^{b t}`}</M> with one unknown b, and two measurements: at <M>{String.raw`t=1`}</M> we saw <M>{String.raw`y=2`}</M>, and at <M>{String.raw`t=2`}</M> we saw <M>{String.raw`y=5`}</M>. Try <M>{String.raw`b = 0.5`}</M>. The model predicts <M>{String.raw`e^{0.5} = 1.6487`}</M> and <M>{String.raw`e^{1} = 2.7183`}</M>. The residuals are data minus model:
      </p>
      <Math>{String.raw`\mathbf{r}(0.5) = \begin{bmatrix} 2 - 1.6487 \\ 5 - 2.7183 \end{bmatrix} = \begin{bmatrix} 0.3513 \\ 2.2817 \end{bmatrix}, \qquad f = \tfrac12(0.3513^2 + 2.2817^2) = 2.665.`}</Math>
      <p>
        Both residuals are positive, so b is too small. How much to raise it is the question, and the next section answers it with the Jacobian. The shape to remember: two residuals and one parameter will give a Jacobian with 2 rows and 1 column.
      </p>
      <Note kind="question" label="Predict first">
        <p>
          The Jacobian of <M>{String.raw`\mathbf{r}`}</M> (<Link to="/course/14-derivative-is-linear">lesson 14</Link>) is the best straight-line picture of the residuals near the current point. If we replace each residual by that straight-line picture, what happens to the cost? It becomes a true quadratic bowl again, and lesson 07 can find its bottom. Guess before you read on: will the bottom of that bowl also be the bottom of the real, bent cost?
        </p>
      </Note>
      <p>
        Almost never, in one step. The bowl is a local copy of the real cost, good only near where it was built. That is why the method repeats, and why the second half of this lesson is about how far to trust each copy.
      </p>
      <Table label="How big are the residual vector and the Jacobian?">
        <thead>
          <tr>
            <th>Problem</th>
            <th>Residuals m</th>
            <th>Parameters n</th>
            <th>Jacobian J</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Line fit, lesson 07</td>
            <td className="num">one per point</td>
            <td className="num">2</td>
            <td>m×2, the same at every point (it is minus A)</td>
          </tr>
          <tr>
            <td>Exponential fit, below</td>
            <td className="num">8</td>
            <td className="num">2</td>
            <td>8×2, changes with a and b</td>
          </tr>
          <tr>
            <td>Homography, N matches</td>
            <td className="num">2N</td>
            <td className="num">8</td>
            <td>2N×8</td>
          </tr>
          <tr>
            <td>Plate pose, 40 rim points</td>
            <td className="num">80</td>
            <td className="num">2</td>
            <td>80×2</td>
          </tr>
          <tr>
            <td>Bundle adjustment</td>
            <td className="num">2 per observation</td>
            <td className="num">6 per camera, 3 per point</td>
            <td>huge and mostly zeros</td>
          </tr>
        </tbody>
      </Table>
      <h4>Running example: shelf counting, refining a homography</h4>
      <p>
        A direct linear solve (<Link to="/course/12b-using-the-svd#solving-ah-0">lesson 12B</Link>) gives a first homography H from the shelf photo to the shelf plane. It minimizes an algebraic quantity that is convenient, not the pixel error you care about. To refine it, keep 8 free numbers (the ninth entry is fixed to 1) and minimize the <Term id="reprojection-error">reprojection error</Term>: for each of N matched points, project the plane point through H and compare with the detected pixel. Each match gives two residuals, u and v, so the residual vector has 2N entries and the Jacobian is 2N×8. The code below does it with <code>scipy.optimize.least_squares</code>, which we meet again at the end of the lesson.
      </p>
      <Code lang="python" file="homography_refine.py">{String.raw`
import numpy as np
from scipy.optimize import least_squares

rng = np.random.default_rng(0)
H_true = np.array([[0.9, 0.1, 50.0], [-0.05, 0.8, 40.0], [4e-4, 2e-4, 1.0]])

def project(H, P):                       # P is (N, 2) shelf-plane points, returns (N, 2) pixels
    q = np.c_[P, np.ones(len(P))] @ H.T  # rows are (u w, v w, w)
    return q[:, :2] / q[:, 2:3]

N = 12
P = rng.uniform(0, 1000, size=(N, 2))
uv = project(H_true, P) + rng.normal(0, 3.0, size=(N, 2))   # 3 px detector noise

# 1. direct linear solve: null vector of a (2N, 9) matrix
rows = []
for (x, y), (u, v) in zip(P, uv):
    rows.append([x, y, 1, 0, 0, 0, -u * x, -u * y, -u])
    rows.append([0, 0, 0, x, y, 1, -v * x, -v * y, -v])
H0 = np.linalg.svd(np.array(rows))[2][-1].reshape(3, 3)
H0 = H0 / H0[2, 2]

# 2. refine the 8 free numbers (H[2, 2] stays 1) by minimizing reprojection error
def resid(h):                            # shape (2N,)
    H = np.append(h, 1.0).reshape(3, 3)
    return (project(H, P) - uv).ravel()

rms = lambda r: np.sqrt(np.mean(r ** 2))
h0 = H0.ravel()[:8]
sol = least_squares(resid, h0, method="lm")
print("residual shape", resid(h0).shape, " Jacobian shape", sol.jac.shape)
print("RMS reprojection error before:", round(rms(resid(h0)), 4), "px   after:", round(rms(sol.fun), 4), "px")
print("function evaluations:", sol.nfev)
# prints:
# residual shape (24,)  Jacobian shape (24, 8)
# RMS reprojection error before: 2.0049 px   after: 1.918 px
# function evaluations: 4
`}</Code>
      <p>
        The gain is modest here because the direct solve is already close, and four function evaluations is typical when the start is good. The shapes are the point: 24 residuals, 8 parameters, a 24×8 Jacobian. With badly scaled pixel coordinates the direct solve starts much worse, which is one reason <Link to="/course/17-numerics#normalize-before-you-solve">lesson 17</Link> asks you to normalize points first.
      </p>

      <H3>Gauss-Newton</H3>
      <p>
        Back to the two-measurement example. We want the step δ that lowers the cost, starting at <M>{String.raw`b=0.5`}</M>. Differentiate each residual with respect to b: <M>{String.raw`r_i = y_i - e^{b t_i}`}</M> gives <M>{String.raw`\partial r_i/\partial b = -t_i e^{b t_i}`}</M>. At <M>{String.raw`b=0.5`}</M>:
      </p>
      <Math>{String.raw`J = \begin{bmatrix} -1\cdot e^{0.5} \\ -2\cdot e^{1} \end{bmatrix} = \begin{bmatrix} -1.6487 \\ -5.4366 \end{bmatrix} \quad (2\times 1).`}</Math>
      <p>
        The straight-line picture of the residuals is <M>{String.raw`\mathbf{r}(b+\delta) \approx \mathbf{r} + J\delta`}</M>. Now choose δ to make the length of <M>{String.raw`\mathbf{r}+J\delta`}</M> as small as possible. That is lesson 07 with the matrix A replaced by J and the data b replaced by <M>{String.raw`-\mathbf{r}`}</M>. For one unknown the answer is a projection onto a line, <M>{String.raw`\delta = -J^\top\mathbf{r}/J^\top J`}</M>:
      </p>
      <Math>{String.raw`J^\top\mathbf{r} = (-1.6487)(0.3513) + (-5.4366)(2.2817) = -12.98, \quad J^\top J = 2.718 + 29.556 = 32.27, \quad \delta = \frac{12.98}{32.27} = 0.402.`}</Math>
      <p>
        So the new parameter is <M>{String.raw`b = 0.902`}</M>. The new error from the straight-line picture is <M>{String.raw`\mathbf{r}+J\delta = (0.3513 - 0.663,\ 2.2817 - 2.187) = (-0.312,\ 0.0946)`}</M>, and its dot product with the column J is <M>{String.raw`(-1.6487)(-0.312) + (-5.4366)(0.0946) \approx 0`}</M>: perpendicular, as in lesson 07. The linear model promised a cost of 0.053. The true cost at 0.902 is 0.689. That is far better than 2.665 but not the promise, because the exponential curves away from its tangent. Re-linearize at the new point and repeat:
      </p>
      <Table label="Gauss-Newton on the two-measurement example">
        <thead>
          <tr>
            <th>Iteration</th>
            <th>b</th>
            <th>cost f</th>
            <th>step δ</th>
          </tr>
        </thead>
        <tbody>
          <tr><td className="num">0</td><td className="num">0.5000</td><td className="num">2.6648</td><td className="num">+0.4023</td></tr>
          <tr><td className="num">1</td><td className="num">0.9023</td><td className="num">0.6887</td><td className="num">-0.0926</td></tr>
          <tr><td className="num">2</td><td className="num">0.8097</td><td className="num">0.0318</td><td className="num">-0.0099</td></tr>
          <tr><td className="num">3</td><td className="num">0.7998</td><td className="num">0.0265</td><td className="num">-0.0001</td></tr>
        </tbody>
      </Table>
      <p>
        The first step overshoots (0.902 instead of about 0.80), the next ones pull back, and from iteration 2 the steps shrink fast. The cost does not go to zero, because two measurements cannot be matched exactly by one parameter: what remains is the genuine misfit, and the method stops there.
      </p>
      <h4>With two parameters</h4>
      <p>
        With the model <M>{String.raw`y = a e^{bt}`}</M> and 8 measurements the parameter vector is <M>{String.raw`\mathbf{x} = (a, b)`}</M>, so <M>{String.raw`J`}</M> is 8×2. Its columns are <M>{String.raw`\partial r_i/\partial a = -e^{b t_i}`}</M> and <M>{String.raw`\partial r_i/\partial b = -a\,t_i e^{b t_i}`}</M>. Everything else is the same. The method has three beats: linearize at the current x, solve a lesson-07 least-squares problem for δ, set <M>{String.raw`\mathbf{x}\leftarrow\mathbf{x}+\boldsymbol\delta`}</M>. This is <Term id="gauss-newton">Gauss-Newton</Term>.
      </p>
      <h4>Derivation: Gauss-Newton from the linearized residual</h4>
      <Math>{String.raw`f(\mathbf{x}+\boldsymbol\delta) \approx \tfrac12\lVert \mathbf{r} + J\boldsymbol\delta\rVert^2`}</Math>
      <p>Replace the residual by its straight-line picture. The right side is a quadratic in δ.</p>
      <Math>{String.raw`\nabla_{\boldsymbol\delta}\,\tfrac12\lVert \mathbf{r} + J\boldsymbol\delta\rVert^2 = J^\top(\mathbf{r} + J\boldsymbol\delta)`}</Math>
      <p>The gradient of <M>{String.raw`\tfrac12\lVert\mathbf{u}\rVert^2`}</M> is <M>{String.raw`\mathbf{u}`}</M> times the Jacobian of <M>{String.raw`\mathbf{u}`}</M>, here <M>{String.raw`\mathbf{u} = \mathbf{r}+J\boldsymbol\delta`}</M> with Jacobian J (chain rule, lesson 14). The bottom of the bowl is where this is zero.</p>
      <Math label="(1)">{String.raw`J^\top(\mathbf{r} + J\boldsymbol\delta) = \mathbf{0} \quad\Longleftrightarrow\quad J^\top J\,\boldsymbol\delta = -J^\top\mathbf{r}`}</Math>
      <p>
        Insight: the left form says the new error <M>{String.raw`\mathbf{r}+J\boldsymbol\delta`}</M> is perpendicular to every column of J, which is exactly the picture of lesson 07, a projection onto the column space of J. The right form is lesson 07's normal equations with <M>{String.raw`A=J`}</M> and <M>{String.raw`\mathbf{b}=-\mathbf{r}`}</M>. Nothing new was needed except the Jacobian.
      </p>
      <p>
        <b>Result.</b> The gradient of the true cost is <M>{String.raw`\nabla f = J^\top\mathbf{r}`}</M>, so equation (1) reads <M>{String.raw`\boldsymbol\delta = -(J^\top J)^{-1}\nabla f`}</M>: Newton's step from <Link to="/course/16a-curvature-and-newton#newton-s-method">lesson 16A</Link> with the Hessian replaced by <M>{String.raw`J^\top J`}</M>. The true <Term id="hessian">Hessian</Term> is <M>{String.raw`J^\top J + \sum_i r_i\nabla^2 r_i`}</M>, and Gauss-Newton drops the second sum. <b>Intuition.</b> The dropped term is the curvature of the model weighted by the residuals, so it is small when either is small. In the hand example it is -25.4 against <M>{String.raw`J^\top J = 32.3`}</M> at the start (large residuals, a poor approximation, hence the overshoot) and -0.5 against 103.0 at b = 0.7998 (small residuals, so the steps there are almost exact Newton steps). The bonus is that <M>{String.raw`J^\top J`}</M> is always positive semidefinite (<Link to="/course/11-symmetric-matrices#quadratic-forms-ellipses-and-bowls">lesson 11</Link>), a bowl and never a saddle, so when J has full column rank the step always points downhill for the true cost.
      </p>
      <p>
        <b>Result.</b> In code, do not form <M>{String.raw`J^\top J`}</M>. Hand J and <M>{String.raw`-\mathbf{r}`}</M> to a least-squares solver (QR or SVD). <b>Intuition.</b> Forming <M>{String.raw`J^\top J`}</M> squares the <Term id="condition-number">condition number</Term> (<Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link>), which wastes half your digits for no reason. <code>np.linalg.lstsq(J, -r)</code> does the right thing.
      </p>

      <CurveFitStepper />
      <p>
        The widget fits <M>{String.raw`y = a e^{bt}`}</M> to the eight points above. The shaded map is the cost over (a, b), shaded more strongly where it is lower, and the green ring marks the best fit. In Gauss-Newton mode press Step and watch the thin path. From the default start the path wanders for several steps, with the jumps in b that you saw in the table. Now set Start a to 1.0 and Start b to -1.0: the curve starts flat and falling while the data rise, the linear model there is a terrible guide, and the first step throws b to about 14, far off the map (the marker changes colour and sits on the edge). Switch Method to Levenberg-Marquardt, keep the same start, and press Step again. The section below explains what changed.
      </p>
      <Code lang="python" file="gn_exponential.py">{String.raw`
import numpy as np
from scipy.optimize import least_squares

t = np.linspace(0, 2, 8)
y = np.array([1.806, 1.556, 2.571, 3.159, 4.128, 5.394, 6.714, 9.04])   # a = 1.5, b = 0.9 plus noise

def resid(x):                       # data minus model, shape (8,)
    return y - x[0] * np.exp(x[1] * t)

def jac(x):                         # Jacobian of the residual, shape (8, 2)
    e = np.exp(x[1] * t)
    return -np.stack([e, x[0] * t * e], axis=1)

# check the Jacobian against finite differences before trusting it
x = np.array([1.3, 0.7])
h = 1e-6
J_fd = np.stack([(resid(x + h * np.eye(2)[j]) - resid(x)) / h for j in range(2)], axis=1)
print("Jacobian max error vs finite differences:", np.abs(jac(x) - J_fd).max())

x = np.array([3.0, 0.0])
print("iter  a        b        cost")
for k in range(7):
    r, J = resid(x), jac(x)
    print(f"{k:3d}   {x[0]:.5f}  {x[1]:.5f}  {0.5 * r @ r:.6f}")
    delta = np.linalg.lstsq(J, -r, rcond=None)[0]       # least squares from lesson 07: A = J, b = -r
    pred = 0.5 * np.sum((r + J @ delta) ** 2)           # cost the linear model promises
    x = x + delta
    if k == 0:
        print("   J shape", J.shape, "delta", delta.round(4), "predicted cost", round(pred, 4), "true cost", round(0.5 * resid(x) @ resid(x), 4))
        print("   J^T (r + J delta) =", (J.T @ (r + J @ delta)).round(10))

sol = least_squares(resid, [3.0, 0.0], jac=jac, method="lm")
print("scipy lm:", sol.x.round(5), "cost", round(sol.cost, 6), "nfev", sol.nfev)
# prints:
# Jacobian max error vs finite differences: 1.0542911928368426e-05
# iter  a        b        cost
#   0   3.00000  0.00000  30.499555
#    J shape (8, 2) delta [-2.2817  1.1926] predicted cost 1.8377 true cost 5.4475
#    J^T (r + J delta) = [ 0. -0.]
#   1   0.71825  1.19258  5.447487
#   2   1.38417  0.79918  4.267500
#   3   1.46075  0.92329  0.233485
#   4   1.46739  0.90364  0.148135
#   5   1.46839  0.90296  0.148109
#   6   1.46841  0.90295  0.148109
# scipy lm: [1.46841 0.90295] cost 0.148109 nfev 8
`}</Code>
      <p>
        Read three things off the output. The analytic Jacobian matches finite differences to 1e-5, which is the right size for a step of 1e-6 and the check to run on any new Jacobian. The first step promised a cost of 1.84 and delivered 5.45, still down from 30.5 but far from the promise, the same overshoot as in the hand example. And the product <M>{String.raw`J^\top(\mathbf{r}+J\boldsymbol\delta)`}</M> prints as zero, which is equation (1). Gauss-Newton settles at a = 1.468, b = 0.903, and SciPy's solver agrees.
      </p>
      <h4>Running example: food portion, refining a plate pose</h4>
      <p>
        A circular plate seen at an angle is an ellipse in the image. Suppose the plate's apparent size s and its tilt φ are the two unknowns, and the detector gives about 40 points on the rim. The model predicts where each rim point should land for a given (s, φ), and each point contributes a residual in u and in v. That is 80 residuals and 2 parameters, a Jacobian of shape 80×2, and each Gauss-Newton step is a tiny 2-unknown least-squares problem. From a rough start, say the tilt guessed from a box detector, it converges in a handful of steps. The same pattern scales: only m and n change.
      </p>
      <GoesWrong
        title="A sign error in the residual or the step"
        symptom="The cost goes up after every Gauss-Newton step, although the step length looks reasonable, and a smaller step size does not help."
        cause="The residual was defined as data minus model, but the Jacobian was taken of model minus data, or the step was solved from J δ = r instead of J δ = -r. The two conventions differ by a sign, so the step points uphill by exactly the amount it should have gone downhill."
        fix="Write the convention in a comment next to the residual. Test the Jacobian against finite differences of the very same residual function. On the first step, print the predicted decrease 0.5 times the squared norm of r + J δ next to the true cost after the step: a correct step has a predicted cost below the old cost, and a sign error shows up at once."
      />
      <GoDeeper to="/advanced/lie-groups#optimizing-on-a-manifold-perturb-solve-retract">
        Gauss-Newton adds the step to the parameters, which fails for a rotation matrix. The advanced lesson keeps the rotation exact: solve for a three-number perturbation (a Jacobian with 3 columns, not 9), then retract it back onto the rotations.
      </GoDeeper>

      <H3>Levenberg-Marquardt</H3>
      <p>
        Gauss-Newton trusts its straight-line picture completely. When the picture is poor, or when some direction is almost flat so that dividing by it explodes, a full step can be wild, as the widget showed. The cure is to keep the step but shorten it, and to do so smoothly. Add a multiple of the identity to <M>{String.raw`J^\top J`}</M>:
      </p>
      <Math label="(2)">{String.raw`(J^\top J + \lambda I)\,\boldsymbol\delta = -J^\top\mathbf{r}, \qquad \lambda \ge 0.`}</Math>
      <p>
        The number λ is the <Term id="damping">damping</Term>. The method with this step, plus a rule for changing λ, is <Term id="levenberg-marquardt">Levenberg-Marquardt</Term>, usually written LM. Remember that <M>{String.raw`J^\top\mathbf{r}`}</M> is the gradient of the cost. Think of λ as a dial between two methods you already know.
      </p>
      <Note kind="question" label="Predict first">
        <p>
          Turn the dial to its two ends. At <M>{String.raw`\lambda = 0`}</M> equation (2) is equation (1). At a huge λ the matrix is almost <M>{String.raw`\lambda I`}</M>. What step is that?
        </p>
      </Note>
      <p>
        It is <M>{String.raw`\boldsymbol\delta \approx -\tfrac1\lambda J^\top\mathbf{r} = -\tfrac1\lambda\nabla f`}</M>, a short gradient-descent step. So small λ gives the fast Gauss-Newton step, large λ gives a cautious gradient step, and the dial blends the two in between.
      </p>
      <h4>By hand: why damping tames a flat direction</h4>
      <p>
        Let <M>{String.raw`J^\top J = \begin{bmatrix}4 & 0\\ 0 & 0.01\end{bmatrix}`}</M> and <M>{String.raw`-J^\top\mathbf{r} = (2,\ 0.1)^\top`}</M>. The first direction is steep, the second almost flat. Solving (2) is one division per entry because the matrix is diagonal:
      </p>
      <Math>{String.raw`\lambda=0:\ \boldsymbol\delta = \left(\tfrac{2}{4},\ \tfrac{0.1}{0.01}\right) = (0.5,\ 10), \qquad \lambda=1:\ \boldsymbol\delta = \left(\tfrac{2}{5},\ \tfrac{0.1}{1.01}\right) = (0.40,\ 0.099), \qquad \lambda=100:\ \boldsymbol\delta \approx (0.019,\ 0.001).`}</Math>
      <p>
        The flat direction wanted a step of length 10, because a tiny slope divided by a tiny curvature is a big number. One unit of damping cut that to 0.099 and barely touched the steep direction (0.5 to 0.40). At λ = 100 both entries are close to the gradient step <M>{String.raw`(2,\ 0.1)/100 = (0.02,\ 0.001)`}</M>.
      </p>
      <DampingDial />
      <p>
        The widget draws one linearized step in the plane of the two parameter changes. The thin ellipses are level sets of the linear model, with its minimum, the Gauss-Newton step, at the point labelled GN. The dashed line is the negative gradient. The green curve is the damped step for every λ from 0.001 to 1000: it starts at GN and bends toward the gradient direction while shrinking. The big dot and the circle show the step for the current λ and its length. Drag λ from left to right and read the two angles. Then raise the singular-value ratio: the ellipses stretch into a valley, GN runs far along the valley floor, and a modest λ cuts it down while the angle to the gradient stays large until λ is big.
      </p>
      <p>
        <b>Result.</b> Write <M>{String.raw`J = U\Sigma V^\top`}</M> (<Link to="/course/12a-svd">lesson 12A</Link>). Then the damped step is <M>{String.raw`\boldsymbol\delta = -V\,\mathrm{diag}\!\big(\tfrac{\sigma_i}{\sigma_i^2+\lambda}\big)\,U^\top\mathbf{r}`}</M>, and the eigenvalues of <M>{String.raw`J^\top J+\lambda I`}</M> are <M>{String.raw`\sigma_i^2+\lambda`}</M>. <b>Intuition.</b> Gauss-Newton multiplies the part of the residual along each direction by <M>{String.raw`1/\sigma_i`}</M>, which explodes when <M>{String.raw`\sigma_i`}</M> is small. Damping replaces that gain by <M>{String.raw`\sigma_i/(\sigma_i^2+\lambda)`}</M>, which never exceeds <M>{String.raw`1/(2\sqrt\lambda)`}</M>. With <M>{String.raw`\sigma_i = 0.1`}</M> and <M>{String.raw`\lambda=0.1`}</M> the gain falls from 10 to 0.91. This is the same trick as ridge regression, which adds <M>{String.raw`\lambda I`}</M> to <M>{String.raw`A^\top A`}</M> for the same reason.
      </p>
      <p>
        <b>Result.</b> For each λ, the damped step is the best step of the linear model among steps no longer than <M>{String.raw`\lVert\boldsymbol\delta(\lambda)\rVert`}</M> (the circle in the widget). <b>Intuition.</b> That makes λ a way of choosing how far to trust the straight-line picture. This is the idea of a <Term id="trust-region">trust region</Term>: a small neighbourhood in which the local model is believed. Big λ means a small region.
      </p>
      <h4>Choosing λ as you go</h4>
      <p>
        Nobody sets λ by hand. After computing a step, compare the cost at the trial point with the current cost. If it is lower, accept the step and shrink λ, because the model was trustworthy: next time be bolder, closer to Gauss-Newton. If it is not lower, reject the step, stay where you are and raise λ: the model was too optimistic over that distance, so try a shorter one. Production solvers refine this by comparing the actual decrease with the decrease the linear model predicted, a ratio between 0 and 1 that decides how fast to change λ. The widget's Levenberg-Marquardt mode uses the plainest rule: divide by 3 on success, multiply by 3 on failure, starting from λ = 1. Reset it to the poor start (1.0, -1.0) and step: the first two trials are rejected (a hollow ring and a dashed segment), the third is accepted as a short step, and from there the path walks down the valley.
      </p>
      <Table label="What the dial does">
        <thead>
          <tr>
            <th>Damping λ</th>
            <th>Step</th>
            <th>When it is the right setting</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="num">near 0</td>
            <td>Gauss-Newton</td>
            <td>The linear model is accurate, close to the answer: fast, nearly quadratic convergence when residuals are small</td>
          </tr>
          <tr>
            <td className="num">moderate</td>
            <td>Shortened, tilted toward the gradient</td>
            <td>The model is partly right, or some directions are nearly flat</td>
          </tr>
          <tr>
            <td className="num">large</td>
            <td>Short gradient step, <M>{String.raw`-\nabla f/\lambda`}</M></td>
            <td>The model is badly wrong, far from the answer: slow but safe</td>
          </tr>
        </tbody>
      </Table>
      <Code lang="python" file="lm_rescue.py">{String.raw`
import numpy as np
from scipy.optimize import least_squares

t = np.linspace(0, 2, 8)
y = np.array([1.806, 1.556, 2.571, 3.159, 4.128, 5.394, 6.714, 9.04])

def resid(x): return y - x[0] * np.exp(x[1] * t)
def jac(x):
    e = np.exp(x[1] * t)
    return -np.stack([e, x[0] * t * e], axis=1)
cost = lambda x: 0.5 * resid(x) @ resid(x)

x0 = np.array([1.0, -1.0])          # a poor start: the curve is flat and falling, the data rise

# Gauss-Newton: always take the step
x = x0.copy()
print("Gauss-Newton")
for k in range(5):
    print(f"  {k}  a={x[0]:9.3f} b={x[1]:9.3f} cost={cost(x):.4g}")
    x = x + np.linalg.lstsq(jac(x), -resid(x), rcond=None)[0]

# Levenberg-Marquardt: accept a step only if the cost falls, and adapt lambda
x, lam = x0.copy(), 1.0
print("Levenberg-Marquardt")
for k in range(12):
    r, J = resid(x), jac(x)
    delta = np.linalg.solve(J.T @ J + lam * np.eye(2), -J.T @ r)
    ok = cost(x + delta) < cost(x)
    print(f"  {k:2d}  a={x[0]:6.3f} b={x[1]:6.3f} cost={cost(x):8.4f} lambda={lam:7.3f} {'accepted' if ok else 'rejected'}")
    if ok:
        x, lam = x + delta, lam / 3
    else:
        lam *= 3

sol = least_squares(resid, x0, jac=jac, method="lm")
print("scipy lm from the same start:", sol.x.round(4), "cost", round(sol.cost, 4))
# prints:
# Gauss-Newton
#   0  a=    1.000 b=   -1.000 cost=87.93
#   1  a=   -0.463 b=   14.044 cost=2.677e+23
#   2  a=    0.000 b=   14.044 cost=3.405e+06
#   3  a=    0.000 b=   13.546 cost=4.585e+05
#   4  a=    0.000 b=   12.375 cost=2.195e+04
# Levenberg-Marquardt
#    0  a= 1.000 b=-1.000 cost= 87.9309 lambda=  1.000 rejected
#    1  a= 1.000 b=-1.000 cost= 87.9309 lambda=  3.000 rejected
#    2  a= 1.000 b=-1.000 cost= 87.9309 lambda=  9.000 accepted
#    3  a= 1.693 b=-0.088 cost= 55.5611 lambda=  3.000 rejected
#    4  a= 1.693 b=-0.088 cost= 55.5611 lambda=  9.000 rejected
#    5  a= 1.693 b=-0.088 cost= 55.5611 lambda= 27.000 accepted
#    6  a= 1.971 b= 0.833 cost=  4.1478 lambda=  9.000 accepted
#    7  a= 1.761 b= 0.803 cost=  0.4217 lambda=  3.000 accepted
#    8  a= 1.569 b= 0.861 cost=  0.1860 lambda=  1.000 accepted
#    9  a= 1.483 b= 0.896 cost=  0.1491 lambda=  0.333 accepted
#   10  a= 1.469 b= 0.903 cost=  0.1481 lambda=  0.111 accepted
#   11  a= 1.468 b= 0.903 cost=  0.1481 lambda=  0.037 accepted
# scipy lm from the same start: [1.4684 0.903] cost 0.1481
`}</Code>
      <p>
        Gauss-Newton's first step lands at b = 14, where <M>{String.raw`e^{14t}`}</M> is astronomically large and the cost is 2.7e23. It then crawls back, because the model is almost flat in b out there. Levenberg-Marquardt rejects two steps, raises λ to 9 and takes a small safe step, then rejects two more before accepting at λ = 27. As soon as it is in the valley the steps are accepted, λ falls by a factor of 3 each time, and the iteration turns into Gauss-Newton. The printed row shows the state before each trial, so row 2 is the first accepted step.
      </p>
      <Note kind="key" label="In practice: scipy.optimize.least_squares">
        <p>
          You rarely write this loop. <code>least_squares(fun, x0, jac=..., method=...)</code> takes the residual function and returns the fit, the final cost <code>sol.cost</code> (half the sum of squares) and the Jacobian <code>sol.jac</code>. The default <code>method='trf'</code> is a trust-region method that also handles bounds. <code>method='lm'</code> wraps MINPACK's Levenberg-Marquardt: it supports no bounds and needs at least as many residuals as parameters. If you omit <code>jac</code>, SciPy estimates it by finite differences, which costs extra residual evaluations (n more per Jacobian) and limits accuracy. Use <code>x_scale</code> when parameters have very different sizes.
        </p>
      </Note>
      <GoesWrong
        title="Levenberg-Marquardt damping stuck"
        symptom="The solver stops after a few iterations with a large cost and reports convergence, or λ climbs to 1e10 and the cost never moves."
        cause="A bad Jacobian (wrong sign, wrong shape, or a missing parameter) makes every step increase the cost, so every step is rejected and damping keeps growing until the step is nearly zero. A step-size tolerance then declares success, since a tiny step means converged."
        fix="Log the cost and λ at every iteration. If the first step is rejected at every λ, test the Jacobian against finite differences before you touch the solver settings. Also check that the cost at the final point is plausible for your noise level: a successful stop with a huge cost is a bug, not a result."
      />
      <GoesWrong
        title="Parameters on wildly different scales"
        symptom="The fit crawls or stalls, with a very large λ, even though the Jacobian is correct. One parameter, like a focal length near 1000, hardly moves, while another, like a distortion coefficient near 0.01, jumps around."
        cause="The damping adds the same λ to every diagonal entry of JᵀJ, so it shortens the step in all directions by the same amount in raw units. A parameter whose columns of J are huge is barely affected, and one whose columns are tiny is crushed. Damping is not invariant to rescaling the parameters."
        fix="Rescale the unknowns to be of order 1 (for example optimize the focal length in thousands of pixels), or pass x_scale to the solver. Check that the columns of J have comparable norms."
      />
      <InTheWild title="Bundle adjustment" field="Vision">
        <p>
          Structure-from-motion refines every camera pose and every 3D point at once, minimizing the total reprojection error over all observations. This is <Term id="bundle-adjustment">bundle adjustment</Term>. Ceres Solver, a widely used nonlinear least-squares library, defaults to a Levenberg-Marquardt trust-region strategy, and COLMAP's bundle adjustment uses Ceres by default. The numbers get large quickly: 100 cameras and 20,000 points seen in 100,000 observations give 200,000 residuals and 6·100 + 3·20,000 = 60,600 unknowns. A dense Jacobian would hold 1.2e10 numbers, about 97 GB in float64, but each row has only 9 nonzeros (6 for the camera, 3 for the point), under two million in all. The figure shows why the problem stays tractable: in JᵀJ the point blocks are small and independent of one another, so they can be eliminated first, leaving a much smaller system over the cameras. That elimination is the Schur complement of <Link to="/advanced/sparse-and-schur">advanced lesson A7</Link>.
        </p>
        <BaSparsityFig />
      </InTheWild>
      <GoDeeper to="/advanced/sparse-and-schur#the-schur-complement-eliminate-a-block">
        The advanced lesson shows how bundle adjustment eliminates the 3D points block by block with the Schur complement, so the damped system stays small.
      </GoDeeper>

      <ReadingPaper
        paper="Triggs, McLauchlan, Hartley and Fitzgibbon, Bundle Adjustment: A Modern Synthesis (Vision Algorithms workshop 1999, LNCS 1883, 2000)"
        href="https://hal.science/inria-00548290"
        read={[
          'Section 3.2, Nonlinear Least Squares: the cost as a sum of squared prediction errors, which is our f.',
          'Section 4, Basic Numerical Optimization: 4.1 (second order methods, Newton), 4.2 (step control: damped Newton, trust region and Levenberg-Marquardt) and 4.3 (Gauss-Newton and least squares). These three sections cover this lesson, written for bundle adjustment.',
          'Section 5, Network Structure, with Fig. 3: a toy problem with five 3D features, four images and two camera calibrations, drawn as a network, a Jacobian and a Hessian.',
          'Section 6.1, The Schur Complement and the Reduced Bundle System: the elimination of advanced lesson A7.',
        ]}
        skip={[
          'Section 2 (projection model and parametrization) on a first pass: it is camera geometry, not optimization.',
          'Section 3.3 (robust cost functions) and Section 3.5 (implicit models): robust losses matter in practice, but they change the cost, not the Gauss-Newton idea.',
          'Section 9 (gauge freedom) and Sections 10 and 11 (quality control, network design): important for real systems, a different topic.',
          'Section 7 (first order methods) and Section 8 (updating rules) until you meet a problem too big for a direct solve.',
        ]}
        notation={[
          ['the state vector', <M key="x">{String.raw`\mathbf{x}`}</M>, 'all unknowns: camera poses, 3D points, calibration'],
          ['the prediction error', <M key="r">{String.raw`\mathbf{r}`}</M>, 'the residual prediction error of each observation. The paper mostly keeps it implicit and works with the cost; check its sign convention before you copy a formula'],
          [<M key="pj">J</M>, <M key="lj">J</M>, 'Jacobian of the predictive model, called the design matrix'],
          [<M key="pw">W</M>, 'identity', 'weight matrix of the observations; we use unit weights'],
          [<M key="ph">H</M>, <M key="lh">{String.raw`J^\top J`}</M>, 'Hessian of the cost; Gauss-Newton keeps only the part built from J'],
          ['damped Newton with weight factor and weight matrix', <M key="ld">{String.raw`(J^\top J+\lambda I)\boldsymbol\delta=-J^\top\mathbf{r}`}</M>, 'the paper allows a positive definite damping matrix in place of the identity; with the identity it is Levenberg-Marquardt'],
        ]}
        keyFigure={
          <p>
            Fig. 3 in Section 5. It shows the same toy problem four ways: the network graph (which camera sees which feature), the parameter connection graph, the Jacobian structure and the Hessian structure. Compare the Jacobian panel with our sparsity figure: each row is one observation and touches one image's parameters and one feature's. The Hessian panel has the arrowhead shape. Once you can read this one figure, Sections 5 and 6 are a description of it.
          </p>
        }
        claims={[
          ['Bundle adjustment is a nonlinear least-squares problem whose Gauss-Newton and Levenberg-Marquardt steps are cheap because the normal equations are sparse and arrowhead shaped, and the Schur complement exploits this.', 'Analysis in Sections 4 to 6, illustrated by Fig. 3 and Fig. 4 (the Hessian of an irregular problem and its Cholesky factor under three variable orderings).'],
          ['Second order methods with a sparse direct solve beat first-order and alternating schemes on these problems.', 'The experiments in Section 7.4: in one comparison Gauss-Newton needs 11 steps and 1.2e6 flops, against 200 steps and 1.1e7 flops for resection-intersection without line search and 12 steps and 7.5e6 flops for diagonally preconditioned conjugate gradient. It is one example problem, not a benchmark suite.'],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'Methods for Non-Linear Least Squares Problems, Madsen, Nielsen and Tingleff (2nd ed., 2004)', href: 'https://www2.imm.dtu.dk/pubdb/edoc/imm3215.pdf', why: 'Sixty pages of lecture notes that cover Gauss-Newton and Levenberg-Marquardt, including the damping update from the gain ratio, with the same notation style as this lesson.' },
          { title: 'Hartley and Zisserman, Multiple View Geometry in Computer Vision, 2nd ed., Appendix 6: Iterative Estimation Methods', href: 'https://www.cambridge.org/core/books/multiple-view-geometry-in-computer-vision/iterative-estimation-methods/4DA0D0D4D5BA749AF5C75ABA69C8FDEF', why: 'Newton, Gauss-Newton and Levenberg-Marquardt iteration written for the estimation problems of this course (homographies, cameras), with sparse Levenberg-Marquardt.' },
          { title: 'Marquardt, An Algorithm for Least-Squares Estimation of Nonlinear Parameters (SIAM J. Applied Mathematics 11(2), 1963)', href: 'https://doi.org/10.1137/0111030', why: 'The original paper on interpolating between Gauss-Newton and gradient descent. Short enough to skim once you know the idea.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          For any fit built from residuals (calibration, pose, homography refinement, curve fitting), call <code>scipy.optimize.least_squares</code> with an analytic or autodiff Jacobian, instead of writing your own loop. Use <code>method='lm'</code> when you have no bounds and at least as many residuals as parameters, and <code>'trf'</code> otherwise. Start from a good initial guess (a direct linear solve or the previous frame). Before you trust a result, finite-difference-check the Jacobian, rescale the parameters to order 1, and look at the final cost: a quiet stop with a large cost means a bug.
        </p>
      </Note>

      <Checks>
        <Check q="Gauss-Newton replaces a nonlinear problem by a linear least-squares problem at each step. Which matrix plays the role of A and which vector plays the role of b in the normal equations, and why is the new error perpendicular to a column space?">
          <p>
            A is the Jacobian J of the residual, and b is minus the residual, <M>{String.raw`-\mathbf{r}`}</M>, so the normal equations <M>{String.raw`A^\top A\mathbf{x}=A^\top\mathbf{b}`}</M> become <M>{String.raw`J^\top J\boldsymbol\delta = -J^\top\mathbf{r}`}</M>. Rearranged, <M>{String.raw`J^\top(\mathbf{r}+J\boldsymbol\delta)=\mathbf{0}`}</M>: the linearized error is orthogonal to every column of J, so it is orthogonal to the column space of J, which is the same projection picture as lesson 07. In the hand example, J = (-1.6487, -5.4366) and the new error is (-0.312, 0.0946), whose dot product with J is -1.6487·(-0.312) + (-5.4366)·0.0946 = 0.514 - 0.514, zero up to rounding.
          </p>
        </Check>
        <Check q="Levenberg-Marquardt's damping is large after a rejected step and small after an accepted one. What does each setting make the step look like, and what does that say about when you trust the linear model?">
          <p>
            After a rejection, λ is large, so the matrix is about <M>{String.raw`\lambda I`}</M> and the step is a short gradient step <M>{String.raw`-\nabla f/\lambda`}</M>: it moves only a small distance, where the linear model is more likely to be right. After an acceptance, λ is small and the step approaches the Gauss-Newton step, which uses the full linear model and converges fast. In other words, a rejected step says the model was too optimistic over that distance, so shrink the trust region; an accepted step says it held up, so enlarge it. In the poor-start run, λ went from 1 to 9 after two rejections, then back down by a factor of 3 per accepted step.
          </p>
        </Check>
        <Check q="Your cost surface has a nearly flat direction, so J has a tiny singular value. What does Gauss-Newton do along it, and how does adding λ change that?">
          <p>
            Along that direction Gauss-Newton multiplies the residual's component by <M>{String.raw`1/\sigma`}</M>, so with <M>{String.raw`\sigma=0.1`}</M> a small component gets amplified tenfold and the step can be enormous; noise in the data gets amplified the same way. With damping the gain is <M>{String.raw`\sigma/(\sigma^2+\lambda)`}</M>, which for <M>{String.raw`\lambda=0.1`}</M> is <M>{String.raw`0.1/0.11 = 0.91`}</M>, and it can never exceed <M>{String.raw`1/(2\sqrt\lambda)`}</M>. In the 2×2 example, λ = 1 changed the flat-direction step from 10 to 0.099 and the steep-direction step only from 0.5 to 0.40.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
