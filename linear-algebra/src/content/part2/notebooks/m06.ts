import { notebook } from '../../../components/py/notebook'

const LESSON = '/course/06-dot-products-and-projection'

/**
 * One notebook for the lesson. Colour slots of Part 2: the reference direction (a, u, a row w, a gallery vector) = a,
 * the measured vector b is neutral, the projection p and the column space = c, the error e = b - p = b (pink),
 * coefficients and inputs = d, null space = e (amber).
 */
export const dotNb = notebook({
  id: 'm06-dot',
  title: 'Dot products and projection, on shelf, fall and pixel data',
  lesson: LESSON,
  steps: [
    {
      id: 'twoways',
      title: 'One number, two ways',
      code: String.raw`import numpy as np

a = np.array([3.0, 1.0])
b = np.array([1.0, 3.0])
print("sum of products :", a @ b)                  # multiply matching entries, add them up

len_a = np.linalg.norm(a)                          # length of an arrow: sqrt of (a @ a)
len_b = np.linalg.norm(b)
cos = (a @ b) / (len_a * len_b)
angle = np.degrees(np.arccos(cos))                 # arccos turns a cosine back into an angle (radians); degrees converts
print("lengths         :", round(len_a, 3), round(len_b, 3))
print("cosine          :", round(cos, 3), " angle:", round(angle, 2), "degrees")

# the third side of the triangle a, b, b - a: the law of cosines must give the same squared length
side = np.linalg.norm(b - a)
print("|b - a|^2 =", round(side ** 2, 3), "  law of cosines:", round(len_a ** 2 + len_b ** 2 - 2 * len_a * len_b * cos, 3))`,
      show: ['a', 'b'],
      as: { a: 'arrow', b: 'arrow' },
      colors: { a: 'a' },
      expect: ['sum of products : 6.0', 'lengths         : 3.162 3.162', 'cosine          : 0.6  angle: 53.13 degrees', '|b - a|^2 = 8.0   law of cosines: 8.0'],
    },
    {
      id: 'torso',
      title: 'Fall detection: how upright is the torso?',
      code: String.raw`# One pose per row: (x, y) in image pixels, with y pointing DOWN. Standing, leaning, lying, head down.
hips      = np.array([[320.0, 400.0], [320.0, 400.0], [300.0, 380.0], [300.0, 380.0]])   # hip midpoint
shoulders = np.array([[322.0, 250.0], [380.0, 270.0], [440.0, 372.0], [440.0, 395.0]])   # shoulder midpoint
torso = shoulders - hips                            # (4, 2): hip to shoulder, one arrow per pose
up = np.array([0.0, -1.0])                          # a unit ruler pointing up the image, because y grows downward
upright = torso @ up / np.linalg.norm(torso, axis=1)    # (4,): torso . up / |torso|, one reading per pose
tilt = np.degrees(np.arccos(upright))               # the angle from vertical
for name, u, t in zip(["standing", "leaning", "lying", "head down"], upright, tilt):
    print(f"{name:<9} upright {u:5.2f}   tilt {t:5.1f} degrees")`,
      show: ['upright'],
      as: { upright: 'vector' },
      colors: { upright: 'a' },
      expect: ['standing  upright  1.00', 'leaning   upright  0.91', 'lying     upright  0.06', 'head down upright -0.11'],
    },
    {
      id: 'line',
      title: 'Project b onto the line through a',
      code: String.raw`a = np.array([3.0, 1.0])
b = np.array([1.0, 3.0])                            # edit me, run again, and the widget above follows (a too)
c = (a @ b) / (a @ a)                               # how many copies of a: the shadow measured in units of a
p = c * a                                           # the foot: the point of the line closest to b
e = b - p                                           # what the line cannot explain
print("c =", round(c, 3), " p =", np.round(p, 3).tolist(), " e =", np.round(e, 3).tolist())
print("a . e =", round(float(a @ e), 10), "  (a right angle)")

P = np.outer(a, a) / (a @ a)                        # outer product: column a times row a, a (2, 2) matrix
print("P =", np.round(P, 2).tolist())
print("P @ P == P:", np.allclose(P @ P, P), "  P symmetric:", np.allclose(P, P.T), "  P @ b == p:", np.allclose(P @ b, p))
print("rank of P:", np.linalg.matrix_rank(P))`,
      show: ['a', 'b', 'p', 'e'],
      as: { a: 'arrow', b: 'arrow', p: 'arrow', e: 'arrow' },
      colors: { a: 'a', p: 'c', e: 'b' },
      expect: ['c = 0.6  p = [1.8, 0.6]  e = [-0.8, 2.4]', 'a . e = 0.0', 'P @ P == P: True   P symmetric: True   P @ b == p: True', 'rank of P: 1'],
    },
    {
      id: 'sheet',
      title: 'The shelf counter: project an impossible report onto its sheet',
      code: String.raw`# The shelf counter of lessons 05A and 05B: it reports (left, right, total). Columns (1, 0, 1) and (0, 1, 1).
A = np.array([[1.0, 0.0],
              [0.0, 1.0],
              [1.0, 1.0]])                          # (3, 2)
report = np.array([2.0, 3.0, 4.0])                  # edit me and run again: the playground in section 2 follows. This report is impossible.
AtA = A.T @ A                                       # (2, 2): every column dotted with every column
Atb = A.T @ report                                  # (2,): every column dotted with the report
xhat = np.linalg.solve(AtA, Atb)                    # the best inputs (left count, right count)
p = A @ xhat                                        # the closest consistent report: the foot on the sheet
e = report - p                                      # the error, standing out of the sheet
print("A^T A =", AtA.tolist(), " A^T report =", Atb.tolist())
print("xhat =", np.round(xhat, 3).tolist(), " p =", np.round(p, 3).tolist(), " e =", np.round(e, 3).tolist())
print("A^T e =", np.round(A.T @ e, 10).tolist())

y = np.array([1.0, 1.0, -1.0])                      # lesson 05B's left null vector: left + right - total
print("e / y =", np.round(e / y, 3).tolist(), " (the same number: e lies along y)")

P = A @ np.linalg.solve(AtA, A.T)                   # (3, 3): the projection matrix onto the sheet
print("P @ P == P:", np.allclose(P @ P, P), " trace(P) =", round(float(np.trace(P)), 3), "  (the sheet's dimension)")
print("P @ report == p:", np.allclose(P @ report, p), "  (I - P) @ report == e:", np.allclose((np.eye(3) - P) @ report, e))`,
      show: ['report', 'p', 'e'],
      as: { report: 'arrow3', p: 'arrow3', e: 'arrow3' },
      colors: { p: 'c', e: 'b' },
      expect: [
        'A^T A = [[2.0, 1.0], [1.0, 2.0]]  A^T report = [6.0, 7.0]',
        'xhat = [1.667, 2.667]  p = [1.667, 2.667, 4.333]  e = [0.333, 0.333, -0.333]',
        'A^T e = [0.0, 0.0]',
        'e / y = [0.333, 0.333, 0.333]',
        'P @ P == P: True  trace(P) = 2.0',
        'P @ report == p: True   (I - P) @ report == e: True',
      ],
    },
    {
      id: 'gray',
      title: 'Grayscale is one row: two colours it cannot tell apart',
      code: String.raw`w = np.array([0.299, 0.587, 0.114])                 # OpenCV's RGB to gray weights: one row, three numbers
red = np.array([180.0, 60.0, 60.0])
step = 255 * np.array([-w[1], w[0], 0.0])           # a direction with w . step = 0: it lives in the row's null space
green = red + step                                  # a very different colour
print("gray of red   :", round(float(w @ red), 2), "   gray of green:", round(float(w @ green), 2))
print("w . (green - red) =", round(float(w @ (green - red)), 10))

img = np.zeros((4, 8, 3))
img[:, :4] = red                                    # left half red
img[:, 4:] = green                                  # right half green
img = np.round(img).astype(np.uint8)                # an 8-bit RGB image, shape (H, W, 3)
gray = img @ w                                      # (4, 8, 3) @ (3,) -> (4, 8): the row applied to every pixel
print("image", img.shape, " gray", gray.shape, " gray range:", round(float(gray.min()), 2), "to", round(float(gray.max()), 2))`,
      show: ['img', 'gray'],
      as: { img: 'image', gray: 'heatmap' },
      expect: ['gray of red   : 95.88    gray of green: 95.88', 'w . (green - red) = 0.0', 'image (4, 8, 3)  gray (4, 8)'],
    },
    {
      id: 'graybug',
      title: 'Find the bug: weights stored as a column',
      code: String.raw`# This cell has a bug. A gray-conversion fit: the target is the gray value of each pixel.
pixels = np.array([[180.0, 60.0, 60.0],
                   [30.0, 136.0, 60.0],
                   [200.0, 200.0, 200.0],
                   [20.0, 20.0, 20.0],
                   [90.0, 160.0, 40.0]])            # N = 5 pixels, shape (5, 3)
target = pixels @ w                                 # (5,): the true gray values
N = len(pixels)

w_col = w.reshape(3, 1)                             # the weights were saved as a (3, 1) column
pred = pixels @ w_col                               # (5, 3) @ (3, 1) -> (5, 1)
error = pred - target                               # (5, 1) - (5,) ...
print("pred", pred.shape, " error", error.shape, " mean squared error", round(float(np.mean(error ** 2)), 1))
assert error.shape == (N,), f"error is {error.shape}: one error per pixel was expected"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'No exception from NumPy and a loss that looks like a number. The (5, 1) prediction minus a (5,) target broadcasts into a (5, 5) table of every prediction against every target, so the mean squared error is far from the true value 0.',
        fix: String.raw`pred = pixels @ w                                   # keep w as (3,): (5, 3) @ (3,) -> (5,)
error = pred - target                               # (5,) - (5,) -> (5,)
print("pred", pred.shape, " error", error.shape, " mean squared error", round(float(np.mean(error ** 2)), 1))
assert error.shape == (N,)`,
      },
    },
    {
      id: 'spread',
      title: 'How wide are random cosines, and what a shared offset does',
      code: String.raw`rng = np.random.default_rng(3)

def cosines(A, B):                                  # one cosine per row pair: (n, d) and (n, d) -> (n,)
    dots = np.einsum("ij,ij->i", A, B)              # a dot product of each row with its partner
    return dots / (np.linalg.norm(A, axis=1) * np.linalg.norm(B, axis=1))

dims = [3, 64, 768]
spread = []
for d in dims:
    cos = cosines(rng.normal(size=(1000, d)), rng.normal(size=(1000, d)))
    spread.append(np.std(cos))                      # std: the typical distance from the mean
    print(f"d = {d:<4} std of cosine {spread[-1]:.3f}   1/sqrt(d) = {1 / np.sqrt(d):.3f}")
spread = np.array(spread)
ideal = 1 / np.sqrt(np.array(dims))

d = 768
pool = rng.normal(size=(2000, d)) + 1.0             # a shared offset: every vector leans the same way (a narrow cone)
cone = cosines(pool[:1000], pool[1000:])
print("shared offset:  mean cosine", round(float(np.mean(cone)), 3))
pool = pool - pool.mean(axis=0)                     # subtract the mean vector
fixed = cosines(pool[:1000], pool[1000:])
print("mean removed :  mean cosine", round(float(np.mean(fixed)), 3), " std", round(float(np.std(fixed)), 3))`,
      show: ['spread', 'ideal'],
      as: { spread: 'vector', ideal: 'vector' },
      expect: ['d = 3    std of cosine 0.58', 'd = 768  std of cosine 0.037', 'shared offset:  mean cosine 0.49', 'mean removed :  mean cosine -0.001'],
    },
    {
      id: 'gallery',
      title: 'Find the bug: a long embedding wins the ranking',
      code: String.raw`# This cell has a bug. A SKU gallery: 5 products, 16-number embeddings. SKU 4 was photographed in bright light.
rng = np.random.default_rng(19)
gallery = rng.normal(size=(5, 16))                  # (5, 16): one row per product
gallery[4] = gallery[4] * 4.0                       # a long vector (large norm), same kind of direction
query = gallery[2] + 0.3 * rng.normal(size=16)      # a noisy crop of SKU 2, shape (16,)

scores = gallery @ query                            # (5, 16) @ (16,) -> (5,): one dot product per product
print("scores:", np.round(scores, 1).tolist())
best = int(np.argmax(scores))                       # argmax: the position of the largest score
print("best match: SKU", best)
assert best == 2, f"SKU {best} won, but the crop shows SKU 2"`,
      show: [],
      bug: {
        error: 'AssertionError',
        hint: 'Nothing crashes. A raw dot product is length times length times cosine, and SKU 4 is four times longer than the others, so its large norm outvotes a much worse direction.',
        fix: String.raw`gallery = gallery / np.linalg.norm(gallery, axis=1, keepdims=True)   # every row to length 1
query = query / np.linalg.norm(query)
assert np.allclose(np.linalg.norm(gallery, axis=1), 1.0) and np.isclose(np.linalg.norm(query), 1.0)
scores = gallery @ query                            # now each score is a cosine
print("cosines:", np.round(scores, 2).tolist())
best = int(np.argmax(scores))
print("best match: SKU", best)
assert best == 2`,
      },
    },
  ],
})
