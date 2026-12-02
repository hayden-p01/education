import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { DepthBound } from '../widgets/a3/DepthBound'
import { NormEllipse } from '../widgets/a3/NormEllipse'
import { PowerStep } from '../widgets/a3/PowerStep'
import '../styles/a3.css'

const row = (paper: ReactNode, lesson: ReactNode, meaning: ReactNode): [ReactNode, ReactNode, ReactNode] => [paper, lesson, meaning]

export default function A3MatrixNorms() {
  return (
    <div className="a3">
      <Refresher>
        <p>
          From <Link to="/course/12a-svd#every-matrix-is-rotate-stretch-rotate">lesson 12A</Link>: the SVD <M>{String.raw`A = U \Sigma V^\top`}</M> turns the unit circle into an ellipse whose semi-axes are the singular values <M>{String.raw`\sigma_i`}</M>, and <Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link> reads <M>{String.raw`\sigma_1 / \sigma_n`}</M> as the condition number. From <Link to="/advanced/why-spectral-and-svd#the-spectral-theorem-maximize-deflate-repeat">lesson A2</Link>: the Rayleigh quotient of a symmetric matrix peaks at its top eigenvalue. From <Link to="/course/10b-eigenvalues-in-action#powers-and-dynamics">lesson 10B</Link>: multiplying a vector by a matrix again and again, and rescaling, finds the top eigenvector (power iteration). It returns here for the top singular value.
        </p>
      </Refresher>

      <p>
        A GAN discriminator is a stack of layers, and each layer is a matrix. If you nudge the input image slightly, how much can the output score move? The answer is a property of the matrices, and it is one number per matrix: the most any input direction can be stretched. This lesson puts that number next to the other common ways to measure a matrix, shows why it bounds a whole network, and then shows how GAN training keeps it near 1 without computing a full SVD at every step. By the end you can read Miyato et al.'s spectral normalization paper, and you will know why a certified-robustness claim based on the wrong matrix is wrong.
      </p>

      <H3>Measuring a matrix</H3>
      <p>
        A vector has one obvious size, its length. A matrix does not, because it is a table of numbers and also a machine that moves vectors, and different questions ask about different sizes. A <b>matrix norm</b> is any function <M>{String.raw`\lVert A \rVert`}</M> that behaves like a length: it is zero only for the zero matrix, it scales as <M>{String.raw`\lVert cA \rVert = \lvert c \rvert \lVert A \rVert`}</M>, and it obeys the triangle inequality. Several such functions are in everyday use. We write them with a subscript so that a bare double bar is never ambiguous for a matrix.
      </p>
      <p>Take one small matrix and compute everything by hand:</p>
      <Math>{String.raw`A = \begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}, \qquad A^\top A = \begin{bmatrix} 1 & 2 \\ 2 & 5 \end{bmatrix}`}</Math>
      <p>
        The matrix <M>{String.raw`A^\top A`}</M> has trace 6 and determinant 1, so its eigenvalues satisfy <M>{String.raw`\lambda^2 - 6\lambda + 1 = 0`}</M>, which gives <M>{String.raw`\lambda = 3 \pm 2\sqrt{2}`}</M>, about 5.83 and 0.17. The singular values are the square roots: <M>{String.raw`\sigma_1 = 1 + \sqrt{2} \approx 2.414`}</M> and <M>{String.raw`\sigma_2 = \sqrt{2} - 1 \approx 0.414`}</M>. Now read off the norms.
      </p>
      <p>
        The <Term id="frobenius-norm">Frobenius norm</Term> treats the matrix as one long vector of entries: <M>{String.raw`\lVert A \rVert_F = \sqrt{1 + 4 + 0 + 1} = \sqrt{6} \approx 2.449`}</M>. It also equals <M>{String.raw`\sqrt{\sigma_1^2 + \sigma_2^2} = \sqrt{5.83 + 0.17}`}</M>, the same number, because the trace of <M>{String.raw`A^\top A`}</M> is both the sum of its diagonal (the squared entries) and the sum of its eigenvalues. This is the norm that weight decay penalizes. The <Term id="spectral-norm">spectral norm</Term> is the largest singular value, <M>{String.raw`\lVert A \rVert_2 = \sigma_1 \approx 2.414`}</M>, the longest semi-axis of the ellipse. The <Term id="nuclear-norm">nuclear norm</Term> adds the singular values, <M>{String.raw`\lVert A \rVert_* = \sigma_1 + \sigma_2 = 2\sqrt{2} \approx 2.828`}</M>. Finally the <Term id="induced-matrix-norm">induced norms</Term> for the 1-norm and the infinity-norm of vectors need no SVD: <M>{String.raw`\lVert A \rVert_1`}</M> is the largest absolute column sum (columns sum to 1 and 3, so 3) and <M>{String.raw`\lVert A \rVert_\infty`}</M> the largest absolute row sum (3 and 1, so 3).
      </p>
      <Math>{String.raw`\lVert A \rVert_2 = \sigma_1 \;\le\; \lVert A \rVert_F = \sqrt{\textstyle\sum_i \sigma_i^{2}} \;\le\; \lVert A \rVert_* = \textstyle\sum_i \sigma_i \qquad (2.414 \le 2.449 \le 2.828)`}</Math>
      <p>
        The ordering is no accident. A sum of squares is at least its largest term, and a sum is at least the square root of the sum of squares. The gaps tell you how spread out the spectrum is. If one singular value dominates, all three are nearly equal. For a rank-one matrix they are exactly equal. For the identity of size <M>{String.raw`n`}</M>, <M>{String.raw`\lVert I \rVert_2 = 1`}</M> but <M>{String.raw`\lVert I \rVert_F = \sqrt{n}`}</M> and <M>{String.raw`\lVert I \rVert_* = n`}</M>: the Frobenius and nuclear norms grow with the number of directions even when no direction is stretched at all.
      </p>
      <NormEllipse />
      <p>
        Start with the hand example selected and the Euclidean circle. The dashed circle becomes the filled ellipse, the thick segment is its longest semi-axis (length <M>{String.raw`\sigma_1`}</M>) and the thinner one its shortest (<M>{String.raw`\sigma_2`}</M>). Switch the unit ball to the 1-norm diamond: the readout now reports the largest 1-norm stretch of any diamond corner, and it equals the largest column sum. Do the same for the infinity-norm square and the row sums. Then choose the rotation preset, where every singular value is 1, so the spectral norm is 1 but the Frobenius norm is <M>{String.raw`\sqrt 2`}</M>, and the rank-one preset, where all three singular-value norms coincide. Press Step to morph from the identity to the matrix.
      </p>
      <Table label="Which norm answers which question">
        <thead>
          <tr>
            <th>Norm</th>
            <th>In singular values</th>
            <th>Answers</th>
            <th>Cost</th>
            <th>Appears in</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Frobenius <M>{String.raw`\lVert A \rVert_F`}</M></td>
            <td><M>{String.raw`\sqrt{\sum \sigma_i^2}`}</M></td>
            <td>how big is the table of numbers</td>
            <td>one pass over the entries</td>
            <td>weight decay, error of a low-rank fit</td>
          </tr>
          <tr>
            <td>Spectral <M>{String.raw`\lVert A \rVert_2`}</M></td>
            <td><M>{String.raw`\sigma_1`}</M></td>
            <td>the most any input can be stretched</td>
            <td>power iteration, a few matrix-vector products</td>
            <td>Lipschitz bounds, spectral normalization, condition number</td>
          </tr>
          <tr>
            <td>Nuclear <M>{String.raw`\lVert A \rVert_*`}</M></td>
            <td><M>{String.raw`\sum \sigma_i`}</M></td>
            <td>how much rank, softly</td>
            <td>a full SVD</td>
            <td>low-rank matrix completion</td>
          </tr>
          <tr>
            <td>Induced 1 <M>{String.raw`\lVert A \rVert_1`}</M></td>
            <td>none (largest absolute column sum)</td>
            <td>worst stretch when lengths are sums of absolute values</td>
            <td>one pass over the entries</td>
            <td>error bounds in the 1-norm, sparse data</td>
          </tr>
          <tr>
            <td>Induced <M>{String.raw`\infty`}</M> <M>{String.raw`\lVert A \rVert_\infty`}</M></td>
            <td>none (largest absolute row sum)</td>
            <td>worst stretch when lengths are the largest entry</td>
            <td>one pass over the entries</td>
            <td>worst-case entry error, batched pixel perturbations</td>
          </tr>
        </tbody>
      </Table>
      <p>
        The nuclear norm deserves one more sentence, since it is the odd one. Rank is not a norm and cannot be minimized efficiently, but the sum of singular values is the closest convex function, so minimizing it pushes many singular values to zero. That is how low-rank matrix completion recovers a missing-entries table.
      </p>
      <Code lang="python" file="five_norms.py">{String.raw`import numpy as np

rng = np.random.default_rng(0)
A = rng.standard_normal((5, 3))                       # (5, 3)
s = np.linalg.svd(A, compute_uv=False)                # (3,) singular values, descending
print("A", A.shape, "singular values", s.round(3))

def five(M, sv):
    return {
        "spectral": (np.linalg.norm(M, 2), sv[0]),
        "fro":      (np.linalg.norm(M, "fro"), np.sqrt((sv**2).sum())),
        "nuclear":  (np.linalg.norm(M, "nuc"), sv.sum()),
        "1 (col)":  (np.linalg.norm(M, 1), np.abs(M).sum(axis=0).max()),
        "inf (row)": (np.linalg.norm(M, np.inf), np.abs(M).sum(axis=1).max()),
    }

for name, M in [("random 5x3", A),
                ("orthogonal 3x3", np.linalg.qr(rng.standard_normal((3, 3)))[0]),
                ("rank one 3x3", np.outer([1.0, 2, 3], [1.0, 1, 1]))]:
    sv = np.linalg.svd(M, compute_uv=False)
    print(f"\n{name}: singular values {sv.round(3)}")
    for k, (lib, rebuilt) in five(M, sv).items():
        print(f"  {k:10s} np.linalg.norm = {lib:7.3f}   rebuilt = {rebuilt:7.3f}")
    n2, nf, nn = np.linalg.norm(M, 2), np.linalg.norm(M, "fro"), np.linalg.norm(M, "nuc")
    print("  spectral <= fro <= nuclear:", bool(n2 <= nf + 1e-9 and nf <= nn + 1e-9))
# prints (abridged):
# A (5, 3) singular values [3.151 1.709 0.335]
# random 5x3:     spectral 3.151, fro 3.600, nuclear 5.195, 1 5.125, inf 3.790, ordering True
# orthogonal 3x3: spectral 1.000, fro 1.732, nuclear 3.000   (every singular value is 1)
# rank one 3x3:   spectral = fro = nuclear = 6.481`}</Code>

      <H3>The spectral norm is the largest stretch</H3>
      <p>
        Why is the spectral norm the one that bounds amplification? Because it is defined as exactly that: the largest ratio of output length to input length over every nonzero input,
      </p>
      <Math>{String.raw`\lVert A \rVert_2 = \max_{\mathbf{x} \ne \mathbf{0}} \frac{\lVert A\mathbf{x} \rVert}{\lVert \mathbf{x} \rVert} = \max_{\lVert \mathbf{x} \rVert = 1} \lVert A\mathbf{x} \rVert`}</Math>
      <p>
        and the longest vector on the ellipse is the longest image of a unit vector. Check it on the hand example. The unit vector <M>{String.raw`\mathbf{x} = (1, 1)^\top / \sqrt{2}`}</M> goes to <M>{String.raw`A\mathbf{x} = (3, 1)^\top/\sqrt{2}`}</M>, of length <M>{String.raw`\sqrt{10/2} \approx 2.236`}</M>, which is less than 2.414. The winning direction is <M>{String.raw`\mathbf{v}_1 \approx (0.383, 0.924)^\top`}</M>, the top right singular vector, and it goes to a vector of length 2.414. Equivalently, <M>{String.raw`\lVert A \rVert_2`}</M> is the smallest number <M>{String.raw`L`}</M> such that <M>{String.raw`\lVert A\mathbf{x} \rVert \le L \lVert \mathbf{x} \rVert`}</M> for every <M>{String.raw`\mathbf{x}`}</M>.
      </p>
      <h4>Derivation: the spectral norm equals the top singular value</h4>
      <Math>{String.raw`\lVert A\mathbf{x} \rVert = \lVert U \Sigma V^\top \mathbf{x} \rVert = \lVert \Sigma V^\top \mathbf{x} \rVert = \lVert \Sigma \mathbf{y} \rVert, \qquad \mathbf{y} = V^\top \mathbf{x}, \quad \lVert \mathbf{y} \rVert = \lVert \mathbf{x} \rVert`}</Math>
      <p>Multiplying by the orthogonal matrix <M>{String.raw`U`}</M> does not change a length, and <M>{String.raw`\mathbf{y} = V^\top \mathbf{x}`}</M> is the same vector in rotated coordinates, so it has the same length as <M>{String.raw`\mathbf{x}`}</M>.</p>
      <Math>{String.raw`\lVert \Sigma \mathbf{y} \rVert^{2} = \sum_i \sigma_i^{2} y_i^{2} \;\le\; \sigma_1^{2} \sum_i y_i^{2} = \sigma_1^{2} \lVert \mathbf{y} \rVert^{2}`}</Math>
      <p>Every term gets multiplied by at most the largest <M>{String.raw`\sigma_i^2`}</M>, so no input is stretched by more than <M>{String.raw`\sigma_1`}</M>.</p>
      <Math>{String.raw`\mathbf{y} = \mathbf{e}_1 \;\Rightarrow\; \lVert \Sigma \mathbf{y} \rVert = \sigma_1, \quad \text{that is } \mathbf{x} = \mathbf{v}_1`}</Math>
      <p>The bound is reached when all the weight sits on the first coordinate. Insight: rotate so the stretches line up with the axes, and then the biggest axis wins. The same argument shows that <M>{String.raw`\lVert A\mathbf{x} \rVert^{2} = \mathbf{x}^\top A^\top A \mathbf{x}`}</M> is a Rayleigh quotient of <M>{String.raw`A^\top A`}</M>, so <M>{String.raw`\lVert A \rVert_2 = \sqrt{\lambda_{\max}(A^\top A)}`}</M>, which is how we computed it by hand above.</p>
      <p>
        <b>Result.</b> The spectral norm is submultiplicative, <M>{String.raw`\lVert AB \rVert_2 \le \lVert A \rVert_2 \lVert B \rVert_2`}</M>, and so is every induced norm. <b>Intuition.</b> <M>{String.raw`B`}</M> stretches any vector by at most <M>{String.raw`\lVert B \rVert_2`}</M>, and then <M>{String.raw`A`}</M> stretches the result by at most <Term id="submultiplicative">its own</Term> factor, so the two factors multiply. Equality needs the top output direction of <M>{String.raw`B`}</M> to be the top input direction of <M>{String.raw`A`}</M>. Frobenius is also submultiplicative, but it is a poor measure of stretch because it sums every direction.
      </p>
      <Math>{String.raw`\lVert A \rVert_2 = \max_{\lVert \mathbf{x} \rVert = 1} \lVert A\mathbf{x} \rVert = \sigma_1(A) = \sqrt{\lambda_{\max}(A^\top A)}`}</Math>

      <H3>Lipschitz bounds for networks</H3>
      <p>
        A function <M>{String.raw`f`}</M> is <Term id="lipschitz-constant">Lipschitz</Term> with constant <M>{String.raw`L`}</M> if <M>{String.raw`\lVert f(\mathbf{x}) - f(\mathbf{z}) \rVert \le L \lVert \mathbf{x} - \mathbf{z} \rVert`}</M> for all inputs. In words: a perturbation of size <M>{String.raw`\delta`}</M> at the input moves the output by at most <M>{String.raw`L\delta`}</M>. For one linear layer <M>{String.raw`\mathbf{x} \mapsto W\mathbf{x}`}</M> the best constant is exactly <M>{String.raw`\lVert W \rVert_2`}</M>, from the last section. Common activations, ReLU among them, never stretch a difference (they are 1-Lipschitz), so they cost nothing in the bound. Chaining the layers with submultiplicativity gives
      </p>
      <Math>{String.raw`\lVert f(\mathbf{x}) - f(\mathbf{z}) \rVert \;\le\; \Big(\prod_{\ell=1}^{L} \lVert W_\ell \rVert_2\Big) \lVert \mathbf{x} - \mathbf{z} \rVert, \qquad f = W_L\, \phi(\cdots \phi(W_1 \mathbf{x}))`}</Math>
      <p>
        This is a safe upper bound, and it is usually a loose one. The smallest possible example shows why. Take two layers <M>{String.raw`W_1 = \operatorname{diag}(2, 0.5)`}</M> and <M>{String.raw`W_2 = \operatorname{diag}(0.5, 2)`}</M>. Each has spectral norm 2, so the product bound is 4. But the combined map is <M>{String.raw`W_2 W_1 = I`}</M>, which stretches nothing: its true constant is 1. Layer 1 stretches the first axis and layer 2 stretches the second, so the worst direction of one is the best-behaved direction of the other. In a real network there are two more effects. A ReLU zeroes about half the coordinates, which removes part of the stretch, and in high dimension the top directions of independent layers are almost unrelated. With 10 layers each of norm 2, the bound is <M>{String.raw`2^{10} = 1024`}</M>, and the measured amplification can be a small fraction of it.
      </p>
      <DepthBound />
      <p>
        Leave the layers random and press Step, which sweeps the per-layer norm. The bound line moves with the sweep, and so does the measured line, because a ReLU network is positively homogeneous: scaling every layer by <M>{String.raw`c`}</M> scales the output by <M>{String.raw`c^L`}</M> and leaves the ratio between the lines unchanged. Read the ratio in the second readout line and drag the depth marker: the gap grows with every layer, from 1 at depth 1 to a factor of hundreds at depth 8. Now switch to orthogonal layers, which have all singular values equal to 1, and the worst direction survives much longer. Finally pick layers that share a top direction and the measured line sits on the bound, which is the one case where the product is tight. The dashed line is the stretch of a random direction, which is what a typical perturbation sees, and it is lower still.
      </p>
      <Code lang="python" file="lipschitz_bound.py">{String.raw`import torch
import torch.nn.functional as F

torch.manual_seed(0)

# Part 1: product of spectral norms versus measured amplification, 6 linear+ReLU layers
dims = [64] * 7
Ws = [torch.randn(dims[i + 1], dims[i]) / dims[i] ** 0.5 * 1.5 for i in range(6)]   # (64, 64) each
norms = [torch.linalg.matrix_norm(W, 2).item() for W in Ws]
print("layer spectral norms:", [round(n, 2) for n in norms])
print("product bound:", round(float(torch.tensor(norms).prod()), 1))

def f(x):                                              # x: (64,)
    for W in Ws[:-1]:
        x = torch.relu(W @ x)
    return Ws[-1] @ x

worst = 0.0
for _ in range(2000):                                  # random input, random small perturbation
    x = torch.randn(64)
    d = torch.randn(64) * 1e-3
    worst = max(worst, ((f(x + d) - f(x)).norm() / d.norm()).item())
print("largest ratio over random inputs and directions:", round(worst, 1))

x = torch.randn(64, requires_grad=True)                # worst direction at one input = top singular value of the Jacobian
J = torch.autograd.functional.jacobian(f, x)           # (64, 64)
print("Jacobian", tuple(J.shape), "spectral norm at this x:", round(torch.linalg.matrix_norm(J, 2).item(), 1))

# Part 2: the norm of a reshaped conv kernel is not the layer's norm
conv_w = torch.randn(8, 3, 3, 3)                       # (out, in, kh, kw)
reshaped = conv_w.reshape(8, -1)                       # (8, 27)
print("\nreshaped kernel norm:", round(torch.linalg.matrix_norm(reshaped, 2).item(), 3))

def A(x):  return F.conv2d(x, conv_w, padding=1)                         # the real linear map, on 3 x 16 x 16 images
def At(y): return F.conv_transpose2d(y, conv_w, padding=1)               # its transpose
u = torch.randn(1, 8, 16, 16)
for _ in range(100):                                   # power iteration with the layer's own forward and transpose
    v = At(u); v = v / v.norm()
    u = A(v);  sigma = u.norm(); u = u / sigma
print("true norm of the conv layer (16x16 input, padding 1):", round(sigma.item(), 3))
print("operator size as a matrix:", (8 * 16 * 16, 3 * 16 * 16))
# prints:
# layer spectral norms: [2.83, 2.89, 3.01, 2.92, 2.93, 2.9]
# product bound: 613.6
# largest ratio over random inputs and directions: 4.8
# Jacobian (64, 64) spectral norm at this x: 11.1
# reshaped kernel norm: 7.182
# true norm of the conv layer (16x16 input, padding 1): 13.685`}</Code>
      <p>
        The code shows the same picture for six 64 by 64 layers, each with spectral norm near 2.9. The product is 614, a random perturbation was amplified by at most about 5, and the worst direction at one input (the top singular value of the Jacobian there) was 11. A Lipschitz bound is a guarantee for the worst case over all inputs, so it can only be an upper bound, and what you see on data is smaller. That is still worth having: a small bound gives robustness to input noise, keeps gradients from exploding (the story of <Link to="/course/10b-eigenvalues-in-action#powers-and-dynamics">lesson 10B</Link>), and, for a GAN discriminator, gives a well-behaved training signal.
      </p>
      <GoesWrong
        title="The spectral norm of a reshaped convolution kernel is not the layer norm"
        symptom="A model with spectral norm 1 on every layer still amplifies input perturbations by a large factor, or a certified robustness radius turns out to be wrong."
        cause={<>The kernel of shape <code>(out, in, kh, kw)</code> was reshaped to a 2D matrix and its norm taken. The layer is a much larger structured matrix, with spatial sharing, stride and padding, whose norm is different. In the code above the reshaped kernel gave 7.18 while the real operator on 16 by 16 images has norm 13.7.</>}
        fix="Compute the norm of the actual linear map by power iteration with the layer's own forward and transposed-convolution functions, as in the second half of lipschitz_bound.py, and measure real amplification on data. Treat the reshaped norm as a cheap heuristic, not a bound."
      />

      <H3>Spectral normalization and power iteration</H3>
      <p>
        If the bound is a product of per-layer norms, you can control it by controlling each layer. <Term id="spectral-normalization">Spectral normalization</Term> does that by replacing every weight <M>{String.raw`W`}</M> with <M>{String.raw`\bar{W} = W / \sigma_1(W)`}</M> in the forward pass. Each layer then has spectral norm exactly 1, and with 1-Lipschitz activations the whole network has Lipschitz constant at most 1. The weights <M>{String.raw`W`}</M> are still what the optimizer updates, and the division is part of the computation that gets differentiated.
      </p>
      <p>
        The obstacle is cost. A full SVD of every layer at every training step is far more expensive than the layer's own forward pass. But we only need <M>{String.raw`\sigma_1`}</M>, and the power iteration of lesson 10B finds the top direction from a few matrix-vector products. For a rectangular <M>{String.raw`W`}</M> apply it to <M>{String.raw`W^\top W`}</M>, one round being
      </p>
      <Math>{String.raw`\mathbf{v} \leftarrow \frac{W^\top \mathbf{u}}{\lVert W^\top \mathbf{u} \rVert}, \qquad \mathbf{u} \leftarrow \frac{W\mathbf{v}}{\lVert W\mathbf{v} \rVert}, \qquad \sigma_1(W) \approx \mathbf{u}^\top W \mathbf{v}`}</Math>
      <p>
        Work it by hand on <M>{String.raw`A = \begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}`}</M>, starting from <M>{String.raw`\mathbf{u} = (1, 0)^\top`}</M>. First <M>{String.raw`A^\top \mathbf{u} = (1, 2)^\top`}</M>, so <M>{String.raw`\mathbf{v} = (0.447, 0.894)^\top`}</M>. Then <M>{String.raw`A\mathbf{v} = (2.236, 0.894)^\top`}</M>, of length 2.408, so <M>{String.raw`\mathbf{u} = (0.928, 0.371)^\top`}</M> and the estimate <M>{String.raw`\mathbf{u}^\top A \mathbf{v} = 2.408`}</M> (the true value is 2.414). A second round gives <M>{String.raw`\mathbf{v} = (0.385, 0.923)^\top`}</M> and 2.4142, correct to four digits. The cost per layer is two matrix-vector products, a small fraction of the layer's forward pass on a whole batch.
      </p>
      <p>
        Better still, we do not need to converge within one training step. The weights change only slightly per step, so the top singular vectors barely move. Keep <M>{String.raw`\mathbf{u}`}</M> from the previous step and do one round on the new weights.
      </p>
      <h4>Derivation: why one persistent power step is enough</h4>
      <Math>{String.raw`\mathbf{u}_{\text{new}} \;\propto\; W W^\top \mathbf{u}_{\text{old}}, \qquad W W^\top = \sum_i \sigma_i^{2}\, \mathbf{u}_i \mathbf{u}_i^\top`}</Math>
      <p>One round of the iteration multiplies <M>{String.raw`\mathbf{u}`}</M> by <M>{String.raw`W W^\top`}</M>, which is the symmetric matrix whose eigenvectors are the left singular vectors, with eigenvalues <M>{String.raw`\sigma_i^2`}</M>.</p>
      <Math>{String.raw`\mathbf{u}_{\text{old}} = \sum_i a_i \mathbf{u}_i \;\Rightarrow\; W W^\top \mathbf{u}_{\text{old}} = \sum_i \sigma_i^{2} a_i \mathbf{u}_i, \qquad \frac{\text{weight on } \mathbf{u}_2}{\text{weight on } \mathbf{u}_1} \;\text{shrinks by}\; \Big(\frac{\sigma_2}{\sigma_1}\Big)^{2}`}</Math>
      <p>Each round multiplies the component along <M>{String.raw`\mathbf{u}_i`}</M> by <M>{String.raw`\sigma_i^2`}</M>, so the unwanted directions lose ground against the top one by the factor <M>{String.raw`(\sigma_2/\sigma_1)^2`}</M>. On the hand example that factor is <M>{String.raw`0.17/5.83 \approx 0.03`}</M>, which is why the second round above was already exact to four digits.</p>
      <Math>{String.raw`\text{error after } t \text{ rounds} \;\approx\; \Big(\frac{\sigma_2}{\sigma_1}\Big)^{2t} \,(\text{start error}) \;+\; (\text{how far the singular vectors moved})`}</Math>
      <p>After an optimizer step the true <M>{String.raw`\mathbf{u}_1`}</M> moves only a little, so the start error is small, and one round shrinks it again. In steady state the error is the small lag of the singular vectors behind the weights. Insight: the iteration is amortized across training, so thousands of cheap steps do the work of one expensive solve.</p>
      <PowerStep />
      <p>
        The weights here start with <M>{String.raw`\sigma_1 = 3`}</M> and <M>{String.raw`\sigma_2 = 2.2`}</M> and drift by noise plus growth along the top direction, so <M>{String.raw`\sigma_1`}</M> climbs past 5. With the default settings (one round per step, vector kept) the estimate sits on the true curve from the first few steps. Tick the restart box and the estimate jumps around and mostly underestimates. Raise the rounds per step to 5 with the restart on, and it improves but remains noisy. Press Step to walk through training.
      </p>
      <Code lang="python" file="spectral_norm_layer.py">{String.raw`import torch
from torch import nn
from torch.nn.utils.parametrizations import spectral_norm

torch.manual_seed(0)
W = torch.randn(256, 512)                              # (out, in)
u = torch.nn.functional.normalize(torch.randn(256), dim=0)   # (256,), left vector
true = torch.linalg.matrix_norm(W, 2)
print("W", tuple(W.shape), "u", tuple(u.shape), "true sigma_1 =", round(true.item(), 3))

for steps in (1, 5, 50):
    uu = u.clone()
    for _ in range(steps):
        v = torch.nn.functional.normalize(W.T @ uu, dim=0)   # (512,)
        uu = torch.nn.functional.normalize(W @ v, dim=0)     # (256,)
    sigma = uu @ W @ v                                       # scalar: u^T W v
    print(f"{steps:2d} power steps: sigma estimate = {sigma.item():.3f}  (v {tuple(v.shape)})")

W_bar = W / true
print("after dividing by sigma_1, norm =", round(torch.linalg.matrix_norm(W_bar, 2).item(), 4))

# the built-in: keeps u and v as buffers and does one power round per forward in train mode
lin = spectral_norm(nn.Linear(512, 256))
print("buffers:", [n for n, _ in lin.named_buffers()])
for step in range(1, 4):
    lin(torch.randn(8, 512))                                  # each call in train mode = one power round
    print(f"forward {step}: norm of effective weight =",
          round(torch.linalg.matrix_norm(lin.weight, 2).item(), 4))
lin.eval()
print("eval mode (no more updates): norm =", round(torch.linalg.matrix_norm(lin.weight, 2).item(), 4))
# prints:
# W (256, 512) u (256,) true sigma_1 = 38.217
#  1 power steps: sigma estimate = 26.985  (v (512,))
#  5 power steps: sigma estimate = 34.680
# 50 power steps: sigma estimate = 37.940
# after dividing by sigma_1, norm = 1.0
# buffers: ['parametrizations.weight.0._u', 'parametrizations.weight.0._v']
# forward 1: norm of effective weight = 1.0335 (then 1.0272, 1.0217)`}</Code>
      <p>
        Two details in the output deserve attention. One round from a random start gave 26.99 against a true 38.22: a poor start badly underestimates, and dividing by an underestimate leaves the weights with a norm above 1. That is the point of the persistent vector. And the library's own layer, <code>torch.nn.utils.parametrizations.spectral_norm</code>, stores <code>u</code> and <code>v</code> as buffers and does <code>n_power_iterations=1</code> rounds on each forward pass in training mode, so its effective weight has norm 1.034 after the first forward pass and drifts toward 1 as the vectors settle. In eval mode it stops updating. Alternatives are weight clipping, which crushes capacity, and a gradient penalty, which adds a second backward pass. Spectral normalization is cheap and constrains every layer directly.
      </p>
      <GoesWrong
        title="Fresh random vector every step"
        symptom="The normalized weights show a noisy scale, so the effective Lipschitz constant jitters from step to step, and with one iteration the discriminator trains badly."
        cause={<>The power vector <M>{String.raw`\mathbf{u}`}</M> was re-initialized each step, so one round from a random start underestimates <M>{String.raw`\sigma_1`}</M>, and the layer is divided by too small a number.</>}
        fix="Store u as a buffer and update it in place (the library layer does this for you), and compare the estimate with an exact SVD every few hundred steps to catch drift."
      />
      <InTheWild title="Spectral normalization in GAN discriminators" field="Generative models">
        <p>
          Miyato et al. (2018, ICLR) normalize every layer of a GAN discriminator by its spectral norm, estimated with one power iteration per update, to stabilize training without the cost of a gradient penalty. Their Fig. 9 tracks the real spectral norms of the seven convolutional layers during CIFAR-10 training: with spectral normalization the norms stay close to 1, within about 0.05 for the most part, even though only one round of power iteration was used. Their Fig. 10 reports that the extra computation is small next to the forward and backward passes. The idea carries to Lipschitz-constrained networks for robustness and to Wasserstein-style objectives, and PyTorch ships it as a one-line wrapper.
        </p>
      </InTheWild>

      <ReadingPaper
        paper="Miyato, Kataoka, Koyama and Yoshida, Spectral Normalization for Generative Adversarial Networks (ICLR 2018)"
        href="https://arxiv.org/abs/1802.05957"
        read={[
          'Section 1, the introduction: the problem (an unstable discriminator) and the bulleted list of benefits.',
          'Section 2.1, equations (6) to (8): the spectral norm, the product bound on the Lipschitz constant, and the normalized weight.',
          'Section 2.2 and Appendix A: the power-iteration approximation, equations (18) and (19), and Algorithm 1 with equations (20) to (22).',
          'Section 4.1.1 with Figures 3 and 10, and Figure 9 in the appendix: the spread of singular values, the computation time, and the layer norms staying near 1.',
        ]}
        skip={[
          'Section 2.3, the gradient analysis, on a first pass. It explains how the normalization changes the gradient, and you can use the method without it.',
          'Section 3 and Appendix D, the comparisons with weight normalization, weight clipping and gradient penalty, until you want the arguments against each.',
          'Appendices B and C: architectures, hyperparameters and extra sample images.',
          'Appendices E and F, the reparametrization and the general normalization gradient: extensions.',
        ]}
        notation={[
          row(<M>{String.raw`W,\ \sigma(W)`}</M>, <M>{String.raw`W,\ \sigma_1(W)`}</M>, 'a weight matrix and its largest singular value (equation (6))'),
          row(<M>{String.raw`\bar{W}_{SN}(W)`}</M>, <M>{String.raw`\bar{W}`}</M>, 'the spectrally normalized weight W / σ(W), equation (8)'),
          row(<M>{String.raw`\tilde{\mathbf{u}},\ \tilde{\mathbf{v}}`}</M>, <M>{String.raw`\mathbf{u},\ \mathbf{v}`}</M>, 'the stored left and right power-iteration vectors, equations (18) to (21)'),
          row(<M>{String.raw`\lVert f \rVert_{\mathrm{Lip}}`}</M>, <M>L</M>, 'the Lipschitz constant of f, bounded in equation (7)'),
          row(<M>{String.raw`a_l`}</M>, <M>{String.raw`\phi`}</M>, 'the activation function, assumed 1-Lipschitz'),
        ]}
        keyFigure={
          <p>
            Equations (18) and (19) with Algorithm 1 in Appendix A. Equation (18) is our one round, the pair of updates <M>{String.raw`\mathbf{v} \leftarrow W^\top \mathbf{u} / \lVert W^\top \mathbf{u} \rVert`}</M> and <M>{String.raw`\mathbf{u} \leftarrow W\mathbf{v} / \lVert W\mathbf{v} \rVert`}</M>, and equation (19) is <M>{String.raw`\sigma(W) \approx \mathbf{u}^\top W \mathbf{v}`}</M>. Look for how the vectors are carried over between training steps and the sentence that one round was enough in practice. Footnote 3 in Section 4 says convolution kernels are treated as a 2D matrix of shape d_out by (d_in h w), the very shortcut that the failure box above warns about, and says the difference from the true operator norm is a constant that depends on stride and padding.
          </p>
        }
        claims={[
          ['Normalizing each layer by its spectral norm makes the discriminator Lipschitz-bounded with only one hyperparameter, and costs little.', 'The bound is equation (7); Fig. 10 compares computation time per 100 updates, and the text says the power-iteration cost is negligible next to forward and backward passes on CIFAR-10.'],
          ['Spectral normalization gives equal or better sample quality than weight clipping, weight normalization, orthonormal regularization and gradient penalty (WGAN-GP).', 'Inception scores and FIDs on CIFAR-10 and STL-10 across hyperparameter settings (Figs. 1 and 2), plus ImageNet results at 128 by 128 (Section 4.2). The paper reports no separate ablation over the number of power iterations; the one-round claim rests on the experiments and the remark in Appendix A.'],
          ['It keeps layers from collapsing onto a few directions.', 'Fig. 3 shows squared singular values for weight clipping, weight normalization and spectral normalization: the first two concentrate on a few components, spectral normalization is spread more broadly.'],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'Spectral Normalization for Generative Adversarial Networks (Miyato et al., ICLR 2018)', href: 'https://arxiv.org/abs/1802.05957', why: 'The method section and Appendix A fit in two pages, and you now have the map to read them.' },
          { title: 'torch.nn.utils.parametrizations.spectral_norm (PyTorch documentation)', href: 'https://docs.pytorch.org/docs/stable/generated/torch.nn.utils.parametrizations.spectral_norm.html', why: 'The exact behaviour of the library layer: buffers, n_power_iterations, eval mode, and the 2D reshape of higher-rank weights.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          Use the Frobenius norm for weight decay and size summaries, and the spectral norm whenever the question is how much a layer can amplify a perturbation. To constrain a network, wrap layers with <code>torch.nn.utils.parametrizations.spectral_norm</code> (default one power round per forward pass) and keep the vector between steps. Treat the product of layer norms as a safe but loose bound, measure real amplification with a Jacobian or a perturbation test, and for convolutions get the norm from the layer's own forward and transposed functions, not from the reshaped kernel.
        </p>
      </Note>

      <Checks>
        <Check q="A matrix has singular values 3, 1 and 1. Give its spectral, Frobenius and nuclear norms, and say which one tells you the worst-case amplification of a perturbation.">
          <p>Spectral: 3. Frobenius: <M>{String.raw`\sqrt{9 + 1 + 1} = \sqrt{11} \approx 3.317`}</M>. Nuclear: <M>{String.raw`3 + 1 + 1 = 5`}</M>. They obey 3 &le; 3.317 &le; 5. The spectral norm answers the worst-case question: some input direction is stretched by exactly 3, and none by more.</p>
        </Check>
        <Check q="A 12-layer network has spectral norm 1.5 in every layer. What is the product bound, and give two reasons the true amplification on real inputs is much smaller.">
          <p>The bound is <M>{String.raw`1.5^{12} \approx 129.7`}</M>. It is loose because each layer's worst direction is not the next layer's worst direction (the example <M>{String.raw`\operatorname{diag}(2, 0.5)`}</M> followed by <M>{String.raw`\operatorname{diag}(0.5, 2)`}</M> has bound 4 and true constant 1), and because each ReLU zeroes roughly half the coordinates, which removes stretch. The bound also covers the worst input anywhere, while real inputs and real perturbations are not adversarial.</p>
        </Check>
        <Check q="Why does spectral normalization work with a single power iteration per training step, but fail if the vector is re-randomized each step?">
          <p>The weights change a little per step, so last step's <M>{String.raw`\mathbf{u}`}</M> is already close to the new top singular vector, and one more round shrinks the remaining error by about <M>{String.raw`(\sigma_2/\sigma_1)^2`}</M>. A fresh random vector has no such head start: one round from a random start gave 26.99 against a true 38.22 in the code above, an underestimate of nearly a third, so the layer is divided by too small a number and its real norm exceeds 1.</p>
        </Check>
      </Checks>
    </div>
  )
}
