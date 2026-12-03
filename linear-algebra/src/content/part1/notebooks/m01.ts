import { notebook } from '../../../components/py/notebook'

const LESSON = '/course/01-vectors-and-spaces'

/** u = slot a, v = slot b, results (sums, combinations, the arrow being built) = slot c, as in the widgets. */
export const walkNb = notebook({
  id: 'm01-walk',
  title: 'Two moves of a keypoint',
  lesson: LESSON,
  steps: [
    {
      id: 'add',
      title: 'Add, scale and average two moves',
      code: String.raw`
import numpy as np

# A keypoint (say the left wrist) moves between video frames. Each move is one arrow.
u = np.array([2.0, 1.0])        # frame 1 to 2: 2 right, 1 up
v = np.array([1.0, 2.0])        # frame 2 to 3: 1 right, 2 up
print("shapes:", u.shape, v.shape)   # (2,): no row or column, just a list of 2 numbers

w = u + v                       # walk u, then v: entries add one by one
print("u + v =", w, "  v + u =", v + u)          # same place either way
print("2u =", 2 * u, "  -u =", -u, "  u - v =", u - v)
mid = 0.5 * u + 0.5 * v         # halfway between u and v: a combination whose weights sum to 1
print("average of u and v:", mid)
`,
      show: ['u', 'v', 'w'],
      colors: { u: 'a', v: 'b', w: 'c' },
      expect: ['shapes: (2,) (2,)', 'u + v = [3. 3.]', 'v + u = [3. 3.]', '2u = [4. 2.]', '-u = [-2. -1.]', 'u - v = [ 1. -1.]', 'average of u and v: [1.5 1.5]'],
    },
  ],
})

export const spanNb = notebook({
  id: 'm01-span',
  title: 'Is the target in the plane?',
  lesson: LESSON,
  steps: [
    {
      id: 'reach',
      title: 'Two arrows, two targets',
      code: String.raw`
import numpy as np

# Two arrows in R^3: every combination c1*a1 + c2*a2 is (2*c1, 2*c2, c1 + c2)
a1 = np.array([2.0, 0.0, 1.0])
a2 = np.array([0.0, 2.0, 1.0])
A = np.stack([a1, a2], axis=1)           # arrows as columns
print("A shape:", A.shape)

b_in = np.array([3.0, -1.0, 1.0])
b_out = np.array([3.0, -1.0, 2.0])       # same x and y, pushed one unit up
for name, b in [("b_in ", b_in), ("b_out", b_out)]:
    c1, c2 = b[0] / 2, b[1] / 2          # only a1 moves x and only a2 moves y, so x and y fix c1, c2
    rebuilt = c1 * a1 + c2 * a2          # walk c1 steps of a1, then c2 steps of a2
    print(name, "c =", (float(c1), float(c2)), " rebuilt", rebuilt, " in the plane:", np.allclose(rebuilt, b))
`,
      show: ['a1', 'a2', 'b_in', 'b_out'],
      colors: { a1: 'a', a2: 'b', b_in: 'c', b_out: 'e' },
      expect: ['A shape: (3, 2)', 'c = (1.5, -0.5)', 'in the plane: True', 'in the plane: False'],
    },
    {
      id: 'wasted',
      title: 'A third arrow that adds nothing',
      code: String.raw`
a3 = 0.5 * a1 + 0.5 * a2                  # built from the other two
print("a3 =", a3)

# a recipe for the zero vector that uses nonzero amounts: that is what "dependent" means
zero = 0.5 * a1 + 0.5 * a2 - 1.0 * a3
print("0.5 a1 + 0.5 a2 - 1 a3 =", zero, " all zero:", np.allclose(zero, 0))
`,
      show: ['a1', 'a2', 'a3'],
      colors: { a1: 'a', a2: 'b', a3: 'd' },
      expect: ['a3 = [1. 1. 1.]', 'all zero: True'],
    },
  ],
})

export const coordsNb = notebook({
  id: 'm01-coords',
  title: 'One arrow, two grids',
  lesson: LESSON,
  steps: [
    {
      id: 'skew',
      title: 'Coordinates in a skewed basis',
      code: String.raw`
import numpy as np

v = np.array([3.0, 2.0])         # the arrow
b1 = np.array([1.0, 0.0])        # the recipe's two ingredients
b2 = np.array([1.0, 1.0])

c2 = v[1] / b2[1]                # only b2 has any height, so it supplies all of v's height
c1 = (v[0] - c2 * b2[0]) / b1[0] # b1 supplies whatever width is left over
print("coordinates in the basis (b1, b2):", np.array([c1, c2]))

rebuilt = c1 * b1 + c2 * b2      # follow the recipe
print("rebuilt:", rebuilt, " same arrow:", np.allclose(rebuilt, v))
`,
      show: ['b1', 'b2', 'v'],
      colors: { b1: 'a', b2: 'b', v: 'c' },
      expect: ['coordinates in the basis (b1, b2): [1. 2.]', 'rebuilt: [3. 2.]', 'same arrow: True'],
    },
    {
      id: 'stretch',
      title: 'Stretch the basis',
      code: String.raw`
b1, b2 = 2 * b1, 2 * b2         # same directions, twice as long

c2 = v[1] / b2[1]
c1 = (v[0] - c2 * b2[0]) / b1[0]
print("coordinates in the stretched basis:", np.array([c1, c2]))
print("same arrow:", np.allclose(c1 * b1 + c2 * b2, v))
`,
      show: ['b1', 'b2', 'v'],
      colors: { b1: 'a', b2: 'b', v: 'c' },
      expect: ['coordinates in the stretched basis: [0.5 1. ]', 'same arrow: True'],
    },
    {
      id: 'pixel-order',
      title: 'Find the bug: pixel order',
      code: String.raw`
import numpy as np

# A small non-square image: H = 6 rows, W = 10 columns
img = np.zeros((6, 10, 3), dtype=np.uint8)
img[0, 9] = [255, 0, 0]          # a red pixel in the top-right corner: row 0, column 9

x, y = 9, 0                      # a detector reports the same corner as (x, y) = (column, row)
print("image shape:", img.shape)
print("pixel at (x, y):", img[x, y])
`,
      bug: {
        error: 'IndexError',
        hint: 'NumPy indexes [row, col]. The detector gave (x, y), which is (col, row).',
        fix: String.raw`
import numpy as np

img = np.zeros((6, 10, 3), dtype=np.uint8)
img[0, 9] = [255, 0, 0]

x, y = 9, 0
print("image shape:", img.shape)
print("pixel at (x, y):", img[y, x])
`,
      },
    },
  ],
})

export const dataNb = notebook({
  id: 'm01-data',
  title: 'Poses and images as points',
  lesson: LESSON,
  steps: [
    {
      id: 'pose',
      title: 'A pose is one vector',
      code: String.raw`
import numpy as np

rng = np.random.default_rng(0)
standing = rng.uniform(0.2, 0.8, size=(17, 2))   # stand-in for 17 detected keypoints, each (x, y)
crouching = standing.copy()
crouching[:, 1] *= 0.7                           # every keypoint drops: squeeze the y coordinates

pa = standing.reshape(-1)        # read row by row: x0, y0, x1, y1, ...
pb = crouching.reshape(-1)
print("one pose:", standing.shape, "-> one vector:", pa.shape)

mid = 0.5 * pa + 0.5 * pb        # the pose halfway between the two: a combination of two vectors
mid_pose = mid.reshape(17, 2)    # fold it back into 17 keypoints
print("halfway pose is a keypoint-by-keypoint average:", np.allclose(mid_pose, (standing + crouching) / 2))
print("order does not matter:", np.array_equal(pa + pb, pb + pa))
`,
      show: ['pa', 'mid'],
      as: { pa: 'vector', mid: 'vector' },
      expect: ['one pose: (17, 2) -> one vector: (34,)', 'keypoint-by-keypoint average: True', 'order does not matter: True'],
    },
    {
      id: 'image',
      title: 'An image blend is the same arithmetic',
      code: String.raw`
# Two tiny "shelf photos", 8 x 8 pixels, 3 colour channels, uint8
img_a = np.zeros((8, 8, 3), dtype=np.uint8)
img_a[:] = 90                                    # grey background
img_a[2:6, :4] = [200, 30, 30]                   # red products on the left
img_b = np.zeros((8, 8, 3), dtype=np.uint8)
img_b[:] = 90
img_b[2:6, 4:] = [30, 30, 200]                   # blue products on the right

lam = 0.7                                        # the mixing weight lambda
blend = lam * img_a + (1 - lam) * img_b          # a linear combination whose weights add to 1
x_tilde = blend.astype(np.uint8)                 # back to a displayable image

y_a, y_b = np.array([1.0, 0.0]), np.array([0.0, 1.0])   # one-hot labels: "red shelf", "blue shelf"
y_tilde = lam * y_a + (1 - lam) * y_b            # labels mix with the same weights

fa, fb = img_a.reshape(-1), img_b.reshape(-1)    # each image as one long vector
print("image vector:", fa.shape, " blend of vectors == blend of images:", np.allclose(lam * fa + (1 - lam) * fb, blend.reshape(-1)))
print("mixed label:", y_tilde)
`,
      show: ['img_a', 'img_b', 'x_tilde', 'y_tilde'],
      as: { y_tilde: 'vector' },
      expect: ['image vector: (192,)', 'blend of images: True', 'mixed label: [0.7 0.3]'],
    },
  ],
})
