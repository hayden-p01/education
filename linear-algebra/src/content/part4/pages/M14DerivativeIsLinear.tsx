import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { IkArm } from '../widgets/m14/IkArm'
import { ZoomUntilLinear } from '../widgets/m14/ZoomUntilLinear'
import { ChainFig, PolarCellsFig } from '../widgets/m14/figures'
import '../styles/m14.css'

export default function M14DerivativeIsLinear() {
  return (
    <div className="m14">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>: the columns of a matrix are where the basis vectors land, and a product <M>{String.raw`AB`}</M> applies <M>{String.raw`B`}</M> first. A map from <M>{String.raw`\mathbb{R}^3`}</M> to <M>{String.raw`\mathbb{R}^2`}</M> is a 2×3 matrix.
          </li>
          <li>
            From <Link to="/course/03-determinant#how-much-does-a-map-scale-area">lesson 03</Link>: the determinant is the signed factor by which a map scales area.
          </li>
          <li>
            Calculus you already know: a gradient points uphill, and the chain rule multiplies slopes along a chain. This lesson makes both exact with matrices.
          </li>
        </ul>
      </Refresher>

      <p>
        A pose network turns a frame into keypoints, and a camera model turns a 3D keypoint into a pixel. Both are wildly nonlinear, yet bundle adjustment, backprop and Newton's method treat each of them as one small matrix at every step. Which matrix is it, what shape does it have, and why is it allowed to stand in for the real function?
      </p>

      <H3>Zoom in until it looks linear</H3>
      <p>
        Take a map from the plane to the plane that bends the grid, and zoom in on one point. A curved cell gets smaller, and the smaller it gets the straighter its edges look, until it is a tiny parallelogram. That parallelogram is a linear map of the small step, so near that point the whole nonlinear map behaves like a matrix. That matrix is the <Term id="derivative-as-linear-map">derivative</Term>. Let us build it by hand for one map before saying anything general.
      </p>
      <Note kind="key" label="Quick refresher: partial derivative">
        <p>
          A <Term id="partial-derivative">partial derivative</Term> <M>{String.raw`\partial f/\partial x`}</M> is the ordinary derivative of <M>{String.raw`f`}</M> in <M>{String.raw`x`}</M> while every other input is frozen as a constant. For <M>{String.raw`f = x^2 + y`}</M> at <M>{String.raw`(1, 1)`}</M>: freeze <M>{String.raw`y`}</M>, differentiate <M>{String.raw`x^2`}</M>, and get <M>{String.raw`\partial f/\partial x = 2x = 2`}</M>. Freeze <M>{String.raw`x`}</M> and the <M>{String.raw`y`}</M> term gives <M>{String.raw`\partial f/\partial y = 1`}</M>.
        </p>
      </Note>
      <h4>Worked by hand: a map from R² to R²</h4>
      <p>
        Let the map have two inputs and two outputs, <M>{String.raw`f(x, y) = (f_1, f_2) = (x^2 + y,\; x + y^2)`}</M>, and zoom in on <M>{String.raw`\mathbf{p} = (1, 1)`}</M>, where <M>{String.raw`f(\mathbf{p}) = (2, 2)`}</M>. A map with two outputs has four partial derivatives, one for each pair of output and input:
      </p>
      <Math>{String.raw`\frac{\partial f_1}{\partial x} = 2x = 2,\quad \frac{\partial f_1}{\partial y} = 1,\quad \frac{\partial f_2}{\partial x} = 1,\quad \frac{\partial f_2}{\partial y} = 2y = 2`}</Math>
      <p>
        Put them in a matrix with one row per output and one column per input. This is the <Term id="jacobian">Jacobian</Term>, and here it is 2×2:
      </p>
      <Math>{String.raw`J(\mathbf{p}) = \begin{bmatrix} \partial f_1/\partial x & \partial f_1/\partial y \\ \partial f_2/\partial x & \partial f_2/\partial y \end{bmatrix} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}`}</Math>
      <p>
        Read it as in lesson 02. Column 1 is <M>{String.raw`(2, 1)`}</M>: nudge <M>{String.raw`x`}</M> by a tiny amount and the output moves by that amount times <M>{String.raw`(2, 1)`}</M>. Column 2 is <M>{String.raw`(1, 2)`}</M>, the same for <M>{String.raw`y`}</M>. Now test the claim "near <M>{String.raw`\mathbf{p}`}</M> the map is <M>{String.raw`J`}</M>". Take the step <M>{String.raw`\boldsymbol{\delta} = (0.1, -0.1)`}</M>. The true output is <M>{String.raw`f(1.1, 0.9) = (1.21 + 0.9,\; 1.1 + 0.81) = (2.11, 1.91)`}</M>. The linear prediction is
      </p>
      <Math>{String.raw`f(\mathbf{p}) + J\boldsymbol{\delta} = \begin{bmatrix}2\\2\end{bmatrix} + \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}\begin{bmatrix}0.1\\-0.1\end{bmatrix} = \begin{bmatrix}2\\2\end{bmatrix} + \begin{bmatrix}0.1\\-0.1\end{bmatrix} = \begin{bmatrix}2.1\\1.9\end{bmatrix}`}</Math>
      <p>
        The miss is <M>{String.raw`(0.01, 0.01)`}</M>. Halve the step to <M>{String.raw`(0.05, -0.05)`}</M>: the true output is <M>{String.raw`(2.0525, 1.9525)`}</M>, the prediction is <M>{String.raw`(2.05, 1.95)`}</M>, and the miss is <M>{String.raw`(0.0025, 0.0025)`}</M>. Half the step, a quarter of the error.
      </p>
      <Note kind="question" label="Predict first">
        <p>As you shrink the zoom window, the curved grid should straighten into the parallelogram spanned by the two columns of <M>{String.raw`J`}</M>. If you halve the window, by what factor do you expect the gap between the curved grid and the parallelogram to shrink, and what will happen if the map has a sharp corner such as ReLU exactly at the point you zoom into?</p>
      </Note>
      <p>
        In the widget the window half-width <M>{String.raw`s`}</M> shrinks and the picture is magnified by <M>{String.raw`1/s`}</M>, so the cell stays the same size on screen and you see only its shape. Press Play or Step, and drag the sliders for the point. Then switch to the kinked map and park the point at <M>{String.raw`x = 0`}</M>.
      </p>
      <ZoomUntilLinear />
      <p>
        With the smooth map the gap to the parallelogram is exactly proportional to <M>{String.raw`s`}</M>. With the kinked map at <M>{String.raw`x = 0`}</M> the gap stays put however far you zoom, because ReLU looks the same at every scale, and a bend that never straightens has no single matrix. Move <M>{String.raw`x`}</M> away from zero and the window eventually clears the kink and the gap vanishes. The same reasoning is why ReLU networks are differentiable almost everywhere, and why frameworks simply pick a convention (autograd uses slope 0 at exactly 0).
      </p>
      <p>
        <b>Result.</b> A function is differentiable at <M>{String.raw`\mathbf{p}`}</M> when zooming in makes it look linear. The matrix it looks like is the Jacobian, and the approximation is the <Term id="linearization">linearization</Term>:
      </p>
      <Math>{String.raw`f(\mathbf{p} + \boldsymbol{\delta}) \approx f(\mathbf{p}) + J(\mathbf{p})\,\boldsymbol{\delta}`}</Math>
      <p>
        <b>Intuition.</b> The first thing the linear model leaves out is curvature, which grows like the step squared. That is the sense in which <M>{String.raw`J`}</M> is the best linear model: the error shrinks faster than the step. It also means <M>{String.raw`J`}</M> is a different matrix at every point, so the derivative is a field of matrices.
      </p>
      <p>
        You rarely get the Jacobian by hand. The cheapest way to check one is a <Term id="finite-difference">finite difference</Term>: nudge one input by a small <M>{String.raw`h`}</M> and divide the change in the output by <M>{String.raw`h`}</M>. Doing that for each input fills one column at a time. The code builds <M>{String.raw`J`}</M> this way, compares it with the hand answer and with <code>torch.autograd</code>, and then prints the error of the linear model for four step sizes. All arrays are float64.
      </p>
      <Code lang="python" file="build_jacobian_fd.py">{String.raw`
import numpy as np
import torch

def f(p):
    x, y = p
    return np.array([x**2 + y, x + y**2])

def jac_fd(f, p, h=1e-6):
    cols = [(f(p + h * e) - f(p)) / h for e in np.eye(len(p))]
    return np.stack(cols, axis=1)            # column j = effect of input j, shape (m, n)

p = np.array([1.0, 1.0])
J_hand = np.array([[2.0, 1.0], [1.0, 2.0]])
J_fd = jac_fd(f, p)
print("J_fd shape", J_fd.shape)
print("J_fd - J_hand max:", np.abs(J_fd - J_hand).max())

x = torch.tensor([1.0, 1.0], dtype=torch.float64)
g = lambda x: torch.stack([x[0]**2 + x[1], x[0] + x[1]**2])
J_ad = torch.autograd.functional.jacobian(g, x).numpy()
print("autograd J:", J_ad.tolist(), " matches hand:", np.allclose(J_ad, J_hand))

# error of the linear model along the step (h, -h): should fall about 100x per decade of h
d = np.array([1.0, -1.0])
prev = None
for h in [1e-1, 1e-2, 1e-3, 1e-4]:
    err = np.linalg.norm(f(p + h * d) - f(p) - J_hand @ (h * d))
    print(f"step {h:.0e}: error {err:.3e}", "" if prev is None else f" ratio {prev / err:.1f}")
    prev = err

# finite-difference step size: too big and too small both hurt
for h in [1e-1, 1e-4, 1e-8, 1e-12, 1e-15]:
    print(f"fd step {h:.0e}: max error in J = {np.abs(jac_fd(f, p, h) - J_hand).max():.1e}")
# prints: J_fd shape (2, 2)
# prints: J_fd - J_hand max: 9.999243673064484e-07
# prints: autograd J: [[2.0, 1.0], [1.0, 2.0]]  matches hand: True
# prints: step 1e-01: error 1.414e-02
# prints: step 1e-02: error 1.414e-04  ratio 100.0
# prints: step 1e-03: error 1.414e-06  ratio 100.0
# prints: step 1e-04: error 1.414e-08  ratio 100.0
# prints: fd step 1e-01: max error in J = 1.0e-01
# prints: fd step 1e-04: max error in J = 1.0e-04
# prints: fd step 1e-08: max error in J = 1.2e-08
# prints: fd step 1e-12: max error in J = 1.8e-04
# prints: fd step 1e-15: max error in J = 2.2e-01
`}</Code>
      <p>
        Each decade of step size cuts the model error by exactly 100, the same quarter-per-halving you computed by hand. The last block shows the price of a finite difference: a big step measures the curvature, a tiny one measures round-off.
      </p>
      <GoesWrong
        title="A finite-difference step that is too small"
        symptom={<>A hand-written Jacobian is checked against finite differences, and the check fails by a larger amount when you shrink <code>h</code> from 1e-8 to 1e-12, even though the Jacobian is right. In the output above the error is 1.2e-08 at 1e-8, 1.8e-04 at 1e-12 and 0.22 at 1e-15.</>}
        cause={<>The difference <code>f(p + h) - f(p)</code> subtracts two nearly equal numbers, so float64 round-off (about 1e-16 relative) is divided by <code>h</code>. In float32 the same thing happens at far larger steps.</>}
        fix={<>Use a step near the square root of machine epsilon, about 1e-8 in float64, or the central difference <code>(f(p + h) - f(p - h)) / (2h)</code>, which is better still. Run gradient checks in float64, and compare along a random direction rather than entry by entry.</>}
      />

      <H3>Gradient versus Jacobian</H3>
      <p>
        The lesson-02 rule fixes the shape of every Jacobian. A map from <M>{String.raw`\mathbb{R}^n`}</M> to <M>{String.raw`\mathbb{R}^m`}</M> eats a step with <M>{String.raw`n`}</M> entries and returns a change with <M>{String.raw`m`}</M> entries, so <M>{String.raw`J`}</M> is <M>{String.raw`m \times n`}</M>. Rows are outputs and columns are inputs. Row <M>{String.raw`i`}</M> is the gradient of output <M>{String.raw`i`}</M> written as a row, <M>{String.raw`(\nabla f_i)^\top`}</M>. Our 2×2 example was a special case where the two sizes agreed.
      </p>
      <p>
        When there is a single output (a loss, a score), <M>{String.raw`m = 1`}</M> and <M>{String.raw`J`}</M> has one row, <M>{String.raw`1 \times n`}</M>. By convention the <Term id="gradient">gradient</Term> <M>{String.raw`\nabla f`}</M> is the column <M>{String.raw`n \times 1`}</M>, so <M>{String.raw`\nabla f = J^\top`}</M>. The row is the linear map (it turns a step into one number) and the column is the vector with the same shape as the input, which is what gradient descent needs: <M>{String.raw`\mathbf{x} \leftarrow \mathbf{x} - \eta\,\nabla f`}</M> adds columns to columns.
      </p>
      <Note kind="question" label="Predict first">
        <p>For <M>{String.raw`f(\mathbf{x}) = \tfrac12 \lVert \mathbf{x} \rVert^2`}</M> with <M>{String.raw`\mathbf{x} \in \mathbb{R}^3`}</M>, guess the shape of the gradient and of the Jacobian, and what each one equals, before you read the table.</p>
      </Note>
      <p>
        The answer: the gradient is <M>{String.raw`\mathbf{x}`}</M> itself (3×1) and the Jacobian is <M>{String.raw`\mathbf{x}^\top`}</M> (1×3). The rate of change along a unit direction <M>{String.raw`\mathbf{u}`}</M> is the dot product <M>{String.raw`\nabla f^\top \mathbf{u}`}</M>, and by <Link to="/course/06-dot-products-and-projection#projection-onto-a-line">lesson 06</Link> a dot product is largest when <M>{String.raw`\mathbf{u}`}</M> points along <M>{String.raw`\nabla f`}</M>. That is the whole reason the gradient points uphill. The shapes in code, with the NumPy and PyTorch conventions side by side:
      </p>
      <Table label="Shapes at a glance">
        <thead>
          <tr>
            <th>Object</th>
            <th>Math shape</th>
            <th>PyTorch</th>
            <th>NumPy finite difference</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Scalar <M>{String.raw`f:\mathbb{R}^n\to\mathbb{R}`}</M>, gradient</td>
            <td className="num"><M>{String.raw`n \times 1`}</M></td>
            <td><code>x.grad</code>, shape <code>(n,)</code></td>
            <td><code>(n,)</code></td>
          </tr>
          <tr>
            <td>Same <M>{String.raw`f`}</M>, Jacobian</td>
            <td className="num"><M>{String.raw`1 \times n`}</M></td>
            <td><code>jacobian(f, x)</code>, shape <code>(n,)</code> (output shape <code>()</code> plus input shape)</td>
            <td><code>(n,)</code></td>
          </tr>
          <tr>
            <td>Vector <M>{String.raw`f:\mathbb{R}^n\to\mathbb{R}^m`}</M>, Jacobian</td>
            <td className="num"><M>{String.raw`m \times n`}</M></td>
            <td><code>jacobian(f, x)</code>, shape <code>(m, n)</code></td>
            <td><code>(m, n)</code> if you stack columns</td>
          </tr>
          <tr>
            <td>Loss gradient for a weight matrix <M>{String.raw`W`}</M></td>
            <td className="num">same as <M>{String.raw`W`}</M>, <M>{String.raw`\text{out}\times\text{in}`}</M></td>
            <td><code>W.grad</code>, shape <code>(out, in)</code></td>
            <td><code>(out, in)</code></td>
          </tr>
        </tbody>
      </Table>
      <p>
        Note that a 1-D array of shape <code>(n,)</code> has no row or column orientation, so PyTorch cannot tell you whether it means <M>{String.raw`n\times 1`}</M> or <M>{String.raw`1\times n`}</M>. Write the math shape down yourself. <Link to="/course/15a-matrix-gradients#shape-bookkeeping">Lesson 15A</Link> uses this bookkeeping for every weight matrix.
      </p>
      <h4>Running example: the Jacobian of a keypoint projection</h4>
      <p>
        In fall detection, a body keypoint at camera coordinates <M>{String.raw`(X, Y, Z)`}</M> lands at pixel <M>{String.raw`u = f X/Z + c_x`}</M>, <M>{String.raw`v = f Y/Z + c_y`}</M>. This maps <M>{String.raw`\mathbb{R}^3`}</M> to <M>{String.raw`\mathbb{R}^2`}</M>, so <M>{String.raw`J`}</M> is 2×3 with rows <M>{String.raw`u, v`}</M> and columns <M>{String.raw`X, Y, Z`}</M>. Take <M>{String.raw`f = 800`}</M> pixels and a keypoint at <M>{String.raw`(0.5, 0.2, 4)`}</M> metres. The partials are <M>{String.raw`\partial u/\partial X = f/Z = 200`}</M>, <M>{String.raw`\partial u/\partial Y = 0`}</M>, <M>{String.raw`\partial u/\partial Z = -fX/Z^2 = -25`}</M>, and likewise for <M>{String.raw`v`}</M>:
      </p>
      <Math>{String.raw`J = \begin{bmatrix} f/Z & 0 & -fX/Z^2 \\ 0 & f/Z & -fY/Z^2 \end{bmatrix} = \begin{bmatrix} 200 & 0 & -25 \\ 0 & 200 & -10 \end{bmatrix}`}</Math>
      <p>
        Read the last column: moving the keypoint 1 m deeper shifts it by 25 pixels sideways. At <M>{String.raw`Z = 8`}</M> that entry drops to about <M>{String.raw`-6.25`}</M>, a factor of four for a doubled distance. Far from the camera, depth barely moves the pixel, so depth is the poorly determined direction in any fit that uses this Jacobian. The code checks the shape, the numbers and the finite difference.
      </p>
      <Code lang="python" file="jacobian_shapes.py">{String.raw`
import numpy as np
import torch

# Fall detection: a keypoint at camera coordinates (X, Y, Z) lands at pixel (u, v)
fpx, cx, cy = 800.0, 320.0, 240.0
def project(P):
    X, Y, Z = P
    return torch.stack([fpx * X / Z + cx, fpx * Y / Z + cy])

P = torch.tensor([0.5, 0.2, 4.0], dtype=torch.float64)
J = torch.autograd.functional.jacobian(project, P)
print("pixel:", project(P).tolist())
print("J shape:", tuple(J.shape))            # (2, 3): rows u, v; columns X, Y, Z
print(J.numpy().round(3))

def fd_jac(fun, x, h=1e-6):
    f0 = fun(x)
    return np.stack([(fun(x + h * e) - f0) / h for e in np.eye(len(x))], axis=1)
Jfd = fd_jac(lambda a: project(torch.tensor(a)).numpy(), P.numpy())
print("fd shape", Jfd.shape, " max |J - Jfd| =", f"{np.abs(J.numpy() - Jfd).max():.1e}")

# Far away, a depth change barely moves the pixel: the Z column shrinks like 1/Z^2
for Z in [4.0, 8.0]:
    Jz = torch.autograd.functional.jacobian(project, torch.tensor([0.5, 0.2, Z], dtype=torch.float64))
    print(f"Z={Z}: d(u)/dZ = {Jz[0, 2].item():.2f} px per metre")

# A scalar loss: its gradient has the shape of the input, its Jacobian is one row
x = torch.tensor([3.0, 4.0, 12.0], dtype=torch.float64, requires_grad=True)
loss = 0.5 * (x ** 2).sum()
loss.backward()
print("x.grad shape", tuple(x.grad.shape), x.grad.tolist())
Js = torch.autograd.functional.jacobian(lambda v: 0.5 * (v ** 2).sum(), x.detach())
print("jacobian of a scalar has shape", tuple(Js.shape), "(the row dimension is dropped)")

# A weight matrix: dL/dW has the shape of W
W = torch.randn(2, 3, dtype=torch.float64, requires_grad=True)
((W @ x.detach()) ** 2).sum().backward()
print("W.grad shape", tuple(W.grad.shape))
# prints: pixel: [420.0, 280.0]
# prints: J shape: (2, 3)
# prints: Z=4.0: d(u)/dZ = -25.00 px per metre
# prints: Z=8.0: d(u)/dZ = -6.25 px per metre
# prints: x.grad shape (3,) [3.0, 4.0, 12.0]
# prints: jacobian of a scalar has shape (3,) (the row dimension is dropped)
# prints: W.grad shape (2, 3)
`}</Code>
      <GoesWrong
        title="A Jacobian with the wrong shape, or transposed"
        symptom={<>A Gauss-Newton or tracking update runs without error but the step is garbage, or a shape error appears only when you add a second keypoint. A square 2×2 or 3×3 Jacobian never complains when it is transposed.</>}
        cause={<>The gradient is a column (<M>{String.raw`n\times 1`}</M>) but the Jacobian has one row per output (<M>{String.raw`m\times n`}</M>). Hand-coded and finite-difference code often stacks the columns as rows, so <M>{String.raw`J`}</M> comes out <M>{String.raw`n\times m`}</M>.</>}
        fix={<>Assert <code>J.shape == (m, n)</code> in every Jacobian helper, test on a non-square map such as 3 inputs and 2 outputs (like the projection above), and compare <code>J @ v</code> against a finite-difference step along <code>v</code>.</>}
      />

      <H3>The chain rule is matrix multiplication</H3>
      <p>
        A network is a chain of maps, so how does a step at the input become a step at the output? Replace each map by its linear zoom and ask what happens to a small step. The first zoom turns the step into a new step, the second zoom turns that into another. Two linear maps in a row are a matrix product, and that product is the <Term id="chain-rule">chain rule</Term>.
      </p>
      <p>
        Work it by hand. Keep <M>{String.raw`f(x, y) = (x^2 + y,\; x + y^2)`}</M> and add a second map <M>{String.raw`g(u, v) = (uv,\; u + v^2)`}</M>. At <M>{String.raw`\mathbf{p} = (1, 1)`}</M> we found <M>{String.raw`f(\mathbf{p}) = (2, 2)`}</M> and <M>{String.raw`J_f = \begin{bmatrix}2&1\\1&2\end{bmatrix}`}</M>. The partials of <M>{String.raw`g`}</M> are <M>{String.raw`\partial g_1/\partial u = v`}</M>, <M>{String.raw`\partial g_1/\partial v = u`}</M>, <M>{String.raw`\partial g_2/\partial u = 1`}</M>, <M>{String.raw`\partial g_2/\partial v = 2v`}</M>, and they must be evaluated at <M>{String.raw`f(\mathbf{p}) = (2, 2)`}</M>, not at <M>{String.raw`\mathbf{p}`}</M>:
      </p>
      <Math>{String.raw`J_g\big(f(\mathbf{p})\big) = \begin{bmatrix} 2 & 2 \\ 1 & 4 \end{bmatrix}, \qquad J_g J_f = \begin{bmatrix} 2 & 2 \\ 1 & 4 \end{bmatrix}\begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix} = \begin{bmatrix} 6 & 6 \\ 6 & 9 \end{bmatrix}`}</Math>
      <p>
        To check, differentiate the composite <M>{String.raw`h = g\circ f = \big((x^2+y)(x+y^2),\; x^2 + y + (x+y^2)^2\big)`}</M> directly. Then <M>{String.raw`\partial h_1/\partial x = 2x(x+y^2) + (x^2+y) = 4 + 2 = 6`}</M>, <M>{String.raw`\partial h_1/\partial y = (x+y^2) + (x^2+y)\,2y = 2 + 4 = 6`}</M>, <M>{String.raw`\partial h_2/\partial x = 2x + 2(x+y^2) = 2 + 4 = 6`}</M>, and <M>{String.raw`\partial h_2/\partial y = 1 + 2(x+y^2)\,2y = 1 + 8 = 9`}</M>. The same four numbers. Writing the composite out and differentiating is the painful route, and the product is the easy one.
      </p>
      <ChainFig />
      <Note kind="question" label="Predict first">
        <p>The composite maps <M>{String.raw`\mathbb{R}^n`}</M> to <M>{String.raw`\mathbb{R}^p`}</M> through <M>{String.raw`\mathbb{R}^m`}</M>. Which of the shapes <M>{String.raw`p\times m`}</M> and <M>{String.raw`m\times n`}</M> goes on the left of the product, and what is the shape of the result?</p>
      </Note>
      <h4>Derivation: the chain rule as a product of zooms</h4>
      <p>Let <M>{String.raw`\mathbf{y} = f(\mathbf{x})`}</M> and <M>{String.raw`\mathbf{z} = g(\mathbf{y})`}</M>, and take a tiny input step <M>{String.raw`\boldsymbol{\delta}`}</M>.</p>
      <ol>
        <li>The first map moves the output by its zoom: <M>{String.raw`f(\mathbf{x}+\boldsymbol{\delta}) \approx \mathbf{y} + J_f(\mathbf{x})\,\boldsymbol{\delta}`}</M>. Call the change <M>{String.raw`\boldsymbol{\eta} = J_f\boldsymbol{\delta}`}</M>, a tiny step in <M>{String.raw`\mathbb{R}^m`}</M>.</li>
        <li>The second map sees that step starting from <M>{String.raw`\mathbf{y} = f(\mathbf{x})`}</M>, so its zoom is taken there: <M>{String.raw`g(\mathbf{y}+\boldsymbol{\eta}) \approx \mathbf{z} + J_g(\mathbf{y})\,\boldsymbol{\eta}`}</M>.</li>
        <li>Substitute <M>{String.raw`\boldsymbol{\eta}`}</M>:</li>
      </ol>
      <Math>{String.raw`g\big(f(\mathbf{x}+\boldsymbol{\delta})\big) \approx g\big(f(\mathbf{x})\big) + J_g\big(f(\mathbf{x})\big)\,J_f(\mathbf{x})\,\boldsymbol{\delta}`}</Math>
      <p>
        The matrix in front of <M>{String.raw`\boldsymbol{\delta}`}</M> is the zoom of the composite, so <M>{String.raw`J_{g\circ f}(\mathbf{x}) = J_g(f(\mathbf{x}))\,J_f(\mathbf{x})`}</M>. The insight: nothing but linear maps appear, so "apply <M>{String.raw`f`}</M> first" becomes "multiply by <M>{String.raw`J_f`}</M> first", which sits on the right, as <M>{String.raw`AB`}</M> applies <M>{String.raw`B`}</M> first. Only this order fits the shapes: <M>{String.raw`(p\times m)(m\times n) = p\times n`}</M>.
      </p>
      <p>
        <b>Result.</b> A longer chain is <M>{String.raw`J = J_3 J_2 J_1`}</M>, with each factor evaluated at the output of the layer before it. <b>Intuition.</b> Matrix products can be grouped any way you like, and that freedom is the difference between forward and reverse mode in <Link to="/course/15b-backprop#forward-mode-versus-reverse-mode">lesson 15B</Link>. For a scalar loss <M>{String.raw`L = g(f(\mathbf{x}))`}</M> the Jacobian <M>{String.raw`J_g`}</M> is a row, and transposing the product gives <M>{String.raw`\nabla_{\mathbf{x}} L = J_f^\top \nabla_{\mathbf{y}} L`}</M>: the gradient at the output is pulled back through the transpose of each layer, which is backprop in one line.
      </p>
      <Code lang="python" file="chain_of_jacobians.py">{String.raw`
import torch
from torch.autograd.functional import jacobian

f = lambda p: torch.stack([p[0]**2 + p[1], p[0] + p[1]**2])
g = lambda q: torch.stack([q[0] * q[1], q[0] + q[1]**2])
p = torch.tensor([1.0, 1.0], dtype=torch.float64)

Jf = jacobian(f, p)                 # (2, 2) at p
Jg = jacobian(g, f(p))              # (2, 2) at f(p) = (2, 2), not at p
Jh = jacobian(lambda z: g(f(z)), p)
print("f(p) =", f(p).tolist())
print("Jg @ Jf =", (Jg @ Jf).tolist())
print("Jh      =", Jh.tolist())
print("max difference:", (Jh - Jg @ Jf).abs().max().item())
print("wrong order Jf @ Jg differs:", not torch.allclose(Jf @ Jg, Jh))

# A scalar loss on top: the gradient is Jf^T pulled back through the chain
w = torch.tensor([1.0, -1.0], dtype=torch.float64)
L = lambda z: w @ g(f(z))
grad = jacobian(L, p)
print("grad shape", tuple(grad.shape), grad.tolist())
print("Jh^T w     ", (Jh.T @ w).tolist())
print("Jf^T Jg^T w", (Jf.T @ (Jg.T @ w)).tolist())
# prints: f(p) = [2.0, 2.0]
# prints: Jg @ Jf = [[6.0, 6.0], [6.0, 9.0]]
# prints: Jh      = [[6.0, 6.0], [6.0, 9.0]]
# prints: max difference: 0.0
# prints: wrong order Jf @ Jg differs: True
# prints: grad shape (2,) [0.0, -3.0]
# prints: Jh^T w      [0.0, -3.0]
# prints: Jf^T Jg^T w [0.0, -3.0]
`}</Code>
      <p>
        The composite Jacobian equals the product exactly in float64, the wrong order does not, and the gradient of the scalar loss is the transposed chain applied to the output weights. Read <code>Jf.T @ (Jg.T @ w)</code> right to left: each step multiplies a vector by one layer's transpose, never forming the full product.
      </p>

      <H3>The Jacobian determinant</H3>
      <p>
        If the zoomed map is a matrix, the determinant of lesson 03 applies to it. <M>{String.raw`\lvert\det J\rvert`}</M> is the factor by which the map stretches a tiny patch of area near that point, and the sign says whether the patch is flipped. This is the <Term id="jacobian-determinant">Jacobian determinant</Term>. In the zoom widget it is the area of the shaded parallelogram divided by 4, because the window has area 4. Our worked example has <M>{String.raw`\det J = 2\cdot 2 - 1\cdot 1 = 3`}</M> at <M>{String.raw`(1,1)`}</M>, and in general <M>{String.raw`4xy - 1`}</M>. It hits zero along the curve <M>{String.raw`xy = 1/4`}</M>: set the point to <M>{String.raw`(0.5, 0.5)`}</M> in the widget and the two columns <M>{String.raw`(1, 1)`}</M> and <M>{String.raw`(1, 1)`}</M> coincide, so the parallelogram collapses to a line.
      </p>
      <Note kind="question" label="Predict first">
        <p>Polar coordinates <M>{String.raw`(r, \theta)\mapsto(r\cos\theta,\, r\sin\theta)`}</M>: a cell of fixed size in <M>{String.raw`(r,\theta)`}</M> is placed near the origin and then far from it. Which covers more area in the plane, and by what factor?</p>
      </Note>
      <p>
        By hand: <M>{String.raw`\partial x/\partial r = \cos\theta`}</M>, <M>{String.raw`\partial x/\partial\theta = -r\sin\theta`}</M>, <M>{String.raw`\partial y/\partial r = \sin\theta`}</M>, <M>{String.raw`\partial y/\partial\theta = r\cos\theta`}</M>. So
      </p>
      <Math>{String.raw`J = \begin{bmatrix}\cos\theta & -r\sin\theta\\ \sin\theta & r\cos\theta\end{bmatrix},\qquad \det J = r\cos^2\theta + r\sin^2\theta = r`}</Math>
      <PolarCellsFig />
      <p>
        <b>Result.</b> A cell of size <M>{String.raw`dr \times d\theta`}</M> has area <M>{String.raw`r\,dr\,d\theta`}</M>, the <M>{String.raw`r\,dr\,d\theta`}</M> of integral calculus. <b>Intuition.</b> Angle is a bigger arc at a bigger radius. Where <M>{String.raw`\det J = 0`}</M> the zoomed grid collapses onto a line, a direction is lost, and the map cannot be undone locally. That is the singular case of <Link to="/course/04-solving-ax-b#no-solution-or-infinitely-many">lesson 04</Link>, now at one point of a map. The code compares <M>{String.raw`\det J`}</M> from finite differences with the measured area of a small patch (shoelace formula) at four radii. It is the first part of the file at the end of this lesson.
      </p>
      <Note kind="key" label="Quick refresher: density">
        <p>
          A probability density <M>{String.raw`p(\mathbf{x})`}</M> is probability mass per unit area: a small patch of area <M>{String.raw`dA`}</M> holds mass <M>{String.raw`p\,dA`}</M>. If a map stretches that patch to area <M>{String.raw`\lvert\det J\rvert\,dA`}</M> while the mass stays the same, the density at the image is smaller by the same factor. A patch of density 0.4 that is stretched by 2 ends at density 0.2.
        </p>
      </Note>
      <InTheWild title="Normalizing flows and the Jacobian determinant" field="Generative models">
        <p>
          A normalizing flow pushes a simple density through an invertible map and uses the change-of-variables formula, which multiplies by the absolute Jacobian determinant. In Real NVP (Dinh, Sohl-Dickstein and Bengio, 2016), the model density is <M>{String.raw`p_X(\mathbf{x}) = p_Z(f(\mathbf{x}))\,\lvert\det(\partial f/\partial\mathbf{x}^\top)\rvert`}</M> (their Section 3.1). Their coupling layers are built so that the Jacobian is triangular, so its determinant is the product of the diagonal entries and costs almost nothing (Sections 3.2 and 3.3). The area factor of this section is the whole reason the formula has that second term.
        </p>
      </InTheWild>

      <H3>Linearizing a model</H3>
      <p>
        Suppose you want inputs <M>{String.raw`\mathbf{p}`}</M> such that <M>{String.raw`f(\mathbf{p}) = \mathbf{y}^*`}</M>, and <M>{String.raw`f`}</M> is nonlinear. Replace it by its zoom at your current guess and solve the linear problem <M>{String.raw`J\boldsymbol{\delta} = \mathbf{y}^* - f(\mathbf{p})`}</M> with the tools of <Link to="/course/04-solving-ax-b">lesson 04</Link> and <Link to="/course/07-least-squares">lesson 07</Link>. Step, re-linearize and repeat. This is Newton's idea for systems of equations, and the root of Gauss-Newton in <Link to="/course/16b-gauss-newton-and-lm#gauss-newton">lesson 16B</Link>.
      </p>
      <p>
        The cleanest picture is a two-link robot arm, which is <Term id="inverse-kinematics">inverse kinematics</Term>: joint angles in, hand position out, and you need the angles that put the hand on a target. With link lengths 1 and 0.8 and joint angles <M>{String.raw`\boldsymbol\theta = (\theta_1, \theta_2)`}</M>, the hand is at <M>{String.raw`(\cos\theta_1 + 0.8\cos(\theta_1+\theta_2),\; \sin\theta_1 + 0.8\sin(\theta_1+\theta_2))`}</M>. By hand at <M>{String.raw`(30^\circ, 60^\circ)`}</M>, where the hand sits at <M>{String.raw`(0.866, 1.3)`}</M>:
      </p>
      <Math>{String.raw`J = \begin{bmatrix} -\sin\theta_1 - 0.8\sin(\theta_1+\theta_2) & -0.8\sin(\theta_1+\theta_2) \\ \cos\theta_1 + 0.8\cos(\theta_1+\theta_2) & 0.8\cos(\theta_1+\theta_2)\end{bmatrix} = \begin{bmatrix} -1.3 & -0.8 \\ 0.866 & 0 \end{bmatrix}`}</Math>
      <p>
        It is 2×2: two joint turns in, two hand coordinates out. Its determinant is <M>{String.raw`0.8\cdot 0.866 = 0.693`}</M>, which in general is <M>{String.raw`1\cdot 0.8\cdot\sin\theta_2`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>With the arm stretched straight (<M>{String.raw`\theta_2 = 0`}</M>), the determinant is zero. In which direction can the hand not move, and what do you expect a plain inverse of <M>{String.raw`J`}</M> to do when <M>{String.raw`\theta_2`}</M> is just 2 degrees?</p>
      </Note>
      <p>
        Drag the target, press Step to take one linearized step at a time, and use the pose slider to start almost straight. The cyan ellipse is where the hand can move for unit joint speeds; it flattens into a line as the smaller singular value goes to zero. Then raise the damping.
      </p>
      <IkArm />
      <p>
        A <Term id="pseudo-inverse">pseudo-inverse</Term> step divides each hand motion by a singular value. At 2 degrees the smaller one is 0.014, so a modest hand error becomes a joint step of 53 radians. Damping replaces <M>{String.raw`1/\sigma`}</M> by <M>{String.raw`\sigma/(\sigma^2+\lambda^2)`}</M>, which never exceeds <M>{String.raw`1/(2\lambda)`}</M>. The last code block prints both runs. The linear model is only trusted for small steps: a large one overshoots because curvature, ignored so far, bends the map. <Link to="/course/16a-curvature-and-newton">Lesson 16A</Link> adds curvature and <Link to="/course/16b-gauss-newton-and-lm#levenberg-marquardt">lesson 16B</Link> turns damping into a method.
      </p>
      <Code lang="python" file="determinant_and_ik.py">{String.raw`
import numpy as np

# Part 1: polar coordinates. det J should equal r, and a small patch should have area about r dr dtheta
def polar(r, t): return np.array([r * np.cos(t), r * np.sin(t)])
def jac_fd(fun, q, h=1e-6):
    return np.stack([(fun(*(q + h * e)) - fun(*q)) / h for e in np.eye(2)], axis=1)
def shoelace(P):
    x, y = P[:, 0], P[:, 1]
    return 0.5 * np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)

dr, dt = 0.01, 0.01
for r in [0.5, 1.0, 2.0, 4.0]:
    q = np.array([r, 0.7])
    J = jac_fd(polar, q)
    patch = np.array([polar(r, 0.7), polar(r + dr, 0.7), polar(r + dr, 0.7 + dt), polar(r, 0.7 + dt)])
    print(f"r={r}: det J = {np.linalg.det(J):.4f}   patch area / (dr dtheta) = {shoelace(patch) / (dr * dt):.4f}")

# Part 2: two-link arm, inverse kinematics by repeated linearization
L1, L2 = 1.0, 0.8
def hand(t): return np.array([L1*np.cos(t[0]) + L2*np.cos(t[0]+t[1]), L1*np.sin(t[0]) + L2*np.sin(t[0]+t[1])])
def jac(t):
    s1, s12, c1, c12 = np.sin(t[0]), np.sin(t[0]+t[1]), np.cos(t[0]), np.cos(t[0]+t[1])
    return np.array([[-L1*s1 - L2*s12, -L2*s12], [L1*c1 + L2*c12, L2*c12]])
print("J at (30, 60 deg):", jac(np.radians([30, 60])).round(3).tolist(), " det:", round(np.linalg.det(jac(np.radians([30, 60]))), 3))

def ik(t0_deg, target, damping, iters=6):
    t = np.radians(np.array(t0_deg, dtype=float))
    for i in range(iters + 1):
        e = target - hand(t)
        U, S, Vt = np.linalg.svd(jac(t))
        step = Vt.T @ np.diag(S / (S**2 + damping**2)) @ U.T @ e   # damping 0 is the pseudo-inverse
        print(f"  iter {i}: error {np.linalg.norm(e):.4f}  sigma_min {S[1]:.3f}  |step| {np.linalg.norm(step):.3f}")
        t = t + step

target = np.array([0.5, 1.2])
print("bent start (30, 60), plain pseudo-inverse:"); ik([30, 60], target, 0.0)
print("near-straight start (30, 2), plain pseudo-inverse:"); ik([30, 2], target, 0.0)
print("near-straight start (30, 2), damping 0.3:"); ik([30, 2], target, 0.3)
# prints: r=0.5: det J = 0.5000   patch area / (dr dtheta) = 0.5050
# prints: r=1.0: det J = 1.0000   patch area / (dr dtheta) = 1.0050
# prints: r=2.0: det J = 2.0000   patch area / (dr dtheta) = 2.0050
# prints: r=4.0: det J = 4.0000   patch area / (dr dtheta) = 4.0049
# prints: J at (30, 60 deg): [[-1.3, -0.8], [0.866, 0.0]]  det: 0.693
# prints: bent start, plain pseudo-inverse: errors 0.3794, 0.1136, 0.0055, then zero
# prints: near-straight, plain: iter 0 step 53.057, then errors stay above 1.0
# prints: near-straight, damping 0.3: errors 1.08, 0.58, 0.34, 0.087, 0.018, 0.004, 0.0009
`}</Code>
      <p>
        The determinant matches <M>{String.raw`r`}</M> to four digits, and the patch area ratio is <M>{String.raw`r + dr/2`}</M>, which differs only by the half-cell offset (0.005). On the arm, the bent start converges in three steps, the plain near-straight start never does, and damping brings the error below 0.001 in six steps.
      </p>
      <GoesWrong
        title="A plain inverse or pseudo-inverse near a singular pose"
        symptom={<>An inverse-kinematics or Gauss-Newton loop works for most targets, then a joint (or parameter) jumps by a huge amount when the arm is almost straight, and the hand lands farther from the target than before. In the run above the first step is 53 radians.</>}
        cause={<>The step divides by the smallest singular value of <M>{String.raw`J`}</M>, which is 0.014 there. The linear model is only valid for small steps, so a step of that size leaves the region where the model means anything.</>}
        fix={<>Use damped least squares, <M>{String.raw`\sigma/(\sigma^2+\lambda^2)`}</M> in place of <M>{String.raw`1/\sigma`}</M>, with <M>{String.raw`\lambda`}</M> of about 0.1 to 0.3 for this scale. Cap the step length as well, and log the smallest singular value so that you can see the approach to a singular pose.</>}
      />
      <InTheWild title="Inverse kinematics with the Jacobian" field="Robotics">
        <p>
          To move a robot hand to a target, solve <M>{String.raw`J\,d\boldsymbol\theta = d\mathbf{x}`}</M> for the joint step at each control tick. Buss's survey of inverse kinematics covers exactly the options in the widget: the Jacobian transpose, the pseudo-inverse and damped least squares, and it works through the SVD of <M>{String.raw`J`}</M> to do so.
        </p>
      </InTheWild>
      <InTheWild title="Backprop as a product of Jacobians" field="Training">
        <p>
          A network is a chain of layers, so its Jacobian is a product of layer Jacobians. Backprop evaluates that product from the loss end, multiplying one row vector by one layer Jacobian at a time, so all gradients arrive in one backward pass. <Link to="/course/15b-backprop#jvps-and-vjps">Lesson 15B</Link> turns this into code.
        </p>
      </InTheWild>

      <FurtherReading
        items={[
          { title: 'The Matrix Calculus You Need For Deep Learning (Terence Parr and Jeremy Howard, 2018)', href: 'https://arxiv.org/abs/1802.01528', why: 'Builds Jacobians and the chain rule from the ground up for the deep learning setting, which is exactly the shape bookkeeping of the next lesson.' },
          { title: 'Visualizing the chain rule and product rule (3Blue1Brown, Essence of calculus)', href: 'https://www.3blue1brown.com/lessons/chain-rule-and-product-rule', why: 'The one-variable version of the picture here: a small nudge passes through each function and the local factors multiply.' },
          { title: 'Introduction to Inverse Kinematics with Jacobian Transpose, Pseudoinverse and Damped Least Squares methods (Samuel R. Buss)', href: 'https://mathweb.ucsd.edu/~sbuss/ResearchWeb/ikmethods/iksurvey.pdf', why: 'A readable survey that compares the arm solvers from the widget and explains the damping choice.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>Whenever you need the derivative of a model, write down the shape of <M>{String.raw`J`}</M> first (rows are outputs, columns are inputs) and assert it. Check any hand-coded or autograd Jacobian against a float64 finite difference with step about 1e-6 before trusting a solver on top of it. When you solve with a Jacobian, take small or damped steps and watch its smallest singular value.</p>
      </Note>

      <Checks>
        <Check q={<>A function has <M>{String.raw`J = \begin{bmatrix} 2 & 0 \\ 0 & 0.5 \end{bmatrix}`}</M> at a point. What does a tiny square near that point turn into, what is the area scale factor, and what would a determinant of exactly zero tell you about the zoomed grid?</>}>
          <p>
            The columns are <M>{String.raw`(2, 0)`}</M> and <M>{String.raw`(0, 0.5)`}</M>, so a tiny square becomes a tiny rectangle twice as wide and half as tall. The area factor is <M>{String.raw`\det J = 2\times 0.5 = 1`}</M>: the shape changes but the area does not. A determinant of exactly zero would mean the columns line up, the zoomed grid collapses onto a line, and the map loses a direction at that point, so it cannot be inverted locally.
          </p>
        </Check>
        <Check q={<>f maps <M>{String.raw`\mathbb{R}^5`}</M> to <M>{String.raw`\mathbb{R}^3`}</M>. What are the shapes of its Jacobian and, for one chosen output, its gradient? If you compose with a scalar loss g on <M>{String.raw`\mathbb{R}^3`}</M>, what is the shape of the gradient of g composed with f, and which matrices multiply to give it?</>}>
          <p>
            <M>{String.raw`J_f`}</M> is <M>{String.raw`3\times 5`}</M>. The gradient of one output <M>{String.raw`f_i`}</M> is a column of length 5, <M>{String.raw`5\times 1`}</M>, and it is row <M>{String.raw`i`}</M> of <M>{String.raw`J_f`}</M> transposed. The loss <M>{String.raw`g`}</M> has a gradient of shape <M>{String.raw`3\times 1`}</M> and a Jacobian of shape <M>{String.raw`1\times 3`}</M>. The gradient of <M>{String.raw`g\circ f`}</M> is <M>{String.raw`J_f^\top\,\nabla g`}</M>: <M>{String.raw`(5\times 3)(3\times 1) = 5\times 1`}</M>, the shape of the input. The row form is <M>{String.raw`J_g J_f`}</M>, <M>{String.raw`(1\times 3)(3\times 5)`}</M>.
          </p>
        </Check>
        <Check q="You halve a step and the linear model's error drops by 4 instead of 2. What does that say about the term the linear model leaves out, and what would you expect at a kink such as ReLU at zero?">
          <p>
            An error that scales with the square of the step means the first thing left out is the curvature (second-order) term, so the linear model is the best first-order fit, as in the hand example (error 0.01 down to 0.0025). At a kink there is no single slope: stepping right and stepping left follow different lines, so the error shrinks only in proportion to the step (halving it halves the error), and zooming never straightens it.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
