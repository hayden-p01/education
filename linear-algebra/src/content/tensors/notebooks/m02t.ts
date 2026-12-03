import { notebook } from '../../../components/py/notebook'

const lesson = '/course/02t-arrays-and-tensors'

/** Section 1: shapes, strides and views. */
export const memoryNb = notebook({
  id: 'm02t-memory',
  title: 'Shapes, strides and views',
  lesson,
  steps: [
    {
      id: 'axes',
      title: 'Name the axes, then find them in memory',
      code: String.raw`
import numpy as np

# Four shelf crops, 3 colour channels, 8 rows, 8 columns. Read the shape as N, C, H, W.
batch = np.zeros((4, 3, 8, 8), dtype=np.uint8)
for name, size in zip("NCHW", batch.shape):
    print(name, "=", size)
print("values:", batch.size, "| bytes:", batch.nbytes)

# The same idea in memory: x is one flat line of 24 numbers, read as (2, 3, 4)
x = np.arange(24, dtype="int64").reshape(2, 3, 4)
print("x", x.shape, "strides in bytes", x.strides, "| bytes per number", x.itemsize)
cells = np.array(x.strides) // x.itemsize      # the same jumps, counted in cells
print("strides in cells", cells)
i = (1, 2, 3)                                  # the element x[1, 2, 3]
offset = sum(k * s for k, s in zip(i, cells))  # indices times strides, added up
print("x[1, 2, 3] =", x[i], "| cell", offset, "of the flat line holds", x.ravel()[offset])
`,
      show: ['x', 'cells'],
      expect: ['N = 4', 'values: 768', 'strides in bytes (96, 32, 8)', 'strides in cells [12  4  1]', 'cell 23'],
    },
    {
      id: 'view',
      title: 'A transpose is free, a copy is not',
      code: String.raw`
a = np.arange(6, dtype="int64").reshape(2, 3)           # the flat line 0 1 2 3 4 5, read as 2 rows of 3
at = a.T                                 # the same line, read another way
print("a  ", a.shape, a.strides, "C-contiguous", a.flags["C_CONTIGUOUS"])
print("a.T", at.shape, at.strides, "C-contiguous", at.flags["C_CONTIGUOUS"])
print("a.T is the same line:", np.shares_memory(a, at))

flat = at.reshape(6)                     # one flat line in the order a.T reads it
print("a.T as one line", flat, "| shares memory:", np.shares_memory(a, flat))
fresh = np.ascontiguousarray(at)         # a real row-major copy of a.T
print("copy strides", fresh.strides, "| shares memory:", np.shares_memory(a, fresh))

at[0, 1] = 99                            # write through the new reading ...
print("a[1, 0] is now", a[1, 0])         # ... and the original sees it
`,
      show: ['a', 'at'],
      expect: ['a   (2, 3) (24, 8) C-contiguous True', 'a.T (3, 2) (8, 24) C-contiguous False', 'same line: True', '[0 3 1 4 2 5] | shares memory: False', 'copy strides (16, 8)', 'a[1, 0] is now 99'],
    },
  ],
})

/** Section 2: broadcasting, the silent bug and pairwise IoU. */
export const broadcastNb = notebook({
  id: 'm02t-broadcast',
  title: 'Broadcasting, by accident and on purpose',
  lesson,
  steps: [
    {
      id: 'silent',
      title: 'Subtract predictions from targets',
      code: String.raw`
import numpy as np
rng = np.random.default_rng(0)

# 8 targets that arrived with a column axis, and 8 predictions that are close to them
y_true = rng.normal(size=(8, 1))
y_pred = y_true[:, 0] + 0.1 * rng.normal(size=8)
print("shapes", y_pred.shape, y_true.shape)

diff = y_pred - y_true                   # (8,) minus (8, 1): no error?
print("diff", diff.shape)
print("buggy mse  :", round(float((diff ** 2).mean()), 4))
print("correct mse:", round(float(((y_pred - y_true[:, 0]) ** 2).mean()), 4))
`,
      show: ['y_pred', 'y_true', 'diff'],
      as: { diff: 'heatmap' },
      colors: { y_pred: 'a', y_true: 'b', diff: 'c' },
      expect: ['shapes (8,) (8, 1)', 'diff (8, 8)', 'buggy mse  : 0.6576', 'correct mse: 0.0125'],
    },
    {
      id: 'guard',
      title: 'Find the bug: make the loss refuse',
      code: String.raw`
def mse(pred, target):
    assert pred.shape == target.shape, f"shape mismatch: {pred.shape} vs {target.shape}"
    return float(((pred - target) ** 2).mean())

print(mse(y_pred, y_true))
`,
      bug: {
        error: 'AssertionError',
        hint: 'The assert compares the two shapes. Read both in the message, then make them equal on purpose.',
        fix: String.raw`
print(round(mse(y_pred, y_true[:, 0]), 4))     # drop the column axis on purpose
print(round(mse(y_pred[:, None], y_true), 4))  # or add one to the predictions, on purpose
`,
      },
      expect: ['0.0125'],
    },
    {
      id: 'iou',
      title: 'Pairwise IoU between shelf boxes',
      code: String.raw`
# Detections (N, 4) and ground-truth boxes (M, 4), each box is x1, y1, x2, y2
det = np.array([[0, 0, 10, 10], [20, 0, 30, 10], [5, 5, 15, 15]], dtype=float)   # (3, 4)
gt = np.array([[0, 0, 10, 10], [5, 5, 15, 15]], dtype=float)                     # (2, 4)

d = det[:, None, :]                      # (3, 1, 4): I mean "one row per detection"
g = gt[None, :, :]                       # (1, 2, 4): I mean "one column per ground truth"
print("inserted axes", d.shape, g.shape)
lt = np.maximum(d[..., :2], g[..., :2])  # (3, 2, 2) top-left corner of each overlap
rb = np.minimum(d[..., 2:], g[..., 2:])  # (3, 2, 2) bottom-right corner of each overlap
wh = np.clip(rb - lt, 0, None)           # (3, 2, 2) overlap width and height
inter = wh[..., 0] * wh[..., 1]          # (3, 2)
area = lambda b: (b[..., 2] - b[..., 0]) * (b[..., 3] - b[..., 1])
union = area(d) + area(g) - inter        # (3, 1) + (1, 2) - (3, 2) -> (3, 2)
iou = inter / union
print("lt", lt.shape, "inter", inter.shape, "iou", iou.shape)
print(np.round(iou, 3))
`,
      show: ['det', 'gt', 'iou'],
      as: { iou: 'heatmap' },
      colors: { det: 'a', gt: 'b', iou: 'c' },
      expect: ['inserted axes (3, 1, 4) (1, 2, 4)', 'iou (3, 2)', '[0.143 1.   ]'],
    },
  ],
})

/** Section 4: einsum and batched matmul. */
export const einsumNb = notebook({
  id: 'm02t-einsum',
  title: 'einsum against @',
  lesson,
  steps: [
    {
      id: 'rows',
      title: 'The same product, named two ways',
      code: String.raw`
import numpy as np
rng = np.random.default_rng(0)

A = rng.normal(size=(3, 4)); B = rng.normal(size=(4, 5)); x = rng.normal(size=4)
X = rng.normal(size=(10, 4))             # 10 samples, 4 features, one sample per row
W = rng.normal(size=(5, 4))              # an nn.Linear(4, 5) weight: (out, in)

rows = [
    ("A x",   "ij,j->i",   (A, x), A @ x),
    ("A B",   "ik,kj->ij", (A, B), A @ B),
    ("x . x", "i,i->",     (x, x), x @ x),
    ("X^T X", "ni,nj->ij", (X, X), X.T @ X),
    ("X W^T", "ni,oi->no", (X, W), X @ W.T),
]
for name, eq, ops, ref in rows:
    out = np.einsum(eq, *ops)
    print(f"{name:6s} {eq:10s} output {str(out.shape):9s} equals the @ form: {np.allclose(out, ref)}")

# Leading axes are batch axes
Ab = rng.normal(size=(7, 3, 4))          # 7 matrices
print("(7, 3, 4) @ (7, 4, 3) ->", (Ab @ Ab.transpose(0, 2, 1)).shape)
print("(7, 3, 4) @ (4, 5)    ->", (Ab @ B).shape, "| one matrix for all 7")

# Attention scores: batch 2, heads 4, 6 queries, 7 keys, 8 features each
Q = rng.normal(size=(2, 4, 6, 8)); K = rng.normal(size=(2, 4, 7, 8))
scores = np.einsum("bhqd,bhkd->bhqk", Q, K)
print("scores", scores.shape, "| d is summed |", np.allclose(scores, Q @ K.transpose(0, 1, 3, 2)))
`,
      show: ['A', 'B', 'x'],
      colors: { A: 'a', B: 'b', x: 'b' },
      expect: ['A x    ij,j->i    output (3,)', 'X W^T  ni,oi->no  output (10, 5)   equals the @ form: True', '(7, 3, 4) @ (7, 4, 3) -> (7, 3, 3)', '(7, 3, 4) @ (4, 5)    -> (7, 3, 5)', 'scores (2, 4, 6, 7)'],
    },
  ],
})

/** Section 5: image layouts. */
export const imageNb = notebook({
  id: 'm02t-image',
  title: 'Image layouts',
  lesson,
  steps: [
    {
      id: 'permute',
      title: 'HWC to CHW is a permute, not a reshape',
      code: String.raw`
import numpy as np

# A tiny image, H x W x 3, uint8, RGB: red band on top, green and blue squares below
img = np.zeros((8, 8, 3), dtype=np.uint8)
img[:3, :, 0] = 255
img[5:, :4, 1] = 255
img[5:, 4:, 2] = 255
print("img", img.shape, img.dtype, img.strides)

bgr = img[..., ::-1]                     # reverse the channel axis: RGB becomes BGR (a view)
print("bgr is a view:", np.shares_memory(img, bgr), "| the red band now sits in channel", bgr[0, 0].argmax())

chw = img.transpose(2, 0, 1)             # permute: the axes trade places, no number moves
print("chw", chw.shape, chw.strides, "| same numbers:", np.shares_memory(img, chw))
print("round trip equal:", np.array_equal(chw.transpose(1, 2, 0), img))

wrong = img.reshape(3, 8, 8)             # the right shape, cut from the same line
scrambled = wrong.transpose(1, 2, 0)     # what a model would see after converting back
print("wrong", wrong.shape, "| round trip equal:", np.array_equal(scrambled, img))

x = chw.astype(np.float32) / 255         # a model wants float32 in [0, 1] ...
x = x[None]                              # ... and a batch axis in front
print("model input", x.shape, x.dtype)
`,
      show: ['img', 'bgr', 'scrambled'],
      as: { img: 'image', bgr: 'image', scrambled: 'image' },
      expect: ['img (8, 8, 3) uint8 (24, 3, 1)', 'bgr is a view: True', 'chw (3, 8, 8) (1, 24, 3)', 'round trip equal: True', 'wrong (3, 8, 8) | round trip equal: False', 'model input (1, 3, 8, 8) float32'],
    },
    {
      id: 'mask',
      title: 'Find the bug: a mask with a stray axis',
      code: String.raw`
rng = np.random.default_rng(0)
depth = rng.uniform(0.2, 0.5, size=(64, 64))      # (H, W) depth crop of a plate, in metres
mask = rng.integers(0, 2, size=(64, 64, 1))       # (H, W, 1): the library kept a channel axis

masked = depth * mask
print("depth", depth.shape, "mask", mask.shape, "->", masked.shape)
print("masked sum:", round(float(masked.sum()), 1))
assert masked.shape == depth.shape, f"expected {depth.shape}, got {masked.shape}"
`,
      bug: {
        error: 'AssertionError',
        hint: 'The product of (64, 64) and (64, 64, 1) is legal. Look at the shape it returns.',
        fix: String.raw`
masked = depth * mask[..., 0]                      # drop the stray axis on purpose
print("depth", depth.shape, "mask", mask[..., 0].shape, "->", masked.shape)
print("masked sum:", round(float(masked.sum()), 1))
assert masked.shape == depth.shape
`,
      },
      expect: ['-> (64, 64)'],
    },
  ],
})
