import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { AttentionScale } from '../widgets/d3/AttentionScale'
import { LayerByLayer } from '../widgets/d3/LayerByLayer'
import { RankDial } from '../widgets/d3/RankDial'
import { AttentionShapes } from '../widgets/d3/figures'
import '../styles/d3.css'

export default function D3NeuralNetworks() {
  return (
    <div className="d3">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/00-the-map#three-pictures-arrows-grids-and-data">lesson 00</Link> and <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>: a layer of a network is a matrix, and the columns of a matrix are where the basis vectors land.
          </li>
          <li>
            From <Link to="/course/12b-using-the-svd#low-rank-the-eckart-young-theorem">lesson 12B</Link> and <Link to="/course/13-pca-and-low-rank#low-rank-is-everywhere-from-eigenfaces-to-lora">lesson 13</Link>: the best rank-r approximation keeps the top r singular directions, and the error is exactly the dropped singular values.
          </li>
          <li>
            From <Link to="/course/15b-backprop#backprop-through-a-two-layer-network">lesson 15B</Link>: backprop multiplies the layers' Jacobians from the output backwards.
          </li>
        </ul>
      </Refresher>

      <p>
        Strip the names off a transformer and what is left? The fall detector from your own projects ends in a few lines of code: a temporal model produces a 64-number feature, and a linear layer turns it into two logits, fall and no fall. Which parts of that model are matrices, which parts are not, and why can people adapt a model with billions of weights by training a tiny slice of it? This lesson uses the whole toolkit on one object. There is no new theory. Every claim below leans on a lesson you have already done, and the links say which.
      </p>

      <H3>A layer is a linear map plus a bend</H3>
      <p>
        Take a layer with two inputs and two outputs, with a weight matrix <M>{String.raw`W`}</M> and a bias vector <M>{String.raw`\mathbf{b}`}</M>. By hand, use
      </p>
      <Math>{String.raw`W = \begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}, \qquad \mathbf{b} = \begin{bmatrix} 0 \\ -1 \end{bmatrix}`}</Math>
      <p>
        and push two points through it. For <M>{String.raw`\mathbf{x} = (2, 1)`}</M> the matrix gives <M>{String.raw`W\mathbf{x} = (3, 1)`}</M>, the bias shifts that to <M>{String.raw`(3, 0)`}</M>, and the <Term id="relu">ReLU</Term>, which replaces every negative entry by 0, leaves <M>{String.raw`(3, 0)`}</M> alone. For <M>{String.raw`\mathbf{x} = (0, 1)`}</M> the matrix gives <M>{String.raw`(1, -1)`}</M>, the bias gives <M>{String.raw`(1, -2)`}</M>, and the ReLU flattens the second entry: the output is <M>{String.raw`(1, 0)`}</M>. The first step is a linear map, the grid moving as in <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>. The second slides the whole grid. The third is the only step that is not linear, and it is the bend.
      </p>
      <Note kind="question" label="Predict first">
        <p>The second ReLU unit looks at <M>{String.raw`x_1 - x_2 - 1`}</M>, which is the dot product of the row <M>{String.raw`(1, -1)`}</M> with <M>{String.raw`\mathbf{x}`}</M>, plus the bias (<Link to="/course/06-dot-products-and-projection#a-row-vector-is-a-function">lesson 06</Link>). Where in the input plane will the grid be cut, and what happens to the points on the losing side?</p>
      </Note>
      <p>
        The cut is the line where that number is zero, a line perpendicular to the row. Points on the positive side pass through unchanged. Points on the negative side have the unit's output set to 0, so they are all pressed flat onto the axis. Each row of <M>{String.raw`W`}</M> therefore contributes one fold line. Try it. Press Step, or drag the Stage slider, to walk through the four stages, and change the entries of <M>{String.raw`W_1`}</M> to move the fold lines.
      </p>
      <LayerByLayer />
      <p>
        Look at what the probe point teaches. Inside any one colored region the same units are on, so the layer is exactly a matrix, namely <M>{String.raw`W_2 D W_1`}</M> where <M>{String.raw`D`}</M> is a diagonal matrix of 1s for units that are on and 0s for units that are off. In the hand example, with the second unit off and the first on, <M>{String.raw`D W = \begin{bmatrix} 1 & 1 \\ 0 & 0 \end{bmatrix}`}</M>: the whole region is squashed onto a line, which is the rank-1 map you can read off the widget's readout. This is the Jacobian of <Link to="/course/14-derivative-is-linear#zoom-in-until-it-looks-linear">lesson 14</Link>. <b>Result.</b> A ReLU network is piecewise linear: one matrix per region, and the matrix changes only when you cross a fold. <b>Intuition.</b> Zoom in far enough and every smooth network looks like a matrix; a ReLU network is already a matrix at every scale until you reach a fold.
      </p>
      <Note kind="key" label="Quick refresher: shapes in code">
        <p>The course math writes <M>{String.raw`W\mathbf{x} + \mathbf{b}`}</M> with columns. In PyTorch, <code>nn.Linear(in, out)</code> stores the weight <M>{String.raw`W`}</M> with shape <code>(out, in)</code> and computes <code>x @ W.T + b</code> on a batch <code>x</code> of shape <code>(batch, in)</code>, one row per example. It is the same map: row <M>{String.raw`\mathbf{x}_i^\top`}</M> becomes <M>{String.raw`(W\mathbf{x}_i)^\top = \mathbf{x}_i^\top W^\top`}</M>. For the fall detector head, <code>nn.Linear(64, 2)</code> holds a weight of shape (2, 64): 128 numbers plus 2 biases. Its two rows are the two directions in feature space that the logits compare the feature against.</p>
      </Note>
      <GoesWrong
        title="A layer applied as W x versus x Wᵀ"
        symptom="A hand-written head runs on a batch without any error but gives near-chance accuracy, or a square weight silently produces wrong values while only non-square weights raise a shape error."
        cause="nn.Linear stores W as (out, in) and computes x @ W.T for row-batched x. Writing x @ W, or W @ x on a batch, contracts the wrong axis. If in equals out, the shapes still match and nothing complains."
        fix="Assert shapes at every layer, test with out different from in, and compare your layer to nn.Linear on a random batch with torch.allclose."
      />
      <h4>Why the bend is needed</h4>
      <p>
        Two linear layers in a row are one: <M>{String.raw`W_2(W_1\mathbf{x}) = (W_2W_1)\mathbf{x}`}</M>, by the composition rule of <Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>. Stacking matrices without a bend gives no new power. It is worse than that: the product can only lose rank.
      </p>
      <h4>Derivation: a product of matrices cannot gain rank</h4>
      <p>Let <M>{String.raw`W_1`}</M> be <M>{String.raw`k \times n`}</M> and <M>{String.raw`W_2`}</M> be <M>{String.raw`m \times k`}</M>, so <M>{String.raw`W_2W_1`}</M> is <M>{String.raw`m \times n`}</M>.</p>
      <Math>{String.raw`\operatorname{rank}(W_2W_1) \le \operatorname{rank}(W_1) \quad\text{because}\quad C(W_2W_1) = W_2\,C(W_1)`}</Math>
      <p>The outputs of the product are <M>{String.raw`W_2`}</M> applied to the outputs of <M>{String.raw`W_1`}</M>, and a linear map cannot turn a space of dimension <M>{String.raw`\operatorname{rank}(W_1)`}</M> into one that is larger.</p>
      <Math>{String.raw`\operatorname{rank}(W_2W_1) \le \operatorname{rank}(W_2) \quad\text{because}\quad C(W_2W_1) \subseteq C(W_2)`}</Math>
      <p>Every output of the product is some <M>{String.raw`W_2\mathbf{y}`}</M>, which is already in the column space of <M>{String.raw`W_2`}</M> (<Link to="/course/05a-column-and-null-space#column-space-every-output-you-can-reach">lesson 05A</Link>).</p>
      <p>
        The insight: the rank of a chain is at most the rank of its weakest link, and a link of width <M>{String.raw`k`}</M> has rank at most <M>{String.raw`k`}</M>. A <M>{String.raw`100 \to 3 \to 100`}</M> network with no bend is a rank-3 map on 100 dimensions, however large its weights are. This is the same thin bottleneck you met in <Link to="/course/12b-using-the-svd#low-rank-the-eckart-young-theorem">lesson 12B</Link>. With bends, the folds compose, and the number of linear pieces grows quickly with depth. XOR, which no single line separates, becomes easy: two ReLU units that both read <M>{String.raw`x_1 + x_2`}</M> with biases 0 and -1, and a readout <M>{String.raw`h_1 - 2h_2`}</M>.
      </p>
      <Code lang="python" file="layer_maps.py">{String.raw`
import numpy as np
import torch
import torch.nn as nn

torch.manual_seed(0)

# 1. nn.Linear stores W as (out, in) and computes x @ W.T + b on row-batched x
lin = nn.Linear(3, 2)                       # in = 3, out = 2
x = torch.randn(5, 3)                       # (batch, in)
print("weight", tuple(lin.weight.shape), " x", tuple(x.shape))
same = torch.allclose(lin(x), x @ lin.weight.T + lin.bias, atol=1e-6)
col = torch.allclose(lin(x)[0], lin.weight @ x[0] + lin.bias, atol=1e-6)
print("x @ W.T + b matches:", same, "  W x + b on one column matches:", col)

# 2. A tiny ReLU net is one matrix inside each region: f(x + h) = f(x) + J h
net = nn.Sequential(nn.Linear(2, 8), nn.ReLU(), nn.Linear(8, 3))
net = net.double()
x0 = torch.tensor([0.3, -0.7], dtype=torch.float64)
J = torch.autograd.functional.jacobian(net, x0)          # shape (3, 2): (out, in)
h = 1e-4 * torch.tensor([1.0, 2.0], dtype=torch.float64)
err = (net(x0 + h) - net(x0) - J @ h).abs().max().item()
print("Jacobian shape", tuple(J.shape), " linearization error:", f"{err:.1e}")
h_far = torch.tensor([3.0, -2.0], dtype=torch.float64)    # crosses several folds
err_far = (net(x0 + h_far) - net(x0) - J @ h_far).abs().max().item()
print("same test after a big step:", f"{err_far:.2f}")

# 3. Linear layers collapse: W2 (W1 x) = (W2 W1) x, and the rank cannot grow
rng = np.random.default_rng(0)
W1 = rng.normal(size=(3, 100))     # 100 -> 3, a width-3 bottleneck
W2 = rng.normal(size=(100, 3))     # 3 -> 100
xv = rng.normal(size=100)
print("collapse holds:", np.allclose(W2 @ (W1 @ xv), (W2 @ W1) @ xv))
print("W2 @ W1 shape", (W2 @ W1).shape, " rank", np.linalg.matrix_rank(W2 @ W1))

# 4. XOR with two hand-set ReLU units and a linear readout
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
A = np.array([[1.0, 1.0], [1.0, 1.0]])     # both units look at x1 + x2
b = np.array([0.0, -1.0])
relu = lambda z: np.maximum(z, 0)
H = relu(X @ A.T + b)                      # (4, 2)
y = H @ np.array([1.0, -2.0])              # readout h1 - 2 h2
print("XOR outputs:", y, " targets:", [0, 1, 1, 0])

# prints: weight (2, 3)  x (5, 3)
# prints: x @ W.T + b matches: True   W x + b on one column matches: True
# prints: Jacobian shape (3, 2)  linearization error: 4.5e-17
# prints: same test after a big step: 0.54
# prints: collapse holds: True
# prints: W2 @ W1 shape (100, 100)  rank 3
# prints: XOR outputs: [0. 1. 1. 0.]  targets: [0, 1, 1, 0]
`}</Code>
      <p>
        Inside a region the linearization is exact to round-off (4.5e-17), and after a large step that crosses folds it is off by 0.54. The width-3 bottleneck gives a 100 by 100 product of rank 3. The two hand-set ReLU units reproduce XOR exactly.
      </p>

      <H3>Attention as matrix products</H3>
      <p>
        Attention decides, for each token, how much of every other token to mix into it. Put the tokens in the rows of a matrix <M>{String.raw`X`}</M> of shape (tokens, d), the row-batched convention of code. Three learned matrices produce <Term id="query-key-value">queries, keys and values</Term>: <M>{String.raw`Q = XW_Q`}</M>, <M>{String.raw`K = XW_K`}</M>, <M>{String.raw`V = XW_V`}</M>. Think of a query as a question a token asks, a key as the label each token offers, and a value as what it hands over if it is chosen.
      </p>
      <p>
        Work a two-token case by hand. Let the queries be the rows <M>{String.raw`(1,0)`}</M> and <M>{String.raw`(0,1)`}</M>, the keys <M>{String.raw`(1,0)`}</M> and <M>{String.raw`(1,1)`}</M>, and the values <M>{String.raw`(10,0)`}</M> and <M>{String.raw`(0,10)`}</M>. The score matrix has one dot product per pair, as in <Link to="/course/06-dot-products-and-projection#what-the-dot-product-measures">lesson 06</Link>:
      </p>
      <Math>{String.raw`QK^\top = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}, \qquad \frac{QK^\top}{\sqrt{d_k}} = \begin{bmatrix} 0.71 & 0.71 \\ 0 & 0.71 \end{bmatrix} \quad (d_k = 2)`}</Math>
      <Note kind="key" label="Quick refresher: softmax">
        <p><Term id="softmax">Softmax</Term> turns a row of scores into positive weights that sum to 1: the weight of entry <M>{String.raw`i`}</M> is <M>{String.raw`e^{s_i} / \sum_j e^{s_j}`}</M>. Equal scores give equal weights. A score that is larger by 1 gets about 2.7 times the weight. Row <M>{String.raw`(0, 0.71)`}</M> gives <M>{String.raw`1/(1+2.03) = 0.33`}</M> and <M>{String.raw`2.03/(1+2.03) = 0.67`}</M>.</p>
      </Note>
      <p>
        Row 1 has equal scores, so its weights are (0.5, 0.5) and its output is the average of the two values, (5, 5). Row 2 has weights (0.33, 0.67), so its output is <M>{String.raw`0.33\,(10,0) + 0.67\,(0,10) = (3.30, 6.70)`}</M>. Each output row is a weighted average of the rows of <M>{String.raw`V`}</M>. In one line:
      </p>
      <Math>{String.raw`\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right) V`}</Math>
      <AttentionShapes />
      <p>
        Read the shapes: <M>{String.raw`Q`}</M> and <M>{String.raw`K`}</M> are (T, d_k), the scores are (T, T), and the output is (T, d_v). The whole head is matrix products and one row-wise softmax, which is the only bend. Multi-head <Term id="attention">attention</Term> runs several of these in parallel on different slices of the model width, then mixes their outputs with one more matrix, <M>{String.raw`W_O`}</M>. If you like einsum (<Link to="/course/02t-arrays-and-tensors#matmul-batches-and-einsum">lesson 02T</Link>), the scores are <code>einsum("qd,kd-&gt;qk", Q, K)</code>: the letter <code>d</code> is missing from the output, so it is summed, and that sum is the dot product.
      </p>
      <Note kind="question" label="Predict first">
        <p>The score of tokens <M>{String.raw`i`}</M> and <M>{String.raw`j`}</M> is <M>{String.raw`\mathbf{x}_i^\top W_QW_K^\top \mathbf{x}_j`}</M>, a dot product in a learned inner product with matrix <M>{String.raw`W_QW_K^\top`}</M>. In a model of width <M>{String.raw`d = 64`}</M> with <M>{String.raw`d_k = 8`}</M>, what is the largest rank this 64 by 64 matrix can have?</p>
      </Note>
      <p>
        By the derivation above, at most 8, the width of the link it passes through. A head can compare tokens only through an 8-dimensional lens, however wide the model is. The code below prints exactly that, and also the effect of the scale <M>{String.raw`1/\sqrt{d_k}`}</M>. If the entries of a query and a key are independent with mean 0 and variance 1, their dot product is a sum of <M>{String.raw`d_k`}</M> terms, so its variance is <M>{String.raw`d_k`}</M> and its standard deviation is <M>{String.raw`\sqrt{d_k}`}</M>. That is the spread of random cosines from <Link to="/course/06-dot-products-and-projection#cosine-similarity-and-its-traps">lesson 06</Link> seen from the other side. Dividing by <M>{String.raw`\sqrt{d_k}`}</M> brings the scores back to a spread near 1. Without it, a wide head feeds softmax numbers like 17 and -20, and softmax turns them into nearly one-hot rows.
      </p>
      <AttentionScale />
      <p>
        Step through the widths with the scale off: at <M>{String.raw`d_k = 256`}</M> almost every row puts its weight on a single key. Switch the scale on and the rows stay spread out at every width.
      </p>
      <Code lang="python" file="attention.py">{String.raw`
import numpy as np
import torch
import torch.nn.functional as F

rng = np.random.default_rng(0)
T, d_model, d_k, d_v = 6, 64, 8, 8

X = rng.normal(size=(T, d_model))                 # tokens are rows: (T, d_model)
WQ = rng.normal(size=(d_model, d_k)) / np.sqrt(d_model)
WK = rng.normal(size=(d_model, d_k)) / np.sqrt(d_model)
WV = rng.normal(size=(d_model, d_v)) / np.sqrt(d_model)

def softmax(s):
    s = s - s.max(axis=-1, keepdims=True)         # subtract the row max for stability
    e = np.exp(s)
    return e / e.sum(axis=-1, keepdims=True)

Q, K, V = X @ WQ, X @ WK, X @ WV
scores = Q @ K.T / np.sqrt(d_k)
P = softmax(scores)
out = P @ V
print("X", X.shape, " Q,K", Q.shape, " scores", scores.shape, " out", out.shape)
print("rows of P sum to 1:", np.allclose(P.sum(axis=1), 1))

# Same thing with the library call
ref = F.scaled_dot_product_attention(*(torch.tensor(a)[None] for a in (Q, K, V)))[0].numpy()
print("matches torch:", np.allclose(out, ref))

# The same scores as ONE einsum, q and k are positions, d is the feature axis
s2 = np.einsum("qd,kd->qk", Q, K) / np.sqrt(d_k)
print("einsum scores equal:", np.allclose(s2, scores))

# The score is x_i^T (WQ WK^T) x_j, and WQ WK^T has rank at most d_k
M = WQ @ WK.T
print("W_Q W_K^T shape", M.shape, " rank", np.linalg.matrix_rank(M))
print("scores from M equal:", np.allclose(X @ M @ X.T / np.sqrt(d_k), scores))

# Why the scale: row entropy of attention at initialization, d_k = 256, T = 16 tokens
def mean_entropy(dk, scale):
    q = rng.normal(size=(16, dk)); k = rng.normal(size=(16, dk))
    s = q @ k.T / (np.sqrt(dk) if scale else 1.0)
    p = softmax(s)
    return s.std(), -(p * np.log(p + 1e-12)).sum(axis=1).mean(), p.max(axis=1).mean()

for scale in (False, True):
    sd, ent, pm = mean_entropy(256, scale)
    print(f"scaled={scale!s:5}  score std {sd:5.2f}  mean row entropy {ent:.2f} (max {np.log(16):.2f})  mean top weight {pm:.2f}")

# prints: X (6, 64)  Q,K (6, 8)  scores (6, 6)  out (6, 8)
# prints: rows of P sum to 1: True
# prints: matches torch: True
# prints: einsum scores equal: True
# prints: W_Q W_K^T shape (64, 64)  rank 8
# prints: scores from M equal: True
# prints: scaled=False  score std 17.79  mean row entropy 0.18 (max 2.77)  mean top weight 0.94
# prints: scaled=True   score std  0.99  mean row entropy 2.36 (max 2.77)  mean top weight 0.23
`}</Code>
      <GoesWrong
        title="Attention scores without the scale"
        symptom="A hand-built attention layer trains slowly, its attention rows are almost one-hot from the first step, and the gradients to W_Q and W_K are tiny."
        cause="Dot products of d_k-dimensional vectors have a standard deviation near sqrt(d_k), so unscaled scores push softmax into its saturated region, where its gradient is almost zero."
        fix="Divide by sqrt(d_k). Print the mean row entropy of the attention matrix at initialization (it should be close to log T, not close to 0), and compare your layer with torch.nn.functional.scaled_dot_product_attention."
      />
      <ReadingPaper
        paper="Vaswani et al., Attention Is All You Need (NeurIPS 2017)"
        href="https://arxiv.org/abs/1706.03762"
        read={[
          <>Section 3.2.1 on scaled dot-product attention, with equation (1) and the footnote on the scale. It is half a page.</>,
          <>Section 3.2.2 on multi-head attention, with Figure 2 (left and right panels).</>,
          <>Section 3.3 on the position-wise feed-forward network: it is exactly the linear-ReLU-linear layer of the first section of this lesson.</>,
        ]}
        skip={[
          <>Section 5 (training data, hardware, optimizer, regularization): engineering detail you can return to later.</>,
          <>Section 6.2 and 6.3 (model variations and parsing) on a first pass. Read Table 2 only.</>,
        ]}
        notation={[
          [<M key="k1">{String.raw`Q, K, V`}</M>, <M key="k2">{String.raw`XW_Q,\ XW_K,\ XW_V`}</M>, 'Query, key and value matrices. Rows are tokens, as in code.'],
          [<M key="k3">{String.raw`d_k, d_v`}</M>, <M key="k4">{String.raw`d_k, d_v`}</M>, 'Width of keys and of values. The base model uses d_k = d_v = 64 with d_model = 512 and h = 8 heads.'],
          [<M key="k5">{String.raw`QK^\top`}</M>, 'score matrix', 'One dot product per pair of tokens, shape (T, T).'],
          [<M key="k6">{String.raw`W_i^Q, W_i^K, W_i^V, W^O`}</M>, <M key="k7">{String.raw`W_Q, W_K, W_V, W_O`}</M>, 'The learned projections of head i, and the output matrix that mixes the heads.'],
        ]}
        keyFigure={<>Equation (1) and Figure 2 (left). Check the shapes of <M>{String.raw`Q`}</M>, <M>{String.raw`K`}</M> and <M>{String.raw`V`}</M> against the figure: MatMul, Scale, softmax, MatMul. Then read the footnote that explains the scale with the variance argument from this lesson.</>}
        claims={[
          ['A model built only from attention and feed-forward layers matches or beats recurrent and convolutional models on translation.', 'BLEU scores in Table 2, where the big model reaches 28.4 on WMT 2014 English-to-German, with training cost compared in the same table.'],
          ['Scaling the dot products by 1/sqrt(d_k) matters for larger d_k.', 'Section 3.2.1 reports that unscaled dot-product attention does worse than additive attention for larger d_k and gives the variance argument in a footnote.'],
        ]}
      />

      <H3>Directions in activation space</H3>
      <p>
        A hidden vector is a point in <M>{String.raw`\mathbb{R}^d`}</M>, the <Term id="activation-space">activation space</Term> of that layer. How can a model store a concept there? A common answer is a direction. If a unit vector <M>{String.raw`\mathbf{u} = (0.8, 0.6)`}</M> stands for a concept and a hidden vector is <M>{String.raw`\mathbf{h} = (3, 1)`}</M>, the concept's strength in <M>{String.raw`\mathbf{h}`}</M> is the dot product <M>{String.raw`\mathbf{u}^\top\mathbf{h} = 0.8\cdot 3 + 0.6\cdot 1 = 3.0`}</M>, the shadow of <M>{String.raw`\mathbf{h}`}</M> on that direction. For <M>{String.raw`\mathbf{h} = (-1, 2)`}</M> it is 0.4. Reading a concept is a row vector, a linear function, as in <Link to="/course/06-dot-products-and-projection#a-row-vector-is-a-function">lesson 06</Link>.
      </p>
      <p>
        A <Term id="linear-probe">linear probe</Term> is exactly this: freeze a model, collect its features, and fit one linear map from features to a label, by least squares (<Link to="/course/07-least-squares#when-there-is-no-exact-answer">lesson 07</Link>) or logistic regression. If a probe predicts the label well, the concept is linearly readable at that layer. It does not prove the model uses it.
      </p>
      <Note kind="question" label="Predict first">
        <p>In <M>{String.raw`d = 768`}</M> dimensions, how large is the cosine similarity of two random directions? And how many nearly orthogonal directions can fit in that space?</p>
      </Note>
      <p>
        The cosine of two random directions has a spread of about <M>{String.raw`1/\sqrt d = 0.036`}</M> (<Link to="/course/06-dot-products-and-projection#cosine-similarity-and-its-traps">lesson 06</Link>). So a random pair is nearly perpendicular, and you can fit far more than <M>{String.raw`d`}</M> directions that are nearly perpendicular to each other: 2000 random directions in 768 dimensions have all pairwise cosines below 0.2 in size. That is why a layer can keep more features than it has coordinates, with small overlaps, a situation people call superposition. Orthogonality is exact only for at most <M>{String.raw`d`}</M> directions, but nearly orthogonal is often enough.
      </p>
      <p>
        How much of the space does a layer really use? Stack the activations of many inputs as the rows of a matrix and take its singular values (<Link to="/course/12a-svd#every-matrix-is-rotate-stretch-rotate">lesson 12A</Link>, <Link to="/course/13-pca-and-low-rank#how-many-components-to-keep">lesson 13</Link>). A planted direction shows up as one singular value that stands out above the noise floor; a fast-decaying spectrum means the activations live near a low-dimensional subspace.
      </p>
      <Code lang="python" file="probe.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
d, n = 768, 2000

# 1. Random directions are nearly orthogonal
U = rng.normal(size=(2000, d))
U /= np.linalg.norm(U, axis=1, keepdims=True)
G = U @ U.T                                    # (2000, 2000) cosines
off = G[np.triu_indices(2000, k=1)]
print(f"d={d}: std of random cosines {off.std():.4f}   1/sqrt(d) = {1/np.sqrt(d):.4f}   largest |cos| {np.abs(off).max():.3f}")
print("2000 directions in", d, "dimensions, so more than 2 per axis is no problem for 'nearly orthogonal'")

# 2. Plant one concept direction in synthetic activations
u = rng.normal(size=d); u /= np.linalg.norm(u)
label = rng.integers(0, 2, size=n)             # concept present or absent
noise = rng.normal(size=(n, d)) * 0.5
acts = noise + np.outer(label - 0.5, u) * 3.0  # (n, d)
print("acts", acts.shape, " labels", label.shape)

# 3. Fit a linear probe by ridge-regularised least squares (n > d here, but add a small ridge)
Xc = acts - acts.mean(axis=0)
t = label - label.mean()
w = np.linalg.solve(Xc.T @ Xc + 1.0 * np.eye(d), Xc.T @ t)   # (d,)
cos = w @ u / np.linalg.norm(w)
acc = ((Xc @ w > 0) == (t > 0)).mean()
print(f"probe cosine with the planted direction {cos:.3f}   accuracy {acc:.3f}")

# 4. How much of activation space is used?
s = np.linalg.svd(Xc, compute_uv=False)
print("top 4 singular values:", np.round(s[:4], 1), "  median:", round(float(np.median(s)), 1))

# prints: d=768: std of random cosines 0.0361   1/sqrt(d) = 0.0361   largest |cos| 0.196
# prints: 2000 directions in 768 dimensions, so more than 2 per axis is no problem for 'nearly orthogonal'
# prints: acts (2000, 768)  labels (2000,)
# prints: probe cosine with the planted direction 0.781   accuracy 1.000
# prints: top 4 singular values: [71.7 36.  35.8 35.7]   median: 20.8
`}</Code>
      <p>
        The probe's cosine with the planted direction is 0.78, not 1, because least squares with 768 unknowns also fits some of the noise; its accuracy is already 1.0. The top singular value, 71.7, stands out from the rest (the next three are 36.0, 35.8 and 35.7) and that gap is the planted direction.
      </p>
      <h4>Running example: shelf counting</h4>
      <p>
        An SKU embedding model maps each product crop to a vector. A linear probe on those vectors tells you which attributes, such as brand or pack size, are linearly readable. Directions that carry little variance show up as small singular values of the stacked embeddings, which tells you how many dimensions of the embedding you could drop before the gallery search changes.
      </p>
      <InTheWild title="Linear probes" field="LLMs">
        <p>Alain and Bengio (2016) trained a linear classifier, which they call a probe, on the features at each layer of Inception v3 and ResNet-50, separately from the model itself. They observed that the linear separability of the features generally increases with depth. A probe tests what a layer encodes; high accuracy does not show that the model uses that information.</p>
      </InTheWild>

      <H3>Low-rank adapters in practice</H3>
      <p>
        Fine-tuning a large model means changing every weight matrix, which costs memory for gradients and a full copy of the model per task. What if the change you need is small in a precise sense: a matrix of low rank? Freeze <M>{String.raw`W`}</M> and learn a <Term id="low-rank-adapter">low-rank correction</Term> <M>{String.raw`\Delta W = BA`}</M>, with <M>{String.raw`B`}</M> of shape (out, r) and <M>{String.raw`A`}</M> of shape (r, in).
      </p>
      <p>
        Work a tiny case with <M>{String.raw`r = 1`}</M>. Take <M>{String.raw`B = (1, 2, 0)^\top`}</M> and <M>{String.raw`A = (1, 0, -1)`}</M>. Then <M>{String.raw`BA`}</M> is the outer product
      </p>
      <Math>{String.raw`BA = \begin{bmatrix} 1 \\ 2 \\ 0 \end{bmatrix}\begin{bmatrix} 1 & 0 & -1 \end{bmatrix} = \begin{bmatrix} 1 & 0 & -1 \\ 2 & 0 & -2 \\ 0 & 0 & 0 \end{bmatrix}`}</Math>
      <p>
        Every row is a multiple of one row, so the rank is 1, as in <Link to="/course/02-matrix-as-function#beyond-square-maps-between-dimensions">lesson 02</Link>. Whatever numbers training puts into <M>{String.raw`B`}</M> and <M>{String.raw`A`}</M>, <M>{String.raw`\operatorname{rank}(BA) \le r`}</M>; this is the derivation of the first section with <M>{String.raw`k = r`}</M>. On a 3 by 3 matrix this saves nothing (6 numbers against 9). On a large matrix it saves a lot. For <M>{String.raw`4096 \times 4096`}</M>, the full matrix has <M>{String.raw`4096^2 = 16{,}777{,}216`}</M> weights, and a rank-8 adapter has <M>{String.raw`2 \cdot 4096 \cdot 8 = 65{,}536`}</M>, which is 256 times fewer.
      </p>
      <Table label="Adapter size for one 4096 by 4096 weight">
        <thead>
          <tr>
            <th>Method</th>
            <th>Trainable parameters</th>
            <th>Share of the full matrix</th>
            <th>Smaller by</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Full fine-tune</td>
            <td className="num">16,777,216</td>
            <td className="num">100%</td>
            <td className="num">1×</td>
          </tr>
          <tr>
            <td>LoRA, r = 4</td>
            <td className="num">32,768</td>
            <td className="num">0.195%</td>
            <td className="num">512×</td>
          </tr>
          <tr>
            <td>LoRA, r = 8</td>
            <td className="num">65,536</td>
            <td className="num">0.391%</td>
            <td className="num">256×</td>
          </tr>
          <tr>
            <td>LoRA, r = 16</td>
            <td className="num">131,072</td>
            <td className="num">0.781%</td>
            <td className="num">128×</td>
          </tr>
        </tbody>
      </Table>
      <p>
        Why would a low-rank change be enough? Because the best low-rank approximation of an update loses only its small singular values (<Link to="/course/12b-using-the-svd#low-rank-the-eckart-young-theorem">lesson 12B</Link>), and updates whose spectrum decays fast lose almost nothing. Turn the dial to see it, then switch the spectrum to a flat one to see when it fails.
      </p>
      <RankDial />
      <p>
        With the fast-decay spectrum, rank 4 already keeps over 99% of the energy. With the flat spectrum, rank 4 keeps less than half, and no cheap rank saves you. The LoRA paper (Hu et al.) tests this on real tasks: it reports that on the tasks it studies a rank as small as one can suffice when both <M>{String.raw`W_q`}</M> and <M>{String.raw`W_v`}</M> are adapted, and warns that it does not expect a small rank to work for every task (Section 7.2).
      </p>
      <Math>{String.raw`W' = W + \frac{\alpha}{r}\,BA`}</Math>
      <p>
        <b>Result.</b> The adapted layer adds <M>{String.raw`\tfrac{\alpha}{r}BA`}</M> to the frozen weight. <b>Intuition.</b> It starts as a no-op and costs nothing to deploy. The paper initializes <M>{String.raw`A`}</M> with a random Gaussian and <M>{String.raw`B`}</M> with zeros, so <M>{String.raw`\Delta W = 0`}</M> at the start of training, and scales the update by <M>{String.raw`\alpha/r`}</M>, with <M>{String.raw`\alpha`}</M> a constant (Section 4.1). With <M>{String.raw`B = 0`}</M> the gradient to <M>{String.raw`A`}</M> is zero at step one (it is <M>{String.raw`B^\top`}</M> times the gradient to <M>{String.raw`\Delta W`}</M>) but the gradient to <M>{String.raw`B`}</M> is not, so after one step both are alive. Their gradient shapes match their weights, as in <Link to="/course/15a-matrix-gradients#shape-bookkeeping">lesson 15A</Link>. After training you can compute <M>{String.raw`W' = W + \tfrac{\alpha}{r}BA`}</M> once and run the model as usual, so the adapter adds no latency at inference (Section 4.1). In row-batched code the adapter adds <code>x @ A.T @ B.T</code>.
      </p>
      <Code lang="python" file="lora_merge.py">{String.raw`
import numpy as np
import torch

rng = np.random.default_rng(0)

# 1. Best rank-r approximation of an update that is nearly low rank (Eckart-Young)
m = n = 256
true_rank = 8
dW = rng.normal(size=(m, true_rank)) @ rng.normal(size=(true_rank, n)) + 0.05 * rng.normal(size=(m, n))
U, S, Vh = np.linalg.svd(dW)
for r in (1, 4, 8, 16):
    dWr = (U[:, :r] * S[:r]) @ Vh[:r]
    energy = (S[:r] ** 2).sum() / (S ** 2).sum()
    err = np.linalg.norm(dW - dWr) / np.linalg.norm(dW)
    print(f"r={r:2d}  energy kept {energy:.4f}  relative error {err:.4f}  params {r*(m+n):6d} vs {m*n}")

# 2. A LoRA layer: frozen W, trainable B (out, r) and A (r, in), scale alpha / r
torch.manual_seed(0)
d_in, d_out, r, alpha = 64, 48, 4, 8
W = torch.randn(d_out, d_in)
A = torch.randn(r, d_in) / d_in ** 0.5
B = torch.zeros(d_out, r)                   # B = 0: the adapter starts as a no-op
x = torch.randn(10, d_in)                   # (batch, in)

def layer(x, W, A, B):
    return x @ W.T + (alpha / r) * (x @ A.T @ B.T)

print("B = 0 gives the pretrained output:", torch.allclose(layer(x, W, A, B), x @ W.T))
B = torch.randn(d_out, r) * 0.1             # pretend training moved B
unmerged = layer(x, W, A, B)
W_merged = W + (alpha / r) * (B @ A)        # (out, in), same shape as W
merged = x @ W_merged.T
print("merged vs unmerged max diff:", f"{(merged - unmerged).abs().max().item():.1e}")
print("rank of the update:", torch.linalg.matrix_rank(B @ A).item(), " (r =", r, ")")
print("trainable:", A.numel() + B.numel(), " full matrix:", W.numel())

# 3. The adapter size table for a 4096 x 4096 weight
d = 4096
print("full:", d * d)
for r in (4, 8, 16):
    p = 2 * d * r
    print(f"r={r:2d}: {p:7d} params  {p / d**2:.4%} of the matrix  {d**2 // p}x fewer")

# prints: r= 1  energy kept 0.1818  relative error 0.9045  params    512 vs 65536
# prints: r= 4  energy kept 0.6091  relative error 0.6252  params   2048 vs 65536
# prints: r= 8  energy kept 0.9997  relative error 0.0172  params   4096 vs 65536
# prints: r=16  energy kept 0.9997  relative error 0.0162  params   8192 vs 65536
# prints: B = 0 gives the pretrained output: True
# prints: merged vs unmerged max diff: 7.6e-06
# prints: rank of the update: 4  (r = 4 )
# prints: trainable: 448  full matrix: 3072
# prints: full: 16777216
# prints: r= 4:   32768 params  0.1953% of the matrix  512x fewer
# prints: r= 8:   65536 params  0.3906% of the matrix  256x fewer
# prints: r=16:  131072 params  0.7812% of the matrix  128x fewer
`}</Code>
      <InTheWild title="LoRA fine-tuning" field="LLMs">
        <p>Hu et al. (2021) freeze the pretrained weights and train low-rank matrices A and B added to the attention projections; in most of their experiments they apply it to W_q and W_v only. Compared with fully fine-tuning GPT-3 175B with Adam, they report about 10,000 times fewer trainable parameters and about 3 times less GPU memory. The merged weights can be used like any fine-tuned model, or you can keep each task's small A and B as a separate adapter and swap them.</p>
      </InTheWild>

      <H3>Keeping the maps well conditioned</H3>
      <p>
        A deep network multiplies many Jacobians, so a signal passing through is scaled by their product. If a typical layer stretches a vector by 1.1, what happens over 50 layers? By hand: <M>{String.raw`1.1^{10} \approx 2.59`}</M>, and <M>{String.raw`2.59^5 \approx 117`}</M>. With a stretch of 0.9, <M>{String.raw`0.9^{50} \approx 0.005`}</M>. This is the same compounding as repeated multiplication by one matrix in <Link to="/course/10b-eigenvalues-in-action#powers-and-dynamics">lesson 10B</Link>.
      </p>
      <Note kind="question" label="Predict first">
        <p>The backward pass multiplies the transposed Jacobians instead (<Link to="/course/15b-backprop#jvps-and-vjps">lesson 15B</Link>). Do the gradients explode and vanish the same way?</p>
      </Note>
      <p>
        Yes. A transpose has the same singular values as the matrix, so the gradient arriving at the first layer is scaled by roughly the same factor, 117 or 0.005. Forward and backward fail together. The standard cures are small pictures of one idea each: keep every layer's stretch near 1.
      </p>
      <ul>
        <li><b>He initialization</b> draws weights with variance 2/fan-in (He et al., 2015). A ReLU zeroes about half the entries and halves the average squared length, and the factor 2 compensates.</li>
        <li><b>Orthogonal initialization</b> makes each layer exactly length-preserving, as in <Link to="/course/08-orthogonal-matrices#maps-that-keep-lengths-and-angles">lesson 08</Link>.</li>
        <li><b>Residual connections</b> make each block <M>{String.raw`\mathbf{x} + f(\mathbf{x})`}</M>, so its Jacobian is <M>{String.raw`I + J_f`}</M>, close to the identity when <M>{String.raw`J_f`}</M> is small.</li>
        <li><b>Normalization layers</b> rescale activations so the next layer sees a steady size.</li>
      </ul>
      <p>
        Spectral normalization goes one step further. It divides a weight by its largest singular value, <M>{String.raw`\bar W = W / \sigma_1(W)`}</M>, so that the layer stretches no vector by more than 1: it is at most 1-Lipschitz. The largest singular value comes cheaply from power iteration, as in <Link to="/course/10b-eigenvalues-in-action#powers-and-dynamics">lesson 10B</Link>: multiply by <M>{String.raw`W`}</M> and <M>{String.raw`W^\top`}</M> alternately and normalize. The code shows both effects, and also that one iteration is crude but ten are close, which is why a method that reuses the vector across training steps needs only one per step.
      </p>
      <Code lang="python" file="conditioning.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
d, L = 64, 50

def layer(g):
    """A layer that stretches every vector by exactly g: g times a random orthogonal matrix."""
    Q, _ = np.linalg.qr(rng.normal(size=(d, d)))
    return g * Q

x0 = rng.normal(size=d)
x0 /= np.linalg.norm(x0)
for g in (0.9, 1.0, 1.1):
    x = x0.copy()
    for _ in range(L):
        x = layer(g) @ x
    print(f"stretch {g}: norm after {L} layers = {np.linalg.norm(x):.4g}   (g^L = {g**L:.4g})")

# Plain Gaussian layers with the same typical stretch wobble around that, but go the same way
for g in (0.9, 1.1):
    x = x0.copy()
    for _ in range(L):
        x = rng.normal(size=(d, d)) * g / np.sqrt(d) @ x
    print(f"Gaussian layers, typical stretch {g}: norm after {L} layers = {np.linalg.norm(x):.4g}")

# ReLU halves the squared length on average, so weights with variance 2 / fan_in compensate
for name, var in (("variance 1/fan_in", 1.0), ("variance 2/fan_in (He)", 2.0)):
    x = rng.normal(size=d)
    n0 = np.linalg.norm(x)
    for _ in range(L):
        x = np.maximum(0, rng.normal(size=(d, d)) * np.sqrt(var / d) @ x)
    print(f"ReLU net, {name}: length ratio after {L} layers = {np.linalg.norm(x) / n0:.3g}")

# Power iteration for the largest singular value, against the exact spectral norm
W = rng.normal(size=(48, 64))
v = rng.normal(size=64); v /= np.linalg.norm(v)
for i in range(1, 501):
    u = W @ v; u /= np.linalg.norm(u)
    v = W.T @ u; v /= np.linalg.norm(v)
    if i in (1, 3, 10, 30, 500):
        print(f"after {i:3d} iterations sigma ~ {u @ W @ v:.5f}")
print("np.linalg.norm(W, 2) =", round(np.linalg.norm(W, 2), 5))
W_sn = W / (u @ W @ v)
print("largest singular value of W / sigma:", round(np.linalg.norm(W_sn, 2), 5))

# prints: stretch 0.9: norm after 50 layers = 0.005154   (g^L = 0.005154)
# prints: stretch 1.0: norm after 50 layers = 1   (g^L = 1)
# prints: stretch 1.1: norm after 50 layers = 117.4   (g^L = 117.4)
# prints: Gaussian layers, typical stretch 0.9: norm after 50 layers = 0.002962
# prints: Gaussian layers, typical stretch 1.1: norm after 50 layers = 41.4
# prints: ReLU net, variance 1/fan_in: length ratio after 50 layers = 9.11e-09
# prints: ReLU net, variance 2/fan_in (He): length ratio after 50 layers = 0.798
# prints: after   1 iterations sigma ~ 10.88735
# prints: after   3 iterations sigma ~ 13.32110
# prints: after  10 iterations sigma ~ 14.29663
# prints: after  30 iterations sigma ~ 14.69014
# prints: after 500 iterations sigma ~ 14.69642
# prints: np.linalg.norm(W, 2) = 14.69642
# prints: largest singular value of W / sigma: 1.0
`}</Code>
      <p>
        The layers that stretch by exactly 0.9, 1.0 and 1.1 give 0.005, 1 and 117 after 50 layers, matching the hand computation. Plain Gaussian layers of the same typical stretch wobble around that but go the same way. Variance 1 over fan-in loses almost all of the length through ReLU layers (9e-9), and variance 2 over fan-in keeps it (0.8). Numerics make this worse in low precision, because a badly scaled layer overflows or underflows sooner in fp16 (<Link to="/course/17-numerics#what-a-float-can-hold">lesson 17</Link>).
      </p>
      <InTheWild title="Spectral normalization in GANs" field="Generative models">
        <p>Miyato et al. (ICLR 2018) divide each weight matrix of a GAN discriminator by its largest singular value, so that the discriminator's Lipschitz constant is bounded, which stabilizes training. They estimate the singular value by power iteration and report that one round per update was sufficient in their experiments.</p>
      </InTheWild>
      <GoDeeper to="/advanced/matrix-norms#lipschitz-bounds-for-networks">The advanced lesson turns per-layer spectral norms into a Lipschitz bound for the whole network.</GoDeeper>

      <FurtherReading
        items={[
          { title: 'LoRA: Low-Rank Adaptation of Large Language Models (Hu et al., 2021)', href: 'https://arxiv.org/abs/2106.09685', why: 'Short and readable. Section 4 is the method of the fourth section here, and Section 7 asks how low the rank can go.' },
          { title: 'A Mathematical Framework for Transformer Circuits (Elhage et al., 2021)', href: 'https://transformer-circuits.pub/2021/framework/index.html', why: 'Reads attention heads as low-rank matrices and as products of the matrices in this lesson, in plain language.' },
        ]}
      />

      <Note label="Practical takeaway">
        <p>Adapt big weights with low-rank adapters (LoRA, rank 8 to 16 as a first try, on the attention projections), and check on a held-out set whether a higher rank helps. When you write a layer by hand, assert shapes and compare with the library layer. When you go deep or drop to fp16, print the layer scales or the norm of the activations at each depth, and use He or orthogonal initialization, residual connections and normalization before you touch the learning rate.</p>
      </Note>

      <Checks>
        <Check q="A two-layer network has no activation function, a hidden width of 3, 100 inputs and 100 outputs. What is the largest possible rank of the overall map, and what does it tell you about adding depth without a bend?">
          <p>The overall map is <M>{String.raw`W_2W_1`}</M> with <M>{String.raw`W_1`}</M> of shape 3 by 100 and <M>{String.raw`W_2`}</M> of shape 100 by 3. Its rank is at most the smaller of the two ranks, and each is at most 3, so the largest rank is 3, in a 100 by 100 matrix. The code above prints exactly that. Extra depth without a bend only multiplies more matrices into one, and the rank can never go up, so only a bend (or a wider layer) adds power.</p>
        </Check>
        <Check q="In attention, the score matrix is built from W_Q W_Kᵀ with head dimension 64 and model width 1024. What is the largest rank of this matrix, and what does that say about what one head can compare?">
          <p><M>{String.raw`W_Q`}</M> is 1024 by 64 and <M>{String.raw`W_K^\top`}</M> is 64 by 1024, so the product is 1024 by 1024 with rank at most 64. A single head compares two tokens only through 64 learned directions, so it can attend by at most 64 independent features of the 1024-dimensional vectors. Different heads look through different 64-dimensional lenses.</p>
        </Check>
        <Check q="A LoRA update has r = 8 on a 4096 by 4096 weight. How many parameters does it train compared with the full matrix, why is its rank at most 8 however long you train, and why can it be merged without cost at inference?">
          <p>It trains <M>{String.raw`2 \cdot 4096 \cdot 8 = 65{,}536`}</M> numbers against <M>{String.raw`4096^2 = 16{,}777{,}216`}</M>, which is 0.39%, 256 times fewer. Its rank is at most 8 because <M>{String.raw`BA`}</M> is a product through a width-8 link, and a product cannot have more rank than its narrowest factor, whatever values B and A take. It can be merged because <M>{String.raw`W + \tfrac{\alpha}{r}BA`}</M> is a single matrix of the same shape as W: compute it once and the layer costs the same as before.</p>
        </Check>
      </Checks>
    </div>
  )
}
