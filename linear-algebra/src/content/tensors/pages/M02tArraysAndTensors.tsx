import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, Refresher, Table, Term } from '../../../components'
import { BroadcastVisualizer } from '../widgets/m02t/BroadcastVisualizer'
import { EinsumTranslator } from '../widgets/m02t/EinsumTranslator'
import { MemoryLayout } from '../widgets/m02t/MemoryLayout'
import '../styles/m02t.css'

export default function M02tArraysAndTensors() {
  return (
    <div className="m02t">
      <Refresher>
        <ul>
          <li>
            From <Link to="/course/02-matrix-as-function#beyond-square-maps-between-dimensions">lesson 02</Link>: an m×n matrix maps ℝⁿ to ℝᵐ, so an (m, n) array times an (n,) array gives an (m,) array.
          </li>
          <li>
            From <Link to="/course/02-matrix-as-function#multiplication-is-composition-and-order-matters">lesson 02</Link>: the product AB applies B first and then A, so the inner sizes must match and the result is (m, p).
          </li>
        </ul>
      </Refresher>

      <p>
        Your loss runs, the shapes look plausible, and the model still trains badly. Nothing crashed, so no line of code is obviously wrong. How do you read a tensor shape well enough to know what every operation did to it, and to catch the bug where nothing crashes? This lesson is the bridge between the matrices of the course and the arrays in your code: what a shape means, how an array sits in memory, what broadcasting does when shapes differ, what <code>view</code> and <code>permute</code> really change, and how a product over a whole batch is written.
      </p>

      <H3>Shapes, axes and memory</H3>
      <p>
        Start with a plain question: what is <code>(32, 3, 224, 224)</code>? It is a <Term id="shape">shape</Term>, a list with one size per <Term id="axis">axis</Term>. The numbers alone say nothing. The meaning comes from naming each axis. Here the axes are batch (32 images), channel (3 colors), row (224) and column (224), in the course's letters <M>{String.raw`(N, C, H, W)`}</M>. Reading a shape well means naming every axis before you touch the tensor. A single image is <code>(3, 224, 224)</code>, the same thing without the batch axis.
      </p>
      <p>
        The course notation maps onto shapes in a fixed way. A vector <M>{String.raw`\mathbf{x} \in \mathbb{R}^n`}</M> is a 1-D array of shape <code>(n,)</code>, with no row or column orientation. A matrix <M>{String.raw`A \in \mathbb{R}^{m\times n}`}</M> is <code>(m, n)</code>. A batch of <M>{String.raw`N`}</M> vectors stored as rows is <code>(N, n)</code>, which is the data matrix <M>{String.raw`X`}</M> you will meet again and again.
      </p>
      <Table label="Course notation and array shapes">
        <thead>
          <tr><th>Course object</th><th>Shape in NumPy and PyTorch</th><th>What each axis means</th></tr>
        </thead>
        <tbody>
          <tr><td>vector <M>{String.raw`\mathbf{x}`}</M></td><td><code>(n,)</code></td><td>feature</td></tr>
          <tr><td>row vector <M>{String.raw`\mathbf{x}^\top`}</M></td><td><code>(n,)</code>, or <code>(1, n)</code> when you need the axis</td><td>feature</td></tr>
          <tr><td>matrix <M>{String.raw`A`}</M></td><td><code>(m, n)</code></td><td>output feature, input feature</td></tr>
          <tr><td>N vectors as rows</td><td><code>(N, n)</code></td><td>sample, feature</td></tr>
          <tr><td>B matrices</td><td><code>(B, m, n)</code></td><td>batch, row, column</td></tr>
          <tr><td>one decoded image</td><td><code>(H, W, C)</code></td><td>row, column, channel</td></tr>
          <tr><td>one image for PyTorch</td><td><code>(C, H, W)</code></td><td>channel, row, column</td></tr>
          <tr><td>a batch of images</td><td><code>(N, C, H, W)</code></td><td>sample, channel, row, column</td></tr>
        </tbody>
      </Table>
      <p>
        Now the part that shapes hide. Memory is one flat line of numbers, and an array is a rule for reading that line. NumPy and PyTorch store an array in <Term id="row-major-order">row-major order</Term>: the last axis changes fastest. A (2, 3) array holding 0 to 5 sits in memory as <code>0 1 2 3 4 5</code>, and the first row is the first three cells. How does the code find element <code>[i, j]</code>? It skips <M>{String.raw`i`}</M> rows of 3 cells, then <M>{String.raw`j`}</M> cells: position <M>{String.raw`3i + j`}</M>. The numbers 3 and 1 are the <Term id="stride">strides</Term>, the cells to skip for one step along each axis.
      </p>
      <h4>Derivation: the offset formula from a nested loop</h4>
      <p>Take a (d₁, d₂, d₃) array and walk it in memory order, with the last index moving fastest.</p>
      <Math>{String.raw`\text{for } i_1 \text{ in } d_1:\ \ \text{for } i_2 \text{ in } d_2:\ \ \text{for } i_3 \text{ in } d_3:\ \ \text{visit}`}</Math>
      <p>Step the last index by one and you move one cell, so its stride is <M>{String.raw`s_3 = 1`}</M>. Step the middle index by one and the inner loop has run through all <M>{String.raw`d_3`}</M> cells, so <M>{String.raw`s_2 = d_3`}</M>. Step the first index by one and you skip <M>{String.raw`d_2 d_3`}</M> cells, so <M>{String.raw`s_1 = d_2 d_3`}</M>. The cell for an index is the sum of each index times its stride.</p>
      <Math>{String.raw`\text{offset}(i_1,\dots,i_k) = \sum_{j=1}^{k} i_j\, s_j, \qquad s_j = \prod_{l>j} d_l \ \text{(row-major)}`}</Math>
      <p>
        Check it on shape (2, 3, 4): the strides are <M>{String.raw`(12, 4, 1)`}</M>, and element <code>[1, 2, 3]</code> sits at <M>{String.raw`1\cdot 12 + 2\cdot 4 + 3\cdot 1 = 23`}</M>, the last of the 24 cells. The insight: the strides are the whole story. Transposing, slicing and broadcasting do not move any data. They hand the same buffer a different list of shapes and strides, and the next sections are variations on that one idea.
      </p>
      <p>
        Play with it. The viewer below draws a (3, 4) tensor holding 0 to 11 above its flat buffer. Press Step to walk through the elements in order and watch which buffer cell each one reads. Then pick an operation. The first four never copy: <code>x.T</code> swaps the strides, and <code>x[:, ::2]</code> skips every second cell. The last three come back in the next section.
      </p>
      <MemoryLayout />
      <p>
        <b>Result.</b> A layout is a triple of buffer, shape and strides, and PyTorch counts strides in elements while NumPy counts them in bytes (<code>itemsize</code> times larger). <b>Intuition.</b> Reading an array is arithmetic on indices, which is why changing how you look at the data is cheap and moving the data is expensive.
      </p>
      <Code lang="python" file="strides_and_views.py">{String.raw`
import numpy as np
import torch

# 1. Strides of a C-order array: NumPy counts bytes, PyTorch counts elements
a = np.arange(24).reshape(2, 3, 4)
t = torch.arange(24).reshape(2, 3, 4)
print("numpy", a.shape, "strides in bytes", a.strides, "itemsize", a.itemsize)
print("torch", tuple(t.shape), "strides in elements", t.stride())
print("x[1, 2, 3] =", a[1, 2, 3], "; offset 1*12 + 2*4 + 3*1 =", 1 * 12 + 2 * 4 + 3 * 1)

# 2. Transpose changes strides, not memory
x = torch.arange(6).reshape(2, 3)
xt = x.T
print("x  ", tuple(x.shape), x.stride(), "contiguous", x.is_contiguous())
print("x.T", tuple(xt.shape), xt.stride(), "contiguous", xt.is_contiguous(),
      "same buffer", xt.data_ptr() == x.data_ptr())

# 3. view refuses, reshape copies, contiguous copies
try:
    xt.view(6)
except RuntimeError as e:
    print("x.T.view(6) raises:", str(e)[:44], "...")
r = xt.reshape(6)
print("x.T.reshape(6)", r.tolist(), "same buffer", r.data_ptr() == x.data_ptr())
c = xt.contiguous()
print("x.T.contiguous()", tuple(c.shape), c.stride(), "same buffer", c.data_ptr() == x.data_ptr())

# 4. A view shares data: write through one name, read through the other
v = x.view(3, 2)
v[0, 0] = 99
print("after v[0, 0] = 99, x[0, 0] =", x[0, 0].item())

# 5. The same questions in NumPy
n = np.arange(6).reshape(2, 3)
print("numpy: T shares", np.shares_memory(n, n.T), "| T.reshape(6) shares", np.shares_memory(n, n.T.reshape(6)),
      "| ascontiguousarray(T) is C-contiguous", np.ascontiguousarray(n.T).flags["C_CONTIGUOUS"])

# prints: numpy (2, 3, 4) strides in bytes (96, 32, 8) itemsize 8
# prints: torch (2, 3, 4) strides in elements (12, 4, 1)
# prints: x[1, 2, 3] = 23 ; offset 1*12 + 2*4 + 3*1 = 23
# prints: x   (2, 3) (3, 1) contiguous True
# prints: x.T (3, 2) (1, 3) contiguous False same buffer True
# prints: x.T.view(6) raises: view size is not compatible with input tenso ...
# prints: x.T.reshape(6) [0, 3, 1, 4, 2, 5] same buffer False
# prints: x.T.contiguous() (3, 2) (2, 1) same buffer False
# prints: after v[0, 0] = 99, x[0, 0] = 99
# prints: numpy: T shares True | T.reshape(6) shares False | ascontiguousarray(T) is C-contiguous True
`}</Code>
      <p>
        Read the output top to bottom. The NumPy strides <code>(96, 32, 8)</code> are the element strides <code>(12, 4, 1)</code> times 8 bytes. After <code>.T</code> the strides are <code>(1, 3)</code>, the buffer is the same one, and <code>is_contiguous()</code> is false. That last word is the subject of the next section.
      </p>

      <H3>Broadcasting and the silent bug</H3>
      <p>
        Subtract two arrays of different shapes and NumPy does not complain. When does that make sense, and when is it a bug waiting to happen? <Term id="broadcasting">Broadcasting</Term> is the rule that decides. Write the two shapes one above the other, aligned on the right. Missing leading axes count as size 1. Two axes are compatible if they are equal or if one of them is 1, and an axis of size 1 stretches to match the other. Any other pair is an error.
      </p>
      <Note kind="key" label="Quick refresher: adding a row to a matrix">
        <p>A (3, 4) matrix plus a (4,) vector adds the vector to every row. Align: (3, 4) over (4,), which is (1, 4) after padding. The row axis is 3 against 1, so the vector stretches to three copies. The column axis is 4 against 4. The result is (3, 4). The same matrix plus a (3,) vector fails, because 4 against 3 is neither equal nor 1.</p>
      </Note>
      <p>
        Try the visualizer. Press Step to compare one axis at a time from the right, starting with the preset <code>(8,)</code> and <code>(8, 1)</code>, and read the result shape before you read anything else.
      </p>
      <BroadcastVisualizer />
      <p>
        The first preset is the dangerous one. A prediction of shape <code>(N,)</code> and a target of shape <code>(N, 1)</code> are both "a list of N numbers" to a human. To broadcasting they are different: the answer is <code>(N, N)</code>, and the program continues.
      </p>
      <h4>Derivation: why (N,) minus (N, 1) is (N, N)</h4>
      <p>Call the predictions <M>{String.raw`\mathbf{a}`}</M> of shape (N,) and the targets <M>{String.raw`\mathbf{b}`}</M> of shape (N, 1).</p>
      <Math>{String.raw`\underbrace{(N,)}_{\mathbf{a}} \to (1, N), \qquad \underbrace{(N, 1)}_{\mathbf{b}} \to (N, 1)`}</Math>
      <p>Align from the right, padding <M>{String.raw`\mathbf{a}`}</M> with a leading 1. On the row axis, 1 against N stretches <M>{String.raw`\mathbf{a}`}</M> down to N rows. On the column axis, N against 1 stretches <M>{String.raw`\mathbf{b}`}</M> across to N columns. Entry <M>{String.raw`(i, j)`}</M> of the result is <M>{String.raw`a_j - b_i`}</M>, so every prediction meets every target.</p>
      <Math>{String.raw`(\mathbf{a} - \mathbf{b})_{ij} = a_j - b_i, \qquad \text{mean of squares} = \frac{1}{N^2}\sum_{i,j} (a_j - b_i)^2`}</Math>
      <p>
        The insight: the rule never asks whether you meant it. The shape of the result is the only evidence, and that is why you print shapes. The mean over all pairs measures the spread of the targets around each prediction, not the error of each prediction against its own target, so the loss gets stuck near the variance of the targets.
      </p>
      <p>
        <b>Running example: shelf counting.</b> Broadcasting is not only a hazard. Used on purpose, it replaces a double loop. A detector returns <M>{String.raw`N`}</M> boxes of shape <code>(N, 4)</code> and you have <M>{String.raw`M`}</M> ground-truth boxes of shape <code>(M, 4)</code>. To match them you want the intersection-over-union for every pair, an <code>(N, M)</code> table. Insert axes so that the shapes are <code>(N, 1, 4)</code> and <code>(1, M, 4)</code>. Their max and min of the corners broadcast to <code>(N, M, 4)</code> without a loop, and reducing the last axis leaves the <code>(N, M)</code> table. The inserted <code>None</code> or <code>[:, None]</code> says in the code that you meant it.
      </p>
      <Math>{String.raw`(N,1,4) \;\text{vs}\; (1,M,4) \;\to\; (N,M,4) \;\xrightarrow{\ \text{reduce last axis}\ }\; (N,M)`}</Math>
      <Code lang="python" file="broadcast_bug_and_iou.py">{String.raw`
import warnings
import numpy as np
import torch
import torch.nn.functional as F

rng = np.random.default_rng(0)

# 1. The silent bug: (8,) minus (8, 1) is (8, 8)
y_true = rng.normal(size=(8, 1))
y_pred = y_true[:, 0] + 0.1 * rng.normal(size=8)
diff = y_pred - y_true
print("shapes", y_pred.shape, y_true.shape, "->", diff.shape)
print("buggy mse  :", round(float((diff ** 2).mean()), 4))
print("correct mse:", round(float(((y_pred - y_true[:, 0]) ** 2).mean()), 4))

# PyTorch notices and warns, but still runs
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    loss = F.mse_loss(torch.tensor(y_pred), torch.tensor(y_true))
print("torch loss", round(loss.item(), 4), "| warning:", str(w[0].message)[:62], "...")

# 2. Pairwise IoU: (N, 4) detections against (M, 4) ground truth, boxes are x1, y1, x2, y2
det = np.array([[0, 0, 10, 10], [20, 0, 30, 10], [5, 5, 15, 15]], dtype=float)  # (3, 4)
gt = np.array([[0, 0, 10, 10], [5, 5, 15, 15]], dtype=float)                    # (2, 4)
d, g = det[:, None, :], gt[None, :, :]
print("det", det.shape, "gt", gt.shape, "-> inserted axes", d.shape, g.shape)
lt = np.maximum(d[..., :2], g[..., :2])        # (3, 2, 2) top-left of the overlap
rb = np.minimum(d[..., 2:], g[..., 2:])        # (3, 2, 2) bottom-right of the overlap
wh = np.clip(rb - lt, 0, None)                 # (3, 2, 2) overlap width and height
inter = wh[..., 0] * wh[..., 1]                # (3, 2)
area = lambda b: (b[..., 2] - b[..., 0]) * (b[..., 3] - b[..., 1])
union = area(d) + area(g) - inter              # (3, 1) + (1, 2) - (3, 2) -> (3, 2)
iou = inter / union
print("lt", lt.shape, "wh", wh.shape, "inter", inter.shape, "union", union.shape, "iou", iou.shape)
print(np.round(iou, 3))

# prints: shapes (8,) (8, 1) -> (8, 8)
# prints: buggy mse  : 0.6576
# prints: correct mse: 0.0125
# prints: torch loss 0.6576 | warning: Using a target size (torch.Size([8, 1])) that is different to  ...
# prints: det (3, 4) gt (2, 4) -> inserted axes (3, 1, 4) (1, 2, 4)
# prints: lt (3, 2, 2) wh (3, 2, 2) inter (3, 2) union (3, 2) iou (3, 2)
# prints: [[1.    0.143]
# prints:  [0.    0.   ]
# prints:  [0.143 1.   ]]
`}</Code>
      <p>
        The buggy mean squared error is 0.6576 when the right answer is 0.0125, about fifty times too large. PyTorch's <code>mse_loss</code> printed a warning here, and then ran anyway. In the IoU table, row 0 matches ground truth 0 exactly (1.0) and row 1, a box far to the right, overlaps nothing.
      </p>
      <GoesWrong
        title="A silent broadcasting bug"
        symptom={<>The loss runs and goes down a little, but the metric is poor and the model predicts nearly the average of the targets.</>}
        cause={<>Predictions of shape <code>(N,)</code> were subtracted from targets of shape <code>(N, 1)</code>, so the loss averaged an <code>(N, N)</code> matrix of all pairs. Each prediction was pulled toward every target.</>}
        fix={<>Assert the shape of every prediction and target before the loss (<code>assert pred.shape == target.shape</code>), squeeze or unsqueeze on purpose, and test the loss on a small batch where you know the answer by hand.</>}
      />
      <InTheWild title="Broadcast warnings in framework loss functions" field="Deep learning">
        <p>
          PyTorch's <code>mse_loss</code> warns when the input and target sizes differ: "Using a target size (torch.Size([8, 1])) that is different to the input size (torch.Size([8])). This will likely lead to incorrect results due to broadcasting. Please ensure they have the same size." The check exists because this exact bug is common, and it is only a warning, so it is easy to miss in a training log.
        </p>
      </InTheWild>

      <H3>Reshape, view, permute and contiguity</H3>
      <p>
        Which operations move data and which only change how it is read? <code>reshape</code> changes the shape without changing the order of the numbers in the buffer. When the new shape can be described by strides over the same buffer, you get a <Term id="view">view</Term>: the same memory with a new shape and strides, and a write through one name shows up in the other. When it cannot, <code>reshape</code> quietly copies. <code>transpose</code> and <code>permute</code> only reorder the strides, so they are always views.
      </p>
      <p>
        Do the 2×3 example by hand. <code>x = arange(6).reshape(2, 3)</code> has strides (3, 1). Its transpose <code>x.T</code> has shape (3, 2) and strides (1, 3): the first axis now steps one cell, the second skips three. Is that a row-major layout for a (3, 2) array? A row-major (3, 2) array would have strides (2, 1). It does not, so <code>x.T</code> is not a <Term id="contiguous-tensor">contiguous tensor</Term>. The test is the stride formula from before.
      </p>
      <Math>{String.raw`\text{contiguous} \iff s_j = \prod_{l>j} d_l \ \text{for every axis } j`}</Math>
      <p>
        Now ask <code>x.T.view(6)</code> to flatten it. The flat version would need one stride for all six cells, but reading <code>x.T</code> in order visits the buffer cells 0, 3, 1, 4, 2, 5, which no single stride produces. To merge two axes, the outer stride must equal the inner size times the inner stride. Here that is <M>{String.raw`1`}</M> against <M>{String.raw`2 \cdot 3 = 6`}</M>, so <code>view</code> raises an error. <code>reshape(6)</code> succeeds by copying into a new buffer in that order, and <code>.contiguous()</code> makes the same kind of copy. The viewer in the previous section shows these last three operations with a real copy: pick <code>x.T.reshape(12)</code> and notice that the buffer row now holds the values in a different order.
      </p>
      <Table label="Reshape, view, flatten, permute, contiguous">
        <thead>
          <tr><th>Call</th><th>Changes the shape</th><th>Changes the buffer</th><th>Fails or copies when</th><th>NumPy</th></tr>
        </thead>
        <tbody>
          <tr><td><code>reshape</code></td><td>yes</td><td>no, unless it must copy</td><td>copies when the strides cannot express the new shape; fails if the element count differs</td><td><code>a.reshape</code></td></tr>
          <tr><td><code>view</code></td><td>yes</td><td>never</td><td>raises when the strides are incompatible</td><td>no equal; <code>a.view</code> reinterprets the dtype</td></tr>
          <tr><td><code>flatten</code></td><td>to one axis</td><td>may copy</td><td>PyTorch returns a view when it can; NumPy always copies</td><td><code>a.flatten()</code></td></tr>
          <tr><td><code>transpose</code>, <code>permute</code></td><td>reorders axes</td><td>never, only the strides</td><td>fails if the axes list is not a permutation</td><td><code>a.T</code>, <code>a.transpose</code></td></tr>
          <tr><td><code>contiguous</code></td><td>no</td><td>copies unless already contiguous</td><td>never fails</td><td><code>np.ascontiguousarray</code></td></tr>
          <tr><td><code>ravel</code></td><td>to one axis</td><td>may copy</td><td>a view when the strides allow it</td><td><code>a.ravel()</code></td></tr>
        </tbody>
      </Table>
      <p>
        <b>Result.</b> Use <code>view</code> when you need to know that no copy happens, <code>reshape</code> when you only need the shape, and call <code>.contiguous()</code> after <code>permute</code> or <code>transpose</code> before an operation that needs a flat layout. <b>Intuition.</b> The permute is free because the buffer does not change. The cost appears later, at the first operation that wants the elements in row-major order. The PyTorch documentation for tensor views says <code>reshape</code> and <code>flatten</code> can return either a view or a new tensor and that code should not rely on which one it gets. So never write to the result of a reshape and expect the original to change, or the reverse.
      </p>
      <GoDeeper to="/advanced/kronecker-and-vec#flattening-a-matrix-vec">Math&apos;s vec stacks the columns of a matrix while NumPy flattens rows, and the advanced lesson uses this to turn matrix equations into vector ones.</GoDeeper>

      <H3>Matmul, batches and einsum</H3>
      <p>
        How do you write "apply this matrix to a whole batch" without a loop? The <code>@</code> operator follows the lesson 02 rule on the last two axes: <code>(m, n) @ (n, p)</code> gives <code>(m, p)</code>. Any leading axes are batch axes and they broadcast like everything else. So <code>(B, m, n) @ (B, n, p)</code> gives <code>(B, m, p)</code>, one product per batch entry, and <code>(B, m, n) @ (n, p)</code> applies the one matrix to the whole batch. A 1-D argument is treated as a vector, which is why <code>(m, n) @ (n,)</code> gives <code>(m,)</code>.
      </p>
      <p>
        Here is the case you meet every day. A <code>nn.Linear</code> layer with weight <M>{String.raw`W`}</M> of shape <code>(m, n)</code> applies <M>{String.raw`\mathbf{y} = W\mathbf{x}`}</M> to one vector. Your data is a batch <M>{String.raw`X`}</M> of shape <code>(N, n)</code> with one sample per row. Row <M>{String.raw`i`}</M> of the output is <M>{String.raw`(W\mathbf{x}_i)^\top = \mathbf{x}_i^\top W^\top`}</M>, so the whole batch is one product.
      </p>
      <Math>{String.raw`Y = X W^\top, \qquad (N, n)\,(n, m) \to (N, m)`}</Math>
      <p>
        That is why PyTorch stores the weight as <code>(out_features, in_features)</code> and uses <code>X @ W.T</code>. Check the shapes the way you would on paper: the inner sizes <M>{String.raw`n`}</M> match, the outer sizes <M>{String.raw`N`}</M> and <M>{String.raw`m`}</M> survive.
      </p>
      <p>
        <Term id="einsum">Einsum</Term> writes the same product by naming every axis with a letter. Write one letter per axis of each input, a comma between inputs, an arrow, and the letters of the output. A letter that appears on the inputs but not after the arrow is summed over, and a letter that stays in the output is kept. Take the matrix product. The index formula and the einsum string are the same thing:
      </p>
      <Math>{String.raw`C_{ij} = \sum_k A_{ik} B_{kj} \;\;\Longleftrightarrow\;\; \texttt{einsum('ik,kj->ij', A, B)}`}</Math>
      <p>
        Here <code>i</code> and <code>j</code> are kept and <code>k</code> is summed, with no sigma needed. For a (2, 3) times a (3, 5), <code>k</code> has size 3 and the output is (2, 5), needing 2·3·5 = 30 multiply-adds, the product of every letter's size. The translator below shows this for each formula in the table. Press Step to highlight one letter at a time and read whether it is kept or summed.
      </p>
      <EinsumTranslator />
      <Table label="Course notation, einsum and @">
        <thead>
          <tr><th>Math</th><th>einsum</th><th>The @ form</th><th>Output shape</th></tr>
        </thead>
        <tbody>
          <tr><td><M>{String.raw`\mathbf{y} = A\mathbf{x}`}</M></td><td><code>ij,j-&gt;i</code></td><td><code>A @ x</code></td><td><code>(m,)</code></td></tr>
          <tr><td><M>{String.raw`AB`}</M></td><td><code>ik,kj-&gt;ij</code></td><td><code>A @ B</code></td><td><code>(m, p)</code></td></tr>
          <tr><td><M>{String.raw`\mathbf{u}^\top\mathbf{v}`}</M></td><td><code>i,i-&gt;</code></td><td><code>u @ v</code></td><td><code>()</code></td></tr>
          <tr><td><M>{String.raw`\mathbf{u}\mathbf{v}^\top`}</M></td><td><code>i,j-&gt;ij</code></td><td><code>np.outer(u, v)</code></td><td><code>(n, m)</code></td></tr>
          <tr><td>trace of <M>{String.raw`A`}</M></td><td><code>ii-&gt;</code></td><td><code>np.trace(A)</code></td><td><code>()</code></td></tr>
          <tr><td>Gram matrix <M>{String.raw`X^\top X`}</M></td><td><code>ni,nj-&gt;ij</code></td><td><code>X.T @ X</code></td><td><code>(n, n)</code></td></tr>
          <tr><td><M>{String.raw`\mathbf{x}^\top M\mathbf{x}`}</M> per sample</td><td><code>ni,ij,nj-&gt;n</code></td><td><code>((X @ M) * X).sum(-1)</code></td><td><code>(N,)</code></td></tr>
          <tr><td>batched map <M>{String.raw`XW^\top`}</M></td><td><code>ni,oi-&gt;no</code></td><td><code>X @ W.T</code></td><td><code>(N, m)</code></td></tr>
          <tr><td>attention scores</td><td><code>bhqd,bhkd-&gt;bhqk</code></td><td><code>Q @ K.transpose(-2, -1)</code></td><td><code>(b, h, q, k)</code></td></tr>
        </tbody>
      </Table>
      <p>
        <b>Result.</b> Einsum and <code>@</code> compute the same numbers, so check one against the other when you are unsure. <b>Intuition.</b> When a formula has three or more axes, <code>@</code> forces you to <code>transpose</code> and <code>reshape</code> into a matrix first, and each of those is a chance for the silent bugs above. Einsum reads like the index formula of the math, so the output shape and the summed axes are visible in the string.
      </p>
      <Code lang="python" file="einsum_vs_matmul.py">{String.raw`
import numpy as np

rng = np.random.default_rng(0)
A = rng.normal(size=(3, 4)); B = rng.normal(size=(4, 5)); x = rng.normal(size=4)
u = rng.normal(size=4); v = rng.normal(size=4)
S = rng.normal(size=(4, 4)); X = rng.normal(size=(10, 3)); M = rng.normal(size=(3, 3))
W = rng.normal(size=(5, 3))
Q = rng.normal(size=(2, 4, 6, 8)); K = rng.normal(size=(2, 4, 7, 8))

rows = [
    ("y = Ax",         "ij,j->i",        (A, x),    A @ x),
    ("AB",             "ik,kj->ij",      (A, B),    A @ B),
    ("u^T v",          "i,i->",          (u, v),    u @ v),
    ("u v^T",          "i,j->ij",        (u, v),    np.outer(u, v)),
    ("trace",          "ii->",           (S,),      np.trace(S)),
    ("X^T X",          "ni,nj->ij",      (X, X),    X.T @ X),
    ("x^T M x, per n", "ni,ij,nj->n",    (X, M, X), ((X @ M) * X).sum(-1)),
    ("X W^T",          "ni,oi->no",      (X, W),    X @ W.T),
    ("Q K^T per head", "bhqd,bhkd->bhqk", (Q, K),   Q @ K.transpose(0, 1, 3, 2)),
]
for name, eq, ops, ref in rows:
    out = np.einsum(eq, *ops)
    print(f"{name:15s} {eq:16s} shape {str(np.shape(out)):14s} matches @ form: {np.allclose(out, ref)}")

# Batched matmul: (B, m, n) @ (B, n, p) -> (B, m, p), and one matrix for the whole batch
Ab = rng.normal(size=(7, 3, 4)); Bb = rng.normal(size=(7, 4, 5))
print("batched", (Ab @ Bb).shape, np.allclose(Ab @ Bb, np.einsum("bmn,bnp->bmp", Ab, Bb)))
print("one matrix for the batch", (Ab @ B).shape, np.allclose(Ab @ B, np.einsum("bmn,np->bmp", Ab, B)))

# prints: y = Ax          ij,j->i          shape (3,)           matches @ form: True
# prints: AB              ik,kj->ij        shape (3, 5)         matches @ form: True
# prints: u^T v           i,i->            shape ()             matches @ form: True
# prints: u v^T           i,j->ij          shape (4, 4)         matches @ form: True
# prints: trace           ii->             shape ()             matches @ form: True
# prints: X^T X           ni,nj->ij        shape (3, 3)         matches @ form: True
# prints: x^T M x, per n  ni,ij,nj->n      shape (10,)          matches @ form: True
# prints: X W^T           ni,oi->no        shape (10, 5)        matches @ form: True
# prints: Q K^T per head  bhqd,bhkd->bhqk  shape (2, 4, 6, 7)   matches @ form: True
# prints: batched (7, 3, 5) True
# prints: one matrix for the batch (7, 3, 5) True
`}</Code>
      <InTheWild title="Attention scores are one einsum" field="Deep learning">
        <p>
          In multi-head attention the score matrix is <M>{String.raw`QK^\top`}</M> per head. It is computed either as <code>einsum('bhqd,bhkd-&gt;bhqk', Q, K)</code> or as <code>Q @ K.transpose(-2, -1)</code>, and in the Transformer of Vaswani et al. (2017) it is divided by <M>{String.raw`\sqrt{d_k}`}</M> before the softmax. The letter <code>d</code> is the one summed away, and the output has one score for each query position and key position in each head.
        </p>
      </InTheWild>

      <H3>Image layouts: NCHW and HWC</H3>
      <p>
        Why does the image you decoded not fit the model you trained? Because the two use different <Term id="nchw-hwc">layouts</Term>. A decoded image arrives as height, width, channels (HWC). OpenCV loads it as a uint8 array with channels in BGR order, not RGB. PyTorch models expect NCHW, batch then channels then height and width, usually float32 in [0, 1]. Three things change at the same time: the axis order, the channel order and the dtype.
      </p>
      <p>
        The axis change is a permute, not a reshape. HWC to CHW is <code>permute(2, 0, 1)</code>, and a batch axis goes in front with <code>unsqueeze(0)</code>. A reshape to <code>(3, H, W)</code> would keep the numbers in the same order and cut them into the wrong pieces, which gives a scrambled image of the right shape. By hand on a (2, 2, 3) image: <code>permute(2, 0, 1)</code> moves the strides (6, 3, 1) to (1, 6, 3), so the tensor is a view and not contiguous. PyTorch also has a <code>channels_last</code> memory format, which keeps the logical shape <code>(N, C, H, W)</code> but stores the buffer in NHWC order. Only the strides change. For (1, 3, 48, 64) they become (9216, 1, 192, 3) instead of (9216, 3072, 64, 1).
      </p>
      <Code lang="python" file="image_layouts.py">{String.raw`
import cv2
import numpy as np
import torch

rng = np.random.default_rng(0)

# A decoded image is HWC, uint8, BGR. Encode and decode a synthetic one so the path is the real one.
bgr = rng.integers(0, 256, size=(48, 64, 3), dtype=np.uint8)
bgr[..., 2] = 255                                    # saturate the red channel (index 2 in BGR)
ok, png = cv2.imencode(".png", bgr)
img = cv2.imdecode(png, cv2.IMREAD_COLOR)
print("decoded", img.shape, img.dtype, "| red channel is index 2:", img[..., 2].min())

rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)           # still HWC, now RGB
chw = torch.from_numpy(rgb).permute(2, 0, 1)         # (3, 48, 64), a view with strides
print("permuted", tuple(chw.shape), chw.stride(), "contiguous", chw.is_contiguous())
x = chw.float().div(255).unsqueeze(0)                # float32 in [0, 1], batch axis in front
print("model input", tuple(x.shape), x.dtype, x.stride())
x_cl = x.to(memory_format=torch.channels_last)
print("channels_last", tuple(x_cl.shape), x_cl.stride(), "same values", torch.equal(x, x_cl))

# Flatten and restore: the order must match
flat = img.reshape(-1)                               # row-major over (H, W, C)
back = flat.reshape(48, 64, 3)
wrong = flat.reshape(3, 48, 64)                      # same numbers, wrong layout
print("flat", flat.shape, "restored equal", np.array_equal(back, img), "| wrong reshape equal", np.array_equal(wrong.transpose(1, 2, 0), img))

# Food portion: a square (H, W) depth crop and a mask that arrived as (H, W, 1)
depth = rng.uniform(0.2, 0.5, size=(64, 64)); mask = rng.integers(0, 2, size=(64, 64, 1))
print("depth * mask      ->", (depth * mask).shape, "(silently (H, H, W))")
print("depth * mask[..., 0] ->", (depth * mask[..., 0]).shape)
print("volume sum, wrong vs right:", round(float((depth * mask).sum()), 1), round(float((depth * mask[..., 0]).sum()), 1))

# prints: decoded (48, 64, 3) uint8 | red channel is index 2: 255
# prints: permuted (3, 48, 64) (1, 192, 3) contiguous False
# prints: model input (1, 3, 48, 64) torch.float32 (3, 1, 192, 3)
# prints: channels_last (1, 3, 48, 64) (9216, 1, 192, 3) same values True
# prints: flat (9216,) restored equal True | wrong reshape equal False
# prints: depth * mask      -> (64, 64, 64) (silently (H, H, W))
# prints: depth * mask[..., 0] -> (64, 64)
# prints: volume sum, wrong vs right: 45505.5 708.8
`}</Code>
      <p>
        One detail in the output: the permuted tensor, after <code>.float()</code>, already has the channels-last strides, because PyTorch keeps the strides of a permuted view. So the model input is in channels-last memory even before the explicit conversion. The values are identical either way, and only the strides differ.
      </p>
      <p>
        Flattening an image to a vector, and back, walks row-major order: row by row, and within each pixel along the last axis. Write that as a map <M>{String.raw`\mathbf{v} = \operatorname{vec}_{\text{row}}(I)`}</M> from an <M>{String.raw`H\times W\times C`}</M> array to a vector in <M>{String.raw`\mathbb{R}^{HWC}`}</M>. Unflatten with the same shape in the same order, or the image comes back scrambled, as the "wrong reshape" line shows. This is also the picture behind <Link to="/course/01-vectors-and-spaces#images-embeddings-and-functions-as-vectors">images as vectors</Link>.
      </p>
      <p>
        <b>Running example: food portion estimation.</b> A depth map has shape <code>(H, W)</code> and a segmentation mask has the same. The masked volume is a sum of their product. If the mask arrives as <code>(H, W, 1)</code> because a library kept its channel axis, a square 64×64 crop silently broadcasts to <code>(64, 64, 64)</code>, and the sum is 45505 instead of 709. A mask of shape <code>(1, H, W)</code> would be fine, and a non-square one raises an error. Print the shapes before you sum.
      </p>
      <GoesWrong
        title="The transposed or color-swapped image"
        symptom={<>A model that works in the notebook gives worse results in production, and the saved crop looks blue-tinted, or rotated and mirrored.</>}
        cause={<>BGR from OpenCV was fed to a model trained on RGB, or an image was reshaped to <code>(W, H)</code> instead of transposed, or <code>(x, y)</code> was used where the array wants <code>[row, col]</code>.</>}
        fix={<>Write down the layout, channel order and dtype at each interface, assert the shapes, and save one image after preprocessing and look at it.</>}
      />
      <InTheWild title="channels_last for faster convolutions" field="Deep learning">
        <p>
          The PyTorch tutorial on the channels last memory format describes it as an alternative way to order NCHW tensors in memory while preserving the dimension order. It reports the largest gains on NVIDIA GPUs with Tensor Cores at reduced precision, over 22% in one AMP training test, and gains on recent Intel CPUs as well. The speed-up depends on the hardware and the model, so measure it on yours.
        </p>
      </InTheWild>

      <FurtherReading
        items={[
          { title: 'Broadcasting, NumPy user guide', href: 'https://numpy.org/doc/stable/user/basics.broadcasting.html', why: 'The rule in its official wording, with worked shape examples.' },
          { title: 'Tensor Views, PyTorch documentation', href: 'https://docs.pytorch.org/docs/2.15/tensor_view.html', why: 'The list of operations that return views and the ones that may copy.' },
          { title: 'Einsum is All you Need: Einstein Summation in Deep Learning (Tim Rocktäschel, 2018)', href: 'https://rockt.ai/2018/04/30/einsum', why: 'Builds einsum up from small examples, ending at attention.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>Write the shape of every tensor as named axes in a comment or an assert at each interface, for example <code>(N, 3, H, W)</code> float32 RGB. Print shapes while debugging, give pairwise computations explicit <code>None</code> axes, and prefer einsum when a formula has three or more axes. When a loss runs but the result is wrong, treat a silent broadcast or reshape as the first suspect.</p>
      </Note>
      <Checks>
        <Check q="Shapes (8,) and (8, 1) are subtracted. What is the result shape, why does no error appear, and what is the one-line change that gives the intended (8,)?">
          <p>
            The result is (8, 8). Aligned from the right, (8,) becomes (1, 8) against (8, 1), and 1 against 8 stretches on both axes, which is legal, so no error appears. Entry (i, j) is a_j − b_i. The fix is to make the shapes agree on purpose: <code>y_true.squeeze(-1)</code> or <code>y_true[:, 0]</code> to get (8,), or <code>y_pred[:, None]</code> to get (8, 1). Then assert that the two shapes are equal before the loss.
          </p>
        </Check>
        <Check q="A tensor has shape (2, 3) and strides (3, 1). After .T, what are the shape and strides, did memory move, and why does .view(6) fail on it?">
          <p>
            After <code>.T</code> the shape is (3, 2) and the strides are (1, 3). No memory moved: it is the same buffer read in a different order, so the tensor is not contiguous (a row-major (3, 2) tensor would have strides (2, 1)). <code>.view(6)</code> needs one stride that visits the cells in the order 0, 3, 1, 4, 2, 5. Merging two axes requires the outer stride to equal the inner size times the inner stride, and 1 is not 2·3 = 6. <code>.reshape(6)</code> or <code>.contiguous().view(6)</code> works, by copying.
          </p>
        </Check>
        <Check q="You have a (B, h, q, d) query tensor and a (B, h, k, d) key tensor. Write the einsum for the scores, say which letter is summed, and give the output shape.">
          <p>
            <code>einsum('bhqd,bhkd-&gt;bhqk', Q, K)</code>. The letter <code>d</code> appears on both inputs and not in the output, so it is summed: each score is the dot product of one query vector and one key vector. The output shape is (B, h, q, k). The same result is <code>Q @ K.transpose(-2, -1)</code>, where the transpose turns (B, h, k, d) into (B, h, d, k) so the inner sizes match.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
