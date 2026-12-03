import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { cvHref } from '../../cvCourse'
import { LineFit } from '../widgets/m07/LineFit'
import { NearlyParallel } from '../widgets/m07/NearlyParallel'
import { CostOfAMiss, FourPointsFig, ResidualTriangle } from '../widgets/m07/figures'
import '../styles/m07.css'

export default function M07LeastSquares() {
  return (
    <div className="m07">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/06-dot-products-and-projection#projection-onto-a-subspace">lesson 06</Link>: the projection <M>{String.raw`\mathbf{p}`}</M> of <M>{String.raw`\mathbf{b}`}</M> onto the column space leaves an error <M>{String.raw`\mathbf{e} = \mathbf{b} - \mathbf{p}`}</M> that is perpendicular to every column, so <M>{String.raw`A^\top\mathbf{e} = \mathbf{0}`}</M>. A dot product of zero means perpendicular.
          </li>
          <li>
            From <Link to="/course/05a-column-and-null-space#column-space-every-output-you-can-reach">lesson 05A</Link>: <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> is solvable exactly when <M>{String.raw`\mathbf{b}`}</M> lies in the column space <M>{String.raw`C(A)`}</M>.
          </li>
        </ul>
      </Refresher>

      <p>
        You have 200 noisy measurements and 3 unknowns. No exact solution exists, so which answer do you pick? The usual choice is the one with the smallest sum of squared errors, and this lesson explains why that is a right-angle problem, why squares were chosen over other measures of error, and what the choice costs you when the data has outliers or the columns are nearly copies of each other.
      </p>

      <H3>When there is no exact answer</H3>
      <p>
        Start with the smallest case you can check by hand. Four boxes stand in a row on a shelf. Their positions are <M>{String.raw`t = 0, 1, 2, 3`}</M> and the detector gives the height of each box bottom, in pixels above a reference: <M>{String.raw`b = 1, 2, 2, 5`}</M>. If the shelf is a straight tilted line, then the height is <M>{String.raw`c + m\,t`}</M> for an intercept <M>{String.raw`c`}</M> and a slope <M>{String.raw`m`}</M>. Each box gives one equation, so we have four equations and two unknowns:
      </p>
      <Math>{String.raw`\underbrace{\begin{bmatrix}1 & 0\\1 & 1\\1 & 2\\1 & 3\end{bmatrix}}_{A\ (4\times 2)}\begin{bmatrix}c\\m\end{bmatrix} = \underbrace{\begin{bmatrix}1\\2\\2\\5\end{bmatrix}}_{\mathbf{b}}`}</Math>
      <p>
        Try to solve it. The first row says <M>{String.raw`c = 1`}</M>, the second then says <M>{String.raw`m = 1`}</M>, and the third demands <M>{String.raw`c + 2m = 2`}</M> but we get 3. No line passes through all four points. The picture from <Link to="/course/05a-column-and-null-space#column-space-every-output-you-can-reach">lesson 05A</Link> explains why. The two columns, a column of ones and the positions <M>{String.raw`(0,1,2,3)`}</M>, span only a plane inside <M>{String.raw`\mathbb{R}^4`}</M>. A measured <M>{String.raw`\mathbf{b}`}</M> has four independent noisy entries, so it almost never lands on a 2-dimensional plane. Whenever <M>{String.raw`A`}</M> is tall (<M>{String.raw`m > n`}</M>, more equations than unknowns), expect <M>{String.raw`\mathbf{b} \notin C(A)`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>Since every line misses some point, which miss should we accept? Make the biggest single miss as small as possible, make the total absolute miss small, or make something else small? Hold your answer until the third section.</p>
      </Note>
      <p>
        Change the question. Instead of asking for a point on the plane that equals <M>{String.raw`\mathbf{b}`}</M>, ask for the reachable point <M>{String.raw`A\mathbf{x}`}</M> that is <em>closest</em> to <M>{String.raw`\mathbf{b}`}</M>. The miss is the <Term id="residual">residual</Term> <M>{String.raw`\mathbf{r} = \mathbf{b} - A\mathbf{x}`}</M>, one entry per equation, the part the fit leaves unexplained. Choosing the <M>{String.raw`\mathbf{x}`}</M> that makes <M>{String.raw`\lVert\mathbf{r}\rVert^2 = r_1^2 + \dots + r_m^2`}</M> smallest is the <Term id="least-squares">least-squares</Term> answer. It is the same problem as the projection in lesson 06, now with a purpose: the foot of the perpendicular is the best fit.
      </p>
      <p>
        <b>Running example: shelf counting.</b> Dozens of boxes on one shelf row give dozens of equations in the same two unknowns, an intercept and a tilt. The slope of the fitted line tells you how many degrees to rotate the photo so that the row is level, before you group boxes into facings. Our four boxes are the same problem at a size where you can check every number.
      </p>

      <H3>The error is perpendicular: the normal equations</H3>
      <p>
        <Link to="/course/06-dot-products-and-projection#projection-onto-a-subspace">Lesson 06</Link> derived the answer from a right angle: if <M>{String.raw`\mathbf{e}`}</M> is perpendicular to every column, then <M>{String.raw`A^\top(\mathbf{b} - A\hat{\mathbf{x}}) = \mathbf{0}`}</M>. We do not repeat that. Here we use it, and then prove something new: the right-angle point is the true minimum.
      </p>
      <p>
        Move the second term across and you get the <Term id="normal-equations">normal equations</Term>. They are <M>{String.raw`n`}</M> equations in <M>{String.raw`n`}</M> unknowns, a square system even though <M>{String.raw`A`}</M> is tall:
      </p>
      <Math>{String.raw`A^\top A\,\hat{\mathbf{x}} = A^\top\mathbf{b}`}</Math>
      <p>
        On the four boxes, <M>{String.raw`A^\top A`}</M> is the table of dot products of the columns: <M>{String.raw`(1,1,1,1)\cdot(1,1,1,1) = 4`}</M>, then <M>{String.raw`(1,1,1,1)\cdot(0,1,2,3) = 6`}</M>, then <M>{String.raw`(0,1,2,3)\cdot(0,1,2,3) = 14`}</M>. The right side is <M>{String.raw`A^\top\mathbf{b} = (1+2+2+5,\ 0+2+4+15) = (10, 21)`}</M>.
      </p>
      <Math>{String.raw`\begin{bmatrix}4 & 6\\6 & 14\end{bmatrix}\begin{bmatrix}c\\m\end{bmatrix} = \begin{bmatrix}10\\21\end{bmatrix}`}</Math>
      <p>
        Eliminate: the determinant is <M>{String.raw`4\cdot 14 - 6\cdot 6 = 20`}</M>, so <M>{String.raw`c = (14\cdot 10 - 6\cdot 21)/20 = 0.7`}</M> and <M>{String.raw`m = (4\cdot 21 - 6\cdot 10)/20 = 1.2`}</M>. The fitted heights are <M>{String.raw`\mathbf{p} = A\hat{\mathbf{x}} = (0.7, 1.9, 3.1, 4.3)`}</M> and the residual is <M>{String.raw`\mathbf{e} = (0.3, 0.1, -1.1, 0.7)`}</M>. Check the right angle: the entries add to <M>{String.raw`0.3 + 0.1 - 1.1 + 0.7 = 0`}</M> (perpendicular to the column of ones) and <M>{String.raw`0\cdot 0.3 + 1\cdot 0.1 + 2\cdot(-1.1) + 3\cdot 0.7 = 0`}</M> (perpendicular to the positions). The fit tilts by 1.2 pixels per box.
      </p>
      <FourPointsFig />
      <p>
        The residual sum <M>{String.raw`\sum r_i = 0`}</M> is not a coincidence: whenever the model has an intercept (a column of ones), the fit splits its errors evenly above and below. Here is the picture of what just happened, with a second candidate included.
      </p>
      <ResidualTriangle />
      <h4>Derivation: no other point does better</h4>
      <p>The right angle makes <M>{String.raw`\hat{\mathbf{x}}`}</M> a candidate. Why is it the minimum, and not merely a point where something is zero? Take any other <M>{String.raw`\mathbf{x}`}</M>.</p>
      <ol>
        <li>Split the miss of <M>{String.raw`\mathbf{x}`}</M> into the best miss plus a step along the plane: <M>{String.raw`\mathbf{b} - A\mathbf{x} = (\mathbf{b} - A\hat{\mathbf{x}}) + A(\hat{\mathbf{x}} - \mathbf{x}) = \mathbf{e} + A(\hat{\mathbf{x}} - \mathbf{x})`}</M>.</li>
        <li>The second vector is a combination of columns, so it lies in the plane, and <M>{String.raw`\mathbf{e}`}</M> is perpendicular to the plane. The two pieces form a right angle, so Pythagoras applies:</li>
      </ol>
      <Math>{String.raw`\lVert\mathbf{b} - A\mathbf{x}\rVert^2 = \lVert\mathbf{e}\rVert^2 + \lVert A(\hat{\mathbf{x}} - \mathbf{x})\rVert^2 \;\ge\; \lVert\mathbf{e}\rVert^2`}</Math>
      <p>
        The insight: every other <M>{String.raw`\mathbf{x}`}</M> pays the minimum <M>{String.raw`\lVert\mathbf{e}\rVert^2`}</M> plus an extra, non-negative bill, and the bill is zero only when <M>{String.raw`A(\hat{\mathbf{x}} - \mathbf{x}) = \mathbf{0}`}</M>. With independent columns that means <M>{String.raw`\mathbf{x} = \hat{\mathbf{x}}`}</M>, so the minimum is unique. Check with <M>{String.raw`\mathbf{x} = (1, 1)`}</M>: <M>{String.raw`A\mathbf{x} = (1,2,3,4)`}</M>, the miss is <M>{String.raw`(0, 0, -1, 1)`}</M> with squared length 2. Our minimum is <M>{String.raw`\lVert\mathbf{e}\rVert^2 = 0.09 + 0.01 + 1.21 + 0.49 = 1.8`}</M>, and the extra bill is <M>{String.raw`A(-0.3, 0.2)`}</M>, which is <M>{String.raw`(-0.3, -0.1, 0.1, 0.3)`}</M> with squared length 0.2. Indeed <M>{String.raw`1.8 + 0.2 = 2`}</M>.
      </p>
      <p>
        <b>Result.</b> The same answer comes from calculus: the gradient of <M>{String.raw`\lVert\mathbf{b} - A\mathbf{x}\rVert^2`}</M> with respect to <M>{String.raw`\mathbf{x}`}</M> is <M>{String.raw`-2A^\top(\mathbf{b} - A\mathbf{x})`}</M>, a column of shape <M>{String.raw`n\times 1`}</M>, and setting it to zero gives the normal equations. <b>Intuition.</b> The squared miss is a bowl in <M>{String.raw`\mathbf{x}`}</M>, and the bottom of the bowl is where the slope vanishes. The Pythagoras identity above is the same bowl written without derivatives, and it shows the bowl has one bottom. <Link to="/course/16a-curvature-and-newton">Lesson 16A</Link> returns to this bowl when it is not a perfect paraboloid.
      </p>
      <p>
        <b>Result.</b> <M>{String.raw`A^\top A`}</M> is <M>{String.raw`n\times n`}</M> and symmetric, and it is invertible exactly when the columns of <M>{String.raw`A`}</M> are independent. The residual <M>{String.raw`\mathbf{e}`}</M> lives in the left null space <M>{String.raw`N(A^\top)`}</M> (<Link to="/course/05b-four-subspaces#orthogonal-pairs">lesson 05B</Link>). <b>Intuition.</b> With dependent columns, many <M>{String.raw`\hat{\mathbf{x}}`}</M> give the same foot, and the pseudo-inverse of <Link to="/course/12b-using-the-svd">lesson 12B</Link> picks the shortest one. In practice, you ask for <code>lstsq</code>, which handles that case, rather than forming <M>{String.raw`(A^\top A)^{-1}`}</M> yourself. The last section says why.
      </p>
      <Code lang="python" file="least_squares_four_points.py">{String.raw`
import numpy as np

t = np.array([0.0, 1.0, 2.0, 3.0])
b = np.array([1.0, 2.0, 2.0, 5.0])
A = np.column_stack([np.ones(4), t])          # (4, 2): a column of ones and the positions
print("A", A.shape, " rank A:", np.linalg.matrix_rank(A),
      " rank [A | b]:", np.linalg.matrix_rank(np.column_stack([A, b])))

xhat = np.linalg.solve(A.T @ A, A.T @ b)      # normal equations, shape (2,)
xls, res, rank, sv = np.linalg.lstsq(A, b, rcond=None)
e = b - A @ xhat
print("xhat", xhat, " lstsq gap", np.abs(xhat - xls).max())
print("e", e, " A^T e", np.abs(A.T @ e).max(), " ||e||^2", e @ e, " lstsq residual", res)

rng = np.random.default_rng(0)
worst = 0.0
for _ in range(10):
    x = rng.normal(size=2) * 3
    lhs = np.sum((b - A @ x) ** 2)
    rhs = e @ e + np.sum((A @ (xhat - x)) ** 2)
    worst = max(worst, abs(lhs - rhs))
print("Pythagoras, worst gap over 10 random x:", worst)
x1 = np.array([1.0, 1.0])
print("x=(1,1): ||b-Ax||^2 =", np.sum((b - A @ x1) ** 2), " = 1.8 + ", np.sum((A @ (xhat - x1)) ** 2))
# prints: A (4, 2)  rank A: 2  rank [A | b]: 3
# prints: xhat [0.7 1.2]  lstsq gap 2.220446049250313e-16
# prints: e [ 0.3  0.1 -1.1  0.7]  A^T e 1.7763568394002505e-15  ||e||^2 1.7999999999999998  lstsq residual [1.8]
# prints: Pythagoras, worst gap over 10 random x: 5.684341886080802e-14
# prints: x=(1,1): ||b-Ax||^2 = 2.0  = 1.8 +  0.2000000000000008
`}</Code>
      <p>
        The rank of <M>{String.raw`A`}</M> is 2 but the rank of <M>{String.raw`[A \mid \mathbf{b}]`}</M> is 3, which is the algebraic way to say <M>{String.raw`\mathbf{b} \notin C(A)`}</M>. The normal equations and <code>lstsq</code> agree to round-off, <M>{String.raw`A^\top\mathbf{e}`}</M> is zero up to 1e-15, and the Pythagoras identity holds for ten random <M>{String.raw`\mathbf{x}`}</M>.
      </p>

      <H3>Why squared error, and what it costs</H3>
      <p>
        Now back to the question we held: why make the <em>squares</em> small? Absolute errors look just as natural. The first reason is geometric. Only the 2-norm has right angles, so only it turns the best fit into a perpendicular projection and a linear solve. Minimizing the sum of absolute errors is a linear program with no closed form. The second reason is statistical, and it needs the Gaussian, so here is a quick reminder.
      </p>
      <Note kind="key" label="Quick refresher: the Gaussian and likelihood">
        <p>A Gaussian (normal) noise <M>{String.raw`\varepsilon`}</M> with mean 0 and standard deviation <M>{String.raw`\sigma`}</M> has density <M>{String.raw`\frac{1}{\sigma\sqrt{2\pi}}\exp\!\big(-\varepsilon^2/(2\sigma^2)\big)`}</M>, a bell curve with about 68 percent of its mass within <M>{String.raw`\pm\sigma`}</M>. For <M>{String.raw`\sigma = 1`}</M> a miss of 0 has relative density <M>{String.raw`e^0 = 1`}</M> and a miss of 2 has <M>{String.raw`e^{-2} = 0.135`}</M>. The <Term id="maximum-likelihood">likelihood</Term> of some parameters is the density of the data you actually saw, given those parameters. Independent measurements multiply their densities, and the maximum-likelihood estimate is the parameter that makes the observed data most probable. Taking the logarithm turns the product into a sum and does not move the maximum.</p>
      </Note>
      <h4>Derivation: squared error is Gaussian maximum likelihood</h4>
      <p>Suppose each measurement is the model plus independent Gaussian noise of the same size, <M>{String.raw`b_i = \mathbf{a}_i^\top\mathbf{x} + \varepsilon_i`}</M>, where <M>{String.raw`\mathbf{a}_i^\top`}</M> is row <M>{String.raw`i`}</M> of <M>{String.raw`A`}</M>.</p>
      <ol>
        <li>The density of one measurement is the bell curve centered on the model value, evaluated at the residual <M>{String.raw`r_i = b_i - \mathbf{a}_i^\top\mathbf{x}`}</M>.</li>
        <li>Independence means the likelihood is the product, and the log turns it into a sum:</li>
      </ol>
      <Math>{String.raw`\log L(\mathbf{x}) = \sum_{i=1}^m \log\!\Big[\tfrac{1}{\sigma\sqrt{2\pi}}e^{-r_i^2/(2\sigma^2)}\Big] = -m\log(\sigma\sqrt{2\pi}) \;-\; \frac{1}{2\sigma^2}\sum_{i=1}^m r_i^2`}</Math>
      <ol start={3}>
        <li>The first term does not depend on <M>{String.raw`\mathbf{x}`}</M>, and <M>{String.raw`1/2\sigma^2`}</M> is a positive constant. So making the likelihood largest means making <M>{String.raw`\sum r_i^2`}</M> smallest.</li>
      </ol>
      <p>
        The insight: least squares is not arbitrary. It is the best guess exactly when the noise is Gaussian with a common <M>{String.raw`\sigma`}</M>, and <M>{String.raw`\sigma`}</M> drops out of the answer. Laplace-shaped noise (a sharper peak and heavier tails) would give absolute error instead. Notice what the Gaussian says about far misses: a residual of 5 sigma has density <M>{String.raw`e^{-12.5} \approx 4\times10^{-6}`}</M> of the peak, so a squared fit treats it as almost impossible and will bend the line a long way to make it less so.
      </p>
      <p>
        See this in the smallest possible fit. Fit one constant <M>{String.raw`c`}</M> to the numbers <M>{String.raw`4, 5, 5, 6, 100`}</M>, so that <M>{String.raw`A`}</M> is a column of ones. The normal equations read <M>{String.raw`5c = 4+5+5+6+100 = 120`}</M>, so <M>{String.raw`c = 24`}</M>, the mean. Absolute error gives a different answer: move <M>{String.raw`c`}</M> a little to the right of 5 and the two points below it and the 5s at it each cost more while only the ones above gain, so the minimum sits at the median, 5.
      </p>
      <Code lang="python" file="mean_vs_median.py">{String.raw`
import numpy as np
from scipy.optimize import minimize_scalar

b = np.array([4.0, 5.0, 5.0, 6.0, 100.0])
A = np.ones((5, 1))
c_sq = np.linalg.lstsq(A, b, rcond=None)[0][0]            # least squares: the mean
c_abs = minimize_scalar(lambda c: np.abs(b - c).sum(), bounds=(0, 100), method="bounded", options={"xatol": 1e-9}).x
print("mean", b.mean(), " least squares", c_sq)
print("median", np.median(b), " least absolute", round(c_abs, 4))
b2 = b.copy(); b2[-1] = 6.0
print("without the outlier: mean", b2.mean(), " median", np.median(b2))
# prints: mean 24.0  least squares 23.999999999999993
# prints: median 5.0  least absolute 5.0
# prints: without the outlier: mean 5.2  median 5.0
`}</Code>
      <p>
        One bad value moved the squared answer from 5.2 to 24 and the absolute answer not at all. This is the cost of squares: a miss of size <M>{String.raw`d`}</M> costs <M>{String.raw`d^2`}</M>, so one far point can outweigh a hundred near ones. Two quieter assumptions sit inside the formula as well. First, the errors are only in <M>{String.raw`\mathbf{b}`}</M>; if the columns of <M>{String.raw`A`}</M> are measured with noise too, <Term id="total-least-squares">total least squares</Term> is the right tool, and it uses the SVD (<Link to="/course/12b-using-the-svd">lesson 12B</Link>). Second, units matter: a residual in pixels and one in meters are added as if they were comparable, so rescale each equation to its own noise size first, which the next section calls weighting.
      </p>

      <H3>Fitting curves, and living with outliers</H3>
      <p>
        Nothing in the machinery needs a straight line. Least squares only needs the model to be linear in the <em>coefficients</em>: the columns of <M>{String.raw`A`}</M> may be any functions of the inputs, evaluated at each data point. The matrix of those columns is the <Term id="design-matrix">design matrix</Term>.
      </p>
      <Table label="Design-matrix columns for common fits">
        <thead>
          <tr>
            <th>Fit</th>
            <th>Columns of A</th>
            <th>Unknowns</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Line</td>
            <td><M>{String.raw`1,\ t`}</M></td>
            <td>intercept, slope</td>
          </tr>
          <tr>
            <td>Parabola</td>
            <td><M>{String.raw`1,\ t,\ t^2`}</M></td>
            <td>3 coefficients</td>
          </tr>
          <tr>
            <td>Plane (depth over the image)</td>
            <td><M>{String.raw`1,\ x,\ y`}</M></td>
            <td>offset and two tilts</td>
          </tr>
          <tr>
            <td>Periodic signal</td>
            <td><M>{String.raw`1,\ \cos\omega t,\ \sin\omega t`}</M></td>
            <td>mean, two amplitudes</td>
          </tr>
        </tbody>
      </Table>
      <p>
        The fitted curve is the projection of the data onto the span of the columns, which is exactly lesson 06 again. A parabola is a curve in <M>{String.raw`t`}</M> but still a plane in coefficient space. Play with the widget. Drag any of the eight points, change the degree, and press Step to pull the last point down, as if the detector had matched the wrong box.
      </p>
      <LineFit />
      <p>
        Three things to see. First, with the squared loss the readout shows <M>{String.raw`A^\top\mathbf{r} = \mathbf{0}`}</M> at every drag, because the fit is always the projection. Second, raise the degree to 7: eight points and eight columns means the curve passes through every point, the residual is zero, and the curve swings wildly between points. More columns always lower the residual on the data you fitted, so judge a degree on held-out points, not on the training error. Third, pull the last point far down on a line fit: the cyan squared fit tilts to chase it, while the magenta Huber fit stays near the dashed truth.
      </p>
      <Note kind="question" label="Predict first">
        <p>If one measurement is ten times more precise than another (its noise is ten times smaller), how many times more should its row count in the fit?</p>
      </Note>
      <p>
        A hundred times. The reason is the Gaussian derivation above: with a different <M>{String.raw`\sigma_i`}</M> per equation, the log-likelihood has <M>{String.raw`r_i^2/\sigma_i^2`}</M> in place of <M>{String.raw`r_i^2`}</M>, so each row gets weight <M>{String.raw`w_i = 1/\sigma_i^2`}</M>. Example: two readings of one quantity, 10 with <M>{String.raw`\sigma = 1`}</M> and 12 with <M>{String.raw`\sigma = 0.1`}</M>. The weights are 1 and 100, and the <Term id="weighted-least-squares">weighted least-squares</Term> answer is <M>{String.raw`(1\cdot 10 + 100\cdot 12)/101 = 11.98`}</M>, almost the precise reading. In matrices, with <M>{String.raw`W`}</M> the diagonal matrix of weights:
      </p>
      <Math>{String.raw`\min_{\mathbf{x}}\sum_i w_i\,(b_i-\mathbf{a}_i^\top\mathbf{x})^2, \qquad A^\top W A\,\hat{\mathbf{x}} = A^\top W\mathbf{b}`}</Math>
      <p>
        <b>Result.</b> Weighted least squares is ordinary least squares after multiplying row <M>{String.raw`i`}</M> of <M>{String.raw`A`}</M> and <M>{String.raw`\mathbf{b}`}</M> by <M>{String.raw`\sqrt{w_i}`}</M>. <b>Intuition.</b> Dividing each equation by its noise size gives every equation unit noise, and then plain least squares applies. This also fixes mixed units: divide pixel equations by the pixel noise and meter equations by the meter noise.
      </p>
      <h4>Outliers: pick a loss that matches the noise</h4>
      <p>
        Weights suggest a defence against outliers: give a point with a huge residual a small weight. The <Term id="huber-loss">Huber loss</Term> does this automatically. It is squared for residuals up to a threshold <M>{String.raw`\delta`}</M> and linear beyond it, so a far point pulls with a bounded force instead of a growing one.
      </p>
      <CostOfAMiss />
      <p>
        The bottom panel is the point. The squared loss has influence equal to the residual itself, so a point 10 away pulls ten times harder than a point 1 away. Huber's influence stops at <M>{String.raw`\delta`}</M>. You solve it by <em>iteratively reweighted least squares</em>: fit with all weights 1, compute the residuals, set <M>{String.raw`w_i = \min(1, \delta/|r_i|)`}</M>, solve the weighted problem again, and repeat a few times. A residual of 10 with <M>{String.raw`\delta = 1`}</M> gets weight 0.1 on the next round. Every round is the same normal-equation solve from this lesson, and the magenta curve in the widget is made this way.
      </p>
      <p>
        When a large share of the points are outliers, such as wrong feature matches, a robust loss is not enough, and <Term id="ransac">RANSAC</Term> (random sample consensus) is the standard answer. Pick the smallest sample that determines the model (two points for a line), fit it, count how many points agree within a tolerance, and repeat with new random samples. Keep the model with the most agreement and refit by least squares on its inliers. The arithmetic of why it works: with 30 points and 3 outliers, a random pair is outlier-free with probability <M>{String.raw`\tfrac{27}{30}\cdot\tfrac{26}{29} = 0.81`}</M>, so 20 trials all fail with probability <M>{String.raw`0.19^{20} \approx 4\times10^{-15}`}</M>. With a homography (four point pairs per sample) in <a href={cvHref('/course/02-2-features-and-homography#ransac')}>02.2 Features, homography and RANSAC</a> the numbers are worse, but the logic is the same.
      </p>
      <Code lang="python" file="polynomials_and_outliers.py">{String.raw`
import numpy as np
from scipy.optimize import least_squares

rng = np.random.default_rng(1)
x = np.linspace(0, 1, 10)
truth = lambda x: np.sin(2 * np.pi * x)
y = truth(x) + 0.15 * rng.normal(size=10)
xt = np.linspace(0, 1, 200) + 0.0025
yt = truth(xt) + 0.15 * rng.normal(size=200)
print("degree  train_rmse  test_rmse")
for d in (1, 3, 9):
    c = np.polyfit(x, y, d)
    tr = np.sqrt(np.mean((np.polyval(c, x) - y) ** 2))
    te = np.sqrt(np.mean((np.polyval(c, xt) - yt) ** 2))
    print(f"{d:<7} {tr:10.4f} {te:10.4f}")

x = np.linspace(0, 10, 30)
y = 2.0 * x + 1.0 + 0.5 * rng.normal(size=30)
y[[5, 12, 25]] += [25, -20, 30]                      # 3 gross outliers
print("polyfit slope :", round(np.polyfit(x, y, 1)[0], 3))
res = least_squares(lambda p: p[0] * x + p[1] - y, x0=[0.0, 0.0], loss="huber", f_scale=1.0)
print("huber slope   :", round(res.x[0], 3), "(truth 2.0)")
# prints: degree  train_rmse  test_rmse
# prints: 1           0.5085     0.4971
# prints: 3           0.1076     0.1760
# prints: 9           0.0000     0.2489
# prints: polyfit slope : 2.152
# prints: huber slope   : 1.981 (truth 2.0)
`}</Code>
      <p>
        Degree 9 on ten points fits the training data exactly (error 0.0000) and then does worse on new points than degree 3, the classic overfit. With three gross outliers among 30 points the squared slope is 2.152 against the true 2.0, while the Huber slope is 1.981.
      </p>
      <p>
        One rule on handling bad points: do not delete them by eye. Look at the residuals after the fit, ask what produced the bad points (a wrong match, a reflection, a unit error), and choose a loss that matches the noise you actually have. Deleting points until the fit looks good is fitting the answer you wanted.
      </p>
      <InTheWild title="Linear regression is this lesson" field="Training">
        <p>
          scikit-learn's <code>LinearRegression</code> builds the design matrix, with a column of ones for the intercept, and solves exactly this problem. Its documentation describes it as plain ordinary least squares, <code>scipy.linalg.lstsq</code>, wrapped as a predictor object. It does not form <M>{String.raw`A^\top A`}</M>, and the reason is the next section.
        </p>
      </InTheWild>

      <H3>Solving it well</H3>
      <p>
        The normal equations are easy to write and risky to use. The picture: when two columns are almost parallel, the plane they span is hard to pin down, and tiny changes in <M>{String.raw`\mathbf{b}`}</M> swing the coefficients wildly even though the fitted point barely moves. Try it. The two columns are the cyan arrows and the true coefficients are <M>{String.raw`(1, 1)`}</M>. Press Step to close the angle, with a fixed small nudge of <M>{String.raw`\mathbf{b}`}</M> turned on.
      </p>
      <NearlyParallel />
      <p>
        The green path walks <M>{String.raw`\hat{x}_1`}</M> along the first column and then <M>{String.raw`\hat{x}_2`}</M> along the second. At 90 degrees the nudge changes the coefficients as much as it changes <M>{String.raw`\mathbf{b}`}</M>. At 5 degrees the foot has moved 0.1 but the coefficients have moved 1.15, because the fit has to walk far forward along one column and back along the other to make a small sideways move. The predictions are fine; the coefficients are not. If you fit a regression with two near-copy features, the predictions stay stable while each weight becomes huge with an opposite sign, which is why such weights are not interpretable.
      </p>
      <Note kind="question" label="Predict first">
        <p>You form <M>{String.raw`A^\top A`}</M> in float32 for a matrix whose <Term id="condition-number">condition number</Term> (the amplification of errors, <Link to="/course/17-numerics">lesson 17</Link>) is 10,000. How many digits does the product leave you, out of about 7?</p>
      </Note>
      <p>
        Few. Forming <M>{String.raw`A^\top A`}</M> squares the condition number, so 10<sup>4</sup> becomes 10<sup>8</sup> and the 7 digits of float32 are all gone. The widget readout shows the squared condition number and the digits lost at each angle. A hand example makes it concrete. Take <M>{String.raw`\epsilon = 10^{-4}`}</M> and
      </p>
      <Math>{String.raw`A = \begin{bmatrix}1 & 1\\ \epsilon & 0\\ 0 & \epsilon\end{bmatrix}, \qquad A^\top A = \begin{bmatrix}1+\epsilon^2 & 1\\ 1 & 1+\epsilon^2\end{bmatrix}`}</Math>
      <p>
        The matrix <M>{String.raw`A`}</M> is mild, its condition number is about <M>{String.raw`\sqrt2/\epsilon = 1.4\times10^4`}</M>. But <M>{String.raw`\epsilon^2 = 10^{-8}`}</M>, and float32 resolves differences of about <M>{String.raw`1.2\times10^{-7}`}</M> near 1, so the stored value of <M>{String.raw`1 + 10^{-8}`}</M> is exactly 1. The computed <M>{String.raw`A^\top A`}</M> is the matrix of all ones, which is singular, although <M>{String.raw`A`}</M> had two independent columns.
      </p>
      <p>
        <b>Result.</b> Use a method that never forms <M>{String.raw`A^\top A`}</M>. In order of preference: <code>np.linalg.lstsq</code>, which uses the SVD; QR, where <M>{String.raw`A = QR`}</M> turns the problem into <M>{String.raw`R\hat{\mathbf{x}} = Q^\top\mathbf{b}`}</M> (<Term id="qr-decomposition">QR</Term> is built in <Link to="/course/08-orthogonal-matrices">lesson 08</Link>); and the normal equations only for small, well-scaled problems. <b>Intuition.</b> Substitute <M>{String.raw`A = QR`}</M> into the normal equations: <M>{String.raw`R^\top Q^\top Q R\,\hat{\mathbf{x}} = R^\top Q^\top\mathbf{b}`}</M>, and since <M>{String.raw`Q^\top Q = I`}</M> the factor <M>{String.raw`R^\top`}</M> cancels from both sides, leaving <M>{String.raw`R\hat{\mathbf{x}} = Q^\top\mathbf{b}`}</M>. The matrix <M>{String.raw`R`}</M> has the same condition number as <M>{String.raw`A`}</M>, so nothing is squared. Cheap fixes that help every method: center and scale the columns, use an orthogonal basis (Chebyshev polynomials, not monomials), add a ridge term <M>{String.raw`A^\top A + \lambda I`}</M> that nudges the singular directions apart, and drop near-duplicate features.
      </p>
      <Code lang="python" file="normal_equations_digits.py">{String.raw`
import numpy as np

# 1. The 3x2 example from the text, in float32
eps = np.float32(1e-4)
A = np.array([[1, 1], [eps, 0], [0, eps]], dtype=np.float32)       # (3, 2)
x_true = np.array([1, 1], dtype=np.float32)
b = A @ x_true
G = A.T @ A
print("float32 A^T A =", G.tolist(), " rank", np.linalg.matrix_rank(G))
print("cond(A) %.3g   cond(A^T A) in float64 %.3g" % (np.linalg.cond(A.astype(np.float64)), np.linalg.cond(G.astype(np.float64))))
print("lstsq  :", np.linalg.lstsq(A, b, rcond=None)[0])
Q, R = np.linalg.qr(A)
print("QR     :", np.linalg.solve(R, Q.T @ b))
try:
    print("normal :", np.linalg.solve(G, A.T @ b))
except np.linalg.LinAlgError as err:
    print("normal : LinAlgError:", err)

# 2. Degree-10 polynomial on a Vandermonde matrix, float64
rng = np.random.default_rng(0)
t = np.linspace(0, 1, 40)
V = np.vander(t, 11, increasing=True)                               # (40, 11)
x_true = rng.normal(size=11)
y = V @ x_true                                                      # exact data, no noise
print("V", V.shape, " cond(V) %.3g  cond(V^T V) %.3g" % (np.linalg.cond(V), np.linalg.cond(V.T @ V)))
rel = lambda x: np.linalg.norm(x - x_true) / np.linalg.norm(x_true)
print("relative error, normal equations: %.2e" % rel(np.linalg.solve(V.T @ V, V.T @ y)))
Qv, Rv = np.linalg.qr(V)
print("relative error, QR              : %.2e" % rel(np.linalg.solve(Rv, Qv.T @ y)))
print("relative error, lstsq           : %.2e" % rel(np.linalg.lstsq(V, y, rcond=None)[0]))
# prints: float32 A^T A = [[1.0, 1.0], [1.0, 1.0]]  rank 1
# prints: cond(A) 1.41e+04   cond(A^T A) in float64 1.39e+17
# prints: lstsq  : [1. 1.]
# prints: QR     : [0.9999999 1.0000001]
# prints: normal : LinAlgError: Singular matrix
# prints: V (40, 11)  cond(V) 2.03e+07  cond(V^T V) 4.11e+14
# prints: relative error, normal equations: 1.45e-03
# prints: relative error, QR              : 1.39e-10
# prints: relative error, lstsq           : 1.63e-12
`}</Code>
      <p>
        The float32 normal equations fail outright, while <code>lstsq</code> and QR recover <M>{String.raw`(1, 1)`}</M>. The 1.39e+17 is the condition number of the stored all-ones matrix, effectively infinite. On the degree-10 Vandermonde matrix, <M>{String.raw`\kappa(V) = 2\times10^7`}</M> and <M>{String.raw`\kappa(V^\top V) = 4\times10^{14}`}</M>, so even in float64 the normal equations are good to only 3 digits (error 1.5e-3), while QR reaches 1e-10 and the SVD-based solver 1e-12.
      </p>
      <GoesWrong
        title="Normal equations square the condition number"
        symptom={<>A degree-10 polynomial fit returns coefficients that change in the third digit when one data point moves slightly, or <code>np.linalg.solve</code> raises a singular-matrix error on a matrix that looks fine.</>}
        cause={<>Forming <code>A.T @ A</code> squares the condition number of <code>A</code>, so a matrix that was awkward becomes unusable, and about twice as many digits are lost. In float32 the loss starts at condition numbers near 3,000.</>}
        fix={<>Call <code>np.linalg.lstsq</code> or solve with QR, scale and center the columns, and print <code>np.linalg.cond(A)</code> next to <code>np.linalg.cond(A.T @ A)</code> whenever a fit looks unstable.</>}
      />
      <GoesWrong
        title="Fitting a homography to unnormalized points"
        symptom={<>A homography fitted with pixel coordinates in the thousands warps shelf points far from the points you fitted on, and the result changes a lot if you shift the image origin.</>}
        cause={<>Pixel coordinates near 1000, their squares near a million, and the constant 1 sit in the same matrix, so the columns differ by six orders of magnitude and the least-squares problem is badly conditioned.</>}
        fix={<>Hartley normalization: translate the points so their centroid is the origin, scale them so the average distance from the origin is the square root of 2 (about 1.4), fit in these coordinates, then undo the transform in the result.</>}
      />
      <InTheWild title="GPS positioning" field="Navigation">
        <p>
          A receiver measures its distance to four or more satellites. With more than four, the system is overdetermined, and the position and clock error are found by a least-squares or weighted least-squares fit. The equations are nonlinear, so the standard approach iterates on a linearized form, with Gauss-Newton as an example: each pass solves a linear least-squares problem like this lesson, updates the guess, and repeats until the update is tiny.
        </p>
      </InTheWild>
      <InTheWild title="Lucas-Kanade optical flow" field="Vision">
        <p>
          Lucas and Kanade (1981) estimate the motion of a small window by writing one brightness equation per pixel in the two flow unknowns. The method solves the 2×2 system <M>{String.raw`A^\top A\,\mathbf{v} = A^\top\mathbf{b}`}</M>, and <M>{String.raw`A^\top A`}</M> is called the structure tensor of the image. It is small enough that forming it is safe, and it is singular on flat or edge-only windows, which is the same near-parallel-columns problem as in the widget above.
        </p>
      </InTheWild>

      <FurtherReading
        items={[
          { title: 'MIT 18.06 Linear Algebra, lecture 16: Projection matrices and least squares (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-16-projection-matrices-and-least-squares/', why: 'The right-angle argument for line fitting, worked live on three points.' },
          { title: 'Numerical Linear Algebra (Trefethen and Bau, SIAM 1997)', href: 'https://people.maths.ox.ac.uk/trefethen/text.html', why: 'The lectures on QR and least squares compare normal equations, QR and the SVD, and show when each one loses accuracy.' },
          { title: 'Multiple View Geometry in Computer Vision (Hartley and Zisserman, 2nd edition, 2004)', href: 'https://www.robots.ox.ac.uk/~vgg/hzbook/', why: 'The chapter on estimating 2D projective transformations explains why point normalization is not optional.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>Call <code>np.linalg.lstsq</code> (or QR) and never form <code>A.T @ A</code> in float32; print <code>np.linalg.cond(A)</code> and center and scale the columns first. After every fit, look at the residuals: a mean far from zero, or a few huge values, tells you the model or the loss is wrong. When the data has outliers, switch to a robust loss such as Huber or to RANSAC before trusting a squared fit.</p>
      </Note>
      <Checks>
        <Check q="You fit a line with an intercept to 50 measurements and the residual vector is not perpendicular to the column of ones. What does that tell you about the fit, and what would be the practical symptom?">
          <p>
            It says the fit is not the least-squares solution, because <M>{String.raw`A^\top\mathbf{e} = \mathbf{0}`}</M> includes the entry <M>{String.raw`\sum r_i = 0`}</M> for the column of ones. The usual causes are a missing intercept column or a solver that stopped early. The symptom is bias: the predictions are too high or too low on average. For example, if the residuals sum to 5 over 50 points, shifting the whole line by <M>{String.raw`\delta = 5/50 = 0.1`}</M> lowers the sum of squares by <M>{String.raw`5^2/50 = 0.5`}</M>, so a better fit was available.
          </p>
        </Check>
        <Check q="A teammate says 'squared error is arbitrary, let's use absolute error'. Name one thing you lose in the solution and one thing you gain when outliers are present.">
          <p>
            You lose the closed form. Absolute error has no normal equations and no right angle; it needs a linear program or iterative reweighting, and the solution can be non-unique. You gain robustness: on the values 4, 5, 5, 6, 100 the squared fit gives the mean, 24, while the absolute fit gives the median, 5, and ignores the 100. The price is lower precision when the noise really is Gaussian, since then squares are the maximum-likelihood choice.
          </p>
        </Check>
        <Check q="Two features in your regression are nearly copies of each other. What happens to the coefficients, to the predictions and to AᵀA, and what is the cheapest fix?">
          <p>
            The coefficients become large with opposite signs and swing under tiny changes of the data, while the predictions stay stable because the fitted point barely moves. With a 5 degree angle between two columns, a nudge of 0.1 to the data moves the coefficients by <M>{String.raw`0.1/\sin 5^\circ = 1.15`}</M>. The matrix <M>{String.raw`A^\top A`}</M> becomes nearly singular, with condition number <M>{String.raw`\cot^2(2.5^\circ) \approx 525`}</M> for this angle, the square of <M>{String.raw`\kappa(A) \approx 23`}</M>. The cheapest fix is to drop one of the two features or add a ridge term <M>{String.raw`\lambda I`}</M>; a better solver such as <code>lstsq</code> protects the arithmetic but does not make the coefficients meaningful.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
