import { notebook } from '../../../components/py/notebook'

const LESSON = '/course/03-determinant'

/** Section 1 and 2: a food blob on a plate, measured in cm and in pixels. A = slot a/b columns, area = slot c. */
export const areaNb = notebook({
  id: 'm03-area',
  title: 'A food blob, in centimetres and in pixels',
  lesson: LESSON,
  steps: [
    {
      id: 'blob',
      title: 'A food blob: area in cm² against area in pixels',
      code: String.raw`import numpy as np

def shoelace(P):
    """Signed area of a polygon: P is (n, 2), one corner per row, in walking order."""
    x, y = P[:, 0], P[:, 1]
    return 0.5 * np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y)

# the outline of a food blob on a plate, corners in cm, walked counter-clockwise
blob_cm = np.array([[0.0, 0.0], [6.0, -1.0], [11.0, 1.0], [13.0, 5.0],
                    [10.0, 9.0], [5.0, 10.0], [1.0, 7.0], [-1.0, 3.0]])
# the tilted camera, near the plate: column 1 = where 1 cm along x lands, column 2 = 1 cm along y
A = np.array([[2.0, 0.5],
              [0.0, 1.5]])                  # pixels per cm
blob_px = blob_cm @ A.T                     # each corner row x becomes (A x)^T

area_cm, area_px = shoelace(blob_cm), shoelace(blob_px)
print("blob", blob_cm.shape, " area:", area_cm, "cm2 =", area_px, "px2")
print("det A =", round(float(np.linalg.det(A)), 4), "  px2 / cm2 =", round(area_px / area_cm, 4))
print("pixels back to cm2:", round(area_px / np.linalg.det(A), 4))`,
      show: ['A'],
      as: { A: 'warp' },
      expect: ['blob (8, 2)  area: 108.0 cm2 = 324.0 px2', 'det A = 3.0   px2 / cm2 = 3.0', 'pixels back to cm2: 108.0'],
    },
    {
      id: 'gallery',
      title: 'The same blob under five maps: the sign shows up',
      code: String.raw`th = np.pi / 6
gallery = {
    "rotation 30 deg": np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]]),
    "reflection y=x": np.array([[0.0, 1.0], [1.0, 0.0]]),
    "A": A,
    "A, columns swapped": A[:, ::-1],
    "flat (col2 = 2 col1)": np.array([[1.0, 2.0], [0.5, 1.0]]),
}
for name, G in gallery.items():
    ratio = shoelace(blob_cm @ G.T) / area_cm        # signed area after / signed area before
    print(f"{name:21s} det {np.linalg.det(G):6.2f}   area ratio {ratio:6.2f}")`,
      show: [],
      expect: ['rotation 30 deg       det   1.00   area ratio   1.00', 'reflection y=x        det  -1.00   area ratio  -1.00', 'A                     det   3.00   area ratio   3.00', 'A, columns swapped    det  -3.00   area ratio  -3.00', 'flat (col2 = 2 col1)  det   0.00   area ratio   0.00'],
    },
  ],
})

/** Section 2: a horizontal flip is diag(-1, 1), det -1. Pose keypoints must swap their left and right labels. */
export const signNb = notebook({
  id: 'm03-sign',
  title: 'Flipping a skeleton',
  lesson: LESSON,
  steps: [
    {
      id: 'pose',
      title: 'A skeleton and its torso triangle',
      code: String.raw`import numpy as np

names = ["left_shoulder", "right_shoulder", "left_hip", "right_hip"]   # 4 of the 17 COCO body keypoints
# a person facing the camera, y up: their LEFT side appears on the right of the picture
K = np.array([[ 1.0, 4.0],      # left_shoulder
              [-1.0, 4.0],      # right_shoulder
              [ 0.6, 2.0],      # left_hip
              [-0.6, 2.0]])     # right_hip

def torso(K):
    """Signed area of the triangle (left shoulder, right shoulder, mid-hip)."""
    a, b, c = K[0], K[1], 0.5 * (K[2] + K[3])
    u, v = b - a, c - a
    return 0.5 * (u[0] * v[1] - u[1] * v[0])

F = np.diag([-1.0, 1.0])        # horizontal flip: x becomes -x, y stays
print("K", K.shape, " det F =", round(float(np.linalg.det(F)), 1))
print("torso area before the flip:", torso(K))`,
      show: ['F'],
      as: { F: 'warp' },
      expect: ['K (4, 2)  det F = -1.0', 'torso area before the flip: 2.0'],
    },
    {
      id: 'bug',
      title: 'Find the bug: a flip augmentation that forgets the labels',
      code: String.raw`# This cell has a bug. A mirrored photo of a person is still a photo of a person,
# so the (left shoulder, right shoulder, mid-hip) triangle must keep its sign.
flipped = K @ F.T                    # mirror the coordinates of every keypoint
print("torso area after the flip:", torso(flipped))
assert torso(flipped) > 0, "mirrored skeleton: the point labelled left_shoulder is now on the person's right"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'The flip has determinant -1, so the orientation of the triangle reverses. A person has a left and a right side, so the labels must trade places along with the coordinates.',
        fix: String.raw`flip_idx = [1, 0, 3, 2]             # left_shoulder <-> right_shoulder, left_hip <-> right_hip
flipped = (K @ F.T)[flip_idx]        # mirror the coordinates, then swap the labelled rows
print("torso area after the flip:", torso(flipped))
assert torso(flipped) > 0`,
      },
      expect: ['torso area after the flip: 2.0'],
    },
  ],
})

/** Section 3: a matrix that crushes one direction. The crushed direction n is slot e. */
export const flatNb = notebook({
  id: 'm03-flat',
  title: 'What a zero determinant throws away',
  lesson: LESSON,
  steps: [
    {
      id: 'grey',
      title: 'Colour to grey: two pixels, one output',
      code: String.raw`import numpy as np

w = np.array([0.299, 0.587, 0.114])      # how much of R, G, B counts as brightness
G = np.array([w, w, w])                   # a 3 x 3 matrix whose three rows are all w: "make everything grey"
p = np.array([200.0, 120.0, 40.0])        # an orange pixel (R, G, B)
n = np.array([0.587, -0.299, 0.0])        # a direction with w @ n = 0: brightness does not change along it
q = p + 50 * n                            # a different colour, same brightness

print("G", G.shape, " det G =", abs(round(float(np.linalg.det(G)), 6)))
print("p", p.tolist(), "->", np.round(G @ p, 1).tolist())
print("q", np.round(q, 1).tolist(), "->", np.round(G @ q, 1).tolist())
print("G @ n =", (np.round(G @ n, 6) + 0.0).tolist(), " (the crushed direction goes to zero)")`,
      show: ['p', 'q', 'n'],
      colors: { p: 'd', q: 'd', n: 'e' },
      expect: ['G (3, 3)  det G = 0.0', 'p [200.0, 120.0, 40.0] -> [134.8, 134.8, 134.8]', 'q [229.4, 105.0, 40.0] -> [134.8, 134.8, 134.8]', 'G @ n = [0.0, 0.0, 0.0]'],
    },
    {
      id: 'alarm',
      title: 'Find the bug: a determinant alarm that rejects a healthy matrix',
      code: String.raw`# This cell has a bug. The guard should reject only matrices that really squash a direction.
healthy = 0.1 * np.eye(100)            # shrinks every direction by the same factor 10: well behaved
stretched = np.diag([1e6, 1e-6])       # one direction x a million, another / a million: nearly singular
for name, M in [("healthy", healthy), ("stretched", stretched)]:
    assert abs(np.linalg.det(M)) > 1e-10, f"{name}: rejected, det = {np.linalg.det(M):.3g}"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'det is the product of all the stretch factors, so 0.1 to the power 100 is tiny although nothing is squashed. The size of the determinant says nothing about closeness to singular.',
        fix: String.raw`# cond = (biggest stretch) / (smallest stretch) of the map; lesson 17 explains it. 1 is perfect, huge is nearly squashed.
for name, M in [("healthy", healthy), ("stretched", stretched)]:
    c = np.linalg.cond(M)
    print(f"{name:9s} det {np.linalg.det(M):8.3g}  cond {c:8.3g}  ->", "nearly singular" if c > 1e8 else "fine")`,
      },
      expect: ['healthy   det   1e-100  cond        1  -> fine', 'stretched det        1  cond    1e+12  -> nearly singular'],
    },
  ],
})

/** Section 4: area factors multiply, elimination is shears, and big determinants overflow. */
export const chainNb = notebook({
  id: 'm03-chain',
  title: 'Area factors along a chain',
  lesson: LESSON,
  steps: [
    {
      id: 'chain',
      title: 'Level the shelf photo, then convert to cm',
      code: String.raw`import numpy as np

t = np.pi / 18                                        # the shelf is tilted by 10 degrees
level = np.array([[np.cos(-t), -np.sin(-t)],
                  [np.sin(-t),  np.cos(-t)]])         # turn by -10 degrees: keeps area
to_cm = np.diag([0.20, 0.25])                         # pixels are 0.20 cm wide and 0.25 cm tall

level_then_cm = to_cm @ level                         # right to left: level first
cm_then_level = level @ to_cm
print("det level =", round(float(np.linalg.det(level)), 4), "  det to_cm =", round(float(np.linalg.det(to_cm)), 4))
print("det of the chain:", round(float(np.linalg.det(level_then_cm)), 4), "cm2 per pixel,",
      " other order:", round(float(np.linalg.det(cm_then_level)), 4))
print("same matrix in both orders?", np.allclose(level_then_cm, cm_then_level))`,
      show: ['level_then_cm', 'cm_then_level'],
      as: { level_then_cm: 'warp', cm_then_level: 'warp' },
      expect: ['det level = 1.0   det to_cm = 0.05', 'det of the chain: 0.05 cm2 per pixel,  other order: 0.05', 'same matrix in both orders? False'],
    },
    {
      id: 'pivots',
      title: 'Elimination keeps area: the pivots hold the determinant',
      code: String.raw`B = np.array([[3.0, 1.0],
              [1.0, 2.0]])
E = np.array([[1.0, 0.0],
              [-1 / 3, 1.0]])                          # "row 2 minus one third of row 1": a shear
U = E @ B                                              # the triangular matrix elimination ends at
print("det E =", round(float(np.linalg.det(E)), 4), "  U =", np.round(U, 3).tolist())
print("pivots", np.round(np.diag(U), 3).tolist(), " product", round(float(np.prod(np.diag(U))), 4), "  det B", round(float(np.linalg.det(B)), 4))

def pivots(M):
    M = M.copy()
    out = []
    for i in range(len(M)):
        out.append(M[i, i])                            # the pivot
        for r in range(i + 1, len(M)):
            M[r] = M[r] - (M[r, i] / M[i, i]) * M[i]   # a shear: area unchanged
    return out

C = np.array([[2.0, 0.0, 1.0],
              [0.0, 3.0, 0.0],
              [1.0, 0.0, 1.0]])
print("3x3 pivots", np.round(pivots(C), 3).tolist(), " product", round(float(np.prod(pivots(C))), 4), "  det C", round(float(np.linalg.det(C)), 4))`,
      show: ['E', 'U', 'B'],
      as: { E: 'warp', B: 'warp', U: 'warp' },
      expect: ['det E = 1.0   U = [[3.0, 1.0], [0.0, 1.667]]', 'pivots [3.0, 1.667]  product 5.0   det B 5.0', '3x3 pivots [2.0, 3.0, 0.5]  product 3.0   det C 3.0'],
    },
    {
      id: 'big',
      title: 'A big matrix: det overflows, slogdet does not',
      code: String.raw`small = 0.1 * np.eye(500)                              # shrinks 500 directions by 10
typical = np.random.default_rng(0).normal(size=(500, 500))   # a typical big matrix
print("det of 0.1 I (500):", np.linalg.det(small), "  slogdet:", [round(float(v), 2) for v in np.linalg.slogdet(small)])
print("det of typical (500, 500):", np.linalg.det(typical))
sign, logabs = np.linalg.slogdet(typical)               # the sign, and the natural log of |det|
print("slogdet:", float(sign), round(float(logabs), 2), " so |det| is about 10 **", round(float(logabs / np.log(10)), 1))`,
      show: [],
      expect: ['det of 0.1 I (500): 0.0   slogdet: [1.0, -1151.29]', 'det of typical (500, 500): -inf', 'slogdet: -1.0 1300.78  so |det| is about 10 ** 564.9'],
    },
  ],
})
