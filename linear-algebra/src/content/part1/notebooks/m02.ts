import { notebook } from '../../../components/py/notebook'

const LESSON = '/course/02-matrix-as-function'

/** Section 1: a linear map fixes the origin, so a keypoint rotates about the corner unless you shift first. */
export const frameNb = notebook({
  id: 'm02-frame',
  title: 'Rotate a keypoint about the image centre',
  lesson: LESSON,
  steps: [
    {
      id: 'centre',
      title: 'Corner versus centre',
      code: String.raw`import numpy as np

R = np.array([[0.0, -1.0],
              [1.0,  0.0]])           # turn by 90 degrees; fixes the origin (0, 0)
c = np.array([320.0, 240.0])          # centre of a 640 x 480 frame
p = np.array([420.0, 240.0])          # a keypoint 100 px right of the centre

corner_turn = R @ p                   # turns about the origin, the top-left pixel
centre_turn = R @ (p - c) + c         # shift the centre to the origin, turn, shift back
print("about the corner:", corner_turn.tolist())
print("about the centre:", centre_turn.tolist())
# (the drawing puts y up; on screen pixel y points down, so the turn looks mirrored)

# the same three moves as ONE 3 x 3 matrix, acting on (x, y, 1)
def T(t):
    M = np.eye(3)
    M[:2, 2] = t                      # a shift, written as a matrix
    return M
R3 = np.eye(3)
R3[:2, :2] = R
M = T(c) @ R3 @ T(-c)                 # read right to left: shift, turn, shift back
print("M", M.shape, " centre ->", (M @ [320.0, 240.0, 1.0])[:2].tolist(), " keypoint ->", (M @ [420.0, 240.0, 1.0])[:2].tolist())`,
      show: ['c', 'p', 'corner_turn', 'centre_turn'],
      colors: { c: 'd', p: 'a', corner_turn: 'b', centre_turn: 'c' },
      expect: ['about the corner: [-240.0, 420.0]', 'about the centre: [320.0, 340.0]', 'centre -> [320.0, 240.0]', 'keypoint -> [320.0, 340.0]'],
    },
  ],
})

/** Section 2: columns are landing arrows, Ax mixes them, rows measure x. */
export const columnsNb = notebook({
  id: 'm02-columns',
  title: 'A matrix is its landing arrows',
  lesson: LESSON,
  steps: [
    {
      id: 'landing',
      title: 'Stack the landing arrows, then multiply',
      code: String.raw`import numpy as np

a1 = np.array([1.0, 1.0])            # where e1 = (1, 0) lands
a2 = np.array([-1.0, 2.0])           # where e2 = (0, 1) lands
A = np.column_stack([a1, a2])        # a matrix IS its landing arrows, side by side
x = np.array([3.0, 2.0])             # three steps along e1, two along e2
print("A", A.shape, " x", x.shape)

y = A @ x
by_columns = x[0] * a1 + x[1] * a2   # 3 steps along a1, then 2 along a2
by_rows = np.array([np.sum(A[0] * x), np.sum(A[1] * x)])  # row i paired with x
print("A @ x      ", y.tolist())
print("by columns ", by_columns.tolist())
print("by rows    ", by_rows.tolist())
print("A @ e1 =", (A @ np.array([1.0, 0.0])).tolist(), " A @ e2 =", (A @ np.array([0.0, 1.0])).tolist())`,
      show: ['a1', 'a2', 'x', 'y'],
      colors: { a1: 'a', a2: 'b', x: 'd', y: 'c' },
      expect: ['A (2, 2)  x (2,)', 'A @ x       [1.0, 7.0]', 'by columns  [1.0, 7.0]', 'by rows     [1.0, 7.0]', 'A @ e1 = [1.0, 1.0]'],
    },
    {
      id: 'bug',
      title: 'Find the bug: the silent transpose',
      code: String.raw`# This cell has a bug. The hand answer from the picture is (1, 7).
y = x @ A
print(y.tolist())
assert np.allclose(y, [1, 7]), f"expected (1, 7), got {y.tolist()}"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'No shape error appears: a 1-D x has no orientation, so x @ A silently multiplies by the transpose of A. Only the check against the hand answer catches it.',
        fix: String.raw`y = A @ x            # the matrix goes on the left
print(y.tolist())
assert np.allclose(y, [1, 7]), f"expected (1, 7), got {y.tolist()}"`,
      },
    },
    {
      id: 'ycbcr',
      title: 'Rows as measurements: RGB to YCbCr',
      code: String.raw`# JFIF (JPEG) colour conversion: each ROW of K is one measurement of an (R, G, B) pixel
K = np.array([[ 0.299,     0.587,     0.114   ],     # Y'  : brightness
              [-0.168736, -0.331264,  0.5     ],     # Cb  : blue minus brightness
              [ 0.5,      -0.418688, -0.081312]])    # Cr  : red minus brightness
pixel = np.array([200.0, 120.0, 40.0])               # an orange label on a shelf, (R, G, B)
ycc = K @ pixel + np.array([0.0, 128.0, 128.0])      # linear part, then the +128 offset (affine)
print("K", K.shape, " pixel", pixel.shape, " out", ycc.shape)
print("Y, Cb, Cr =", np.round(ycc, 1).tolist())
print("grey (100, 100, 100) gives", np.round(K @ np.array([100.0, 100.0, 100.0]) + np.array([0.0, 128.0, 128.0]), 1).tolist())`,
      show: ['pixel', 'ycc'],
      as: { pixel: 'vector', ycc: 'vector' },
      expect: ['Y, Cb, Cr = [134.8, 74.5, 174.5]', 'grey (100, 100, 100) gives [100.0, 128.0, 128.0]'],
    },
  ],
})

/** Section 4: composition, the shelf example, and the shape rule. */
export const composeNb = notebook({
  id: 'm02-compose',
  title: 'One function after another',
  lesson: LESSON,
  steps: [
    {
      id: 'order',
      title: 'Rotate then shear, or shear then rotate',
      code: String.raw`import numpy as np

R = np.array([[0, -1],
              [1,  0]])              # rotate 90 degrees
S = np.array([[1, 1],
              [0, 1]])               # shear
SR = S @ R                           # right to left: rotate first, then shear
RS = R @ S                           # shear first, then rotate
print("S @ R =", SR.tolist(), "  (rotate, then shear)")
print("R @ S =", RS.tolist(), "  (shear, then rotate)")

# column j of S @ R: R moves e_j to R's column j, then S moves that arrow
print("column 1 of S @ R:", (S @ R[:, 0]).tolist(), "  matches:", np.array_equal(SR[:, 0], S @ R[:, 0]))`,
      show: ['SR', 'RS'],
      as: { SR: 'warp', RS: 'warp' },
      expect: ['S @ R = [[1, -1], [1, 0]]', 'R @ S = [[0, -1], [1, 1]]', 'column 1 of S @ R: [1, 1]   matches: True'],
    },
    {
      id: 'shelf',
      title: 'Shelf photo: level, then convert to centimetres',
      code: String.raw`t = np.pi / 18                                   # the shelf is tilted by 10 degrees
level = np.array([[np.cos(-t), -np.sin(-t)],
                  [np.sin(-t),  np.cos(-t)]])    # turn by -10 degrees
to_cm = np.diag([0.20, 0.25])                    # pixels are 0.20 cm wide and 0.25 cm tall
p = 1000 * np.array([np.cos(t), np.sin(t)])      # a point 1000 px along the shelf edge

print("level, then cm :", np.round(to_cm @ level @ p, 1).tolist())   # on the shelf line
print("cm, then level :", np.round(level @ to_cm @ p, 1).tolist())   # off the line`,
      show: [],
      expect: ['level, then cm : [200.0, 0.0]', 'cm, then level : [201.5, 8.6]'],
    },
    {
      id: 'bug',
      title: 'Find the bug: shapes that do not chain',
      code: String.raw`# This cell has a bug: read the error, then decide which matrix goes on the right.
flatten = np.ones((2, 3))            # (2, 3): takes 3 numbers, gives 2
lift = np.ones((3, 2))               # (3, 2): takes 2 numbers, gives 3
chain = lift @ lift                  # we want: flatten first, then lift
print(chain.shape)`,
      show: [],
      bug: {
        error: 'ValueError',
        hint: 'The outputs of the right factor must be the inputs of the left factor: (m, n) @ (n, p). Which matrix acts first?',
        fix: String.raw`chain = lift @ flatten              # (3, 2) @ (2, 3) -> (3, 3): flatten acts first
print(chain.shape)`,
      },
    },
  ],
})
