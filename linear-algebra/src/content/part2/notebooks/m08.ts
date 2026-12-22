import { notebook } from '../../../components/py/notebook'

const LESSON = '/course/08-orthogonal-matrices'

// Colour slots of this lesson: the columns of Q (the ruler set) = a; coordinates read by the rulers (Q^T b, x) and the numbers of R = d;
// the shadow being removed = c; the leftover before scaling = b. Inputs and outputs such as Qx stay neutral, so they are not drawn.

/** A tilted camera: a turn keeps lengths and angles, and Q^T Q is the table of dot products. Then a mirror built from a shadow. */
export const rigidNb = notebook({
  id: 'm08-rigid',
  title: 'A rigid move and a mirror',
  lesson: LESSON,
  steps: [
    {
      id: 'rigid',
      title: 'A tilted camera: lengths, angles and Q^T Q',
      code: String.raw`import numpy as np

angle = 30.0                                      # edit me: the camera is rolled by this many degrees; the widget follows
t = np.radians(angle)                             # NumPy's sin and cos want radians, not degrees
Q = np.array([[np.cos(t), -np.sin(t)],
              [np.sin(t),  np.cos(t)]])           # (2, 2): column 1 is where e1 lands, column 2 where e2 lands
q1, q2 = Q[:, 0], Q[:, 1]                         # the two columns, as arrows
G = Q.T @ Q                                       # (2, 2): every column dotted with every column
print("q1 =", np.round(q1, 3).tolist(), " q2 =", np.round(q2, 3).tolist())
print("max |Q^T Q - I| below 1e-12:", bool(np.abs(G - np.eye(2)).max() < 1e-12))

torso = np.array([2.0, 1.0])                      # shoulder-to-hip vector of a fall-detection skeleton, in pixels
thigh = np.array([-1.0, 1.5])                     # hip-to-knee vector
turned = Q @ torso                                # the torso as the rolled camera sees it
def angle_between(u, v):
    return float(np.degrees(np.arccos(u @ v / (np.linalg.norm(u) * np.linalg.norm(v)))))
print("torso length", round(float(np.linalg.norm(torso)), 3), "->", round(float(np.linalg.norm(turned)), 3))
print("angle between torso and thigh", round(angle_between(torso, thigh), 2), "->", round(angle_between(turned, Q @ thigh), 2), "degrees")`,
      show: ['q1', 'q2', 'G'],
      as: { q1: 'arrow', q2: 'arrow', G: 'grid' },
      colors: { q1: 'a', q2: 'a', G: 'a' },
      expect: [
        'q1 = [0.866, 0.5]  q2 = [-0.5, 0.866]',
        'max |Q^T Q - I| below 1e-12: True',
        'torso length 2.236 -> 2.236',
        'angle between torso and thigh 97.13 -> 97.13 degrees',
      ],
    },
    {
      id: 'mirror',
      title: 'A mirror from a shadow: H = I - 2 v v^T',
      code: String.raw`v = np.array([1.0, 1.0]) / np.sqrt(2)             # unit vector the mirror stands across
H = np.eye(2) - 2 * np.outer(v, v)                # (2, 2): subtract the shadow on v twice
x = np.array([2.0, 1.0])
shadow = (v @ x) * v                              # lesson 06: the shadow of x on the ruler v
Hx = H @ x
print("shadow of x on v:", np.round(shadow, 3).tolist(), " x - 2 shadow:", np.round(x - 2 * shadow, 3).tolist(), " H x:", np.round(Hx, 3).tolist())
print("length", round(float(np.linalg.norm(x)), 3), "->", round(float(np.linalg.norm(Hx)), 3), " det H =", round(float(np.linalg.det(H)), 3))
print("H H = I:", bool(np.allclose(H @ H, np.eye(2))), " H v =", np.round(H @ v, 3).tolist(), "(v itself is flipped)")
print("a turn after a mirror is a mirror: det(Q H) =", round(float(np.linalg.det(Q @ H)), 3))`,
      show: ['v', 'shadow', 'H'],
      as: { v: 'arrow', shadow: 'arrow', H: 'grid' },
      colors: { v: 'a', shadow: 'c', H: 'a' },
      expect: [
        'shadow of x on v: [1.5, 1.5]',
        'x - 2 shadow: [-1.0, -2.0]',
        'H x: [-1.0, -2.0]',
        'det H = -1.0',
        'H H = I: True',
        'det(Q H) = -1.0',
      ],
    },
  ],
})

/** Reading coordinates in a ruler set is a transpose; a tall Q with orthonormal columns is not square. */
export const rulerNb = notebook({
  id: 'm08-ruler',
  title: 'Read the camera axes with dot products',
  lesson: LESSON,
  steps: [
    {
      id: 'ruler',
      title: 'A shelf direction in camera axes: Q^T b is one dot product per ruler',
      code: String.raw`import numpy as np

yaw = np.radians(30)                              # the camera is yawed 30 degrees about the vertical axis
Q = np.array([[np.cos(yaw), -np.sin(yaw), 0],
              [np.sin(yaw),  np.cos(yaw), 0],
              [0, 0, 1]])                         # (3, 3): the columns are the camera's three axes, as directions in the world
b = np.array([2.0, 1.0, 0.5])                     # a shelf direction, in world coordinates
coords = Q.T @ b                                  # (3,): b dotted with each column, so b measured along each camera axis
print("Q^T b =", np.round(coords, 3).tolist())
print("rebuild Q @ coords gives b:", bool(np.allclose(Q @ coords, b)), " same as solve:", bool(np.allclose(coords, np.linalg.solve(Q, b))))

T = Q[:, :2]                                      # (3, 2): keep only two rulers, a tall matrix with orthonormal columns
back = T @ (T.T @ b)                              # read b along two rulers, then rebuild from those two numbers
print("T^T T = I:", bool(np.allclose(T.T @ T, np.eye(2))), " T T^T = I:", bool(np.allclose(T @ T.T, np.eye(3))))
print("rebuilt from two rulers:", np.round(back + 0.0, 3).tolist(), " b:", b.tolist(), "(the third coordinate is lost)")`,
      show: ['Q', 'coords'],
      as: { Q: 'grid', coords: 'vector' },
      colors: { Q: 'a', coords: 'd' },
      expect: [
        'Q^T b = [2.232, -0.134, 0.5]',
        'rebuild Q @ coords gives b: True  same as solve: True',
        'T^T T = I: True  T T^T = I: False',
        'rebuilt from two rulers: [2.0, 1.0, 0.0]',
      ],
    },
  ],
})

/** Gram-Schmidt on three measured camera axes, by hand and with np.linalg.qr. */
export const gsNb = notebook({
  id: 'm08-gs',
  title: 'Straighten three camera axes',
  lesson: LESSON,
  steps: [
    {
      id: 'gs',
      title: 'Three measured axes that are not quite at right angles',
      code: String.raw`import numpy as np

# Three measured camera axes (from vanishing points): close to, but not exactly at, right angles. They are the columns.
A = np.array([[1.0, 0.7, 0.4],
              [0.3, 1.0, 0.5],
              [0.0, 0.1, 1.0]])                   # (3, 3): edit me; the widget above follows
Q = np.zeros((3, 3))
R = np.zeros((3, 3))
for k in range(3):
    v = A[:, k].copy()
    for j in range(k):
        R[j, k] = Q[:, j] @ A[:, k]               # the shadow length of a_k on the finished ruler q_j
        v = v - R[j, k] * Q[:, j]                 # remove that shadow
    R[k, k] = np.linalg.norm(v)                   # the leftover's length
    Q[:, k] = v / R[k, k]                         # scale the leftover to length 1: the next ruler
print("R =", np.round(R, 3).tolist())
print("Q^T Q = I:", bool(np.abs(Q.T @ Q - np.eye(3)).max() < 1e-12), " Q R = A:", bool(np.allclose(Q @ R, A)), " R is upper triangular:", bool(np.allclose(R, np.triu(R))))
print("|det A| =", round(float(abs(np.linalg.det(A))), 4), " product of the diagonal of R =", round(float(np.prod(np.diag(R))), 4))

Qn, Rn = np.linalg.qr(A)                          # NumPy's own QR: the same bookkeeping, computed more stably
s = np.sign(np.diag(Rn))                          # it may flip a ruler (and a row of R) to make the diagonal negative
print("np.linalg.qr, after fixing signs, matches the loop:", bool(np.allclose(Qn * s, Q)), bool(np.allclose((Rn.T * s).T, R)))`,
      show: ['Q', 'R'],
      as: { Q: 'grid', R: 'grid' },
      colors: { Q: 'a', R: 'd' },
      expect: [
        'Q^T Q = I: True  Q R = A: True  R is upper triangular: True',
        'np.linalg.qr, after fixing signs, matches the loop: True True',
      ],
    },
  ],
})

/** Least squares by QR, on the float32 matrix lesson 07 could not solve with the normal equations. */
export const lsNb = notebook({
  id: 'm08-ls',
  title: 'Least squares through QR',
  lesson: LESSON,
  steps: [
    {
      id: 'qrls',
      title: 'The float32 matrix the normal equations lost',
      code: String.raw`import numpy as np

eps = np.float32(1e-4)
A = np.array([[1, 1], [eps, 0], [0, eps]], dtype=np.float32)   # (3, 2): lesson 07's two features, the second one tiny
x_true = np.array([1, 1], dtype=np.float32)
b = A @ x_true                                    # exact data: the answer must be (1, 1)

Q, R = np.linalg.qr(A)                            # (3, 2) and (2, 2): orthonormal columns, and an upper triangular R
x_hat = np.linalg.solve(R, Q.T @ b)               # R x = Q^T b: read b in the rulers, then undo R from the bottom row up
print("R =", np.round(R, 5).tolist())
print("x_hat =", np.round(x_hat, 3).tolist(), " recovers (1, 1):", bool(np.allclose(x_hat, x_true, atol=1e-2)))

A64 = A.astype(np.float64)                        # measure the conditioning in float64
print("cond(A) = %.3g   cond(A^T A) = %.3g   cond(R) = %.3g" % (np.linalg.cond(A64), np.linalg.cond(A64.T @ A64), np.linalg.cond(R.astype(np.float64))))`,
      show: ['R', 'x_hat'],
      as: { R: 'grid', x_hat: 'vector' },
      colors: { R: 'd', x_hat: 'd' },
      expect: ['x_hat = [1.0, 1.0]  recovers (1, 1): True', 'cond(A) = 1.41e+04   cond(A^T A) = 2e+08   cond(R) = 1.41e+04'],
    },
  ],
})

/** Two turns in either order. */
export const orderNb = notebook({
  id: 'm08-order',
  title: 'Order of two turns',
  lesson: LESSON,
  steps: [
    {
      id: 'order',
      title: 'Pan and tilt: the same two turns in two orders',
      code: String.raw`import numpy as np

turn_x = 90.0                                     # edit me: degrees about the x axis; the widget above follows
turn_z = 90.0                                     # edit me: degrees about the z axis

def Rx(deg):
    t = np.radians(deg)
    return np.array([[1, 0, 0], [0, np.cos(t), -np.sin(t)], [0, np.sin(t), np.cos(t)]])
def Rz(deg):
    t = np.radians(deg)
    return np.array([[np.cos(t), -np.sin(t), 0], [np.sin(t), np.cos(t), 0], [0, 0, 1]])

zx = Rz(turn_z) @ Rx(turn_x)                      # (3, 3): x first, then z (the matrix on the right acts first)
xz = Rx(turn_x) @ Rz(turn_z)                      # (3, 3): z first, then x
e3 = np.array([0.0, 0.0, 1.0])                    # the top of the book
print("top after x then z:", (np.round(zx @ e3, 3) + 0.0).tolist(), " after z then x:", (np.round(xz @ e3, 3) + 0.0).tolist())
print("same matrix:", bool(np.allclose(zx, xz)), " dets:", round(float(np.linalg.det(zx)), 3), round(float(np.linalg.det(xz)), 3))

forward = np.array([1.0, 0.0, 0.0])               # where the camera looks
gap = np.degrees(np.arccos((Rz(30) @ Rx(10) @ forward) @ (Rx(10) @ Rz(30) @ forward)))
print("a 30 degree pan and a 10 degree roll, in the two orders, point", round(float(gap), 1), "degrees apart")`,
      show: ['zx', 'xz'],
      as: { zx: 'grid', xz: 'grid' },
      colors: { zx: 'a', xz: 'a' },
      expect: ['top after x then z: [1.0, 0.0, 0.0]  after z then x: [0.0, -1.0, 0.0]', 'same matrix: False  dets: 1.0 1.0', 'point 5.0 degrees apart'],
    },
  ],
})

/** The degrees-for-radians slip. */
export const degreesNb = notebook({
  id: 'm08-degrees',
  title: 'Degrees where radians were expected',
  lesson: LESSON,
  steps: [
    {
      id: 'degrees',
      title: 'Find the bug: a 90 degree pan',
      code: String.raw`import numpy as np

# This cell has a bug. Build a 90 degree pan about the vertical axis and check where (1, 0, 0) goes.
def Rz(theta):
    return np.array([[np.cos(theta), -np.sin(theta), 0],
                     [np.sin(theta),  np.cos(theta), 0],
                     [0, 0, 1]])
R = Rz(90)                                        # a quarter turn: 90 degrees
x = R @ np.array([1.0, 0.0, 0.0])
print("R^T R = I:", bool(np.allclose(R.T @ R, np.eye(3))), " det R =", round(float(np.linalg.det(R)), 3))
print("(1, 0, 0) goes to", np.round(x, 3).tolist())
assert np.allclose(x, [0, 1, 0]), f"a 90 degree pan sent (1, 0, 0) to {np.round(x, 3).tolist()}, not (0, 1, 0)"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'NumPy raised nothing, and R is still a perfect rotation (R^T R = I, det 1). But np.cos and np.sin take radians, so Rz(90) turns by 90 radians, about 5156 degrees, which is a different valid rotation.',
        fix: String.raw`R = Rz(np.radians(90))                            # convert once, at the boundary
x = R @ np.array([1.0, 0.0, 0.0])
print("(1, 0, 0) goes to", np.round(x, 3).tolist())
assert np.allclose(x, [0, 1, 0])`,
      },
    },
  ],
})

/** A rotation updated 10,000 times in float32 slides off the set of rotations; a QR repair brings it back. */
export const driftNb = notebook({
  id: 'm08-drift',
  title: 'A camera rotation that drifts',
  lesson: LESSON,
  steps: [
    {
      id: 'drift',
      title: 'Find the bug: 10,000 frame-to-frame updates in float32',
      code: String.raw`import numpy as np

def rz(t):
    c, s = np.cos(t), np.sin(t)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], dtype=np.float32)    # float32, as on an embedded camera

def defect(R):                                    # how far R is from orthogonal
    R = R.astype(np.float64)
    return float(np.linalg.norm(R.T @ R - np.eye(3)))

# This cell has a bug. The camera turns 0.001 radians per frame, for 10,000 frames.
dR = rz(0.001)
R = np.eye(3, dtype=np.float32)
for k in range(1, 10001):
    R = dR @ R                                    # compose the new turn onto the pose
    if k in (1, 100, 1000, 10000):
        print(f"after {k:>6} updates: |R^T R - I| = {defect(R):.1e}")
assert defect(R) < 1e-5, f"|R^T R - I| = {defect(R):.1e} after 10,000 updates: R is no longer a rotation"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'Every R = dR @ R rounds a little (about 6e-8 in float32) and the rounding errors add up, so R slides off the set of rotations: the defect grows to about 6e-4. Nothing crashes, because R is still close to orthogonal.',
        fix: String.raw`R = np.eye(3, dtype=np.float32)
for k in range(1, 10001):
    R = dR @ R
    if k % 100 == 0:                              # every 100 frames: straighten the columns again
        Q, T = np.linalg.qr(R.astype(np.float64))
        R = (Q * np.sign(np.diag(T))).astype(np.float32)   # keep each ruler pointing the way it did
print(f"after 10000 updates with QR repairs: |R^T R - I| = {defect(R):.1e}")
assert defect(R) < 1e-5`,
      },
    },
  ],
})
