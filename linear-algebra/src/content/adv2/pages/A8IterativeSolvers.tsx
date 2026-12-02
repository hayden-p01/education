import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { BlackBox } from '../widgets/a8/BlackBox'
import { PowerRace } from '../widgets/a8/PowerRace'
import { RitzValues } from '../widgets/a8/RitzValues'
import { SdVsCg } from '../widgets/a8/SdVsCg'
import '../styles/a8.css'

const row = (paper: ReactNode, lesson: ReactNode, meaning: ReactNode): [ReactNode, ReactNode, ReactNode] => [paper, lesson, meaning]

export default function A8IterativeSolvers() {
  return (
    <div className="a8">
      <Refresher>
        <p>
          From <Link to="/course/11-symmetric-matrices#quadratic-forms-ellipses-and-bowls">lesson 11</Link>: a symmetric matrix has real eigenvalues and orthogonal eigenvectors, and a positive definite one makes <M>{String.raw`\mathbf{x}^\top A\mathbf{x}`}</M> a bowl. From <Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link>: the condition number <M>{String.raw`\kappa`}</M> measures how much errors are amplified, and <Link to="/course/17-numerics#never-invert-explicitly">an explicit inverse is almost never the right tool</Link>. From <Link to="/course/10b-eigenvalues-in-action#powers-and-dynamics">lesson 10B</Link>: repeated multiplication by A pulls a vector toward the dominant eigenvector.
        </p>
      </Refresher>

      <p>
        Suppose the shelf-counting detector has 25 million weights. Its loss has a Hessian with 6×10¹⁴ entries, which would fill about 5 petabytes in float64, and you still want to know its largest eigenvalue, because that number says how sharp the minimum is. You can also ask the machine for one thing: given a vector v, return the Hessian times v. If a product with A is all you can compute, how far can you get on solving <M>{String.raw`A\mathbf{x}=\mathbf{b}`}</M> and on finding eigenvalues, and how fast?
      </p>

      <H3>When you can only multiply</H3>
      <p>
        A <Term id="matrix-free">matrix-free</Term> problem hands you a function <code>matvec(v)</code> that returns <M>{String.raw`A\mathbf{v}`}</M> and nothing else. No entries, no rows, no factorization. Three examples recur in practice: the Hessian of a network (a product costs about one extra gradient), a huge sparse system from a grid or a graph (a product costs one pass over the non-zeros, see <Link to="/advanced/sparse-and-schur#storing-and-multiplying-sparse-matrices">lesson A7</Link>), and an operator defined by a pipeline, such as blur, subsample, then compare. In all three the matrix is a procedure.
      </p>
      <h4>Worked by hand: a 2×2 black box</h4>
      <p>
        Take the hidden matrix <M>{String.raw`A = \begin{bmatrix}3&1\\1&2\end{bmatrix}`}</M> and the right-hand side <M>{String.raw`\mathbf{b} = (1, 0.5)`}</M>. You may multiply, so compute <M>{String.raw`A\mathbf{b} = (3.5, 2)`}</M> and then <M>{String.raw`A^2\mathbf{b} = A(3.5, 2) = (12.5, 7.5)`}</M>. Two vectors in the plane that are not parallel span the plane, so <M>{String.raw`A^2\mathbf{b}`}</M> is a combination of <M>{String.raw`A\mathbf{b}`}</M> and <M>{String.raw`\mathbf{b}`}</M>. Solving that small system gives <M>{String.raw`A^2\mathbf{b} = 5\,A\mathbf{b} - 5\,\mathbf{b}`}</M>. Multiply both sides by <M>{String.raw`A^{-1}`}</M> and rearrange:
      </p>
      <Math>{String.raw`A^{-1}\mathbf{b} = \mathbf{b} - \tfrac15 A\mathbf{b} = (1, 0.5) - (0.7, 0.4) = (0.3,\ 0.1)`}</Math>
      <p>
        Check: <M>{String.raw`A(0.3, 0.1) = (1, 0.5)`}</M>. We solved a linear system using two multiplies and never looked at an entry of A. The widget below does this live, and its other mode lets you probe the box with your own vectors. In an n-dimensional problem the same trick needs n multiplies, which is useless for n = 10⁷. The rest of the lesson is about getting a good answer after far fewer.
      </p>
      <BlackBox />
      <p>
        In Probe mode, sweep the direction of v and watch the pink arrow Av. The answers trace an ellipse. Av points along v at exactly two directions, the eigenvectors, and there the Rayleigh quotient <M>{String.raw`R(\mathbf{v}) = \mathbf{v}^\top A\mathbf{v}/\mathbf{v}^\top\mathbf{v}`}</M> equals an eigenvalue (<Link to="/course/11-symmetric-matrices#quadratic-forms-ellipses-and-bowls">lesson 11</Link>). The residual <M>{String.raw`\lVert A\mathbf{v}-R(\mathbf{v})\mathbf{v}\rVert`}</M> tells you how far you are from one, using nothing but products. In Chain mode, press Step and see the directions of <M>{String.raw`\mathbf{b}, A\mathbf{b}, A^2\mathbf{b}`}</M> swing toward the top eigenvector, which is power iteration, while the same vectors also solve the system.
      </p>
      <Note kind="question">
        <p>Everything you can compute from Av alone is built out of v, Av, A²v, and so on. What do you expect that to mean for how many multiplies a good answer needs?</p>
      </Note>
      <p>
        That is the idea behind every method here: the only information the box gives you lives in the vectors <M>{String.raw`\mathbf{v}, A\mathbf{v}, A^2\mathbf{v}, \dots`}</M>, so the best you can do after k multiplies is the best answer in their span. Power iteration keeps the last vector, conjugate gradient and Lanczos use them all.
      </p>
      <h4>The Hessian-vector product</h4>
      <p>
        A network&apos;s Hessian <M>{String.raw`H`}</M> is the matrix of second derivatives of the loss <M>{String.raw`L(\mathbf{w})`}</M>, shape (P, P) for P parameters (<Link to="/course/16a-curvature-and-newton#curvature-the-hessian">lesson 16A</Link>). A <Term id="hessian-vector-product">Hessian-vector product</Term> gets <M>{String.raw`H\mathbf{v}`}</M> without ever building H. First, a toy by hand with <M>{String.raw`L(\mathbf{w}) = w_1^2 + w_1w_2 + w_2^2`}</M>. Its gradient is <M>{String.raw`\nabla L = (2w_1+w_2,\ w_1+2w_2)`}</M>, a vector of shape (2,). Take its dot product with a fixed v, which gives the scalar <M>{String.raw`(2w_1+w_2)v_1 + (w_1+2w_2)v_2`}</M>, and differentiate that scalar with respect to w. The result is <M>{String.raw`(2v_1+v_2,\ v_1+2v_2)`}</M>, which is exactly <M>{String.raw`H\mathbf{v}`}</M> for <M>{String.raw`H = \begin{bmatrix}2&1\\1&2\end{bmatrix}`}</M>. The general statement:
      </p>
      <Math>{String.raw`H\mathbf{v} = \nabla_{\mathbf{w}}\big(\nabla_{\mathbf{w}}L(\mathbf{w})^\top\mathbf{v}\big)`}</Math>
      <p>
        <b>Result.</b> The product costs a small constant multiple of one gradient, about two backward passes, and needs memory proportional to P, not P². <b>Intuition.</b> The inner expression is a scalar, so reverse mode (<Link to="/course/15b-backprop#jvps-and-vjps">lesson 15B</Link>) differentiates it in one pass, and the second derivative is hiding inside that pass. In PyTorch you take the gradient with <code>create_graph=True</code> so it stays differentiable, then differentiate once more:
      </p>
      <Code lang="python" file="hvp.py">{String.raw`import torch
from torch.autograd.functional import hessian

torch.manual_seed(0)
torch.set_default_dtype(torch.float64)
X = torch.randn(64, 3)                       # (N, 3) inputs
y = torch.sin(X.sum(dim=1, keepdim=True))    # (N, 1) targets

def unpack(w):
    # tiny MLP 3 -> 5 -> 1, all parameters in one flat vector w of shape (P,)
    W1 = w[:15].reshape(5, 3)
    b1 = w[15:20]
    W2 = w[20:25].reshape(1, 5)
    b2 = w[25:26]
    return W1, b1, W2, b2

def loss(w):
    W1, b1, W2, b2 = unpack(w)
    h = torch.tanh(X @ W1.T + b1)            # (N, 5)
    return ((h @ W2.T + b2 - y) ** 2).mean()

w = 0.5 * torch.randn(26, requires_grad=True)
print("P =", w.numel(), " w shape:", tuple(w.shape))

def hvp(w, v):
    g, = torch.autograd.grad(loss(w), w, create_graph=True)   # gradient, shape (P,), keeps the graph
    Hv, = torch.autograd.grad(g @ v, w)                        # d/dw of (g . v) = H v, shape (P,)
    return Hv

v = torch.randn(26)
Hv = hvp(w, v)
print("Hv shape:", tuple(Hv.shape))

H = hessian(loss, w.detach())                                  # full (P, P) Hessian, only possible because P is tiny
print("H shape:", tuple(H.shape), " symmetric:", torch.allclose(H, H.T))
print("max |Hv - H v|          =", float((Hv - H @ v).abs().max()))

eps = 1e-6                                                     # central finite difference of gradients
def grad_at(u):
    u = u.clone().requires_grad_(True)
    g, = torch.autograd.grad(loss(u), u)
    return g
fd = (grad_at(w.detach() + eps * v) - grad_at(w.detach() - eps * v)) / (2 * eps)
print("max |Hv - finite diff|  =", float((Hv - fd).abs().max()))
# prints:
# P = 26  w shape: (26,)
# Hv shape: (26,)
# H shape: (26, 26)  symmetric: True
# max |Hv - H v|          = 4.4e-16
# max |Hv - finite diff|  = 4.6e-11`}</Code>
      <p>
        Three answers agree: the double-backprop product, the explicit Hessian times v, and a finite difference of two gradients. Only the first scales to a real network. With P = 25 million, <code>Hv</code> is a vector of 25 million floats, 100 MB in float32, and the (P, P) Hessian would not exist anywhere.
      </p>

      <H3>Power iteration, properly</H3>
      <p>
        <Link to="/course/10b-eigenvalues-in-action#powers-and-dynamics">Lesson 10B</Link> introduced power iteration: multiply, normalize, repeat, and the vector turns toward the dominant eigenvector. Here we ask how fast, and what to do when it is slow. Start with a 2×2 case worked by hand. Let <M>{String.raw`A = \operatorname{diag}(1, 0.5)`}</M> and start from <M>{String.raw`\mathbf{v}_0 = (1, 1)`}</M>. Each multiply keeps the first component and halves the second, so the second component is 1, 0.5, 0.25, and so on. The tangent of the angle to the top eigenvector halves every step: 1, 0.5, 0.25. In general each component along an eigenvector with eigenvalue <M>{String.raw`\lambda_i`}</M> is multiplied by <M>{String.raw`\lambda_i^k`}</M> after k steps, so the competition is decided by the ratio of the top two eigenvalues:
      </p>
      <Math>{String.raw`\lVert\mathbf{v}_k - \mathbf{u}_1\rVert = O\!\left(\left|\tfrac{\lambda_2}{\lambda_1}\right|^k\right)`}</Math>
      <p>
        Now the eigenvalue estimate. At the three iterates the Rayleigh quotient of the toy is 0.75, 0.9 and 0.9706, so its errors are 0.25, 0.1 and 0.0294. They shrink by 0.4, then by 0.29, heading for 0.25, which is the square of 0.5. The vector error halves while the eigenvalue error quarters.
      </p>
      <p>
        <b>Result.</b> For symmetric A, the Rayleigh quotient error is the square of the direction error in size: <M>{String.raw`R(\mathbf{v}_k) - \lambda_1 = -\sum_{i>1}(\lambda_1-\lambda_i)\,w_i^2 / \sum_i w_i^2`}</M>, where <M>{String.raw`w_i`}</M> are the components of <M>{String.raw`\mathbf{v}_k`}</M> in the eigenbasis, and each <M>{String.raw`w_i`}</M> for i greater than 1 is already of size <M>{String.raw`|\lambda_i/\lambda_1|^k`}</M>. <b>Intuition.</b> An eigenvector is a flat spot of R, so a small tilt away from it costs only the tilt squared. That is why you read the eigenvalue from <M>{String.raw`R(\mathbf{v})`}</M> and not from the length of <M>{String.raw`A\mathbf{v}`}</M>.
      </p>
      <p>
        When the top two eigenvalues are close, the ratio is close to 1 and the race is long. With <M>{String.raw`\lambda_1 = 1`}</M> and <M>{String.raw`\lambda_2 = 0.97`}</M>, one digit of accuracy costs <M>{String.raw`\ln 10/\ln(1/0.97) \approx 76`}</M> steps. Three standard remedies exist, all still matrix-free:
      </p>
      <ul>
        <li><b>Shift.</b> Run on <M>{String.raw`A - \sigma I`}</M>. The eigenvectors stay, the eigenvalues become <M>{String.raw`\lambda_i - \sigma`}</M>, and the ratio changes. If the spectrum sits in [0.8, 1], the shift σ = 0.8 turns the ratio 0.97 into 0.17/0.2 = 0.85.</li>
        <li><b>Deflation.</b> After finding <M>{String.raw`(\lambda_1, \mathbf{u}_1)`}</M>, project <M>{String.raw`\mathbf{u}_1`}</M> out of every vector (or use <M>{String.raw`A - \lambda_1\mathbf{u}_1\mathbf{u}_1^\top`}</M>), so the second eigenvalue is now the top.</li>
        <li><b>Inverse iteration.</b> Each step solves <M>{String.raw`(A-\sigma I)\mathbf{w} = \mathbf{v}`}</M> instead of multiplying. The eigenvalues of the inverse are <M>{String.raw`1/(\lambda_i-\sigma)`}</M>, so it converges to the eigenvalue nearest σ, fast when σ is a good guess. Each step needs a solve, which is where conjugate gradient comes in below.</li>
      </ul>
      <PowerRace />
      <p>
        Use the Clustered spectrum with shift 0 and press Play: the vector error follows the dashed line <M>{String.raw`0.97^k`}</M> and has barely moved at k = 60, while the pink Rayleigh error follows its own dotted line, the square. Raise the shift toward 0.8 and the whole picture speeds up. Now switch on the green curve. It is not power iteration. After about 20 steps it is below 10⁻⁸, because it uses everything computed so far. That curve is the subject of the last section.
      </p>
      <GoesWrong
        title="Power iteration stalls on a near tie"
        symptom="The eigenvalue estimate looks converged after 50 steps, yet the eigenvector still changes from run to run, or the estimate suddenly jumps."
        cause={<>The top two eigenvalues are nearly equal in size (or have opposite signs, as in the third spectrum of the widget), so the ratio <M>{String.raw`|\lambda_2/\lambda_1|`}</M> is near 1. The eigenvalue estimate is accurate to the square of the direction error, so it can look stable long before the vector is.</>}
        fix={<>Monitor the residual <M>{String.raw`\lVert A\mathbf{v}-R(\mathbf{v})\mathbf{v}\rVert`}</M>, which controls the vector, and not the change in <M>{String.raw`R(\mathbf{v})`}</M>. Add a shift, or switch to Lanczos.</>}
      />
      <Code lang="python" file="power_rate.py">{String.raw`import numpy as np

rng = np.random.default_rng(0)
n = 200
lam = np.concatenate([[1.0, 0.97], np.linspace(0.9, 0.8, n - 2)])   # a cluster at the top
Q, _ = np.linalg.qr(rng.standard_normal((n, n)))                    # random orthonormal eigenvectors
A = Q @ np.diag(lam) @ Q.T                                          # (200, 200) symmetric
u1 = Q[:, 0]

def run(A, steps=100):
    v = rng.standard_normal(A.shape[0])
    v /= np.linalg.norm(v)
    vec_err, ray_err = [], []
    for _ in range(steps):
        v = A @ v
        v /= np.linalg.norm(v)
        vec_err.append(np.sqrt(max(0.0, 1 - (v @ u1) ** 2)))        # sine of the angle to u1
        ray_err.append(abs(v @ A @ v - lam[0]))                     # R(v) has norm 1, so v^T A v is R(v)
    return np.array(vec_err), np.array(ray_err)

vec_err, ray_err = run(A)
print("A shape:", A.shape, " |lambda2/lambda1| =", lam[1] / lam[0])
print("vector error ratio, steps 80..99 :", np.round(np.mean(vec_err[80:] / vec_err[79:-1]), 4))
print("R(v) error ratio, steps 80..99 :", np.round(np.mean(ray_err[80:] / ray_err[79:-1]), 4), " (predicted 0.97**2 = %.4f)" % 0.97**2)
print("after 100 steps: vector error %.2e, R(v) error %.2e" % (vec_err[-1], ray_err[-1]))

sigma = 0.8                                                          # shift: A - sigma I has eigenvalues 0.2, 0.17, ...
vec_s, _ = run(A - sigma * np.eye(n))
print("shifted ratio 0.17/0.2 =", 0.17 / 0.2, "; vector error after 100 steps: %.2e" % vec_s[-1])
# prints:
# A shape: (200, 200)  |lambda2/lambda1| = 0.97
# vector error ratio, steps 80..99 : 0.9701
# R(v) error ratio, steps 80..99 : 0.9411  (predicted 0.97**2 = 0.9409)
# after 100 steps: vector error 3.97e-02, R(v) error 4.73e-05
# shifted ratio 0.17/0.2 = 0.85 ; vector error after 100 steps: 9.19e-08`}</Code>
      <p>
        The measured ratios match the theory to three digits: 0.9701 for the vector and 0.9411 for the Rayleigh quotient, which is 0.97 squared. After 100 steps the vector error is still 4×10⁻², while the shifted run reaches 9×10⁻⁸.
      </p>

      <H3>Conjugate gradient</H3>
      <p>
        Now the linear system. For a symmetric positive definite A, solving <M>{String.raw`A\mathbf{x}=\mathbf{b}`}</M> is the same as minimizing the bowl <M>{String.raw`f(\mathbf{x}) = \tfrac12\mathbf{x}^\top A\mathbf{x} - \mathbf{b}^\top\mathbf{x}`}</M>, because its gradient is <M>{String.raw`A\mathbf{x}-\mathbf{b}`}</M>, which is minus the <b>residual</b> <M>{String.raw`\mathbf{r} = \mathbf{b}-A\mathbf{x}`}</M>. The obvious method walks downhill along the residual: steepest descent. In a narrow valley, where the bowl is much steeper one way than the other, each exact line search lands on the opposite wall and the path zigzags (<Link to="/course/16a-curvature-and-newton#why-gradient-descent-zig-zags">lesson 16A</Link>). <Term id="conjugate-gradient">Conjugate gradient</Term> (CG) chooses its directions so that earlier progress is never undone.
      </p>
      <h4>Worked by hand: two steps</h4>
      <p>
        This is the example Shewchuk uses: <M>{String.raw`A=\begin{bmatrix}3&2\\2&6\end{bmatrix}`}</M>, <M>{String.raw`\mathbf{b}=(2,-8)`}</M>, whose solution is <M>{String.raw`\mathbf{x}_*=(2,-2)`}</M>. Start at <M>{String.raw`\mathbf{x}_0=\mathbf{0}`}</M>.
      </p>
      <ol>
        <li>The residual is <M>{String.raw`\mathbf{r}_0=\mathbf{b}=(2,-8)`}</M>, with <M>{String.raw`\mathbf{r}_0^\top\mathbf{r}_0=68`}</M>. The first direction is <M>{String.raw`\mathbf{p}_0=\mathbf{r}_0`}</M>. Then <M>{String.raw`A\mathbf{p}_0=(-10,-44)`}</M> and <M>{String.raw`\mathbf{p}_0^\top A\mathbf{p}_0=332`}</M>.</li>
        <li>The exact step length is <M>{String.raw`\alpha_0=68/332=0.2048`}</M>, so <M>{String.raw`\mathbf{x}_1=(0.410,-1.639)`}</M>. This is the same as the first steepest descent step. The new residual is <M>{String.raw`\mathbf{r}_1=\mathbf{r}_0-\alpha_0A\mathbf{p}_0=(4.048,\ 1.012)`}</M>.</li>
        <li>Steepest descent would now follow <M>{String.raw`\mathbf{r}_1`}</M>. CG mixes in a little of the old direction: <M>{String.raw`\beta_0=\mathbf{r}_1^\top\mathbf{r}_1/\mathbf{r}_0^\top\mathbf{r}_0=17.41/68=0.2561`}</M> and <M>{String.raw`\mathbf{p}_1=\mathbf{r}_1+\beta_0\mathbf{p}_0=(4.560,\ -1.036)`}</M>.</li>
        <li>Check that the two directions are conjugate: <M>{String.raw`A\mathbf{p}_1=(11.61,\ 2.90)`}</M>, and <M>{String.raw`\mathbf{p}_0^\top A\mathbf{p}_1 = 2(11.61)-8(2.90)\approx 0`}</M>.</li>
        <li>Step length <M>{String.raw`\alpha_1=17.41/49.93=0.3487`}</M>, so <M>{String.raw`\mathbf{x}_2=\mathbf{x}_1+\alpha_1\mathbf{p}_1=(2.000,-2.000)`}</M>. Done, in two steps for a 2×2 system.</li>
      </ol>
      <SdVsCg />
      <p>
        In the 2D mode, set κ near 20 and press Step. The pink steepest descent path bounces between the walls of the valley and is still visibly far away after 12 steps, with the error shrinking by a factor near <M>{String.raw`(\kappa-1)/(\kappa+1)`}</M> each time. The cyan CG path takes two steps and is exactly at the minimum. The second mode scales this up to 40 unknowns, where CG no longer ends in 2 steps but follows the bound shown by the dashed line. Try the row scale spread at 20 with the Jacobi switch off and on, and watch the condition number printed in the readout fall from over 10⁴ to under a thousand.
      </p>
      <h4>Derivation: why A-orthogonal directions make minimization separable</h4>
      <p>
        <b>Step 1.</b> Write the error as <M>{String.raw`\mathbf{e}=\mathbf{x}-\mathbf{x}_*`}</M>. Since <M>{String.raw`A\mathbf{x}_*=\mathbf{b}`}</M>, expanding gives <M>{String.raw`f(\mathbf{x}) = f(\mathbf{x}_*) + \tfrac12\mathbf{e}^\top A\mathbf{e}`}</M>. Minimizing f means shrinking the energy <M>{String.raw`\mathbf{e}^\top A\mathbf{e}`}</M>.
      </p>
      <p>
        <b>Step 2.</b> Say the directions <M>{String.raw`\mathbf{p}_0,\dots,\mathbf{p}_{n-1}`}</M> are <b>A-orthogonal</b> (conjugate): <M>{String.raw`\mathbf{p}_i^\top A\mathbf{p}_j=0`}</M> for <M>{String.raw`i\ne j`}</M>. They form a basis, so <M>{String.raw`\mathbf{e}=\sum_i c_i\mathbf{p}_i`}</M> for some coefficients <M>{String.raw`c_i`}</M>.
      </p>
      <p>
        <b>Step 3.</b> Substitute. Every cross term contains some <M>{String.raw`\mathbf{p}_i^\top A\mathbf{p}_j`}</M> with i different from j and vanishes:
      </p>
      <Math>{String.raw`\tfrac12\mathbf{e}^\top A\mathbf{e} = \tfrac12\sum_i c_i^2\,\mathbf{p}_i^\top A\mathbf{p}_i`}</Math>
      <p>
        <b>Step 4.</b> This is a sum of n separate one-dimensional bowls, one per coefficient. A line search along <M>{String.raw`\mathbf{p}_i`}</M> changes only <M>{String.raw`c_i`}</M> and an exact one sets it to zero, without touching the others. After n exact line searches every <M>{String.raw`c_i`}</M> is zero. <b>Insight.</b> A-orthogonality turns one n-dimensional minimization into n independent one-dimensional ones, and the 2D picture shows why: in the ellipse&apos;s own coordinates the bowl is a pair of parabolas.
      </p>
      <p>
        <b>Result.</b> CG builds the directions on the fly: <M>{String.raw`\mathbf{p}_{i+1}=\mathbf{r}_{i+1}+\beta_i\mathbf{p}_i`}</M> with <M>{String.raw`\beta_i=\mathbf{r}_{i+1}^\top\mathbf{r}_{i+1}/\mathbf{r}_i^\top\mathbf{r}_i`}</M>, and step <M>{String.raw`\alpha_i=\mathbf{r}_i^\top\mathbf{r}_i/\mathbf{p}_i^\top A\mathbf{p}_i`}</M>. <b>Intuition.</b> Making the new residual conjugate to all old directions looks like it needs all of them, but each new residual is automatically orthogonal to every earlier one, so only the latest direction must be remembered. This is why CG stores four vectors (x, r, p and Ap) however many steps it takes.
      </p>
      <p>
        A step costs one product with A, two dot products and a few vector updates. In exact arithmetic CG finishes in at most n steps, and sooner when A has few distinct eigenvalues. The reason to use it anyway is the speed along the way. The error measured in the <Term id="energy-norm">energy norm</Term> <M>{String.raw`\lVert\mathbf{e}\rVert_A=\sqrt{\mathbf{e}^\top A\mathbf{e}}`}</M> obeys
      </p>
      <Math>{String.raw`\lVert\mathbf{x}_k - \mathbf{x}_*\rVert_A \le 2\left(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\right)^k\lVert\mathbf{x}_0 - \mathbf{x}_*\rVert_A`}</Math>
      <p>
        <b>Result.</b> The rate depends on <M>{String.raw`\sqrt\kappa`}</M>, while steepest descent has <M>{String.raw`(\kappa-1)/(\kappa+1)`}</M>. <b>Intuition.</b> After k steps CG has found the best answer among all combinations of <M>{String.raw`\mathbf{b}, A\mathbf{b},\dots,A^{k-1}\mathbf{b}`}</M>, which is a polynomial in A of degree k applied to the error, and Chebyshev polynomials are the best at being small across the whole interval of eigenvalues. A system with <M>{String.raw`\kappa=10^4`}</M> needs about 726 CG steps to cut the energy error by <M>{String.raw`10^{6}`}</M>, against about 69,000 for steepest descent. The factor between them is <M>{String.raw`\sqrt\kappa=100`}</M>.
      </p>
      <h4>Preconditioning</h4>
      <p>
        The bound says: lower the condition number and CG speeds up. A <Term id="preconditioner">preconditioner</Term> is a matrix M that approximates A but is cheap to invert, applied as <M>{String.raw`M^{-1}`}</M> to the residual each step. Preconditioned CG behaves like CG on a system whose condition number is that of <M>{String.raw`M^{-1}A`}</M>, which is small when M resembles A. The simplest choice is the diagonal of A (Jacobi), which fixes bad scaling between unknowns. An incomplete Cholesky factorization, which keeps only some of the non-zeros of the exact factor, is the standard next step. M must itself be symmetric positive definite. The code builds a 100×100 grid Poisson problem with 10⁴ unknowns and non-zeros only on the grid neighbours, scales its rows and columns unevenly, and counts iterations.
      </p>
      <Code lang="python" file="cg_poisson.py">{String.raw`import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spla

m = 100                                              # 100 x 100 grid -> n = 10_000 unknowns
T = sp.diags([-1.0, 2.0, -1.0], [-1, 0, 1], shape=(m, m))
I = sp.identity(m)
L = (sp.kron(I, T) + sp.kron(T, I)).tocsr()          # 2D Poisson (grid Laplacian), shape (10000, 10000)
rng = np.random.default_rng(0)
s = np.exp(rng.uniform(0, np.log(30), L.shape[0]))   # row/column scales spread over 30x: a badly scaled version
A = (sp.diags(s) @ L @ sp.diags(s)).tocsr()          # still symmetric positive definite
b = rng.standard_normal(A.shape[0])
print("A:", A.shape, " nnz =", A.nnz)

def cg(matvec, b, tol=1e-8, maxit=5000):
    x = np.zeros_like(b); r = b.copy(); p = r.copy(); rr = r @ r
    hist = [np.sqrt(rr)]
    for _ in range(maxit):
        Ap = matvec(p)
        a = rr / (p @ Ap)
        x += a * p
        r -= a * Ap
        rr_new = r @ r
        hist.append(np.sqrt(rr_new))
        if hist[-1] < tol * hist[0]:
            break
        p = r + (rr_new / rr) * p
        rr = rr_new
    return x, np.array(hist)

x, hist = cg(lambda v: A @ v, b)
print("by hand: %d iterations, final relative residual %.1e" % (len(hist) - 1, hist[-1] / hist[0]))
print("residual norms at iterations 0, 100, 200:", [float("%.2e" % hist[i]) for i in (0, 100, 200)])

def count(M=None):
    its = []
    x, info = spla.cg(A, b, rtol=1e-8, maxiter=20000, M=M, callback=lambda xk: its.append(1))
    return len(its), np.linalg.norm(A @ x - b) / np.linalg.norm(b)

n0, r0 = count()
Mjac = spla.LinearOperator(A.shape, matvec=lambda v: v / A.diagonal())      # M approximates the inverse of A
n1, r1 = count(Mjac)
print("scipy cg, no preconditioner : %5d iterations, residual %.1e" % (n0, r0))
print("scipy cg, diagonal          : %5d iterations, residual %.1e" % (n1, r1))
# prints:
# A: (10000, 10000)  nnz = 49600
# by hand: 3246 iterations, final relative residual 1.0e-08
# residual norms at iterations 0, 100, 200: [99.3, 53.0, 35.3]
# scipy cg, no preconditioner :  3246 iterations, residual 1.0e-08
# scipy cg, diagonal          :   319 iterations, residual 9.3e-09`}</Code>
      <p>
        Two things to read from the output. The 12-line CG and scipy&apos;s <code>cg</code> agree to the iteration (3246 each), and the diagonal preconditioner, which costs one elementwise division per step, cuts the count by a factor of ten. Note the argument name: scipy&apos;s <code>M</code> is the <i>inverse</i> of the approximation, a function that applies <M>{String.raw`M^{-1}`}</M> to a vector. Also note that the residual falls slowly at first, from 99 to 35 in 200 steps, and only then drops: a stopping rule should be a residual relative to <M>{String.raw`\lVert\mathbf{b}\rVert`}</M>, not an iteration count.
      </p>
      <GoesWrong
        title="CG on a matrix that is not positive definite"
        symptom="The residual stops decreasing or jumps, a step length alpha comes out negative or huge, and the iterate gets worse. This happens in a Newton step on a network loss, where CG is run on the Hessian."
        cause={<>CG minimizes a bowl. If A has a negative eigenvalue, the direction p can have <M>{String.raw`\mathbf{p}^\top A\mathbf{p}\le 0`}</M>, the quadratic has no minimum along it, and the formula for <M>{String.raw`\alpha`}</M> divides by zero or flips sign. A preconditioner that is not positive definite breaks it the same way.</>}
        fix={<>Check <M>{String.raw`\mathbf{p}^\top A\mathbf{p}`}</M> every step. Truncated Newton methods stop at the first non-positive value and use the current direction, or add damping <M>{String.raw`A+\lambda I`}</M> (the idea behind Levenberg-Marquardt, <Link to="/course/16b-gauss-newton-and-lm#levenberg-marquardt">lesson 16B</Link>) so the matrix is positive definite.</>}
      />
      <InTheWild title="Hessian-free optimization: CG inside a training step" field="Deep learning">
        <p>
          Martens (ICML 2010) trained deep networks from random initial weights with a Newton-type method that never builds the Hessian. Each outer step approximately solves the Newton system with conjugate gradient, using only Hessian-vector products, and stops CG early. This is the structure of the whole lesson in one algorithm: Hv from double backprop, CG as the solver.
        </p>
      </InTheWild>
      <InTheWild title="Preconditioned CG inside bundle adjustment" field="3D vision">
        <p>
          For large reconstructions, forming and factoring the reduced camera system is too expensive. Agarwal, Snavely, Seitz and Szeliski (ECCV 2010) studied conjugate gradient for the Newton step in bundle adjustment with simple, cheap preconditioners, and concluded that truncated Newton with such preconditioners is state of the art for large problems. The Schur complement of <Link to="/advanced/sparse-and-schur#bundle-adjustment-marginalize-the-points">lesson A7</Link> gives the reduced system that CG then solves without factorizing it. Ceres Solver exposes this as its <code>ITERATIVE_SCHUR</code> linear solver.
        </p>
      </InTheWild>

      <H3>Krylov subspaces and Lanczos</H3>
      <p>
        Look back at the 2×2 chain. After k multiplies you hold <M>{String.raw`\mathbf{v}, A\mathbf{v},\dots,A^{k-1}\mathbf{v}`}</M>, and their span is the <Term id="krylov-subspace">Krylov subspace</Term> <M>{String.raw`\mathcal{K}_k(A,\mathbf{v})`}</M>. In the hand example it was the whole plane after two multiplies. In a large problem it is a k-dimensional corner of a huge space, chosen by A itself. CG picks the best solution in this subspace. Power iteration discards everything except the last vector, which is why it is the slowest of the three.
      </p>
      <p>
        The raw vectors <M>{String.raw`A^j\mathbf{v}`}</M> all lean toward the top eigenvector and become nearly parallel, so they make a terrible basis. The <Term id="lanczos-method">Lanczos method</Term> builds an orthonormal basis <M>{String.raw`Q_k=[\mathbf{q}_1,\dots,\mathbf{q}_k]`}</M> of the same subspace, one vector per multiply: take <M>{String.raw`A\mathbf{q}_j`}</M>, subtract its components along <M>{String.raw`\mathbf{q}_j`}</M> and <M>{String.raw`\mathbf{q}_{j-1}`}</M>, and normalize. Only two subtractions are needed, because A is symmetric.
      </p>
      <Math>{String.raw`A\mathbf{q}_j = \beta_{j-1}\mathbf{q}_{j-1} + \alpha_j\mathbf{q}_j + \beta_j\mathbf{q}_{j+1}, \qquad Q_k^\top A\,Q_k = T_k = \begin{bmatrix}\alpha_1&\beta_1&&\\ \beta_1&\alpha_2&\ddots&\\ &\ddots&\ddots&\beta_{k-1}\\ &&\beta_{k-1}&\alpha_k\end{bmatrix}`}</Math>
      <p>
        <b>Result.</b> In the basis <M>{String.raw`Q_k`}</M> the matrix A restricted to the subspace is the tridiagonal <M>{String.raw`T_k`}</M>, a k×k matrix you can diagonalize in negligible time. Its eigenvalues, the <Term id="ritz-value">Ritz values</Term>, approximate the eigenvalues of A, and the extreme ones converge first. <b>Intuition.</b> Any vector in the Krylov subspace is a polynomial in A applied to v. A polynomial of degree k can be tiny across the interior of the spectrum and shoot up just outside it, as a Chebyshev polynomial does, so the subspace holds sharp approximations of the directions at the two ends. The ends of the spectrum are therefore the first to be pinned down, and 30 steps often resolve the top eigenvalue of a huge Hessian where power iteration needs hundreds.
      </p>
      <RitzValues />
      <p>
        Each row is the set of Ritz values after k steps. Press Play: the points at both ends of the spectrum turn green first, as soon as they match a true eigenvalue (the black ticks) to 10⁻⁶. The interior needs many more steps. When all 30 are matched the process ends, because the Krylov subspace has become the whole space. Now switch on the floating point option. Real arithmetic loses orthogonality among the Lanczos vectors as soon as an eigenvalue converges, and the readout shows the loss grow from 10⁻¹⁶ to order 1. The converged eigenvalue then reappears in later rows as a pink duplicate, a ghost copy. Libraries handle this by reorthogonalizing, or by restarting after a fixed number of steps.
      </p>
      <p>
        In practice you rarely code this. <code>scipy.sparse.linalg.eigsh</code> wraps ARPACK&apos;s implicitly restarted Lanczos, and accepts a <code>LinearOperator</code>, an object that has a shape and a <code>matvec</code> and nothing else. The Hessian of the small network from the first section is a fair test, because a dense reference is available:
      </p>
      <Code lang="python" file="eigsh_hessian.py">{String.raw`import numpy as np
import torch
import scipy.sparse.linalg as spla
from torch.autograd.functional import hessian

torch.manual_seed(0)
torch.set_default_dtype(torch.float64)
X = torch.randn(64, 3)
y = torch.sin(X.sum(dim=1, keepdim=True))
P = 26

def loss(w):
    h = torch.tanh(X @ w[:15].reshape(5, 3).T + w[15:20])        # (64, 5)
    return ((h @ w[20:25].reshape(1, 5).T + w[25:26] - y) ** 2).mean()

w = (0.5 * torch.randn(P)).requires_grad_(True)
count = [0]

def matvec(v):
    count[0] += 1
    v_t = torch.from_numpy(np.asarray(v, dtype=np.float64).reshape(-1))     # (P,)
    g, = torch.autograd.grad(loss(w), w, create_graph=True)
    Hv, = torch.autograd.grad(g @ v_t, w)
    return Hv.detach().numpy()                                               # (P,)

op = spla.LinearOperator((P, P), matvec=matvec, dtype=np.float64)
vals, vecs = spla.eigsh(op, k=3, which="LA", v0=np.ones(P))                  # fixed start vector: repeatable runs
print("eigsh top-3:", np.round(np.sort(vals)[::-1], 6), " matvecs:", count[0], " vecs shape:", vecs.shape)

H = hessian(loss, w.detach()).numpy()                                         # (26, 26), tiny model only
print("dense eigvalsh top-3:", np.round(np.sort(np.linalg.eigvalsh(H))[::-1][:3], 6))

v = np.ones(P) / np.sqrt(P)
for i in range(1, 101):                                                       # power iteration for comparison
    v = matvec(v); v /= np.linalg.norm(v)
    if i in (10, 36, 100):
        print("power iteration after %3d matvecs: R(v) = %.6f" % (i, v @ H @ v))
print("most negative eigenvalue of H:", round(float(np.linalg.eigvalsh(H)[0]), 6))
# prints:
# eigsh top-3: [4.134618 2.011622 1.103406]  matvecs: 36  vecs shape: (26, 3)
# dense eigvalsh top-3: [4.134618 2.011622 1.103406]
# power iteration after  10 matvecs: R(v) = 4.134616
# power iteration after  36 matvecs: R(v) = 4.134618
# power iteration after 100 matvecs: R(v) = 4.134618
# most negative eigenvalue of H: -0.839306`}</Code>
      <p>
        <code>which=&quot;LA&quot;</code> asks for the largest algebraic eigenvalues. This Hessian is indefinite (its smallest eigenvalue is negative), so the largest in magnitude and the largest algebraic need not be the same, and the default <code>&quot;LM&quot;</code> picks by magnitude. All three eigenvalues match the dense computation to six digits using 36 products. On this model the top two eigenvalues are far apart (4.13 against 2.01), so power iteration is also fast: it has the top one after ten. The case for Lanczos is the case from the previous section, a ratio close to 1 and several eigenvalues wanted at once.
      </p>
      <p>The three methods side by side, per iteration, in the setting of this lesson:</p>
      <Table label="Power iteration, CG and Lanczos compared">
        <thead>
          <tr>
            <th>Method</th>
            <th>Solves or finds</th>
            <th>Products per step</th>
            <th>Vectors stored</th>
            <th>Governing quantity</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Power iteration</td>
            <td>one extreme eigenpair</td>
            <td className="num">1</td>
            <td className="num">2</td>
            <td><M>{String.raw`|\lambda_2/\lambda_1|`}</M> per step</td>
          </tr>
          <tr>
            <td>Conjugate gradient</td>
            <td><M>{String.raw`A\mathbf{x}=\mathbf{b}`}</M>, A symmetric positive definite</td>
            <td className="num">1</td>
            <td className="num">4</td>
            <td><M>{String.raw`\sqrt\kappa`}</M></td>
          </tr>
          <tr>
            <td>Lanczos (with reorthogonalization)</td>
            <td>several extreme eigenvalues</td>
            <td className="num">1</td>
            <td className="num">k, all basis vectors</td>
            <td>gaps at the ends of the spectrum</td>
          </tr>
        </tbody>
      </Table>
      <GoesWrong
        title="eigsh returns slightly different eigenvalues on every run"
        symptom="The top Hessian eigenvalue of the same checkpoint changes in the third digit between runs, or the two runs disagree about how many matvecs were needed."
        cause={<>Two sources. ARPACK starts from a random vector unless you pass <code>v0</code>, and with a loose <code>tol</code> it stops at different points of convergence. More often the operator itself is not fixed: if <code>matvec</code> draws a new minibatch, applies dropout, or uses train-mode batch norm, then each call multiplies by a different matrix and the Krylov relations do not hold.</>}
        fix={<>Pass <code>v0</code>, leave <code>tol=0</code> (machine precision) or set it explicitly, put the model in eval mode, fix the data used for the Hessian, and check the operator is symmetric by comparing <M>{String.raw`\mathbf{u}^\top(A\mathbf{v})`}</M> with <M>{String.raw`\mathbf{v}^\top(A\mathbf{u})`}</M> for random u and v.</>}
      />
      <InTheWild title="Hessian spectra of neural networks" field="Deep learning">
        <p>
          PyHessian (Yao, Gholami, Keutzer and Mahoney, IEEE BigData 2020) computes the top Hessian eigenvalues of a network by power iteration on Hessian-vector products, the trace by Hutchinson&apos;s method, and the full eigenvalue density by stochastic Lanczos quadrature, all without forming the Hessian. A large top eigenvalue means a sharp direction of the loss, which limits the stable learning rate: gradient descent on a quadratic diverges once the step size exceeds 2 divided by the top eigenvalue.
        </p>
      </InTheWild>

      <ReadingPaper
        paper="Shewchuk, An Introduction to the Conjugate Gradient Method Without the Agonizing Pain (edition 1¼, 1994)"
        href="https://www.cs.cmu.edu/~quake-papers/painless-conjugate-gradient.pdf"
        read={[
          'Section 3, The Quadratic Form: Fig. 3 (contours), Fig. 4 (gradient field), and why the minimum of f solves Ax = b.',
          'Section 4, The Method of Steepest Descent: the zigzag of Fig. 6 and Fig. 8, with the step length in equations (10) to (12).',
          'Section 7.1, Conjugacy: Fig. 22 shows A-orthogonal pairs as ordinary orthogonal pairs after stretching.',
          'Section 8, The Method of Conjugate Gradients: the algorithm in equations (45) to (49) and the worked example in Fig. 30.',
          'Section 9, Convergence Analysis of Conjugate Gradients: the sqrt(kappa) bound in equations (50) to (52), and the plot in Fig. 34.',
          'Section 12, Preconditioning: equation (53) and the diagonal preconditioner picture in Fig. 36. Appendix B2 and B3 give the algorithms as code-ready recipes.',
        ]}
        skip={[
          'Section 5 (eigenvectors and the Jacobi method) and Section 6 (convergence of steepest descent), on a first pass. Read them when you want to see where the condition number enters.',
          'Sections 7.2 and 7.3 (Gram-Schmidt conjugation, optimality of the error term) and the Chebyshev-polynomial detail in Sections 9.1 and 9.2: the proofs behind this lesson’s results.',
          'Sections 13 and 14 (CG on the normal equations, nonlinear CG), and Appendix C (ugly proofs): come back when you need them.',
        ]}
        notation={[
          row(<M>{String.raw`A,\ \mathbf{x},\ \mathbf{b}`}</M>, <M>{String.raw`A,\ \mathbf{x},\ \mathbf{b}`}</M>, 'the system; Shewchuk writes vectors in plain italics and the iterate as x_(i)'),
          row(<M>{String.raw`\mathbf{r}_{(i)}=\mathbf{b}-A\mathbf{x}_{(i)}`}</M>, <M>{String.raw`\mathbf{r}_i`}</M>, 'the residual, equation (10); also the negative gradient of f'),
          row(<M>{String.raw`\mathbf{e}_{(i)}=\mathbf{x}_{(i)}-\mathbf{x}`}</M>, <M>{String.raw`\mathbf{e}=\mathbf{x}-\mathbf{x}_*`}</M>, 'the error; he calls the exact solution x, we write x_*'),
          row(<M>{String.raw`\mathbf{d}_{(i)}`}</M>, <M>{String.raw`\mathbf{p}_i`}</M>, 'the search direction'),
          row(<M>{String.raw`\alpha_{(i)},\ \beta_{(i)}`}</M>, <M>{String.raw`\alpha_i,\ \beta_i`}</M>, 'step length and the mixing weight of the old direction, in the algorithm of equations (45) to (49)'),
          row(<M>{String.raw`\lVert\mathbf{e}\rVert_A`}</M>, <M>{String.raw`\lVert\mathbf{e}\rVert_A`}</M>, 'the energy norm used in every convergence bound'),
          row(<M>{String.raw`\kappa`}</M>, <M>{String.raw`\kappa`}</M>, 'the condition number, largest over smallest eigenvalue of A (symmetric positive definite)'),
          row(<M>{String.raw`M`}</M>, <M>{String.raw`M`}</M>, 'the preconditioner: he solves M⁻¹Ax = M⁻¹b, equation (53)'),
        ]}
        keyFigure={
          <p>
            Fig. 3 together with Fig. 6 and Fig. 22 (Sections 3, 4 and 7.1). Fig. 3 shows the contours of the quadratic form as ellipses, Fig. 6 shows steepest descent bouncing between the walls of a valley, and Fig. 22 shows that two directions A-orthogonal in the stretched picture are orthogonal in the round one. If you understand those three pictures, the algorithm of Section 8 is an application of them. Then look at equations (45) to (49) once and see that they are the short recipe you ran in <code>cg_poisson.py</code>.
          </p>
        }
        claims={[
          ['CG is a simple, cheap method that needs one matrix-vector product per iteration and finishes in n steps in exact arithmetic.', 'Derived in Sections 7 and 8, and illustrated on a 2×2 example in Fig. 23 and Fig. 30.'],
          ['The error shrinks like ((sqrt(kappa) - 1)/(sqrt(kappa) + 1))^i, much faster than steepest descent.', 'A Chebyshev-polynomial argument in Section 9, ending in equation (52), and the comparison plots in Fig. 20 and Fig. 34.'],
          ['A good preconditioner can reduce the iteration count greatly.', 'Section 12 gives the idea and a drawn example with a diagonal preconditioner in Fig. 36. The paper contains derivations and drawings, and no benchmark timings.'],
        ]}
      />

      <FurtherReading
        items={[
          { title: 'Trefethen and Bau, Numerical Linear Algebra (SIAM, 1997), Lectures 36 and 38', href: 'https://epubs.siam.org/doi/book/10.1137/1.9780898719574', why: 'Lecture 36 (The Lanczos Iteration) and Lecture 38 (Conjugate Gradients) give the clean polynomial view of why Krylov methods converge.' },
          { title: 'scipy.sparse.linalg.eigsh documentation', href: 'https://docs.scipy.org/doc/scipy/reference/generated/scipy.sparse.linalg.eigsh.html', why: 'The library you will call: what which, v0, tol and LinearOperator mean, and that it wraps ARPACK’s implicitly restarted Lanczos.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          When you can only compute Av, use CG for symmetric positive definite solves and <code>eigsh</code> with a <code>LinearOperator</code> for extreme eigenvalues, and reach for a preconditioner (start with the diagonal) when CG is slow. Judge convergence by the relative residual, fix <code>v0</code> and the data behind the operator, and expect the iteration count to grow with <M>{String.raw`\sqrt\kappa`}</M>, not with n. Use plain power iteration only when the top two eigenvalues are well separated.
        </p>
      </Note>

      <Checks>
        <Check q="Your power iteration on a 10⁷×10⁷ Hessian operator converges very slowly. What property of the spectrum explains it, and what two other tools from this lesson would you try?">
          <p>
            The ratio <M>{String.raw`|\lambda_2/\lambda_1|`}</M> of the two largest eigenvalues in magnitude is close to 1, so the error shrinks only by that factor per step. At 0.97 each digit costs about 76 steps. Two remedies: a shift, which runs on <M>{String.raw`A-\sigma I`}</M> and changes the ratio (a good σ turns 0.97 into 0.85 in the cluster example), and Lanczos through <code>eigsh</code>, which reuses every previous vector and had the top eigenvalue below 10⁻⁸ error in about 20 steps in the widget. Judge both by the residual <M>{String.raw`\lVert A\mathbf{v}-R(\mathbf{v})\mathbf{v}\rVert`}</M>.
          </p>
        </Check>
        <Check q="A system with condition number 10⁴ needs how many CG iterations to cut the error by a factor of 10⁻⁶, compared with steepest descent (whose bound uses κ instead of sqrt(κ))? Give a rough estimate.">
          <p>
            For CG, <M>{String.raw`\sqrt\kappa=100`}</M>, so the factor per step is <M>{String.raw`99/101`}</M>. Solve <M>{String.raw`2\,(99/101)^k = 10^{-6}`}</M>: <M>{String.raw`k=\ln(2\times10^6)/\ln(101/99)\approx 725`}</M>. For steepest descent the factor is <M>{String.raw`(\kappa-1)/(\kappa+1)=9999/10001`}</M>, and <M>{String.raw`k=\ln(10^6)/\ln(10001/9999)\approx 69{,}000`}</M>. The ratio is about 100, which is <M>{String.raw`\sqrt\kappa`}</M>. These are upper bounds, so CG is often faster in practice.
          </p>
        </Check>
        <Check q="You pass a matrix-vector product to eigsh as a LinearOperator, and the eigenvalues it returns are slightly different on every run. Name one possible source in the lesson and how you would check it.">
          <p>
            Two sources. ARPACK starts from a random vector when <code>v0</code> is not given, which only matters if <code>tol</code> is loose: rerun with a fixed <code>v0</code> and <code>tol=0</code>. More seriously, the operator may change between calls, for instance because each <code>matvec</code> uses a fresh minibatch or dropout mask. Then there is no single matrix to find eigenvalues of. Check by calling <code>matvec(v)</code> twice with the same v and comparing the outputs, and test symmetry by comparing <M>{String.raw`\mathbf{u}^\top A\mathbf{v}`}</M> with <M>{String.raw`\mathbf{v}^\top A\mathbf{u}`}</M>.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
