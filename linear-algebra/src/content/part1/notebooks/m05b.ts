import { notebook } from '../../../components/py/notebook'

const LESSON = '/course/05b-four-subspaces'

/**
 * One notebook for the whole lesson, so the helpers (rref, null_basis) are defined once.
 * Colour slots: input x = d, row space and x_row = a, null space and x_null = e,
 * column space and b_col = c, left null space and b_left = b.
 */
export const subspacesNb = notebook({
  id: 'm05b-subspaces',
  title: 'The four subspaces of one matrix',
  lesson: LESSON,
  steps: [
    {
      id: 'rows',
      title: 'Rows and columns agree on the rank',
      code: String.raw`import numpy as np

A = np.array([[1.0, 0.0, 2.0, 1.0],
              [0.0, 1.0, 1.0, 1.0],
              [1.0, 1.0, 3.0, 2.0]])              # 3 rows, 4 columns: maps R^4 to R^3
print("shape", A.shape)
print("independent columns:", np.linalg.matrix_rank(A), " independent rows:", np.linalg.matrix_rank(A.T))
print("row 3 == row 1 + row 2:", np.allclose(A[2], A[0] + A[1]))

y = np.array([1.0, 1.0, -1.0])                    # weights on the rows: row 1 + row 2 - row 3
print("y @ A =", (y @ A).tolist())                # a recipe of rows that cancels completely`,
      show: ['A', 'y'],
      as: { A: 'grid', y: 'vector' },
      colors: { A: 'a', y: 'b' },
      expect: ['shape (3, 4)', 'independent columns: 2  independent rows: 2', 'row 3 == row 1 + row 2: True', 'y @ A = [0.0, 0.0, 0.0, 0.0]'],
    },
    {
      id: 'consistency',
      title: 'The shelf counter: a left null vector checks every report',
      code: String.raw`# A shelf photo is cut into a left half and a right half. The counter reports (left, right, total).
C = np.array([[1.0, 0.0],
              [0.0, 1.0],
              [1.0, 1.0]])                        # (3, 2): two true counts in, three numbers out
y = np.array([1.0, 1.0, -1.0])                    # the recipe: left + right - total
print("y @ C =", (y @ C).tolist())                # it cancels both unknown counts, so it must cancel every real report

reports = np.array([[2.0, 3.0, 5.0],              # one row per report from the camera
                    [2.0, 3.0, 4.0],
                    [4.0, 1.0, 5.0],
                    [0.0, 6.0, 6.0],
                    [5.0, 2.0, 8.0]])
check = reports @ y                               # left + right - total, for every report at once
print("reports", reports.shape, " check", check.tolist())
bad = [i for i in range(len(check)) if abs(check[i]) > 1e-9]
print("impossible reports (row numbers from 0):", bad)`,
      show: ['C', 'reports', 'check'],
      as: { C: 'grid', reports: 'grid', check: 'vector' },
      colors: { C: 'a', reports: 'c', check: 'b' },
      expect: ['y @ C = [0.0, 0.0]', 'reports (5, 3)  check [0.0, 1.0, 0.0, 0.0, -1.0]', 'impossible reports (row numbers from 0): [1, 4]'],
    },
    {
      id: 'bases',
      title: 'All four bases, and the perpendicular pairs',
      code: String.raw`# The same helper as lesson 05A: row-reduce, then read off the special solutions.
def rref(M, tol=1e-9):
    R = M.astype(float).copy()
    m, n = R.shape
    eps = tol * max(1.0, abs(R).max())              # "zero" is relative to the size of the entries
    pivots, row = [], 0
    for col in range(n):
        if row == m:
            break
        p = max(range(row, m), key=lambda i: abs(R[i, col]))   # the biggest entry in this column, from row down
        if abs(R[p, col]) <= eps:
            continue                                # no pivot here: a free column
        R[[row, p]] = R[[p, row]]                   # swap it up
        R[row] = R[row] / R[row, col]               # scale the pivot to 1
        for i in range(m):
            if i != row:
                R[i] = R[i] - R[i, col] * R[row]    # clear the rest of the column
        pivots.append(col)
        row += 1
    return R, pivots

def null_basis(M, tol=1e-9):
    R, pivots = rref(M, tol)
    n = M.shape[1]
    cols = []
    for f in [j for j in range(n) if j not in pivots]:
        v = np.zeros(n)
        v[f] = 1.0                                  # set one free variable to 1 ...
        for i, p in enumerate(pivots):
            v[p] = -R[i, f]                         # ... and let the pivot variables cancel it
        cols.append(v)
    return np.column_stack(cols) if cols else np.zeros((n, 0))

R, piv = rref(A)
r = len(piv)
col_b = A[:, piv]                                   # pivot columns of A: column space, (3, r)
row_b = R[:r].T                                     # nonzero rows of the echelon form, as columns: row space, (4, r)
null_b = null_basis(A)                              # special solutions of A: null space, (4, n - r)
left_b = null_basis(A.T)                            # special solutions of A transposed: left null space, (3, m - r)
print("input space R^4 :  row space", row_b.shape, " null space", null_b.shape)
print("output space R^3:  column space", col_b.shape, " left null space", left_b.shape)
print("dimensions: 2 + 2 =", row_b.shape[1] + null_b.shape[1], " and 2 + 1 =", col_b.shape[1] + left_b.shape[1])
print("largest |A @ null_b|     =", np.abs(A @ null_b).max())     # every row is perpendicular to every null vector
print("largest |left_b.T @ A|  =", np.abs(left_b.T @ A).max())    # every column is perpendicular to the left null vector
print("left null vector:", left_b[:, 0].tolist())                 # the line of (1, 1, -1), pointing the other way`,
      show: ['row_b', 'null_b', 'col_b', 'left_b'],
      as: { row_b: 'grid', null_b: 'grid', col_b: 'grid', left_b: 'grid' },
      colors: { row_b: 'a', null_b: 'e', col_b: 'c', left_b: 'b' },
      expect: [
        'input space R^4 :  row space (4, 2)  null space (4, 2)',
        'output space R^3:  column space (3, 2)  left null space (3, 1)',
        'dimensions: 2 + 2 = 4  and 2 + 1 = 3',
        'largest |A @ null_b|     = 0.0',
        'left null vector: [-1.0, -1.0, 1.0]',
      ],
    },
    {
      id: 'epipole',
      title: 'Find the bug: the epipole from the wrong null space',
      code: String.raw`# This cell has a bug. Two cameras see the same scene; F relates their images (a 3x3 matrix of rank 2).
def skew(v):
    return np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])

K = np.array([[800.0, 0, 320], [0, 800, 240], [0, 0, 1]])   # both cameras share these intrinsics
th = 0.2
Rot = np.array([[np.cos(th), 0, np.sin(th)], [0, 1, 0], [-np.sin(th), 0, np.cos(th)]])
t = np.array([1.0, 0.1, 0.2])                                # camera 2 = K [Rot | t], camera 1 = K [I | 0]
F = skew(K @ t) @ K @ Rot @ np.linalg.inv(K)
F = F / np.abs(F).max()                                      # only the direction of F matters
print("F", F.shape, " rank", np.linalg.matrix_rank(F, tol=1e-9))

e2 = null_basis(F)[:, 0]                                     # "the epipole in image 2"
seen = K @ t                                                 # where camera 1's centre really appears in image 2
print("e2 says", np.round(e2[:2] / e2[2]).tolist(), "px;  camera 1 really appears at", np.round(seen[:2] / seen[2]).tolist(), "px")
e2 = e2 / np.sqrt(e2 @ e2)
residual = np.abs(e2 @ F).max()                              # a vector on image 2's side must satisfy e2 @ F = 0
print("e2", e2.shape, " |e2 @ F| = %.4f" % residual)
assert residual < 1e-9, f"e2 @ F is {residual:.3f}, not zero: this is the null vector of the other side"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'No exception from NumPy: null_basis(F) is a perfectly good unit vector, but it solves F e = 0 (the input side, image 1), so it lands about 2100 px from where camera 1 really appears. A vector on the output side must satisfy e @ F = 0, which is the null space of F transposed.',
        fix: String.raw`e1 = null_basis(F)[:, 0]                      # input side: F @ e1 = 0, the epipole in image 1
e2 = null_basis(F.T)[:, 0]                    # output side: e2 @ F = 0, the epipole in image 2
e1 = e1 / np.sqrt(e1 @ e1)
e2 = e2 / np.sqrt(e2 @ e2)
print("|F @ e1| = %.1e   |e2 @ F| = %.1e" % (np.abs(F @ e1).max(), np.abs(e2 @ F).max()))
assert np.abs(F @ e1).max() < 1e-9 and np.abs(e2 @ F).max() < 1e-9
print("e1 in pixels:", np.round(e1[:2] / e1[2]).tolist(), " e2 in pixels:", np.round(e2[:2] / e2[2]).tolist(), " camera 1 at", np.round(seen[:2] / seen[2]).tolist())`,
      },
    },
    {
      id: 'split',
      title: 'Split an input into a seen part and an unseen part',
      code: String.raw`M = np.array([[1.0, 2.0],
              [0.5, 1.0]])                          # lesson 03's flat matrix: rank 1, null vector (-2, 1)
x = np.array([3.0, 0.0])                            # an input: edit me, run again, and the widget above follows

R2, piv2 = rref(M)
r2 = len(piv2)
rows_b = R2[:r2].T                                  # row space basis, (2, 1): the direction (1, 2)
nulls_b = null_basis(M)                             # null space basis, (2, 1): the direction (-2, 1)
basis = np.column_stack([rows_b, nulls_b])          # (2, 2): together they fill the plane, so it is invertible
coef = np.linalg.solve(basis, x)                    # the recipe of x in this basis (lesson 01)
x_row = rows_b @ coef[:r2]                          # the part built from row-space directions
x_null = nulls_b @ coef[r2:]                        # the part built from null directions
print("x_row =", np.round(x_row, 3).tolist(), " x_null =", np.round(x_null, 3).tolist())
print("x_row + x_null == x:", np.allclose(x_row + x_null, x))
print("M @ x =", np.round(M @ x, 3).tolist(), " M @ x_row =", np.round(M @ x_row, 3).tolist(), " M @ x_null =", np.round(M @ x_null, 3).tolist())
print("squared lengths: x", round(float(x @ x), 3), "= row", round(float(x_row @ x_row), 3), "+ null", round(float(x_null @ x_null), 3))`,
      show: ['x', 'x_row', 'x_null'],
      as: { x: 'arrow', x_row: 'arrow', x_null: 'arrow' },
      colors: { x: 'd', x_row: 'a', x_null: 'e' },
      expect: [
        'x_row = [0.6, 1.2]  x_null = [2.4, -1.2]',
        'x_row + x_null == x: True',
        'M @ x = [3.0, 1.5]  M @ x_row = [3.0, 1.5]  M @ x_null = [0.0, 0.0]',
        'squared lengths: x 9.0 = row 1.8 + null 7.2',
      ],
    },
    {
      id: 'bsplit',
      title: 'Split a target into a reachable part and an unreachable part',
      code: String.raw`A3 = A[:, :3]                                       # the running matrix without its fourth column: (3, 3), rank 2
b = np.array([3.0, 2.0, 6.0])                       # a target: edit me, run again, and the widget above follows

R3, piv3 = rref(A3)
r3 = len(piv3)
col_b3 = A3[:, piv3]                                # column space basis, (3, 2): the plane z = x + y
left_b3 = null_basis(A3.T)                          # left null space basis, (3, 1)
basis3 = np.column_stack([col_b3, left_b3])         # (3, 3): plane plus the line across it fill R^3
coef3 = np.linalg.solve(basis3, b)                  # the recipe of b in this basis
b_col = col_b3 @ coef3[:r3]                         # the part the matrix can produce
b_left = left_b3 @ coef3[r3:]                       # the part it can never produce
print("b_col =", np.round(b_col, 3).tolist(), " b_left =", np.round(b_left, 3).tolist())
print("|b_left| =", round(float(np.sqrt(b_left @ b_left)), 4))

b_ok = np.array([3.0, 2.0, 5.0])                    # same plane, one number changed
left_ok = left_b3 @ np.linalg.solve(basis3, b_ok)[r3:]
print("for b = (3, 2, 5): |b_left| =", round(float(np.sqrt(left_ok @ left_ok)), 4))`,
      show: ['b_col', 'b_left'],
      as: { b_col: 'arrow3', b_left: 'arrow3' },
      colors: { b_col: 'c', b_left: 'b' },
      expect: ['b_col = [3.333, 2.333, 5.667]  b_left = [-0.333, -0.333, 0.333]', '|b_left| = 0.5774', 'for b = (3, 2, 5): |b_left| = 0.0'],
    },
    {
      id: 'shortest',
      title: 'Many solutions: the shortest one has no null part',
      code: String.raw`# b = (3, 2, 5) is reachable, and A3 has a null vector, so there are infinitely many solutions.
xp = np.array([3.0, 2.0, 0.0])                      # one solution by hand: set the free variable x3 = 0
print("A3 @ xp =", (A3 @ xp).tolist(), " equals b_ok:", np.allclose(A3 @ xp, b_ok))

n_vec = null_basis(A3)[:, 0]                        # the null vector, (3,): every xp + t * n_vec is a solution too
rows_b3 = R3[:r3].T                                 # row space basis of A3, (3, 2)
coef_in = np.linalg.solve(np.column_stack([rows_b3, n_vec]), xp)   # split xp, as before
x_short = rows_b3 @ coef_in[:r3]                    # its row-space part
print("null vector", n_vec.tolist(), " x_short =", np.round(x_short, 4).tolist())
print("x_short . null vector =", round(float(x_short @ n_vec), 10))

for t in (-1.0, 0.0, 2.0):                          # slide along the family of solutions
    xt = x_short + t * n_vec
    print("t =", t, " |x| =", round(float(np.sqrt(xt @ xt)), 4), " |A3 @ x - b| =", round(float(np.abs(A3 @ xt - b_ok).max()), 10))`,
      show: ['xp', 'x_short', 'n_vec'],
      as: { xp: 'arrow3', x_short: 'arrow3', n_vec: 'arrow3' },
      colors: { xp: 'd', x_short: 'a', n_vec: 'e' },
      expect: [
        'A3 @ xp = [3.0, 2.0, 5.0]  equals b_ok: True',
        'null vector [-2.0, -1.0, 1.0]  x_short = [0.3333, 0.6667, 1.3333]',
        't = 0.0  |x| = 1.5275',
        't = 2.0  |x| = 5.1316',
      ],
    },
  ],
})
