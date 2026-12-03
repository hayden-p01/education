import { Link } from 'react-router-dom'
import { Algebra, CanSay, Check, Checks, ExplainBack, FurtherReading, GoDeeper, GoesWrong, H3, Hi, InTheWild, KeyIdea, M, Math, Note, PaperWrites, PyStep, Refresher, Sym, Table, Term } from '../../../components'
import { broadcastNb, einsumNb, imageNb, memoryNb } from '../notebooks/m02t'
import { EinsumTranslator } from '../widgets/m02t/EinsumTranslator'
import { LinkedBroadcast } from '../widgets/m02t/BroadcastVisualizer'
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
        Your loss runs, the shapes look plausible, and the model still trains badly. Nothing crashed, so no line is obviously wrong. How do you read a tensor shape well enough to know what every operation did to it? This lesson connects the matrices of the course to the arrays in your code, and it rests on two pictures: a shape is a list of named axes, and memory is one flat line.
      </p>

      <H3>Shapes, axes and memory</H3>
      <p>
        What is <code>(32, 3, 224, 224)</code>? It is a <Term id="shape">shape</Term>, one size per <Term id="axis">axis</Term>, and the numbers alone say nothing.
      </p>
      <KeyIdea
        id="shape-is-named-axes"
        breaks={<>The names live in your head, not in the array. NumPy and PyTorch only know sizes, so two axes of equal size (a 64 by 64 crop) can be swapped with no error.</>}
      >
        <p>
          A shape is a list of <b>named axes</b>, not a list of numbers. Read <code>(32, 3, 224, 224)</code> as <M>{String.raw`(N, C, H, W)`}</M> first: 32 images, 3 colours, 224 rows, 224 columns. Then every operation is a statement about axes: sum over <M>C</M>, keep <M>N</M>, swap <M>H</M> and <M>W</M>.
        </p>
      </KeyIdea>
      <p>
        The course objects map onto shapes in a fixed way. A vector <M>{String.raw`\mathbf{x}`}</M> is <code>(n,)</code> with no row or column orientation, a matrix <M>A</M> is <code>(m, n)</code>, and <M>N</M> vectors stored as rows are <code>(N, n)</code>, the data matrix <M>X</M> you will meet again and again.
      </p>
      <Table label="Course objects as shapes">
        <thead>
          <tr><th>Course object</th><th>Shape</th><th>Axes</th></tr>
        </thead>
        <tbody>
          <tr><td>vector <M>{String.raw`\mathbf{x}`}</M></td><td><code>(n,)</code></td><td>feature</td></tr>
          <tr><td>matrix <M>A</M></td><td><code>(m, n)</code></td><td>output, input</td></tr>
          <tr><td>N vectors as rows</td><td><code>(N, n)</code></td><td>sample, feature</td></tr>
          <tr><td>B matrices</td><td><code>(B, m, n)</code></td><td>batch, row, column</td></tr>
          <tr><td>one decoded image</td><td><code>(H, W, C)</code></td><td>row, column, channel</td></tr>
          <tr><td>a PyTorch batch</td><td><code>(N, C, H, W)</code></td><td>sample, channel, row, column</td></tr>
        </tbody>
      </Table>
      <p>Now the part a shape hides. Where do the numbers live?</p>
      <KeyIdea
        id="memory-is-one-line"
        breaks={<>A tensor does not always read the whole line. A slice starts in the middle and skips cells, so the line is the buffer, not necessarily the array.</>}
      >
        <p>
          Memory is <b>one flat line of numbers</b>, and an array is a rule for reading it. A (2, 3) array of 0 to 5 sits as <code>0 1 2 3 4 5</code>. The <Term id="stride">strides</Term> say how far to jump along the line for one step on each axis: <code>(3, 1)</code> means one row down jumps 3 cells and one column right jumps 1. Element <code>[i, j]</code> is cell <M>3i + j</M>.
        </p>
      </KeyIdea>
      <p>
        NumPy and PyTorch store arrays in <Term id="row-major-order">row-major order</Term>: the last axis changes fastest. Run the first step and compare with the picture.
      </p>
      <PyStep nb={memoryNb} id="axes">
        <p>Guess first: how many bytes do the four crops take, and how many cells does one step along the first axis of a (2, 3, 4) array jump?</p>
      </PyStep>
      <p>
        <em>A note on the badge:</em> the Python in this page is a 32-bit build, so whole-number arrays you give no dtype, like <code>cells</code>, show <code>int32</code>; a laptop will usually show <code>int64</code>.
      </p>
      <p>
        The strides in bytes <code>(96, 32, 8)</code> are the jumps in cells <code>(12, 4, 1)</code> times 8 bytes per number. Element <code>[1, 2, 3]</code> is <M>{String.raw`1\cdot 12 + 2\cdot 4 + 3\cdot 1 = 23`}</M>, the last cell. <b>The strides are the whole story</b>, which is why changing how you look at data is cheap and moving data is expensive.
      </p>
      <Algebra title="the offset formula from a nested loop" kind="derivation">
        <p>Walk a (d₁, d₂, d₃) array in memory order, last index fastest. Step the last index and you move one cell, so <M>{String.raw`s_3 = 1`}</M>. Step the middle index and the inner loop has run through all <M>{String.raw`d_3`}</M> cells, so <M>{String.raw`s_2 = d_3`}</M>. Step the first index and you skip <M>{String.raw`d_2 d_3`}</M> cells, so <M>{String.raw`s_1 = d_2 d_3`}</M>.</p>
        <Math>{String.raw`\text{offset}(i_1,\dots,i_k) = \sum_{j=1}^{k} i_j\, s_j, \qquad s_j = \prod_{l>j} d_l \ \text{(row-major)}`}</Math>
        <p>In words: each index times its stride, added up. PyTorch counts strides in elements, NumPy in bytes.</p>
      </Algebra>
      <p>
        Press Step in the viewer to see which buffer cell each element of a (3, 4) tensor reads, then pick an operation. The last three come back in the third section.
      </p>
      <MemoryLayout />

      <H3>Broadcasting and the silent bug</H3>
      <p>
        Subtract two arrays of different shapes and NumPy does not complain. When is that useful, and when is it a bug waiting to happen?
      </p>
      <KeyIdea
        id="broadcast-aligns-right"
        breaks={<>The rule compares sizes, never meanings. It also stretches a size-1 axis without copying anything: the axis is read with stride 0, which is the view idea of the next section again.</>}
      >
        <p>
          <Term id="broadcasting">Broadcasting</Term> <b>lines the two shapes up from the right</b>. Each pair of axes must be equal, or one of them must be 1, and the 1 stretches to match. A missing leading axis counts as 1. Any other pair is an error.
        </p>
      </KeyIdea>
      <p>
        For example, a (3, 4) matrix plus a (4,) vector aligns as (3, 4) over (1, 4): the vector stretches to three copies, one per row, and the result is (3, 4). The same matrix plus a (3,) vector fails, because 4 against 3 is neither equal nor 1. Step through the visualizer below, then run the next cell, and the visualizer switches to the shapes of your own variables.
      </p>
      <LinkedBroadcast nb={broadcastNb} a="y_pred" b="y_true" />
      <PyStep nb={broadcastNb} id="silent">
        <p>Guess first: <Sym c="a">y_pred</Sym> is <M>{String.raw`\ca{(8,)}`}</M> and <Sym c="b">y_true</Sym> is <M>{String.raw`\cb{(8, 1)}`}</M>. Does the subtraction raise an error? What shape comes out?</p>
      </PyStep>
      <KeyIdea
        id="shape-is-the-evidence"
        breaks={<>A shape assert catches a wrong shape, not a wrong order. Two axes of equal size, swapped, pass every shape check, and only a hand-checked small example catches that.</>}
      >
        <p>
          Broadcasting <b>never asks what you meant</b>. <M>{String.raw`\ca{(N,)} - \cb{(N,1)}`}</M> is legal, so the program runs and returns <M>{String.raw`\cc{(N,N)}`}</M>, a table of every prediction against every target. <Hi>The result shape is the only evidence</Hi>, so print shapes, assert them at interfaces, and write <code>[:, None]</code> when you do mean a new axis.
        </p>
      </KeyIdea>
      <p>
        Entry <M>(i, j)</M> of the result is <M>{String.raw`\ca{a_j} - \cb{b_i}`}</M>, so each prediction is compared with every target, and the buggy mean squared error is 0.6576 against the correct 0.0125. The loss pulls each prediction toward the average of the targets.
      </p>
      <Algebra title="why (N,) minus (N, 1) is (N, N)" kind="derivation">
        <p>Call the predictions <M>{String.raw`\ca{\mathbf{a}}`}</M> with shape (N,) and the targets <M>{String.raw`\cb{\mathbf{b}}`}</M> with shape (N, 1). Aligned from the right, <M>{String.raw`\ca{\mathbf{a}}`}</M> becomes (1, N). On the row axis 1 against N stretches <M>{String.raw`\ca{\mathbf{a}}`}</M> down to N rows. On the column axis N against 1 stretches <M>{String.raw`\cb{\mathbf{b}}`}</M> across to N columns.</p>
        <Math>{String.raw`(\ca{\mathbf{a}} - \cb{\mathbf{b}})_{ij} = \ca{a_j} - \cb{b_i}, \qquad \text{mean of squares} = \frac{1}{N^2}\sum_{i,j} (\ca{a_j} - \cb{b_i})^2`}</Math>
        <p>In words: every prediction meets every target, and the mean averages all N² pairs.</p>
      </Algebra>
      <ExplainBack prompt={<>Why does <code>(N,) - (N, 1)</code> not raise an error, and what is the one line that makes the code say what you meant?</>}>
        <p>Aligned from the right, (N,) becomes (1, N) against (N, 1). Each pair is equal or contains a 1, so the rule is satisfied and both sides stretch to (N, N). The rule only compares sizes, so it cannot know the two lists were meant to pair up. Make the shapes agree on purpose, <code>y_true[:, 0]</code> or <code>y_pred[:, None]</code>, and assert they are equal before the loss.</p>
      </ExplainBack>
      <PyStep nb={broadcastNb} id="guard">
        <p>This cell has a bug: run it, read the error, then fix it. The error here is a shape <code>assert</code>, because the original bug raises nothing.</p>
      </PyStep>
      <GoesWrong
        title="A silent broadcasting bug"
        symptom={<>The loss runs and goes down a little, but the metric is poor and the model predicts nearly the average of the targets.</>}
        cause={<>Predictions of shape <code>(N,)</code> were subtracted from targets of shape <code>(N, 1)</code>, so the loss averaged an <code>(N, N)</code> matrix of all pairs.</>}
        fix={<>Assert <code>pred.shape == target.shape</code> before the loss, squeeze or unsqueeze on purpose, and test the loss on a small batch where you know the answer by hand.</>}
      />
      <p>
        <b>Used on purpose, broadcasting replaces a double loop.</b> Shelf counting needs the intersection-over-union of every detection <code>(N, 4)</code> with every ground-truth box <code>(M, 4)</code>, an <code>(N, M)</code> table. Insert axes so the shapes are <code>(N, 1, 4)</code> and <code>(1, M, 4)</code>; the corner max and min broadcast to <code>(N, M, 4)</code>, and reducing the last axis leaves the table. The inserted <code>None</code> is the code saying that you meant it.
      </p>
      <Math>{String.raw`(N,1,4) \;\text{vs}\; (1,M,4) \;\to\; (N,M,4) \;\xrightarrow{\ \text{reduce last axis}\ }\; (N,M)`}</Math>
      <PyStep nb={broadcastNb} id="iou">
        <p>Guess first: which entry of the table is 1.0, and which row is all zeros?</p>
      </PyStep>
      <p>
        Row 0 matches ground truth 0 exactly (1.0), and row 1, a box far to the right, overlaps nothing.
      </p>
      <InTheWild title="Broadcast warnings in framework loss functions" field="Deep learning">
        <p>
          PyTorch&apos;s <code>mse_loss</code> warns when input and target sizes differ: &quot;This will likely lead to incorrect results due to broadcasting.&quot; It is only a warning, so it is easy to miss in a training log.
        </p>
      </InTheWild>

      <H3>Reshape, view, permute and contiguity</H3>
      <p>
        Which operations move data and which only change how it is read?
      </p>
      <KeyIdea
        id="view-is-a-new-reading"
        breaks={<>Free is only the first call. A view keeps the whole original buffer alive, and the next operation that needs row-major order makes a copy. <code>reshape</code> may return a view or a copy, so never rely on which.</>}
      >
        <p>
          Transpose, slicing and broadcasting <b>do not move numbers</b>. Each hands the same buffer a new shape and new strides, so it is free and a write through one name shows up in the other. A <Term id="view">view</Term> is a new reading of the same line.
        </p>
      </KeyIdea>
      <PyStep nb={memoryNb} id="view">
        <p>Guess first: <code>a.T</code> of a (2, 3) array. Does it copy? What are its strides?</p>
      </PyStep>
      <p>
        The transpose swapped the strides from <code>(24, 8)</code> to <code>(8, 24)</code> and nothing else, so it is a view and no longer a <Term id="contiguous-tensor">contiguous tensor</Term>: a row-major (3, 2) array would have strides <code>(16, 8)</code>, which is what the copy has. The test is the stride formula.
      </p>
      <Math>{String.raw`\text{contiguous} \iff s_j = \prod_{l>j} d_l \ \text{for every axis } j`}</Math>
      <p>
        In words: the array is contiguous when its strides are the row-major strides of its shape. Asking for <code>a.T</code> as one flat line forces the order 0, 3, 1, 4, 2, 5, which no single stride produces, so NumPy&apos;s <code>reshape</code> made a copy. In PyTorch (run locally, strides count elements) <code>x.T.view(6)</code> raises a <code>RuntimeError</code> because <code>view</code> never copies, while <code>x.T.reshape(6)</code> and <code>x.T.contiguous()</code> copy. A <code>channels_last</code> tensor keeps the NCHW shape <code>(1, 3, 48, 64)</code> and has strides <code>(9216, 1, 192, 3)</code>.
      </p>
      <ExplainBack prompt={<>Why is <code>x.T</code> free but <code>x.T.copy()</code> not?</>}>
        <p><code>x.T</code> only swaps the shape and strides, so it reads the same buffer in a different order and costs the same for any size. <code>.copy()</code> has to write every element into a new buffer in the transposed order, which costs time and memory proportional to the size. The free version pays later, when an operation needs row-major order.</p>
      </ExplainBack>
      <p>
        <b>Use <code>view</code> when you need to know that no copy happens, <code>reshape</code> when you only need the shape, and call <code>.contiguous()</code> after a <Term id="permute">permute</Term> before an operation that needs a flat layout.</b> NumPy&apos;s <code>flatten</code> always copies, while <code>ravel</code> copies only when it must.
      </p>
      <GoDeeper to="/advanced/kronecker-and-vec#flattening-a-matrix-vec">Math&apos;s vec stacks the columns of a matrix while NumPy flattens rows, and the advanced lesson uses this to turn matrix equations into vector ones.</GoDeeper>

      <H3>Matmul, batches and einsum</H3>
      <p>
        How do you write &quot;apply this matrix to a whole batch&quot; without a loop?
      </p>
      <KeyIdea
        id="matmul-batches-leading-axes"
        breaks={<>A 1-D operand is promoted to a row or a column and the extra axis is dropped, which hides the orientation. And <code>@</code> broadcasts the batch axes like <code>+</code> does, so the silent-bug rule applies to batches too.</>}
      >
        <p>
          <code>@</code> is the lesson 02 product <b>on the last two axes</b>, and every axis in front is a batch. <code>(m, n) @ (n, p)</code> is <code>(m, p)</code>. <code>(B, m, n) @ (B, n, p)</code> is B independent products, and <code>(B, m, n) @ (n, p)</code> applies one matrix to all B.
        </p>
      </KeyIdea>
      <p>
        The case you meet every day is <code>nn.Linear</code>. Its weight <M>W</M> is <code>(m, n)</code> and acts on one column <M>{String.raw`\mathbf{x}`}</M>, but your data <M>X</M> is <code>(N, n)</code> with one sample per row. Row <M>i</M> of the output is <M>{String.raw`(W\mathbf{x}_i)^\top = \mathbf{x}_i^\top W^\top`}</M>, so the whole batch is one product.
      </p>
      <Math>{String.raw`Y = X W^\top, \qquad (N, n)\,(n, m) \to (N, m)`}</Math>
      <p>
        In words: transpose the weight and multiply the data from the left. That is why PyTorch stores the weight as <code>(out_features, in_features)</code>.
      </p>
      <KeyIdea
        id="einsum-names-axes"
        breaks={<>Letters carry no meaning in code. <code>einsum</code> checks that equal letters have equal sizes, and raises if not, but not that the letters mean what you think.</>}
      >
        <p>
          <Term id="einsum">Einsum</Term> <b>names every axis with a letter</b>. Write the letters of each input, an arrow, then the letters to keep. A letter missing from the output is summed over, so the string says what the product keeps (<Sym c="a">kept</Sym>) and what it adds up (<Sym c="b">summed</Sym>). It is rows as measurements (<code>ij,j-&gt;i</code>) and columns mixed by <M>{String.raw`\mathbf{x}`}</M> written without a transpose.
        </p>
      </KeyIdea>
      <Math>{String.raw`C_{\ca{ij}} = \sum_{\cb{k}} A_{\ca{i}\cb{k}} B_{\cb{k}\ca{j}} \;\;\Longleftrightarrow\;\; \texttt{einsum('ik,kj->ij', A, B)}`}</Math>
      <p>
        In words: keep <M>{String.raw`\ca{i}`}</M> and <M>{String.raw`\ca{j}`}</M>, add up over <M>{String.raw`\cb{k}`}</M>, and no sigma is needed. For a (2, 3) times a (3, 5) the cost is the product of every letter&apos;s size, 2·3·5 = 30 multiply-adds. Press Step in the translator to see each letter kept or summed.
      </p>
      <EinsumTranslator />
      <PyStep nb={einsumNb} id="rows">
        <p>Guess first: which letter is summed in <code>ni,oi-&gt;no</code>, and what is the shape of the batched products?</p>
      </PyStep>
      <p>
        Einsum and <code>@</code> give the same numbers, so check one against the other when unsure. With three or more axes, <code>@</code> forces <code>transpose</code> and <code>reshape</code> first, each a chance for a silent bug, while einsum shows the output shape and summed axes in the string.
      </p>

      <H3>Image layouts: NCHW and HWC</H3>
      <p>
        Why does the image you decoded not fit the model you trained? A decoded image is height, width, channels (<Term id="nchw-hwc">HWC</Term>), uint8, and OpenCV gives it in BGR order. A PyTorch model expects NCHW, float32 in [0, 1]. Three things change at once: axis order, channel order and dtype.
      </p>
      <KeyIdea
        id="permute-not-reshape"
        breaks={<>Both give the shape (3, H, W), so no shape check tells them apart. Only looking at the image does. And a permute is a view, so the first operation that needs row-major order may copy.</>}
      >
        <p>
          HWC to CHW <b>moves axes</b>: it is a permute, and each pixel keeps its three colour values together. A reshape never moves anything. It re-cuts the same line, so <code>(8, 8, 3)</code> to <code>(3, 8, 8)</code> puts pieces of different pixels into one &quot;channel&quot;. <Hi>The shape is right and the picture is scrambled.</Hi>
        </p>
      </KeyIdea>
      <PyStep nb={imageNb} id="permute">
        <p>Guess first: the wrong reshape has the same shape as the right permute. Will the picture it gives back look like the original?</p>
      </PyStep>
      <p>
        The permute is <code>img.transpose(2, 0, 1)</code>, or <code>permute(2, 0, 1)</code> in PyTorch. Its strides <code>(1, 24, 3)</code> are the original <code>(24, 3, 1)</code> reordered, so it is a view. The channel flip <code>img[..., ::-1]</code> is a view too: the red band lands in channel 2, which is how a BGR image looks to an RGB model. The scrambled image keeps every number and loses every pixel.
      </p>
      <p>
        <b>Running example: food portion estimation.</b> The masked volume is the sum of a <code>(H, W)</code> depth map times a mask of the same shape. If the mask arrives as <code>(H, W, 1)</code> because a library kept its channel axis, a square crop broadcasts to <code>(64, 64, 64)</code> and the sum is about 64 times too large.
      </p>
      <PyStep nb={imageNb} id="mask">
        <p>This cell has a bug: run it, read the message, and fix it. The wrong product is legal, so the error comes from the shape assert.</p>
      </PyStep>
      <GoesWrong
        title="The transposed or color-swapped image"
        symptom={<>A model that works in the notebook gives worse results in production, and the saved crop looks blue-tinted, or rotated and mirrored.</>}
        cause={<>BGR from OpenCV was fed to a model trained on RGB, or an image was reshaped to <code>(W, H)</code> instead of transposed, or <code>(x, y)</code> was used where the array wants <code>[row, col]</code>.</>}
        fix={<>Write down the layout, channel order and dtype at each interface, assert the shapes, and save one image after preprocessing and look at it.</>}
      />
      <InTheWild title="channels_last for faster convolutions" field="Deep learning">
        <p>
          The PyTorch tutorial on the channels last memory format keeps the logical shape <code>(N, C, H, W)</code> and stores the buffer in NHWC order, so only the strides change. It reports gains of over 22% in one AMP training test on NVIDIA GPUs with Tensor Cores, so measure it on your own hardware.
        </p>
      </InTheWild>

      <PaperWrites
        paper="Vaswani et al., Attention Is All You Need, NeurIPS 2017"
        href="https://arxiv.org/abs/1706.03762"
        where="Section 3.2.1, eq. (1)"
        tex={String.raw`\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V`}
      >
        <p>
          The paper says the queries are &quot;packed together into a matrix Q&quot; and the keys and values into matrices K and V. In shapes: <M>Q</M> is <code>(n_q, d_k)</code>, <b>one query per row</b>, unlike the course&apos;s columns, so the product is written <M>{String.raw`QK^\top`}</M>. As einsum, <M>{String.raw`QK^\top`}</M> is <code>einsum(&apos;qd,kd-&gt;qk&apos;)</code>: the feature letter <code>d</code> is missing from the output, so it is summed, and each score is a dot product of one query with one key. With a batch and heads it becomes <code>&apos;bhqd,bhkd-&gt;bhqk&apos;</code>, the last step of the einsum cell.
        </p>
        <p>
          Dividing by <M>{String.raw`\sqrt{d_k}`}</M> rescales the scores. The softmax runs along the <code>k</code> axis, so each query gets weights over the keys that add up to 1. The last product with <M>V</M> is <code>&apos;bhqk,bhkd-&gt;bhqd&apos;</code>: <code>k</code> is summed, so each output row is a mix of value rows, the same &quot;mix of columns&quot; picture as lesson 02 with the roles transposed.
        </p>
      </PaperWrites>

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
      <CanSay>
        <li>A shape is a list of named axes, and I read (32, 3, 224, 224) as N, C, H, W before I touch the tensor.</li>
        <li>Memory is one flat line, and the strides say how far to jump for one step on each axis.</li>
        <li>A transpose, a slice and a broadcast are new readings of the same buffer, so they cost nothing until something needs a copy.</li>
        <li>Broadcasting lines shapes up from the right, and because it never asks what I meant, the result shape is my only evidence of a silent bug.</li>
        <li>@ multiplies the last two axes and treats every axis in front as a batch, and einsum names every axis and sums the letters missing from the output.</li>
        <li>HWC to CHW is a permute, and a reshape to the same shape scrambles the image.</li>
      </CanSay>
      <Checks>
        <Check q="Shapes (8,) and (8, 1) are subtracted. What is the result shape, why does no error appear, and what is the one-line change that gives the intended (8,)?">
          <p>
            The result is (8, 8). Aligned from the right, (8,) becomes (1, 8) against (8, 1), and 1 against 8 stretches on both axes, which is legal, so no error appears. Entry (i, j) is a_j − b_i. Make the shapes agree on purpose: <code>y_true[:, 0]</code> to get (8,), or <code>y_pred[:, None]</code> to get (8, 1). Then assert that the two shapes are equal before the loss.
          </p>
        </Check>
        <Check q="A tensor has shape (2, 3) and strides (3, 1). After .T, what are the shape and strides, did memory move, and why does .view(6) fail on it?">
          <p>
            After <code>.T</code> the shape is (3, 2) and the strides are (1, 3). No memory moved: it is the same buffer read in a different order, so the tensor is not contiguous (a row-major (3, 2) tensor would have strides (2, 1)). <code>.view(6)</code> needs one stride that visits the cells in the order 0, 3, 1, 4, 2, 5, and no single stride does. <code>.reshape(6)</code> or <code>.contiguous().view(6)</code> works, by copying.
          </p>
        </Check>
        <Check q="You have a (B, h, q, d) query tensor and a (B, h, k, d) key tensor. Write the einsum for the scores, say which letter is summed, and give the output shape.">
          <p>
            <code>einsum(&apos;bhqd,bhkd-&gt;bhqk&apos;, Q, K)</code>. The letter <code>d</code> appears on both inputs and not in the output, so it is summed: each score is the dot product of one query vector and one key vector. The output shape is (B, h, q, k). The same result is <code>Q @ K.transpose(-2, -1)</code>, where the transpose turns (B, h, k, d) into (B, h, d, k) so the inner sizes match.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
