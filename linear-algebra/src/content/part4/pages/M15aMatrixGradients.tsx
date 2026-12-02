import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { GradcheckLab } from '../widgets/m15a/GradcheckLab'
import { ShapeChecker } from '../widgets/m15a/ShapeChecker'
import { WeightGradientExplorer } from '../widgets/m15a/WeightGradientExplorer'
import '../styles/m15a.css'

export default function M15aMatrixGradients() {
  return (
    <div className="m15a">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/14-derivative-is-linear#gradient-versus-jacobian">lesson 14</Link>: for a map from <M>{String.raw`\mathbb{R}^n`}</M> to <M>{String.raw`\mathbb{R}^m`}</M> the Jacobian is m×n, the gradient of a scalar is a column of length n, and the chain rule multiplies Jacobians.
          </li>
          <li>
            From <Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>: a matrix product needs matching inner sizes, (a×b)(b×c) gives a×c. That check is the main tool of this lesson.
          </li>
        </ul>
      </Refresher>

      <p>
        A food-portion model turns a 512-number image feature into three outputs (volume, mass, calories) with one linear layer. The loss is a single number, and the layer has 3 × 512 = 1536 weights. What does the derivative of one number with respect to a whole grid of weights look like, and how do you know you got its shape and its transposes right before you ever run training? The answer is short: it has the shape of the grid, it is built from two small vectors, and the shapes themselves tell you where each transpose goes.
      </p>

      <H3>Derivatives with respect to a matrix</H3>
      <p>
        Start with the smallest layer that shows everything: a 2×2 weight matrix and one input. Take
      </p>
      <Math>{String.raw`W = \begin{bmatrix}2 & 1\\ 0 & 3\end{bmatrix},\quad \mathbf{x} = \begin{bmatrix}1\\ 2\end{bmatrix},\quad \mathbf{y} = W\mathbf{x} = \begin{bmatrix}4\\ 6\end{bmatrix},\quad L = \tfrac12\lVert\mathbf{y}-\mathbf{t}\rVert^2,\quad \mathbf{t} = \begin{bmatrix}3\\ 8\end{bmatrix}`}</Math>
      <p>
        The loss is <M>{String.raw`\tfrac12(4-3)^2 + \tfrac12(6-8)^2 = 2.5`}</M>. Picture the four weights as dials. Turn one dial, say <M>{String.raw`W_{12}`}</M>, up by a tiny amount and watch <M>{String.raw`L`}</M>. The slope you measure is one entry of the answer, and doing this for all four dials fills a 2×2 grid. That grid is the <Term id="matrix-gradient">matrix gradient</Term> <M>{String.raw`\partial L/\partial W`}</M>. Nothing needs to be flattened into a long vector: the gradient simply has the same shape as <M>{String.raw`W`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>Entry <M>{String.raw`W_{12}`}</M> sits in row 1, so it only feeds output <M>{String.raw`y_1`}</M>, and it multiplies <M>{String.raw`x_2`}</M>. Turning it up by 0.01 moves <M>{String.raw`y_1`}</M> by 0.01 times what? How much does that move <M>{String.raw`L`}</M>?</p>
      </Note>
      <p>
        Do it by hand. First, how the loss reacts to each output. Since <M>{String.raw`L = \tfrac12(y_1-t_1)^2 + \tfrac12(y_2-t_2)^2`}</M>, the slope with respect to <M>{String.raw`y_i`}</M> is <M>{String.raw`y_i - t_i`}</M>. Collect these in a vector, the <Term id="upstream-gradient">upstream gradient</Term>, the sensitivity that arrives from everything after the layer:
      </p>
      <Math>{String.raw`\mathbf{g} = \frac{\partial L}{\partial \mathbf{y}} = \mathbf{y}-\mathbf{t} = \begin{bmatrix}1\\ -2\end{bmatrix}`}</Math>
      <p>
        Now the four weights, one at a time. Write out the layer: <M>{String.raw`y_1 = W_{11}x_1 + W_{12}x_2`}</M> and <M>{String.raw`y_2 = W_{21}x_1 + W_{22}x_2`}</M>. Row 1 of <M>{String.raw`W`}</M> reaches only <M>{String.raw`y_1`}</M>, and row 2 reaches only <M>{String.raw`y_2`}</M>. So:
      </p>
      <Math>{String.raw`\begin{aligned}
\frac{\partial L}{\partial W_{11}} &= g_1 x_1 = 1\cdot 1 = 1, & \frac{\partial L}{\partial W_{12}} &= g_1 x_2 = 1\cdot 2 = 2,\\
\frac{\partial L}{\partial W_{21}} &= g_2 x_1 = -2\cdot 1 = -2, & \frac{\partial L}{\partial W_{22}} &= g_2 x_2 = -2\cdot 2 = -4.
\end{aligned}`}</Math>
      <p>
        Check one with a real nudge. Raise <M>{String.raw`W_{12}`}</M> by 0.01: then <M>{String.raw`y_1`}</M> becomes 4.02, the loss becomes <M>{String.raw`\tfrac12(1.02)^2 + 2 = 2.5202`}</M>, and the slope is <M>{String.raw`(2.5202-2.5)/0.01 = 2.02`}</M>. That is close to 2, and the small excess is the one-sided error that the last section explains. Collected as a grid, the four numbers are
      </p>
      <Math>{String.raw`\frac{\partial L}{\partial W} = \begin{bmatrix}1 & 2\\ -2 & -4\end{bmatrix} = \begin{bmatrix}1\\ -2\end{bmatrix}\begin{bmatrix}1 & 2\end{bmatrix} = \mathbf{g}\,\mathbf{x}^\top`}</Math>
      <Note kind="key" label="Quick refresher: the outer product">
        <p>A column times a row is a matrix: the <Term id="outer-product">outer product</Term> <M>{String.raw`\mathbf{g}\mathbf{x}^\top`}</M> has entry (i, j) equal to <M>{String.raw`g_i x_j`}</M>. Here row 1 is <M>{String.raw`1\cdot(1,2)`}</M> and row 2 is <M>{String.raw`-2\cdot(1,2)`}</M>. Every row is a multiple of one row, so the matrix has rank 1 (<Link to="/course/05a-column-and-null-space#rank-nullity-dimensions-add-up">lesson 05A</Link>). Do not confuse it with <M>{String.raw`\mathbf{x}^\top\mathbf{g}`}</M>, the single-number inner product.</p>
      </Note>
      <h4>Derivation: the gradient of a linear layer is an outer product</h4>
      <p>Take any layer <M>{String.raw`\mathbf{y} = W\mathbf{x}`}</M> with <M>{String.raw`W`}</M> of size m×n, followed by anything that ends in a scalar loss <M>{String.raw`L`}</M>.</p>
      <ol>
        <li>Write one output as a sum over the inputs, so you can see exactly which weights it uses:</li>
      </ol>
      <Math>{String.raw`y_k = \sum_{j} W_{kj}\,x_j`}</Math>
      <ol start={2}>
        <li>Only row i of <M>{String.raw`W`}</M> appears in <M>{String.raw`y_i`}</M>, so the weight <M>{String.raw`W_{ij}`}</M> changes the output <M>{String.raw`y_k`}</M> only when <M>{String.raw`k = i`}</M>, and then by <M>{String.raw`x_j`}</M> per unit:</li>
      </ol>
      <Math>{String.raw`\frac{\partial y_k}{\partial W_{ij}} = \begin{cases} x_j & k = i\\ 0 & k \ne i\end{cases}`}</Math>
      <ol start={3}>
        <li>The chain rule adds the effect through every output, and every term but one vanishes:</li>
      </ol>
      <Math>{String.raw`\frac{\partial L}{\partial W_{ij}} = \sum_k \frac{\partial L}{\partial y_k}\frac{\partial y_k}{\partial W_{ij}} = g_i\,x_j`}</Math>
      <ol start={4}>
        <li>Entry (i, j) is "i-th entry of a column times j-th entry of a row", which is exactly the outer product:</li>
      </ol>
      <Math>{String.raw`\frac{\partial L}{\partial W} = \frac{\partial L}{\partial \mathbf{y}}\,\mathbf{x}^\top \qquad (m\times 1)(1\times n) = m\times n`}</Math>
      <p>
        The insight: the layer's weights each see only one output and one input, so the gradient needs just two small vectors. The first says how much the loss cares about each output, and the second says how strongly each input was present. A weight gets a large gradient when both are large.
      </p>
      <p>
        Try it. The explorer below uses the same <M>{String.raw`W`}</M>, with sliders for <M>{String.raw`\mathbf{x}`}</M> and <M>{String.raw`\mathbf{g}`}</M>. Choose an entry to nudge and compare the formula with the measured slope. The central difference is exact here and the one-sided one is off by <M>{String.raw`h\,x_j^2/2`}</M>. Switch to Batch mode to add the four stored examples one by one.
      </p>
      <WeightGradientExplorer />
      <p>
        In Batch mode the gradient of the whole batch is the sum of one rank-1 grid per example. With the first two stored examples, <M>{String.raw`(\mathbf{x}_1,\mathbf{g}_1) = ((1,2),(1,-2))`}</M> and <M>{String.raw`(\mathbf{x}_2,\mathbf{g}_2) = ((3,-1),(0.5,1))`}</M>, the sum is
      </p>
      <Math>{String.raw`\begin{bmatrix}1 & 2\\ -2 & -4\end{bmatrix} + \begin{bmatrix}1.5 & -0.5\\ 3 & -1\end{bmatrix} = \begin{bmatrix}2.5 & 1.5\\ 1 & -5\end{bmatrix}`}</Math>
      <p>
        Its determinant is <M>{String.raw`2.5\cdot(-5) - 1.5\cdot 1 = -14`}</M>, not zero, so the rank is now 2. <b>Result.</b> A single example gives a rank-1 weight gradient, and a batch of B examples gives rank at most B (and at most min(m, n)). <b>Intuition.</b> Every example pushes the weights along one pattern, an outer product, and B patterns can span at most a B-dimensional set of grids. For the 3×512 food head with a batch of 32, the gradient has rank at most 3, so the batch is not the limit there. For a 512×512 layer with the same batch, rank 32 is the ceiling.
      </p>
      <p>Run the same case in NumPy, then with finite differences and with autograd, and compare all three.</p>
      <Code lang="python" file="hand_2x2.py">{String.raw`
import numpy as np
import torch

# The hand example: W (2, 2), x (2,), target t chosen so that g = y - t = (1, -2)
W = np.array([[2.0, 1.0], [0.0, 3.0]])
x = np.array([1.0, 2.0])
t = np.array([3.0, 8.0])

def loss(W):
    y = W @ x                      # (2,)
    return 0.5 * np.sum((y - t) ** 2)

y = W @ x
g = y - t                          # dL/dy, shape (2,)
grad = np.outer(g, x)              # g x^T, shape (2, 2)
print("y", y, "g", g, "grad shape", grad.shape)
print(grad)

# One entry at a time: nudge W[i, j] up and down by h, central difference
h = 1e-3
fd = np.zeros_like(W)
for i in range(2):
    for j in range(2):
        E = np.zeros_like(W)
        E[i, j] = h
        fd[i, j] = (loss(W + E) - loss(W - E)) / (2 * h)
print("finite differences:\n", np.round(fd, 6))
print("max |fd - g x^T| :", np.abs(fd - grad).max())

# The same with autograd
Wt = torch.tensor(W, dtype=torch.float64, requires_grad=True)
xt = torch.tensor(x, dtype=torch.float64, requires_grad=True)
L = 0.5 * ((Wt @ xt - torch.tensor(t, dtype=torch.float64)) ** 2).sum()
L.backward()
print("autograd W.grad:\n", Wt.grad.numpy(), " shape", tuple(Wt.grad.shape))
print("autograd x.grad:", xt.grad.numpy(), " W.T @ g =", W.T @ g)
# prints: y [4. 6.] g [ 1. -2.] grad shape (2, 2)
# prints: max |fd - g x^T| : 6.679101716144942e-13
# prints: autograd x.grad: [ 2. -5.]  W.T @ g = [ 2. -5.]
`}</Code>
      <p>
        All three agree: the finite differences match <M>{String.raw`\mathbf{g}\mathbf{x}^\top`}</M> to 1e-12, and autograd returns the same 2×2 grid. The last line previews the next section: the gradient with respect to the input is <M>{String.raw`W^\top\mathbf{g} = (2, -5)`}</M>.
      </p>

      <H3>Shape bookkeeping</H3>
      <p>
        You will rarely derive a gradient from scratch. More often you remember a formula, or half of it, and need to put the transposes in the right places. The shapes decide this for you. The <Term id="shape-rule">shape rule</Term> has two parts. First, the gradient of a scalar loss with respect to any array has the shape of that array. Second, the formula must be a product whose inner sizes match. If either part fails, the formula is wrong.
      </p>
      <Note kind="question" label="Predict first">
        <p>For <M>{String.raw`\mathbf{y} = W\mathbf{x}`}</M> with W of size m×n, the gradient <M>{String.raw`\partial L/\partial\mathbf{x}`}</M> must have length n, and you are given <M>{String.raw`\mathbf{g}`}</M> (length m) and W. Which of <M>{String.raw`W\mathbf{g}`}</M> and <M>{String.raw`W^\top\mathbf{g}`}</M> can even be multiplied?</p>
      </Note>
      <p>
        Only <M>{String.raw`W^\top\mathbf{g}`}</M>: it is (n×m)(m×1) = n×1. The hand example agrees. Input <M>{String.raw`x_1`}</M> reaches both outputs, through <M>{String.raw`W_{11}=2`}</M> and <M>{String.raw`W_{21}=0`}</M>, so <M>{String.raw`\partial L/\partial x_1 = g_1\cdot 2 + g_2\cdot 0 = 2`}</M>. Input <M>{String.raw`x_2`}</M> goes through <M>{String.raw`W_{12}=1`}</M> and <M>{String.raw`W_{22}=3`}</M>, so <M>{String.raw`\partial L/\partial x_2 = 1\cdot 1 + (-2)\cdot 3 = -5`}</M>. That is the vector <M>{String.raw`W^\top\mathbf{g} = (2,-5)`}</M> that the code printed. Each input collects the contributions of all outputs it feeds, which is a sum down a column of W, which is a row of <M>{String.raw`W^\top`}</M>. The backward pass runs the forward map backwards, from the output space to the input space, so it uses the transpose, as in <Link to="/course/05b-four-subspaces#row-space-and-left-null-space">lesson 05B</Link>. The bias is added after the multiplication, <M>{String.raw`\mathbf{y} = W\mathbf{x} + \mathbf{b}`}</M>, so a nudge to <M>{String.raw`b_i`}</M> moves <M>{String.raw`y_i`}</M> by exactly that amount and <M>{String.raw`\partial L/\partial\mathbf{b} = \mathbf{g}`}</M>.
      </p>
      <p>
        <b>Result.</b> For one example: <M>{String.raw`\partial L/\partial W = \mathbf{g}\mathbf{x}^\top`}</M> (m×n), <M>{String.raw`\partial L/\partial\mathbf{x} = W^\top\mathbf{g}`}</M> (length n) and <M>{String.raw`\partial L/\partial\mathbf{b} = \mathbf{g}`}</M> (length m). <b>Intuition.</b> The same vector <M>{String.raw`\mathbf{g}`}</M> feeds all three; the weight gradient pairs it with the input, the input gradient pairs it with the weights, and the bias gradient takes it unchanged. This is the vector-Jacobian product of <Link to="/course/14-derivative-is-linear#the-chain-rule-is-matrix-multiplication">lesson 14</Link> applied to a linear layer.
      </p>
      <h4>The batched form in PyTorch</h4>
      <p>
        PyTorch flips rows and columns. <code>nn.Linear</code> stores W with shape (out, in), the same m×n matrix as above, but it takes a batch X of shape (B, in) with one example per row and computes <code>Y = X @ W.T + b</code> with shape (B, out). The upstream gradient G = dL/dY also has one example per row, shape (B, out). Every column formula appears transposed, and the weight gradient now sums over the batch:
      </p>
      <Math>{String.raw`\frac{\partial L}{\partial W} = G^\top X = \sum_{b=1}^{B}\mathbf{g}_b\mathbf{x}_b^\top, \qquad \frac{\partial L}{\partial X} = G\,W, \qquad \frac{\partial L}{\partial \mathbf{b}} = \sum_b \mathbf{g}_b`}</Math>
      <p>
        The first formula is the sum of rank-1 grids from the explorer, written as one product: with the examples as rows, <M>{String.raw`G^\top X`}</M> is (m×B)(B×n) and the inner size B is the batch being summed away. If your loss is a mean over the batch, each row of G already carries a factor 1/B.
      </p>
      <Note kind="key" label="Quick refresher: einsum for the same product">
        <p><code>{String.raw`torch.einsum("bo,bi->oi", G, X)`}</code> names the axes: b batch, o out, i in. A letter that appears in the inputs but not after the arrow is summed, so b disappears and you get shape (out, in). It equals <code>G.T @ X</code>. Reading the letters is a second way to check shapes: the output must contain exactly the letters of the object you differentiate.</p>
      </Note>
      <Table label="Linear layer shapes">
        <thead>
          <tr>
            <th>Quantity</th>
            <th>Column math, one example (W is m×n)</th>
            <th>PyTorch rows, batch of B (W is (out, in))</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Forward output</td>
            <td><M>{String.raw`W\mathbf{x}+\mathbf{b}`}</M>, length m</td>
            <td><code>X @ W.T + b</code>, (B, out)</td>
          </tr>
          <tr>
            <td>Gradient of W</td>
            <td><M>{String.raw`\mathbf{g}\mathbf{x}^\top`}</M>, m×n</td>
            <td><code>G.T @ X</code>, (out, in)</td>
          </tr>
          <tr>
            <td>Gradient of the input</td>
            <td><M>{String.raw`W^\top\mathbf{g}`}</M>, length n</td>
            <td><code>G @ W</code>, (B, in)</td>
          </tr>
          <tr>
            <td>Gradient of the bias</td>
            <td><M>{String.raw`\mathbf{g}`}</M>, length m</td>
            <td><code>G.sum(0)</code>, (out,)</td>
          </tr>
        </tbody>
      </Table>
      <p>
        Now practice the check itself. In the widget, each gradient has a menu of candidate formulas, including the plausible wrong ones. The readout shows each result's shape, says whether the inner sizes match, and marks the wrong choices that pass anyway. The default shows <code>W.grad = X.T @ G</code> with a 4-row batch, 5 inputs and 4 outputs. Press Step and watch the out size sweep up from 3 to 8: at out = 5, which equals in, the wrong formula stops complaining.
      </p>
      <ShapeChecker />
      <h4>Running example: the food-portion head</h4>
      <p>
        For the 512-feature, 3-output head, a batch of B = 32 images gives X of shape (32, 512), W of shape (3, 512), Y and G of shape (32, 3). Then <code>G.T @ X</code> is (3, 32)(32, 512) = (3, 512), <code>G @ W</code> is (32, 3)(3, 512) = (32, 512), and <code>G.sum(0)</code> is (3,). The input gradient (32, 512) is what flows back into the image backbone. Every shape in this lesson is in this one layer. The code below checks all of them against autograd on a layer with distinct sizes (B = 5, in = 7, out = 3), so any transposition shows up as an error.
      </p>
      <Code lang="python" file="batch_shapes.py">{String.raw`
import torch

torch.manual_seed(0)
B, nin, nout = 5, 7, 3                       # distinct sizes on purpose
layer = torch.nn.Linear(nin, nout).double()
X = torch.randn(B, nin, dtype=torch.float64, requires_grad=True)
Y = layer(X)                                  # (B, nout) = X @ W.T + b
L = (Y ** 2).sum() / 2
Y.retain_grad()
L.backward()
G = Y.grad                                    # dL/dY, (B, nout)
print("W", tuple(layer.weight.shape), "X", tuple(X.shape), "G", tuple(G.shape))

W_grad = G.T @ X.detach()                     # (nout, B) @ (B, nin) = (nout, nin)
X_grad = G @ layer.weight.detach()            # (B, nout) @ (nout, nin) = (B, nin)
b_grad = G.sum(0)                             # (nout,)
print("W.grad", tuple(W_grad.shape), torch.allclose(W_grad, layer.weight.grad))
print("X.grad", tuple(X_grad.shape), torch.allclose(X_grad, X.grad))
print("b.grad", tuple(b_grad.shape), torch.allclose(b_grad, layer.bias.grad))
ein = torch.einsum("bo,bi->oi", G, X.detach())   # sum over the batch letter b
print("einsum bo,bi->oi equals G.T @ X:", torch.allclose(ein, W_grad))

# The wrong formula fails loudly on a non-square layer ...
try:
    G.T @ X.detach().T
except RuntimeError as e:
    print("G.T @ X.T ->", str(e).split(".")[0])
bad = X.detach().T @ G                        # (nin, nout): wrong shape, no error
print("X.T @ G has shape", tuple(bad.shape), "but W is", tuple(layer.weight.shape))

# ... and silently on a square one
sq = torch.nn.Linear(4, 4).double()
Xs = torch.randn(B, 4, dtype=torch.float64)
Gs = torch.randn(B, 4, dtype=torch.float64)
good, wrong = Gs.T @ Xs, Xs.T @ Gs
print("square: same shape", good.shape == wrong.shape, " same values", torch.allclose(good, wrong))

# A batch of B examples gives rank at most B
print("rank of W.grad:", torch.linalg.matrix_rank(W_grad).item(), "(B =", B, ", min(nout, nin) =", min(nout, nin), ")")
one = torch.outer(G[0], X.detach()[0])
print("rank of one example's gradient:", torch.linalg.matrix_rank(one).item())
# prints: W (3, 7) X (5, 7) G (5, 3)
# prints: W.grad (3, 7) True
# prints: G.T @ X.T -> mm: mat1 and mat2 shapes cannot be multiplied (3x5 and 7x5)
# prints: X.T @ G has shape (7, 3) but W is (3, 7)
# prints: square: same shape True  same values False
# prints: rank of W.grad: 3 (B = 5 , min(nout, nin) = 3 )
# prints: rank of one example's gradient: 1
`}</Code>
      <GoesWrong
        title="A weight gradient that is transposed but still trains"
        symptom={<>A hand-written backward passes every shape check on a square layer (256 to 256), and the loss still decreases a little, then training stalls or the weights drift. Switching to a non-square layer raises a shape error.</>}
        cause={<>The weight gradient was built as <code>X.T @ G</code>, shape (in, out), instead of <code>G.T @ X</code>, shape (out, in). When in equals out both shapes exist, so nothing complains, but every update uses the transposed gradient. The last lines of the code above show it: same shape, different values.</>}
        fix={<>Test backward code on a non-square layer with distinct sizes such as (batch 5, in 7, out 3), and assert <code>W.grad.shape == W.shape</code>. Better still, compare against autograd on that layer.</>}
      />
      <GoDeeper to="/advanced/kronecker-and-vec#the-vec-trick">The advanced lesson flattens a matrix into a long vector and shows the same gradient as one Kronecker product, which is the form used when you need curvature of a layer.</GoDeeper>

      <H3>Checking gradients numerically</H3>
      <p>
        You wrote a backward pass. How do you know it is right without trusting your algebra? Move the weights a little and measure what the loss does. The gradient predicts the answer for every direction at once: if you move <M>{String.raw`W`}</M> by a small step <M>{String.raw`h`}</M> along a direction <M>{String.raw`V`}</M> (a matrix of the same shape as <M>{String.raw`W`}</M>), the loss should change by about <M>{String.raw`h`}</M> times the sum of entrywise products of the gradient and <M>{String.raw`V`}</M>. This test is called a <Term id="gradient-check">gradient check</Term>.
      </p>
      <Note kind="question" label="Predict first">
        <p>You can estimate a slope from one side, <M>{String.raw`(f(a+h)-f(a))/h`}</M>, or from both, <M>{String.raw`(f(a+h)-f(a-h))/2h`}</M>. For <M>{String.raw`f(a) = a^3`}</M> at <M>{String.raw`a=1`}</M> (true slope 3) and <M>{String.raw`h = 0.1`}</M>, which is closer, and by how much?</p>
      </Note>
      <p>
        By hand: <M>{String.raw`f(1.1) = 1.331`}</M>, <M>{String.raw`f(0.9) = 0.729`}</M>, <M>{String.raw`f(1)=1`}</M>. The one-sided slope is <M>{String.raw`(1.331-1)/0.1 = 3.31`}</M>, off by 0.31. The two-sided slope is <M>{String.raw`(1.331-0.729)/0.2 = 3.01`}</M>, off by 0.01. The two-sided version is the <Term id="central-difference">central difference</Term>. Its error is the curvature term that cancels between the two sides: it shrinks like <M>{String.raw`h^2`}</M>, while the one-sided error shrinks like <M>{String.raw`h`}</M>. Halving h to 0.05 would cut 0.31 to about 0.15 but 0.01 to about 0.0025.
      </p>
      <p>
        <b>Result.</b> To test a whole weight matrix, pick one random direction <M>{String.raw`V`}</M>, compute the central difference <M>{String.raw`(L(W+hV)-L(W-hV))/2h`}</M>, and compare it with <M>{String.raw`\sum_{ij}(\partial L/\partial W)_{ij}V_{ij}`}</M>. <b>Intuition.</b> That sum is a dot product of the whole gradient with <M>{String.raw`V`}</M>, so one random direction tests every entry at once, and a wrong entry almost surely changes the dot product. Compare the two numbers with a relative error <M>{String.raw`\lvert a-b\rvert/\max(\lvert a\rvert,\lvert b\rvert)`}</M>.
      </p>
      <p>
        Making h smaller is not free. Evaluating the loss in floating point adds rounding noise of about 1e-16 relative in float64 and 6e-8 in float32 (<Link to="/course/17-numerics#what-a-float-can-hold">lesson 17</Link>). Dividing the difference of two nearly equal losses by a tiny 2h magnifies that noise, so the error is a valley: truncation on the right, noise on the left. The lab below uses a 3×4 layer with a tanh and a random direction. Sweep h, switch to float32 (emulated by rounding every operation), and plant a 1% bug in the gradient.
      </p>
      <GradcheckLab />
      <p>
        In float64 the central curve bottoms out near 1e-10 around h = 1e-5 to 1e-6, and the one-sided curve is a straight line down with slope 1 until the same noise. In float32 the valley is shallow, near 1e-4 around h = 1e-2, and below h = 1e-5 the check is mostly noise. With the planted bug the central curve cannot go below 1e-2 in float64, which is how a bug shows up. NumPy gives the same table:
      </p>
      <Code lang="python" file="step_size.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
W = 0.6 * rng.normal(size=(3, 4))
x = rng.normal(size=4)
t = 0.5 * rng.normal(size=3)
V = rng.normal(size=(3, 4))
V /= np.linalg.norm(V)                         # one random unit direction in W-space

def loss(W, dt):
    W, xx, tt = W.astype(dt), x.astype(dt), t.astype(dt)
    d = np.tanh(W @ xx) - tt
    return dt(0.5) * np.sum(d * d)

y = W @ x
g = (np.tanh(y) - t) * (1 - np.tanh(y) ** 2)   # dL/dy, (3,)
grad = np.outer(g, x)                          # dL/dW, (3, 4)
slope = np.sum(grad * V)                       # <grad, V>

print(f"{'h':>7} {'central f64':>12} {'one-sided f64':>14} {'central f32':>12}")
for e in [1, 2, 3, 4, 5, 6, 8, 10]:
    h = 10.0 ** -e
    row = []
    for dt, kind in [(np.float64, "c"), (np.float64, "o"), (np.float32, "c")]:
        Lp, Lm, L0 = loss(W + h * V, dt), loss(W - h * V, dt), loss(W, dt)
        est = (Lp - Lm) / (2 * h) if kind == "c" else (Lp - L0) / h
        row.append(abs(est - slope) / max(abs(est), abs(slope)))
    print(f"1e-{e:<4d} {row[0]:12.1e} {row[1]:14.1e} {row[2]:12.1e}")
# prints:       h  central f64  one-sided f64  central f32
# prints: 1e-1         1.3e-02        3.4e-03      1.3e-02
# prints: 1e-3         1.3e-06        1.5e-04      2.3e-05
# prints: 1e-5         1.2e-10        1.5e-06      1.4e-03
# prints: 1e-8         1.1e-08        2.3e-08      1.0e+00
`}</Code>
      <p>
        Read the columns. In float64 the central error falls by 100 for every factor 10 in h (1e-2, 1e-4, 1e-6, 1e-8, 1e-10) until the noise takes over near 1e-6, while the one-sided error falls by only 10. In float32 the best you can do is about 2e-5, and by h = 1e-5 the error is already 1e-3: a correct gradient would look wrong. The 0.1 step shows the opposite failure: even float64 reports a 1e-2 mismatch from truncation alone.
      </p>
      <GoesWrong
        title="A gradient check that fails for the wrong reason"
        symptom={<>The check reports a mismatch of about 1e-3 on a backward that is correct, or it passes a wrong one because the step was so small that the noise was larger than the bug.</>}
        cause={<>The check ran in float32 with a step like 1e-6. Rounding noise (about 6e-8 relative) divided by the step swamps the difference between the two losses. At the other end, a step of 1e-1 leaves a large truncation error. In both cases the number you compare is not the derivative.</>}
        fix={<>Run the check in float64, use a step near 1e-5 to 1e-6, and compare relative errors. If float64 passes and float32 fails, the backward is right. If float64 sits at a plateau near 1e-2 for every step in the valley, the backward is wrong.</>}
      />
      <p>
        PyTorch packages the recipe as <code>torch.autograd.gradcheck</code>. Before you use it on a custom <code>torch.autograd.Function</code>, recall its shape: <code>forward</code> computes the output and saves what the backward needs, and <code>backward</code> receives <code>G = dL/dY</code> and must return one gradient per input, each with the shape of that input. The block below writes <code>y = x @ W.T</code> by hand using this lesson's formulas, checks it, then plants the transposed-weight bug from the previous section.
      </p>
      <Code lang="python" file="gradcheck_custom.py">{String.raw`
import torch

torch.manual_seed(0)

class MyLinear(torch.autograd.Function):
    """y = x @ W.T with a hand-written backward."""
    @staticmethod
    def forward(ctx, x, W):
        ctx.save_for_backward(x, W)
        return x @ W.T

    @staticmethod
    def backward(ctx, G):                 # G = dL/dY, (B, out)
        x, W = ctx.saved_tensors
        return G @ W, G.T @ x             # (B, in), (out, in)

class MyLinearBug(MyLinear):
    @staticmethod
    def backward(ctx, G):
        x, W = ctx.saved_tensors
        return G @ W, x.T @ G             # transposed weight gradient: (in, out)

def check(fn, B, nin, nout):
    x = torch.randn(B, nin, dtype=torch.float64, requires_grad=True)
    W = torch.randn(nout, nin, dtype=torch.float64, requires_grad=True)
    try:
        ok = torch.autograd.gradcheck(fn.apply, (x, W))
        return f"passes: {ok}"
    except Exception as e:
        return "fails: " + str(e).strip().splitlines()[0][:90]

print("correct, (5, 7, 3):", check(MyLinear, 5, 7, 3))
print("bug,     (5, 7, 3):", check(MyLinearBug, 5, 7, 3))
print("bug,     (5, 4, 4):", check(MyLinearBug, 5, 4, 4))
# prints: correct, (5, 7, 3): passes: True
# prints: bug,     (5, 7, 3): fails: Function MyLinearBugBackward returned an invalid gradient at index 1 - got [7, 3] but expe
# prints: bug,     (5, 4, 4): fails: Jacobian mismatch for output 0 with respect to input 1,
`}</Code>
      <p>
        On the non-square layer PyTorch catches the bug before the numbers even matter, with a shape error. On the square layer the shapes agree, and only the numerical check catches it: "Jacobian mismatch". That is the case a shape check alone cannot cover. Kinks are the known exceptions: at a ReLU corner or an absolute value at 0 the two sides of the central difference have different slopes, so a correct gradient can fail the check, and dropout changes the function on every call, so fix its mask or turn it off while checking.
      </p>
      <InTheWild title="gradcheck for a custom autograd.Function" field="Deep learning">
        <p>
          The PyTorch notes on extending autograd list <code>torch.autograd.gradcheck</code> as the recommended last step after writing a custom <code>Function</code>: it compares the Jacobian your <code>backward</code> implies with a numerical Jacobian from finite differences. The documented defaults are <code>eps=1e-6</code>, <code>atol=1e-5</code> and <code>rtol=1e-3</code>, and the docs state that they are designed for double-precision inputs and will likely fail for lower precision such as <code>FloatTensor</code>. That is the float32 lab above, written into the library.
        </p>
      </InTheWild>
      <FurtherReading
        items={[
          { title: 'The Matrix Calculus You Need For Deep Learning (Terence Parr and Jeremy Howard, 2018)', href: 'https://arxiv.org/abs/1802.01528', why: 'Builds Jacobians and the chain rule from scratch with explicit shapes; a good second source on this lesson and the next.' },
          { title: 'PyTorch docs: torch.autograd.gradcheck', href: 'https://docs.pytorch.org/docs/stable/generated/torch.autograd.gradcheck.gradcheck.html', why: 'The exact meaning of eps, atol and rtol, and why double precision is expected.' },
          { title: 'PyTorch notes: Extending PyTorch', href: 'https://docs.pytorch.org/docs/stable/notes/extending.html', why: 'How to write a custom Function with a hand-coded backward, ending with the recommendation to run gradcheck.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>Write the shape of every gradient next to its formula, and test hand-written backward code on a layer with distinct sizes (for example batch 5, in 7, out 3), asserting <code>W.grad.shape == W.shape</code>. Then run <code>gradcheck</code> in float64 with its default step near 1e-6, and never read a float32 gradient check as evidence either way.</p>
      </Note>
      <Checks>
        <Check q="A linear layer maps 512 inputs to 128 outputs, and the loss is a scalar. Give the shapes of the weight gradient and of the input gradient, and say which of them is built from the transpose of W.">
          <p>
            W is 128×512, so the weight gradient is also 128×512: it is <M>{String.raw`\mathbf{g}\mathbf{x}^\top`}</M> with g of length 128 and x of length 512, (128×1)(1×512). The input gradient has the shape of x, length 512, and it is <M>{String.raw`W^\top\mathbf{g}`}</M>, (512×128)(128×1). So the input gradient uses the transpose of W. With a batch of B rows the same two are <code>G.T @ X</code> of shape (128, 512) and <code>G @ W</code> of shape (B, 512), where G is (B, 128).
          </p>
        </Check>
        <Check q="For a single example, why must the weight gradient of a linear layer have rank 1, and what happens to its rank when you sum over a batch of 32?">
          <p>
            The gradient is <M>{String.raw`\mathbf{g}\mathbf{x}^\top`}</M>, so row i is <M>{String.raw`g_i`}</M> times the same row <M>{String.raw`\mathbf{x}^\top`}</M>: every row is a multiple of one row, which is rank 1. A batch gives <M>{String.raw`\sum_b\mathbf{g}_b\mathbf{x}_b^\top`}</M>, a sum of 32 rank-1 matrices, so the rank is at most 32 and at most min(out, in). In the 2×2 example, two examples gave <M>{String.raw`\begin{bmatrix}2.5 & 1.5\\ 1 & -5\end{bmatrix}`}</M> with determinant -14, rank 2. A mean loss only rescales each term by 1/32 and does not change the rank.
          </p>
        </Check>
        <Check q="Your backprop gradient and a finite-difference gradient agree to 1e-2 but not 1e-8. List two different causes, one from the finite differences and one from the function, and say how you would tell them apart.">
          <p>
            From the finite differences: the step is too large (truncation) or the arithmetic is float32 (noise). From the function: a real bug of about 1% size, or a kink such as a ReLU corner where the central difference straddles two slopes. To tell them apart, sweep h in float64. If the error moves with h, falling like h² on the way down and rising again from noise, it is the finite differences, and the minimum of the valley is the real agreement. If the error sits on a flat floor near 1e-2 for every h in the valley, the gradient is wrong. If it is flat only for inputs near a kink, move the test point away from the corner.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
