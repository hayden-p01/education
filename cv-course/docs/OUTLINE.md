# Pixels to Worlds: course outline

Computer vision for AI engineers, from the camera matrix to world models.

This file is the spec for the course. Every page in the app mirrors one entry below: the same sections (H3s), the same "covers" bullets, the same planned figures, widgets, code and tables, and the same check-yourself questions. When a page changes, keep this file in sync.

- Audience: an AI engineer who ships CV projects (retail shelf counting, fall detection, food portion estimation) and wants the whole picture.
- Code: Python (PyTorch, OpenCV, NumPy). C++ only for deployment notes.
- Status: fill phase complete. Every page is written in full, and every "Planned" item below is built (widgets as working interactives, figures, tables and code that runs). The "Planned ..." lines now record what each page contains. Geometry and notation follow `docs/CONVENTIONS.md`, which overrides any formula here.
- Links: "Prerequisites" / "Builds on" come from each entry's `prereqs`. "Used in" is derived: the deep-dive chapters whose prereqs include the page.
- Style: plain, active voice, no em-dash asides, no filler.

## Routes

| Route | Number | Title |
| --- | --- | --- |
| `/` | | Home |
| `/course/00-the-map` | Module 00 | The map |
| `/course/01-image-formation` | Module 01 | Image formation |
| `/course/02-classical-vision` | Module 02 | Classical vision |
| `/course/03-multi-view-geometry` | Module 03 | Multi-view geometry |
| `/course/04-learning-to-see` | Module 04 | Learning to see |
| `/course/05-detection-counting` | Module 05 | Detection and counting |
| `/course/06-segmentation` | Module 06 | Segmentation |
| `/course/07-video-motion-pose` | Module 07 | Video, motion and pose |
| `/course/08-depth-and-3d` | Module 08 | Depth and 3D |
| `/course/09-vision-language-models` | Module 09 | Vision-language models |
| `/course/10-generative-world-models` | Module 10 | Generative vision and world models |
| `/course/11-shipping-vision` | Module 11 | Shipping vision |
| `/deep/shelf/01-problem-and-data` | Shelf 01 | The problem and the data |
| `/deep/shelf/02-dense-detection` | Shelf 02 | Detecting dense, small products |
| `/deep/shelf/03-sku-recognition` | Shelf 03 | Recognizing the SKU |
| `/deep/shelf/04-shelf-geometry` | Shelf 04 | Shelf geometry with a homography |
| `/deep/shelf/05-planogram-compliance` | Shelf 05 | Planogram compliance |
| `/deep/shelf/06-shipping` | Shelf 06 | Shipping the shelf counter |
| `/deep/fall/01-problem-and-metrics` | Fall 01 | The problem, the metrics and the costs |
| `/deep/fall/02-pose-and-tracking` | Fall 02 | People, poses and tracks |
| `/deep/fall/03-temporal-classifier` | Fall 03 | From pose sequences to a fall decision |
| `/deep/fall/04-false-alarms` | Fall 04 | False alarms versus missed falls |
| `/deep/fall/05-privacy-and-edge` | Fall 05 | Privacy and edge deployment |
| `/deep/food/01-problem-and-error-budget` | Food 01 | The problem and the error budget |
| `/deep/food/02-finding-the-food` | Food 02 | Finding and naming the food |
| `/deep/food/03-metric-scale` | Food 03 | Metric scale: depth and reference objects |
| `/deep/food/04-volume` | Food 04 | From depth to volume |
| `/deep/food/05-grams-and-evaluation` | Food 05 | From volume to grams, and evaluation |
| `/deep/shelf`, `/deep/fall`, `/deep/food` | | Case study overviews |
| any other path | | 404 |

## Part 1: Foundations

### 00 The map
`/course/00-the-map` · Part 1 · chips: tasks, geometry vs learning, conventions
**Goal:** See how the parts of computer vision fit together, and how the three case studies route through them.
**Prerequisites:** none
**Used in:** Shelf 01 The problem and the data; Fall 01 The problem, the metrics and the costs; Food 01 The problem and the error budget

#### What computer vision is for
- A camera turns a 3D scene into a 2D grid of numbers. Vision is the inverse problem: recover what is in the scene, where it is, how it moves and how big it is.
- The task taxonomy in one list: classification, detection, segmentation, keypoints and pose, depth and 3D, tracking and motion, retrieval and matching, captioning and question answering, generation.
- Why the inverse problem is ill-posed: depth is lost, light and material mix, objects occlude each other. Every method adds a prior, either geometric or learned.
- What an AI engineer owns in practice: choosing the output type, the data, the metric and the deployment target, not only the model.
> Planned widget: **Task ladder explorer.** One scene, toggle the output type (label, boxes, masks, keypoints, depth, tracks) and see what each task returns. The reader sees how each rung adds structure and cost to the same photo.

#### Two traditions: geometry and learning
- Geometry gives exact, explainable maps from 3D to pixels, such as `x ≃ K [R | t] X`. It needs calibration and known structure, and it extrapolates well.
- Learning gives recognition, semantics and priors that no equation writes down. It needs data and can fail silently off-distribution.
- Modern systems mix both: a network proposes, geometry checks. Examples are a homography on detected boxes, metric depth plus intrinsics for volume, and RANSAC over learned matches.
- A rule of thumb for choosing: if physics defines the answer, use geometry; if people define the answer, use learning; if both, combine them.
> Planned figure: **Geometry versus learning map.** A two-column map of the course modules (01 to 03 geometry, 04 to 07 learning, 08 onward both) with arrows for where the two traditions hand off.

#### The task ladder
- Rung by rung: image label, boxes with scores, instance and semantic masks, keypoints, dense depth, tracks across frames. Each rung adds output size and labeling cost.
- What each rung returns as tensors: a class vector, an `N × 6` box list, an `H × W` label map, `K × 3` keypoints, an `H × W` depth map, a track ID per detection.
- How to pick the lowest rung that answers the business question. Counting facings needs boxes, not masks. Portion size needs masks plus depth.
- Links forward: module 05 for boxes, module 06 for masks, module 07 for tracks and pose, module 08 for depth.
> Planned table: **Task ladder table.** Rows are tasks, columns are output shape, typical metric, typical model family and the module that covers it.

#### How the case studies use the map
- Shelf counting: overview. Route 05 (dense detection), 04 (embeddings), 09 (open vocabulary), 02 and 01 (homography), then 11 (shipping).
- Fall detection: overview. Route 05 (people), 07 (tracking, pose, temporal models), then 11 for edge deployment and 01 for privacy-relevant optics.
- Food portion estimation: overview. Route 01 (camera model), 06 (masks), 08 (metric depth), 03 (volume geometry), then 11.
- Each case study is a chain of modules, and the page names which link in the chain dominates the error.
> Planned figure: **Three routes through the course.** A subway-style diagram with modules 00 to 11 as stations and three colored lines, one per case study, so the reader can pick a route.

#### Conventions: coordinates, tensors and units
- Pixel coordinates: origin at the top-left, x to the right, y down. NumPy and OpenCV index differently: `img[row, col]` is `img[y, x]`, while OpenCV points are `(x, y)`.
- Array layouts: row-major `H × W × C` in NumPy and OpenCV, `N × C × H × W` (NCHW) in PyTorch. Convert with `transpose` or `permute` and watch contiguity.
- Channel order and type: OpenCV loads BGR, most libraries expect RGB. `uint8` in [0, 255] versus `float32` in [0, 1], and when to normalize with mean and std.
- Camera and world frames: the camera looks along +Z, X right, Y down (OpenCV convention). Rotation `R` is world-to-camera. Say which convention a library uses.
- Units: pixels for image quantities, meters for world quantities, and never mix focal length in pixels with focal length in millimeters.
> Planned code: **Conventions cheat sheet in code.** A short script that loads an image with cv2, prints shape and dtype, converts BGR to RGB, moves to an NCHW float tensor and back, and draws a point at (x, y) to show the index order.

#### How to read this course
- The three parts: foundations (00 to 03), learned perception (04 to 07), frontier (08 to 11). Prerequisites are shown on every page.
- Case-study deep dives apply the modules; read them after the listed prerequisites. A page with a widget expects you to touch it.
- Setup: Python 3 with PyTorch, OpenCV and NumPy in a virtual environment. Versions are not pinned here; code is written to be version-tolerant.
- Code is Python. C++ appears only in a deployment note. Math is written in plain Unicode.

**Check yourself**
1. A phone photo of a shelf must return "12 facings of product A". Which rung of the task ladder is the lowest that suffices, and what does the next rung up add?
2. Name one problem in your own work where geometry alone fails and one where learning alone fails. What would you combine?
3. A colleague indexes an image as `img[x, y]` and gets a transposed result. Which convention mix-up is this, and how would you catch it?

### 01 Image formation
`/course/01-image-formation` · Part 1 · chips: pinhole, homogeneous coordinates, intrinsics K, extrinsics [R|t], distortion, color
**Goal:** Follow one 3D point all the way to a pixel, and know every matrix and nonlinearity on the way.
**Prerequisites:** 00 The map
**Used in:** Shelf 04 Shelf geometry with a homography; Fall 05 Privacy and edge deployment; Food 01 The problem and the error budget; Food 03 Metric scale: depth and reference objects

#### The pinhole model
- The chain in one line: `X_world → [R | t] → camera coords → divide by Z → distortion → K → pixel`. The rest of the page unpacks each arrow.
- Similar triangles give `x = f X / Z` and `y = f Y / Z` on the image plane. Why the real image is inverted and we model a virtual plane in front.
- Perspective consequences: far objects shrink, parallel lines meet at vanishing points, and depth Z is lost in the division.
- Thin-lens reality: focus, aperture and depth of field, and why the pinhole model holds for a focused camera.
- Central equation: `X_world → [R | t] → (Xc, Yc, Zc) → (Xc/Zc, Yc/Zc) → distortion → K → (u, v)`

#### Homogeneous coordinates
- Append a 1: `(u, v) → (u, v, 1)`, and treat `(u, v, 1)` and `(w u, w v, w)` as the same point. Projective equality is written `≃`.
- Why it helps: projection and rigid motion both become matrix products, so a chain of steps is one matrix.
- Points at infinity and the line at infinity, in one paragraph. Lines as 3-vectors and the cross product for intersections and joins.
- The numeric habit: divide by the last coordinate once, at the end.

#### Intrinsics K
- The 3×3 matrix `K = [[fx, s, cx], [0, fy, cy], [0, 0, 1]]`. Focal lengths `fx, fy` in pixels, principal point `(cx, cy)`, skew `s` (usually 0).
- From millimeters to pixels: `fx = f_mm · W_px / sensor_width_mm`. Square pixels give `fx = fy`.
- Field of view from focal length and image width: `FOV = 2 atan(W / (2 fx))`. Zoom, crop and resize each change K in a known way (scale rows or columns, shift `cx, cy`).
- EXIF focal length as a first guess for a phone photo, and when it is wrong (digital zoom, cropping, multi-camera phones).
> Planned widget: **Camera playground.** Drag focal length, principal point and camera pose; watch a 3D cube project, with K and [R | t] updating live. The reader sees how fx, cx and pose each move the image.

#### Extrinsics [R|t]
- Rigid transform from world to camera: `Xc = R X + t`. Six degrees of freedom: three for rotation, three for translation.
- Camera center in the world: `C = −Rᵀ t`. The common mistake of reading `t` as the camera position.
- Rotation parametrizations: matrix, axis-angle (Rodrigues, `cv2.Rodrigues`), quaternion. Orthonormality and `det R = +1`.
- The full projection `x ≃ K [R | t] X` as one 3×4 matrix `P`, and the OpenCV versus OpenGL axis conventions that flip Y and Z.
- Central equation: `x ≃ K [R | t] X     (P = K [R | t], 3×4, 11 degrees of freedom)`

#### Lens distortion
- Radial terms `k1, k2, k3`: `x_d = x (1 + k1 r² + k2 r⁴ + k3 r⁶)` on normalized coordinates, with `r² = x² + y²`. Barrel versus pincushion by the sign of `k1`.
- Tangential terms `p1, p2` from lens-sensor misalignment. Fisheye and wide-angle need a different model (`cv2.fisheye`).
- Where distortion sits in the chain: after dividing by Z, before applying K. Undistorting is a numeric inverse, done with `cv2.undistort` or a precomputed map from `cv2.initUndistortRectifyMap`.
- Why geometry code (homographies, triangulation, volume) wants undistorted pixels.
> Planned figure: **Distortion grid.** A grid warped by k1 and k2 sliders to show barrel and pincushion, with the undistorted grid overlaid.

#### Calibration in practice
- Zhang's method: several views of a planar pattern give one homography each, and the constraints on K are solved in closed form, then refined by nonlinear least squares.
- Patterns and detectors: checkerboard, ChArUco board (`cv2.aruco`), and how many views and what tilts you need.
- Reprojection error as the quality check: RMS pixels between detected corners and projected model points. What a good number looks like, and what a low number with few views hides.
- Pitfalls: autofocus and zoom changing K between shots, rolling shutter, coverage of the image corners, and storing K with the camera mode it belongs to.
> Planned code: **cv2.calibrateCamera on a ChArUco board.** Detect ChArUco corners in a folder of images, call cv2.calibrateCamera, print K, distortion coefficients and per-view reprojection error, then undistort one image and save K to a file.

#### Sensors, color and exposure
- Bayer mosaic and demosaicing: each pixel samples one color, the rest is interpolated. Artifacts at edges and why raw is better for measurement.
- Rolling shutter: rows are exposed at different times, so fast motion skews lines and breaks the single-pose model. Global shutter for measurement and fast scenes.
- Gamma and sRGB versus linear light: stored values are nonlinear, and blending, blurring or averaging should happen in linear space. Dynamic range and clipping.
- Exposure triangle: shutter time (motion blur), aperture (depth of field), ISO (noise). White balance and why color models shift between cameras.
> Planned figure: **Bayer pattern and sRGB curve.** Left, a Bayer mosaic with the interpolation neighborhood of one pixel; right, the sRGB transfer curve against linear light with a gradient shown both ways.

#### Back-projection: from pixel to ray
- Invert the chain: `d = K⁻¹ (u, v, 1)ᵀ` is the ray direction in camera coordinates (after undistorting). All points `λ d` for `λ > 0` project to the same pixel.
- A pixel plus a metric depth Z gives a 3D point: `X = Z · K⁻¹ (u, v, 1)ᵀ`, i.e. `X = (u − cx) Z / fx, Y = (v − cy) Z / fy, Z`. This is the step behind food portion estimation, see the food case study and module 08.
- A pixel plus a known plane gives a 3D point by ray-plane intersection. This is the step behind shelf rectification and table-plane volume.
- Scale ambiguity from one image: size and distance trade off, so metric answers need a depth map, a reference object or a plane at known distance. Error propagation: `ΔX / X ≈ ΔZ / Z + Δf / f`.
- Moving a point between frames: back-project, apply `[R | t]`, project again. This reappears in module 03.
> Planned code: **Depth map to point cloud with NumPy.** Build a pixel grid, apply the back-projection formula with K to a metric depth map in a vectorized way, and print the resulting 3D bounding box of a masked region.

**Check yourself**
1. Your phone photo is cropped to the center half and resized to the original width. How do fx, fy, cx and cy change?
2. Why does the pipeline apply distortion before K and not after? What breaks if you undistort with the wrong order?
3. A pixel has depth 0.50 m and an uncertainty of 2 cm. How does that propagate to its X coordinate, and what extra error does a 1 percent focal length error add?

### 02 Classical vision
`/course/02-classical-vision` · Part 1 · chips: convolution, edges, SIFT / ORB, homography, RANSAC
**Goal:** Learn the pre-deep-learning toolbox that still runs inside production pipelines: filters, features and robust geometric fitting.
**Prerequisites:** 01 Image formation
**Used in:** Shelf 04 Shelf geometry with a homography; Food 03 Metric scale: depth and reference objects

#### Images as arrays and convolution
- An image as a `H × W × C` array, sampling and quantization, and neighborhoods. Linear filtering as a sliding weighted sum.
> Planned widget: **Kernel playground.** Pick or edit a 3×3 kernel and see the filtered image next to the original, with the kernel sum and a flip-versus-no-flip toggle.

#### Correlation versus convolution
- Correlation slides the kernel as is, convolution flips it. `cv2.filter2D` computes correlation, and deep learning layers do too.

#### Separable kernels, borders and the FFT
- Separable kernels: a 2D kernel that is an outer product of two 1D kernels costs `2k` instead of `k²` per pixel.
- Borders (zero, reflect, replicate), output size, and the FFT view for large kernels.

#### Filters: blur, sharpen, denoise
- Box and Gaussian blur: the Gaussian is separable, and its sigma sets the scale. `cv2.GaussianBlur`.
- Median filter for salt-and-pepper noise: nonlinear, preserves edges better than a mean.
- Bilateral filter: weights by spatial distance and intensity difference, smooths flat areas and keeps edges. Cost and the halo artifacts.
- Sharpening as the original plus a scaled high-pass (unsharp mask). Why denoising before differentiation matters.

#### Gradients and edges
- Finite differences and the Sobel kernels give `Gx, Gy`, magnitude `√(Gx² + Gy²)` and direction `atan2(Gy, Gx)`.
- Canny step by step: Gaussian smoothing, gradient, non-maximum suppression along the gradient direction, double threshold, hysteresis tracking. `cv2.Canny` thresholds.
- Laplacian and zero crossings, and why second derivatives amplify noise.
- What edges are still used for: document and shelf-edge lines, Hough lines, preprocessing for contour finding.
> Planned figure: **Canny in five panels.** The same image after smoothing, gradient magnitude, non-maximum suppression, double threshold and hysteresis, side by side.

#### Corners and keypoints
- The aperture problem: edges are ambiguous along their direction, corners are not. A good keypoint changes in every direction.
- Harris: the structure tensor `M = Σ w [[Ix², Ix Iy], [Ix Iy, Iy²]]` and the response `R = det(M) − k · trace(M)²`, with `k ≈ 0.04 to 0.06`. Reading eigenvalues: both large is a corner.
- Shi-Tomasi (`cv2.goodFeaturesToTrack`) uses the smaller eigenvalue. FAST for speed.
- Scale: a corner at one scale is not one at another. DoG scale space, the difference of Gaussians as a band-pass, and extrema across space and scale (the SIFT detector).
- Central equation: `R = det(M) − k · trace(M)²`

#### Descriptors: SIFT and ORB
- A descriptor summarizes a patch so the same point matches across views. Needs invariance to scale, rotation and brightness.
- SIFT: orientation from a gradient histogram, then a 4×4 grid of 8-bin histograms gives a 128-d float vector. Compared with L2 distance.
- ORB: oriented FAST keypoints plus rotated BRIEF, a 256-bit binary string compared with Hamming distance (XOR and popcount). Much faster, a little less robust.
- Matching: brute-force or FLANN, and Lowe's ratio test (best distance below about 0.75 times second best) plus cross-check. `cv2.SIFT_create`, `cv2.ORB_create`, `cv2.BFMatcher`.
- Where learned features (SuperPoint, LightGlue) improve on this, pointing to module 03.

#### Homography
- A plane seen by two cameras, or a rotating camera, relates by `x′ ≃ H x` with a 3×3 matrix `H`, defined up to scale: 8 degrees of freedom.
- DLT from four point correspondences: each pair gives two linear equations, stack them into `A h = 0`, solve with SVD (`h` is the last right singular vector). Normalize coordinates first.
- More than four points: least squares, and then the outlier problem. `cv2.getPerspectiveTransform`, `cv2.findHomography`, `cv2.warpPerspective`.
- Uses: rectifying a shelf bay, document scanning, panoramas, ground-plane mapping. The link to the plane-induced homography `H = K2 (R + t nᵀ / d) K1⁻¹` for the plane `nᵀX1 = d` (docs/CONVENTIONS.md). See shelf geometry.
- Central equation: `x′ ≃ H x,   H = 3×3, 8 DoF`
> Planned widget: **Homography and RANSAC lab.** Drag four corners to rectify a shelf image; add outlier matches and watch RANSAC find the consensus set. Shows H, inlier count and reprojection error live.

#### RANSAC
- Loop: sample a minimal set (4 pairs for H), fit a model, count inliers under a pixel threshold, keep the best, refit on all inliers.
- Iteration count `N = log(1 − p) / log(1 − wˢ)` for confidence `p`, inlier ratio `w` and sample size `s`. Worked example: `w = 0.5, s = 4, p = 0.99` gives about 72 iterations.
- Variants and practice: adaptive N, MSAC and MAGSAC scoring, PROSAC for sorted matches, `cv2.RANSAC` and `cv2.USAC_MAGSAC` flags, and threshold choice.
- Failure modes: degenerate samples (collinear points), wrong threshold, many inliers on the wrong plane.
> Planned code: **Match, estimate H, warp.** Detect ORB features in two images of the same shelf, match with ratio test, cv2.findHomography with RANSAC, report the inlier ratio and warp one image onto the other.

#### Morphology and connected components
- Erosion, dilation, opening, closing, gradient and top-hat on binary masks. Structuring elements. `cv2.morphologyEx`.
- Thresholding first: global, Otsu, adaptive. Cleaning noisy masks from a network or background subtractor.
- Connected components with stats (`cv2.connectedComponentsWithStats`): label, area, bounding box, centroid. 4 versus 8 connectivity. Contours and `cv2.findContours`.
- Typical use: counting blobs, filtering small regions, turning a segmentation mask into instances and measurements (module 06).

**Check yourself**
1. Why is a 3×3 Gaussian applied as two 1D passes cheaper, and for which kernels does the trick fail?
2. You match ORB features across two shelf photos and 40 percent of matches are wrong. How many RANSAC iterations does a 99 percent confidence need for a homography, and what changes if you drop to an affine-only model (3 point pairs)?
3. A Harris response is large along an edge but not at a corner on your image. What is the likely cause in the structure tensor, and which parameter would you check?

### 03 Multi-view geometry
`/course/03-multi-view-geometry` · Part 1 · chips: epipolar geometry, essential / fundamental, triangulation, stereo, SfM / SLAM
**Goal:** See how two or more views pin down 3D structure, and learn the constraints that classical and learned reconstruction both rest on.
**Prerequisites:** 01 Image formation, 02 Classical vision
**Used in:** Food 04 From depth to volume

#### Two views of one point
- A point seen in two images lies on a line in the other view. Baseline, epipoles and the epipolar plane through both camera centers and the point.
- Why matching reduces from 2D search to 1D search along the epipolar line.
- Special cases: pure rotation (no parallax, a homography relates the views) versus translation (parallax encodes depth). Planar scenes degenerate the fundamental matrix.
> Planned widget: **Epipolar explorer.** Click a point in the left view, see its epipolar line in the right view; move the second camera and watch the line and the epipole move.

#### The essential and fundamental matrices
- Epipolar constraint `x′ᵀ F x = 0` for pixels, `x̂′ᵀ E x̂ = 0` for normalized coordinates.
- `E = [t]ₓ R` with `[t]ₓ` the cross-product matrix; `F = K′⁻ᵀ E K⁻¹`. E has 5 degrees of freedom and two equal singular values; F has 7 and rank 2.
- Estimation: 8-point algorithm (linear, normalize the coordinates, enforce rank 2) and 5-point for calibrated cameras. Always inside RANSAC: `cv2.findFundamentalMat`, `cv2.findEssentialMat`.
- Sampson error as the residual, and the epipolar distance for checking matches.
- Central equation: `x′ᵀ F x = 0,   E = [t]ₓ R,   F = K′⁻ᵀ E K⁻¹`

#### Recovering pose and triangulating
- SVD of E gives four `(R, t)` candidates. The cheirality check keeps the one with the points in front of both cameras. `cv2.recoverPose`.
- Scale ambiguity: `t` is known only up to scale from two views. A reference length, known baseline or metric depth fixes it.
- Triangulation: linear DLT from two projection matrices, then nonlinear refinement of reprojection error. `cv2.triangulatePoints`. Poor with small baseline, good with wide baseline but harder matching.
- Perspective-n-Point to localize a camera against known 3D points: `cv2.solvePnPRansac`.
> Planned code: **Two-view pose and sparse cloud.** Match SIFT features in two images, estimate E with RANSAC, recoverPose, triangulate inliers and print the reprojection error and the number of points with positive depth.

#### Stereo and disparity
- Rectification warps both images so epipolar lines are horizontal scanlines. `cv2.stereoRectify`.
- Disparity `d = xL − xR` and depth `Z = f B / d`. Depth error grows as `Z² / (f B)` times the disparity error, so far points are noisy.
- Matching: block matching, then semi-global matching (SGM, `cv2.StereoSGBM`) that aggregates costs along several directions. Occlusion, textureless regions and the left-right check.
- Learned stereo networks as drop-in replacements for the matcher; active stereo and depth sensors for textureless scenes.
- Central equation: `Z = f B / d`

#### Structure from motion
- Pipeline: features, matching, geometric verification, initial pair, incremental registration with PnP, triangulation, repeat.
- Bundle adjustment: minimize `Σ ‖x_ij − π(K_i, R_i, t_i, X_j)‖²` over all cameras and points with a robust loss, using sparse Levenberg-Marquardt. Gauge freedom and fixed scale.
- Tools: COLMAP (incremental SfM) and GLOMAP (global SfM). What the output is (poses, sparse cloud) and what comes next (dense stereo, NeRF and Gaussian splats, module 08).
- Drift, loop closure at the SfM level, and failure on textureless or repetitive scenes.

#### SLAM in one page
- SLAM is SfM run online with a map: track the camera frame to frame, keep a map, fix drift by loop closure.
- Pieces: visual odometry front end, local mapping, place recognition for loop closure, pose-graph optimization. ORB-SLAM3 as the reference design.
- Monocular scale ambiguity versus stereo, RGB-D and inertial sensors that fix scale. DROID-SLAM as a learned system.
- When to use SLAM versus offline SfM versus a fixed calibrated camera.

#### Where learning takes over
- Learned local features and matchers: SuperPoint with SuperGlue or LightGlue, and dense matching with LoFTR. They survive viewpoint and illumination changes where SIFT fails.
- Geometry stays as the verifier: RANSAC on learned matches, bundle adjustment on learned tracks.
- Feed-forward 3D: DUSt3R, MASt3R and VGGT regress pointmaps, poses and depth in one pass. What they replace and what they still need, in module 08.
- Practical rule: use learned matches plus classical geometry for accuracy you can audit, and feed-forward models for speed and robustness.
> Planned figure: **Classical versus learned reconstruction.** Two stacked pipelines: features, matching, RANSAC, BA on top; a feed-forward network on the bottom; shared outputs (poses, depth, points) marked.

**Check yourself**
1. Given E, why are there four candidate poses and how does the cheirality test pick one? What remains unknown about t?
2. A stereo rig has f = 800 px and B = 0.12 m. What depth error follows from a 0.5 px disparity error at Z = 2 m and at Z = 6 m?
3. Why does the 8-point algorithm fail for a purely planar scene, and what would you estimate instead?

## Part 2: Learned perception

### 04 Learning to see
`/course/04-learning-to-see` · Part 2 · chips: CNNs, receptive fields, ResNet, ViT, DINOv2 / v3, CLIP
**Goal:** Understand how learned visual representations work and how to pick and adapt a backbone, from convolutions to self-supervised vision transformers.
**Prerequisites:** 02 Classical vision
**Used in:** Shelf 03 Recognizing the SKU; Food 02 Finding and naming the food

#### From hand-made filters to learned ones
- A conv layer is the filter bank of module 02 with learned weights: `y = W ∗ x + b` per channel, then a nonlinearity. Weight sharing gives translation equivariance with few parameters.
- Layers compose from edges and textures to parts and objects. Pooling and strided convs give approximate invariance.
- Training in one page: cross-entropy loss, SGD or AdamW, data augmentation, batch norm, weight decay, schedule. `nn.Conv2d` and its shapes in NCHW.
- Why convnets beat hand-built features: features and classifier are optimized together on the task.

#### Receptive fields and feature pyramids
- Receptive field recursion: `r_out = r_in + (k − 1) · j_in` and `j_out = j_in · s`, with kernel `k`, stride `s` and cumulative jump `j`. Dilation multiplies `k − 1`. Effective receptive field is smaller and Gaussian-shaped.
- Stride and downsampling trade resolution for context and compute. Small objects need high-resolution features.
- Feature pyramids: a bottom-up backbone gives stages at strides 4, 8, 16, 32; FPN adds a top-down path with lateral connections so every scale has strong semantics.
- Why this matters downstream: detection heads attach to pyramid levels (module 05), segmentation decoders reuse them (module 06).
- Central equation: `r_out = r_in + (k − 1) · j_in,     j_out = j_in · s`
> Planned widget: **Receptive field visualizer.** Stack conv layers (kernel, stride, dilation) and watch one output unit's receptive field grow on the input grid, with the recursion values per layer.

#### ResNet and the modern CNN
- The degradation problem in deep plain nets, and the residual block `y = x + F(x)`: identity shortcut, gradient path, bottleneck block with 1×1, 3×3, 1×1 convs.
- ResNet as the default baseline and its descendants: ConvNeXt modernizes it with large kernels, LayerNorm, inverted bottlenecks and ViT-style training recipes.
- Efficient families for edge (depthwise separable convs, MobileNet-style) and the compute versus accuracy trade.
- Pretrained weights and why every project starts from them: `torchvision` and `timm` model zoos.
> Planned figure: **Residual block.** A plain block and a residual block side by side, with the gradient path through the shortcut highlighted.

#### Vision transformers
- Patchify: cut the image into `P × P` patches, flatten and linearly project to tokens, add position embeddings and a class token. A 224 px image with 16 px patches is 196 tokens.
- Self-attention: `softmax(Q Kᵀ / √d) V`. Cost is `O(N²)` in the token count `N`, so doubling image side quadruples tokens and roughly 16× attention cost. This drives windowed attention (Swin) and token merging.
- ViT versus CNN: weaker inductive bias, needs more data or pretraining, scales better, handles global context. Position embedding interpolation for new resolutions.
- Hybrids and hierarchical ViTs (Swin, ConvNeXt as the CNN counterpart) for dense tasks.
- Central equation: `Attention(Q, K, V) = softmax(Q Kᵀ / √d) V,   cost O(N²)`
> Planned figure: **Patchify.** An image cut into 16×16 patches that become a row of tokens, with the token count and attention matrix size shown for three input resolutions.

#### Self-supervised pretraining
- Labels are scarce, images are not. Pretext objectives that need no labels.
- Masked autoencoders (MAE): mask about 75 percent of patches, encode only the visible ones, reconstruct pixels. Cheap and scalable.
- Self-distillation: DINO matches a student to a momentum teacher on different crops, with centering and sharpening to avoid collapse. DINOv2 scales this with curated data; DINOv3 scales further and improves dense features.
- What you get: frozen features with strong kNN, linear and dense (segmentation, depth, correspondence) performance. Patch features as a per-pixel descriptor.
> Planned code: **Frozen DINOv2 features with a linear probe.** Load a pretrained DINOv2 ViT from torch.hub, extract CLS and patch features for a small labeled set, train a logistic regression, and visualize the first three PCA components of the patch features as an image.

#### CLIP and image-text embeddings
- Two encoders map images and captions to one space. Contrastive InfoNCE loss over a batch: maximize the diagonal of the similarity matrix, softmax across rows and columns, with a learned temperature.
- SigLIP replaces the softmax with a per-pair sigmoid loss, which removes the batch-wide normalization and scales more easily. SigLIP 2 adds more objectives and better dense features.
- Uses: zero-shot classification by text prompts, image retrieval, and the vision towers of many VLMs (module 09) and open-vocabulary detectors.
- Limits: weak counting, spatial relations and fine-grained attributes; prompt wording sensitivity; dataset bias.
> Planned figure: **Contrastive batch.** An image-text similarity matrix for a batch of 6 pairs, with the InfoNCE target diagonal and the sigmoid-loss positives and negatives marked.

#### Choosing and adapting a backbone
- A decision table: task (classify, detect, segment, retrieve), data size, latency target, hardware and license. Start from a strong pretrained model, not from scratch.
- Adaptation ladder: frozen features plus a linear head, partial fine-tuning, full fine-tuning, parameter-efficient (LoRA, adapters). Learning rate for backbone versus head, layer-wise decay.
- Resolution and augmentation choices, class imbalance, and evaluating on data that matches deployment.
- Typical defaults per case study: DINOv2 or SigLIP embeddings for SKU retrieval, a CNN or small ViT backbone for a detector, and a pose backbone for falls.
> Planned table: **Backbone chooser.** Rows are ResNet, ConvNeXt, ViT, Swin, DINOv2, CLIP or SigLIP; columns are strengths, data needs, dense-task quality, edge friendliness and typical use in the three case studies.

**Check yourself**
1. Three 3×3 convs with stride 1, 2, 1 in sequence: what is the receptive field of an output unit on the input? How does adding dilation 2 to the last change it?
2. A ViT with 16 px patches runs on 224 px input. You move to 448 px. How many tokens and how much attention cost do you get, and what are two ways to keep it affordable?
3. You have 500 labeled images of retail products. Compare frozen DINOv2 features plus a linear head against fine-tuning a ResNet, and say which you try first and why.

### 05 Detection and counting
`/course/05-detection-counting` · Part 2 · chips: YOLO, DETR / RT-DETR, NMS, mAP, density maps, open vocabulary
**Goal:** Turn an image into boxes with classes and scores, measure the result honestly, and count objects that are small and packed.
**Prerequisites:** 04 Learning to see
**Used in:** Shelf 02 Detecting dense, small products; Shelf 03 Recognizing the SKU; Fall 01 The problem, the metrics and the costs; Fall 02 People, poses and tracks; Fall 04 False alarms versus missed falls

#### The detection problem
- Output is a variable-size set of `(x1, y1, x2, y2, class, score)`. Box formats (xyxy, xywh, normalized) and the conversions that cause bugs.
- Intersection over union: `IoU = |A ∩ B| / |A ∪ B|`. Used to match predictions to ground truth, to suppress duplicates and as a regression loss (GIoU, DIoU, CIoU).
- Anchors, anchor-free centers and queries: the three ways a model enumerates candidates. Class imbalance between few objects and many background locations, and focal loss.
- Where it sits in the pipeline: backbone, neck (FPN), head, postprocess.

#### From two-stage to one-stage
- Faster R-CNN: region proposals from an RPN, then RoI pooling and a second-stage head. Accurate, slower.
- One-stage detectors predict boxes and classes densely in one pass. The YOLO family (YOLOv8, YOLO11, YOLO26) with decoupled heads, anchor-free assignment and task-aligned label assignment.
- YOLOv10 and YOLO26 move toward NMS-free end-to-end heads with one-to-one assignment at training. Trade-offs with the classic one-to-many training signal.
- Practical use: Ultralytics API for train, predict, export; model size variants (n, s, m, l, x) and the speed-accuracy curve.
> Planned code: **Fine-tune a YOLO model on a custom set.** Train a small Ultralytics YOLO model on a toy dataset in YOLO format, run prediction on a held-out image, and print boxes, scores and the confidence threshold used.

#### Non-maximum suppression
- Why dense detectors output many overlapping boxes per object.
- Greedy NMS: sort by score, keep the top box, drop all boxes with `IoU > τ` against it, repeat. Per-class versus class-agnostic. `torchvision.ops.nms` and `batched_nms`.
- Failure in crowds: a high `τ` keeps duplicates, a low `τ` deletes true neighbors. Soft-NMS, Weighted Boxes Fusion, and learned or end-to-end alternatives.
- Cost: NMS is sequential and hurts latency on edge runtimes, one reason to prefer NMS-free heads.
> Planned widget: **NMS and IoU playground.** Drag boxes, set IoU and score thresholds, step through greedy NMS and see which boxes survive and why.

#### DETR and set prediction
- DETR: backbone, transformer encoder-decoder and a fixed set of object queries. Each query outputs one box and class, or "no object".
- Hungarian matching assigns predictions to ground truth one-to-one on a cost of class probability plus L1 and GIoU box terms. The set loss then removes the need for NMS.
- Slow convergence and small-object weakness of the original, fixed by Deformable DETR (sparse multi-scale attention) and denoising training.
- Real-time variants: RT-DETR, D-FINE and RF-DETR, and when they compete with YOLO on speed and accuracy.
> Planned figure: **Set prediction with Hungarian matching.** A bipartite graph between 6 queries and 3 ground-truth boxes with the optimal assignment highlighted and unmatched queries sent to "no object".

#### Measuring detectors: precision, recall, mAP
- A prediction is TP if its class matches and IoU with an unmatched ground-truth box passes a threshold. Precision `TP / (TP + FP)` and recall `TP / (TP + FN)`.
- Sweep the confidence threshold to trace the PR curve. Average precision is the area under it (interpolation details differ by benchmark).
- COCO mAP@[.5:.95]: AP averaged over IoU thresholds 0.50 to 0.95 in steps of 0.05 and over classes. AP50, AP75 and size-split AP for small, medium, large objects. Max detections per image can cap counts.
- Choosing an operating point in production: pick the score threshold from the PR curve and cost, not the mAP. Calibration and per-class thresholds.
> Planned widget: **PR curve builder.** Slide the confidence threshold, see TP and FP change, and watch the precision-recall curve fill in with AP shown.

#### Small and dense objects
- Why small objects fail: few pixels after downsampling, weak features at coarse strides, IoU is very sensitive to a 1-pixel shift.
- Fixes: higher input resolution, a stride-4 or P2 head, more anchors or queries, copy-paste and mosaic augmentation.
- Sliced inference with SAHI: tile with overlap, detect per tile, shift boxes back, merge with NMS or box fusion. Seam duplicates and objects cut by tile borders.
- Crowded scenes such as SKU-110K: heavy overlap breaks standard NMS and ground-truth assumptions. See dense detection for shelves.
> Planned figure: **SAHI tiling.** A high-resolution shelf image with an overlapping tile grid, one object cut by a seam, and the merged result after box fusion.

#### Counting: detect-and-count versus density maps
- Detect-and-count: the count is the number of boxes above a threshold. Simple and auditable, but sensitive to the threshold and fails when objects are tiny or touching.
- Density maps: a network predicts `D(x)` such that `count = Σ D(x)`. Ground truth comes from Gaussians centered on point annotations. CSRNet as the classic dilated-conv model.
- Trade-offs: point labels are cheaper than boxes, density maps give no identities or sizes, and errors are fractional and spatially local. Count error metrics: MAE and RMSE.
- Use both: density as a cross-check on detector counts, and for regions where boxes are unreliable.

#### Open-vocabulary detection
- Detect classes named at inference time by text. Training aligns region features with text embeddings.
- Grounding DINO (text-conditioned DETR-style), OWL-ViT and OWLv2 (CLIP-based), YOLO-World and YOLOE (fast, YOLO-style).
- Strengths: no labeling for a first pass, new products or hazards on demand. Weaknesses: attribute and fine-grained names, counting, threshold tuning, speed. Use as auto-labelers to bootstrap a closed-set model.
- Where it leads: module 09 for VLMs and SKU recognition.
> Planned table: **Detector families compared.** Rows are Faster R-CNN, YOLO, DETR variants and open-vocabulary models; columns are NMS need, speed class, small-object handling, label cost and typical use.

**Check yourself**
1. Two boxes of the same product overlap with IoU 0.6 in a crowded shelf photo. What does greedy NMS at 0.5 do, and what are two ways to avoid losing the real second box?
2. A detector has mAP@[.5:.95] of 0.40 but your application counts objects at a fixed score threshold. Why can the count still be wrong, and what do you plot to choose the threshold?
3. For counting 200 tiny packed items per image, when would you prefer a density map over detect-and-count, and what do you lose?

### 06 Segmentation
`/course/06-segmentation` · Part 2 · chips: semantic / instance / panoptic, Mask R-CNN, SAM 2 / SAM 3
**Goal:** Label every pixel, separate instances, and use promptable foundation models to get masks with little or no training.
**Prerequisites:** 04 Learning to see, 05 Detection and counting
**Used in:** Food 02 Finding and naming the food

#### Three kinds of segmentation
- Semantic: one class per pixel, no instances. Instance: one mask per object, "things" only. Panoptic: both, with every pixel assigned a class and an instance ID, "stuff" and "things".
- Output formats: `H × W` label map, a list of binary masks, RLE and polygons. COCO mask encoding.
- Which to use: semantic for regions (plate, table, floor), instance for countable objects, panoptic for a full scene parse.
> Planned widget: **Prompt-to-mask sandbox.** Click positive and negative points on a toy image and watch a simulated promptable mask update; toggle semantic versus instance labels to see the same pixels grouped two ways.

#### Encoder-decoder networks
- FCN: replace the classifier with convs and upsample. Skip connections recover spatial detail.
- U-Net: symmetric encoder-decoder with concatenated skips. The workhorse for medical and small-data tasks.
- DeepLabv3+: atrous (dilated) convs, atrous spatial pyramid pooling for multi-scale context, and a light decoder.
- Practical choices: output stride, upsampling (bilinear versus transposed conv), backbone from module 04, class imbalance.
> Planned figure: **U-Net skeleton.** Encoder stages down, decoder stages up, with skip connections drawn and feature map sizes labeled.

#### Mask R-CNN and instance masks
- Faster R-CNN plus a mask branch: RoIAlign (no quantization) crops features per box, and a small FCN predicts a binary `28 × 28` mask per class.
- Detect first, segment second: mask quality depends on box quality, masks are low resolution, and crowded overlap is hard.
- Instance outputs in practice: `torchvision.models.detection.maskrcnn_resnet50_fpn`, YOLO segmentation heads with prototype masks.
- Postprocess: paste masks into the image, threshold, remove small components.

#### Query-based segmentation
- Mask2Former: object queries decode into mask embeddings, dot products with per-pixel embeddings give masks, and Hungarian matching trains them (as in DETR, module 05). One architecture for semantic, instance and panoptic.
- Masked attention restricts each query to its current mask region, which speeds convergence.
- When to use: panoptic or mixed tasks and when you want a single model across label types.
- Cost: heavier than YOLO-style heads. Distillation or promptable models cover many edge cases.

#### Losses and metrics
- Pixel cross-entropy and its imbalance problem. Dice loss `1 − 2 |A ∩ B| / (|A| + |B|)` and IoU loss for small foreground. Focal and boundary-aware variants.
- Metrics: pixel accuracy (misleading), mean IoU per class, Dice, boundary IoU. Instance AP on masks. Panoptic quality PQ = SQ × RQ (segmentation quality times recognition quality).
- Label noise and boundary ambiguity, and why a 1-pixel boundary error matters for small objects and for measurements.
- Confusion between "evaluate the mask" and "evaluate the measurement derived from it".
- Central equation: `Dice = 2 |A ∩ B| / (|A| + |B|),     IoU = |A ∩ B| / |A ∪ B|`

#### Segment Anything: SAM, SAM 2, SAM 3
- SAM: heavy ViT image encoder run once, light prompt encoder (points, boxes, masks) and a fast mask decoder that returns several candidate masks with scores. Trained on a very large mask dataset made with a data engine.
- SAM 2 adds video: a streaming memory of past frames and masks lets a prompt on one frame propagate through the clip. SAM 3 adds concept prompts: short noun phrases or image exemplars return all matching instances with IDs, in images and video.
- Lightweight variants for edge: MobileSAM and EfficientSAM.
- Using them well: prompt design (positive and negative points, boxes from a detector), automatic mask generation, class-agnostic output that still needs a label, and failure on thin structures, transparent items and fine boundaries.
- A common pipeline: detector or open-vocabulary model gives boxes, SAM gives masks, a classifier or VLM names them.
> Planned code: **Box-prompted masks with SAM.** Take detector boxes for a photo, pass them as box prompts to a SAM predictor, keep the highest-score mask per box and overlay them with their areas in pixels.

#### From masks to measurements
- Per-mask stats: area (`cv2.contourArea` or pixel sum), centroid, orientation, convex hull, bounding box. Cleaning with the morphology tools of module 02.
- Pixels to metric: with a known scale or a depth map and K (module 01), pixel area becomes physical area, and mask plus depth becomes volume. This is the core of food segmentation.
- Mask quality targets for each downstream use: counting tolerates sloppy boundaries, volume does not.
- Tracking masks over time with SAM 2 and associating them with detections.

**Check yourself**
1. A model labels all shelf pixels as "product" with 90 percent mIoU. Why can that still be useless for counting, and which segmentation type do you need?
2. Dice and IoU are monotonically related. Why do people still choose Dice as a loss, and which would you report?
3. You need food masks from a phone photo with no training data. Sketch a pipeline using SAM or SAM 3, and name where it will still fail.

### 07 Video, motion and pose
`/course/07-video-motion-pose` · Part 2 · chips: optical flow, ByteTrack, pose, action recognition
**Goal:** Add time: estimate motion, keep identities across frames, find body keypoints, and classify actions from sequences.
**Prerequisites:** 02 Classical vision, 05 Detection and counting
**Used in:** Fall 02 People, poses and tracks; Fall 03 From pose sequences to a fall decision

#### Optical flow
- Flow is the per-pixel 2D motion between frames. Brightness constancy `I(x + u, y + v, t + 1) = I(x, y, t)` linearizes to `Ix u + Iy v + It = 0`: one equation, two unknowns (the aperture problem again).
- Lucas-Kanade solves for `(u, v)` by least squares over a small window; pyramidal LK handles larger motion (`cv2.calcOpticalFlowPyrLK`). Farneback gives dense flow (`cv2.calcOpticalFlowFarneback`).
- Learned flow: RAFT builds an all-pairs correlation volume and refines flow with a recurrent update. CoTracker tracks arbitrary points over long clips.
- Uses and limits: motion cues, stabilization, background motion, occlusion, large displacement and lighting change.
- Central equation: `Ix u + Iy v + It = 0`
> Planned figure: **Flow field rendering.** A pair of frames, the sparse LK arrows and the dense flow color wheel image for the same motion.

#### Multi-object tracking
- Tracking-by-detection: detect each frame, then associate detections to tracks over time to keep identities.
- Motion model: a constant-velocity Kalman filter predicts the next box state `(cx, cy, a, h, vx, vy, va, vh)` and updates it with the detection. Camera motion compensation for moving cameras.
- Association: build a cost matrix from IoU (and optionally appearance distance), solve with the Hungarian algorithm (`scipy.optimize.linear_sum_assignment`), gate impossible matches.
- Track lifecycle: tentative, confirmed, lost and deleted. Birth and death thresholds, and re-identification after occlusion.
> Planned widget: **Tracker stepper.** Step frames of moving boxes; see Kalman predictions, the IoU cost matrix and the Hungarian assignments; toggle ByteTrack's low-score pass.

#### SORT, DeepSORT and ByteTrack
- SORT: Kalman plus IoU Hungarian. Fast, many ID switches in occlusion.
- DeepSORT adds an appearance embedding from a re-ID network and cascaded matching. Better identity, more compute.
- ByteTrack: a second association pass that matches leftover tracks to low-score detections instead of discarding them, which recovers occluded people. BoT-SORT and OC-SORT add camera motion compensation and observation-centric fixes.
- Practical use with a detector such as YOLO: tracker config, score thresholds, frame rate, and the dependence on detector quality.
> Planned code: **Track people with a detector and ByteTrack.** Run a YOLO detector on a video, hand detections to a ByteTrack tracker, draw boxes with track IDs and write per-track center trajectories to a CSV.

#### Tracking metrics
- MOTA combines misses, false positives and ID switches, and is dominated by detection quality. IDF1 measures identity consistency over the whole track.
- HOTA balances detection and association accuracy at multiple thresholds and is the current standard on many benchmarks.
- Which to report: IDF1 or HOTA when identity matters, as for fall events on one person. Always report with fixed detections to compare trackers fairly.
- Failure analysis: fragmentation, ID switches, and the time-to-reacquire after occlusion.

#### Human pose estimation
- Top-down: detect people, then estimate keypoints per crop. Bottom-up: detect all keypoints and group them (OpenPose). One-stage models such as YOLO pose predict boxes and keypoints together.
- Heatmap regression: predict one heatmap per joint, take the argmax with sub-pixel refinement. HRNet keeps high resolution throughout; ViTPose uses plain ViT backbones; RTMPose for real-time and edge.
- COCO keypoints (17) and the Object Keypoint Similarity: `OKS = Σ exp(−d_i² / (2 s² k_i²)) δ(v_i > 0) / Σ δ(v_i > 0)`, with scale `s` and per-joint constant `k_i`. Pose AP uses OKS thresholds like detection AP uses IoU.
- Failure modes: occlusion, unusual poses such as lying on the floor, low-resolution and low-light images. Confidence per keypoint and how to use it.
- 3D pose lifting in one line, and smoothing of 2D pose over time.
> Planned figure: **Heatmap pose.** A person crop with 17 keypoint heatmaps summarized, the argmax points and the skeleton overlay.

#### Temporal action recognition
- Clip classification with 3D convs and two-stream ideas: I3D, SlowFast (slow and fast pathways), and TSM (temporal shift for cheap 2D nets).
- Transformer video models and VideoMAE pretraining: masked autoencoding on spacetime patches.
- Skeleton-based action recognition: ST-GCN on a spatio-temporal graph of joints. Small, fast, privacy-friendly and robust to appearance. The route for fall detection (temporal classifier).
- Windows, strides and latency: how many frames, how much overlap, and the delay they add. Trade-offs between appearance clips and pose sequences.

#### Real-time video pipelines
- Stages and budgets: decode, resize, detect, track, pose, classify, post. Per-stage latency and the frame rate that keeps tracking stable.
- Tricks: run detection every N frames and track in between, batch across streams, lower resolution for far subjects, skip static frames.
- Engineering: decode with hardware (GStreamer, DeepStream), threads and queues, dropping frames under load, timestamps and sync.
- Path to module 11 for export and edge runtimes.
> Planned figure: **Pipeline budget.** A horizontal pipeline of stages with per-stage milliseconds and a bar showing the total against a 30 FPS frame budget.

**Check yourself**
1. Why does the brightness-constancy equation give one equation for two unknowns, and what does Lucas-Kanade assume to solve it? Where does that assumption break on a plain white wall?
2. In ByteTrack, what happens to a person whose detection score drops to 0.3 for three frames because of partial occlusion? Compare with SORT.
3. You track a person lying on the floor and the pose model returns low-confidence keypoints. List two signals you would still use for fall detection, and say what they depend on.

## Part 3: Frontier

### 08 Depth and 3D
`/course/08-depth-and-3d` · Part 3 · chips: monocular depth, metric depth, point clouds, NeRF, Gaussian splatting, feed-forward 3D
**Goal:** Recover 3D from images, from one view with a network to many views with neural scene representations, and know which outputs are metric.
**Prerequisites:** 01 Image formation, 03 Multi-view geometry, 04 Learning to see
**Used in:** Food 03 Metric scale: depth and reference objects; Food 04 From depth to volume

#### Depth from one image
- One image does not determine depth, so a network learns priors: familiar object sizes, occlusion order, texture gradients, the ground plane. Models: MiDaS, Depth Anything V2, Marigold (a diffusion prior).
- Three output types. Relative depth keeps only ordering. Affine-invariant depth is correct up to d ≈ s·d_true + t, often in disparity space. Metric depth is in meters.
- The scale-shift ambiguity: why training on mixed datasets forces scale-and-shift-invariant losses, and why the output of a relative model cannot be measured directly.
- Aligning a relative map to a few known depths by least squares, closed form for (s, t), and why you fit in the space the model predicts (disparity or depth).
- Failure modes: glass, mirrors, sky, thin structures, smeared depth edges, out-of-distribution scenes.
> Key equation: `d_metric ≈ s · d + t     (fit s, t by least squares on pixels with known depth)`
> Planned figure: **Relative, affine-invariant and metric depth side by side.** The same photo shown as three depth maps with a line plot of one scanline. The plot makes clear which transformations (monotone, scale and shift, none) each output type allows.

#### Making depth metric
- Metric models: ZoeDepth, Metric3D v2, UniDepth, Depth Pro, and the metric variants of Depth Anything 3. Some condition on or predict the camera intrinsics, because depth scale and focal length are entangled.
- Anchoring a relative map instead: a reference object of known size, sparse LiDAR or time-of-flight samples, a known table plane, or sparse SfM points. Fit (s, t) with RANSAC to resist bad anchors (see module 02).
- Why metric depth can still be wrong: training range, indoor versus outdoor bias, unusual lenses and crops.
- Error propagation: a 5% scale error becomes about 15% in volume. The food case study leans on this in food chapter 03.

#### Point clouds and meshes
- Back-projection with the intrinsics from module 01: X = Z · K⁻¹ [u, v, 1]ᵀ, so X = (u − cx) Z / fx and Y = (v − cy) Z / fy.
- Organized versus unorganized clouds, color attachment, voxel downsampling, normal estimation, statistical outlier removal in Open3D.
- Flying pixels at depth edges and how to mask them. Plane fitting with RANSAC, ICP for aligning clouds.
- Surfaces from points: Poisson reconstruction and TSDF fusion of many depth maps. Where meshes are worth it and where a height map is enough.
> Planned widget: **Depth-to-point-cloud viewer.** Adjust depth scale, shift and focal length; watch a depth map back-project into a rotatable point cloud and see wrong scale bend the geometry.
> Planned code: **Back-project a depth map in NumPy.** Build the pixel grid, apply the intrinsics inverse to get an N by 3 array, filter invalid pixels, and view it in Open3D. Then check the result against a known box size.

#### Neural radiance fields
- A coordinate MLP maps a 3D point and view direction to density and color, with positional encoding so it can fit fine detail. Rays are r(t) = o + t·d.
- Volume rendering: sample points along each ray, compute transmittance Tᵢ = exp(−Σⱼ<ᵢ σⱼ δⱼ) and sum weighted colors. Training minimizes photometric error against posed images.
- Practical setup: COLMAP poses, hours of training for the original recipe, minutes with Instant-NGP style hash grids.
- Limits: needs many posed views, static scenes, floaters, noisy extracted geometry, slow rendering for the original method.
> Key equation: `C = Σᵢ Tᵢ (1 − exp(−σᵢ δᵢ)) cᵢ,   Tᵢ = exp(−Σⱼ<ᵢ σⱼ δⱼ)`

#### 3D Gaussian Splatting
- The scene is millions of anisotropic 3D Gaussians, each with a mean, a covariance (scale and rotation), an opacity and view-dependent color.
- Rendering is rasterization, not ray marching: project each Gaussian to a 2D ellipse, sort per tile by depth, alpha blend front to back. It is the same compositing idea as the NeRF sum, made fast.
- Training: initialize from the COLMAP sparse points, optimize all parameters with a photometric loss, then densify and prune Gaussians adaptively.
- Compared with NeRF: real-time rendering and fast training, larger storage, and surfaces that are harder to extract. Why it is a view-synthesis tool first and a measuring tool second.
> Planned figure: **From 3D Gaussians to pixels.** Diagram of one Gaussian projected to a screen-space ellipse, then a column of overlapping ellipses sorted by depth and blended into one pixel color.

#### Feed-forward 3D: DUSt3R, MASt3R and VGGT
- DUSt3R takes two images and outputs a pointmap: a 3D point per pixel in a shared frame, with no known intrinsics or poses. Global alignment merges more than two views.
- MASt3R adds dense local features for matching on top of pointmaps, which improves correspondences and SfM-style pipelines.
- VGGT predicts camera parameters, depth, pointmaps and tracks for many views in one forward pass. Depth Anything 3 targets any-view depth and pose, with metric variants.
- Compared with COLMAP: no iterative bundle adjustment, tolerant of few views and low texture, but memory grows with view count and scale is often not metric. Output as initialization for splatting.

#### Choosing a 3D method
- Decide by input (one image, a few images, a video, a sensor), required output (depth, cloud, mesh, novel views) and whether you need real units.
- Rules of thumb: one phone photo and need grams means metric monocular depth plus a plane or reference object; many photos and need photoreal views means splatting; few unposed views means a feed-forward model.
- Cost to run: latency, memory, training time. Cost to trust: what check you can run on the scale.
> Planned table: **Choosing a 3D method.** Rows: monocular relative depth, monocular metric depth, RGB-D, COLMAP plus NeRF, COLMAP plus 3D Gaussian Splatting, DUSt3R and MASt3R, VGGT. Columns: input, output, metric or not, speed.

**Check yourself**
1. A relative depth model gives disparity values on a plate scene. You know the table plane is flat and a card of known size lies on it. How would you recover metric depth, and which values would you fit?
2. Your back-projected point cloud looks correct but too narrow. Which intrinsic is probably wrong, and how does that differ from a wrong depth scale?
3. When would you choose Gaussian splatting over a feed-forward model like VGGT, and when the reverse?

### 09 Vision-language models
`/course/09-vision-language-models` · Part 3 · chips: encoder to LLM, grounding, OCR-free, zero-shot vs fine-tune
**Goal:** See how a vision encoder is wired into an LLM, what VLMs do well and badly, and when to prompt, fine-tune or train a classic model instead.
**Prerequisites:** 04 Learning to see, 05 Detection and counting
**Used in:** Shelf 03 Recognizing the SKU; Food 02 Finding and naming the food

#### Wiring an encoder to an LLM
- The standard recipe: a ViT encoder (CLIP, SigLIP, SigLIP 2) produces patch embeddings, a projector maps them into the LLM embedding space, and the LLM reads them as tokens next to text.
- Projector choices: a small MLP (LLaVA), a Q-Former with learned queries (BLIP-2), cross-attention layers (Flamingo). Examples to name: LLaVA-OneVision, Qwen2.5-VL, Qwen3-VL, InternVL, PaliGemma 2.
- Visual token count: N = (H/p)(W/p) per tile, reduced by token merging or pixel shuffle. Dynamic tiling splits a large image into tiles plus a thumbnail, so high resolution costs more tokens.
- What tokens cost: context share, prefill compute, latency and memory. Why a 4K photo is not free.
> Key equation: `N_visual = tiles × (H/p) × (W/p) / m²     (p = patch size, m = merge factor)`
> Planned widget: **Visual token budget calculator.** Pick resolution, patch size, tiling and token merging; see visual token count, context share and a rough prefill cost.

#### Training stages
- Stage 1, alignment: freeze the encoder and the LLM, train the projector on image-caption pairs.
- Stage 2, instruction tuning: unfreeze the LLM (often with LoRA), train on conversations, VQA, OCR, grounding and reasoning data, much of it generated with LLMs.
- Later stages: higher-resolution continuation, video, preference tuning. What each stage changes and what data mix shapes the behavior.
- Smaller encoder-decoder models such as Florence-2 and PaliGemma 2 use task prefixes and are easier to fine-tune.

#### Grounding and pointing
- Grounding as text: the model emits a box as numbers or special location tokens, or a point (Molmo). Parsing and coordinate conventions (normalized versus absolute pixels) are common bug sources.
- Referring expressions and phrase grounding: from a phrase to boxes. Contrast with detectors like Grounding DINO that have a dedicated box head.
- Pointing as a counting aid: ask for one point per instance and count the points. Where this beats asking for a number, and where it still misses.
- Scoring grounding with IoU and point-in-mask tests, see module 05.

#### OCR-free reading
- Donut and its successors read documents straight from pixels, with no separate OCR engine. Modern VLMs inherit the skill from OCR-heavy instruction data.
- Tiling matters: text height after resizing decides whether a label is legible. Nutrition labels, price tags and receipts as examples.
- Hybrid option: a classic OCR engine for transcription plus an LLM for structure. When it wins (small text, strict accuracy).

#### Zero-shot, few-shot or fine-tune
- The ladder: prompt zero-shot, add few-shot examples, fine-tune with LoRA, or distill into a classic detector or classifier.
- Decision inputs: labeled data available, cost and latency per image, privacy and on-device needs, how stable the task is, how bad an error is.
- Distillation: use the VLM to label a large unlabeled set, review a sample, train a YOLO-family or RT-DETR model that runs at the edge. Connects to model-assisted labeling in module 11.
- Open-vocabulary detectors (Grounding DINO, OWLv2, YOLO-World) as a middle option.
> Planned table: **Prompt, fine-tune or distill.** Rows: zero-shot prompt, few-shot prompt, LoRA fine-tune, distill into a detector, open-vocabulary detector. Columns: labeled data needed, latency, cost per image, runs on device, main risk.

#### Failure modes
- Hallucinated objects: the model names things that are not there. POPE measures it. Prompts that suggest an answer raise the rate.
- Counting: accuracy falls past a handful of items and with clutter.
- Spatial relations: left and right, behind, which is bigger. Small text and small objects after downsampling.
- Other: inconsistent answers across prompt phrasing, no calibrated confidence, format drift. Mitigations: constrained output, higher resolution, ask for points, verify with a detector.

#### Evaluating a VLM on your task
- Build a task-specific eval set from real images, with slices (lighting, device, rare cases). Public benchmarks do not predict your task.
- Structured outputs: request JSON against a schema, validate it, count parse failures as errors.
- Metrics by output type: exact match or F1 for labels, MAE for counts, IoU for boxes. Run repeats to see variance, and compare against a simple non-VLM baseline.
- Report cost and latency next to accuracy.
> Planned code: **Score a VLM on a task eval set.** Loop over images, request schema-constrained JSON, validate with a parser, compute per-field accuracy, count MAE and parse-failure rate, and write a per-slice table.

**Check yourself**
1. Your app sends 12-megapixel photos to a VLM and latency is too high. Which levers cut visual tokens, and which of them hurt reading small text?
2. You need to count cans on shelves at 30 FPS on a device. Walk through the prompt, fine-tune and distill options and pick one with reasons.
3. A VLM scores well on a public benchmark but misses a third of the items on your food photos. What would you add to the eval set to find out why?

### 10 Generative vision and world models
`/course/10-generative-world-models` · Part 3 · chips: diffusion, flow matching, video generation, world models
**Goal:** A research-flavored tour of how image and video generators work, and what a world model is when a model predicts how a scene evolves.
**Prerequisites:** 04 Learning to see
**Used in:** Shelf 03 Recognizing the SKU

#### Diffusion in one picture
- Forward process: add Gaussian noise on a schedule so x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε with ε ~ N(0, I). At large t the sample is pure noise.
- The network learns to predict the noise, ε_θ(x_t, t), with a simple regression loss. Sampling runs the process backward step by step (DDPM) or with fewer deterministic steps (DDIM).
- Latent diffusion (Stable Diffusion): a VAE compresses the image, diffusion runs in the smaller latent space, which makes high resolution affordable.
- Other targets exist (x₀, velocity); they are reparameterizations of the same idea.
> Key equation: `x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε,    loss = ‖ε − ε_θ(x_t, t)‖²`
> Planned widget: **Denoising stepper.** Slide through diffusion timesteps on a 2D toy distribution and watch samples move from noise to data.

#### Flow matching and diffusion transformers
- Flow matching and rectified flow: define a straight path between noise and data and train the network to predict the velocity along it. Sampling integrates an ODE, often in fewer steps.
- DiT: replace the U-Net with a transformer over latent patches. It scales predictably with model size and data.
- Stable Diffusion 3 and FLUX.1 are examples of recent image generators built from these parts.
- Why this matters for a vision engineer: same patch-token machinery as ViT, and the same hardware tradeoffs.

#### Conditioning and control
- Text conditioning through a text encoder and cross-attention. Image conditioning for img2img, inpainting and outpainting.
- Classifier-free guidance mixes conditional and unconditional predictions, ε̂ = ε_∅ + w (ε_c − ε_∅). Higher w follows the prompt more and reduces diversity.
- ControlNet adds a trainable copy of the encoder that reads a control image (edges, depth, pose, segmentation) so layout stays fixed.
- Personalization with LoRA or other small adapters.
> Key equation: `ε̂ = ε_∅ + w (ε_c − ε_∅)`

#### Video generation
- Add a time axis: a spatiotemporal latent from a 3D VAE, attention across frames, a DiT over space-time patches.
- Examples to name generically and by name: Sora, Veo and open models such as Wan and HunyuanVideo.
- Hard parts: temporal consistency, physical plausibility, long clips, camera control, compute.
- Evaluation is weak. Visual quality metrics miss physics errors, so human review remains common.

#### Generative models as data engines
- Use generators to create rare cases (an unusual fall, a cluttered shelf) and background variety for training.
- Keep labels exact: ControlNet from depth or segmentation maps, inpainting with a known mask, composition with rendered objects.
- Risks: domain gap, artifacts the detector latches onto, narrow diversity, leakage of test content. Always evaluate on real data only.
- Compare with classical augmentation and with simulators in module 11.

#### Predictive world models
- Working definition: a model that predicts how a scene changes, possibly given an action. Treat the term as broad and the evidence as uneven, since many results are demos, not benchmarks.
- V-JEPA 2: predicts in a learned latent space instead of pixels, pretrained on video, and used for understanding and for planning in robotics.
- Genie 2 and Genie 3: generated interactive environments you can steer. NVIDIA Cosmos: world foundation models for physical AI. DreamerV3: a learned latent model used for reinforcement learning.
- Pixel prediction versus latent prediction: fidelity and cost against what the model is forced to represent.
- Questions to ask of any claim: is it action-conditioned, how long is the rollout, is it tested against held-out physics or just judged by eye.
> Planned figure: **Pixel versus latent prediction.** Two diagrams of the same video context: one decodes future frames, one predicts the next latent state. Callouts mark what each forces the model to represent and what each costs.

#### Open problems
- Physical consistency and object permanence over long horizons.
- Action control and causal accuracy: does the model respond correctly to what an agent does.
- Measuring world models: metrics that test physics, not looks.
- Compute and data cost; provenance and detection of generated media; using generative priors for 3D and perception tasks.

**Check yourself**
1. Given the forward formula, what does the network see at t near 0 compared with t near the end, and why does that make a single network handle both?
2. A teammate wants to train a fall detector on generated videos. What would you check before trusting the result, and what test set would you use?
3. What is the difference between a video generator and a world model? Name one test that would separate them.

### 11 Shipping vision
`/course/11-shipping-vision` · Part 3 · chips: data, labeling, evaluation, edge, quantization, TensorRT
**Goal:** Get a model from notebook to device and keep it working: data, labels, evaluation, deployment and monitoring.
**Prerequisites:** 05 Detection and counting, 06 Segmentation
**Used in:** Shelf 01 The problem and the data; Shelf 06 Shipping the shelf counter; Fall 05 Privacy and edge deployment; Food 05 From volume to grams, and evaluation

#### Data first: collection and labeling
- Collect from the deployment distribution: devices, lighting, sites, rare cases. A small real set beats a large mismatched one.
- Labeling spec as a product: class definitions, edge cases, occlusion and truncation rules, box tightness, a reference gallery. Ambiguous specs cap accuracy.
- Tools: CVAT, Label Studio, FiftyOne for curation. Inter-annotator agreement, review passes, label noise audits.
- Choose the label type by the decision: box, mask, point, keypoints or a count.

#### Active learning and model-assisted labeling
- Loop: train, predict on unlabeled data, pick the most useful images, label them, retrain.
- Selection signals: low confidence, disagreement between models, embedding diversity, known failure slices.
- Model-assisted labeling: pre-annotate with a detector, SAM family or a VLM, then correct. Faster than drawing from scratch, with a risk of annotator bias toward the model.

#### Synthetic data and augmentation
- Augmentations that match real variation: color, blur, scale, crop, copy-paste. Ones that break the label geometry (flip for text, crop that cuts counts).
- Rendered and generated data, see module 10: when it fills gaps, and the domain gap that forces real validation.
- Mix ratios and ablations: measure synthetic data on a real validation set.

#### Evaluation that predicts production
- Split by site, camera and time, not by random image. Random splits leak near-duplicate frames and overstate accuracy.
- Metrics tied to the decision: mAP for detection, count error for counting, recall at a fixed false-alarm rate for alarms. Slice reports by device, lighting and class.
- Calibration and thresholds, hard-negative sets, and a frozen golden set for regression checks.

#### Export and runtimes
- Export from PyTorch to ONNX, with dynamic axes and opset choices. Checking numerical parity against the PyTorch model.
- Runtimes by target: ONNX Runtime (portable), TensorRT (NVIDIA GPUs and Jetson), OpenVINO (Intel), Core ML (Apple), LiteRT (formerly TensorFlow Lite, mobile), ExecuTorch.
- Pitfalls: unsupported ops, NMS and pre/post-processing placement, dynamic shapes, version mismatches.
> Planned table: **Runtimes by target.** Rows: ONNX Runtime, TensorRT, OpenVINO, Core ML, LiteRT, ExecuTorch. Columns: hardware, model format, quantization support, typical use.
> Planned code: **Export to ONNX and check parity.** Export a detector with torch.onnx.export, run both models on the same batch, compare outputs, and time ONNX Runtime on CPU and GPU.
> Planned code: **C++ deployment note: TensorRT engine inference loop.** Deserialize a plan file, create an execution context, allocate device buffers, copy a preprocessed frame, enqueue on a CUDA stream, read back results, and reuse buffers across frames.

#### Quantization and speed
- Why it helps: lower precision shrinks memory traffic and uses faster integer units. Many vision models are memory-bound, so bytes moved matter as much as FLOPs.
- INT8 post-training quantization needs a calibration set. QAT inserts fake-quantization during training and recovers accuracy where PTQ loses it. Typical sensitive layers: detection heads, attention.
- FP16 and BF16 first, INT8 next. Always re-evaluate on your golden set, not just overall mAP.
- Speed work beyond quantization: smaller input resolution, pruning, distillation, batching, pipelining pre/post-processing.
- For the memory hierarchy, roofline reasoning and writing your own kernels (CUDA, Triton), see [From SISD to Silicon](../hpc-course/), the sibling course.

#### Edge hardware
- Targets: NVIDIA Jetson Orin with DeepStream, phone NPUs, Hailo accelerators, x86 CPUs with OpenVINO.
- Budgets: latency, power, memory, thermals, and a real camera pipeline (decode, resize, color convert).
- Estimate before you buy: model FLOPs and bytes against device throughput and bandwidth, then measure on the real device.
> Planned widget: **Deployment budget calculator.** Pick model size, input resolution, precision and device; see estimated latency, FPS and memory against a target.

#### Monitoring and drift
- What to log: input statistics, confidence histograms, class frequencies, latency, rejects.
- Drift types: camera or lighting change, new products or foods, seasonal shifts. Detect with embedding distance and score distribution shifts.
- Human review of a sampled slice, feedback into the labeling loop, versioned models, canary releases and rollback.

**Check yourself**
1. A detector scores 0.9 mAP on a random split and 0.6 on a split by store. What happened, and what would you change in your data pipeline?
2. INT8 PTQ drops accuracy on small objects only. What would you try, in order, before moving to QAT?
3. List three signals you would log from a deployed fall-detection camera that do not need new labels, and what each would warn you about.

## Case study 1: Shelf product counting

Overview route `/deep/shelf`. Count every facing on a shelf photo, name each SKU, map the boxes onto the shelf plane, and compare the result with the planogram. Dense small objects, open-vocabulary and embedding-based recognition, and a homography do most of the work.

### 01 The problem and the data
`/deep/shelf/01-problem-and-data` · chips: facings, SKUs, capture, label spec, SKU-110K
**Goal:** Define exactly what gets counted, how images are captured, and what a good label looks like.
**Builds on:** 00 The map, 11 Shipping vision

#### What the retailer wants to know
- Three different counts: facings (visible fronts of a product), SKUs (distinct products) and gaps (empty shelf space). A request for "how many products" must be pinned to one of them.
- Questions the business actually asks: on-shelf availability, share of shelf against a competitor, planogram compliance, price-tag presence. Each maps to a different output and tolerance.
- Why facings are not units: depth hides stock behind the front item, so the counter reports facings and gaps, not inventory. State this limit to the customer up front.
- Turn the ask into a spec: the output record (bay, row, slot, SKU, facing count, confidence), the accuracy target per bay, and the turnaround time. Task framing from module 00.

#### Capture: phone photos versus fixed cameras
- Phone photos by a field rep: cheap, flexible, high resolution, but variable angle, glare, motion blur and partial bays. Needs capture guidance in the app (framing overlay, blur check, retake prompt).
- Fixed shelf cameras: consistent viewpoint, so a calibrated homography and a per-bay model work, but cost, installation and low coverage per camera limit it.
- Pixels per product is the key quantity: a facing should be at least tens of pixels wide after any resize. Relate to the pinhole and sampling story in module 01.
- Failure modes to plan for: specular glare on shrink wrap, shoppers in frame, lens distortion at wide angles, lighting flicker, price-tag strips that block the product edge.

#### The label spec
- One box per facing, tight on the visible product front, plus a SKU id from the catalog. Write the spec before labeling and test it on 50 images with two annotators.
- Occlusion rules: label a facing if at least some fraction (say half) of its front is visible; mark truncated or occluded flags instead of dropping boxes. Decide how to treat items behind a shopper or a price tag.
- Price tags, shelf talkers and empty pegs: separate classes or ignore regions. A consistent rule matters more than the particular rule.
- Labeling workflow and QA with CVAT or Label Studio, pre-labels from a trained detector, inter-annotator agreement measured as box IoU and SKU agreement. Labeling practice from module 11.
> Planned table: **Label spec checklist.** A one-page table of the rules: box tightness, occlusion threshold, tag handling, SKU id source, unknown-product class, truncation flags. Each row shows a good and a bad example crop.

#### Datasets and data volume
- SKU-110K as the public benchmark for dense retail detection: class-agnostic boxes, very crowded images. Good for pretraining the box head, silent on SKU identity.
- What it does not give you: your stores, your lighting, your packaging, your SKU labels. Plan an in-domain set and hold out whole stores, not random images, for the test split.
- Data volume rules of thumb: how many images per store type, how many facings per SKU for a closed-set classifier versus a few gallery images per SKU for retrieval (see shelf chapter 03).
- Active learning loop: run the detector on new photos, review disagreements and low-confidence boxes in FiftyOne, label those first.

#### The pipeline at a glance
- Four stages: detect facings (shelf chapter 02), recognize the SKU (shelf chapter 03), rectify to the shelf plane (shelf chapter 04), compare with the planogram (shelf chapter 05).
- Where each stage can fail and how errors compound: a missed box becomes a false gap, a wrong SKU becomes a false misplacement, a bad homography shifts every slot.
- The interface between stages: boxes with scores, SKU candidates with similarity, a 3x3 matrix, a row and slot grid. Keep each stage independently testable.
> Planned figure: **Pipeline diagram.** The four stages of the shelf counter (detect, recognize, rectify, compare) as a flow, with the data passed between stages and the typical failure under each box.

**Check yourself**
1. A customer asks for "how many bottles are on the shelf". Which of facings, SKUs or gaps can you deliver from one photo, and which can you not?
2. Why should the test split hold out whole stores rather than random images?
3. Your occlusion rule says label a facing if half is visible. What happens to the count and to the box IoU when annotators disagree on that threshold?

### 02 Detecting dense, small products
`/deep/shelf/02-dense-detection` · chips: tiling, NMS, SKU-110K, density maps, MAE
**Goal:** Find every product facing in a high-resolution shelf photo where objects are small, packed and similar.
**Builds on:** 05 Detection and counting
**Used in:** Shelf 05 Planogram compliance

#### Why shelves are hard for detectors
- Hundreds of near-identical, touching boxes per image, many only a few percent of the image width. Standard anchors, strides and training sizes assume fewer, larger objects. See the detection pipeline in module 05.
- Small objects lose detail at the stride of the coarsest feature level; a 640 px resize can shrink a facing to a handful of pixels.
- Repeated structure confuses localization: a box that straddles two neighbours scores well. Boxes also differ little between classes, so class-agnostic localization is the real task.

#### Resolution and tiling
- Run at native resolution by slicing into overlapping tiles, as in SAHI sliced inference. Tile size sets object scale; overlap must exceed the largest facing so each object appears whole in at least one tile.
- Seam merging: map tile boxes back to image coordinates, then merge duplicates in the overlap with NMS or weighted box fusion. Drop boxes cut by the tile border unless they are whole in another tile.
- Cost: number of tiles grows with the area times the overlap factor, so latency scales linearly with tiles. Also run one full-image pass at low resolution for large facings.
- Train with the same tiling so the scale distribution matches inference.
> Planned widget: **Tiling planner.** Set image size, tile size and overlap. The widget draws the tile grid over a sample shelf, highlights objects cut by seams, and reports tile count and relative compute cost.

#### Crowded-scene NMS
- Greedy NMS with IoU > τ suppresses true neighbours when boxes overlap legitimately. Lowering the threshold trades missed counts for duplicates; this is the main failure on shelves.
- Remedies: Soft-NMS score decay, a higher IoU threshold with a stronger box-quality score, learned duplicate removal, or end-to-end detectors such as DETR variants, YOLOv10 and YOLO26 that skip NMS.
- Check by plotting predicted count against ground truth count as density rises; the error curve shows where NMS breaks.
- Duplicate-removal across tile seams is a second NMS problem with different statistics.

#### Choosing and training the detector
- Candidates: the YOLO family (YOLO11, YOLO26), RT-DETR, D-FINE, RF-DETR. Compare on small-object recall at your resolution and latency on the target device, not on COCO alone.
- Pretrain on SKU-110K, then fine-tune on in-domain photos. Single class "facing" for the detector; SKU identity belongs to shelf chapter 03.
- Training choices: large input size or tiles, mosaic and scale augmentation, raising the max detections per image, anchor or stride settings for small boxes.
- Threshold selection on a validation set of stores, tuned for count error rather than mAP.

#### Density maps as a cross-check
- Regress a density map whose integral is the count, as in CSRNet: count = Σ D(x, y), with ground truth made by placing Gaussians on box centres.
- Use it as a sanity check, not a primary output: if the detector count and density count disagree by more than a tolerance, flag the photo for review.
- Density maps handle heavy occlusion but give no boxes, so they cannot feed recognition or geometry.

#### Evaluating counts
- Detection metrics (precision, recall, mAP) are not the business metric. Report count MAE and signed bias per bay, and the share of bays within an error tolerance.
- Per-bay accuracy against the tolerance the customer agreed in shelf chapter 01; break down by crowding level, store, and capture type.
- Error analysis workflow: sort bays by count error, view in FiftyOne, label the cause (seam, NMS, glare, tag, occlusion).
> Equation: `count MAE = (1/N) Σ |ĉᵢ − cᵢ| over bays i = 1..N`

**Check yourself**
1. Your overlap is smaller than the largest facing. What error appears at tile seams and how would you detect it in the data?
2. Detector count is 112 and the density-map count is 140. List three causes and what you would inspect first.
3. Why might mAP improve while per-bay count MAE gets worse after you raise the NMS IoU threshold?

### 03 Recognizing the SKU
`/deep/shelf/03-sku-recognition` · chips: embeddings, retrieval, open vocabulary, VLMs, fine-grained
**Goal:** Name the SKU for each detected facing, including products the model has never been trained on.
**Builds on:** 04 Learning to see, 05 Detection and counting, 09 Vision-language models, 10 Generative vision and world models
**Used in:** Shelf 05 Planogram compliance

#### Closed-set classification and its limits
- A classifier head over N SKUs is simple and accurate when the catalog is fixed, using a backbone from module 04.
- Limits: every new product needs data and retraining, unknown items get forced into a known class, and thousands of long-tail classes have few examples each.
- Softmax confidence is a weak unknown detector; mention calibration and why a threshold on it is brittle.

#### Embedding retrieval against a product gallery
- Crop each facing, embed with a self-supervised or vision-language backbone (DINOv2, SigLIP 2, CLIP), and match to a gallery of reference embeddings by cosine similarity s = (q · g) / (‖q‖ ‖g‖).
- Top-k retrieval with a vote over gallery images per SKU; an unknown threshold on the best score and a margin over the second best.
- Gallery design: several images per SKU (front, angled, store lighting), crop style matching the detector crops, a vector index (flat or approximate) with its recall tradeoff.
- Fine-tune the embedding with a metric-learning loss (triplet or contrastive) on shelf crops when off-the-shelf features confuse similar packs.
> Equation: `cos(q, g) = (q · g) / (‖q‖ ‖g‖)`
> Planned widget: **Embedding retrieval demo.** A 2D projection of a product gallery. Drag a query point, see its top-k neighbours with scores, and move the unknown threshold to watch matches turn into "unknown".

#### Open-vocabulary detectors and VLMs as recognizers
- Open-vocabulary detectors (Grounding DINO, OWLv2, YOLO-World, YOLOE) take text or image prompts, useful for cold-start catalogs and for category-level labels. See module 05 and module 09.
- VLMs (Qwen3-VL, InternVL, frontier proprietary VLMs) as a verifier for low-margin cases: ask which of the top-k candidates matches. Costly and slow, so route only ambiguous crops.
- Weaknesses: small text, size variants, hallucinated brand names. Treat VLM output as one vote, and log disagreements with retrieval.

#### Adding a new product
- No retraining: capture a handful of images, embed, add to the gallery, check against neighbours for conflicts, and release a new gallery version.
- Validation gate: leave-one-out retrieval on the gallery, plus a test photo set containing the new SKU, before the gallery reaches stores.
- Operational flow for the catalog team: barcode or product id is the key, with image sourcing and review.

#### Synthetic data for new and rare SKUs
- Copy-paste packshots onto real shelf backgrounds for detector and embedding training (module 11 augmentation).
- Generative inpainting and image-to-image variation for packaging, lighting and angle variety (module 10), with the risk that pack art drifts.
- The domain gap between synthetic and real crops, and how to measure it.
- Rule: synthetic data may train, only real store photos validate.

#### Fine-grained confusions
- Same brand, different flavour, size or variant: differences live in a small text region or a colour band. Report a confusion matrix at the group level and at the SKU level.
- Remedies: higher-resolution crops, a second-stage fine-grained classifier per confusable group, OCR on the label text, colour or size cues, and shelf context from the planogram (shelf chapter 05).
- Return a candidate set rather than a single SKU when the margin is small, and let the planogram stage resolve it.
> Planned table: **Confusion triage.** A table of common confusion types (flavour, size, regional pack, seasonal print) with the signal that separates them and the fix.

**Check yourself**
1. A new flavour launches next week with a pack nearly identical to an existing one. What is the process, from gallery entry to release gate?
2. How do you pick the unknown threshold and the margin, and which data do you need to set them?
3. When is a VLM verifier worth its cost, and how do you decide which crops to send?

### 04 Shelf geometry with a homography
`/deep/shelf/04-shelf-geometry` · chips: homography, DLT, RANSAC, rectification, stitching
**Goal:** Map detections onto the shelf plane so positions become shelf rows and slots.
**Builds on:** 01 Image formation, 02 Classical vision
**Used in:** Shelf 05 Planogram compliance

#### The shelf is a plane
- The shelf front is close to planar, so image points relate to plane points by a 3x3 homography x′ ≃ H x in homogeneous coordinates. Background from module 01.
- What breaks the assumption: bulging products, depth between rows, and strong lens distortion. Undistort first when the lens is wide.
- What the plane buys: positions in shelf units (centimetres or normalized bay coordinates), comparable across photos and cameras.
> Equation: `x′ ≃ H x,   H = 3×3, 8 degrees of freedom`

#### Finding shelf edges
- Classical route: Canny edges, Hough lines or LSD line segments, then cluster into near-horizontal shelf edges and near-vertical bay dividers (module 02).
- Learned route: detect shelf-edge and bay-corner keypoints or segment the shelf strip; combine with box rows as a cue.
- Failure modes: price-tag strips producing double lines, product edges, reflections, and bays cropped by the photo.

#### Rectifying with a homography
- Four bay corners, or the intersections of fitted edge lines, give the correspondence set. Estimate H by DLT, using cv2.findHomography, with RANSAC when the points are noisy. See module 02.
- Choose the target rectangle from the planogram bay size so the rectified aspect ratio is physical. Warp the image with cv2.warpPerspective and map box centres with cv2.perspectiveTransform.
- Check quality: reprojection error on the corners, and a sanity check that rectified shelf edges are horizontal.
> Planned widget: **Shelf rectifier.** Drag the four bay corners on a skewed shelf photo. Detections snap into rectified rows in a second panel, with the reprojection residual shown.
> Planned code: **cv2.findHomography on four bay corners.** Python example: take four clicked corners, build the target rectangle, call findHomography and warpPerspective, then map detection box centres with perspectiveTransform.

#### From boxes to rows and slots
- Cluster rectified box centres by y into rows, by 1D clustering or by assigning to detected shelf edges. Then sort by x within each row.
- Slots: map each box to a planogram slot by its x position and width. Stacked facings and tall products need an explicit rule.
- Failure modes: boxes straddling two rows, partial rows at the top of the photo, and uneven spacing from gaps.

#### Multiple photos of one bay
- Long bays need several photos. Match features (SIFT, ORB, or learned matchers such as LightGlue) between overlapping views, estimate H, and stitch in rectified coordinates. See module 02.
- Count de-duplication across photos: merge boxes whose rectified positions and SKUs agree, so overlap regions are not counted twice.
- Repetitive shelf texture produces wrong matches; rely on RANSAC and on shelf edges as constraints.

**Check yourself**
1. Why does a homography suffice for a shelf front but not for a whole aisle photographed from a corner?
2. You rectify with four clicked corners that are each off by 10 pixels. Which slot positions suffer most, and how would you detect the problem?
3. Two photos of one bay overlap by 20 percent. How do you avoid double-counting the facings in the overlap?

### 05 Planogram compliance
`/deep/shelf/05-planogram-compliance` · chips: planogram, alignment, out-of-stock, share of shelf, confidence
**Goal:** Compare the observed shelf with the planogram and report gaps, misplacements and share of shelf.
**Builds on:** Shelf 02 Dense detection, Shelf 03 SKU recognition, Shelf 04 Shelf geometry

#### What a planogram encodes
- A per-bay layout: rows, ordered slots, SKU per slot, facing count per SKU, and often shelf height and product dimensions. Source formats vary, so plan an import step.
- The planogram is a prior as well as a target: it constrains which SKUs are plausible in a slot, feeding back into shelf chapter 03.
- Versioning: a planogram applies to a store and a date range; compare to the right version.

#### Matching observed to planned layout
- Per row, align the observed SKU sequence with the planned sequence like a string edit distance: match, substitute (wrong product), insert (extra product), delete (missing product).
- Use dynamic programming with substitution cost from embedding similarity and gap cost from facing width, so alignment is robust to a few wrong SKU calls.
- Output labels per slot: correct, misplaced, missing, extra, unknown. Handle shifted rows so one gap does not mark every later slot wrong.
- Fall back to a candidate set when recognition margin is low (shelf chapter 03).
> Equation: `D[i][j] = min( D[i−1][j−1] + sub(oᵢ, pⱼ),  D[i−1][j] + gap,  D[i][j−1] + gap )`
> Planned figure: **Sequence alignment.** Observed and planned SKU sequences for one shelf row, drawn as two lanes with alignment links. Matches, substitutions, insertions and deletions are coloured differently.

#### Out-of-stock and gap detection
- Gap: an empty span in rectified shelf coordinates wider than a minimum facing, with visible shelf back or peg. Measure width in shelf units from shelf chapter 04.
- Distinguish true out-of-stock from not detected: use the density cross-check, the detector score near the gap, and the planogram expectation.
- Edge cases: a facing pulled forward leaving a hole behind, a gap at the bay end, and shadows that look like products.

#### Share of shelf and facings
- Share of shelf by facings: facings(brand) / total facings, or by linear width in shelf units for products of different sizes.
- Define the denominator clearly (category, bay, store) and handle unknown products explicitly rather than dropping them.
- Aggregate over bays and photos with the de-duplication from shelf chapter 04.

#### Reporting and confidence
- Report counts with an uncertainty: per-slot confidence from detection score and recognition margin, rolled up to a bay-level interval.
- Review routing: low-confidence bays go to a human check; set the threshold from the cost of a wrong report versus a review.
- What the report contains: compliance percentage, gap list with positions, misplaced SKUs, share of shelf, photo thumbnails with overlays for audit.

**Check yourself**
1. One product is missing in the middle of a row. Why does naive slot-by-slot comparison mark the rest of the row wrong, and how does alignment fix it?
2. How do you tell a real out-of-stock from a missed detection?
3. Choose a review threshold for low-confidence bays. What costs enter the choice?

### 06 Shipping the shelf counter
`/deep/shelf/06-shipping` · chips: cloud vs device, cost per photo, store-level eval, gallery updates, monitoring
**Goal:** Run the counter in stores and keep it accurate as products and packaging change.
**Builds on:** 11 Shipping vision

#### Where inference runs
- On the phone: instant feedback during capture (blur, framing, coverage), but limited model size and a fragmented device fleet. Export paths from module 11: Core ML, LiteRT, ONNX.
- In the cloud: full-resolution tiling, the biggest detector and a VLM verifier, with upload cost and latency.
- Hybrid: a light on-device check for capture quality, heavy inference in the cloud.

#### Latency and cost per photo
- Budget the pipeline per photo: tiles times detector time, embedding of every crop, retrieval, geometry, alignment. Batch crops through the embedding model.
- Cost per photo: GPU seconds, VLM calls on the ambiguous fraction, storage. Set a target and find the dominant term.
- Levers: lower-precision inference (TensorRT, ONNX Runtime), fewer tiles by skipping empty regions, caching embeddings.
> Planned table: **Cost per photo breakdown.** A table with columns for stage, unit cost and fraction of calls, giving cost per photo. The reader edits assumptions and sees the total.

#### Store-level evaluation
- Hold out stores. Report count MAE, per-bay accuracy and compliance accuracy across stores, not pooled image metrics. Link back to shelf chapter 02.
- Audit protocol: a human recount of a sample of bays per store per week as ground truth.
- Slice reports by store format, lighting, capture type, and SKU group to find where it fails.

#### Catalog churn and gallery updates
- New products, new packaging, seasonal packs and discontinued items arrive constantly. Gallery versioning, a release gate and rollback.
- Embedding model upgrades require re-embedding the gallery; plan the migration and keep both versions during rollout.
- Use shelf photos with confirmed matches to add in-store gallery images for hard SKUs.

#### Monitoring in production
- Track per-photo signals without labels: boxes per image, mean score, unknown rate, retrieval margin distribution, gap rate. Alert on drift per store.
- Feedback loop: human corrections from review flow back into labeling and gallery updates, as in module 11.
- Version everything: detector, embedder, gallery, planogram and the evaluation set, so a regression is traceable.

**Check yourself**
1. Your cloud cost per photo doubled after adding a VLM verifier. How do you find out which crops justify it?
2. The unknown rate in one store rises sharply on Monday. List three causes and the signal that separates them.
3. What must you do to the gallery when you upgrade the embedding model?

## Case study 2: Fall detection

Overview route `/deep/fall`. Turn a camera feed into a reliable fall alarm: find and track people, estimate their pose, classify short pose sequences, and pick an operating point that balances false alarms against missed falls. Privacy and on-device inference are design constraints, not afterthoughts.

### 01 The problem, the metrics and the costs
`/deep/fall/01-problem-and-metrics` · chips: fall definition, event metrics, false alarms/day, staged falls, camera placement
**Goal:** Define a fall precisely, choose event-level metrics, and put a cost on false alarms and missed falls.
**Builds on:** 00 The map, 05 Detection and counting

#### What counts as a fall
- Write an operational definition: an unintended transition to the floor or a low surface, with an annotated start, impact and end time. Decide whether sitting down hard, slipping to the knees and bed falls count.
- Fall types matter: forward, backward, sideways, slow slide, from a chair, with recovery. A system tuned on fast falls misses slow ones.
- Separate the fall from the long lie: the fall is a short event; the person staying down afterwards is the alert-worthy signal.
- Task framing from module 00: this is event detection in video, not per-frame classification.

#### Event-level versus frame-level metrics
- Frame-level accuracy rewards predicting "no fall" on every frame. Use events: a predicted alert matches a labelled fall if it falls within a time tolerance of the event.
- Metrics: sensitivity (fraction of falls alerted), false alarms per day or per camera-hour, and time to alert. Precision is secondary because the base rate of falls is tiny.
- Matching rules: one-to-one matching, an alert window that starts at the fall and ends after a tolerance, and how repeated alerts for one event are merged.
- Report confidence intervals on sensitivity: with few real falls the interval is wide.
> Equation: `false alarms per day = (alerts not matched to a fall) / (monitored days)`

#### The cost of an error
- A missed fall risks a long lie and harm. A false alarm costs caregiver time, trust and eventually disabled alerts. Put rough numbers on both with the care team.
- Define the target: for example a sensitivity floor and a false-alarm ceiling per home per day, then design backwards from it. fall chapter 04 turns this into an operating point.
- Different deployments weigh the errors differently: a home with a live-in carer versus a remote monitoring centre.

#### Datasets and the staged-fall problem
- Public sets (UR Fall Detection, Le2i, UP-Fall) use actors falling onto mats: short clips, similar camera angles, young adults, clean backgrounds.
- Why this overstates performance: real falls are slower, messier and often partly occluded; real days are long streams of ordinary activity that produce false alarms.
- Use public sets for development, but build a hard-negative stream (hours of daily life) and, where possible, consented real-world data. Report the staged and real-stream results separately.
- Split by subject and by room to avoid leakage.

#### Camera placement
- Height and angle: a high corner view covers the room and keeps the whole body visible; a low view is occluded by furniture. Field of view versus distortion for wide and fisheye lenses (module 01).
- Coverage plan per room: blind spots, bathrooms and bedrooms (privacy, see fall chapter 05), doors and stairs.
- Lighting: night operation needs infrared or a sensor that does not depend on visible light; plan for it from the start.
- Installation checklist and a per-room acceptance test.

**Check yourself**
1. A model scores 99 percent frame accuracy. Why is that number nearly meaningless for fall detection, and what do you report instead?
2. Public datasets use staged falls. Name two ways the real-world false-alarm rate will differ from what the dataset suggests.
3. Given a target of one false alarm per home per week, how many monitored days do you need to estimate your rate with useful precision?

### 02 People, poses and tracks
`/deep/fall/02-pose-and-tracking` · chips: person detection, ByteTrack, top-down pose, One Euro filter, lying down
**Goal:** Build the perception front end: detect people, track them, and estimate a stable pose per track.
**Builds on:** 05 Detection and counting, 07 Video, motion and pose
**Used in:** Fall 03 From pose sequences to a fall decision

#### Person detection in homes
- Use a small detector from the YOLO family (see module 05) fine-tuned for indoor scenes. Hard cases: low light, infrared images, fisheye distortion, clutter, people lying on a sofa or the floor, partial bodies at frame edges.
- Class confusion: pets, coat racks, mannequins and TV screens. Include them as hard negatives.
- Detector recall matters most here: a missed detection is a missed fall. Choose a lower threshold and let tracking filter noise.

#### Tracking through occlusion
- Tracking by detection with ByteTrack-style association: match high-score boxes by IoU and a Kalman motion model, then use low-score boxes to rescue occluded tracks. See module 07.
- Occlusion by furniture is the main failure: keep a track alive for a time budget, mark it as occluded and re-associate by position and appearance.
- ID switches between two people corrupt the pose sequence; consider appearance features (BoT-SORT) in multi-person homes.
- Track state machine: tentative, confirmed, lost, removed.

#### Pose per track
- Top-down pose: crop each tracked box and run a pose model (RTMPose, ViTPose, HRNet or a YOLO pose model), outputting 17 keypoints with confidences.
- Choose the model by speed and by performance on lying and curled poses, which are rare in standard training data. Consider fine-tuning with such poses.
- Per-track pose rather than per-frame pose gives one sequence per person, ready for fall chapter 03.

#### Smoothing and missing keypoints
- Jitter in keypoints creates false velocity. Smooth with a One Euro filter (adaptive cutoff) or a Kalman filter per keypoint.
- Missing or low-confidence keypoints: mask, interpolate over short gaps, and pass the confidence to the classifier instead of silently filling in.
- Normalize for scale and position: express keypoints relative to hip and body length, so features are camera-independent.

#### Lying down is not falling
- A lying pose is common in normal life: sleeping, stretching, doing exercise, playing with a pet. The pose alone cannot decide.
- Information that separates them: motion before the lying pose (fast descent versus slow), location (bed or sofa regions versus floor), and what happens after.
- Scene context: a zone map per room marks beds and sofas; falls into those zones get a different rule. Prepares the features in fall chapter 03.
> Planned widget: **Skeleton timeline.** Scrub through a recorded pose sequence and see the skeleton drawn in the frame. Hip height and torso angle are plotted underneath, with the current frame marked.

**Check yourself**
1. A track is lost for two seconds behind a sofa, then reappears. What does the tracker do, and what can go wrong for the downstream fall classifier?
2. Why does raw keypoint jitter produce false falls, and how does a One Euro filter reduce that without adding much lag?
3. List three signals that separate a person lying on a bed from a person who has fallen on the floor.

### 03 From pose sequences to a fall decision
`/deep/fall/03-temporal-classifier` · chips: pose features, rule baseline, temporal conv / GRU, ST-GCN, windows
**Goal:** Turn a window of poses into a fall score, starting from rules and moving to learned temporal models.
**Builds on:** 07 Video, motion and pose, Fall 02 People, poses and tracks
**Used in:** Fall 04 False alarms versus missed falls

#### Features that signal a fall
- Hip height and its velocity v = d(hip_y)/dt, normalized by body length; a fall shows a rapid drop.
- Torso angle from vertical, bounding-box aspect ratio change, and head velocity. Compute from the smoothed poses of fall chapter 02.
- Add context features: distance to the floor plane or zone type, time since the track appeared, and keypoint confidence.
- Motion features can also come from optical flow (module 07) when pose is unreliable.

#### A rule-based baseline
- Rule: a fast hip drop, then torso near horizontal, then low motion for a period. Tune thresholds on a development set.
- Value of a baseline: it sets the floor for the learned model, gives interpretable failures, and ships fast.
- Typical failures: sitting down quickly, bending to the floor, exercise, and slow falls that never exceed the speed threshold.
> Planned code: **Rule-based fall detector.** Python example: compute hip height, torso angle and velocity from a pose array with NumPy, apply thresholds in a state machine, and return event times.

#### Learned temporal models
- Models over pose windows: 1D temporal convolutions, a GRU, ST-GCN over the skeleton graph, or a small transformer. Input is a window of normalized keypoints with confidences.
- Training data: staged falls plus a large pool of normal activity as negatives; mine hard negatives such as sitting, bending and lying. Augment with mirroring, noise and keypoint dropout.
- Loss and imbalance: falls are rare, so weight the loss or sample, and calibrate the score so thresholds mean something. Sequence models from module 07.
- Compare with the baseline at the same false-alarm budget, not at a default 0.5 threshold.

#### Windows, strides and latency
- Window length must cover the fall (about one to two seconds) plus some context; stride sets the decision rate. A longer window adds latency and compute.
- Latency budget: pose time plus window length plus any confirmation delay; relate it to time to alert in fall chapter 01.
- Streaming inference: ring buffer per track, run the model every stride, handle track start and end.

#### Post-fall inactivity
- After impact, a person who stays down and still is the strongest evidence. Use a short inactivity check after the fall score fires.
- Distinguish stillness from sleeping or a person who rose again: a rise is a strong cancel signal.
- Trade-off: waiting longer cuts false alarms but delays the alert; fall chapter 04 sets the logic.

**Check yourself**
1. Your GRU beats the rules at threshold 0.5. What comparison would you run before believing it is better?
2. How do window length and stride each affect time to alert and compute cost?
3. Why is a post-fall inactivity check useful, and when does it hurt?

### 04 False alarms versus missed falls
`/deep/fall/04-false-alarms` · chips: operating point, PR / DET curve, confirmation, escalation, false alarms/day
**Goal:** Pick an operating point and alert logic that a care team can live with.
**Builds on:** 05 Detection and counting, Fall 03 Temporal classifier

#### The operating point
- Sweep the score threshold and plot event-level sensitivity against false alarms per day. A PR curve or a DET curve shows the tradeoff; see thresholds and precision/recall in module 05.
- Choose the point from the cost target set in fall chapter 01: highest sensitivity at or under the false-alarm ceiling.
- Uncertainty: with few falls the curve is noisy, so report intervals and prefer a conservative choice.

#### From scores to alerts
- Per-window scores are noisy. Smooth, require N consecutive windows above threshold, and apply a refractory period so one event gives one alert.
- Combine signals: fall score, inactivity (fall chapter 03), zone context and track confidence.
- Per-home calibration: a home with a pet or a bed in view may need adjusted thresholds.

#### Confirmation and escalation
- Stage the response: a local prompt ("are you OK?") with a short window for the person to cancel, then a notification to a caregiver, then escalation to a monitoring centre.
- Each stage adds delay and cuts false alerts. Define the maximum time to alert for the product.
- A cancel gesture or voice response, and what to do when nobody answers.

#### Measuring false alarms per day
- Collect long streams of normal life in representative homes and count unmatched alerts per camera-day. Days of video, not clips.
- Break down by cause (pet, sitting, bending, exercise, track error) and fix the biggest one first.
- Shadow mode: run in a home without alerting and compare with diaries before release.

#### Testing with real footage
- Consented real falls are rare; combine them with staged falls recorded in the target homes, with older actors and slow falls, and keep the test set untouched.
- Regression suite: a fixed set of tricky clips (near falls, sitting, bending) run on every model change.
- Field pilot: track alerts, cancels, and caregiver feedback; use it as the final test of the operating point.
> Planned widget: **Alarm tradeoff slider.** Set the score threshold and the confirmation window. The widget plots missed falls, false alarms per day and time to alert on simulated data, with the PR or DET point marked.

**Check yourself**
1. Two models have the same AUC. Why might one still be unusable at your false-alarm ceiling?
2. A confirmation window of 20 seconds halves false alarms. What does it cost, and who decides whether that is acceptable?
3. How many days of footage do you need to claim fewer than one false alarm per week?

### 05 Privacy and edge deployment
`/deep/fall/05-privacy-and-edge` · chips: privacy by design, on-device, Jetson, INT8, C++
**Goal:** Keep video private and run the whole pipeline on a small device in the room.
**Builds on:** 01 Image formation, 11 Shipping vision

#### Privacy by design
- Process on the device. Only pose-derived events and a minimal alert leave the room; no raw video is stored or sent.
- Options: output skeleton only, blur or mask faces and bodies for any review clip, short encrypted clips only with explicit consent, strict retention.
- Consent, access control and an audit log; privacy review for bathrooms and bedrooms; what the user sees about the camera status.

#### Alternative sensors
- Depth, thermal and radar sensors avoid recognizable images and work in the dark, but each has its own cost, range and clutter issues. See depth and image formation in module 01.
- Compare on privacy, night operation, through-furniture coverage, cost and available models and data.
- Fusion: a privacy-friendly sensor for the sensitive rooms, camera pose for the common ones.
> Planned table: **Sensor comparison.** A table comparing RGB, infrared RGB, depth, thermal and radar on privacy, night use, occlusion, cost and data availability.

#### The on-device pipeline
- Stages on a Jetson-class device (such as Jetson Orin): capture, person detector, tracker, pose, temporal model, alert logic, with DeepStream or a custom loop.
- Scheduling: run the detector every frame or every few frames, pose only on tracks, and the temporal model on stride. Keep memory and thermal limits in view.
- Watchdogs, offline operation and over-the-air updates for model and thresholds.

#### Quantization and throughput
- INT8 with TensorRT: calibrate with representative frames including night and clutter; check accuracy per stage and that fall events still match (module 11).
- Measure end-to-end throughput and latency per stage; the budget is real-time at the camera rate with headroom.
- Watch pose models: quantization can hurt keypoint precision, and noisy keypoints bring false alarms.
> Equation: `latency = Σ stage times,  throughput = 1 / (slowest stage time) when pipelined`

#### A C++ deployment note
- Why C++: lower overhead, direct TensorRT and GStreamer integration, and predictable memory. Python for training and prototyping.
- Structure: a capture thread, an inference thread with CUDA streams, a lock-free queue between stages, and a small state machine for alerts.
- Port and test: reproduce Python outputs on recorded clips and compare event lists.
> Planned code: **TensorRT inference loop in C++.** A C++ sketch that deserializes a TensorRT engine, binds buffers, runs frames from a queue on a CUDA stream, and returns keypoints. The aim is structure, not a full app.

**Check yourself**
1. Your design promises that no raw video leaves the room. Which parts of the system must be checked to make that true?
2. INT8 quantization leaves detector mAP unchanged but fall sensitivity drops. Where do you look?
3. When would you choose a radar or thermal sensor over a camera, and what do you give up?

## Case study 3: Food portion estimation

Overview route `/deep/food`. Go from one phone photo to grams per food item: segment and name each item, recover metric scale from depth and a reference object, integrate a height map into volume, and convert volume to mass. Every step leans on the camera model from module 01.

### 01 The problem and the error budget
`/deep/food/01-problem-and-error-budget`
**Goal:** Break 'photo to grams' into steps and see how each step's error compounds.
**Builds on:** 00 The map, 01 Image formation

#### From photo to grams
- The pipeline in six steps: find and name each item, recover metric scale, build a height map above the plate, integrate volume, apply density, sum to grams and nutrients.
- The core relation is m = ρ · V per item, then nutrients as m × nutrient per gram.
- Which steps are learned (segmentation, naming, depth) and which are geometry (plane fit, integration). Each chapter of this case study maps to one or two steps.
- Why a phone photo is both the right input (everyone has one) and a hard one (no scale, one viewpoint). Camera model recap from module 01.
> Planned figure: **Photo-to-grams pipeline.** Left-to-right diagram of the six steps with the artifact each one passes on (mask, scale, height map, volume, density, grams) and the chapter that covers it.

#### Where the error comes from
- Area error: mask boundaries, shadows, garnish, items touching each other.
- Height and depth error: depth model noise, plane tilt, specular or dark food.
- Scale error: wrong focal length, wrong reference size, metric depth bias. Scale enters volume cubed.
- Density error: same food, different preparation (loose rice versus packed rice). Hidden geometry: the underside, food under other food.
- Naming error: the wrong label picks the wrong density and nutrition entry.

#### An error budget
- Independent relative errors add roughly in quadrature. A scale error is tripled before it joins the sum because volume grows with the cube of length.
- Worked example: 3% scale, 10% area, 8% height, 15% density. Show which term dominates and what removing it buys. Correlated errors (for example, area and height both biased by scale) need care.
- Use the budget to decide where to spend effort: a better depth model, a reference object, or a better density table.
> Key equation: `σ_m / m ≈ √( σ_A² + σ_h² + (3σ_s)² + σ_ρ² )     (independent relative errors)`
> Planned widget: **Error budget calculator.** Enter relative errors for area, height, scale and density; see the combined error, each term's share, and what happens if you halve one source.

#### Datasets and ground truth
- Nutrition5k: plated meals with RGB-D, overhead video, per-ingredient mass and nutrition. Food-101: classification only, no mass. FoodSeg103: segmentation masks, no mass.
- How ground truth is made: kitchen scale, 3D scans, water displacement for volume, recipe-based nutrient lookup. Each has its own noise.
- Dataset gaps: staged lab meals versus home plates, single cuisine, fixed camera height. Why you need your own validation set from real use.

#### What accuracy is useful
- Compare with human estimation and with what a user needs: tracking trends versus clinical dosing.
- Bias versus variance: an unbiased 20% error per meal averages out over a week, a 10% bias does not.
- Choose metrics: MAE in grams, mean absolute percentage error, per-item versus per-meal, error by food class. Set a target before building.

**Check yourself**
1. With the budget formula, what scale error equals a 10% density error in effect on mass, assuming everything else is zero?
2. Why would an error that is small per meal but always positive be worse for a diet-tracking product than a larger random error?
3. Which two steps in the pipeline would you test first on your own phone photos, and why?

### 02 Finding and naming the food
`/deep/food/02-finding-the-food`
**Goal:** Segment every item on the plate and attach a food label to each mask.
**Builds on:** 04 Learning to see, 06 Segmentation, 09 Vision-language models

#### Plates, bowls and mixed dishes
- What counts as an item: separate foods on a plate, versus a stew or salad where ingredients mix. Volume per ingredient is often impossible, so define the unit you estimate.
- Finding the container: plate or bowl rim as an ellipse, which helps with the plane in chapter 04 and with a size reference.
- Hard cases: sauces, pools of liquid, garnish, overlapping items, items under other items, dark plates.

#### Promptable masks for food
- SAM and SAM 2 with point or box prompts, automatic mask generation, and SAM 3 with noun-phrase prompts such as 'rice' (see module 06).
- Detector then mask: Grounding DINO or YOLO boxes feed SAM. Fine-tuned instance segmenters (Mask R-CNN, Mask2Former) on food data.
- Fixes: merging over-split masks, removing the plate, resolving overlaps, mask smoothing near the rim.
> Planned code: **Promptable masks to labeled items.** Run a promptable segmenter on a plate photo, drop masks that match the plate, resolve overlaps, and return one mask per item ready for the label step.

#### Naming items: classifier, retrieval or VLM
- Crop classifier on Food-101-style classes: fast, closed set, and weak on regional dishes.
- Embedding retrieval with CLIP or SigLIP against a gallery of labeled foods: open set, grows without retraining.
- VLM naming with structured output, see module 09: handles unusual dishes, costs latency, can hallucinate. Option to distill into a classifier.
- Uncertainty: return top-k with confidence and ask the user to confirm.

#### Food taxonomies and nutrition databases
- Mapping a predicted name to a database entry: synonyms, preparation state (raw, cooked, fried) and portion units.
- Public nutrition composition databases give kcal and macros per 100 g, and sometimes density or grams per cup, which links to chapter 05.
- Taxonomy design: coarse classes are easier to predict, but wide density spread inside a class costs mass accuracy.

#### Evaluating segmentation for volume
- Mask IoU is not the target. Measure what mask errors do to volume: boundary pixels at the rim matter most for tall items.
- Per-item metrics: IoU, boundary F-score, and the volume change when you dilate or erode the mask by a few pixels.
- Errors in naming and in segmentation are scored separately so you know which step to fix.

**Check yourself**
1. A bowl of curry with rice on one side: what are the items you would estimate, and why might the curry volume be harder than the rice volume?
2. When would you choose embedding retrieval over a fixed-class classifier for naming?
3. How could you measure whether a 2-pixel mask error matters for your volume estimate?

### 03 Metric scale: depth and reference objects
`/deep/food/03-metric-scale`
**Goal:** Recover metric scale for the scene from the camera, a reference object or a metric depth model.
**Builds on:** 01 Image formation, 02 Classical vision, 08 Depth and 3D
**Used in:** Food 04 From depth to volume

#### Why one photo has no scale
- A small plate near the camera and a large plate far away give the same image: the projection x ≃ K [R | t] X divides depth out, see module 01.
- Scale needs one extra source: known camera height, a known object, a metric depth network, or a depth sensor.
- The size of a pixel on a plane at depth Z is Z / f meters. Everything in this chapter is a way to get Z or the equivalent.
> Key equation: `meters per pixel ≈ Z / f  ;  with a reference of true size L and pixel length ℓ:  s = L / ℓ`

#### Intrinsics from the phone
- Sources: EXIF focal length (often a 35 mm equivalent that needs converting), the AR framework's reported intrinsics, or calibration with a ChArUco board.
- What shifts the effective K: digital zoom, crop, stabilization, portrait mode, lens correction, and switching between lenses.
- Principal point and distortion: small effects for food but cheap to check with cv2.calibrateCamera.

#### Reference objects
- Objects of known size: a credit card, a coin, a printed marker, a standard plate, the user's thumb.
- Detect and measure with ArUco markers or card corners, then use a homography of the table plane to measure lengths in meters, see module 02.
- Error propagation: a pixel error on a short reference edge gives a relative scale error, which is tripled in volume. Longer references and subpixel corners help.
> Planned widget: **Scale from a reference.** Move a card of known size in the scene; see the recovered scale and how its pixel size error propagates.
> Planned code: **Scale from an ArUco marker.** Detect marker corners with cv2.aruco, estimate pixels per millimeter, and convert a mask area to square centimeters. Print the sensitivity to a one-pixel corner error.

#### Metric depth models
- Monocular metric depth: Depth Pro, UniDepth, Metric3D v2, Depth Anything 3 metric variants, see module 08.
- Relative model plus anchor: align with a reference or table-plane points by least squares.
- Checks: compare depth on known flat regions, run on a few plates with a measured camera height, and watch for bias at close range and on dark or shiny food.

#### Phone depth sensors
- LiDAR and time-of-flight on some phones, dual-camera stereo, and depth from platform AR frameworks. Resolution is low, range and noise vary by device.
- Alignment with the RGB image: resolution mismatch, timing, holes on dark or reflective surfaces.
- Design question: depend on a sensor, which limits devices, or on a model that runs anywhere.

#### The table plane
- A flat table constrains depth: every table pixel lies on one plane, so it gives scale and tilt if you know the camera height.
- Fit the plane with RANSAC on depth points (or a homography of the plane with markers), then use it as an anchor for the depth model.
- Failure: tablecloth wrinkles, plates raised on a stand, tilted capture. Leads to the plane fit of chapter 04.

**Check yourself**
1. A user's phone has digital zoom on. How does that change K, and what would you do if you only have EXIF?
2. A card edge is 200 pixels long and your corner error is 1 pixel. What is the scale error in length, and in volume?
3. When would you trust a metric depth model alone, and when anchor it with the table plane or a reference?

### 04 From depth to volume
`/deep/food/04-volume`
**Goal:** Integrate a metric height map over each mask to get volume, and handle what the camera cannot see.
**Builds on:** 03 Multi-view geometry, 08 Depth and 3D, Food 03 Metric scale: depth and reference objects
**Used in:** Food 05 From volume to grams, and evaluation

#### Fitting the plate or table plane
- Back-project metric depth to 3D points with X = Z · K⁻¹ [u, v, 1]ᵀ, see module 08.
- RANSAC plane fit on points around the food (table or plate rim), normal and offset, with a robust threshold. Which plane: table or plate bottom.
- Tilt matters: a one-degree error over a 25 cm plate adds millimeters of fake height everywhere. Re-fit per photo.

#### From depth to a height map
- Height of a point above the plane: signed distance h = n · X + d. Render as an image aligned to the mask.
- Clean up: median filter, drop negative heights, handle holes and depth edge artifacts.
- Sanity checks: flat parts of the plate read near zero, known food heights (for example a banana) read plausibly.

#### Integrating volume
- Each pixel covers a footprint on the plane A = (Z / fx)(Z / fy). Volume is the sum over mask pixels of height times footprint.
- Use the tilt-corrected footprint when the camera is not overhead. Compare with voxel or mesh integration of the point cloud.
- Uncertainty: propagate depth noise and plane tilt by Monte Carlo, and report an interval.
> Key equation: `V = Σ over mask pixels  h(u, v) · A(u, v),     A(u, v) = (Z / fx)(Z / fy)`
> Planned widget: **Height map integrator.** Adjust plane tilt and depth noise; see the volume estimate drift.
> Planned code: **Plane fit, height map and volume.** RANSAC plane fit on table points, signed height per pixel, footprint from the intrinsics, volume per mask in milliliters, repeat with perturbed depth for an interval.

#### The hidden underside
- A single view sees only the top surface. A height map assumes the food is solid down to the plate, which overestimates hollow or domed shapes.
- Priors: shape templates per food class (cylinder, dome, flat), symmetry completion, learned volume priors.
- Items that hide others, and foods with air (salad, bread) where visible volume is not the mass story.

#### Multi-view and video capture
- Two or more views from a short phone sweep: SfM or a feed-forward model (VGGT, DUSt3R, see module 03) gives scale-consistent geometry up to scale.
- Fuse depth from several frames to reduce noise and fill occlusions. Scale from a reference or a tracked phone pose.
- Tradeoffs: user effort, capture guidance, and motion blur.

**Check yourself**
1. How does a 2 degree tilt error in the plane normal change the height of food 10 cm from the plane center?
2. Why does the footprint formula use Z at each pixel instead of one value for the whole plate?
3. Name one food class where the height map overestimates volume and one where it underestimates, and say what you would do about each.

### 05 From volume to grams, and evaluation
`/deep/food/05-grams-and-evaluation`
**Goal:** Convert volume to mass with density, compare with direct regression, and evaluate end to end.
**Builds on:** 11 Shipping vision, Food 04 From depth to volume

#### Density and its spread
- m = ρ V with density per food from a lookup table. Spread inside a class: packing, air, moisture, preparation.
- Use the spread as an uncertainty term in the budget from chapter 01. Report a range, not a single gram value.
- Learn density corrections from your own weighed data: per-class bias terms.
> Key equation: `m = ρ · V,     σ_m / m ≈ √( σ_V² / V² + σ_ρ² / ρ² )`

#### Direct regression to grams
- A network predicts mass from the image (or RGB-D) with no geometry, as in the Nutrition5k baselines.
- Strengths: learns density and shape priors, no explicit scale step. Weaknesses: scale and camera height are baked into the training data, out-of-distribution capture breaks it, and errors are hard to explain.
- Hybrids: feed geometry features (height map, volume estimate, scale) into a regressor as inputs, or learn a correction on top of the geometric estimate.
> Planned table: **Geometric pipeline versus direct regression.** Rows: geometric pipeline, direct regression, hybrid. Columns: needs scale, labeled data needed, explainability, robustness to new cameras, typical failure.

#### End-to-end evaluation
- Metrics in grams and percent: MAE, MAPE, bias, per-class errors, calibration of the reported interval.
- Split by plate, meal, user and device so the same meal is not in train and test. Stage-wise ablations: replace one step with ground truth to see its contribution.
- Compare against the error budget from chapter 01: if measured error is far above the budget, some step has a bug.
> Planned code: **Evaluate grams per item.** Join predictions with weighed ground truth, compute MAE, MAPE and bias per class, plot predicted versus true mass, and run the stage-wise ablation table.

#### Shipping on a phone
- What runs where: segmenter and depth model on device (Core ML, LiteRT, quantized, see module 11) versus a server for the VLM.
- Capture UX: guide the user to show the whole plate, hold still, include the reference, and confirm the item names.
- Monitoring: log capture quality, confidence and user corrections; use corrections as labels. Privacy of meal photos.

#### Where module 01 shows up
- Intrinsics and the pinhole model give pixel footprints (module 01).
- Back-projection gives the 3D points, the plane fit gives the height, scale error enters cubed.
- A short table linking each step in this case study to the concept it uses from the course.
> Planned table: **Case study to course map.** Rows: each step of the pipeline. Columns: course concept, module, the failure it explains.

**Check yourself**
1. Your pipeline's volume error is 12% and density spread is 15%. What is the expected mass error, and which would you work on first?
2. When would direct regression beat the geometric pipeline, and what data would you need to find out?
3. A user retakes the same meal from a different distance and the grams differ by 25%. Which stage do you suspect first, and what test confirms it?
