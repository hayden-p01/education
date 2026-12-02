import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { BackpropStepper } from '../widgets/m15b/BackpropStepper'
import { CostCounter } from '../widgets/m15b/CostCounter'
import { GraphFig, OrderFig } from '../widgets/m15b/figures'
import '../styles/m15b.css'

export default function M15bBackprop() {
  return (
    <div className="m15b">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/15a-matrix-gradients#shape-bookkeeping">lesson 15A</Link>: the gradient of a scalar loss has the shape of the thing it differentiates, and a linear layer sends the gradient back through the transpose of <M>{String.raw`W`}</M>.
          </li>
          <li>
            From <Link to="/course/14-derivative-is-linear#the-chain-rule-is-matrix-multiplication">lesson 14</Link>: the chain rule is a product of Jacobians, and the shapes tell you which products make sense.
          </li>
        </ul>
      </Refresher>

      <p>
        A fall-detection model reads a clip of keypoints and ends in one number, the loss. Somewhere in the model are ten million weights, and training needs the slope of that one number with respect to every one of them. Nudging each weight and re-running the model would cost ten million forward passes per step. PyTorch gets all ten million slopes for the price of a small, fixed number of forward passes. How, and what does it pay in exchange? We answer by running a network small enough to do by hand, then asking why the same moves scale.
      </p>

      <H3>JVPs and VJPs</H3>
      <h4>The tiny network, forward and backward by hand</h4>
      <p>
        Take a network with 2 inputs, 2 hidden units and 1 output. The input is <M>{String.raw`\mathbf{x} = (1, 2)^\top`}</M> and the target is <M>{String.raw`t = 1`}</M>. The weights are
      </p>
      <Math>{String.raw`W_1 = \begin{bmatrix}1 & 1\\ 1 & -1\end{bmatrix},\quad \mathbf{b}_1 = \begin{bmatrix}-1\\ 0\end{bmatrix},\quad W_2 = \begin{bmatrix}0.5 & -1\end{bmatrix},\quad b_2 = 0.5`}</Math>
      <p>
        The network computes <M>{String.raw`\mathbf{z} = W_1\mathbf{x} + \mathbf{b}_1`}</M>, then <M>{String.raw`\mathbf{h} = \operatorname{ReLU}(\mathbf{z})`}</M> (ReLU keeps positive entries and turns negative ones into 0), then <M>{String.raw`y = W_2\mathbf{h} + b_2`}</M>, then the loss <M>{String.raw`L = \tfrac12 (y - t)^2`}</M>. Each step is one multiplication, so the forward pass is short:
      </p>
      <Math>{String.raw`\mathbf{z} = \begin{bmatrix}1\cdot 1 + 1\cdot 2 - 1\\ 1\cdot 1 - 1\cdot 2 + 0\end{bmatrix} = \begin{bmatrix}2\\ -1\end{bmatrix},\quad \mathbf{h} = \begin{bmatrix}2\\ 0\end{bmatrix},\quad y = 0.5\cdot 2 - 1\cdot 0 + 0.5 = 1.5,\quad L = \tfrac12(0.5)^2 = 0.125`}</Math>
      <p>
        Unit 2 has a negative input, so ReLU switches it off. Keep that in mind. Now the question: how does <M>{String.raw`L`}</M> change when <M>{String.raw`\mathbf{x}`}</M> moves? The chain rule says to multiply one Jacobian per step (<Link to="/course/14-derivative-is-linear#the-chain-rule-is-matrix-multiplication">lesson 14</Link>). Write each step's Jacobian and its shape, output size by input size:
      </p>
      <ul>
        <li><M>{String.raw`L = \tfrac12(y-t)^2`}</M>: <M>{String.raw`\partial L/\partial y = y - t = 0.5`}</M>, shape 1×1.</li>
        <li><M>{String.raw`y = W_2\mathbf{h} + b_2`}</M>: <M>{String.raw`\partial y/\partial\mathbf{h} = W_2`}</M>, shape 1×2.</li>
        <li><M>{String.raw`\mathbf{h} = \operatorname{ReLU}(\mathbf{z})`}</M>: each output depends only on its own input, with slope 1 if that input is positive and 0 otherwise. So <M>{String.raw`\partial\mathbf{h}/\partial\mathbf{z} = \operatorname{diag}(1, 0)`}</M>, shape 2×2.</li>
        <li><M>{String.raw`\mathbf{z} = W_1\mathbf{x} + \mathbf{b}_1`}</M>: <M>{String.raw`\partial\mathbf{z}/\partial\mathbf{x} = W_1`}</M>, shape 2×2.</li>
      </ul>
      <p>
        The product has shape <M>{String.raw`(1{\times}1)(1{\times}2)(2{\times}2)(2{\times}2) = 1{\times}2`}</M>: one row, because the output is one number. The order of multiplication is ours to choose. Start at the loss end, so every partial result stays a row:
      </p>
      <Math>{String.raw`0.5 \;\to\; 0.5\,[0.5\;\;{-1}] = [0.25\;\;{-0.5}] \;\to\; [0.25\;\;{-0.5}]\begin{bmatrix}1&0\\0&0\end{bmatrix} = [0.25\;\;0] \;\to\; [0.25\;\;0]\begin{bmatrix}1&1\\1&-1\end{bmatrix} = [0.25\;\;0.25]`}</Math>
      <p>
        So <M>{String.raw`\partial L/\partial\mathbf{x} = (0.25, 0.25)`}</M>. Check it by nudging: move <M>{String.raw`x_1`}</M> from 1 to 1.01. Then <M>{String.raw`\mathbf{z} = (2.01, -0.99)`}</M>, <M>{String.raw`y = 0.5\cdot 2.01 + 0.5 = 1.505`}</M> and <M>{String.raw`L = \tfrac12(0.505)^2 = 0.12751`}</M>. The loss rose by 0.00251, which is <M>{String.raw`0.25 \times 0.01`}</M> up to the second-order term. The same running row also gives the weight gradients. Call the gradient arriving at a node <M>{String.raw`\mathbf{g}`}</M>, written as a column as in <Link to="/course/15a-matrix-gradients#shape-bookkeeping">lesson 15A</Link>. Then <M>{String.raw`g_y = 0.5`}</M>, <M>{String.raw`\partial L/\partial W_2 = g_y\mathbf{h}^\top = (1, 0)`}</M>, <M>{String.raw`\mathbf{g}_h = W_2^\top g_y = (0.25, -0.5)`}</M>, <M>{String.raw`\mathbf{g}_z = (0.25, 0)`}</M> (unit 2 is off, so its gradient is cut to 0), <M>{String.raw`\partial L/\partial W_1 = \mathbf{g}_z\mathbf{x}^\top = \begin{bmatrix}0.25 & 0.5\\ 0 & 0\end{bmatrix}`}</M>. The whole forward and backward story is one picture:
      </p>
      <GraphFig />
      <p>
        Look at what each backward step did: it took a row (or column) of sensitivities arriving from the loss side and multiplied it by one node's Jacobian. It never needed the product of all four Jacobians. That is the key move, and it has a name.
      </p>
      <h4>Two ways to use a Jacobian without building it</h4>
      <p>
        On a <Term id="computational-graph">computation graph</Term> (nodes are operations, arrows are values) there are two natural questions. A forward arrow carries a small wiggle of the input along to the output. A backward arrow carries a sensitivity of the output back to the input. Each is a product of a Jacobian <M>{String.raw`J`}</M> (shape <M>{String.raw`m\times n`}</M>) with something small:
      </p>
      <ul>
        <li>The <Term id="jacobian-vector-product">Jacobian-vector product</Term> (JVP) is <M>{String.raw`J\mathbf{v}`}</M>, with <M>{String.raw`\mathbf{v}`}</M> a direction in the input space (length <M>{String.raw`n`}</M>). It answers: if the input moves along <M>{String.raw`\mathbf{v}`}</M>, how does the output move?</li>
        <li>The <Term id="vector-jacobian-product">vector-Jacobian product</Term> (VJP) is <M>{String.raw`\mathbf{u}^\top J = (J^\top\mathbf{u})^\top`}</M>, with <M>{String.raw`\mathbf{u}`}</M> a set of weights on the outputs (length <M>{String.raw`m`}</M>). It answers: if I care about the weighted sum <M>{String.raw`\mathbf{u}^\top\mathbf{y}`}</M>, how does that sum change per unit move of each input?</li>
      </ul>
      <Note kind="question" label="Predict first">
        <p>For a linear layer <M>{String.raw`\mathbf{y} = W\mathbf{x}`}</M> the Jacobian is <M>{String.raw`W`}</M> itself. What are the JVP and the VJP, and which one changes the length of the vector it is given from <M>{String.raw`m`}</M> to <M>{String.raw`n`}</M>?</p>
      </Note>
      <p>
        The JVP is <M>{String.raw`W\mathbf{v}`}</M>, an ordinary forward multiplication. The VJP is <M>{String.raw`W^\top\mathbf{u}`}</M>: it takes a vector of length <M>{String.raw`m`}</M> back to length <M>{String.raw`n`}</M>, which is the reverse trip of <Link to="/course/05b-four-subspaces">lesson 05B</Link>. ReLU is a diagonal mask, so its JVP and VJP are both an elementwise multiplication by 0 and 1. Every layer type has one cheap rule for each, and neither ever forms <M>{String.raw`J`}</M>. Our hand calculation used VJPs. The JVP on the same network wiggles the input along <M>{String.raw`\mathbf{v} = (1, 0)`}</M> and pushes it forward: <M>{String.raw`W_1\mathbf{v} = (1, 1)`}</M>, the mask keeps <M>{String.raw`(1, 0)`}</M>, <M>{String.raw`W_2`}</M> turns that into 0.5, and the loss node scales by <M>{String.raw`y-t = 0.5`}</M> to give 0.25. That is <M>{String.raw`\partial L/\partial x_1`}</M> again, found from the other end.
      </p>
      <p>
        <b>Result.</b> A JVP or a VJP costs about as much as one pass through the function. A full Jacobian takes <M>{String.raw`n`}</M> JVPs (one column per basis vector of the input) or <M>{String.raw`m`}</M> VJPs (one row per basis vector of the output). <b>Intuition.</b> This is the column-versus-row reading of a matrix from <Link to="/course/02-matrix-as-function">lesson 02</Link>: <M>{String.raw`J\mathbf{e}_j`}</M> is column <M>{String.raw`j`}</M>, and <M>{String.raw`\mathbf{e}_i^\top J`}</M> is row <M>{String.raw`i`}</M>. The code below does exactly this on a small map from 3 numbers to 2 and rebuilds the Jacobian both ways.
      </p>
      <Code lang="python" file="jvp_vjp.py">{String.raw`
import torch
from torch.func import jvp, vjp

torch.set_default_dtype(torch.float64)

def f(x):                      # R^3 -> R^2
    return torch.stack([x[0] * x[1] + torch.sin(x[2]), x[1] ** 2 + x[2]])

x = torch.tensor([1.0, 2.0, 0.5])

# One JVP: J v, with v a direction in the INPUT space (shape (3,))
v = torch.tensor([1.0, 0.0, 0.0])
y, Jv = jvp(f, (x,), (v,))
print("y", tuple(y.shape), " J v", tuple(Jv.shape), Jv.tolist())

# One VJP: u^T J, with u a weighting of the OUTPUTS (shape (2,)); the answer lives in the INPUT space
y, vjp_fn = vjp(f, x)
u = torch.tensor([1.0, 0.0])
(uJ,) = vjp_fn(u)
print("u^T J", tuple(uJ.shape), uJ.tolist())

# Rebuild the full 2x3 Jacobian two ways, never asking for J directly
cols = torch.stack([jvp(f, (x,), (e,))[1] for e in torch.eye(3)], dim=1)   # 3 JVPs, one column each
rows = torch.stack([vjp_fn(e)[0] for e in torch.eye(2)], dim=0)            # 2 VJPs, one row each
J = torch.autograd.functional.jacobian(f, x)
print("J shape", tuple(J.shape))
print("columns from JVPs match:", torch.allclose(cols, J))
print("rows from VJPs match:   ", torch.allclose(rows, J))
# prints: y (2,)  J v (2,) [2.0, 0.0]
# prints: u^T J (3,) [2.0, 1.0, 0.8775825618903728]
# prints: J shape (2, 3)
# prints: columns from JVPs match: True
# prints: rows from VJPs match:    True
`}</Code>
      <p>
        Three JVPs or two VJPs, the same matrix. Which is cheaper depends on whether the map has more inputs or more outputs. That is the next section.
      </p>

      <H3>Forward mode versus reverse mode</H3>
      <p>
        A deep network is a chain of maps, so its Jacobian is a chain of matrices, <M>{String.raw`J = J_k\cdots J_2 J_1`}</M>. Matrix multiplication is associative, so we may group it any way we like. Starting at the right end, with a vector entering at the input, is <Term id="forward-mode">forward mode</Term>. Starting at the left end, with a row vector entering at the output, is <Term id="reverse-mode">reverse mode</Term>. The answer is the same. The cost is not.
      </p>
      <Note kind="question" label="Predict first">
        <p>A loss has one output (<M>{String.raw`m = 1`}</M>). Start from the left with a row <M>{String.raw`\mathbf{u}^\top`}</M>. What shape is every partial product? Now start from the right with full matrices. Which grouping do you expect to be cheaper when there are ten million inputs?</p>
      </Note>
      <OrderFig />
      <h4>Derivation: why the order of the product matters</h4>
      <p>Take four Jacobians with <M>{String.raw`n`}</M> inputs, hidden width <M>{String.raw`w`}</M> and one output: <M>{String.raw`J_1`}</M> is <M>{String.raw`w\times n`}</M>, <M>{String.raw`J_2`}</M> and <M>{String.raw`J_3`}</M> are <M>{String.raw`w\times w`}</M>, and <M>{String.raw`J_4`}</M> is <M>{String.raw`1\times w`}</M>. Multiplying an <M>{String.raw`a\times b`}</M> matrix by a <M>{String.raw`b\times c`}</M> matrix costs <M>{String.raw`abc`}</M> multiply-adds.</p>
      <ol>
        <li>From the right: <M>{String.raw`J_2J_1`}</M> is <M>{String.raw`w\cdot w\cdot n`}</M>, then <M>{String.raw`J_3(J_2J_1)`}</M> is <M>{String.raw`w\cdot w\cdot n`}</M> again, then <M>{String.raw`J_4(\cdots)`}</M> is <M>{String.raw`1\cdot w\cdot n`}</M>. Every partial product is a full <M>{String.raw`w\times n`}</M> matrix.</li>
        <li>From the left: <M>{String.raw`J_4J_3`}</M> is <M>{String.raw`1\cdot w\cdot w`}</M>, then <M>{String.raw`(J_4J_3)J_2`}</M> is <M>{String.raw`1\cdot w\cdot w`}</M>, then <M>{String.raw`(\cdots)J_1`}</M> is <M>{String.raw`1\cdot w\cdot n`}</M>. Every partial product is a single row.</li>
      </ol>
      <Math>{String.raw`\text{forward: } 2w^2 n + wn, \qquad \text{reverse: } 2w^2 + wn`}</Math>
      <p>
        With <M>{String.raw`n = 1000`}</M> and <M>{String.raw`w = 100`}</M> that is 20,100,000 against 120,000 multiply-adds, a factor of about 170. The insight: the expensive <M>{String.raw`w^2`}</M> terms are multiplied by the width of whatever matrix you carry along. Reverse mode carries <M>{String.raw`m`}</M> rows, forward mode carries <M>{String.raw`n`}</M> columns. With a scalar loss, <M>{String.raw`m = 1`}</M>.
      </p>
      <Table label="Forward mode versus reverse mode">
        <thead>
          <tr>
            <th>Mode</th>
            <th>One sweep gives</th>
            <th>Sweeps for the full Jacobian</th>
            <th>Must keep in memory</th>
            <th>Wins when</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Forward (JVP)</td>
            <td>one column, <M>{String.raw`J\mathbf{v}`}</M></td>
            <td className="num"><M>{String.raw`n`}</M></td>
            <td>the current tangent only</td>
            <td>few inputs, many outputs</td>
          </tr>
          <tr>
            <td>Reverse (VJP)</td>
            <td>one row, <M>{String.raw`\mathbf{u}^\top J`}</M></td>
            <td className="num"><M>{String.raw`m`}</M></td>
            <td>every layer's forward values</td>
            <td>many inputs, few outputs (a scalar loss)</td>
          </tr>
        </tbody>
      </Table>
      <p>
        Play with the counter below. Press Step to sweep the number of outputs <M>{String.raw`m`}</M> from 1 up to ten million while the number of inputs stays at a million, and find the point where the two bars cross.
      </p>
      <CostCounter />
      <p>
        <b>Result.</b> For one scalar loss and a million parameters, one backward sweep returns the whole gradient. Baydin and co-authors note that automatic differentiation raises the arithmetic by no more than a small constant factor, which is why a training step costs a few times a forward pass and not a million. <b>Intuition.</b> The backward sweep reuses the same graph the forward pass already walked, one local rule per node. The price is memory. Each backward rule needs forward values: the ReLU mask needs <M>{String.raw`\mathbf{z}`}</M>, and the weight gradient <M>{String.raw`g\mathbf{h}^\top`}</M> needs <M>{String.raw`\mathbf{h}`}</M>. So the forward pass must store them all until the backward pass uses them. Rumelhart, Hinton and Williams say the same in 1986: "the output levels of the units in the intermediate layers during the forward pass are required for performing the backward pass".
      </p>
      <Code lang="python" file="count_madds.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
n, w, m = 1000, 100, 1                       # inputs, hidden width, outputs
J1 = rng.normal(size=(w, n))                 # first layer Jacobian
J2 = rng.normal(size=(w, w))
J3 = rng.normal(size=(w, w))
J4 = rng.normal(size=(m, w))                 # last layer Jacobian, one output

def madds(A, B):                             # multiply-adds to form A @ B
    return A.shape[0] * A.shape[1] * B.shape[1]

# forward order: start at the input end, J4 @ (J3 @ (J2 @ J1)). Partial products are w x n.
cost_f = 0
P = J1
for J in (J2, J3, J4):
    cost_f += madds(J, P)
    P = J @ P
fwd = P

# reverse order: start at the output end, ((J4 @ J3) @ J2) @ J1. Partial products are 1 x w.
cost_r = 0
P = J4
for J in (J3, J2, J1):
    cost_r += madds(P, J)
    P = P @ J
rev = P

print("result shapes:", fwd.shape, rev.shape)
print("same answer:", np.allclose(fwd, rev))
print("forward order multiply-adds:", cost_f)
print("reverse order multiply-adds:", cost_r)
print("ratio:", round(cost_f / cost_r, 1))
# prints: result shapes: (1, 1000) (1, 1000)
# prints: same answer: True
# prints: forward order multiply-adds: 20100000
# prints: reverse order multiply-adds: 120000
# prints: ratio: 167.5
`}</Code>
      <p>
        The counts match the derivation. Notice also that forward mode needs no stored activations: it carries one tangent forward and can discard each layer as it goes. Reverse mode cannot. That makes the memory the real limit in practice, and there is a standard trade. Store only every few layers (<Term id="gradient-checkpointing">gradient checkpointing</Term>), and recompute the layers in between when the backward pass reaches them. For a network of <M>{String.raw`k`}</M> layers, storing about <M>{String.raw`\sqrt{k}`}</M> checkpoints leaves memory near <M>{String.raw`2\sqrt{k}`}</M> layers, at the price of roughly one more forward pass. Tick "Checkpoint the reverse pass" in the counter and watch memory fall while the arithmetic rises.
      </p>
      <InTheWild title="PyTorch autograd and JAX" field="Deep learning">
        <p>
          PyTorch records each operation while the forward pass runs and keeps the tensors the backward rules need. Calling <code>loss.backward()</code> then walks that recorded graph in reverse and applies one local rule per node. In JAX, the cookbook states that <code>grad</code> is built on reverse mode, and <code>grad(f)(x)</code> equals <code>vjp(f, x)[1](1.0)</code>: a VJP with the output weight set to 1. Both libraries also expose forward mode (<code>jvp</code>, <code>jacfwd</code>) and reverse mode (<code>vjp</code>, <code>jacrev</code>).
        </p>
      </InTheWild>
      <InTheWild title="Gradient checkpointing" field="Training">
        <p>
          PyTorch's <code>torch.utils.checkpoint</code> is described as a technique that "trades compute for memory": the tensors it does not save are recomputed by re-running the function in the backward pass. Chen, Xu, Zhang and Guestrin (2016) showed that this brings the memory for an <M>{String.raw`n`}</M>-layer network down to <M>{String.raw`O(\sqrt{n})`}</M>, for about one extra forward pass per mini-batch. Wrap the heaviest blocks first.
        </p>
      </InTheWild>
      <GoesWrong
        title="jacfwd on a scalar loss"
        symptom="Computing the gradient of a loss with a million parameters through torch.func.jacfwd takes minutes, or runs out of memory, while loss.backward() on the same model takes milliseconds."
        cause="Forward mode returns one column of the Jacobian per sweep. A scalar loss has a 1 by n Jacobian with n = one million columns, so jacfwd runs about a million JVP sweeps. The library helpers do not choose the mode for you."
        fix={
          <>
            Use <code>jacrev</code> (or just <code>.backward()</code>) when there are more inputs than outputs, and <code>jacfwd</code> when there are more outputs than inputs. The JAX documentation says the same: <code>jacfwd</code> suits tall Jacobians and <code>jacrev</code> wide ones.
          </>
        }
      />

      <H3>Backprop through a two-layer network</H3>
      <p>
        Now the general statement, with vector sizes. The input <M>{String.raw`\mathbf{x}`}</M> has length <M>{String.raw`n`}</M>, the hidden layer has <M>{String.raw`p`}</M> units, and the output has length <M>{String.raw`m`}</M>. The network is
      </p>
      <Math>{String.raw`\mathbf{z} = W_1\mathbf{x} + \mathbf{b}_1,\quad \mathbf{h} = \operatorname{ReLU}(\mathbf{z}),\quad \mathbf{y} = W_2\mathbf{h} + \mathbf{b}_2,\quad L = \tfrac12\lVert\mathbf{y}-\mathbf{t}\rVert^2`}</Math>
      <p>
        with <M>{String.raw`W_1`}</M> of shape <M>{String.raw`p\times n`}</M> and <M>{String.raw`W_2`}</M> of shape <M>{String.raw`m\times p`}</M>. The forward pass stores <M>{String.raw`\mathbf{x}, \mathbf{z}, \mathbf{h}, \mathbf{y}`}</M>. Our hand example had <M>{String.raw`n = p = 2`}</M> and <M>{String.raw`m = 1`}</M>.
      </p>
      <Note kind="question" label="Predict first">
        <p>The Jacobian of ReLU is diagonal with entries 0 or 1. What does its VJP do to a gradient arriving from above, and what happens to the weights feeding a unit whose <M>{String.raw`z_i`}</M> is negative?</p>
      </Note>
      <h4>Derivation: the backward pass of a two-layer net</h4>
      <p>Walk the graph from the loss. At each node, take the gradient arriving from above and apply that node's VJP. The shapes decide the transposes, by the rule of <Link to="/course/15a-matrix-gradients#shape-bookkeeping">lesson 15A</Link>.</p>
      <ol>
        <li>Loss node. Differentiate <M>{String.raw`\tfrac12\lVert\mathbf{y}-\mathbf{t}\rVert^2`}</M>: the gradient is <M>{String.raw`\mathbf{g}_y = \mathbf{y} - \mathbf{t}`}</M>, shape <M>{String.raw`m\times 1`}</M>.</li>
        <li>Second linear node. Output entry <M>{String.raw`y_i`}</M> uses only row <M>{String.raw`i`}</M> of <M>{String.raw`W_2`}</M>, through the factor <M>{String.raw`h_j`}</M>. So the weight gradient is an outer product, and the signal sent back is the transpose product:</li>
      </ol>
      <Math>{String.raw`\frac{\partial L}{\partial W_2} = \mathbf{g}_y\,\mathbf{h}^\top\;(m\times p),\qquad \frac{\partial L}{\partial \mathbf{b}_2} = \mathbf{g}_y,\qquad \mathbf{g}_h = W_2^\top\mathbf{g}_y\;(p\times 1)`}</Math>
      <ol start={3}>
        <li>ReLU node. Its Jacobian is <M>{String.raw`D = \operatorname{diag}(\mathbb{1}[\mathbf{z}>0])`}</M>, symmetric, so the VJP is a mask: <M>{String.raw`\mathbf{g}_z = \mathbf{g}_h \odot \mathbb{1}[\mathbf{z}>0]`}</M> (<M>{String.raw`\odot`}</M> is entrywise multiplication).</li>
        <li>First linear node, the same pattern as step 2:</li>
      </ol>
      <Math>{String.raw`\frac{\partial L}{\partial W_1} = \mathbf{g}_z\,\mathbf{x}^\top\;(p\times n),\qquad \frac{\partial L}{\partial \mathbf{b}_1} = \mathbf{g}_z,\qquad \mathbf{g}_x = W_1^\top\mathbf{g}_z\;(n\times 1)`}</Math>
      <p>
        The insight: backprop is the chain rule evaluated from the left. Each line is the same two-part move. Send the incoming gradient back through the transpose of the node's weights, and multiply it by the stored input to get that node's own weight gradient. Check against the hand numbers: <M>{String.raw`\mathbf{g}_y = 0.5`}</M>, <M>{String.raw`\mathbf{g}_h = (0.25, -0.5)`}</M>, <M>{String.raw`\mathbf{g}_z = (0.25, 0)`}</M>, <M>{String.raw`\partial L/\partial W_1`}</M> has a zero second row. Step through it yourself and then change the numbers.
      </p>
      <BackpropStepper />
      <p>
        <b>Result.</b> The ReLU mask is why a unit with <M>{String.raw`z_i < 0`}</M> passes nothing back. Its row of <M>{String.raw`\partial L/\partial W_1`}</M> is zero, and so is its entry of <M>{String.raw`\mathbf{g}_x`}</M>. Choose "both units dead" in the stepper: every gradient except <M>{String.raw`\mathbf{b}_2`}</M> becomes 0. A hidden unit that is negative for every example is a <Term id="dead-relu">dead ReLU</Term>. <b>Intuition.</b> With zero gradient its incoming weights never move, so nothing pushes it back to life. Its outgoing weights get no gradient either, because <M>{String.raw`h_i = 0`}</M> makes <M>{String.raw`\mathbf{g}_y h_i`}</M> vanish.
      </p>
      <Code lang="python" file="backprop_by_hand.py">{String.raw`
import numpy as np
import torch

torch.set_default_dtype(torch.float64)

# The tiny network of the lesson, by hand in NumPy (float64)
x = np.array([1.0, 2.0])
W1 = np.array([[1.0, 1.0], [1.0, -1.0]]); b1 = np.array([-1.0, 0.0])
W2 = np.array([[0.5, -1.0]]);              b2 = np.array([0.5])
t = np.array([1.0])

z = W1 @ x + b1                  # (2,)
h = np.maximum(z, 0.0)           # (2,)
y = W2 @ h + b2                  # (1,)
L = 0.5 * np.sum((y - t) ** 2)

g_y = y - t                      # (1,)
dW2 = np.outer(g_y, h)           # (1, 2)
db2 = g_y                        # (1,)
g_h = W2.T @ g_y                 # (2,)
g_z = g_h * (z > 0) + 0.0        # (2,)  the ReLU mask
dW1 = np.outer(g_z, x) + 0.0     # (2, 2)
db1 = g_z                        # (2,)
g_x = W1.T @ g_z                 # (2,)
print("z", z, "h", h, "y", y, "L", L)
print("g_y", g_y, "g_h", g_h, "g_z", g_z)
print("dW1", dW1.tolist(), "dW2", dW2.tolist(), "g_x", g_x)

# The same network in PyTorch, float64, gradients from autograd
T = lambda a: torch.tensor(a, requires_grad=True)
xt, W1t, b1t, W2t, b2t = T(x), T(W1), T(b1), T(W2), T(b2)
Lt = 0.5 * ((W2t @ torch.relu(W1t @ xt + b1t) + b2t - torch.tensor(t)) ** 2).sum()
Lt.backward()
diffs = [np.abs(g_x - xt.grad.numpy()).max(), np.abs(dW1 - W1t.grad.numpy()).max(),
         np.abs(db1 - b1t.grad.numpy()).max(), np.abs(dW2 - W2t.grad.numpy()).max(),
         np.abs(db2 - b2t.grad.numpy()).max()]
print("largest gradient difference:", max(diffs))

# Forward mode on the same net: one JVP per input direction, two sweeps for g_x
from torch.func import jvp
loss = lambda xx: 0.5 * ((W2t.detach() @ torch.relu(W1t.detach() @ xx + b1t.detach()) + b2t.detach() - torch.tensor(t)) ** 2).sum()
cols = [jvp(loss, (torch.tensor(x),), (e,))[1].item() for e in torch.eye(2)]
print("forward mode, 2 sweeps:", cols, " reverse mode, 1 sweep:", g_x.tolist())
# prints: z [ 2. -1.] h [2. 0.] y [1.5] L 0.125
# prints: g_y [0.5] g_h [ 0.25 -0.5 ] g_z [0.25 0.  ]
# prints: dW1 [[0.25, 0.5], [0.0, 0.0]] dW2 [[1.0, 0.0]] g_x [0.25 0.25]
# prints: largest gradient difference: 0.0
# prints: forward mode, 2 sweeps: [0.25, 0.25]  reverse mode, 1 sweep: [0.25, 0.25]
`}</Code>
      <p>
        The hand-written gradients agree with autograd to the last bit here, because every number is a short binary fraction. On real data expect agreement near 1e-16 in float64. A hand-written backward is worth testing like this, ideally with the gradient check of <Link to="/course/15a-matrix-gradients#checking-gradients-numerically">lesson 15A</Link>.
      </p>
      <h4>Running example: fall detection, one loss, millions of weights</h4>
      <p>
        Train a pose network and a temporal classifier on keypoint clips and every batch gives one scalar loss and millions of weights. Reverse mode returns every weight gradient in one backward sweep. But the backward pass needs the stored activations of every frame in the clip. As an illustration, if one frame's backbone stores 50 million activation numbers, a 32-frame clip stored in float32 holds 32 × 50M × 4 bytes = 6.4 GB per example, and doubling the clip length doubles it. So clip length and batch size are limited by memory, not compute. Checkpointing the backbone, or shortening clips, is the usual fix.
      </p>
      <GoesWrong
        title="Gradients that explode or vanish through many layers"
        symptom="The loss goes to NaN after a few steps, or the first layers of a deep network barely change while the last ones train. Printing the gradient norm per layer shows it growing or shrinking by a constant factor per layer."
        cause={
          <>
            The backward pass multiplies one Jacobian per layer. If each has largest singular value above 1 the product grows exponentially with depth. If below 1 it shrinks exponentially. In the block below, a 30-layer ReLU stack with weights scaled by 0.7 times the He (standard ReLU) scale loses a factor of about 4000 between layer 30 and layer 1, and scaling by 1.4 gains a factor of about 100,000.
          </>
        }
        fix="Print the gradient norm per layer on the first batch. Use a sensible initialization (He for ReLU), normalization layers and residual connections, and clip the global gradient norm."
      >
        <Code lang="python" file="gradient_norms.py">{String.raw`
import torch

torch.manual_seed(0)
torch.set_default_dtype(torch.float64)
width, depth = 64, 30

def grad_norms_per_layer(gain):
    layers = [torch.nn.Linear(width, width) for _ in range(depth)]
    for l in layers:
        torch.nn.init.normal_(l.weight, std=gain * (2.0 / width) ** 0.5)   # gain 1 is He init for ReLU
        torch.nn.init.zeros_(l.bias)
    h = torch.randn(16, width)
    acts = []
    for l in layers:
        h = torch.relu(l(h))
        h.retain_grad()                      # keep dL/dh for this layer's output
        acts.append(h)
    loss = h.pow(2).mean()
    loss.backward()
    return [a.grad.norm().item() for a in acts]

for gain in (0.7, 1.0, 1.4):
    g = grad_norms_per_layer(gain)
    print(f"gain {gain}: |dL/dh| at layer 30 = {g[29]:.1e}, layer 15 = {g[14]:.1e}, layer 1 = {g[0]:.1e}")
# prints: gain 0.7: |dL/dh| at layer 30 = 2.4e-06, layer 15 = 6.1e-08, layer 1 = 6.3e-10
# prints: gain 1.0: |dL/dh| at layer 30 = 1.1e-01, layer 15 = 6.3e-01, layer 1 = 1.2e+00
# prints: gain 1.4: |dL/dh| at layer 30 = 1.5e+03, layer 15 = 1.1e+06, layer 1 = 2.0e+08
`}</Code>
      </GoesWrong>

      <ReadingPaper
        paper="Rumelhart, Hinton and Williams, Learning representations by back-propagating errors (Nature, 1986)"
        href="https://www.nature.com/articles/323533a0"
        read={[
          <>The paragraph that starts "The simplest form of the learning procedure": layered networks, with equations (1) and (2) for a unit's total input and output.</>,
          <>From "The aim is to find a set of weights" to equation (7), including the paragraph that starts "The backward pass": the whole algorithm in about twenty lines.</>,
          <>Equations (8) and (9): the weight update, plain and with momentum.</>,
        ]}
        skip={[
          <>The captions of Figs 1 to 4 (symmetry detection and the family trees) on a first pass. They show what the hidden units learned, not how the algorithm works.</>,
          <>Fig. 5 and the paragraph on recurrent nets, except for one sentence: the forward values of every step must be stored for the backward pass.</>,
        ]}
        notation={[
          [<M key="a">{String.raw`x_j`}</M>, <M key="b">{String.raw`\mathbf{z}`}</M>, 'total input to unit j (our pre-activation)'],
          [<M key="c">{String.raw`y_j`}</M>, <M key="d">{String.raw`\mathbf{h}`}</M>, 'output of unit j (our activation h, or y for the last layer)'],
          [<M key="e">{String.raw`w_{ji}`}</M>, <M key="f">{String.raw`W_{ji}`}</M>, 'weight on the connection from unit i to unit j'],
          [<M key="g">{String.raw`d_j`}</M>, <M key="h">{String.raw`\mathbf{t}`}</M>, 'desired output (our target)'],
          [<M key="i">{String.raw`E`}</M>, <M key="j">{String.raw`L`}</M>, 'total error (our loss)'],
          [<M key="k">{String.raw`\partial E/\partial x_j`}</M>, <M key="l">{String.raw`\mathbf{g}_z`}</M>, 'the backward quantity at a unit, our VJP result'],
        ]}
        keyFigure={
          <>
            Equations (4) to (7), on pages 534 and 535. Equation (4) gives <M>{String.raw`\partial E/\partial y_j = y_j - d_j`}</M>, which is our <M>{String.raw`\mathbf{g}_y`}</M>. Equation (5) multiplies by the unit's slope (the paper uses a sigmoid, we use the ReLU mask). Equation (6) gives <M>{String.raw`\partial E/\partial w_{ji} = \partial E/\partial x_j\;y_i`}</M>, our outer product <M>{String.raw`\mathbf{g}_z\mathbf{x}^\top`}</M>. Equation (7) sums <M>{String.raw`\partial E/\partial x_j\;w_{ji}`}</M> over the units j above, which is our <M>{String.raw`W^\top\mathbf{g}`}</M>. Then the paper says to repeat for earlier layers.
          </>
        }
        claims={[
          ['A simple gradient procedure can train layered networks with hidden units, which the abstract contrasts with earlier, simpler methods such as the perceptron-convergence procedure.', 'Two worked tasks: mirror-symmetry detection (Fig. 1, learned in 1,425 sweeps over the 64 inputs, using two hidden units) and the two family trees (Figs 2 to 4, trained on 100 of the 104 triples).'],
          ['The hidden units come to represent useful features of the task.', 'Fig. 4 shows the hidden units for people encoding nationality and generation. The paper reports that the network generalizes to the four held-out triples.'],
          ['Local minima are a drawback in principle but rarely a problem in practice.', 'Stated from experience with many tasks, with no experiment in the paper to back it.'],
        ]}
      />

      <FurtherReading
        items={[
          {
            title: 'Baydin, Pearlmutter, Radul and Siskind, Automatic differentiation in machine learning: a survey (JMLR, 2018)',
            href: 'https://arxiv.org/abs/1502.05767',
            why: 'Section 3 walks the same small function through forward mode and reverse mode as traces, and section 5 states the small-constant-factor cost of AD.',
          },
          {
            title: 'Andrej Karpathy, The spelled-out intro to neural networks and backpropagation: building micrograd',
            href: 'https://karpathy.ai/zero-to-hero.html',
            why: 'A 2 hour 25 minute video that builds a tiny autograd engine live, so every backward rule above becomes a few lines of Python.',
          },
          {
            title: 'Chen, Xu, Zhang and Guestrin, Training deep nets with sublinear memory cost (2016)',
            href: 'https://arxiv.org/abs/1604.06174',
            why: 'The paper behind gradient checkpointing, with the square-root memory result.',
          },
        ]}
      />

      <Note label="Practical takeaway">
        <p>
          For one scalar loss, call <code>loss.backward()</code> once per step: the gradient of every parameter costs a few forward passes, not millions. Budget memory for the stored activations (it grows with batch size and depth), and when you run out, try <code>torch.utils.checkpoint</code> on the heaviest blocks before you shrink the batch. Use <code>jacrev</code> when the Jacobian is wide and <code>jacfwd</code> when it is tall. On a new model, print the gradient norm per layer on the first batch.
        </p>
      </Note>

      <Checks>
        <Check q="You need the gradient of one scalar loss with respect to ten million parameters. Explain why reverse mode takes about one backward sweep and forward mode takes ten million, using the shape of the product of Jacobians.">
          <p>
            The Jacobian of the loss is <M>{String.raw`1\times 10^7`}</M>: one row, ten million columns. A VJP with <M>{String.raw`\mathbf{u} = 1`}</M> returns that whole row in one backward sweep, and every partial product on the way is a single row. A JVP returns one column, so forward mode needs ten million sweeps, and its partial products are full <M>{String.raw`w\times 10^7`}</M> matrices. The cost counter shows the same ratio: with <M>{String.raw`m = 1`}</M> the forward cost is about <M>{String.raw`n`}</M> times the reverse cost.
          </p>
        </Check>
        <Check q="A hidden ReLU unit has a negative pre-activation for every example in the batch. What are the gradients of its incoming weights, and what does that say about a dead unit?">
          <p>
            For each example, the mask <M>{String.raw`\mathbb{1}[z_i>0]`}</M> is 0, so <M>{String.raw`g_{z,i} = 0`}</M>. Its row of <M>{String.raw`\partial L/\partial W_1`}</M> is the sum over examples of <M>{String.raw`g_{z,i}\,\mathbf{x}^\top`}</M>, which is zero, and the same holds for its bias. Gradient descent moves the weights by nothing, so the unit stays dead. The tiny network shows it: unit 2 has <M>{String.raw`z_2 = -1`}</M>, and the second row of <M>{String.raw`\partial L/\partial W_1`}</M> is <M>{String.raw`(0, 0)`}</M>.
          </p>
        </Check>
        <Check q="Reverse mode needs the forward activations. Name one way to cut that memory and say what you pay for it.">
          <p>
            Gradient checkpointing. Store the activations of only about <M>{String.raw`\sqrt{k}`}</M> of <M>{String.raw`k`}</M> layers and recompute the rest from the nearest checkpoint during the backward pass. For <M>{String.raw`k = 100`}</M> layers you hold about 20 layers instead of 100, a fivefold saving, and you pay roughly one extra forward pass of compute per step.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
