import { notebook } from '../../../components/py/notebook'

const LESSON = '/course/05a-column-and-null-space'

/** Section 1: the column space. Columns a1 = slot a, a2 = slot b, outputs b = slot c. */
export const reachNb = notebook({
  id: 'm05a-reach',
  title: 'Which outputs can the matrix reach?',
  lesson: LESSON,
  steps: [
    {
      id: 'sheet',
      title: 'A shelf counter reports three numbers',
      code: String.raw`import numpy as np

# The counter reports (left-half count, right-half count, total) from two unknowns: x1 items left, x2 items right.
a1 = np.array([1.0, 0.0, 1.0])       # one item on the left adds 1 to the left count and 1 to the total
a2 = np.array([0.0, 1.0, 1.0])       # one item on the right
A = np.column_stack([a1, a2])
b_ok = np.array([2.0, 3.0, 5.0])     # 2 + 3 = 5: the three numbers agree
b_bad = np.array([2.0, 3.0, 4.0])    # the total is one short: a double count or a miss
b = b_bad                            # edit me, run again, and the widget above follows
print("A", A.shape, " rank", np.linalg.matrix_rank(A))

for name, t in (("b_ok", b_ok), ("b_bad", b_bad)):
    r_new = np.linalg.matrix_rank(np.column_stack([A, t]))   # does b as a third column add a new direction?
    print(name, "-> rank [A | b] =", r_new, " reachable:", r_new == 2)

x = np.linalg.solve(A[:2], b_ok[:2])  # rows 1 and 2 already pin down the recipe for b_ok
print("x =", x.tolist(), " third row:", A[2] @ x, "vs", b_ok[2])`,
      show: ['a1', 'a2', 'b_ok', 'b_bad', 'x'],
      as: { a1: 'arrow3', a2: 'arrow3', b_ok: 'arrow3', b_bad: 'arrow3' },
      colors: { a1: 'a', a2: 'b', b_ok: 'c', b_bad: 'c', x: 'd' },
      expect: ['A (3, 2)  rank 2', 'b_ok -> rank [A | b] = 2  reachable: True', 'b_bad -> rank [A | b] = 3  reachable: False', 'x = [2.0, 3.0]  third row: 5.0 vs 5.0'],
    },
    {
      id: 'basis',
      title: 'Which columns are a basis of C(A)?',
      code: String.raw`A = np.array([[1.0, 2.0, 0.0, 2.0],
              [1.0, 2.0, 1.0, 3.0],
              [2.0, 4.0, 1.0, 5.0]])
print("A", A.shape, " rank", np.linalg.matrix_rank(A))

pivots = []                                    # a column is a pivot if it raises the rank of the columns before it
for j in range(A.shape[1]):
    if np.linalg.matrix_rank(A[:, :j + 1]) > len(pivots):
        pivots.append(j)
print("pivot columns (0-based):", pivots)
basis = A[:, pivots]                           # take them from the ORIGINAL matrix
print("basis of C(A):", basis.shape)

R = np.array([[1.0, 2.0, 0.0, 2.0],            # what elimination leaves (the hand work above)
              [0.0, 0.0, 1.0, 1.0],
              [0.0, 0.0, 0.0, 0.0]])
first = R[:, 0]                                # R's first pivot column
r_first = np.linalg.matrix_rank(np.column_stack([A, first]))
print("rank [A | first column of R] =", r_first, "-> in C(A):", r_first == 2)`,
      show: ['A', 'basis', 'first'],
      as: { A: 'grid', basis: 'grid', first: 'arrow3' },
      colors: { first: 'c' },
      expect: ['A (3, 4)  rank 2', 'pivot columns (0-based): [0, 2]', 'basis of C(A): (3, 2)', 'rank [A | first column of R] = 3 -> in C(A): False'],
    },
  ],
})

/** Sections 2 and 3: the null space, special solutions, rank-nullity. Null vector v and special solutions = slot e, input x = slot d. */
export const nullNb = notebook({
  id: 'm05a-null',
  title: 'Which inputs does the matrix forget?',
  lesson: LESSON,
  steps: [
    {
      id: 'forget',
      title: 'Two inputs, one output',
      code: String.raw`import numpy as np

A = np.array([[1.0, 2.0],
              [0.5, 1.0]])            # lesson 03's flattening map: column 2 = 2 x column 1
v = np.array([-2.0, 1.0])             # the direction it cannot see
x = np.array([2.0, 0.0])              # some input
y = x + 3 * v                         # the same input, moved along v
print("A", A.shape, " A @ v =", (A @ v).tolist())
print("A @ x       =", (A @ x).tolist())
print("A @ (x + 3v) =", (A @ y).tolist(), " same output, different input")`,
      show: ['x', 'v', 'y'],
      colors: { x: 'd', v: 'e', y: 'd' },
      expect: ['A @ v = [0.0, 0.0]', 'A @ x       = [2.0, 1.0]', 'A @ (x + 3v) = [2.0, 1.0]'],
    },
    {
      id: 'special',
      title: 'Special solutions are column dependencies',
      code: String.raw`def rref(A, tol=1e-10):
    """Lesson 04's elimination saved as a function: reduce A and report which columns got a pivot."""
    R = np.array(A, dtype=float)
    m, n = R.shape
    pivots, row = [], 0
    for col in range(n):
        if row == m:
            break
        p = max(range(row, m), key=lambda i: abs(R[i, col]))   # largest entry up
        if abs(R[p, col]) < tol:
            continue                                            # nothing new here: a free column
        R[[row, p]] = R[[p, row]]
        R[row] = R[row] / R[row, col]                           # make the pivot 1
        for i in range(m):
            if i != row:
                R[i] = R[i] - R[i, col] * R[row]                # clear the rest of its column
        pivots.append(col)
        row += 1
    return R, pivots

def null_basis(A, tol=1e-10):
    """One special solution per free column, returned as the columns of S."""
    R, pivots = rref(A, tol)
    free = [j for j in range(A.shape[1]) if j not in pivots]
    S = np.zeros((A.shape[1], len(free)))
    for k, j in enumerate(free):
        S[j, k] = 1.0                                           # switch on one free column ...
        for row, p in enumerate(pivots):
            S[p, k] = 0.0 - R[row, j]                           # ... and let the pivot columns cancel it
    return S

A = np.array([[1.0, 2.0, 0.0, 2.0],
              [1.0, 2.0, 1.0, 3.0],
              [2.0, 4.0, 1.0, 5.0]])
R, pivots = rref(A)
S = null_basis(A)
s1, s2 = S[:, 0], S[:, 1]
print("R =", R.tolist())
print("pivots", pivots, " S", S.shape)
print("s1 =", s1.tolist(), " A @ s1 =", (A @ s1).tolist())
print("s2 =", s2.tolist(), " A @ s2 =", (A @ s2).tolist())
print("s1 as a column dependency: -2 * col1 + 1 * col2 =", (-2 * A[:, 0] + A[:, 1]).tolist())`,
      show: ['R', 's1', 's2'],
      as: { R: 'grid' },
      colors: { s1: 'e', s2: 'e' },
      expect: ['pivots [0, 2]  S (4, 2)', 's1 = [-2.0, 1.0, 0.0, 0.0]  A @ s1 = [0.0, 0.0, 0.0]', 's2 = [-2.0, 0.0, -1.0, 1.0]  A @ s2 = [0.0, 0.0, 0.0]', '-2 * col1 + 1 * col2 = [0.0, 0.0, 0.0]'],
    },
    {
      id: 'food',
      title: 'A plate of unknown size: scale is a null direction',
      code: String.raw`f, p = 800.0, 200.0                       # focal length and plate width in the photo, both in pixels
F = np.array([[1.0, -p / f]])             # p = f w / d  rewritten as  w - 0.25 d = 0, unknowns (w, d)
v = np.array([0.25, 1.0])                 # a plate 0.25 m wide at 1 m
print("F", F.shape, " rank", np.linalg.matrix_rank(F), " F @ v =", (F @ v).tolist())
for w, d in ((0.25, 1.0), (0.5, 2.0)):
    print(f"plate {w} m wide at {d} m looks {f * w / d:.0f} px wide")

card = np.array([[1.0, -p / f],           # the same photo equation ...
                 [0.0, 1.0]])             # ... plus a reference card lying at the plate: d = 0.6 m
rhs = np.array([0.0, 0.6])
wd = np.linalg.solve(card, rhs)
print("with the card: rank", np.linalg.matrix_rank(card), " (w, d) =", np.round(wd, 3).tolist())`,
      show: ['v', 'wd'],
      colors: { v: 'e', wd: 'd' },
      expect: ['F (1, 2)  rank 1  F @ v = [0.0]', 'plate 0.25 m wide at 1.0 m looks 200 px wide', 'plate 0.5 m wide at 2.0 m looks 200 px wide', 'with the card: rank 2  (w, d) = [0.15, 0.6]'],
    },
    {
      id: 'camera',
      title: 'The camera center is the null vector of P',
      code: String.raw`K = np.array([[800.0, 0.0, 320.0],
              [0.0, 800.0, 240.0],
              [0.0, 0.0, 1.0]])                                  # intrinsics: focal length and image centre
th = 0.3
Rot = np.array([[np.cos(th), 0.0, np.sin(th)],
                [0.0, 1.0, 0.0],
                [-np.sin(th), 0.0, np.cos(th)]])                # camera orientation
c = np.array([1.0, 2.0, -3.0])                                  # the true camera centre in the world
P = K @ np.column_stack([Rot, -Rot @ c])                        # the 3x4 camera matrix K [R | -R c]
r = np.linalg.matrix_rank(P)
print("P", P.shape, " rank", r, " null space dimension", 4 - r)

# null vector (X, 1): fix the 4th homogeneous coordinate to 1, then P[:, :3] X + P[:, 3] = 0
X = np.linalg.solve(P[:, :3], -P[:, 3])
print("camera centre:", np.round(X, 6).tolist())
print("P @ (X, 1) is zero:", np.allclose(P @ np.concatenate([X, [1.0]]), 0.0, atol=1e-9))`,
      show: ['X'],
      colors: { X: 'e' },
      expect: ['P (3, 4)  rank 3  null space dimension 1', 'camera centre: [1.0, 2.0, -3.0]', 'P @ (X, 1) is zero: True'],
    },
    {
      id: 'count',
      title: 'A low-rank update: kept plus crushed',
      code: String.raw`rng = np.random.default_rng(0)
d_out, k_in, r_lo = 6, 8, 2                 # 8 inputs, 6 outputs, update of rank 2 (the shapes LoRA uses, much smaller)
up = rng.normal(size=(d_out, r_lo))         # (6, 2): two directions in the output space
down = rng.normal(size=(r_lo, k_in))        # (2, 8): two measurements of the input
dW = up @ down                              # (6, 8) but built from only two directions
r = np.linalg.matrix_rank(dW)
N = null_basis(dW)                          # special solutions, from the cell above
print("dW", dW.shape, " rank", r, " null basis", N.shape, " rank + nullity =", r + N.shape[1])
print("columns of dW lie in the span of up's columns:", np.linalg.matrix_rank(np.column_stack([up, dW])) == r_lo)

u = rng.normal(size=k_in)
u2 = u + N @ rng.normal(size=N.shape[1])    # move u along null directions only
print("same output for u and u2:", np.allclose(dW @ u, dW @ u2), " inputs differ by", round(float(np.sqrt(np.sum((u - u2) ** 2))), 2))`,
      show: ['dW'],
      as: { dW: 'heatmap' },
      expect: ['dW (6, 8)  rank 2  null basis (8, 6)  rank + nullity = 8', "columns of dW lie in the span of up's columns: True", 'same output for u and u2: True'],
    },
    {
      id: 'bug',
      title: 'Find the bug: a null space that noise hides',
      code: String.raw`# This cell has a bug. Six shelf photos, five lamp brightnesses to recover. Every photo sees the lamps
# through the same mix (only its exposure differs), so the photos pin down ONE combination of the five.
rng = np.random.default_rng(0)
exposure = rng.normal(size=(6, 1))                       # one exposure per photo
mix = rng.normal(size=(1, 5))                            # how much each lamp lights the shelf
M = exposure @ mix + 1e-6 * rng.normal(size=(6, 5))      # rank 1 in theory, measured with noise 1e-6

for tol in (1e-12, 1e-8, 1e-4, 1e-2):
    print(f"tol {tol:.0e}: rank", np.linalg.matrix_rank(M, tol=tol))
N = null_basis(M, tol=1e-12)                             # "exact enough"
print("M", M.shape, " null basis", N.shape)
assert N.shape[1] == 4, f"found {N.shape[1]} null directions, but 5 parameters minus rank 1 is 4"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'Nothing crashed: with the tolerance at 1e-12 every noise-sized pivot counts as new information, so the rank looks like 5 and the null space looks empty. The sweep shows the rank sitting at 1 across a wide plateau of tolerances; pick one inside it.',
        fix: String.raw`N = null_basis(M, tol=1e-4)                              # inside the plateau, far above the noise
print("M", M.shape, " rank", np.linalg.matrix_rank(M, tol=1e-4), " null basis", N.shape)
print("M @ N is noise-sized:", np.max(np.abs(M @ N)) < 1e-5)
assert N.shape[1] == 4, f"found {N.shape[1]} null directions, but 5 parameters minus rank 1 is 4"`,
      },
      expect: ['M (6, 5)  rank 1  null basis (5, 4)', 'M @ N is noise-sized: True'],
    },
  ],
})
