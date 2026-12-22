import { notebook } from '../../../components/py/notebook'

const LESSON = '/course/09-change-of-basis'

// Colour slots of this lesson: the first basis B (its columns and grid) = a (teal); coordinates, the numbers a grid reads off an arrow = d (violet);
// the second basis C, a camera frame and its center = c (green); the arrow itself and plain standard data stay neutral; a mistake's result = b (pink).

/** Shelf-plane coordinates, three places to stand, and the direction trap. */
export const coordsNb = notebook({
  id: 'm09-coords',
  title: 'Same arrow, different lists of numbers',
  lesson: LESSON,
  steps: [
    {
      id: 'shelf',
      title: 'Shelf photo: pixels to centimeters along the shelf',
      code: String.raw`import numpy as np

# One cm along the shelf is 8 pixels right and 1 up the image; one cm up the shelf is 1 pixel right and 8 up.
Bs = np.array([[8.0, 1.0],
               [-1.0, -8.0]])                # (2, 2): columns = shelf directions, pixels per cm
corner = np.array([100.0, 400.0])            # (2,): pixel of the shelf's bottom-left corner
pixel = np.array([260.0, 330.0])             # (2,): where the detector found a product
d = pixel - corner                           # (2,): the arrow from the corner, in pixels
cm = np.linalg.solve(Bs, d)                  # (2,): shelf coordinates: Bs @ cm = d
print("arrow in pixels", d.tolist(), "-> centimeters (along, up)", np.round(cm, 2).tolist())
print("rebuilt Bs @ cm =", np.round(Bs @ cm, 2).tolist())
print("habit check: Bs @ [1, 0] =", (Bs @ np.array([1.0, 0.0])).tolist(), "is the first column of Bs")

# A badly chosen ruler: two almost parallel arrows.
Bp = np.array([[1.0, 1.0],
               [0.0, 0.01]])
print("arrow (0, 1) in that ruler:", np.round(np.linalg.solve(Bp, np.array([0.0, 1.0])), 1).tolist(), " cond =", round(np.linalg.cond(Bp), 1))`,
      show: ['Bs', 'cm'],
      as: { Bs: 'columns', cm: 'vector' },
      colors: { Bs: 'a', cm: 'd' },
      expect: [
        'arrow in pixels [160.0, -70.0] -> centimeters (along, up) [19.21, 6.35]',
        'rebuilt Bs @ cm = [160.0, -70.0]',
        'habit check: Bs @ [1, 0] = [8.0, -1.0] is the first column of Bs',
        'arrow (0, 1) in that ruler: [-100.0, 100.0]  cond = 200.0',
      ],
    },
    {
      id: 'chain',
      title: 'Three places to stand: B, standard, C',
      code: String.raw`B = np.array([[2.0, 1.0],
              [0.0, 1.0]])                   # (2, 2): columns b1 = (2, 0) and b2 = (1, 1)
# edit me: the arrow in standard coordinates (the widget follows x and B)
x = np.array([3.0, 2.0])                     # (2,)
ang = np.pi / 6                              # 30 degrees, in radians
C = np.array([[np.cos(ang), -np.sin(ang)],
              [np.sin(ang),  np.cos(ang)]])  # (2, 2): a grid turned by 30 degrees

cB = np.linalg.solve(B, x)                   # B-coordinates: standard to B
cC = np.linalg.solve(C, x)                   # C-coordinates: standard to C
via = np.linalg.solve(C, B @ cB)             # B @ cB is standard, then C^-1 reads it in C
one = np.linalg.solve(C, B) @ cB             # the same trip as one matrix, C^-1 B, applied to cB
print("cB =", np.round(cB, 2).tolist(), " cC =", np.round(cC, 2).tolist())
print("via standard:", np.round(via, 2).tolist(), " with C^-1 B:", np.round(one, 2).tolist())
print("a turned grid is orthonormal, so C^-1 = C^T:", np.round(C.T @ x, 2).tolist())`,
      show: ['B', 'C', 'cB', 'cC'],
      as: { B: 'columns', C: 'columns', cB: 'vector', cC: 'vector' },
      colors: { B: 'a', C: 'c', cB: 'd', cC: 'd' },
      expect: ['cB = [0.5, 2.0]  cC = [3.6, 0.23]', 'via standard: [3.6, 0.23]  with C^-1 B: [3.6, 0.23]', 'C^-1 = C^T: [3.6, 0.23]'],
    },
    {
      id: 'direction',
      title: 'Find the bug: the arrow in the turned grid',
      code: String.raw`# This cell has a bug. A detector gives an arrow in standard image coordinates; we want its coordinates in the turned grid C.
arrow = np.array([3.0, 2.0])
c_turned = C @ arrow                         # "convert the arrow into the C grid"
print("coordinates in the turned grid:", np.round(c_turned, 2).tolist())
assert np.allclose(c_turned, [3.6, 0.23], atol=0.01), f"a grid turned by +30 degrees reads the arrow as (3.60, 0.23), not {np.round(c_turned, 2).tolist()}"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'NumPy raised nothing: C @ arrow is a valid product and has the right length, so it looks fine. But C turns C-coordinates into standard ones. The arrow is already standard, so it needs C inverse: the grid turned one way makes the numbers turn the other way.',
        fix: String.raw`c_turned = np.linalg.solve(C, arrow)       # C^-1 arrow: standard to C-coordinates
print("coordinates in the turned grid:", np.round(c_turned, 2).tolist())
assert np.allclose(c_turned, [3.6, 0.23], atol=0.01)`,
      },
    },
  ],
})

/** One map, two matrices, and powers. */
export const mapNb = notebook({
  id: 'm09-map',
  title: 'One map, many matrices',
  lesson: LESSON,
  steps: [
    {
      id: 'similar',
      title: 'The same map in two grids',
      code: String.raw`import numpy as np

A = np.array([[2.0, 1.0],
              [1.0, 2.0]])                   # (2, 2): edit me; the widget follows A
B = np.array([[1.0, 1.0],
              [1.0, -1.0]])                  # (2, 2): a new grid with columns b1 = (1, 1) and b2 = (1, -1)

M = np.linalg.solve(B, A @ B)                # B^-1 (A B): translate into the grid, act, translate back
print("A b1 =", (A @ B[:, 0]).tolist(), " A b2 =", (A @ B[:, 1]).tolist())
print("M =", np.round(M, 3).tolist())

Bo = np.array([[1.0, 2.0],
               [1.0, 1.0]])                  # an arbitrary other grid
Mo = np.linalg.solve(Bo, A @ Bo)
for name, m in [("A", A), ("M", M), ("Mo", Mo)]:
    print(name, np.round(m, 2).tolist(), " det", round(np.linalg.det(m), 3), " trace", round(np.trace(m), 3), " rank", np.linalg.matrix_rank(m))`,
      show: ['A', 'B', 'M'],
      as: { A: 'warp', B: 'columns', M: 'grid' },
      colors: { B: 'a' },
      expect: [
        'A b1 = [3.0, 3.0]  A b2 = [1.0, -1.0]',
        'M = [[3.0, 0.0], [0.0, 1.0]]',
        'A [[2.0, 1.0], [1.0, 2.0]]  det 3.0  trace 4.0  rank 2',
        'M [[3.0, 0.0], [0.0, 1.0]]  det 3.0  trace 4.0  rank 2',
        'Mo [[3.0, 3.0], [0.0, 1.0]]  det 3.0  trace 4.0  rank 2',
      ],
    },
    {
      id: 'powers',
      title: 'Ten steps at once',
      code: String.raw`D = np.diag([3.0, 1.0])                      # M in the aligned grid: stretch b1 by 3, leave b2 alone
A10 = np.linalg.matrix_power(A, 10)          # A @ A @ ... ten times
D10 = np.diag([3.0 ** 10, 1.0 ** 10])        # powers of a diagonal matrix are powers of its entries
via_grid = B @ D10 @ np.linalg.inv(B)        # into the grid, scale, back out (inv is safe here)
print("A^10 =", A10.tolist())
print("B D^10 B^-1 =", np.round(via_grid, 3).tolist(), " same:", bool(np.allclose(A10, via_grid)))
print("entries are (3^10 + 1) / 2 and (3^10 - 1) / 2:", (3.0 ** 10 + 1) / 2, (3.0 ** 10 - 1) / 2)`,
      show: ['D', 'A10', 'via_grid'],
      as: { D: 'grid', A10: 'grid', via_grid: 'grid' },
      expect: ['A^10 = [[29525.0, 29524.0], [29524.0, 29525.0]]', 'same: True', 'entries are (3^10 + 1) / 2 and (3^10 - 1) / 2: 29525.0 29524.0'],
    },
  ],
})

/** JPEG's cosine grid, built from np.cos. */
export const dctNb = notebook({
  id: 'm09-dct',
  title: 'An easy basis for smooth pixels',
  lesson: LESSON,
  steps: [
    {
      id: 'dct',
      title: 'JPEG: eight pixels in a cosine grid',
      code: String.raw`import numpy as np

N = 8
n = np.arange(N)                                       # pixel positions 0..7 along a row
k = n.reshape(N, 1)                                    # frequencies 0..7, as a column
Q = np.sqrt(2 / N) * np.cos(np.pi * (2 * n + 1) * k / (2 * N))   # (8, 8): row k = k-th cosine
Q[0] = Q[0] / np.sqrt(2)                               # the flat row: scale so its length is 1
print("Q @ Q.T is the identity:", bool(np.allclose(Q @ Q.T, np.eye(N))), " shape", Q.shape)

row = np.array([52.0, 55, 61, 66, 70, 61, 64, 73]) - 128   # smooth 8-bit row, centered on 0
coef = Q @ row                                         # coordinates in the cosine grid (dots with rows of Q)
back = Q.T @ coef                                      # and back to pixels: the transpose reads the coordinates out
print("coordinates:", np.round(coef, 1).tolist())
print("pixels recovered:", bool(np.allclose(back, row)))
keep = coef * (np.abs(coef) >= 8)                      # drop every coordinate smaller than 8 in size
print("kept", int((keep != 0).sum()), "of 8 coordinates; worst pixel error", round(float(np.abs(Q.T @ keep - row).max()), 1))`,
      show: ['Q', 'coef', 'keep'],
      as: { Q: 'heatmap', coef: 'vector', keep: 'vector' },
      colors: { Q: 'a', coef: 'd', keep: 'd' },
      expect: ['Q @ Q.T is the identity: True  shape (8, 8)', 'pixels recovered: True', 'coordinates: [-184.6, -14.4, -5.7, -6.7, 7.1, -3.1, -0.7, 2.4]', 'kept 2 of 8 coordinates'],
    },
  ],
})

/** A calibrated camera: where is it, and which way does the chain go? */
export const framesNb = notebook({
  id: 'm09-frames',
  title: 'Camera, world and object frames',
  lesson: LESSON,
  steps: [
    {
      id: 'pose',
      title: 'A calibrated camera: where is it?',
      code: String.raw`import numpy as np

R = np.array([[0.0, -1.0, 0.0],
              [1.0,  0.0, 0.0],
              [0.0,  0.0, 1.0]])             # (3, 3): quarter turn about vertical, world to camera
t = np.array([-0.1, 0.1, 0.9])               # (3,): from calibration
T_cam_from_world = np.eye(4)                 # (4, 4): R and t in one matrix, so a point gets a 1 appended
T_cam_from_world[:3, :3] = R
T_cam_from_world[:3, 3] = t

def with_one(p):                             # append a 1 to a 3-vector, so R and t act together
    return np.concatenate([p, [1.0]])

p_world = with_one(np.array([0.2, 0.0, 0.5]))   # the robot's point, with a 1 appended
print("p_cam =", np.round((T_cam_from_world @ p_world)[:3], 2).tolist())
print("the world origin seen from the camera:", np.round((T_cam_from_world @ with_one(np.zeros(3)))[:3], 2).tolist(), "= t")

C = -R.T @ t                                 # (3,): the camera center, in WORLD coordinates
print("camera center C =", np.round(C, 2).tolist(), " seen from the camera:", (np.round((T_cam_from_world @ with_one(C))[:3], 2) + 0.0).tolist())

# Chain: an object sits 1 m along the world x axis. The labels cancel: cam<-world times world<-obj gives cam<-obj.
T_world_from_obj = np.eye(4)
T_world_from_obj[:3, 3] = [1.0, 0.0, 0.0]
T_cam_from_obj = T_cam_from_world @ T_world_from_obj
print("object origin seen from the camera:", np.round(T_cam_from_obj[:3, 3], 2).tolist())`,
      show: ['t', 'C'],
      as: { t: 'arrow3', C: 'arrow3' },
      colors: { C: 'c' },
      expect: [
        'p_cam = [-0.1, 0.3, 1.4]',
        'the world origin seen from the camera: [-0.1, 0.1, 0.9] = t',
        'camera center C = [-0.1, -0.1, -0.9]  seen from the camera: [0.0, 0.0, 0.0]',
        'object origin seen from the camera: [-0.1, 1.1, 0.9]',
      ],
    },
    {
      id: 'tbug',
      title: 'Find the bug: t as the camera position',
      code: String.raw`# This cell has a bug. A colleague says the calibration's t is "where the camera is".
camera_guess = t                             # read t as the camera position in the world
seen = T_cam_from_world @ with_one(camera_guess)
print("the guessed camera position, seen from the camera:", np.round(seen[:3], 2).tolist())
assert np.allclose(seen[:3], 0.0), f"the camera is the origin of its own frame, but this point is at {np.round(seen[:3], 2).tolist()}"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'NumPy raised nothing: t is a perfectly good 3-vector. But t is where the WORLD origin is, seen from the camera. The camera itself is the world point that the pose sends to (0, 0, 0): C = -R^T t. Here the guess lands 1.8 m in front of the camera.',
        fix: String.raw`camera_guess = -R.T @ t                     # the world point that the pose sends to the camera's origin
seen = T_cam_from_world @ with_one(camera_guess)
print("the camera center, seen from the camera:", np.round(seen[:3], 2).tolist())
assert np.allclose(seen[:3], 0.0)`,
      },
    },
  ],
})
