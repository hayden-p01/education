import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { CameraBuilder } from '../widgets/d1/CameraBuilder'
import { DecompositionStepper } from '../widgets/d1/DecompositionStepper'
import { DltLab } from '../widgets/d1/DltLab'
import { ChainFig, PinholeFig } from '../widgets/d1/figures'
import '../styles/d1.css'

const row = (paper: ReactNode, lesson: ReactNode, meaning: ReactNode): [ReactNode, ReactNode, ReactNode] => [paper, lesson, meaning]

export default function D1CameraMatrix() {
  return (
    <div className="d1">
      <Refresher>
        <ul>
          <li>From <Link to="/course/05a-column-and-null-space#null-space-every-input-that-vanishes">lesson 05A</Link>: the null space is the set of inputs a matrix sends to zero, and <Link to="/course/05a-column-and-null-space#rank-nullity-dimensions-add-up">rank-nullity</Link> ties its size to the rank.</li>
          <li>From <Link to="/course/08-orthogonal-matrices#gram-schmidt-and-qr-straightening-a-basis">lesson 08</Link>: Gram-Schmidt and QR split a matrix into orthogonal times triangular, and <Link to="/course/08-orthogonal-matrices#rotations-in-3d">rotations</Link> are orthogonal with determinant +1.</li>
          <li>From <Link to="/course/09-change-of-basis#camera-world-and-object-frames">lesson 09</Link>: a change of basis rewrites the same point in new axes.</li>
          <li>From <Link to="/course/12b-using-the-svd#solving-ah-0">lesson 12B</Link>: the right singular vector for the smallest singular value is the best unit-length solution of <M>{String.raw`A\mathbf{h} = \mathbf{0}`}</M>.</li>
        </ul>
      </Refresher>

      <p>
        Your food-portion model sees a plate as pixels, and the answer you want is in centimetres. Your shelf counter sees facings and needs to know which shelf a box stands on. Both jobs run through one object, the camera matrix: twelve numbers in a 3×4 array that say where every point of the world lands in the image. Can you read off where the camera stands, where it looks and its focal length from those twelve numbers alone? This page takes the matrix apart with the tools of the course, starting from a single ray of light, so no earlier computer vision background is assumed.
      </p>

      <H3>P = K[R|t] as a chain of maps</H3>
      <Note kind="question">
        <p>Before reading on, count: a camera has a focal length in each image direction, a skew, a principal point, three numbers for where it looks and three for where it stands. How many free numbers does a 3×4 matrix <M>{String.raw`P`}</M> really have, 12 or fewer?</p>
      </Note>
      <h4>The pinhole model</h4>
      <p>
        Start with the simplest camera that exists, the <Term id="pinhole-camera">pinhole camera</Term>. All light reaches the sensor through one tiny hole, the <Term id="camera-center">camera center</Term> O. A world point sends one straight ray through O, and where that ray meets the sensor is the pixel. Put the sensor a distance <M>{String.raw`f`}</M> from O (the focal length, measured in pixels). Look at the camera from the side.
      </p>
      <PinholeFig />
      <p>
        The big triangle (O, the point, the axis) and the small one (O, the image of the point, the axis) have the same shape. So the height <M>{String.raw`y`}</M> on the sensor is to <M>{String.raw`f`}</M> as the point&apos;s height <M>{String.raw`Y`}</M> is to its depth <M>{String.raw`Z`}</M>, which gives <M>{String.raw`y = fY/Z`}</M>. Doubling the distance halves the size in the image. That division by depth is the whole of perspective, and it is also the only part of the camera that is not a matrix product.
      </p>
      <p>
        Pixels are counted from a corner, not from the axis, so add the principal point <M>{String.raw`(c_x, c_y)`}</M>, the pixel where the axis hits the sensor. A point at camera coordinates <M>{String.raw`\mathbf{X}_c = (X_c, Y_c, Z_c)`}</M> lands at
      </p>
      <Math>{String.raw`u = f_x\,\frac{X_c}{Z_c} + c_x, \qquad v = f_y\,\frac{Y_c}{Z_c} + c_y`}</Math>
      <p>
        where <M>{String.raw`f_x, f_y`}</M> are the focal length in pixels along the two image axes. Camera axes follow OpenCV: x to the right, y down, z forward, so points in front of the camera have <M>{String.raw`Z_c > 0`}</M>.
      </p>
      <h4>Homogeneous coordinates turn the divide into a matrix</h4>
      <p>
        The formula above is not linear because of the <M>{String.raw`/Z_c`}</M>. <Term id="homogeneous-coordinates">Homogeneous coordinates</Term> repair this. Write a pixel as <M>{String.raw`(u, v, 1)`}</M> and declare that scaling a whole vector does not change the point it names, so <M>{String.raw`(520, 340, 1)`}</M> and <M>{String.raw`(2080, 1360, 4)`}</M> are the same pixel. Now multiply first and divide last. With <M>{String.raw`f_x = f_y = 800`}</M>, <M>{String.raw`(c_x, c_y) = (320, 240)`}</M> and the camera-frame point <M>{String.raw`\mathbf{X}_c = (1, 0.5, 4)`}</M>:
      </p>
      <Math>{String.raw`K\mathbf{X}_c = \begin{bmatrix} 800 & 0 & 320 \\ 0 & 800 & 240 \\ 0 & 0 & 1 \end{bmatrix}\begin{bmatrix} 1 \\ 0.5 \\ 4 \end{bmatrix} = \begin{bmatrix} 800 + 1280 \\ 400 + 960 \\ 4 \end{bmatrix} = \begin{bmatrix} 2080 \\ 1360 \\ 4 \end{bmatrix} \simeq \begin{bmatrix} 520 \\ 340 \\ 1 \end{bmatrix}`}</Math>
      <p>
        The matrix <M>{String.raw`K`}</M> is the <Term id="intrinsic-matrix">intrinsic matrix</Term>. It is upper triangular with focal lengths on the diagonal, the principal point in the last column, and a skew entry (zero for every camera in this course) at the top middle. The third entry of the result, 4, is the depth. Dividing by it is the last step, and it is the only step that forgets something: from <M>{String.raw`(520, 340)`}</M> you cannot tell whether the point was at depth 4 or depth 8.
      </p>
      <p>
        The world has its own axes, not the camera&apos;s. The <Term id="extrinsics">extrinsics</Term> <M>{String.raw`R`}</M> and <M>{String.raw`\mathbf{t}`}</M> are a change of basis (<Link to="/course/09-change-of-basis#camera-world-and-object-frames">lesson 09</Link>) from world axes to camera axes: <M>{String.raw`\mathbf{X}_c = R\mathbf{X} + \mathbf{t}`}</M>. The rotation <M>{String.raw`R`}</M> is orthogonal with determinant +1, and <M>{String.raw`\mathbf{t}`}</M> is the world origin written in camera axes. Append a 1 to the world point and the two steps merge into one 3×4 matrix:
      </p>
      <Math>{String.raw`\mathbf{x} \simeq P\,\mathbf{X}, \qquad P = K\,[R \mid \mathbf{t}], \qquad \mathbf{X} = (X, Y, Z, 1)`}</Math>
      <ChainFig />
      <h4>One point projected by hand</h4>
      <p>
        Take a camera that is turned about the vertical axis by an angle whose cosine is 0.6 and sine 0.8, with <M>{String.raw`\mathbf{t} = (-0.4, -0.5, 4.2)`}</M>:
      </p>
      <Math>{String.raw`R = \begin{bmatrix} 0.6 & 0 & 0.8 \\ 0 & 1 & 0 \\ -0.8 & 0 & 0.6 \end{bmatrix}`}</Math>
      <p>
        and the world point <M>{String.raw`\mathbf{X} = (1, 1, 1)`}</M>. First the extrinsics: <M>{String.raw`R\mathbf{X} = (0.6 + 0.8,\ 1,\ -0.8 + 0.6) = (1.4, 1, -0.2)`}</M>, and adding <M>{String.raw`\mathbf{t}`}</M> gives <M>{String.raw`\mathbf{X}_c = (1, 0.5, 4)`}</M>. That is the camera-frame point from above, so the pixel is <M>{String.raw`(520, 340)`}</M>. Doing both steps at once, <M>{String.raw`P = K[R \mid \mathbf{t}]`}</M> multiplies out to
      </p>
      <Math>{String.raw`P = \begin{bmatrix} 224 & 0 & 832 & 1024 \\ -192 & 800 & 144 & 608 \\ -0.8 & 0 & 0.6 & 4.2 \end{bmatrix}, \qquad P\begin{bmatrix} 1 \\ 1 \\ 1 \\ 1 \end{bmatrix} = \begin{bmatrix} 2080 \\ 1360 \\ 4 \end{bmatrix} \simeq \begin{bmatrix} 520 \\ 340 \\ 1 \end{bmatrix}`}</Math>
      <p>
        Read <M>{String.raw`P`}</M> by columns, as in <Link to="/course/02-matrix-as-function#columns-are-where-the-basis-vectors-land">lesson 02</Link>. The first three columns are the images of the world&apos;s X, Y and Z directions (as homogeneous points, the places those directions vanish toward) and the fourth column is where the world origin lands: <M>{String.raw`(1024, 608, 4.2) \simeq (243.8, 144.8)`}</M>.
      </p>
      <h4>Counting the free numbers</h4>
      <Table label="Degrees of freedom in P">
        <thead>
          <tr><th>Piece</th><th>Entries</th><th>Free numbers</th></tr>
        </thead>
        <tbody>
          <tr><td><M>{String.raw`K`}</M></td><td className="num">5 nonzero</td><td className="num">5 (f_x, f_y, skew, c_x, c_y)</td></tr>
          <tr><td><M>{String.raw`R`}</M></td><td className="num">9</td><td className="num">3 (an axis and an angle)</td></tr>
          <tr><td><M>{String.raw`\mathbf{t}`}</M></td><td className="num">3</td><td className="num">3</td></tr>
          <tr><td><M>{String.raw`P`}</M></td><td className="num">12</td><td className="num">11, because <M>{String.raw`\simeq`}</M> ignores an overall scale</td></tr>
        </tbody>
      </Table>
      <p>
        So the answer to the opening question is 11: twelve entries, one of which is a free scale. Multiplying <M>{String.raw`P`}</M> by 7 or by −1 describes the same camera, a fact the decomposition below must handle. The code builds <M>{String.raw`P`}</M> with <code>cv2.Rodrigues</code>, which turns an axis-angle vector into <M>{String.raw`R`}</M>, projects points with a plain matrix product, and compares with <code>cv2.projectPoints</code>. Points are stored as rows, so <code>Xh @ P.T</code> applies <M>{String.raw`P`}</M> to every row at once. The same block then finds the camera center, which the next section explains.
      </p>
      <Code lang="python" file="build_p.py">{String.raw`
import numpy as np, cv2

K = np.array([[800.0, 0, 320], [0, 800.0, 240], [0, 0, 1]])
rvec = np.array([0.0, np.arctan2(0.8, 0.6), 0.0])   # axis-angle: turn about Y so that cos = 0.6, sin = 0.8
R, _ = cv2.Rodrigues(rvec)                           # (3, 3)
t = np.array([-0.4, -0.5, 4.2])                      # the world origin, in camera axes
P = K @ np.hstack([R, t[:, None]])                   # (3, 4)
print("R", R.shape, "t", t.shape, "P", P.shape)
print(np.round(P, 3))

Xw = np.array([[1, 1, 1], [0, 0, 0], [1, 0, 0], [0, 1, 0.0]])   # (4, 3) world points
Xh = np.hstack([Xw, np.ones((4, 1))])                 # (4, 4) homogeneous rows
xh = Xh @ P.T                                         # (4, 3): row i is P @ X_i
print("first point P X =", xh[0], "-> pixel", xh[0, :2] / xh[0, 2])
uv = xh[:, :2] / xh[:, 2:3]                           # divide by the last coordinate
print("pixels (4, 2):", uv.round(2).tolist())

uv_cv, _ = cv2.projectPoints(Xw, rvec, t, K, None)    # OpenCV: rvec, tvec go world -> camera
print("max |P version - cv2.projectPoints| =", np.abs(uv - uv_cv.reshape(-1, 2)).max())
print("7 P gives the same pixels:", np.allclose((Xh @ (7 * P).T)[:, :2] / (Xh @ (7 * P).T)[:, 2:3], uv))
print("numbers behind P: K 5 + R 3 + t 3 = 11, entries of P: 12, free scale: 1")

# the camera center is the null space of P
Vh = np.linalg.svd(P)[2]                              # (4, 4); P has 3 singular values, the 4th direction is the null space
C = Vh[-1, :3] / Vh[-1, 3]
print("C from the null space:", C.round(6), " -R.T @ t:", (-R.T @ t).round(6), " t itself:", t)
print("max |P @ [C, 1]| =", np.abs(P @ np.append(C, 1)).max())

# depth: the third row of P is the depth of a point, positive in front of the camera
rng = np.random.default_rng(0)
Xr = rng.uniform(-1, 1, (1000, 3)) + [0, 0, 5]
print("fraction of random points with p3 . X > 0:", (np.hstack([Xr, np.ones((1000, 1))]) @ P[2] > 0).mean())
`}</Code>
      <h4>Running example: food portion with a calibrated phone</h4>
      <p>
        A phone camera is calibrated once, so <M>{String.raw`K`}</M> is known. A photo of a plate beside a reference card then gives <M>{String.raw`[R \mid \mathbf{t}]`}</M> for that shot, so <M>{String.raw`P`}</M> is known too, and every pixel becomes a ray out of the camera center. The ray still has an unknown depth. Intersecting it with the table plane fixes the depth, and that is the first step from pixels to centimetres and from there to grams.
      </p>
      <CameraBuilder />
      <p>
        Try it in Pixels mode. Slide the focal length and the cube grows and shrinks without moving. Slide the yaw and the whole image slides sideways. Move the camera in X and Z and watch <M>{String.raw`\mathbf{t}`}</M> change in the readout: it does not move the way the camera does. The next section explains why.
      </p>

      <H3>The camera center is the null space of P</H3>
      <p>
        Every point on a ray through the camera center lands on the same pixel. The center itself is the one point with no ray, because every ray starts there. In homogeneous terms: <M>{String.raw`P\tilde{\mathbf{C}} = \mathbf{0}`}</M>, where <M>{String.raw`\tilde{\mathbf{C}} = (\mathbf{C}, 1)`}</M>. A zero output is not a pixel (a pixel needs a nonzero last entry), so the center projects to nothing. Lesson 05A (<Link to="/course/05a-column-and-null-space#null-space-every-input-that-vanishes">the camera center is a null space</Link>) showed why this is exact: <M>{String.raw`P`}</M> is 3×4 with rank 3, so by rank-nullity its null space is one line, and that line is the camera center. This section pins down where the center is.
      </p>
      <p>
        With the numbers of the hand example, guess <M>{String.raw`\mathbf{C} = (3.6, 0.5, -2.2)`}</M> and test it on two rows of <M>{String.raw`P`}</M>:
      </p>
      <Math>{String.raw`224(3.6) + 832(-2.2) + 1024 = 806.4 - 1830.4 + 1024 = 0, \qquad -0.8(3.6) + 0.6(-2.2) + 4.2 = -2.88 - 1.32 + 4.2 = 0`}</Math>
      <p>
        The third row is zero as well, so <M>{String.raw`P\tilde{\mathbf{C}} = \mathbf{0}`}</M>. Where did that guess come from, and why is it not <M>{String.raw`\mathbf{t} = (-0.4, -0.5, 4.2)`}</M>?
      </p>
      <h4>Derivation: the camera center from P C = 0</h4>
      <Math>{String.raw`P\begin{bmatrix}\mathbf{C} \\ 1\end{bmatrix} = K(R\mathbf{C} + \mathbf{t}) = \mathbf{0}`}</Math>
      <p>Multiplying out <M>{String.raw`K[R \mid \mathbf{t}]`}</M> against <M>{String.raw`(\mathbf{C}, 1)`}</M> gives <M>{String.raw`K`}</M> times the camera-frame image of <M>{String.raw`\mathbf{C}`}</M>.</p>
      <Math>{String.raw`R\mathbf{C} + \mathbf{t} = \mathbf{0}`}</Math>
      <p><M>{String.raw`K`}</M> is invertible (its diagonal is nonzero), so it can only send the zero vector to zero. Multiply both sides by <M>{String.raw`K^{-1}`}</M>.</p>
      <Math>{String.raw`\mathbf{C} = -R^{-1}\mathbf{t} = -R^\top \mathbf{t}`}</Math>
      <p>
        For a rotation the inverse is the transpose (<Link to="/course/08-orthogonal-matrices#the-inverse-is-the-transpose">lesson 08</Link>). Check: <M>{String.raw`R^\top\mathbf{t} = (0.6(-0.4) - 0.8(4.2),\ -0.5,\ 0.8(-0.4) + 0.6(4.2)) = (-3.6, -0.5, 2.2)`}</M>, so <M>{String.raw`\mathbf{C} = (3.6, 0.5, -2.2)`}</M>. The insight: <M>{String.raw`\mathbf{t}`}</M> is the world origin seen from the camera, and <M>{String.raw`\mathbf{C}`}</M> is the camera seen from the world. They are the same only when <M>{String.raw`R = I`}</M>.
      </p>
      <p>
        <b>Result.</b> In practice you do not need <M>{String.raw`K`}</M> or <M>{String.raw`R`}</M> to find the center: take the SVD of <M>{String.raw`P`}</M> (<Link to="/course/12a-svd#the-svd-reveals-the-four-subspaces">lesson 12A</Link>), read the last row of <code>Vh</code>, and divide by its fourth entry. <b>Intuition.</b> That row is the direction <M>{String.raw`P`}</M> squashes to zero. If its fourth entry is zero, the &quot;center&quot; is a direction at infinity: an affine camera, which looks along parallel rays. The block above prints both answers and checks that they agree.
      </p>
      <h4>Rows are planes, and the sign of row three is depth</h4>
      <p>
        Now read <M>{String.raw`P`}</M> by rows, <M>{String.raw`\mathbf{p}_1^\top, \mathbf{p}_2^\top, \mathbf{p}_3^\top`}</M>. A row is a function of the point (<Link to="/course/06-dot-products-and-projection#a-row-vector-is-a-function">lesson 06</Link>), and its zero set is a plane. The pixel is a ratio of such functions:
      </p>
      <Math>{String.raw`u = \frac{\mathbf{p}_1^\top\mathbf{X}}{\mathbf{p}_3^\top\mathbf{X}}, \qquad v = \frac{\mathbf{p}_2^\top\mathbf{X}}{\mathbf{p}_3^\top\mathbf{X}}`}</Math>
      <p>
        All three planes pass through the camera center, since <M>{String.raw`\mathbf{p}_i^\top\tilde{\mathbf{C}} = 0`}</M>. The third plane is where the depth is zero, the plane through O parallel to the sensor, and <M>{String.raw`\mathbf{p}_3^\top\mathbf{X}`}</M> equals the depth <M>{String.raw`Z_c`}</M> (in the hand example, 4.0 for the point (1, 1, 1)). Its sign tells you whether a point is in front of the camera. The first plane is the left edge of the image, <M>{String.raw`u = 0`}</M>, and the second is the top edge, <M>{String.raw`v = 0`}</M>. For a pixel <M>{String.raw`(u_0, v_0)`}</M>, the plane <M>{String.raw`(\mathbf{p}_1 - u_0\mathbf{p}_3)^\top\mathbf{X} = 0`}</M> holds every point that lands in column <M>{String.raw`u_0`}</M>, and <M>{String.raw`(\mathbf{p}_2 - v_0\mathbf{p}_3)^\top\mathbf{X} = 0`}</M> every point in row <M>{String.raw`v_0`}</M>. Two planes meet in a line: the ray of the pixel. Switch the camera builder above to Ray mode to slide a point along that line and watch its pixel stay put, then to Planes mode to see the two planes that cut it out. In the top view the column plane is seen edge on, so it lies on the ray.
      </p>
      <GoesWrong
        title="Camera center versus translation"
        symptom="Rays drawn from the estimated camera start at the wrong place, or the camera appears mirrored through the world origin, while reprojecting the calibration points still looks perfect."
        cause={<>Mixing world-to-camera and camera-to-world. In <M>{String.raw`P = K[R \mid \mathbf{t}]`}</M> the vector <M>{String.raw`\mathbf{t}`}</M> is the world origin in camera axes, not the camera position, which is <M>{String.raw`\mathbf{C} = -R^\top\mathbf{t}`}</M>. Reprojection only uses the world-to-camera direction, so it cannot reveal the mix-up.</>}
        fix={<>Name every pose with its direction (<code>T_cam_from_world</code>), and assert that <code>P @ [C, 1]</code> is zero to 1e-9 before drawing a ray. In the hand example <M>{String.raw`\mathbf{t}`}</M> and <M>{String.raw`\mathbf{C}`}</M> differ by metres.</>}
      />
      <InTheWild title="COLMAP stores poses world to camera" field="Vision">
        <p>
          COLMAP, a widely used structure-from-motion tool, writes for each image a quaternion and a translation <code>TX, TY, TZ</code> that its format page describes as the projection from the world to the camera coordinate system, and says the camera center is recovered as <M>{String.raw`-R^\top \mathbf{T}`}</M>. Scripts that plot COLMAP cameras by drawing at <code>TX, TY, TZ</code> make exactly the mistake above.
        </p>
      </InTheWild>

      <H3>Pulling P apart with RQ</H3>
      <p>
        Given only <M>{String.raw`P`}</M>, can you recover the focal lengths, the principal point and the pose? The center is done. Look at the left 3×3 block, which does not contain <M>{String.raw`\mathbf{t}`}</M>: <M>{String.raw`M = KR`}</M>, an upper-triangular matrix times a rotation. <Link to="/course/08-orthogonal-matrices#gram-schmidt-and-qr-straightening-a-basis">Lesson 08</Link> built QR, which returns orthogonal times triangular. We need the other order, triangular times orthogonal. That is the <Term id="rq-decomposition">RQ decomposition</Term>, and it is Gram-Schmidt run on the rows starting from the last one.
      </p>
      <h4>RQ by hand on the example</h4>
      <p>
        Write the rows of <M>{String.raw`M`}</M> as <M>{String.raw`\mathbf{m}_1, \mathbf{m}_2, \mathbf{m}_3`}</M>. Because <M>{String.raw`K`}</M> is upper triangular, the last row of <M>{String.raw`KR`}</M> is <M>{String.raw`K_{33}\mathbf{r}_3^\top`}</M>, a multiple of one row of the rotation. So the last row of <M>{String.raw`M`}</M> is already a direction: <M>{String.raw`\mathbf{m}_3 = (-0.8, 0, 0.6)`}</M> has length 1, so <M>{String.raw`K_{33} = 1`}</M> and <M>{String.raw`\mathbf{r}_3 = (-0.8, 0, 0.6)`}</M>, the direction the camera looks. The second row is <M>{String.raw`K_{22}\mathbf{r}_2 + K_{23}\mathbf{r}_3`}</M>, so its component along <M>{String.raw`\mathbf{r}_3`}</M> is <M>{String.raw`K_{23}`}</M>:
      </p>
      <Math>{String.raw`K_{23} = \mathbf{m}_2\cdot\mathbf{r}_3 = (-192)(-0.8) + 144(0.6) = 240, \qquad \mathbf{m}_2 - 240\,\mathbf{r}_3 = (0, 800, 0)`}</Math>
      <p>
        The leftover has length 800, so <M>{String.raw`K_{22} = 800`}</M> and <M>{String.raw`\mathbf{r}_2 = (0, 1, 0)`}</M>. The first row repeats the move with two directions to remove: <M>{String.raw`K_{13} = \mathbf{m}_1\cdot\mathbf{r}_3 = 224(-0.8) + 832(0.6) = 320`}</M>, then <M>{String.raw`\mathbf{m}_1 - 320\,\mathbf{r}_3 = (480, 0, 640)`}</M>, which is orthogonal to <M>{String.raw`\mathbf{r}_2`}</M> (so <M>{String.raw`K_{12} = 0`}</M>) and has length 800. So <M>{String.raw`K_{11} = 800`}</M> and <M>{String.raw`\mathbf{r}_1 = (0.6, 0, 0.8)`}</M>. We have recovered the principal point (320, 240), both focal lengths and the rotation we started from. The translation then comes from the fourth column, <M>{String.raw`\mathbf{p}_4 = K\mathbf{t}`}</M>, solved from the bottom up because <M>{String.raw`K`}</M> is triangular: <M>{String.raw`t_3 = 4.2`}</M>, then <M>{String.raw`800\,t_2 + 240(4.2) = 608`}</M> gives <M>{String.raw`t_2 = -0.5`}</M>, then <M>{String.raw`800\,t_1 + 320(4.2) = 1024`}</M> gives <M>{String.raw`t_1 = -0.4`}</M>.
      </p>
      <p>
        <b>Result.</b> For any <M>{String.raw`P`}</M>, take RQ of the left block, give <M>{String.raw`K`}</M> a positive diagonal, then divide <M>{String.raw`K`}</M> by <M>{String.raw`K_{33}`}</M> and solve <M>{String.raw`K\mathbf{t} = \mathbf{p}_4`}</M> by a triangular solve instead of an explicit inverse. <b>Intuition.</b> Each step removes the part of a row that is already explained by the rows below it, which is why the factorization comes out triangular. The result is unique once the diagonal of <M>{String.raw`K`}</M> is positive.
      </p>
      <p>
        The overall sign of <M>{String.raw`P`}</M> is free, since <M>{String.raw`-P \simeq P`}</M>, so choose it so that <M>{String.raw`\det R = +1`}</M> (<Link to="/course/03-determinant#the-sign-orientation-and-flips">lesson 03</Link>): if <M>{String.raw`\det M < 0`}</M>, negate <M>{String.raw`P`}</M> first. Then <M>{String.raw`\mathbf{C} = -R^\top\mathbf{t}`}</M> must agree with the null vector, a free consistency check. The stepper below builds <M>{String.raw`P`}</M> from sliders, then performs the recovery one stage at a time. Set Given to the sign-flipped or the scaled matrix and step through again: the answer does not change.
      </p>
      <DecompositionStepper />
      <Code lang="python" file="rq_decompose.py">{String.raw`
import numpy as np, cv2
from scipy.linalg import rq

K = np.array([[800.0, 0, 320], [0, 780.0, 240], [0, 0, 1]])   # a different fy, to see it recovered
R, _ = cv2.Rodrigues(np.array([0.0, np.arctan2(0.8, 0.6), 0.0]))
t = np.array([-0.4, -0.5, 4.2])
P = 7.0 * K @ np.hstack([R, t[:, None]])                       # P is only known up to scale: use 7 P

M = P[:, :3]                                                   # left block, M = K R times the scale
Kh, Rh = rq(M)                                                 # M = Kh @ Rh, Kh upper triangular
D = np.diag(np.sign(np.diag(Kh)))                              # make the diagonal of K positive
Kh, Rh = Kh @ D, D @ Rh
th = np.linalg.solve(Kh, P[:, 3])                              # t from K t = p4: a solve, not an inverse
Kh = Kh / Kh[2, 2]
print("K recovered:\n", Kh.round(6))
print("K error", np.abs(Kh - K).max(), " R error", np.abs(Rh - R).max(), " t error", np.abs(th - t).max())
print("R.T @ R = I:", np.allclose(Rh.T @ Rh, np.eye(3)), " det R =", round(np.linalg.det(Rh), 6))

# OpenCV does the same split and also returns the camera center
Kc, Rc, Cc = cv2.decomposeProjectionMatrix(P)[:3]
print("cv2 K error", np.abs(Kc / Kc[2, 2] - K).max(), " R error", np.abs(Rc - R).max())
print("cv2 transVect", Cc.shape, "-> C =", (Cc[:3] / Cc[3]).ravel().round(6), " -R.T @ t =", (-R.T @ t).round(6))

# the sign of P matters: -P has det(M) < 0 and would give a mirrored R
Kn, Rn = rq(-M)
print("det of R from the raw RQ of -M:", round(np.linalg.det(Rn), 3), "(sign fix needed)")
`}</Code>
      <GoesWrong
        title="A mirrored rotation from RQ"
        symptom="The recovered R has determinant -1, K has a negative focal length, or points that are clearly in front of the camera get negative depth."
        cause={<><code>scipy.linalg.rq</code> returns a valid factorization with arbitrary signs on the diagonal of <M>{String.raw`K`}</M>, and <M>{String.raw`P`}</M> itself is only known up to sign. Without a convention, the factors can differ from the true ones by a sign flip.</>}
        fix={<>Flip <M>{String.raw`P`}</M> so that <M>{String.raw`\det M > 0`}</M>, multiply the columns of <M>{String.raw`K`}</M> and the rows of <M>{String.raw`R`}</M> by the sign of the diagonal, and assert <code>det(R) &gt; 0</code> and <code>np.allclose(R.T @ R, np.eye(3))</code>.</>}
      />
      <InTheWild title="cv2.decomposeProjectionMatrix" field="Vision">
        <p>
          OpenCV&apos;s <code>cv2.decomposeProjectionMatrix(P)</code> returns the camera matrix <M>{String.raw`K`}</M>, the rotation <M>{String.raw`R`}</M> and <code>transVect</code>, a 4×1 homogeneous vector. The block above confirms that <code>transVect</code> is the camera center <M>{String.raw`(\mathbf{C}, 1)`}</M> up to scale, not the translation <M>{String.raw`\mathbf{t}`}</M>, and that <M>{String.raw`K`}</M> comes back unnormalized, so divide by its bottom-right entry.
        </p>
      </InTheWild>

      <H3>Estimating P from points</H3>
      <p>
        Now the inverse job. You hold a calibration target with known 3D points (a printed board, or corners measured with a ruler) and their pixels in a photo. How do you find <M>{String.raw`P`}</M>? Each match is a constraint on the twelve unknown entries, and the constraint turns out to be linear.
      </p>
      <h4>Derivation: the DLT equations from a cross product</h4>
      <p>
        A world point <M>{String.raw`\mathbf{X}`}</M> and its pixel <M>{String.raw`\mathbf{x} = (u, v, w)`}</M> (with <M>{String.raw`w = 1`}</M>) satisfy <M>{String.raw`\mathbf{x} \simeq P\mathbf{X}`}</M>, but <M>{String.raw`\simeq`}</M> hides an unknown scale. Two vectors are parallel exactly when their cross product is zero, which removes the scale.
      </p>
      <Math>{String.raw`\mathbf{x} \times P\mathbf{X} = \mathbf{0}, \qquad P\mathbf{X} = \begin{bmatrix} \mathbf{p}_1^\top\mathbf{X} \\ \mathbf{p}_2^\top\mathbf{X} \\ \mathbf{p}_3^\top\mathbf{X} \end{bmatrix}`}</Math>
      <p>Expand the cross product componentwise, with the rows of <M>{String.raw`P`}</M> as unknowns.</p>
      <Math>{String.raw`\begin{bmatrix} v\,\mathbf{p}_3^\top\mathbf{X} - w\,\mathbf{p}_2^\top\mathbf{X} \\ w\,\mathbf{p}_1^\top\mathbf{X} - u\,\mathbf{p}_3^\top\mathbf{X} \\ u\,\mathbf{p}_2^\top\mathbf{X} - v\,\mathbf{p}_1^\top\mathbf{X} \end{bmatrix} = \mathbf{0}`}</Math>
      <p>Each entry is linear in the unknowns <M>{String.raw`\mathbf{p}_1, \mathbf{p}_2, \mathbf{p}_3`}</M>. The third entry equals <M>{String.raw`-u`}</M> times the second plus <M>{String.raw`v`}</M> times the first (up to the factor <M>{String.raw`w`}</M>), so only two equations are independent. Write them as a matrix acting on the stacked unknowns.</p>
      <Math>{String.raw`\begin{bmatrix} \mathbf{0}^\top & -w\,\mathbf{X}^\top & v\,\mathbf{X}^\top \\ w\,\mathbf{X}^\top & \mathbf{0}^\top & -u\,\mathbf{X}^\top \end{bmatrix} \begin{bmatrix} \mathbf{p}_1 \\ \mathbf{p}_2 \\ \mathbf{p}_3 \end{bmatrix} = \mathbf{0}`}</Math>
      <p>
        Each point contributes a 2×12 block. Stack <M>{String.raw`n`}</M> points to get <M>{String.raw`A\mathbf{p} = \mathbf{0}`}</M> with <M>{String.raw`A`}</M> of size <M>{String.raw`2n \times 12`}</M>. The insight: a nonlinear question about projection became a homogeneous linear system, the same shape as the one in <Link to="/course/12b-using-the-svd#solving-ah-0">lesson 12B</Link>.
      </p>
      <p>
        <b>Result.</b> The <Term id="direct-linear-transform">direct linear transform</Term> (DLT) takes the right singular vector of <M>{String.raw`A`}</M> for the smallest singular value as the entries of <M>{String.raw`P`}</M>. <b>Intuition.</b> With exact data <M>{String.raw`A`}</M> has an exact null vector. With noise it has none, so you ask for the unit-length <M>{String.raw`\mathbf{p}`}</M> that <M>{String.raw`A`}</M> shrinks the most. Eleven unknowns up to scale at two equations per point need 5.5 points, so 6 points suffice, spread in depth. If all points lie on one plane (a calibration wall seen head on), <M>{String.raw`A`}</M> has rank at most 8, the null space has four dimensions, and <M>{String.raw`P`}</M> is not determined. Add points off the plane, or use several views of the plane, as in the paper at the end of this page.
      </p>
      <h4>Normalize, solve, undo, refine</h4>
      <p>
        Two practical steps turn the DLT into something you can trust. First, normalize: shift each point set to zero mean and scale it so the average distance from the origin is <M>{String.raw`\sqrt{2}`}</M> for pixels and <M>{String.raw`\sqrt{3}`}</M> for 3D points, solve, then undo the normalization on <M>{String.raw`P`}</M>. The reason is conditioning (<Link to="/course/17-numerics#normalize-before-you-solve">lesson 17</Link>): if pixels are near 1000 and world coordinates near 1 or near 5000 millimetres, the columns of <M>{String.raw`A`}</M> differ in size by orders of magnitude and the smallest singular vector is easily dominated by noise. Second, refine. The DLT minimizes an algebraic error, the size of <M>{String.raw`A\mathbf{p}`}</M>, which weights points differently from the quantity you care about. Use it as a starting point and minimize the <Term id="reprojection-error">reprojection error</Term>, the pixel distance between observed and predicted points, with Gauss-Newton or Levenberg-Marquardt (<Link to="/course/16b-gauss-newton-and-lm#nonlinear-least-squares">lesson 16B</Link>).
      </p>
      <DltLab />
      <p>
        In the lab, add noise with Normalize first on: the crosses stay within a fraction of a pixel of the circles. Now switch it off and compare the conditioning line in the readout. With the millimetre toggle on, the matrix <M>{String.raw`A`}</M> is thousands of times worse conditioned without normalization (<Link to="/course/17-numerics#condition-number-how-much-errors-grow">lesson 17</Link>), yet in double precision the two fits often agree to a few hundredths of a pixel. The damage is a matter of odds, not of every run: it shows up when noise happens to tip the smallest singular vector. Tick the wall toggle and the last singular values of <M>{String.raw`A`}</M> collapse to zero. The block below runs 300 random trials of the six-point case in millimetres to count how often the raw solver fails.
      </p>
      <Code lang="python" file="dlt_normalize.py">{String.raw`
import numpy as np, cv2

K = np.array([[800.0, 0, 320], [0, 800.0, 240], [0, 0, 1]])
R, _ = cv2.Rodrigues(np.array([0.2, -0.4, 0.1]))
t = np.array([0.3, -0.2, 8.0])
P_true = K @ np.hstack([R, t[:, None]])

def project(P, X):                      # X is (n, 3), result (n, 2)
    xh = np.hstack([X, np.ones((len(X), 1))]) @ P.T
    return xh[:, :2] / xh[:, 2:3]

def normalizer(pts):                    # shift to zero mean, scale to mean distance sqrt(d)
    c = pts.mean(0)
    s = np.sqrt(pts.shape[1]) / np.linalg.norm(pts - c, axis=1).mean()
    T = np.eye(pts.shape[1] + 1)
    T[:-1, :-1] *= s
    T[:-1, -1] = -s * c
    return T

def dlt(X, uv, normalize):
    n = len(X)
    Tx = normalizer(X) if normalize else np.eye(4)
    Tu = normalizer(uv) if normalize else np.eye(3)
    Xh = np.hstack([X, np.ones((n, 1))]) @ Tx.T
    uh = np.hstack([uv, np.ones((n, 1))]) @ Tu.T
    A = np.zeros((2 * n, 12))           # two rows per point: the cross product (u, v, w) x (P X) = 0
    for i in range(n):
        u, v, w = uh[i]
        A[2 * i, 4:8] = -w * Xh[i]
        A[2 * i, 8:] = v * Xh[i]
        A[2 * i + 1, :4] = w * Xh[i]
        A[2 * i + 1, 8:] = -u * Xh[i]
    p = np.linalg.svd(A)[2][-1]         # smallest right singular vector, shape (12,)
    P = np.linalg.solve(Tu, p.reshape(3, 4) @ Tx)   # undo the normalization
    return P

def rms(P, X, uv):
    return np.sqrt(((project(P, X) - uv) ** 2).sum(1).mean())

rng = np.random.default_rng(5)
offset = np.array([5000.0, 5000.0, 8000.0])       # world numbers in millimetres, far from the origin
err = {False: [], True: []}
for _ in range(300):
    X = rng.uniform(-1, 1, (6, 3)) * [1.5, 1.0, 1.0]          # 6 points, spread in depth
    uv = project(P_true, X) + rng.normal(0, 0.5, (6, 2))      # 0.5 px noise
    Xmm = X * 1000 + offset
    for flag in (False, True):
        err[flag].append(rms(dlt(Xmm, uv, flag), Xmm, uv))
for flag, name in ((False, "raw       "), (True, "normalized")):
    e = np.array(err[flag])
    print(name, "median %.2f px, max %.1f px, runs above 2 px: %d of 300" % (np.median(e), e.max(), (e > 2).sum()))

# one flat wall: every point has z = 0, so A loses rank
X = rng.uniform(-1, 1, (12, 3)) * [1.5, 1.0, 1.0]
X[:, 2] = 0
uv = project(P_true, X)
Xh = np.hstack([X, np.ones((12, 1))])
A = np.zeros((24, 12))
for i, (u, v) in enumerate(uv):
    A[2 * i, 4:8] = -Xh[i]; A[2 * i, 8:] = v * Xh[i]
    A[2 * i + 1, :4] = Xh[i]; A[2 * i + 1, 8:] = -u * Xh[i]
print("coplanar A", A.shape, "rank", np.linalg.matrix_rank(A), "of 11 needed")
`}</Code>
      <GoesWrong
        title="An unnormalized DLT"
        symptom="Most runs look fine, but now and then the estimated P reprojects the calibration points tens or hundreds of pixels off, and the result changes when you change the world units or shift the origin."
        cause={<>World coordinates in millimetres far from the origin and pixel coordinates near 1000 give columns of <M>{String.raw`A`}</M> of very different sizes. The smallest singular vector then depends on tiny differences, and a few noise draws tip it into the wrong direction. In the block above, the unnormalized solver fails badly in 4 of 300 runs, and the normalized one never does.</>}
        fix={<>Shift each point set to zero mean and scale to average distance <M>{String.raw`\sqrt{2}`}</M> (pixels) or <M>{String.raw`\sqrt{3}`}</M> (world), solve, undo the normalization, and print the reprojection error. Treat a DLT result as an initial guess for nonlinear refinement.</>}
      />
      <InTheWild title="cv2.solvePnP in augmented reality" field="Vision">
        <p>
          When <M>{String.raw`K`}</M> is known, you only need the six pose numbers, and <code>cv2.solvePnP(objectPoints, imagePoints, cameraMatrix, distCoeffs)</code> returns <code>rvec</code> and <code>tvec</code> that, in OpenCV&apos;s words, bring points from the model coordinate system to the camera coordinate system, which is the <M>{String.raw`[R \mid \mathbf{t}]`}</M> of this page. An AR app uses that pose to draw a virtual object on a tracked marker or surface; the default iterative method minimizes reprojection error, the same objective as above.
        </p>
      </InTheWild>
      <GoDeeper to="/advanced/sparse-and-schur#bundle-adjustment-marginalize-the-points">The advanced lesson shows how bundle adjustment eliminates the 3D points with a Schur complement so that only the small camera system is solved.</GoDeeper>

      <H3>The Jacobian of projection</H3>
      <p>
        Refinement needs to know how the pixel moves when the camera or the point moves a little. That is a derivative, and by <Link to="/course/14-derivative-is-linear#zoom-in-until-it-looks-linear">lesson 14</Link> it is a linear map: the Jacobian. Start with the smallest piece, the map from a camera-frame point <M>{String.raw`\mathbf{X}_c`}</M> in <M>{String.raw`\mathbb{R}^3`}</M> to a pixel in <M>{String.raw`\mathbb{R}^2`}</M>, so its Jacobian is 2×3 (<Link to="/course/14-derivative-is-linear#gradient-versus-jacobian">rows are gradients</Link>):
      </p>
      <Math>{String.raw`\pi(\mathbf{X}_c) = \begin{bmatrix} f_x X_c/Z_c + c_x \\ f_y Y_c/Z_c + c_y \end{bmatrix}, \qquad J_\pi = \begin{bmatrix} f_x/Z_c & 0 & -f_x X_c/Z_c^2 \\ 0 & f_y/Z_c & -f_y Y_c/Z_c^2 \end{bmatrix}`}</Math>
      <p>
        At the hand-example point <M>{String.raw`\mathbf{X}_c = (1, 0.5, 4)`}</M> with <M>{String.raw`f = 800`}</M>: <M>{String.raw`f/Z_c = 200`}</M>, <M>{String.raw`-fX_c/Z_c^2 = -800/16 = -50`}</M> and <M>{String.raw`-fY_c/Z_c^2 = -400/16 = -25`}</M>, so
      </p>
      <Math>{String.raw`J_\pi = \begin{bmatrix} 200 & 0 & -50 \\ 0 & 200 & -25 \end{bmatrix}, \qquad J_\pi \mathbf{X}_c = \begin{bmatrix} 200 - 200 \\ 100 - 100 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix}`}</Math>
      <p>
        A step of 0.1 in <M>{String.raw`X_c`}</M> moves the pixel by about <M>{String.raw`200 \times 0.1 = 20`}</M> pixels sideways. Predict the null direction before looking: a 2×3 matrix has rank 2 and a one-dimensional null space, and moving a point along its own viewing ray changes nothing in the image. That direction is <M>{String.raw`\mathbf{X}_c`}</M> itself, and the product above confirms it. It is the depth ambiguity of a single view, now stated as a null space.
      </p>
      <p>
        <b>Result.</b> By the chain rule (<Link to="/course/14-derivative-is-linear#the-chain-rule-is-matrix-multiplication">lesson 14</Link>), the Jacobian of a pixel with respect to the world point is <M>{String.raw`J_\pi R`}</M>, of shape <M>{String.raw`(2\times3)(3\times3) = 2\times3`}</M>, and with respect to the translation it is <M>{String.raw`J_\pi`}</M>, since <M>{String.raw`\mathbf{X}_c = R\mathbf{X} + \mathbf{t}`}</M>. <b>Intuition.</b> Each observation gives two residuals (<M>{String.raw`u`}</M> and <M>{String.raw`v`}</M>) that depend on one camera and one point, so stacking all observations gives a sparse Jacobian that Levenberg-Marquardt (<Link to="/course/16b-gauss-newton-and-lm#levenberg-marquardt">lesson 16B</Link>) solves in bundle adjustment. The code checks the analytic matrix against finite differences.
      </p>
      <Code lang="python" file="projection_jacobian.py">{String.raw`
import numpy as np

fx, fy, cx, cy = 800.0, 800.0, 320.0, 240.0

def pi(Xc):                                   # camera-frame point (3,) -> pixel (2,)
    return np.array([fx * Xc[0] / Xc[2] + cx, fy * Xc[1] / Xc[2] + cy])

def J(Xc):                                    # analytic Jacobian, shape (2, 3)
    X, Y, Z = Xc
    return np.array([[fx / Z, 0, -fx * X / Z**2],
                     [0, fy / Z, -fy * Y / Z**2]])

Xc = np.array([1.0, 0.5, 4.0])                # the point of the hand example
h = 1e-6
Jn = np.column_stack([(pi(Xc + h * e) - pi(Xc - h * e)) / (2 * h) for e in np.eye(3)])
print("J shape", J(Xc).shape)
print(J(Xc))
print("max |analytic - finite difference| =", np.abs(J(Xc) - Jn).max())
print("J @ Xc =", J(Xc) @ Xc, "(the viewing ray is the null space)")
print("singular values:", np.round(np.linalg.svd(J(Xc), compute_uv=False), 3))

print("pixel:", pi(Xc))
print("move 10 percent further along the ray:", pi(1.1 * Xc) - pi(Xc))
print("move 0.1 sideways in X               :", np.round(pi(Xc + [0.1, 0, 0]) - pi(Xc), 3))
`}</Code>

      <ReadingPaper
        paper="Zhang, A Flexible New Technique for Camera Calibration (TPAMI 2000)"
        href="https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/tr98-71.pdf"
        read={[
          <>Abstract and section 1 (Motivations): what it asks of you, a printed plane seen at two or more orientations.</>,
          <>Section 2.1 (Notation) and 2.2 (Homography between the model plane and its image): this is <M>{String.raw`P`}</M> from this page with the plane at Z = 0.</>,
          <>Section 2.3 (Constraints on the intrinsic parameters) and 3.1 (Closed-form solution): the linear equations that give <M>{String.raw`K`}</M>.</>,
          <>Section 3.2 (Maximum likelihood estimation) and 5.1 (Computer simulations): refinement by reprojection error, and how the results behave under noise.</>,
        ]}
        skip={[
          <>Section 2.4 (Geometric interpretation) and the image of the absolute conic, until the algebra feels natural.</>,
          <>Section 3.3 (Dealing with radial distortion) on a first pass: this lesson has no lens distortion.</>,
          <>The appendices, except that Appendix A (estimating the homography) is a DLT like the one above.</>,
        ]}
        notation={[
          row(<M>{String.raw`\mathbf{m} = [u, v]^\top,\ \mathbf{M} = [X, Y, Z]^\top`}</M>, <M>{String.raw`(u, v)`}</M>, 'pixel and world point; a tilde adds the trailing 1, as in homogeneous coordinates'),
          row(<M>{String.raw`A`}</M>, <M>{String.raw`K`}</M>, 'intrinsic matrix; its entries are alpha, beta (our f_x, f_y), gamma (skew) and (u0, v0) (our c_x, c_y)'),
          row(<M>{String.raw`[\mathbf{R}\ \mathbf{t}]`}</M>, <M>{String.raw`[R \mid \mathbf{t}]`}</M>, 'extrinsics, world to camera'),
          row(<M>{String.raw`s\,\tilde{\mathbf{m}} = A[\mathbf{R}\ \mathbf{t}]\tilde{\mathbf{M}}`}</M>, <M>{String.raw`\mathbf{x} \simeq P\mathbf{X}`}</M>, 'equation (1): the whole camera model; s is our unknown scale'),
          row(<M>{String.raw`H = A[\mathbf{r}_1\ \mathbf{r}_2\ \mathbf{t}]`}</M>, <M>{String.raw`H`}</M>, 'equation (2): P with the plane Z = 0, the third column of R drops out, a 3 by 3 matrix'),
        ]}
        keyFigure={<>Equations (3) and (4) in section 2.3: because <M>{String.raw`\mathbf{r}_1`}</M> and <M>{String.raw`\mathbf{r}_2`}</M> are orthonormal, each homography gives two equations on <M>{String.raw`A^{-\top}A^{-1}`}</M>. They become the linear system <M>{String.raw`V\mathbf{b} = \mathbf{0}`}</M> of equation (9), solved with the smallest singular vector. Look for how a plane replaces the 3D target.</>}
        claims={[
          ['A planar pattern seen from at least two orientations calibrates a camera, with unknown motion', 'The counting argument in 2.3 (a homography has 8 degrees of freedom, the pose uses 6, leaving 2 constraints per view) and the closed-form solution in 3.1'],
          ['Closed form followed by maximum likelihood refinement is accurate', 'Computer simulations with added noise (5.1) and real image experiments (5.2)'],
          ['Some setups cannot be calibrated', 'Section 4 (Degenerate configurations) lists them, the planar analogue of the flat-wall failure in this lesson'],
        ]}
      />
      <p>The section numbers above follow the technical report MSR-TR-98-71, which is the long version of the journal paper (IEEE TPAMI 22(11):1330-1334, 2000); the journal version is condensed, so check the numbering there.</p>

      <FurtherReading
        items={[
          { title: 'Multiple View Geometry in Computer Vision, Hartley and Zisserman, 2nd edition, Cambridge University Press, 2004', href: 'https://www.robots.ox.ac.uk/~vgg/hzbook/', why: 'The book behind this page: the camera model, the camera center as a null vector, and estimating cameras with normalization are all treated there.' },
          { title: 'COLMAP: output format', href: 'https://colmap.github.io/format.html', why: 'Two minutes that show how a real pipeline stores poses (world to camera) and intrinsics, and how to get the camera center.' },
        ]}
      />
      <Note label="Practical takeaway">
        <p>
          Never read the camera position from <M>{String.raw`\mathbf{t}`}</M>: take <M>{String.raw`\mathbf{C} = -R^\top\mathbf{t}`}</M> and assert that <code>P @ [C, 1]</code> is zero. When you estimate a camera from points, normalize both point sets first, use at least 6 points that are not coplanar, and treat the DLT as a starting guess for a refinement that minimizes reprojection error. When you split a <M>{String.raw`P`}</M> into <M>{String.raw`K`}</M> and <M>{String.raw`R`}</M>, fix the sign so that <M>{String.raw`\det R = +1`}</M> and check <M>{String.raw`R^\top R = I`}</M>.
        </p>
      </Note>

      <Checks>
        <Check q={<>A 3×4 matrix <M>{String.raw`P`}</M> has rank 2 instead of 3. What happens to its null space, and what kind of camera or measurement setup could cause this?</>}>
          <p>
            By rank-nullity the null space of a 3×4 matrix has dimension <M>{String.raw`4 - 2 = 2`}</M>, a plane of homogeneous points instead of one point, so the camera center is no longer unique. A rank-2 matrix sends all of space onto a line in the image (or a point), which no real camera does, so a rank-2 estimate means the data did not determine the camera: for example calibration points that are nearly coplanar or collinear. A true camera has rank 3, with one center.
          </p>
        </Check>
        <Check q={<>You compute <M>{String.raw`\mathbf{C} = \mathbf{t}`}</M> instead of <M>{String.raw`\mathbf{C} = -R^\top\mathbf{t}`}</M> for a camera with <M>{String.raw`R`}</M> a 90 degree rotation about z and <M>{String.raw`\mathbf{t} = (1, 0, 0)`}</M>. Where does the camera really stand, and which check would have caught the mistake?</>}>
          <p>
            For a rotation of 90 degrees about z, <M>{String.raw`R = \begin{bmatrix} 0 & -1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix}`}</M>, so <M>{String.raw`R^\top = \begin{bmatrix} 0 & 1 & 0 \\ -1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix}`}</M> and <M>{String.raw`R^\top\mathbf{t} = (0, -1, 0)`}</M>. Then <M>{String.raw`\mathbf{C} = (0, 1, 0)`}</M>, a full unit away from the wrong answer <M>{String.raw`(1, 0, 0)`}</M>. Checking that <code>P @ [C, 1]</code> is zero catches it: <M>{String.raw`R\mathbf{C} + \mathbf{t} = (-1, 0, 0) + (1, 0, 0) = \mathbf{0}`}</M> holds only for the right center.
          </p>
        </Check>
        <Check q="Six calibration points all lie on a single wall. Explain, using the rank of the 12-column matrix, why the DLT cannot recover P, and what you would add.">
          <p>
            If every point has Z = 0, each point looks like <M>{String.raw`(X, Y, 0, 1)`}</M>, so the three columns of <M>{String.raw`A`}</M> that multiply the Z entries of <M>{String.raw`P`}</M> are all zero, and the remaining rows span at most 8 dimensions, so <M>{String.raw`A`}</M> has rank at most 8 (the code block and the lab both show rank 8). A null space of dimension <M>{String.raw`12 - 8 = 4`}</M> means a whole family of matrices fits the data equally well, and the smallest singular vector picks one arbitrarily. Add points off the wall so the rank reaches 11, or photograph the wall from several views and use the plane-based method of the Zhang paper.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
