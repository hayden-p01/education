# Conventions

Every page, widget and code block in this course uses the conventions below. If a page needs a different convention (for example OpenGL axes in module 08), it says so explicitly and shows the conversion.

## Image coordinates
- Pixel coordinates are `(u, v)`: `u` grows to the right (column), `v` grows down (row). The origin is the top-left pixel.
- Integer coordinates are pixel centers, as in OpenCV. The top-left pixel covers `[-0.5, 0.5] × [-0.5, 0.5]`.
- NumPy images are indexed `img[v, u]` (row, column), shape `(H, W)` or `(H, W, C)`. PyTorch tensors are `(N, C, H, W)`.
- OpenCV loads color images as BGR `uint8`. Convert with `cv2.cvtColor(img, cv2.COLOR_BGR2RGB)` before giving them to a PyTorch model or matplotlib.

## Camera frame
- OpenCV camera convention: `x` right, `y` down, `z` forward (out of the lens, into the scene). Points in front of the camera have `Z > 0`.
- A world point `X_w` maps to camera coordinates as `X_c = R X_w + t`. `[R | t]` is world-to-camera. `R` is a rotation (`RᵀR = I`, `det R = +1`).
- The camera center in world coordinates is `C = −Rᵀ t`. `t` is NOT the camera position.
- `P = K [R | t]` is the 3×4 projection matrix, and `x ≃ P X` with homogeneous `x = (u, v, 1)ᵀ`, `X = (X, Y, Z, 1)ᵀ`. `≃` means equal up to a nonzero scale.

## Intrinsics
```
K = [ fx  s  cx ]
    [  0 fy  cy ]
    [  0  0   1 ]
```
- `fx`, `fy` are focal lengths in pixels, `(cx, cy)` is the principal point in pixels, `s` is skew (0 for every real camera in this course).
- Projection of a camera-frame point: `u = fx · X/Z + cx`, `v = fy · Y/Z + cy` (with `s = 0`).
- Back-projection: `X_c = Z · K⁻¹ (u, v, 1)ᵀ`, i.e. `X = (u − cx) Z / fx`, `Y = (v − cy) Z / fy`.
- Horizontal field of view: `FOV_x = 2 · atan(W / (2 fx))`.
- Resizing an image by factor `a` scales `fx, fy, cx, cy` by `a` (strictly `cx' = a (cx + 0.5) − 0.5`; the course uses `cx' = a · cx` and says so once in module 01). Cropping by an offset `(ox, oy)` gives `cx' = cx − ox`, `cy' = cy − oy`.

## Distortion
- Applied to normalized coordinates `(x, y) = (X/Z, Y/Z)` before `K`, OpenCV model with `r² = x² + y²`:
  `x_d = x (1 + k1 r² + k2 r⁴ + k3 r⁶) + 2 p1 x y + p2 (r² + 2x²)`
  `y_d = y (1 + k1 r² + k2 r⁴ + k3 r⁶) + p1 (r² + 2y²) + 2 p2 x y`
- `k1 < 0` gives barrel distortion, `k1 > 0` pincushion. OpenCV's coefficient order is `(k1, k2, p1, p2, k3)`.

## Two views (module 03, shelf, food)
- Camera 1 is the reference: `P1 = K1 [I | 0]`, `P2 = K2 [R | t]`. A point in camera-1 coordinates `X1` maps to camera 2 as `X2 = R X1 + t`.
- Essential matrix `E = [t]× R`, where `[t]×` is the skew-symmetric cross-product matrix. Constraint on normalized coordinates: `x̂2ᵀ E x̂1 = 0`.
- Fundamental matrix `F = K2⁻ᵀ E K1⁻¹`, constraint on pixels: `x2ᵀ F x1 = 0`.
- Epipolar line in image 2 for pixel `x1`: `l2 = F x1`. In image 1 for `x2`: `l1 = Fᵀ x2`. Epipoles: `F e1 = 0`, `Fᵀ e2 = 0`.
- `E` has two equal nonzero singular values and one zero. `F` has rank 2.
- `cv2.findEssentialMat(pts1, pts2, K)` and `cv2.recoverPose(E, pts1, pts2, K)` return `R, t` with exactly this meaning (points in camera 1 map to camera 2), with `‖t‖ = 1`.

## Homographies
- `x' ≃ H x` maps image 1 pixels to image 2 pixels. 8 degrees of freedom; normalize so `H[2,2] = 1` only when it is nonzero.
- A world plane `nᵀ X1 = d` (unit normal `n` in camera-1 coordinates, `d > 0` the distance from camera 1) induces `H = K2 (R + t nᵀ / d) K1⁻¹`.
- A planar target at `Z_w = 0` seen by one camera: `x ≃ K [r1 r2 t] (X_w, Y_w, 1)ᵀ`, so `H = K [r1 r2 t]`. This is the homography Zhang's calibration and shelf rectification use.
- A pure rotation (no translation): `H = K R K⁻¹`.
- `cv2.findHomography(src, dst, cv2.RANSAC, 3.0)` returns `H` with `dst ≃ H src`. `cv2.warpPerspective(img, H, (W, H_out))` maps source pixels forward with `H`.

## Stereo
- Rectified pair, baseline `B` (meters), disparity `d = u_left − u_right > 0` (pixels). Depth `Z = fx · B / d`.

## Depth, planes and volume (module 08, food)
- A depth map stores metric `Z` (distance along the optical axis), not the Euclidean distance to the camera center. Say which one when a model outputs range.
- Plane `nᵀ X + c = 0` with `‖n‖ = 1` and `n` pointing toward the camera side where the food is. Signed height of a point: `h = nᵀ X + c` (positive above the table).
- Pixel footprint at depth `Z` on a fronto-parallel surface: `A = (Z / fx)(Z / fy)`. On a surface with unit normal `n`, the exact footprint is `A = (Z² / (fx fy)) · r̂_z / |n · r̂|`, where `r̂` is the unit viewing ray (`r̂_z = cos θ`, 1 on the optical axis); it reduces to the fronto-parallel formula when `n = (0, 0, −1)`. Volume over a mask: `V ≈ Σ h(u, v) · A(u, v)` with `A` evaluated on the base plane. Evaluating `A` on the food's top surface instead biases the sum low by roughly `h / Z` for tall items (module food 04 shows both).

## Rotations
- Rotation matrices act on column vectors. Axis-angle `ω` with angle `‖ω‖` converts with `cv2.Rodrigues`. Euler angles appear only in widgets, as yaw (about `y`), pitch (about `x`), roll (about `z`), applied as `R = R_z(roll) R_x(pitch) R_y(yaw)`.

## Units and numbers
- Meters for 3D, pixels for images, radians in code and degrees in prose. Grams and milliliters in the food case study.
- Boxes are `(x1, y1, x2, y2)` in pixels unless a section says otherwise. IoU uses continuous coordinates (no `+1`).
