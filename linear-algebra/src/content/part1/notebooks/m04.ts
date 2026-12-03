import { notebook } from '../../../components/py/notebook'

const LESSON = '/course/04-solving-ax-b'

/** Section 1: solving is finding the recipe. a1 = slot a, a2 = slot b, target b = slot c, the answer x = slot d. */
export const solveNb = notebook({
  id: 'm04-solve',
  title: 'Which input lands on b?',
  lesson: LESSON,
  steps: [
    {
      id: 'which',
      title: 'Find the recipe that builds b',
      code: String.raw`import numpy as np

a1 = np.array([2.0, 1.0])            # first column: where e1 lands
a2 = np.array([-1.0, 2.0])           # second column: where e2 lands
A = np.column_stack([a1, a2])
b = np.array([3.0, 4.0])             # the target: edit me, run again, and the widget below follows
print("shapes", A.shape, b.shape)

x = np.linalg.solve(A, b)            # which weights of the columns build b?
print("x =", np.round(x, 3).tolist())
print("residual A @ x - b =", np.round(A @ x - b, 12).tolist())   # what is left over: zero up to rounding

rebuilt = x[0] * a1 + x[1] * a2      # the column picture: walk x1 along a1, then x2 along a2
print("x1 a1 + x2 a2 =", np.round(rebuilt, 3).tolist(), " equals b:", np.allclose(rebuilt, b))`,
      show: ['a1', 'a2', 'b', 'x'],
      colors: { a1: 'a', a2: 'b', b: 'c', x: 'd' },
      as: { a1: 'arrow', a2: 'arrow', b: 'arrow', x: 'arrow' },
      expect: ['shapes (2, 2) (2,)', 'x = [2.0, 1.0]', 'residual A @ x - b = [0.0, 0.0]', 'x1 a1 + x2 a2 = [3.0, 4.0]  equals b: True'],
    },
    {
      id: 'ycbcr',
      title: 'Undo lesson 02: which pixel gave this YCbCr?',
      code: String.raw`# Lesson 02 turned an (R, G, B) pixel into (Y, Cb, Cr) with K and an offset. Now a camera hands you (Y, Cb, Cr).
K = np.array([[ 0.299,     0.587,     0.114   ],
              [-0.168736, -0.331264,  0.5     ],
              [ 0.5,      -0.418688, -0.081312]])
offset = np.array([0.0, 128.0, 128.0])
ycc = np.array([134.8, 74.5, 174.5])              # the orange shelf label, as the camera reports it

rgb = np.linalg.solve(K, ycc - offset)            # remove the offset, then run K backwards
print("K", K.shape, " ycc", ycc.shape)
print("rgb back =", np.round(rgb, 0).tolist())
print("forward again:", np.round(K @ np.round(rgb) + offset, 1).tolist())`,
      show: ['ycc', 'rgb'],
      as: { ycc: 'vector', rgb: 'vector' },
      expect: ['K (3, 3)  ycc (3,)', 'rgb back = [200.0, 120.0, 40.0]', 'forward again: [134.8, 74.5, 174.5]'],
    },
  ],
})

/** Section 2: the inverse and why not to form it. */
export const inverseNb = notebook({
  id: 'm04-inverse',
  title: 'Running the map backwards',
  lesson: LESSON,
  steps: [
    {
      id: 'undo',
      title: 'The 2x2 inverse, and socks and shoes',
      code: String.raw`import numpy as np

A = np.array([[2.0, -1.0],
              [1.0,  2.0]])
a, b_, c, d = A.ravel()                                  # a, b, c, d of the formula
Ainv = np.array([[d, -b_], [-c, a]]) / (a * d - b_ * c)  # swap the diagonal, negate the rest, divide by the area factor
print("formula matches np.linalg.inv:", np.allclose(Ainv, np.linalg.inv(A)))
print("A^-1 @ (3, 4) =", np.round(Ainv @ np.array([3.0, 4.0]), 3).tolist())

# socks and shoes: S is a stretch, H is a shear. S @ H puts H on first.
S = np.diag([2.0, 1.0])
H = np.array([[1.0, 1.0], [0.0, 1.0]])
inv = np.linalg.inv
print("(SH)^-1 == H^-1 S^-1:", np.allclose(inv(S @ H), inv(H) @ inv(S)))
print("(SH)^-1 == S^-1 H^-1:", np.allclose(inv(S @ H), inv(S) @ inv(H)))`,
      show: ['A', 'Ainv'],
      as: { A: 'warp', Ainv: 'warp' },
      expect: ['formula matches np.linalg.inv: True', 'A^-1 @ (3, 4) = [2.0, 1.0]', '(SH)^-1 == H^-1 S^-1: True', '(SH)^-1 == S^-1 H^-1: False'],
    },
    {
      id: 'bug',
      title: 'Find the bug: an explicit inverse that loses the answer',
      code: String.raw`# This cell has a bug. The Hilbert matrix is nearly flat: its entries are 1 / (i + j + 1).
n = 12
i, j = np.indices((n, n))
M = 1.0 / (i + j + 1)
x_true = np.ones(n)
b = M @ x_true                               # so the true answer is all ones

x = np.linalg.inv(M) @ b                     # "x = A^-1 b", straight from the formula
worst = np.max(np.abs(M @ x - b))            # plug the answer back in: what is left over?
print("M", M.shape, " cond = %.1e" % np.linalg.cond(M), " worst residual = %.1e" % worst)
assert worst < 1e-6, f"the residual is {worst:.1e}: x does not solve the system"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'No exception from NumPy: the explicit inverse of a nearly flat matrix is full of huge entries, so rounding errors are amplified and the product does not rebuild b. Only the residual check tells you.',
        fix: String.raw`x = np.linalg.solve(M, b)                    # eliminate directly, never form the inverse
worst = np.max(np.abs(M @ x - b))
print("M", M.shape, " worst residual = %.1e" % worst)
assert worst < 1e-6, f"the residual is {worst:.1e}: x does not solve the system"`,
      },
    },
  ],
})

/** Sections 3 and 4: elimination, pivots, rank, the family of solutions, degenerate corners. */
export const elimNb = notebook({
  id: 'm04-elim',
  title: 'Elimination, pivots and the family of solutions',
  lesson: LESSON,
  steps: [
    {
      id: 'eliminate',
      title: 'Eliminate a 3x3 system, then back-substitute',
      code: String.raw`import numpy as np

A = np.array([[2.0, 1.0, 1.0],
              [4.0, 3.0, 3.0],
              [8.0, 7.0, 9.0]])
b = np.array([7.0, 19.0, 49.0])
M = np.column_stack([A, b])                  # the augmented matrix [A | b]: row operations act on both sides

mult = []
for col in range(2):                         # clear below each pivot, left to right
    for r in range(col + 1, 3):
        m = M[r, col] / M[col, col]          # how many copies of the pivot row to subtract
        M[r] -= m * M[col]
        mult.append(float(m))
U, c = M[:, :3], M[:, 3]
print("multipliers:", mult)
print("pivots (the diagonal of U):", np.diag(U).tolist())
print("triangular?", np.allclose(U, np.triu(U)))

x = np.zeros(3)
for i in (2, 1, 0):                          # back-substitute from the last unknown up
    x[i] = (c[i] - U[i, i + 1:] @ x[i + 1:]) / U[i, i]
print("x =", x.tolist(), " residual", np.max(np.abs(A @ x - b)))`,
      show: ['U', 'x'],
      as: { U: 'grid' },
      colors: { x: 'd' },
      expect: ['multipliers: [2.0, 4.0, 3.0]', 'pivots (the diagonal of U): [2.0, 1.0, 2.0]', 'triangular? True', 'x = [1.0, 2.0, 3.0]'],
    },
    {
      id: 'rank',
      title: 'A rank-2 matrix: a zero row and a family of answers',
      code: String.raw`R = np.array([[1.0, 1.0, 2.0],
              [2.0, 3.0, 5.0],
              [3.0, 4.0, 7.0]])              # column 3 = column 1 + column 2: a wasted arrow
E = R.copy()
E[1] -= 2 * E[0]                             # clear column 1 below the first pivot
E[2] -= 3 * E[0]
E[2] -= 1 * E[1]                             # rows 2 and 3 are now equal, so this leaves a zero row
print("after elimination:", E.tolist())
print("pivot columns: 0 and 1, free column: 2.  matrix_rank =", np.linalg.matrix_rank(R))

# b = (3, 8, 11) is reachable, so there is a whole family: one solution plus anything the map flattens to zero
rhs = np.array([3.0, 8.0, 11.0])
xp = np.array([1.0, 2.0, 0.0])               # one solution: set the free variable to 0
v = np.array([-1.0, -1.0, 1.0])              # a vanishing direction: R @ v = 0
print("R @ xp - rhs =", (R @ xp - rhs).tolist(), "  R @ v =", (R @ v).tolist())
for t in (-2.0, 0.5, 3.0):
    print(f"t = {t:4}: worst residual of xp + t v =", np.max(np.abs(R @ (xp + t * v) - rhs)))`,
      show: ['xp', 'v'],
      as: { xp: 'arrow3', v: 'arrow3' },
      colors: { xp: 'd', v: 'e' },
      expect: ['after elimination: [[1.0, 1.0, 2.0], [0.0, 1.0, 1.0], [0.0, 0.0, 0.0]]', 'matrix_rank = 2', 'R @ v = [0.0, 0.0, 0.0]', 't = -2.0: worst residual of xp + t v = 0.0'],
    },
    {
      id: 'bug',
      title: 'Find the bug: three collinear corners',
      code: String.raw`# This cell has a bug. Four clicked shelf corners (lesson 04 opening) give 8 equations in 8 unknowns.
def corner_system(src, dst):
    rows, rhs = [], []
    for (x, y), (u, w) in zip(src, dst):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -w * x, -w * y]]
        rhs += [u, w]
    return np.array(rows, float), np.array(rhs, float)

pixels = [(102, 80), (511, 95), (498, 402), (90, 380)]
shelf = [(0, 0), (2, 0), (4, 0), (0, 3)]             # three of the four corners lie on one line
D, r = corner_system(shelf, pixels)
print("system", D.shape, " rank", np.linalg.matrix_rank(D))
h = np.linalg.solve(D, r)                            # the eight homography entries
print("h =", np.round(h, 2).tolist())
assert np.linalg.matrix_rank(D) == 8, f"rank {np.linalg.matrix_rank(D)}: the corners do not fix a unique warp"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'Three corners on one line make some equations redundant: the 8x8 matrix has rank 7, so no unique warp exists. Depending on rounding and the library, solve may raise LinAlgError or silently return NaN or huge numbers (this browser build returns NaN), so check the rank and use four generic corners.',
        fix: String.raw`shelf = [(0, 0), (4, 0), (4, 3), (0, 3)]            # four generic corners of the shelf face
D, r = corner_system(shelf, pixels)
assert np.linalg.matrix_rank(D) == 8, "degenerate corners: no unique warp"
print("system", D.shape, " rank", np.linalg.matrix_rank(D))
h = np.linalg.solve(D, r)
print("h =", np.round(h, 2).tolist())`,
      },
    },
  ],
})

/** Section 5: LU as saved elimination. */
export const luNb = notebook({
  id: 'm04-lu',
  title: 'Saving the elimination',
  lesson: LESSON,
  steps: [
    {
      id: 'lu',
      title: 'Record the multipliers: A = L U',
      code: String.raw`import numpy as np

A = np.array([[2.0, 1.0, 1.0],
              [4.0, 3.0, 3.0],
              [8.0, 7.0, 9.0]])
L, U = np.eye(3), A.copy()
for col in range(2):                         # the same elimination as before, but keep the multipliers
    for r in range(col + 1, 3):
        L[r, col] = U[r, col] / U[col, col]  # the multiplier goes where it cleared an entry
        U[r] -= L[r, col] * U[col]
print("L =", L.tolist())
print("U =", U.tolist())
print("L is lower, U is upper:", np.allclose(L, np.tril(L)), np.allclose(U, np.triu(U)), "  L @ U == A:", np.allclose(L @ U, A))
print("det A =", round(np.linalg.det(A), 6), "  product of the pivots =", np.prod(np.diag(U)))

b = np.array([7.0, 19.0, 49.0])
c = np.zeros(3)
for i in range(3):                           # forward: L c = b, from the top down
    c[i] = b[i] - L[i, :i] @ c[:i]
x = np.zeros(3)
for i in (2, 1, 0):                          # backward: U x = c, from the bottom up
    x[i] = (c[i] - U[i, i + 1:] @ x[i + 1:]) / U[i, i]
print("c =", c.tolist(), " x =", x.tolist())`,
      show: ['L', 'U'],
      as: { L: 'grid', U: 'grid' },
      expect: ['L = [[1.0, 0.0, 0.0], [2.0, 1.0, 0.0], [4.0, 3.0, 1.0]]', 'U = [[2.0, 1.0, 1.0], [0.0, 1.0, 1.0], [0.0, 0.0, 2.0]]', 'L @ U == A: True', 'product of the pivots = 4.0', 'c = [7.0, 5.0, 6.0]  x = [1.0, 2.0, 3.0]'],
    },
    {
      id: 'reuse',
      title: 'Many right-hand sides, one factorization',
      code: String.raw`import time

rng = np.random.default_rng(0)
n, k = 200, 100
A = rng.normal(size=(n, n))                  # one matrix, say a fixed camera setup
B = rng.normal(size=(n, k))                  # k different targets, one per column
print("A", A.shape, " B", B.shape)

t0 = time.perf_counter()
X1 = np.column_stack([np.linalg.solve(A, B[:, i]) for i in range(k)])   # k calls: eliminates A k times
t1 = time.perf_counter()
X2 = np.linalg.solve(A, B)                                              # one call: factors A once, k cheap sweeps
t2 = time.perf_counter()
print("same answers:", np.allclose(X1, X2), " X2", X2.shape)
print(f"{k} calls: {t1 - t0:.2f} s   one call with B: {t2 - t1:.3f} s   about {(t1 - t0) / max(t2 - t1, 1e-4):.0f}x faster")`,
      show: [],
      expect: ['A (200, 200)  B (200, 100)', 'same answers: True  X2 (200, 100)'],
    },
  ],
})
