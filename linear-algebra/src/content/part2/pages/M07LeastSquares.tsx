import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Sym, Term } from '../../../components'
import { cvHref } from '../../cvCourse'
import { boxesNb, condNb, depthNb, robustNb } from '../notebooks/m07'
import { LineFit } from '../widgets/m07/LineFit'
import { NearlyParallel } from '../widgets/m07/NearlyParallel'
import { TwoViews } from '../widgets/m07/TwoViews'
import { CostOfAMiss } from '../widgets/m07/figures'
import '../styles/m07.css'

export default function M07LeastSquares() {
  return (
    <div className="m07">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/06-dot-products-and-projection#projection-onto-a-subspace">lesson 06</Link>: <Link to="/course/06-dot-products-and-projection#idea-best-miss-is-perpendicular">the best miss is perpendicular to the whole sheet</Link>, and projection computes 05B&apos;s split of <M>{String.raw`\mathbf{b}`}</M> into a column part and a left-null part.
          </li>
          <li>
            From <Link to="/course/05b-four-subspaces#idea-leftover-is-unfixable-error">lesson 05B</Link>: <M>{String.raw`\mathbf{b} = \cc{\mathbf{b}_{\text{col}}} + \cb{\mathbf{b}_{\text{left}}}`}</M>, and the left-null part is error no input can fix. From <Link to="/course/05a-column-and-null-space#column-space-every-output-you-can-reach">05A</Link>: <M>{String.raw`A\mathbf{x} = \mathbf{b}`}</M> is solvable exactly when <M>{String.raw`\mathbf{b}`}</M> is on the column-space sheet.
          </li>
        </ul>
      </Refresher>

      <p>
        You have 200 noisy measurements and 3 unknowns. No exact solution exists, so which answer do you pick? The closest one. This lesson shows why that is a right-angle problem, why distance uses squares, and what that costs with outliers or nearly duplicate columns.
      </p>

      <H3>When there is no exact answer</H3>
      <p>
        Four boxes stand in a row on a shelf at positions <M>{String.raw`t = 0, 1, 2, 3`}</M>. The detector reports the heights of the box bottoms in pixels: <M>{String.raw`\mathbf{b} = (1, 2, 2, 5)`}</M>. If the shelf is one tilted straight line, the height at <M>{String.raw`t`}</M> is <M>{String.raw`c + m\,t`}</M>, with an intercept <M>{String.raw`c`}</M> and a slope <M>{String.raw`m`}</M>. Each box is one equation:
      </p>
      <Math>{String.raw`\underbrace{\begin{bmatrix}1 & 0\\1 & 1\\1 & 2\\1 & 3\end{bmatrix}}_{A\ (4\times 2)}\cd{\begin{bmatrix}c\\m\end{bmatrix}} = \underbrace{\begin{bmatrix}1\\2\\2\\5\end{bmatrix}}_{\mathbf{b}}`}</Math>
      <p>
        In words: the first column gives every box the height <M>{String.raw`c`}</M>, the second adds <M>{String.raw`m`}</M> per step. Rows 1 and 2 force <M>{String.raw`c = 1`}</M> and <M>{String.raw`m = 1`}</M>, and row 3 then demands <M>{String.raw`c + 2m = 2`}</M> but gets 3. <b>No line passes through all four points</b>, because the two columns span only a flat sheet inside <M>{String.raw`\mathbb{R}^4`}</M> and a noisy <M>{String.raw`\mathbf{b}`}</M> almost never lands on it (<Link to="/course/05a-column-and-null-space#idea-few-arrows-cannot-fill">lesson 05A</Link>).
      </p>
      <PyStep nb={boxesNb} id="boxes">
        <p>Guess first: the rank of <code>A</code> is 2. What is the rank of <code>A</code> with <code>b</code> added as a third column, and what does it say about <code>b</code>?</p>
      </PyStep>
      <KeyIdea
        id="off-the-sheet-take-the-closest"
        breaks={<>&quot;Closest&quot; is a choice: straight-line distance, every equation weighted equally, errors only in <M>{String.raw`\mathbf{b}`}</M>. Sections 3 and 4 examine each choice.</>}
      >
        <p>A tall matrix spans only a thin sheet, and noisy data lands off it. Least squares replaces <M>{String.raw`\mathbf{b}`}</M> with <b>the closest point on the sheet</b>, which is lesson 06&apos;s projection with a purpose.</p>
      </KeyIdea>
      <p>
        The point you can reach is <M>{String.raw`\cc{\mathbf{p}} = A\cd{\hat{\mathbf{x}}}`}</M>, and the miss left over is the <Term id="residual">residual</Term> <M>{String.raw`\cb{\mathbf{e}} = \mathbf{b} - A\cd{\hat{\mathbf{x}}}`}</M>, one entry per equation. Choosing <Sym c="d">x̂</Sym> to make <M>{String.raw`\lVert\cb{\mathbf{e}}\rVert^2`}</M> smallest is the <Term id="least-squares">least-squares</Term> answer. <Hi>That leftover is 05B&apos;s left-null part of b: error no input can fix.</Hi> Shelf counting runs this at scale: dozens of boxes give dozens of equations in the same two unknowns, and the slope says how far to rotate the photo to level the row.
      </p>

      <H3>The error is perpendicular: the normal equations</H3>
      <p>
        Here is the same idea at a size you can draw: three boxes at <M>{String.raw`t = 0, 1, 2`}</M> with heights <M>{String.raw`\mathbf{b} = (1, 3, 2)`}</M>. One fit has two faces. On the left, a line with a vertical bar from each point to it. On the right, the space <M>{String.raw`\mathbb{R}^3`}</M> of all three heights, where every choice of <M>{String.raw`(c, m)`}</M> is a point <M>{String.raw`A\mathbf{x}`}</M> of the green sheet. <Hi>The three bars on the left are the three entries of the one pink vector on the right.</Hi> Slide <M>{String.raw`c`}</M> and <M>{String.raw`m`}</M>, or press Best fit.
      </p>
      <TwoViews follow={{ nb: boxesNb, name: 'x' }} />
      <PyStep nb={boxesNb} id="pyth">
        <p>Guess first: for <code>x = (1, 1)</code>, does <code>||b - Ax||²</code> equal the best miss squared plus <code>||A(xhat - x)||²</code>? Edit <code>x</code> and the widget above follows (it is a 3D sketch, so right angles will not look square). The cell finds the best fit with <code>np.linalg.lstsq</code>, new here: it solves the least-squares problem directly, without forming <code>A.T @ A</code>, using the SVD of <Link to="/course/12a-svd">lesson 12A</Link>.</p>
      </PyStep>
      <KeyIdea
        id="any-other-fit-pays-extra"
        breaks={<>The minimum is unique only with independent columns. The bill is paid in outputs, not coefficients, so nearly parallel columns can move the coefficients a lot for a tiny bill (section 5).</>}
      >
        <p>Any other <M>{String.raw`\mathbf{x}`}</M> misses by the best miss plus a step along the sheet, and the two are at a right angle, so their squared lengths add. <b>Every other fit pays the minimum plus an extra bill</b>, which is the sum the cell above printed, and the best fit is the unique bottom of a bowl.</p>
      </KeyIdea>
      <Algebra title="no other point does better" kind="derivation">
        <p>Take any <M>{String.raw`\mathbf{x}`}</M> and split its miss into the best miss plus a step along the sheet:</p>
        <Math>{String.raw`\mathbf{b} - A\mathbf{x} = \underbrace{(\mathbf{b} - A\hat{\mathbf{x}})}_{\cb{\mathbf{e}}} + \underbrace{A(\hat{\mathbf{x}} - \mathbf{x})}_{\text{in the sheet}}`}</Math>
        <p>The second vector is a combination of columns, so it lies in the sheet, and <M>{String.raw`\cb{\mathbf{e}}`}</M> is perpendicular to the sheet. A right angle means Pythagoras applies:</p>
        <Math>{String.raw`\lVert\mathbf{b} - A\mathbf{x}\rVert^2 = \lVert\cb{\mathbf{e}}\rVert^2 + \lVert A(\hat{\mathbf{x}} - \mathbf{x})\rVert^2 \;\ge\; \lVert\cb{\mathbf{e}}\rVert^2`}</Math>
        <p>In words: your miss squared is the best miss squared plus the squared length of the step along the sheet, which is zero only when <M>{String.raw`A(\hat{\mathbf{x}} - \mathbf{x}) = \mathbf{0}`}</M>. Check on the three boxes, where the best fit is <M>{String.raw`\hat{\mathbf{x}} = (1.5, 0.5)`}</M> with best miss <M>{String.raw`(-0.5, 1, -0.5)`}</M> of squared length 1.5. With <M>{String.raw`\mathbf{x} = (1, 1)`}</M>: <M>{String.raw`A\mathbf{x} = (1, 2, 3)`}</M>, the miss is <M>{String.raw`(0, 1, -1)`}</M> with squared length 2, and the step is <M>{String.raw`A(0.5, -0.5) = (0.5, 0, -0.5)`}</M> with squared length 0.5, so <M>{String.raw`1.5 + 0.5 = 2`}</M>. Calculus agrees: the gradient of <M>{String.raw`\lVert\mathbf{b} - A\mathbf{x}\rVert^2`}</M> is <M>{String.raw`-2A^\top(\mathbf{b} - A\mathbf{x})`}</M>, and setting it to zero gives the same normal equations.</p>
      </Algebra>
      <p>
        The readout <M>{String.raw`A^\top(\mathbf{b} - A\mathbf{x})`}</M> is zero only at the best fit, where the pink vector stands at a right angle to the sheet. As <Link to="/course/06-dot-products-and-projection#idea-best-miss-is-perpendicular">lesson 06</Link> showed, perpendicular to every column means a zero dot product with every column, and that is the <Term id="normal-equations">normal equations</Term>:
      </p>
      <Math>{String.raw`A^\top(\mathbf{b} - A\cd{\hat{\mathbf{x}}}) = \mathbf{0} \quad\Longleftrightarrow\quad A^\top A\,\cd{\hat{\mathbf{x}}} = A^\top\mathbf{b}`}</Math>
      <p>
        In words: dot every column with the miss and get zero. Moving terms across gives a small square system, <M>{String.raw`n`}</M> equations in <M>{String.raw`n`}</M> unknowns, even though <M>{String.raw`A`}</M> is tall.
      </p>
      <KeyIdea
        id="normal-equations-are-dot-products"
        breaks={<>With dependent columns the table is singular and many <M>{String.raw`\hat{\mathbf{x}}`}</M> give the same foot (05B&apos;s shortest solution, <Link to="/course/12b-using-the-svd">lesson 12B</Link>). Forming the table also squares the conditioning (section 5).</>}
      >
        <p><M>{String.raw`A^\top A`}</M> is a table of dot products of the columns with each other (how much they overlap), and <M>{String.raw`A^\top\mathbf{b}`}</M> says how <M>{String.raw`\mathbf{b}`}</M> reads along each column. <b>Solving the table makes the miss read zero on every column.</b></p>
      </KeyIdea>
      <p>
        On the four boxes the columns <M>{String.raw`(1,1,1,1)`}</M> and <M>{String.raw`(0,1,2,3)`}</M> give dot products 4, 6 and 14, and <M>{String.raw`A^\top\mathbf{b} = (10, 21)`}</M>:
      </p>
      <Math>{String.raw`\begin{bmatrix}4 & 6\\6 & 14\end{bmatrix}\cd{\begin{bmatrix}c\\m\end{bmatrix}} = \begin{bmatrix}10\\21\end{bmatrix}`}</Math>
      <p>
        The determinant is <M>{String.raw`4\cdot14 - 6\cdot6 = 20`}</M>, so <M>{String.raw`\cd{\hat{\mathbf{x}}} = (0.7, 1.2)`}</M>: the fitted heights are <M>{String.raw`\cc{\mathbf{p}} = (0.7, 1.9, 3.1, 4.3)`}</M>, the misses are <M>{String.raw`\cb{\mathbf{e}} = (0.3, 0.1, -1.1, 0.7)`}</M>, and <M>{String.raw`\lVert\cb{\mathbf{e}}\rVert^2 = 1.8`}</M>.
      </p>
      <PyStep nb={boxesNb} id="normal">
        <p>Guess first: what is <code>A.T @ e</code>, and what do the four misses add up to? The cell checks the answer against <code>lstsq</code>.</p>
      </PyStep>
      <KeyIdea
        id="misses-balance-with-an-intercept"
        breaks={<>They balance in total, not point by point: the miss of <M>{String.raw`-1.1`}</M> is large. And without a column of ones nothing forces the balance (the bug below).</>}
      >
        <p>The column of ones is one of the columns, so the miss is perpendicular to it: its entries sum to zero (<M>{String.raw`0.3 + 0.1 - 1.1 + 0.7 = 0`}</M>). <b>With an intercept, the misses balance to zero</b>, and the fit never sits wholly above or below the data.</p>
      </KeyIdea>
      <p>
        Here the balance earns its keep, with the food portion project. A monocular depth model gives a relative depth <M>{String.raw`d`}</M> at each pixel, right only up to an unknown scale <M>{String.raw`s`}</M> and shift <M>{String.raw`t`}</M>. A few anchor pixels have a metric depth <M>{String.raw`z`}</M> (a depth sensor, a known plate rim). Fit <M>{String.raw`z \approx s\,d + t`}</M> with the columns <M>{String.raw`(d, \mathbf{1})`}</M>, then correct the food pixels.
      </p>
      <PyStep nb={depthNb} id="depth">
        <p>Guess first: five anchors, two unknowns. Will the five misses sum to zero, and what depths do the three food pixels get?</p>
      </PyStep>
      <GoesWrong
        title="A fit with no intercept"
        symptom={<>You align depth with only a scale, <M>{String.raw`z \approx s\,d`}</M>. It runs without error and looks plausible, but the misses do not sum to zero: they are positive for near anchors and negative for far ones, so the corrected food depths are off by a pattern, not by noise.</>}
        cause={<>Without a column of ones nothing forces the misses to balance, so the model&apos;s shift gets pushed into the scale.</>}
        fix={<>Add the column of ones, and check that the residuals sum to zero whenever the model has an intercept.</>}
      />
      <PyStep nb={depthNb} id="noshift">
        <p>Guess first: the cell asserts that the misses balance. Does it?</p>
      </PyStep>
      <ExplainBack prompt={<>Why must the best residual be perpendicular to every column? Answer in two sentences.</>}>
        <p>If the miss leaned along a column, moving along that column would shorten it, so the fit would not be the closest. At the closest point no such move helps, which is a zero dot product with every column.</p>
      </ExplainBack>

      <H3>Why squared error, and what it costs</H3>
      <p>
        Why squares, and not absolute values? The geometric reason: only the squared length has right angles, so only it makes the best fit a projection and a linear solve. The statistical reason needs the Gaussian.
      </p>
      <Algebra title="Quick refresher: the Gaussian and likelihood">
        <p>Gaussian noise <M>{String.raw`\varepsilon`}</M> with mean 0 and standard deviation <M>{String.raw`\sigma`}</M> has the bell-curve density <M>{String.raw`\frac{1}{\sigma\sqrt{2\pi}}e^{-\varepsilon^2/(2\sigma^2)}`}</M>. The <Term id="maximum-likelihood">likelihood</Term> of some parameters is the density of the data you saw. Independent measurements multiply their densities, and the logarithm turns that product into a sum without moving the maximum.</p>
      </Algebra>
      <Algebra title="squared error is Gaussian maximum likelihood" kind="derivation">
        <p>Suppose <M>{String.raw`b_i = \mathbf{a}_i^\top\mathbf{x} + \varepsilon_i`}</M>, with independent Gaussian noise of one size <M>{String.raw`\sigma`}</M>, where <M>{String.raw`\mathbf{a}_i^\top`}</M> is row <M>{String.raw`i`}</M> of <M>{String.raw`A`}</M>. Each density is the bell curve evaluated at the miss <M>{String.raw`r_i = b_i - \mathbf{a}_i^\top\mathbf{x}`}</M>, so the log-likelihood is:</p>
        <Math>{String.raw`\log L(\mathbf{x}) = \sum_{i=1}^m \log\!\Big[\tfrac{1}{\sigma\sqrt{2\pi}}e^{-r_i^2/(2\sigma^2)}\Big] = -m\log(\sigma\sqrt{2\pi}) \;-\; \frac{1}{2\sigma^2}\sum_{i=1}^m r_i^2`}</Math>
        <p>In words: a constant minus a positive multiple of the sum of squared misses. The first term and the factor <M>{String.raw`1/2\sigma^2`}</M> do not depend on <M>{String.raw`\mathbf{x}`}</M>, so the most probable <M>{String.raw`\mathbf{x}`}</M> is the one with the smallest <M>{String.raw`\sum r_i^2`}</M>, and <M>{String.raw`\sigma`}</M> drops out.</p>
      </Algebra>
      <KeyIdea
        id="squares-are-the-gaussian-guess"
        breaks={<>Real noise has outliers and heavier tails. Errors can sit in <M>{String.raw`A`}</M> too (<Term id="total-least-squares">total least squares</Term>, <Link to="/course/12b-using-the-svd">lesson 12B</Link>). Unequal noise needs weights (section 4).</>}
      >
        <p>If every measurement has independent bell-shaped noise of the same size, <b>the most probable coefficients are the ones with the smallest sum of squares</b>, and the noise size does not matter.</p>
      </KeyIdea>
      <p>
        Now the cost, in the smallest fit there is: one constant for the numbers <M>{String.raw`4, 5, 5, 6, 100`}</M> (a count per frame, one glitch). The column is all ones, the normal equation is <M>{String.raw`5c = 120`}</M>, and <M>{String.raw`c = 24`}</M>, the mean.
      </p>
      <PyStep nb={robustNb} id="outlier">
        <p>Guess first: if you minimize absolute error instead, what constant do you expect? And what does repairing the glitch (100 to 6) do to each answer?</p>
      </PyStep>
      <KeyIdea
        id="squares-let-one-point-shout"
        breaks={<>That sensitivity is the price of using every point&apos;s information, which is right when the noise really is Gaussian. Robust losses give up some precision for protection.</>}
      >
        <p>A miss of size <M>{String.raw`d`}</M> costs <M>{String.raw`d^2`}</M>, so a point&apos;s pull grows with its miss. <b>One far point outshouts many near ones</b>: it drags the mean to 24, while the median stays at 5.</p>
      </KeyIdea>
      <ExplainBack prompt={<>Why does one bad value move the mean so much but not the median? Answer in two sentences.</>}>
        <p>The mean adds every value, so a value of 100 pulls it in proportion to how far away it is. The median only counts which side each value is on, so a far value counts no more than a slightly larger one.</p>
      </ExplainBack>

      <H3>Fitting curves, and living with outliers</H3>
      <p>
        Nothing so far needs a straight line. Least squares needs the model to be linear in the <em>coefficients</em>, so the columns of the <Term id="design-matrix">design matrix</Term> may be any functions of the input: <M>{String.raw`1,\ t`}</M> for a line, <M>{String.raw`1,\ t,\ t^2`}</M> for a parabola, <M>{String.raw`1,\ x,\ y`}</M> for a plane over the image, <M>{String.raw`1,\ \cos\omega t,\ \sin\omega t`}</M> for a periodic signal.
      </p>
      <KeyIdea
        id="linear-in-the-coefficients"
        breaks={<>More columns always lower the training error. Degree <M>{String.raw`m-1`}</M> passes through all <M>{String.raw`m`}</M> points and wiggles between them, so judge a degree on held-out points.</>}
      >
        <p>A parabola bends in <M>{String.raw`t`}</M> but is still a flat sheet in coefficient space. <b>The fitted curve is the projection of the data onto the span of the columns</b>, whatever functions they are.</p>
      </KeyIdea>
      <p>
        Drag the points, change the degree and press Step to pull the last point down. The readout shows <M>{String.raw`A^\top\mathbf{r} = \mathbf{0}`}</M> at every drag. At degree 7 the curve hits all eight points and swings between them. The green squared fit tilts to chase the pulled point, and the dashed Huber fit (below) holds.
      </p>
      <LineFit />
      <p>
        Rows can also deserve different trust. A reading with noise <M>{String.raw`\sigma_i`}</M> has <M>{String.raw`r_i^2/\sigma_i^2`}</M> in the Gaussian log-likelihood, so row <M>{String.raw`i`}</M> gets weight <M>{String.raw`w_i = 1/\sigma_i^2`}</M>: a reading ten times more precise counts a hundred times more. The <Term id="weighted-least-squares">weighted least-squares</Term> fit of one quantity read as 10 (<M>{String.raw`\sigma = 1`}</M>) and 12 (<M>{String.raw`\sigma = 0.1`}</M>) is <M>{String.raw`(10 + 100\cdot12)/101 = 11.98`}</M>. <b>Weighted least squares is ordinary least squares after scaling row <M>{String.raw`i`}</M> of <M>{String.raw`A`}</M> and <M>{String.raw`\mathbf{b}`}</M> by <M>{String.raw`\sqrt{w_i}`}</M></b>, which also fixes mixed units: divide each equation by its own noise size first. Weights must come from noise you know, not be tuned until the fit looks right.
      </p>
      <p>
        Weights also defend against outliers. The <Term id="huber-loss">Huber loss</Term> is squared up to a threshold <M>{String.raw`\delta`}</M> and linear beyond it, so a far point pulls with bounded force. You solve it by iteratively reweighted least squares: fit, set <M>{String.raw`w_i = \min(1, \delta/|r_i|)`}</M> from the residuals, refit, and repeat. Each round is the ordinary solve of this lesson.
      </p>
      <CostOfAMiss />
      <PyStep nb={robustNb} id="huber">
        <p>Guess first: three of 30 points are gross outliers. Which rows end with small weights, and how far off is each slope from the true 2.0?</p>
      </PyStep>
      <p>
        When a large share of points are outliers, such as wrong feature matches, a robust loss is not enough and <Term id="ransac">RANSAC</Term> is the standard answer: fit a minimal random sample (two points for a line), count the points that agree, repeat, and refit on the best sample&apos;s inliers. With 30 points and 3 outliers, a random pair is clean with probability <M>{String.raw`\tfrac{27}{30}\cdot\tfrac{26}{29} = 0.81`}</M>, so 20 trials all fail with probability <M>{String.raw`0.19^{20} \approx 4\times10^{-15}`}</M>. The homography version is in <a href={cvHref('/course/02-2-features-and-homography#ransac')}>02.2 Features, homography and RANSAC</a>. Never delete bad points by eye: read the residuals and choose a loss that matches the noise.
      </p>
      <InTheWild title="Linear regression is this lesson" field="Training">
        <p>
          scikit-learn&apos;s <code>LinearRegression</code> builds the design matrix, with a column of ones for the intercept. Its documentation calls it plain ordinary least squares, <code>scipy.linalg.lstsq</code>, wrapped as a predictor object, so it never forms <M>{String.raw`A^\top A`}</M>. The next section says why.
        </p>
      </InTheWild>

      <H3>Solving it well</H3>
      <p>
        The normal equations are easy to write and risky to use. When two columns are almost parallel, the sheet they span is hard to pin down. The columns are the green arrows, the true coefficients are <M>{String.raw`(1, 1)`}</M>, and a small nudge of <M>{String.raw`\mathbf{b}`}</M> is on. Press Step to close the angle.
      </p>
      <NearlyParallel />
      <KeyIdea
        id="parallel-columns-swing-coefficients"
        breaks={<>Harmless if you only need predictions, fatal if you read the coefficients as feature importance or physical parameters.</>}
      >
        <p>At 5 degrees a nudge of 0.1 moves the foot by 0.1 but the coefficients by 1.15, because the fit walks far forward along one column and back along the other. <b>Predictions stay steady while the coefficients swing</b>, and two near-copy features get huge weights of opposite sign.</p>
      </KeyIdea>
      <p>
        Forming <M>{String.raw`A^\top A`}</M> makes it worse: it squares the <Term id="condition-number">condition number</Term> (the error amplification, <Link to="/course/17-numerics">lesson 17</Link>), so <M>{String.raw`10^4`}</M> becomes <M>{String.raw`10^8`}</M> while float32 keeps about 7 digits. Take <M>{String.raw`\epsilon = 10^{-4}`}</M>:
      </p>
      <Math>{String.raw`A = \begin{bmatrix}1 & 1\\ \epsilon & 0\\ 0 & \epsilon\end{bmatrix}, \qquad A^\top A = \begin{bmatrix}1+\epsilon^2 & 1\\ 1 & 1+\epsilon^2\end{bmatrix}`}</Math>
      <p>
        In words: <M>{String.raw`A`}</M> is mild, with condition number about <M>{String.raw`1.4\times10^4`}</M>, but <M>{String.raw`\epsilon^2 = 10^{-8}`}</M> is smaller than float32 can add to 1 (about <M>{String.raw`1.2\times10^{-7}`}</M>). So the stored <M>{String.raw`A^\top A`}</M> is all ones, which is singular, although <M>{String.raw`A`}</M> has two independent columns.
      </p>
      <GoesWrong
        title="Normal equations square the condition number"
        symptom={<>A fit on exact data returns NaN (here) or a singular-matrix error, or a degree-10 polynomial fit changes in the third digit when one point moves slightly.</>}
        cause={<>Forming <code>A.T @ A</code> squares the condition number, so a matrix that was awkward becomes unusable and about twice as many digits are lost.</>}
        fix={<>Call <code>np.linalg.lstsq</code> or solve with QR, scale and center the columns, and print <code>np.linalg.cond(A)</code> next to <code>np.linalg.cond(A.T @ A)</code> whenever a fit looks unstable.</>}
      />
      <PyStep nb={condNb} id="float32">
        <p>Guess first: the data is exact, so the answer must be (1, 1). What does <code>solve</code> return on the float32 normal equations? In this browser NumPy an exactly singular solve gives NaN rather than raising <code>LinAlgError</code>, so the cell checks the answer itself.</p>
      </PyStep>
      <p>
        <b>Use a method that never forms <M>{String.raw`A^\top A`}</M></b>: <code>np.linalg.lstsq</code>, or QR, where <M>{String.raw`A = QR`}</M> turns the problem into <M>{String.raw`R\hat{\mathbf{x}} = Q^\top\mathbf{b}`}</M> and <M>{String.raw`R`}</M> has the same condition number as <M>{String.raw`A`}</M> (<Term id="qr-decomposition">QR</Term> is built in <Link to="/course/08-orthogonal-matrices">lesson 08</Link>). Cheap fixes help every method: center and scale the columns, use an orthogonal basis such as Chebyshev polynomials, add a ridge term <M>{String.raw`\lambda I`}</M>, and drop near-duplicate features.
      </p>
      <InTheWild title="Lucas-Kanade optical flow" field="Vision">
        <p>
          Lucas and Kanade (1981) write one brightness equation per pixel of a small window in two flow unknowns and solve the 2×2 normal equations. Flat or edge-only windows make that matrix singular, like the widget above.
        </p>
      </InTheWild>
      <PaperWrites
        paper="Ranftl, Lasinger, Hafner, Schindler and Koltun, Towards Robust Monocular Depth Estimation: Mixing Datasets for Zero-shot Cross-dataset Transfer (IEEE TPAMI 2022)"
        href="https://arxiv.org/abs/1907.01341"
        tex={String.raw`\boldsymbol{h}^{\mathrm{opt}} = \Big(\sum_{i=1}^{M} \vec{\boldsymbol{d}}_i\,\vec{\boldsymbol{d}}_i^{\top}\Big)^{-1}\Big(\sum_{i=1}^{M} \vec{\boldsymbol{d}}_i\, d_i^{*}\Big)`}
        where="Section V (Training on Diverse Data), paragraph 'Scale- and shift-invariant losses', eqs. (2) to (4)"
      >
        <p>This is MiDaS. Before comparing a prediction with the ground truth, it aligns them by least squares for scale and shift (eq. (2): <M>{String.raw`(s,t) = \arg\min \sum_i (s\,d_i + t - d_i^*)^2`}</M>), and eq. (4) is the closed form. It is the depth cell of this lesson. Decoded:</p>
        <ul>
          <li><M>{String.raw`d_i`}</M> is the model&apos;s prediction at pixel <M>{String.raw`i`}</M> and <M>{String.raw`d_i^*`}</M> the ground truth. The <M>{String.raw`d_i^*`}</M> are the entries of this lesson&apos;s <M>{String.raw`\mathbf{b}`}</M>, and the <M>{String.raw`d_i`}</M> fill the first column of <M>{String.raw`A`}</M>. The unknowns <M>{String.raw`\boldsymbol{h} = (s, t)^\top`}</M> are <Sym c="d">x̂</Sym>.</li>
          <li><M>{String.raw`\vec{\boldsymbol{d}}_i = (d_i, 1)^\top`}</M> is row <M>{String.raw`i`}</M> of <M>{String.raw`A`}</M> written as a column: the scale entry and the column of ones. So <M>{String.raw`\sum_i \vec{\boldsymbol{d}}_i\vec{\boldsymbol{d}}_i^\top`}</M> is <M>{String.raw`A^\top A`}</M>, written as a sum over pixels of each row&apos;s outer product, and <M>{String.raw`\sum_i \vec{\boldsymbol{d}}_i d_i^*`}</M> is <M>{String.raw`A^\top\mathbf{b}`}</M>. Eq. (4) is the normal equations.</li>
        </ul>
        <p>Notation clashes: bold <M>{String.raw`\boldsymbol{d}`}</M> without an arrow is the vector of all <M>{String.raw`M`}</M> predictions, <M>{String.raw`\vec{\boldsymbol{d}}_i`}</M> is a row; their <M>{String.raw`t`}</M> is the shift, not a position; and they work in disparity (inverse depth up to scale and shift), where the cell fits depth.</p>
      </PaperWrites>

      <FurtherReading
        items={[
          { title: 'MIT 18.06 Linear Algebra, lecture 16: Projection matrices and least squares (Gilbert Strang)', href: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-16-projection-matrices-and-least-squares/', why: 'The right-angle argument for line fitting, worked live on three points.' },
          { title: 'Numerical Linear Algebra (Trefethen and Bau, SIAM 1997)', href: 'https://people.maths.ox.ac.uk/trefethen/text.html', why: 'The lectures on QR and least squares compare normal equations, QR and the SVD, and show when each one loses accuracy.' },
          { title: 'Multiple View Geometry in Computer Vision (Hartley and Zisserman, 2nd edition, 2004)', href: 'https://www.robots.ox.ac.uk/~vgg/hzbook/', why: 'The chapter on estimating 2D projective transformations runs least squares on real matches and explains why point normalization is not optional.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>Call <code>np.linalg.lstsq</code> (or QR), never form <code>A.T @ A</code> in float32, and center and scale the columns. After every fit read the residuals: with an intercept they sum to zero, and a few huge ones mean the loss is wrong, so reach for Huber or RANSAC. A leftover no loss shrinks is 05B&apos;s left-null part: change the features, not the solver.</p>
      </Note>

      <CanSay>
        <li>When b is off the sheet, least squares takes the closest reachable point, and the miss that survives is error no input can fix.</li>
        <li>The normal equations are a table of dot products, solved so the miss reads zero on every column.</li>
        <li>With an intercept column, the misses sum to zero.</li>
        <li>Every other fit pays the minimum miss plus a non-negative extra at a right angle to it.</li>
        <li>Squared error is the best guess exactly when the noise is Gaussian with a common size.</li>
        <li>A squared loss lets one far point outshout many near ones, which is why the mean moves and the median does not.</li>
        <li>Linear means linear in the coefficients, so curves are projections onto the span of any columns.</li>
        <li>Nearly parallel columns give steady predictions and wild coefficients, and forming AᵀA squares the trouble.</li>
      </CanSay>

      <Checks>
        <Check q="You fit a line with an intercept to 50 measurements and the residual vector is not perpendicular to the column of ones. What does that tell you about the fit, and what would be the practical symptom?">
          <p>
            It is not the least-squares solution, because <M>{String.raw`A^\top\mathbf{e} = \mathbf{0}`}</M> includes the entry <M>{String.raw`\sum r_i = 0`}</M>. The usual cause is a missing intercept column, and the symptom is bias: predictions too high or too low on average. If the residuals sum to 5 over 50 points, shifting the line by 0.1 lowers the sum of squares by <M>{String.raw`5^2/50 = 0.5`}</M>.
          </p>
        </Check>
        <Check q="A teammate says 'squared error is arbitrary, let's use absolute error'. Name one thing you lose in the solution and one thing you gain when outliers are present.">
          <p>
            You lose the closed form: absolute error has no normal equations and no right angle, and the solution can be non-unique. You gain robustness: on 4, 5, 5, 6, 100 squares give the mean, 24, and absolute error gives the median, 5. The price is lower precision when the noise really is Gaussian.
          </p>
        </Check>
        <Check q="Two features in your regression are nearly copies of each other. What happens to the coefficients, to the predictions and to AᵀA, and what is the cheapest fix?">
          <p>
            The coefficients become large with opposite signs and swing under tiny changes of the data, while the predictions stay stable. <M>{String.raw`A^\top A`}</M> becomes nearly singular, with the square of the condition number of <M>{String.raw`A`}</M>. The cheapest fix is to drop one feature or add a ridge term <M>{String.raw`\lambda I`}</M>; <code>lstsq</code> protects the arithmetic but does not make the coefficients meaningful.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
