import { notebook } from '../../../components/py/notebook'

const LESSON = '/course/07-least-squares'

// Colour slots of this lesson: column space, fitted values p and the fitted line = c; residual e = b (pink);
// coefficients x_hat = d; data b stays neutral.

/** The four shelf boxes, the normal equations by hand, and the three-box version a widget can follow. */
export const boxesNb = notebook({
  id: 'm07-boxes',
  title: 'Four boxes that no line fits',
  lesson: LESSON,
  steps: [
    {
      id: 'boxes',
      title: 'Four boxes on a shelf: is b on the sheet?',
      code: String.raw`import numpy as np

t = np.array([0.0, 1.0, 2.0, 3.0])                # box positions along the shelf
b = np.array([1.0, 2.0, 2.0, 5.0])                # detected box-bottom heights, in pixels
A = np.column_stack([np.ones(4), t])              # (4, 2): a column of ones (intercept) and the positions (slope)
print("A", A.shape, " rank A:", np.linalg.matrix_rank(A), " rank [A | b]:", np.linalg.matrix_rank(np.column_stack([A, b])))

cm = np.linalg.solve(A[:2], b[:2])                # rows 1 and 2 alone: a square system, so it has an exact answer
print("rows 1 and 2 force (c, m) =", cm.tolist())
print("row 3 then predicts", float(A[2] @ cm), "but the box is at", float(b[2]))`,
      show: ['A', 'b'],
      as: { A: 'grid', b: 'vector' },
      colors: { A: 'c' },
      expect: ['A (4, 2)  rank A: 2  rank [A | b]: 3', 'rows 1 and 2 force (c, m) = [1.0, 1.0]', 'row 3 then predicts 3.0 but the box is at 2.0'],
    },
    {
      id: 'normal',
      title: 'The normal equations: a table of dot products',
      code: String.raw`G = A.T @ A                                       # (2, 2): each column dotted with each column
h = A.T @ b                                       # (2,): b dotted with each column
print("A^T A =", G.tolist(), " A^T b =", h.tolist())

xhat = np.linalg.solve(G, h)                      # solve A^T A xhat = A^T b
p = A @ xhat                                      # the foot: the closest point on the sheet
e = b - p                                         # the miss, one entry per box
print("xhat =", np.round(xhat, 3).tolist(), " p =", np.round(p, 3).tolist())
print("e =", np.round(e, 3).tolist(), " ||e||^2 =", round(float(e @ e), 4))
print("A^T e is zero:", bool(np.abs(A.T @ e).max() < 1e-9), " sum of e is zero:", bool(abs(e.sum()) < 1e-9))

xl = np.linalg.lstsq(A, b, rcond=None)[0]         # NumPy's direct least-squares solver (it never forms A^T A)
print("lstsq gives", np.round(xl, 3).tolist(), " same answer:", bool(np.allclose(xl, xhat)))`,
      show: ['G', 'h', 'xhat', 'p', 'e'],
      as: { G: 'grid', h: 'vector', xhat: 'vector', p: 'vector', e: 'vector' },
      colors: { G: 'c', xhat: 'd', p: 'c', e: 'b' },
      expect: [
        'A^T A = [[4.0, 6.0], [6.0, 14.0]]  A^T b = [10.0, 21.0]',
        'xhat = [0.7, 1.2]  p = [0.7, 1.9, 3.1, 4.3]',
        'e = [0.3, 0.1, -1.1, 0.7]  ||e||^2 = 1.8',
        'A^T e is zero: True  sum of e is zero: True',
        'same answer: True',
      ],
    },
    {
      id: 'pyth',
      title: 'Three boxes: any other line pays an extra bill',
      code: String.raw`t3 = np.array([0.0, 1.0, 2.0])                    # three boxes, small enough to draw in 3D
b3 = np.array([1.0, 3.0, 2.0])
A3 = np.column_stack([np.ones(3), t3])            # (3, 2)
x = np.array([1.0, 1.0])                          # edit me: any (c, m); the widget above follows

xh = np.linalg.lstsq(A3, b3, rcond=None)[0]       # the best fit
e3 = b3 - A3 @ xh                                 # the best miss
miss = b3 - A3 @ x                                # the miss of your line
bill = A3 @ (xh - x)                              # the extra step along the sheet
print("best fit xhat =", np.round(xh, 3).tolist(), " best miss e =", np.round(e3, 3).tolist())
print("your miss =", np.round(miss, 3).tolist(), " ||miss||^2 =", round(float(miss @ miss), 4))
print("||e||^2 + ||A(xhat - x)||^2 =", round(float(e3 @ e3), 4), "+", round(float(bill @ bill), 4), "=", round(float(e3 @ e3 + bill @ bill), 4))
print("A^T (b - A x) =", np.round(A3.T @ miss, 4).tolist(), " (zero only at the best fit)")`,
      show: ['x', 'xh', 'miss', 'bill'],
      as: { x: 'vector', xh: 'vector', miss: 'vector', bill: 'vector' },
      colors: { x: 'd', xh: 'd', miss: 'b', bill: 'c' },
      expect: [
        'best fit xhat = [1.5, 0.5]  best miss e = [-0.5, 1.0, -0.5]',
        'your miss = [0.0, 1.0, -1.0]  ||miss||^2 = 2.0',
        '||e||^2 + ||A(xhat - x)||^2 = 1.5 + 0.5 = 2.0',
        'A^T (b - A x) = [0.0, -1.0]',
      ],
    },
  ],
})

/** Food portion running example: align a relative depth map to a few metric anchors. */
export const depthNb = notebook({
  id: 'm07-depth',
  title: 'Align a depth map to a few metric anchors',
  lesson: LESSON,
  steps: [
    {
      id: 'depth',
      title: 'Food portion: fix the scale and the shift of a depth map',
      code: String.raw`import numpy as np

# A depth model gives a relative depth d per pixel: right up to an unknown scale s and shift t.
d_anchor = np.array([0.20, 0.35, 0.50, 0.65, 0.80])      # model output at 5 anchor pixels
z_anchor = np.array([0.47, 0.57, 0.71, 0.81, 0.94])      # metric depth there, in metres (a depth sensor, a known plate rim)
A = np.column_stack([d_anchor, np.ones(5)])               # (5, 2): the scale column and the shift column
st = np.linalg.lstsq(A, z_anchor, rcond=None)[0]          # (s, t): z is about s * d + t
e = z_anchor - A @ st                                     # the misses at the anchors
print("scale and shift:", np.round(st, 3).tolist(), " residuals:", np.round(e, 3).tolist())
print("residuals sum to zero:", bool(abs(e.sum()) < 1e-9), " A^T e is zero:", bool(np.abs(A.T @ e).max() < 1e-9))

d_food = np.array([0.30, 0.45, 0.60])                     # relative depth at three food pixels
z_food = np.column_stack([d_food, np.ones(3)]) @ st       # corrected depth, in metres
print("food depth in metres:", np.round(z_food, 3).tolist())`,
      show: ['A', 'st', 'e', 'z_food'],
      as: { A: 'grid', st: 'vector', e: 'vector', z_food: 'vector' },
      colors: { A: 'c', st: 'd', e: 'b', z_food: 'c' },
      expect: ['scale and shift: [0.787, 0.307]', 'residuals sum to zero: True  A^T e is zero: True', 'food depth in metres:'],
    },
    {
      id: 'noshift',
      title: 'Find the bug: a fit with no intercept',
      code: String.raw`# This cell has a bug. Same anchors, but the alignment is "just a scale": z is about s * d.
A1 = d_anchor.reshape(5, 1)                               # (5, 1): only the scale column
s1 = np.linalg.lstsq(A1, z_anchor, rcond=None)[0]
e1 = z_anchor - A1 @ s1
print("scale only:", np.round(s1, 3).tolist(), " residuals:", np.round(e1, 3).tolist())
print("sum of residuals:", round(float(e1.sum()), 3))
assert abs(e1.sum()) < 1e-9, f"residuals sum to {e1.sum():.3f}, not 0: a fit with an intercept would balance them"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'NumPy raised nothing: it happily fits a line through the origin. But without a column of ones nothing forces the misses to balance, so they sum to 0.234 and run positive for the near anchors and negative for the far ones.',
        fix: String.raw`A2 = np.column_stack([d_anchor, np.ones(5)])           # add the column of ones: the shift
s2 = np.linalg.lstsq(A2, z_anchor, rcond=None)[0]
e2 = z_anchor - A2 @ s2
print("scale and shift:", np.round(s2, 3).tolist(), " sum of residuals:", round(float(abs(e2.sum())), 3))
assert abs(e2.sum()) < 1e-9`,
      },
    },
  ],
})

/** One far point outshouts the rest: the mean against the median, then Huber by reweighting. */
export const robustNb = notebook({
  id: 'm07-robust',
  title: 'When one number shouts',
  lesson: LESSON,
  steps: [
    {
      id: 'outlier',
      title: 'Five readings, one glitch: mean against median',
      code: String.raw`import numpy as np

b = np.array([4.0, 5.0, 5.0, 6.0, 100.0])         # one count per frame; the last frame is a glitch
A = np.ones((5, 1))                               # fit one constant: the column is all ones
c_sq = np.linalg.lstsq(A, b, rcond=None)[0][0]    # least squares
cs = np.linspace(0, 100, 1001)                    # candidate constants, 0.1 apart
cost_abs = np.array([np.abs(b - c).sum() for c in cs])
c_abs = cs[np.argmin(cost_abs)]                   # the candidate with the smallest total absolute miss
print("least squares:", round(float(c_sq), 2), " mean:", float(b.mean()))
print("least absolute error:", round(float(c_abs), 2), " median:", float(np.median(b)))
b2 = b.copy()
b2[4] = 6.0                                       # repair the glitch
print("after the repair: mean", round(float(b2.mean()), 2), " median", float(np.median(b2)))`,
      show: ['c_sq', 'c_abs'],
      colors: { c_sq: 'd', c_abs: 'd' },
      expect: ['least squares: 24.0  mean: 24.0', 'least absolute error: 5.0  median: 5.0', 'after the repair: mean 5.2  median 5.0'],
    },
    {
      id: 'huber',
      title: 'Thirty points, three gross outliers: reweight the loss',
      code: String.raw`rng = np.random.default_rng(1)
t = np.linspace(0, 10, 30)
y = 2.0 * t + 1.0 + 0.5 * rng.normal(size=30)     # a true line: slope 2, intercept 1
y[[5, 12, 25]] += [25.0, -20.0, 30.0]             # three wrong matches
A = np.column_stack([np.ones(30), t])             # (30, 2)

coef_sq = np.linalg.lstsq(A, y, rcond=None)[0]    # squared loss
coef = coef_sq.copy()
delta = 1.0                                       # misses up to delta count fully, beyond it the weight shrinks
for _ in range(30):
    r = y - A @ coef
    w = np.minimum(1.0, delta / np.maximum(np.abs(r), 1e-12))   # weight 1 for small misses, delta / |r| for big ones
    sw = np.sqrt(w)
    coef = np.linalg.lstsq(A * sw[:, None], y * sw, rcond=None)[0]   # ordinary least squares after scaling row i by sqrt(w_i)
print("squared slope:", round(float(coef_sq[1]), 3), " Huber slope:", round(float(coef[1]), 3), " (truth 2.0)")
print("smallest weights at rows", sorted(np.round(w, 2).tolist())[:3], " rows with weight below 0.5:", [i for i in range(30) if w[i] < 0.5])`,
      show: ['coef_sq', 'coef', 'w'],
      as: { coef_sq: 'vector', coef: 'vector', w: 'vector' },
      colors: { coef_sq: 'd', coef: 'd' },
      expect: ['squared slope: 2.128  Huber slope: 1.985', 'rows with weight below 0.5: [5, 12, 25]'],
    },
  ],
})

/** The condition number gets squared by A^T A. */
export const condNb = notebook({
  id: 'm07-cond',
  title: 'Normal equations in float32',
  lesson: LESSON,
  steps: [
    {
      id: 'float32',
      title: 'Find the bug: the normal equations lose the second column',
      code: String.raw`import numpy as np

# This cell has a bug. Two features, the second one tiny: a mild matrix with condition number about 14000.
eps = np.float32(1e-4)
A = np.array([[1, 1], [eps, 0], [0, eps]], dtype=np.float32)   # (3, 2), float32
x_true = np.array([1, 1], dtype=np.float32)
b = A @ x_true                                                  # exact data: the answer must be (1, 1)

G = A.T @ A                                                     # eps^2 = 1e-8 is below float32's resolution near 1
print("A^T A in float32:", G.tolist())
xn = np.linalg.solve(G, A.T @ b)
print("normal equations give:", xn.tolist())
assert np.allclose(xn, x_true, atol=1e-2), f"normal equations returned {xn.tolist()}, not (1, 1)"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'A has two independent columns, but eps squared is 1e-8, smaller than float32 can add to 1, so A^T A is stored as all ones, a singular matrix. In the browser NumPy, solve then returns NaN instead of raising LinAlgError, so the check against (1, 1) is what catches it.',
        fix: String.raw`xl = np.linalg.lstsq(A, b, rcond=None)[0]                  # never forms A^T A
print("lstsq recovers:", np.round(xl, 3).tolist())
A64 = A.astype(np.float64)
print("cond(A) = %.3g   cond(A^T A) = %.3g" % (np.linalg.cond(A64), np.linalg.cond(A64.T @ A64)))
assert np.allclose(xl, x_true, atol=1e-2)`,
      },
    },
  ],
})
