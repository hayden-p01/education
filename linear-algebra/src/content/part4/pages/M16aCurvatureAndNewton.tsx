import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { LocalBowl } from '../widgets/m16a/LocalBowl'
import { NewtonTrap } from '../widgets/m16a/NewtonTrap'
import { OptimizerRace } from '../widgets/m16a/OptimizerRace'
import { HandWorkedFig } from '../widgets/m16a/figures'
import '../styles/m16a.css'

export default function M16aCurvatureAndNewton() {
  return (
    <div className="m16a">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/11-symmetric-matrices#quadratic-forms-ellipses-and-bowls">lesson 11</Link>: a symmetric matrix has real eigenvalues and orthogonal eigenvectors, and the signs of its eigenvalues say whether its quadratic form is a bowl, a saddle or a ridge.
          </li>
          <li>
            From <Link to="/course/14-derivative-is-linear#gradient-versus-jacobian">lesson 14</Link>: the gradient is the slope, and the Jacobian of a function with <M>{String.raw`n`}</M> inputs and <M>{String.raw`m`}</M> outputs is an <M>{String.raw`m \times n`}</M> matrix. The Jacobian of the gradient is therefore a square matrix of second derivatives.
          </li>
        </ul>
      </Refresher>

      <p>
        Gradient descent reads one thing at each point: the slope. In a long narrow valley the slope points mostly across the valley, so the method takes short zig-zag steps while the minimum sits far away along it. Newton's method also reads the curvature, the <Term id="hessian">Hessian</Term>, and with it crosses the same valley in one step. This lesson shows what curvature is, why a narrow valley defeats the slope alone, and what <Term id="newton-method">Newton's method</Term> does with the extra information. What does Newton know that the gradient does not?
      </p>

      <H3>Curvature: the Hessian</H3>
      <p>
        Start in one dimension. The slope <M>{String.raw`f'(x)`}</M> says which way is downhill, but not how far to walk. The second derivative <M>{String.raw`f''(x)`}</M> is the rate at which the slope itself changes, and that is what tells you how far. For the bowl <M>{String.raw`f(x) = \tfrac12 c\,x^2`}</M> the slope at <M>{String.raw`x`}</M> is <M>{String.raw`cx`}</M> and the curvature is <M>{String.raw`c`}</M>. Dividing slope by curvature gives <M>{String.raw`x`}</M>, exactly the distance to the bottom. One extra number turns "which way" into "how far".
      </p>
      <p>
        In two dimensions there is one curvature per direction, and they can differ. Take a function we will use through the whole lesson:
      </p>
      <Math>{String.raw`f(x, y) = 2.5\,x^2 + 3\,xy + 2.5\,y^2`}</Math>
      <Note kind="key" label="Quick refresher: partial derivative">
        <p>The partial derivative <M>{String.raw`\partial f/\partial x`}</M> differentiates in <M>{String.raw`x`}</M> and treats <M>{String.raw`y`}</M> as a constant. For our <M>{String.raw`f`}</M> it is <M>{String.raw`5x + 3y`}</M>, because the term <M>{String.raw`3xy`}</M> contributes <M>{String.raw`3y`}</M>.</p>
      </Note>
      <p>
        The two partials form the gradient, a column of shape <M>{String.raw`2 \times 1`}</M>. The gradient is itself a function with 2 inputs and 2 outputs, so by lesson 14 it has a Jacobian of shape <M>{String.raw`2 \times 2`}</M>: row <M>{String.raw`i`}</M> is the gradient of output <M>{String.raw`i`}</M>. That Jacobian is the Hessian <M>{String.raw`H`}</M>.
      </p>
      <Math>{String.raw`\nabla f = \begin{bmatrix} 5x + 3y \\ 3x + 5y \end{bmatrix}, \qquad H = \begin{bmatrix} \partial_x(5x+3y) & \partial_y(5x+3y) \\ \partial_x(3x+5y) & \partial_y(3x+5y) \end{bmatrix} = \begin{bmatrix} 5 & 3 \\ 3 & 5 \end{bmatrix}`}</Math>
      <p>
        Entry <M>{String.raw`H_{ij} = \partial^2 f / \partial x_i \partial x_j`}</M>. It is symmetric (both off-diagonal entries are 3) because for smooth functions the order of the two derivatives does not matter. So lesson 11 applies in full: <M>{String.raw`H`}</M> has real eigenvalues and orthogonal eigenvectors. The trace is 10 and the determinant is 16, so the characteristic equation is <M>{String.raw`\lambda^2 - 10\lambda + 16 = 0`}</M>, which gives <M>{String.raw`\lambda = 8`}</M> and <M>{String.raw`\lambda = 2`}</M>. The eigenvectors are <M>{String.raw`\mathbf{u}_1 = (1,1)/\sqrt2`}</M> for 8 and <M>{String.raw`\mathbf{u}_2 = (1,-1)/\sqrt2`}</M> for 2.
      </p>
      <p>
        What do those numbers mean? Walk along the line through the origin in direction <M>{String.raw`\mathbf{u}_1`}</M>: the point is <M>{String.raw`t\,\mathbf{u}_1`}</M> and <M>{String.raw`f = 4t^2`}</M>, a parabola of curvature 8. Along <M>{String.raw`\mathbf{u}_2`}</M> it is <M>{String.raw`f = t^2`}</M>, curvature 2. Check one point: <M>{String.raw`f(1,1) = 2.5 + 3 + 2.5 = 8`}</M>, and <M>{String.raw`(1,1)`}</M> is <M>{String.raw`t = \sqrt2`}</M> along <M>{String.raw`\mathbf{u}_1`}</M>, so <M>{String.raw`4t^2 = 8`}</M>. The surface is a bowl that is steep in one direction and shallow in the other, and its <Term id="level-set">level sets</Term> are ellipses that are narrow along the steep direction.
      </p>
      <Note kind="question" label="Predict first">
        <p>For <M>{String.raw`f(\mathbf{x}) = \tfrac12\,\mathbf{x}^\top A\,\mathbf{x}`}</M> with symmetric <M>{String.raw`A`}</M>, what is the Hessian? Our example is this form with <M>{String.raw`A = \begin{bmatrix}5&3\\3&5\end{bmatrix}`}</M>.</p>
      </Note>
      <p>
        <b>Result.</b> The gradient is <M>{String.raw`A\mathbf{x}`}</M> and the Hessian is <M>{String.raw`A`}</M> itself. <b>Intuition.</b> The gradient <M>{String.raw`A\mathbf{x}`}</M> is a linear map, and the Jacobian of a linear map is its matrix (lesson 14). So the <Term id="quadratic-form">quadratic form</Term> explorer of <Link to="/course/11-symmetric-matrices#quadratic-forms-ellipses-and-bowls">lesson 11</Link> was a picture of a Hessian all along: the ellipse axes are its eigenvectors and the curvature along each axis is its eigenvalue.
      </p>
      <Table label="What the Hessian's eigenvalues say">
        <thead>
          <tr>
            <th>Eigenvalues of H</th>
            <th>Picture</th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>all positive</td>
            <td>a bowl, one lowest point</td>
            <td><Term id="positive-definite">positive definite</Term></td>
          </tr>
          <tr>
            <td>mixed signs</td>
            <td>up in some directions, down in others</td>
            <td>a <Term id="saddle-point">saddle point</Term> if the gradient is also zero</td>
          </tr>
          <tr>
            <td>one is zero</td>
            <td>a flat direction, a trough with no single lowest point</td>
            <td>singular, the bowl has no unique bottom</td>
          </tr>
        </tbody>
      </Table>
      <p>
        Real functions are not exact quadratics, so the Hessian changes from point to point. What survives is a local statement. Near a point <M>{String.raw`\mathbf{p}`}</M>, a function is its tangent plane (lesson 14) plus a quadratic form, the <Term id="second-order-model">second-order model</Term>:
      </p>
      <Math>{String.raw`f(\mathbf{p} + \boldsymbol{\delta}) \approx f(\mathbf{p}) + \nabla f(\mathbf{p})^\top \boldsymbol{\delta} + \tfrac12\, \boldsymbol{\delta}^\top H(\mathbf{p})\, \boldsymbol{\delta}`}</Math>
      <p>
        Shapes: <M>{String.raw`\nabla f^\top`}</M> is <M>{String.raw`1\times n`}</M>, <M>{String.raw`\boldsymbol\delta`}</M> is <M>{String.raw`n \times 1`}</M>, so the middle term is a number, and so is the last one. For our quadratic the model is exact. For anything else it is a bowl that matches the function near <M>{String.raw`\mathbf{p}`}</M> and lies far from it. The explorer below uses a function with two wells and a saddle between them. Drag the point (or press Step to slide it along a horizontal line). The solid cyan curve is the model's level set through the point, the green or magenta lines are the Hessian's eigen-directions, and the lower panel slices both the function and the model along one direction.
      </p>
      <LocalBowl />
      <p>
        Three things to look for. Near either well the model is a bowl, a green cross marks its lowest point, and the parabola in the slice hugs the true curve for a while before they part. In the middle strip, around <M>{String.raw`x = 0`}</M>, one eigenvalue turns negative: the model becomes a saddle and one eigen-line turns magenta. And along the flattest direction the parabola stays accurate over a longer stretch than along the steepest one, since the slope changes more slowly there.
      </p>
      <Code lang="python" file="hessian_of_quadratic.py">{String.raw`
import numpy as np
import torch

# The worked example: f(x, y) = 2.5 x^2 + 3 x y + 2.5 y^2 = 0.5 x^T A x  (float64)
A = torch.tensor([[5.0, 3.0], [3.0, 5.0]], dtype=torch.float64)

def f(x):
    return 0.5 * x @ A @ x

p = torch.tensor([2.0, 0.0], dtype=torch.float64)
H = torch.autograd.functional.hessian(f, p)
print("H shape", tuple(H.shape), " H equals A:", torch.allclose(H, A))
# prints: H shape (2, 2)  H equals A: True

lam, U = np.linalg.eigh(H.numpy())      # ascending eigenvalues, eigenvectors are the columns of U
print("eigenvalues:", lam)              # prints: eigenvalues: [2. 8.]
print("eigenvectors (columns):")
print(np.round(U, 4))

# A non-quadratic function: the Hessian changes from point to point
def double_well(v):
    x, y = v
    return 0.25 * (x**2 - 1) ** 2 + 0.5 * y**2 + 0.25 * x * y

for q in ([1.0, 0.0], [0.0, 0.0]):
    Hq = torch.autograd.functional.hessian(double_well, torch.tensor(q, dtype=torch.float64))
    print("point", q, "eigenvalues of H:", np.round(np.linalg.eigvalsh(Hq.numpy()), 4))
# prints: point [1.0, 0.0] eigenvalues of H: [0.941 2.059]    (a bowl)
# prints: point [0.0, 0.0] eigenvalues of H: [-1.0308  1.0308] (a saddle)
`}</Code>
      <p>
        The autograd Hessian of the quadratic is exactly <M>{String.raw`A`}</M>, and <code>eigh</code> returns the 2 and 8 we found by hand. For the double well the same call gives positive eigenvalues at <M>{String.raw`(1,0)`}</M> and one of each sign at the origin, which is the picture in the explorer.
      </p>

      <GoDeeper to="/advanced/kronecker-and-vec#kronecker-factored-curvature-k-fac-and-shampoo">The advanced lesson shows how the Hessian of a layer is approximated by a Kronecker product of two small matrices, which is what K-FAC and Shampoo use to make curvature affordable.</GoDeeper>

      <H3>Why gradient descent zig-zags</H3>
      <p>
        Now use the curvature numbers to predict what <Term id="gradient-descent">gradient descent</Term> does. It moves opposite to the gradient by a fixed step size <M>{String.raw`\eta`}</M> (the learning rate): <M>{String.raw`\mathbf{x} \leftarrow \mathbf{x} - \eta\,\nabla f(\mathbf{x})`}</M>. Take our example from <M>{String.raw`\mathbf{p} = (2, 0)`}</M>. The gradient there is <M>{String.raw`(5\cdot2 + 0,\; 3\cdot 2 + 0) = (10, 6)`}</M>, and with <M>{String.raw`\eta = 0.2`}</M> the step lands at
      </p>
      <Math>{String.raw`\mathbf{p} - 0.2 \begin{bmatrix}10\\6\end{bmatrix} = \begin{bmatrix}0\\-1.2\end{bmatrix}, \qquad f:\ 10 \to 3.6`}</Math>
      <p>
        The cost fell, but the point is nowhere near the minimum at the origin, and it jumped to the other side of the valley's floor. Look at what happened in the eigen-directions. Write <M>{String.raw`\mathbf{p}`}</M> in the eigenbasis of <M>{String.raw`H`}</M>: it has coordinate <M>{String.raw`\sqrt2`}</M> along <M>{String.raw`\mathbf{u}_1`}</M> (curvature 8) and <M>{String.raw`\sqrt2`}</M> along <M>{String.raw`\mathbf{u}_2`}</M> (curvature 2). In these coordinates the two directions do not interact, and each coordinate is multiplied by <M>{String.raw`1 - \eta\lambda`}</M> per step:
      </p>
      <Math>{String.raw`\text{along } \mathbf{u}_1:\ 1 - 0.2\cdot 8 = -0.6, \qquad \text{along } \mathbf{u}_2:\ 1 - 0.2 \cdot 2 = 0.6`}</Math>
      <p>
        The steep direction overshoots and flips sign, the shallow one creeps by 40 percent. Check against the step above: <M>{String.raw`(-0.6\sqrt2,\; 0.6\sqrt2)`}</M> in eigen-coordinates is <M>{String.raw`(0, -1.2)`}</M> in the original ones. Could a bigger <M>{String.raw`\eta`}</M> fix the creeping? With <M>{String.raw`\eta = 0.25`}</M> the steep factor is <M>{String.raw`1 - 2 = -1`}</M>, which bounces forever, and anything larger diverges. The stability limit comes from the steepest direction, <M>{String.raw`\eta < 2/\lambda_{\max}`}</M>, but the speed is set by the shallowest one. The largest curvature caps the step, and the smallest curvature then decides how slowly you travel.
      </p>
      <Note kind="question" label="Predict first">
        <p>Our example has curvatures 8 and 2. Imagine they were 100 and 1 instead. With the best fixed step, how many times more iterations would gradient descent need to reach the same accuracy? Guess before you read on.</p>
      </Note>
      <p>
        <b>Result.</b> The best fixed step is <M>{String.raw`\eta = 2/(\lambda_{\min} + \lambda_{\max})`}</M>, which makes the two extreme factors equal and opposite. The error then shrinks by <M>{String.raw`\rho = (\kappa - 1)/(\kappa + 1)`}</M> per step, where <M>{String.raw`\kappa = \lambda_{\max}/\lambda_{\min}`}</M> is the <Term id="condition-number">condition number</Term>. For our example <M>{String.raw`\kappa = 4`}</M> and <M>{String.raw`\rho = 3/5 = 0.6`}</M>, matching the factors above. <b>Intuition.</b> When <M>{String.raw`\kappa`}</M> is large, <M>{String.raw`\rho`}</M> is just below 1, <M>{String.raw`-\ln\rho \approx 2/\kappa`}</M>, so the iteration count grows in proportion to <M>{String.raw`\kappa`}</M>. Ten times more eccentric valley, ten times more steps. Lesson <Link to="/course/17-numerics#condition-number-how-much-errors-grow">17</Link> meets the same number again as the amplifier of rounding errors. Race the two methods in the widget below: raise <M>{String.raw`\kappa`}</M> and watch gradient descent's path turn into a zig-zag while Newton still takes one straight step.
      </p>
      <OptimizerRace />
      <p>
        Choose "near the limit" for the gradient step to see the stability bound from the inside: the steep direction nearly flips sign with the same size each step, so the path ricochets across the valley while hardly moving along it. The code below measures iteration counts, and they match the prediction to the last digit.
      </p>
      <Code lang="python" file="steps_vs_condition.py">{String.raw`
import numpy as np

# f(x) = 0.5 x^T H x with H = diag(1, kappa). Gradient descent with the best fixed step.
def steps_to_reach(kappa, tol=1e-6, max_iter=100_000):
    H = np.diag([1.0, kappa])
    eta = 2.0 / (1.0 + kappa)               # best fixed step: 2 / (lambda_min + lambda_max)
    x = np.array([1.0, 1.0])
    x0_norm = np.linalg.norm(x)
    for k in range(1, max_iter + 1):
        x = x - eta * (H @ x)               # gradient of f is H x
        if np.linalg.norm(x) <= tol * x0_norm:
            return k
    return None

print("kappa   rho=(k-1)/(k+1)   steps measured   steps predicted")
for kappa in (1, 10, 100, 1000):
    rho = (kappa - 1) / (kappa + 1)
    measured = steps_to_reach(kappa)
    predicted = 1 if rho == 0 else int(np.ceil(np.log(1e-6) / np.log(rho)))
    print(f"{kappa:5d}   {rho:15.4f}   {measured:14d}   {predicted:15d}")
# prints:     1            0.0000                1                 1
# prints:    10            0.8182               69                69
# prints:   100            0.9802              691               691
# prints:  1000            0.9980             6908              6908
`}</Code>
      <h4>Running example: food portion, two parameters on different scales</h4>
      <p>
        Suppose you refine two calibration numbers for a food portion estimator by minimizing a volume error: the plate scale <M>{String.raw`s`}</M> (millimetres per image unit, around 0.3) and a depth offset <M>{String.raw`d`}</M> in millimetres (around 400). Take toy numbers: moving <M>{String.raw`s`}</M> by 1 unit changes the volume error as much as moving <M>{String.raw`d`}</M> by 100 mm, so the curvature of the cost is about <M>{String.raw`10^4`}</M> along <M>{String.raw`s`}</M> and 1 along <M>{String.raw`d`}</M>. That is <M>{String.raw`\kappa = 10^4`}</M>, a valley as narrow as any in the widget, and with the best step <M>{String.raw`\rho \approx 0.9998`}</M>: about 69,000 iterations to cut the error a million times. Now measure depth in units of 100 mm instead. The curvature along <M>{String.raw`d'`}</M> becomes <M>{String.raw`100^2 \cdot 1 = 10^4`}</M>, the two curvatures match, <M>{String.raw`\kappa = 1`}</M>, and one step finishes. Changing units is a <Term id="preconditioning">preconditioning</Term>: it rescales the directions so the valley looks round. Feature standardization, Adam and Newton's method all do versions of the same thing.
      </p>
      <GoesWrong
        title="One learning rate for parameters on different scales"
        symptom={<>The loss falls fast for a few iterations, then crawls for thousands. Lowering the learning rate makes it smoother but slower, and raising it a little makes the loss jump up or blow up.</>}
        cause={<>The Hessian has a large condition number because parameters or input features live on different scales. The largest curvature caps the stable step size, and the smallest curvature then sets the speed, so the flat direction hardly moves.</>}
        fix={<>Standardize inputs (zero mean, unit variance) and express parameters in comparable units before you tune the learning rate. If the scales cannot be matched by hand, use an adaptive method such as Adam, or a preconditioner. Check by printing the eigenvalues of the Hessian of a small version of the problem: a ratio above about 100 is a warning.</>}
      />
      <InTheWild title="Adam as a cheap diagonal preconditioner" field="Training">
        <p>
          Adam (Kingma and Ba, ICLR 2015) divides each parameter's step by a running estimate of the root mean square of that parameter's recent gradients. That is a diagonal rescaling, a different step size per coordinate, which evens out very different gradient scales. It is the cheap end of what Newton does with the full Hessian. It is not true curvature: the rescaling is built from squared gradients, not second derivatives, and a diagonal cannot rotate a tilted valley like the one in the widget.
        </p>
      </InTheWild>

      <H3>Newton's method</H3>
      <p>
        If the model <M>{String.raw`f + \mathbf{g}^\top\boldsymbol\delta + \tfrac12\boldsymbol\delta^\top H\boldsymbol\delta`}</M> is a good picture of the function near <M>{String.raw`\mathbf{p}`}</M> (write <M>{String.raw`\mathbf{g} = \nabla f(\mathbf{p})`}</M>), why take a small step downhill when you can jump to the bottom of the bowl? That is Newton's method. First the numbers, from the same point <M>{String.raw`\mathbf{p} = (2,0)`}</M>, where <M>{String.raw`\mathbf{g} = (10, 6)`}</M>. We want <M>{String.raw`\boldsymbol\delta`}</M> with
      </p>
      <Math>{String.raw`\begin{bmatrix}5 & 3\\3 & 5\end{bmatrix}\begin{bmatrix}\delta_1\\\delta_2\end{bmatrix} = \begin{bmatrix}-10\\-6\end{bmatrix} \quad\Rightarrow\quad \boldsymbol\delta = \begin{bmatrix}-2\\0\end{bmatrix}`}</Math>
      <p>
        Check: <M>{String.raw`5(-2) + 3\cdot 0 = -10`}</M> and <M>{String.raw`3(-2) + 5 \cdot 0 = -6`}</M>. The new point is <M>{String.raw`(2,0) + (-2, 0) = (0,0)`}</M>, the exact minimum, in one step from a point where gradient descent got to <M>{String.raw`(0,-1.2)`}</M>. In the eigenbasis it is simple. The gradient has components <M>{String.raw`8\sqrt2`}</M> along <M>{String.raw`\mathbf{u}_1`}</M> and <M>{String.raw`2\sqrt2`}</M> along <M>{String.raw`\mathbf{u}_2`}</M>. Newton divides each by its curvature, giving <M>{String.raw`\sqrt2`}</M> and <M>{String.raw`\sqrt2`}</M>, which are exactly the distances to the minimum in each direction. Gradient descent multiplied them by the same <M>{String.raw`\eta`}</M>; Newton divides each by its own curvature. That rescaling is what turns the ellipse into a circle.
      </p>
      <HandWorkedFig />
      <h4>Derivation: Newton's step from the bowl</h4>
      <p>Let <M>{String.raw`q(\boldsymbol\delta) = f + \mathbf{g}^\top\boldsymbol\delta + \tfrac12\boldsymbol\delta^\top H\boldsymbol\delta`}</M> be the second-order model at <M>{String.raw`\mathbf{p}`}</M>. We look for the step <M>{String.raw`\boldsymbol\delta`}</M> that minimizes it.</p>
      <ol>
        <li>A bowl is lowest where its gradient is zero. Differentiate <M>{String.raw`q`}</M> with respect to <M>{String.raw`\boldsymbol\delta`}</M>. The linear term gives <M>{String.raw`\mathbf{g}`}</M>, and the quadratic term gives <M>{String.raw`H\boldsymbol\delta`}</M> (the rule from the Predict box above, with <M>{String.raw`H`}</M> symmetric):</li>
      </ol>
      <Math>{String.raw`\nabla_{\boldsymbol\delta}\, q = \mathbf{g} + H\boldsymbol\delta`}</Math>
      <ol start={2}>
        <li>Set it to zero and move <M>{String.raw`\mathbf{g}`}</M> across:</li>
      </ol>
      <Math>{String.raw`H\,\boldsymbol\delta = -\nabla f`}</Math>
      <ol start={3}>
        <li>If <M>{String.raw`H`}</M> is positive definite the bowl has exactly one lowest point and this is it. Update <M>{String.raw`\mathbf{p} \leftarrow \mathbf{p} + \boldsymbol\delta`}</M> and repeat.</li>
      </ol>
      <p>
        The insight: Newton's method is "solve a linear system, then move". The slope tells you the direction, the Hessian rescales it. On an exact quadratic the model is the function, so the first step lands on the minimum, from any start. On other functions it lands on the bottom of the bowl that <em>approximates</em> the function, and you repeat from there. Near a minimum the repeated steps converge very fast: each iteration roughly squares the error, so the number of correct digits about doubles. In 1D the whole recipe is <M>{String.raw`\delta = -f'/f''`}</M>, the slope divided by the curvature from the start of this lesson.
      </p>
      <Code lang="python" file="newton_vs_gd.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)

# 1. Ill-conditioned quadratic: Newton finishes in one step
H = np.diag([1.0, 100.0])
x = np.array([3.0, 2.0])
g = H @ x
x_newton = x + np.linalg.solve(H, -g)
print("Newton after one step:", x_newton)
# prints: Newton after one step: [0. 0.]

# 2. Logistic regression by Newton steps. Shapes: X (N, d), y (N,), w (d,)
N, d = 200, 3
X = np.hstack([rng.normal(size=(N, d - 1)), np.ones((N, 1))])    # last column is the bias
w_true = np.array([2.0, -1.0, 0.5])
y = (rng.random(N) < 1 / (1 + np.exp(-X @ w_true))).astype(float)
print("X", X.shape, "y", y.shape)

def loss_grad_hess(w):
    z = X @ w                                  # (N,)
    p = 1 / (1 + np.exp(-z))                   # predicted probabilities, (N,)
    loss = -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
    grad = X.T @ (p - y) / N                   # (d,)
    weights = p * (1 - p)                      # (N,), the IRLS weights
    hess = (X.T * weights) @ X / N             # X^T diag(weights) X, shape (d, d)
    return loss, grad, hess, p, weights

w = np.zeros(d)
for it in range(6):
    loss, grad, hess, p, weights = loss_grad_hess(w)
    print(f"iter {it}: loss {loss:.6f}  |grad| {np.linalg.norm(grad):.2e}")
    w = w + np.linalg.solve(hess, -grad)       # Newton step: solve, do not invert
# prints: iter 0: loss 0.693147  |grad| 3.23e-01
# prints: iter 1: loss 0.430780  |grad| 8.20e-02
# prints: iter 2: loss 0.390037  |grad| 2.26e-02
# prints: iter 3: loss 0.384413  |grad| 3.43e-03
# prints: iter 4: loss 0.384246  |grad| 1.14e-04
# prints: iter 5: loss 0.384246  |grad| 1.37e-07

# 3. The same step written as weighted least squares (lesson 07), from w0 = 0
w0 = np.zeros(d)
loss, grad, hess, p, weights = loss_grad_hess(w0)
z_target = X @ w0 + (y - p) / weights                          # working response, (N,)
w_irls = np.linalg.solve((X.T * weights) @ X, (X.T * weights) @ z_target)
w_newton = w0 + np.linalg.solve(hess, -grad)
print("IRLS step equals Newton step:", np.allclose(w_irls, w_newton))
# prints: IRLS step equals Newton step: True
`}</Code>
      <p>
        The first block is the lesson in one line: curvature 1 against 100 costs Newton nothing. The second fits a 3-weight logistic regression: the loss reaches its final value in about 4 steps, and the gradient norm falls <M>{String.raw`3\times10^{-3} \to 10^{-4} \to 10^{-7}`}</M> at the end, the digit-doubling in action. The third block shows that the Newton system is a weighted least-squares problem, which is where the next callout comes from.
      </p>
      <InTheWild title="Newton and IRLS in logistic regression" field="Training">
        <p>
          Classical logistic regression is fitted by Newton's method. The Hessian is <M>{String.raw`X^\top W X`}</M> with weights <M>{String.raw`W_{ii} = p_i(1-p_i)`}</M> from the current predicted probabilities, so each Newton step solves a weighted least-squares problem (<Link to="/course/07-least-squares">lesson 07</Link>); that is why it is called iteratively reweighted least squares (IRLS). The statsmodels <code>Logit</code> model defaults to Newton-Raphson, its <code>GLM</code> fitter defaults to IRLS, and scikit-learn offers an exact Newton solver, <code>newton-cholesky</code>, which it recommends when there are many more samples than features. It converges in a handful of iterations on small and medium problems, as in the code above.
        </p>
      </InTheWild>
      <p>
        Newton has two costs. The first is size. <M>{String.raw`H`}</M> has <M>{String.raw`n^2`}</M> entries and solving the system takes about <M>{String.raw`n^3`}</M> operations. With <M>{String.raw`n = 5\times10^7`}</M> parameters the Hessian has <M>{String.raw`2.5\times10^{15}`}</M> entries, about 10 petabytes in float32, before you even start the solve. Solve the system; never form <M>{String.raw`H^{-1}`}</M> (<Link to="/course/17-numerics#never-invert-explicitly">lesson 17</Link>). <Term id="quasi-newton">Quasi-Newton methods</Term> such as L-BFGS avoid storing <M>{String.raw`H`}</M> at all: they keep a small number of recent steps and gradient changes and build a cheap approximation of the curvature from them. scikit-learn's default logistic regression solver is L-BFGS for this reason.
      </p>
      <p>
        The second cost is trust. The step solves a model, and the model is only right near <M>{String.raw`\mathbf{p}`}</M>. Try the widget below on the double-well function from the first section. From the right start Newton converges in a few steps; from between the wells it does something quite different.
      </p>
      <NewtonTrap />
      <p>
        From between the wells <M>{String.raw`H`}</M> has a negative eigenvalue. The model there is a saddle, its stationary point is a saddle, and "solve for the point where the model's gradient is zero" sends Newton straight to it. Magenta marks an indefinite Hessian and a step that points uphill. Gradient descent never looks at <M>{String.raw`H`}</M> and slides into a well. The run is reproduced in numbers below.
      </p>
      <Code lang="python" file="saddle_trap.py">{String.raw`
import numpy as np

# Double-well function with a saddle at the origin: f = (x^2 - 1)^2 / 4 + y^2 / 2 + x y / 4
def f(v):
    x, y = v
    return 0.25 * (x**2 - 1) ** 2 + 0.5 * y**2 + 0.25 * x * y

def grad(v):
    x, y = v
    return np.array([x * (x**2 - 1) + 0.25 * y, y + 0.25 * x])

def hess(v):
    x, y = v
    return np.array([[3 * x**2 - 1, 0.25], [0.25, 1.0]])

v = np.array([0.3, 0.5])
for it in range(5):
    g, H = grad(v), hess(v)
    eigs = np.linalg.eigvalsh(H)
    delta = np.linalg.solve(H, -g)
    uphill = g @ delta > 0                      # a descent step needs g . delta < 0
    print(f"iter {it}: v = {np.round(v, 3)}  f = {f(v):.3f}  eig(H) = {np.round(eigs, 3)}  g.delta = {g @ delta:+.3f}  uphill = {uphill}")
    v = v + delta
print("final v =", np.round(v, 4), " |grad| =", np.linalg.norm(grad(v)))
# prints: iter 0: v = [0.3 0.5]  f = 0.370  eig(H) = [-0.765  1.035]  g.delta = -0.223  uphill = False
# prints: iter 1: v = [-0.068  0.017]  f = 0.248  eig(H) = [-1.017  1.031]  g.delta = +0.005  uphill = True
# prints: iter 2: v = [ 0.001 -0.   ]  f = 0.250  eig(H) = [-1.031  1.031]  g.delta = +0.000  uphill = True
# prints: final v = [0. 0.]  |grad| = 0.0   (the saddle, f = 0.25; the wells have f = -0.032)
`}</Code>
      <p>
        The first step happens to be downhill (f falls from 0.370 to 0.248), but it lands where <M>{String.raw`H`}</M> is still indefinite. The later steps are uphill by a hair (f creeps back up to 0.250) until the iteration settles at the saddle with gradient zero. Zero gradient is the only thing Newton's equation asks for. It cannot tell a minimum from a saddle.
      </p>
      <GoesWrong
        title="Newton stepping uphill at a saddle"
        symptom={<>A Newton or quasi-Newton run stops at a point with zero gradient that is not a minimum, or the loss rises after a step, or the solve returns a huge step.</>}
        cause={<>The Hessian is indefinite (it has negative eigenvalues) or nearly singular, so solving <code>H delta = -g</code> heads for the saddle instead of a minimum, and the step can point uphill.</>}
        fix={<>Check the eigenvalues of <code>H</code> with <code>np.linalg.eigvalsh</code>, check that the step has a negative dot product with the gradient, and add damping or a line search when it does not. Damping is the subject of <Link to="/course/16b-gauss-newton-and-lm#levenberg-marquardt">lesson 16B</Link>.</>}
      />
      <GoDeeper to="/advanced/iterative-solvers#conjugate-gradient">The advanced lesson solves the Newton system without forming or factoring H, using only Hessian-vector products, which is how Newton becomes affordable for large models.</GoDeeper>

      <FurtherReading
        items={[
          { title: 'Convex Optimization, Boyd and Vandenberghe (2004), chapter 9: Unconstrained minimization', href: 'https://www.seas.ucla.edu/~vandenbe/cvxbook.html', why: 'Newton\u2019s method, its step and its failure modes (section 9.5); the whole book is free online from the authors.' },
          { title: 'Why Momentum Really Works, Gabriel Goh, Distill (2017)', href: 'https://distill.pub/2017/momentum/', why: 'Interactive picture of gradient descent in a narrow valley and how the condition number sets the speed.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>If training crawls along a narrow valley, fix the conditioning first: standardize inputs, put parameters in comparable units, then try Adam or another preconditioner. Reach for Newton, or a quasi-Newton method like L-BFGS, when the parameter count is small enough to afford curvature (logistic regression, calibration with tens of parameters). Whenever you use a Newton-type step, check that the step has a negative dot product with the gradient and fall back to damping or a line search if it does not.</p>
      </Note>

      <Checks>
        <Check q="On f = 0.5 (x^2 + 100 y^2), what is the Hessian, what is the largest stable fixed step for gradient descent, and what does the flat direction's contraction factor become at that step?">
          <p>The Hessian is the constant matrix <M>{String.raw`\mathrm{diag}(1, 100)`}</M>, with eigenvalues 1 and 100 and <M>{String.raw`\kappa = 100`}</M>. Stability needs <M>{String.raw`\eta < 2/\lambda_{\max} = 2/100 = 0.02`}</M>. At <M>{String.raw`\eta = 0.02`}</M> the steep factor is <M>{String.raw`1 - 0.02\cdot 100 = -1`}</M> (on the edge) and the flat factor is <M>{String.raw`1 - 0.02\cdot 1 = 0.98`}</M>. Reaching 1e-6 along the flat direction takes <M>{String.raw`\ln(10^{-6})/\ln(0.98) \approx 684`}</M> steps. The best fixed step <M>{String.raw`2/101`}</M> gives <M>{String.raw`\rho = 99/101 \approx 0.98`}</M>, about 691 steps, the number in the table above.</p>
        </Check>
        <Check q="Newton's method on an exact quadratic finishes in one step. Why, and what goes wrong when the Hessian at your current point is indefinite?">
          <p>Newton minimizes the second-order model exactly, and for a quadratic the model is the function, with the same gradient and the same Hessian everywhere. So the solution of <M>{String.raw`H\boldsymbol\delta = -\mathbf{g}`}</M> is the true minimum, as in our example where <M>{String.raw`(2,0)`}</M> jumped to the origin. If <M>{String.raw`H`}</M> is indefinite, the model is a saddle, and a saddle has no lowest point. The equation still has a solution, which is the saddle's stationary point, so the step heads there and can have <M>{String.raw`\mathbf{g}^\top\boldsymbol\delta > 0`}</M>, uphill. Check the eigenvalues of <M>{String.raw`H`}</M> and the sign of <M>{String.raw`\mathbf{g}^\top\boldsymbol\delta`}</M>, and add damping if needed.</p>
        </Check>
        <Check q="You have a model with 50 million parameters. Give two reasons plain Newton is out of reach, and name one cheaper way to use curvature information.">
          <p>Memory: <M>{String.raw`H`}</M> has <M>{String.raw`(5\times10^7)^2 = 2.5\times10^{15}`}</M> entries, about 10 petabytes in float32. Time: factoring it costs about <M>{String.raw`n^3 \approx 10^{23}`}</M> operations, years on a machine doing <M>{String.raw`10^{15}`}</M> operations per second, and that is for every step. (The neural-network loss is also not convex, so <M>{String.raw`H`}</M> is indefinite in many places, as in the saddle trap.) Cheaper options: L-BFGS keeps a few recent gradient differences instead of <M>{String.raw`H`}</M>; Adam uses a diagonal rescaling from squared gradients; or solve the Newton system with conjugate gradient using only Hessian-vector products, the idea behind the conjugate-gradient lesson in the advanced track.</p>
        </Check>
      </Checks>
    </div>
  )
}
