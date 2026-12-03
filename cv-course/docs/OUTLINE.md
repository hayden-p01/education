# Pixels to Worlds: course outline

Computer vision for AI engineers, from the camera matrix to world models.

This file is the spec for the course. Every page in the app mirrors one entry below: the same sections (H3s), the same "covers" bullets, the same planned figures, widgets, code and tables, and the same check-yourself questions. When a page changes, keep this file in sync.

- Audience: an AI engineer who ships CV projects (retail shelf counting, fall detection, food portion estimation) and wants the whole picture.
- Code: Python (PyTorch, OpenCV, NumPy). C++ only for deployment notes.
- Status: fill phase complete for the core course and the case studies. Every core page is written in full, and every "Planned" item below is built (widgets as working interactives, figures, tables and code that runs). The "Planned ..." lines now record what each page contains. Geometry and notation follow `docs/CONVENTIONS.md`, which overrides any formula here.
- Links: pages show "Builds on" (the entry's `prereqs`, what the page truly needs) and an optional "Related (optional)" list (`related`, helpful context). "Used in" is derived from "Builds on" only: the deep-dive chapters whose prereqs include the page, plus advanced pages when advanced mode is on (an advanced page always lists its advanced dependants).
- Lesson elements (core and case studies): every page opens with a Refresher (what it assumes from earlier lessons, with links) and, as the entries below record, carries "How this goes wrong" boxes (symptom, cause, fix), "In the wild" callouts and a "Reading the paper" guide where a key paper fits, a closing `Note` labeled "In practice" with the takeaways (lessons 04.2 and 08.2 use their existing last sections, "Choosing and adapting a backbone" and "Choosing a 3D method", instead), a short "Further reading" list, and new `<Term>` glossary links. The "Refresher:" line under each Goal summarizes the Refresher. Lines starting `> How this goes wrong:`, `> In the wild:`, `> Reading the paper:` and `> In practice:` sit under the section where the page places them. Lessons 02.1 and 02.2 gain one figure each, `FrequencyFig` and `StructureTensorFig`.
- Advanced track: thirteen optional lessons modeled on MIT 6.8300 Advances in Computer Vision (Spring 2025 and Spring 2026). They are written in full and specified in the "Advanced track" section at the end of this file, which also describes advanced mode and the glossary.
- Parts and reading time: modules 01 to 08 are split into two lessons ("parts") numbered NN.1 and NN.2, and advanced 02A and 10E are split likewise (02A.1, 02A.2, 10E.1, 10E.2). The course has 20 core lessons (00, 01.1 to 08.2, 09, 10, 11) and 13 advanced lessons. Each part has its own entry below, with the sections, figures, widgets, code, tables, callouts and check-yourself questions of its page; the pages and the route tables in `src/content/*/index.ts` are the source of truth. Old URLs (for example `/course/02-classical-vision`) redirect to part 1, or to the part that holds a linked heading (`src/content/redirects.ts`). Every lesson shows an estimated reading time computed at build time by `scripts/readingTime.ts` (prose at 200 words a minute, 2.5 minutes per interactive widget, 1 minute per code block).
- Go deeper: a `> Go deeper (advanced mode)` line under a core H3 records a callout at the end of that section, pointing to one H3 of an advanced page. It renders only in advanced mode.
- Style: plain, active voice, no em-dash asides, no filler.

## Routes

| Route | Number | Title |
| --- | --- | --- |
| `/` | | Home |
| `/course/00-the-map` | Module 00 | The map |
| `/course/01-1-the-camera-model` | Module 01.1 | The camera model |
| `/course/01-2-calibration-and-back-projection` | Module 01.2 | Calibration, color and back-projection |
| `/course/02-1-filters-and-edges` | Module 02.1 | Filters and edges |
| `/course/02a-1-fourier-and-aliasing` | Advanced 02A.1 | Fourier and aliasing |
| `/course/02a-2-pyramids-and-resizing` | Advanced 02A.2 | Pyramids and resizing |
| `/course/02-2-features-and-homography` | Module 02.2 | Features, homography and RANSAC |
| `/course/03-1-two-view-geometry` | Module 03.1 | Two-view geometry |
| `/course/03-2-stereo-sfm-and-slam` | Module 03.2 | Stereo, SfM and SLAM |
| `/course/04-1-convolutional-networks` | Module 04.1 | Convolutional networks |
| `/course/04a-symmetry-and-equivariance` | Advanced 04A | Symmetry and equivariance |
| `/course/04-2-transformers-and-pretraining` | Module 04.2 | Transformers and pretraining |
| `/course/04b-representation-learning` | Advanced 04B | Representation learning |
| `/course/05-1-how-detectors-work` | Module 05.1 | How detectors work |
| `/course/05-2-measuring-and-counting` | Module 05.2 | Measuring and counting |
| `/course/06-1-segmentation-models` | Module 06.1 | Segmentation models |
| `/course/06-2-segment-anything` | Module 06.2 | Segment Anything and measurement |
| `/course/07-1-motion-and-tracking` | Module 07.1 | Motion and tracking |
| `/course/07a-optical-flow` | Advanced 07A | Optical flow |
| `/course/07b-tracking-and-3d-from-motion` | Advanced 07B | Tracking and 3D from motion |
| `/course/07-2-pose-and-action` | Module 07.2 | Pose and action |
| `/course/08-1-depth-and-point-clouds` | Module 08.1 | Depth and point clouds |
| `/course/08-2-neural-3d` | Module 08.2 | NeRF, splatting and feed-forward 3D |
| `/course/08a-differentiable-rendering` | Advanced 08A | Differentiable rendering |
| `/course/09-vision-language-models` | Module 09 | Vision-language models |
| `/course/10-generative-world-models` | Module 10 | Generative vision and world models |
| `/course/10a-diffusion-and-flow-matching` | Advanced 10A | Diffusion and flow matching |
| `/course/10b-diffusion-at-scale` | Advanced 10B | Diffusion at scale |
| `/course/10c-sequence-generation` | Advanced 10C | Sequence generation |
| `/course/10d-3d-from-generative-priors` | Advanced 10D | 3D from generative priors |
| `/course/10e-1-closed-loop-and-behavior-cloning` | Advanced 10E.1 | Closed loop and behavior cloning |
| `/course/10e-2-generative-policies` | Advanced 10E.2 | Diffusion, VLA and video policies |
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
**Refresher:** Arrays, shape, indexing and broadcasting, and reading a matrix as a 2D array whose product sums over a shared axis (linear algebra course pointers).
**Builds on:** none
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
- Links forward: lesson 05.1 for boxes, lesson 06.1 for masks, lessons 07.1 and 07.2 for tracks and pose, lesson 08.1 for depth.
> Planned table: **Task ladder table.** Rows are tasks, columns are output shape, typical metric, typical model family and the module that covers it.

#### How the case studies use the map
- Shelf counting: overview. Route 05 (dense detection), 04 (embeddings), 09 (open vocabulary), 02 and 01 (homography), then 11 (shipping).
- Fall detection: overview. Route 05 (people), 07 (tracking, pose, temporal models), then 11 for edge deployment and 01 for privacy-relevant optics.
- Food portion estimation: overview. Route 01 (camera model), 06 (masks), 08 (metric depth), 03 (volume geometry), then 11.
- Each case study is a chain of modules, and the page names which link in the chain dominates the error.
> Planned figure: **Three routes through the course.** A subway-style diagram with the 20 core lessons (00, 01.1 to 08.2, 09 to 11) as stations and three colored lines, one per case study, so the reader can pick a route.

#### Conventions: coordinates, tensors and units
- Pixel coordinates: origin at the top-left, x to the right, y down. NumPy and OpenCV index differently: `img[row, col]` is `img[y, x]`, while OpenCV points are `(x, y)`.
- Array layouts: row-major `H × W × C` in NumPy and OpenCV, `N × C × H × W` (NCHW) in PyTorch. Convert with `transpose` or `permute` and watch contiguity.
- Channel order and type: OpenCV loads BGR, most libraries expect RGB. `uint8` in [0, 255] versus `float32` in [0, 1], and when to normalize with mean and std.
- Camera and world frames: the camera looks along +Z, X right, Y down (OpenCV convention). Rotation `R` is world-to-camera. Say which convention a library uses.
- Units: pixels for image quantities, meters for world quantities, and never mix focal length in pixels with focal length in millimeters.
> Planned code: **Conventions cheat sheet in code.** A short script that loads an image with cv2, prints shape and dtype, converts BGR to RGB, moves to an NCHW float tensor and back, and draws a point at (x, y) to show the index order.
> How this goes wrong: **Transposed index: img[x, y].** On a non-square image this raises IndexError, and on a square one it silently reads the wrong pixel; index as img[y, x] and assert img.shape[:2] == (H, W) at interfaces.
> How this goes wrong: **BGR into a model that expects RGB.** No error, but accuracy drops and reds and blues swap; convert once at the boundary with cv2.cvtColor and test with a pure red image.
> How this goes wrong: **reshape where you needed permute.** The shape is (3, H, W) but each channel plane holds interleaved pieces and outputs are garbage; use permute to reorder axes and compare one pixel before and after.

#### How to read this course
- The three parts: foundations (00 to 03), learned perception (04 to 07), frontier (08 to 11). Modules 01 to 08 are split into two lessons each, numbered NN.1 and NN.2. Prerequisites are shown on every page.
- Case-study deep dives apply the modules; read them after the listed prerequisites. A page with a widget expects you to touch it.
- Setup: Python 3 with PyTorch, OpenCV and NumPy in a virtual environment. Versions are not pinned here; code is written to be version-tolerant.
- Code is Python. C++ appears only in a deployment note. Math is written in plain Unicode.
> In practice: name the output type, data, metric and deployment target first; pick the lowest rung of the task ladder that answers the question; let learning propose and geometry check when both apply; fix pixel order, channel order, tensor layout and units at the interfaces, convert once and assert shapes.

**Further reading:** Szeliski, Computer Vision: Algorithms and Applications, 2nd edition (a readable tour of the field and why vision is an inverse problem); NumPy indexing on ndarrays (slicing, views and copies)

**Check yourself**
1. A phone photo of a shelf must return "12 facings of product A". Which rung of the task ladder is the lowest that suffices, and what does the next rung up add?
2. Name one problem in your own work where geometry alone fails and one where learning alone fails. What would you combine?
3. A colleague indexes an image as `img[x, y]` and gets a transposed result. Which convention mix-up is this, and how would you catch it?

### 01.1 The camera model
`/course/01-1-the-camera-model` · Part 1 · chips: pinhole, homogeneous coordinates, intrinsics K, extrinsics [R|t], distortion
**Goal:** Follow one 3D point all the way to a pixel, and know every matrix and nonlinearity on the way.
**Refresher:** Lesson 00 fixed the conventions used here: pixels are (u, v) with u to the right and v down, images are indexed img[v, u], and the camera frame has x right, y down and z forward (see Conventions). This lesson also reads a matrix as a function that turns one vector into another. If that feels shaky, the linear algebra course has a matrix is a function.
**Builds on:** 00 The map
**Used in:** Shelf 04 Shelf geometry with a homography; Food 01 The problem and the error budget; Food 03 Metric scale: depth and reference objects

#### The pinhole model
- The chain in one line: `X_world → [R | t] → camera coords → divide by Z → distortion → K → pixel`. The rest of the page unpacks each arrow.
- Similar triangles give `x = f X / Z` and `y = f Y / Z` on the image plane. Why the real image is inverted and we model a virtual plane in front.
- Perspective consequences: far objects shrink, parallel lines meet at vanishing points, and depth Z is lost in the division.
- Thin-lens reality: focus, aperture and depth of field, and why the pinhole model holds for a focused camera.
- Central equation: `X_world → [R | t] → (Xc, Yc, Zc) → (Xc/Zc, Yc/Zc) → distortion → K → (u, v)`
> Go deeper (advanced mode): **02A.1 Fourier and aliasing**, "Images as signals and as light-field samples". The advanced page recasts the image as a sampled slice of the light field, which explains what the pinhole model throws away.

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
> How this goes wrong: **Using the original K on a resized or cropped image.** Back-projection lands on the wrong side of the optical axis and the field of view is off; rescale K with the table whenever the image changes (crop first, then resize) and store the image size with every K.
> In the wild: **Phones hand you K, with the image size attached.** AVFoundation, ARKit and Android Camera2 report intrinsics tied to a reference image size, so you rescale them as in the table.

#### Extrinsics [R|t]
- Rigid transform from world to camera: `Xc = R X + t`. Six degrees of freedom: three for rotation, three for translation.
- Camera center in the world: `C = −Rᵀ t`. The common mistake of reading `t` as the camera position.
- Rotation parametrizations: matrix, axis-angle (Rodrigues, `cv2.Rodrigues`), quaternion. Orthonormality and `det R = +1`.
- The full projection `x ≃ K [R | t] X` as one 3×4 matrix `P`, and the OpenCV versus OpenGL axis conventions that flip Y and Z.
- Central equation: `x ≃ K [R | t] X     (P = K [R | t], 3×4, 11 degrees of freedom)`
> How this goes wrong: **Reading t as the camera position.** Camera frusta and paths sit in the wrong place; convert with C = -R^T t, check whether dataset poses are world-to-camera or camera-to-world, and test with a point straight ahead of the camera.

#### Lens distortion
- Radial terms `k1, k2, k3`: `x_d = x (1 + k1 r² + k2 r⁴ + k3 r⁶)` on normalized coordinates, with `r² = x² + y²`. Barrel versus pincushion by the sign of `k1`.
- Tangential terms `p1, p2` from lens-sensor misalignment. Fisheye and wide-angle need a different model (`cv2.fisheye`).
- Where distortion sits in the chain: after dividing by Z, before applying K. Undistorting is a numeric inverse, done with `cv2.undistort` or a precomputed map from `cv2.initUndistortRectifyMap`.
- Why geometry code (homographies, triangulation, volume) wants undistorted pixels.
> Planned figure: **Distortion grid.** A grid warped by k1 and k2 sliders to show barrel and pincushion, with the undistorted grid overlaid.
> In practice: store K and the distortion coefficients with the image size and camera mode they were calibrated at, and rescale K whenever a pipeline resizes or crops; undistort before any geometry (homographies, triangulation, plane intersection). The coefficients live in normalized units and survive a resize, K does not; treat EXIF focal lengths and phone-supplied intrinsics as a first guess, and check the image size they refer to. Check pose files for direction (world-to-camera or camera-to-world) and for axis convention (OpenCV or OpenGL) before using them.

**Further reading:** Android Camera2: LENS_INTRINSIC_CALIBRATION (a clear official statement of the full projection chain, K, pose and distortion, including pixel-center conventions)

**Check yourself**
1. Your phone photo is cropped to the center half and resized to the original width. How do fx, fy, cx and cy change?
2. Why does the pipeline apply distortion before K and not after? What breaks if you undistort with the wrong order?
3. A phone reports a 26 mm-equivalent focal length and saves 4000 × 3000 photos. What is fx, and how far off is the quick 36 mm estimate?

### 01.2 Calibration, color and back-projection
`/course/01-2-calibration-and-back-projection` · Part 1 · chips: calibration, reprojection error, sensors and color, back-projection
**Goal:** Estimate a camera's K and distortion, know what the sensor does to light before you see a pixel, and turn a pixel plus a depth back into a 3D point.
**Refresher:** Lesson 01.1 built the chain from world point to pixel: homogeneous coordinates, the matrix K in Intrinsics K (and how a resize or crop changes it), the rigid transform in Extrinsics, and the distortion model of Lens distortion. Calibration estimates exactly those numbers, and back-projection inverts the chain.
**Builds on:** 01.1 The camera model
**Related (optional):** 00 The map
**Used in:** Food 03 Metric scale: depth and reference objects

#### Calibration in practice
- Zhang's method: several views of a planar pattern give one homography each, and the constraints on K are solved in closed form, then refined by nonlinear least squares.
- Patterns and detectors: checkerboard, ChArUco board (`cv2.aruco`), and how many views and what tilts you need.
- Reprojection error as the quality check: RMS pixels between detected corners and projected model points. What a good number looks like, and what a low number with few views hides.
- Pitfalls: autofocus and zoom changing K between shots, rolling shutter, coverage of the image corners, and storing K with the camera mode it belongs to.
> Planned code: **cv2.calibrateCamera on a ChArUco board.** Detect ChArUco corners in a folder of images, call cv2.calibrateCamera, print K, distortion coefficients and per-view reprojection error, then undistort one image and save K to a file.
> How this goes wrong: **Calibration views that are all nearly fronto-parallel.** The RMS looks fine but f_x swings from run to run (348 to 5788 against a true 900); tilt the board 30 to 45 degrees about different axes and check that two disjoint halves of the views agree.
> Reading the paper: **A Flexible New Technique for Camera Calibration (Zhang, 2000; technical report MSR-TR-98-71).** Read Sections 2.2 and 2.3 and 3.1 to 3.3 for the plane homography and closed-form solution, and study equations 3 and 4 plus Figure 3 on degenerate views.

#### Sensors, color and exposure
- Bayer mosaic and demosaicing: each pixel samples one color, the rest is interpolated. Artifacts at edges and why raw is better for measurement.
- Rolling shutter: rows are exposed at different times, so fast motion skews lines and breaks the single-pose model. Global shutter for measurement and fast scenes.
- Gamma and sRGB versus linear light: stored values are nonlinear, and blending, blurring or averaging should happen in linear space. Dynamic range and clipping.
- Exposure triangle: shutter time (motion blur), aperture (depth of field), ISO (noise). White balance and why color models shift between cameras.
> Planned figure: **Bayer pattern and sRGB curve.** Left, a Bayer mosaic with the interpolation neighborhood of one pixel; right, the sRGB transfer curve against linear light with a gradient shown both ways.

#### Back-projection: from pixel to ray
- Invert the chain: `d = K⁻¹ (u, v, 1)ᵀ` is the ray direction in camera coordinates (after undistorting). All points `λ d` for `λ > 0` project to the same pixel.
- A pixel plus a metric depth Z gives a 3D point: `X = Z · K⁻¹ (u, v, 1)ᵀ`, i.e. `X = (u − cx) Z / fx, Y = (v − cy) Z / fy, Z`. This is the step behind food portion estimation, see the food case study and lesson 08.1.
- A pixel plus a known plane gives a 3D point by ray-plane intersection. This is the step behind shelf rectification and table-plane volume.
- Scale ambiguity from one image: size and distance trade off, so metric answers need a depth map, a reference object or a plane at known distance. Error propagation: `ΔX / X ≈ ΔZ / Z + Δf / f`.
- Moving a point between frames: back-project, apply `[R | t]`, project again. This reappears in lesson 03.1.
> Planned code: **Depth map to point cloud with NumPy.** Build a pixel grid, apply the back-projection formula with K to a metric depth map in a vectorized way, and print the resulting 3D bounding box of a masked region.
> In practice: for metric answers from one image, budget the error: relative depth error plus relative focal error, and a cube of it for volumes; calibrate with tilted boards at the shipping focus and zoom, check the per-view error, and compare f_x from two disjoint halves of your views before trusting the result; measure light only in linear light or raw. For training, any consistent pipeline works, as long as train and test do the same thing; when a pixel must become a 3D point, decide where the missing scale comes from first: a depth map, a known plane or a reference object.

**Further reading:** Zhang, A Flexible New Technique for Camera Calibration (MSR-TR-98-71) (the method behind cv2.calibrateCamera, with the degenerate cases and real-data tables); OpenCV tutorial: Camera Calibration (the standard checkerboard workflow with undistortion and the reprojection error check, in short code)

**Check yourself**
1. A pixel has depth 0.50 m and an uncertainty of 2 cm. How does that propagate to its X coordinate, and what extra error does a 1 percent focal length error add?
2. A calibration reports 0.30 px RMS, but fx is 880 from the first 7 views and 940 from the last 7. What does that tell you, and what do you change?
3. A pipeline downsizes a photo by averaging 2 × 2 blocks of stored sRGB values, then reads a surface's brightness from the result. Where is the error, and how do you fix it?

### 02.1 Filters and edges
`/course/02-1-filters-and-edges` · Part 1 · chips: convolution, filters, gradients, Canny, morphology
**Goal:** Learn the neighborhood operations that still run inside production pipelines: filtering, edge detection and cleaning up masks.
**Refresher:** Pixels are (u, v) and arrays are indexed img[v, u], as set in module 00. The FFT remark in the separable-kernels section needs only the idea of frequency, which is explained from scratch in the blur section.
**Builds on:** 00 The map
**Related (optional):** 01.1 The camera model

#### Images as arrays and convolution
- An image as a `H × W × C` array, sampling and quantization, and neighborhoods. Linear filtering as a sliding weighted sum.
> Planned widget: **Kernel playground.** Pick or edit a 3×3 kernel and see the filtered image next to the original, with the kernel sum and a flip-versus-no-flip toggle.

#### Correlation versus convolution
- Correlation slides the kernel as is, convolution flips it. `cv2.filter2D` computes correlation, and deep learning layers do too.
> How this goes wrong: **filter2D is correlation, not convolution.** A textbook kernel gives the opposite sign or a shifted result (305 where convolution gives -123); pass the kernel flipped with k[::-1, ::-1] and test with a single bright pixel.

#### Separable kernels, borders and the FFT
- Separable kernels: a 2D kernel that is an outer product of two 1D kernels costs `2k` instead of `k²` per pixel.
- Borders (zero, reflect, replicate), output size, and the FFT view for large kernels.
> Go deeper (advanced mode): **02A.1 Fourier and aliasing**, "The convolution theorem". The advanced page proves why convolution becomes multiplication in the Fourier domain and what that implies for filter design.

#### Filters: blur, sharpen, denoise
- Box and Gaussian blur: the Gaussian is separable, and its sigma sets the scale. `cv2.GaussianBlur`.
- Median filter for salt-and-pepper noise: nonlinear, preserves edges better than a mean.
- Bilateral filter: weights by spatial distance and intensity difference, smooths flat areas and keeps edges. Cost and the halo artifacts.
- Sharpening as the original plus a scaled high-pass (unsharp mask). Why denoising before differentiation matters.
> Planned figure: **Frequency on one image row.** Brightness along a row (slow wave plus fast wiggle) before and after a 5-pixel box blur, with the pixel-to-pixel change below, which shows why blurring is low-pass and why derivatives amplify noise.

#### Gradients and edges
- Finite differences and the Sobel kernels give `Gx, Gy`, magnitude `√(Gx² + Gy²)` and direction `atan2(Gy, Gx)`.
- Canny step by step: Gaussian smoothing, gradient, non-maximum suppression along the gradient direction, double threshold, hysteresis tracking. `cv2.Canny` thresholds.
- Laplacian and zero crossings, and why second derivatives amplify noise.
- What edges are still used for: document and shelf-edge lines, Hough lines, preprocessing for contour finding.
> Planned figure: **Canny in five panels.** The same image after smoothing, gradient magnitude, non-maximum suppression, double threshold and hysteresis, side by side.
> How this goes wrong: **Sobel on a uint8 image loses every edge that goes from bright to dark.** The right edge of a bright square reads 0 and half the edge pixels vanish; request cv2.CV_32F (or CV_16S) output and convert back only for display.
> Go deeper (advanced mode): **02A.2 Pyramids and resizing**, "Gaussian and Laplacian pyramids". The advanced page builds Gaussian and Laplacian pyramids and shows how they split an image into frequency bands.

#### Morphology and connected components
- Erosion, dilation, opening, closing, gradient and top-hat on binary masks. Structuring elements. `cv2.morphologyEx`.
- Thresholding first: global, Otsu, adaptive. Cleaning noisy masks from a network or background subtractor.
- Connected components with stats (`cv2.connectedComponentsWithStats`): label, area, bounding box, centroid. 4 versus 8 connectivity. Contours and `cv2.findContours`.
- Typical use: counting blobs, filtering small regions, turning a segmentation mask into instances and measurements (lesson 06.2).
> In practice: take gradients in CV_32F, and smooth first. A uint8 output silently drops half the edges, and noise grows in every derivative; pick the filter by the noise: Gaussian for Gaussian noise, median for salt-and-pepper, bilateral when edges must survive. Use sepFilter2D or GaussianBlur for big kernels, and set the border mode on purpose; clean masks with opening and closing and count components with an area filter before you trust a blob count.

**Further reading:** Canny, A Computational Approach to Edge Detection (IEEE TPAMI 8(6), 1986) (the original edge detector; the first sections explain why smoothing, thinning and two thresholds are the right design)

**Check yourself**
1. Why is a 3×3 Gaussian applied as two 1D passes cheaper, and for which kernels does the trick fail?
2. Why does cv2.filter2D with a Sobel x kernel give the opposite sign to a textbook convolution?
3. A thresholded mask of 5 bright disks gives 14 connected components. You apply opening, then closing, and get 5. Why does opening remove the extra 9, and what would closing alone have done?

### 02.2 Features, homography and RANSAC
`/course/02-2-features-and-homography` · Part 1 · chips: corners, SIFT / ORB, homography, RANSAC
**Goal:** Find and match keypoints between images, and fit a homography that survives wrong matches.
**Refresher:** Image gradients and Sobel responses from gradients and edges feed the corner detector, and Gaussian blur from filters builds scale space. The homography section uses homogeneous coordinates (a pixel as (u, v, 1), equal up to scale) from lesson 01.1 and the matrix K from intrinsics. The DLT step needs the SVD, refreshed in the linear algebra course.
**Builds on:** 01.1 The camera model, 02.1 Filters and edges
**Used in:** Shelf 04 Shelf geometry with a homography; Food 03 Metric scale: depth and reference objects

#### Corners and keypoints
- The aperture problem: edges are ambiguous along their direction, corners are not. A good keypoint changes in every direction.
- Harris: the structure tensor `M = Σ w [[Ix², Ix Iy], [Ix Iy, Iy²]]` and the response `R = det(M) − k · trace(M)²`, with `k ≈ 0.04 to 0.06`. Reading eigenvalues: both large is a corner.
- Shi-Tomasi (`cv2.goodFeaturesToTrack`) uses the smaller eigenvalue. FAST for speed.
- Scale: a corner at one scale is not one at another. DoG scale space, the difference of Gaussians as a band-pass, and extrema across space and scale (the SIFT detector).
- Central equation: `R = det(M) − k · trace(M)²`
> Planned figure: **Gradient clouds.** Each dot is the gradient of one pixel in a window; the cloud is a point for flat, a line for an edge and two lines for a corner, and the eigenvalues of M measure its spread.

#### Descriptors: SIFT and ORB
- A descriptor summarizes a patch so the same point matches across views. Needs invariance to scale, rotation and brightness.
- SIFT: orientation from a gradient histogram, then a 4×4 grid of 8-bin histograms gives a 128-d float vector. Compared with L2 distance.
- ORB: oriented FAST keypoints plus rotated BRIEF, a 256-bit binary string compared with Hamming distance (XOR and popcount). Much faster, a little less robust.
- Matching: brute-force or FLANN, and Lowe's ratio test (best distance below about 0.75 times second best) plus cross-check. `cv2.SIFT_create`, `cv2.ORB_create`, `cv2.BFMatcher`.
- Where learned features (SuperPoint, LightGlue) improve on this, pointing to lesson 03.2.
> Reading the paper: **Distinctive Image Features from Scale-Invariant Keypoints (Lowe, IJCV 60(2), 2004).** Read Section 3 (Figures 1 and 2), Sections 5 and 6.1 (Figure 7) and Section 7.1, and study Figure 11, where the distance ratio separates correct from wrong matches below about 0.8.
> Go deeper (advanced mode): **07B Tracking and 3D from motion**, "Sparse correspondence and invariant descriptors". The advanced page explains what makes a descriptor invariant and connects sparse matching to dense motion estimation.

#### Homography
- A plane seen by two cameras, or a rotating camera, relates by `x′ ≃ H x` with a 3×3 matrix `H`, defined up to scale: 8 degrees of freedom.
- DLT from four point correspondences: each pair gives two linear equations, stack them into `A h = 0`, solve with SVD (`h` is the last right singular vector). Normalize coordinates first.
- More than four points: least squares, and then the outlier problem. `cv2.getPerspectiveTransform`, `cv2.findHomography`, `cv2.warpPerspective`.
- Uses: rectifying a shelf bay, document scanning, panoramas, ground-plane mapping. The link to the plane-induced homography `H = K2 (R + t nᵀ / d) K1⁻¹` for the plane `nᵀX1 = d` (docs/CONVENTIONS.md). See shelf geometry.
- Central equation: `x′ ≃ H x,   H = 3×3, 8 DoF`
> Planned widget: **Homography and RANSAC lab.** Drag four corners to rectify a shelf image; add outlier matches and watch RANSAC find the consensus set. Shows H, inlier count and reprojection error live.
> How this goes wrong: **A homography fitted on raw pixel coordinates.** A hand-written DLT drifts on a 4000 by 3000 photo (condition number 4.9e10, 2.1 px error); normalize both point sets first, solve, then undo the normalization.
> In the wild: **Panorama stitching in OpenCV.** cv2.Stitcher chains ORB features, a 0.7 ratio test, RANSAC homographies, bundle adjustment, seam finding and multi-band blending, which is this page's pipeline plus a few steps.

#### RANSAC
- Loop: sample a minimal set (4 pairs for H), fit a model, count inliers under a pixel threshold, keep the best, refit on all inliers.
- Iteration count `N = log(1 − p) / log(1 − wˢ)` for confidence `p`, inlier ratio `w` and sample size `s`. Worked example: `w = 0.5, s = 4, p = 0.99` gives about 72 iterations.
- Variants and practice: adaptive N, MSAC and MAGSAC scoring, PROSAC for sorted matches, `cv2.RANSAC` and `cv2.USAC_MAGSAC` flags, and threshold choice.
- Failure modes: degenerate samples (collinear points), wrong threshold, many inliers on the wrong plane.
> Planned code: **Match, estimate H, warp.** Detect ORB features in two images of the same shelf, match with ratio test, cv2.findHomography with RANSAC, report the inlier ratio and warp one image onto the other.
> In practice: choose the descriptor with its distance: SIFT with L2, ORB with Hamming. Apply the ratio test (0.7 to 0.8) before anything else, and expect some wrong matches to survive it; never fit a homography to raw matches. Use RANSAC with a pixel threshold of 1 to 3 px at your image size, then refit on the inliers, and check where the inliers lie in the image; normalize coordinates in any DLT you write yourself, and prefer cv2.findHomography when you can; plan for the failure case: when a view change is large or the texture is repetitive, matches and inlier ratios collapse, and learned matchers are the next step.

**Further reading:** Fischler and Bolles, Random Sample Consensus (Communications of the ACM, 1981) (the original RANSAC paper; short, and the first pages already contain the whole idea); OpenCV tutorial: Feature Matching + Homography to find Objects (this page's pipeline in about thirty lines on real photos, with the inlier mask drawn)

**Check yourself**
1. You match ORB features across two shelf photos and 40 percent of matches are wrong. How many RANSAC iterations does a 99 percent confidence need for a homography, and what changes if you drop to an affine-only model?
2. A Harris response is large along an edge but not at a corner on your image. What is the likely cause in the structure tensor, and which parameter would you check?
3. With the ratio test at 0.75, 97 percent of your ORB matches are correct. Why do you still run RANSAC before trusting a homography, and what does the ratio test do that a plain distance threshold does not?

### 03.1 Two-view geometry
`/course/03-1-two-view-geometry` · Part 1 · chips: epipolar geometry, essential / fundamental, pose recovery, triangulation
**Goal:** See how two views of the same points pin down camera motion and 3D structure, and learn the constraint that classical and learned reconstruction both rest on.
**Refresher:** From lesson 01.1: a 3D point lands on the pixel x ≃ K[R | t]X and the camera center is C = -Rᵀ t. From lesson 01.2: a pixel back-projects to a ray, not a point. From lesson 02.2: a homography relates two views of a plane, the DLT recipe fits it, RANSAC survives wrong matches, and coordinates are normalized before any DLT. This lesson reuses all of it for two views of a general scene.
**Builds on:** 01.1 The camera model, 01.2 Calibration, color and back-projection, 02.2 Features, homography and RANSAC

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
> How this goes wrong: **Eight-point algorithm on raw pixels.** F looks plausible but epipolar lines miss true matches by tens of pixels; normalize the points, solve, enforce rank 2, then undo with F = T_2^T F_n T_1.
> Reading the paper: **In Defense of the Eight-Point Algorithm (Hartley, IEEE TPAMI 19(6), 1997).** Read Section 2, the isotropic scaling recipe in Section 5.1 and the plots in Section 7.3, and study Figure 8, where normalized fits stay accurate as the number of matches grows.

#### Recovering pose and triangulating
- SVD of E gives four `(R, t)` candidates. The cheirality check keeps the one with the points in front of both cameras. `cv2.recoverPose`.
- Scale ambiguity: `t` is known only up to scale from two views. A reference length, known baseline or metric depth fixes it.
- Triangulation: linear DLT from two projection matrices, then nonlinear refinement of reprojection error. `cv2.triangulatePoints`. Poor with small baseline, good with wide baseline but harder matching.
- Perspective-n-Point to localize a camera against known 3D points: `cv2.solvePnPRansac`.
> Planned code: **Two-view pose and sparse cloud.** Match SIFT features in two images, estimate E with RANSAC, recoverPose, triangulate inliers and print the reprojection error and the number of points with positive depth.
> How this goes wrong: **cv2.triangulatePoints with N by 2 points, or without the division.** No error, but the output has the wrong shape or tiny homogeneous values; pass 2 by N float arrays and divide by the fourth row.
> Go deeper (advanced mode): **07B Tracking and 3D from motion**, "Infinitesimal versus finite triangulation". The advanced page compares triangulation from small motions with the finite two-view case used here.
> In practice: pick the model from the scene and the motion. A general 3D scene with a moving camera needs E or F. A flat shelf front, or a camera that only rotates, needs a homography, and F from those matches is arbitrary; normalize coordinates before any DLT you write yourself, and always check an estimated F in pixels on matches you did not fit (epipolar distance or Sampson error). Library functions normalize for you; state where the scale comes from before you report meters: a calibrated baseline, a known object, a depth sensor. Two views alone give none; check the OpenCV shapes: triangulatePoints wants 2 by N and returns 4 by N homogeneous, and recoverPose returns a unit-length t.

**Further reading:** OpenCV tutorial: Epipolar Geometry (a short script that estimates F with findFundamentalMat and draws epipolar lines on real photos)

**Check yourself**
1. Given E, why are there four candidate poses and how does the cheirality test pick one? What remains unknown about t?
2. Why does the 8-point algorithm fail for a purely planar scene, and what would you estimate instead?
3. You move camera 2 forward along its optical axis (tx = 0, tz < 0, no rotation). Where are the epipoles, and what do the epipolar lines look like?

### 03.2 Stereo, SfM and SLAM
`/course/03-2-stereo-sfm-and-slam` · Part 1 · chips: stereo, disparity, structure from motion, bundle adjustment, SLAM
**Goal:** Scale two views up to rectified stereo, whole photo collections and live camera tracking, and see where learned methods take over.
**Refresher:** From lesson 03.1: two views constrain a match to an epipolar line, E gives the relative pose up to scale, and triangulation and PnP turn matches and poses into 3D points and new camera poses. From lesson 02.2: RANSAC removes wrong matches. This lesson puts those pieces into a stereo rig, a many-image pipeline and a moving camera.
**Builds on:** 02.2 Features, homography and RANSAC, 03.1 Two-view geometry
**Related (optional):** 01.1 The camera model
**Used in:** Food 04 From depth to volume

#### Stereo and disparity
- Rectification warps both images so epipolar lines are horizontal scanlines. `cv2.stereoRectify`.
- Disparity `d = xL − xR` and depth `Z = f B / d`. Depth error grows as `Z² / (f B)` times the disparity error, so far points are noisy.
- Matching: block matching, then semi-global matching (SGM, `cv2.StereoSGBM`) that aggregates costs along several directions. Occlusion, textureless regions and the left-right check.
- Learned stereo networks as drop-in replacements for the matcher; active stereo and depth sensors for textureless scenes.
- Central equation: `Z = f B / d`
> How this goes wrong: **Using StereoSGBM output as pixels.** Every object appears about 16 times too close; divide the int16 output by 16, mask invalid pixels and use Z = f_x B / d on a rectified pair.

#### Structure from motion
- Pipeline: features, matching, geometric verification, initial pair, incremental registration with PnP, triangulation, repeat.
- Bundle adjustment: minimize `Σ ‖x_ij − π(K_i, R_i, t_i, X_j)‖²` over all cameras and points with a robust loss, using sparse Levenberg-Marquardt. Gauge freedom and fixed scale.
- Tools: COLMAP (incremental SfM) and GLOMAP (global SfM). What the output is (poses, sparse cloud) and what comes next (dense stereo, NeRF and Gaussian splats, lesson 08.2).
- Drift, loop closure at the SfM level, and failure on textureless or repetitive scenes.
> In the wild: **The camera poses behind NeRF and Gaussian-splat datasets.** The reference Gaussian splatting code expects COLMAP output (cameras, images and sparse points) and ships a convert.py that runs COLMAP on raw photos.

#### SLAM in one page
- SLAM is SfM run online with a map: track the camera frame to frame, keep a map, fix drift by loop closure.
- Pieces: visual odometry front end, local mapping, place recognition for loop closure, pose-graph optimization. ORB-SLAM3 as the reference design.
- Monocular scale ambiguity versus stereo, RGB-D and inertial sensors that fix scale. DROID-SLAM as a learned system.
- When to use SLAM versus offline SfM versus a fixed calibrated camera.

#### Where learning takes over
- Learned local features and matchers: SuperPoint with SuperGlue or LightGlue, and dense matching with LoFTR. They survive viewpoint and illumination changes where SIFT fails.
- Geometry stays as the verifier: RANSAC on learned matches, bundle adjustment on learned tracks.
- Feed-forward 3D: DUSt3R, MASt3R and VGGT regress pointmaps, poses and depth in one pass. What they replace and what they still need, in lesson 08.2.
- Practical rule: use learned matches plus classical geometry for accuracy you can audit, and feed-forward models for speed and robustness.
> Planned figure: **Classical versus learned reconstruction.** Two stacked pipelines: features, matching, RANSAC, BA on top; a feed-forward network on the bottom; shared outputs (poses, depth, points) marked.
> Go deeper (advanced mode): **08A Differentiable rendering**, "Learned structure from motion: scene coordinate regression". The advanced page shows how scene coordinate regression replaces matching with a network that predicts 3D points directly.
> In practice: for stereo, size the baseline for the farthest object you care about: depth error grows as Z^2/(f_x B). Convert SGBM output (divide by 16) and rectify first; after SfM, read the number of registered images and the mean reprojection error before you trust the cloud. A poor registration poisons every NeRF or splat trained on those poses; for repetitive or textureless scenes, expect confident wrong matches. Keep geometric verification on, and consider learned matchers; A moving monocular camera gives a map in arbitrary units that can drift. Add a stereo pair, depth or an IMU when you need meters, and do not use SLAM when a fixed camera needs only one calibration.

**Further reading:** Structure-from-Motion Revisited (Schonberger and Frahm, CVPR 2016) (the paper behind COLMAP: the incremental pipeline of this page, with the engineering that makes it robust)

**Check yourself**
1. A stereo rig has f = 800 px and B = 0.12 m. What depth error follows from a 0.5 px disparity error at Z = 2 m and at Z = 6 m?
2. Bundle adjustment: if you scale every 3D point and every camera translation by 10 and leave the rotations alone, what happens to the reprojection error, and what do you do about it?
3. COLMAP registers 40 of 120 photos of a supermarket aisle, and a splat trained on the poses looks like soup. What do you check first, and why?

## Part 2: Learned perception

### 04.1 Convolutional networks
`/course/04-1-convolutional-networks` · Part 2 · chips: CNNs, receptive fields, feature pyramids, ResNet
**Goal:** Understand how learned convolutional features work and why residual CNNs became the default backbone.
**Refresher:** This lesson builds on the hand-made filters of lesson 02.1 (a kernel slid over an image) and on the edge filters that a first CNN layer learns to imitate. It also uses the tensor layout (N, C, H, W) and the RGB, 0 to 1, mean and std preprocessing from module 00.
**Builds on:** 02.1 Filters and edges
**Related (optional):** 00 The map

#### From hand-made filters to learned ones
- A conv layer is the filter bank of lesson 02.1 with learned weights: `y = W ∗ x + b` per channel, then a nonlinearity. Weight sharing gives translation equivariance with few parameters.
- Layers compose from edges and textures to parts and objects. Pooling and strided convs give approximate invariance.
- Training in one page: cross-entropy loss, SGD or AdamW, data augmentation, batch norm, weight decay, schedule. `nn.Conv2d` and its shapes in NCHW.
- Why convnets beat hand-built features: features and classifier are optimized together on the task.
> Go deeper (advanced mode): **04A Symmetry and equivariance**, "Equivariance and invariance". The advanced page explains equivariance and invariance, why convolution is translation-equivariant, and when building in rotation equivariance pays off.

#### Receptive fields and feature pyramids
- Receptive field recursion: `r_out = r_in + (k − 1) · j_in` and `j_out = j_in · s`, with kernel `k`, stride `s` and cumulative jump `j`. Dilation multiplies `k − 1`. Effective receptive field is smaller and Gaussian-shaped.
- Stride and downsampling trade resolution for context and compute. Small objects need high-resolution features.
- Feature pyramids: a bottom-up backbone gives stages at strides 4, 8, 16, 32; FPN adds a top-down path with lateral connections so every scale has strong semantics.
- Why this matters downstream: detection heads attach to pyramid levels (lesson 05.1), segmentation decoders reuse them (lesson 06.1).
- Central equation: `r_out = r_in + (k − 1) · j_in,     j_out = j_in · s`
> Planned widget: **Receptive field visualizer.** Stack conv layers (kernel, stride, dilation) and watch one output unit's receptive field grow on the input grid, with the recursion values per layer.

#### ResNet and the modern CNN
- The degradation problem in deep plain nets, and the residual block `y = x + F(x)`: identity shortcut, gradient path, bottleneck block with 1×1, 3×3, 1×1 convs.
- ResNet as the default baseline and its descendants: ConvNeXt modernizes it with large kernels, LayerNorm, inverted bottlenecks and ViT-style training recipes.
- Efficient families for edge (depthwise separable convs, MobileNet-style) and the compute versus accuracy trade.
- Pretrained weights and why every project starts from them: `torchvision` and `timm` model zoos.
> Planned figure: **Residual block.** A plain block and a residual block side by side, with the gradient path through the shortcut highlighted.
> Reading the paper: **Deep Residual Learning for Image Recognition (He, Zhang, Ren and Sun, CVPR 2016).** Read Sections 3.1 and 3.2, Section 4.1 and Figure 3 with Table 1, and study Figure 4, where plain nets get worse with depth in training error and ResNets do not.
> How this goes wrong: **Feature-pyramid shapes break on odd input sizes.** A 200 by 200 crop crashes at the top-down merge (13 versus 14) or silently misaligns lateral and upsampled maps; pad or resize the input to a multiple of the largest stride (32) and upsample to the lateral map's size instead of a fixed factor of 2.
> In practice: reach for a pretrained ResNet or ConvNeXt first. It is the baseline every other choice must beat, and it exports cleanly to ONNX, TensorRT and Core ML; compute the receptive field and stride of the feature map you attach a head to, and compare them with the smallest and largest object you must find. The theoretical field is an upper bound; the effective one is smaller; for dense tasks, use an FPN or another pyramid so that every stride has strong semantics, and keep the input side a multiple of the largest stride; on edge hardware, count latency on the device, not FLOPs. Depthwise separable layers cut multiply-adds by about 8x but can be memory-bound; with small batches, check what BatchNorm is doing before you blame the architecture (the next lesson shows the failure).

**Further reading:** Computing Receptive Fields of Convolutional Neural Networks (Araujo, Norris and Sim, Distill 2019) (The recursion used above, with interactive diagrams and the effect of padding)

**Check yourself**
1. Three 3×3 convs with stride 1, 2, 1 in sequence: what is the receptive field of an output unit on the input? How does adding dilation 2 to the last change it?
2. Why does a residual block help very deep networks train, in terms of the gradient?
3. A stage maps 64 channels to 128 with a dense 3×3 conv. A colleague proposes a depthwise separable replacement to save compute on a phone. How many weights does each use, and why might the phone still not get 8x faster?

### 04.2 Transformers and pretraining
`/course/04-2-transformers-and-pretraining` · Part 2 · chips: ViT, self-supervised, DINOv2 / v3, CLIP, choosing a backbone
**Goal:** See how vision transformers and self-supervised or image-text pretraining produce general features, and how to pick and adapt a backbone.
**Refresher:** Lesson 04.1 showed how a convolution learns its kernels and shares them across positions. You will reuse its receptive fields and feature pyramids (here a transformer sees the whole image from layer one) and its ResNet and ConvNeXt baselines, which the backbone chooser below compares against the newer models.
**Builds on:** 04.1 Convolutional networks
**Related (optional):** 02.1 Filters and edges
**Used in:** Shelf 03 Recognizing the SKU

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
> Go deeper (advanced mode): **04B Representation learning**, "Self-distillation and the DINO family". The advanced page derives self-distillation and explains how DINO avoids collapse without negative pairs.

#### CLIP and image-text embeddings
- Two encoders map images and captions to one space. Contrastive InfoNCE loss over a batch: maximize the diagonal of the similarity matrix, softmax across rows and columns, with a learned temperature.
- SigLIP replaces the softmax with a per-pair sigmoid loss, which removes the batch-wide normalization and scales more easily. SigLIP 2 adds more objectives and better dense features.
- Uses: zero-shot classification by text prompts, image retrieval, and the vision towers of many VLMs (module 09) and open-vocabulary detectors.
- Limits: weak counting, spatial relations and fine-grained attributes; prompt wording sensitivity; dataset bias.
> Planned figure: **Contrastive batch.** An image-text similarity matrix for a batch of 6 pairs, with the InfoNCE target diagonal and the sigmoid-loss positives and negatives marked.
> In the wild: **CLIP embeddings behind a dataset search engine.** Roboflow Universe stores more than 100 million CLIP embeddings in Elasticsearch so a text query retrieves images by meaning with no tags.

#### Choosing and adapting a backbone
- A decision table: task (classify, detect, segment, retrieve), data size, latency target, hardware and license. Start from a strong pretrained model, not from scratch.
- Adaptation ladder: frozen features plus a linear head, partial fine-tuning, full fine-tuning, parameter-efficient (LoRA, adapters). Learning rate for backbone versus head, layer-wise decay.
- Resolution and augmentation choices, class imbalance, and evaluating on data that matches deployment.
- Typical defaults per case study: DINOv2 or SigLIP embeddings for SKU retrieval, a CNN or small ViT backbone for a detector, and a pose backbone for falls.
> Planned table: **Backbone chooser.** Rows are ResNet, ConvNeXt, ViT, Swin, DINOv2, CLIP or SigLIP; columns are strengths, data needs, dense-task quality, edge friendliness and typical use in the three case studies.
> How this goes wrong: **Inference preprocessing differs from training.** No error but accuracy falls below validation (BGR read as RGB or a missing divide by 255); take the transform from the weights and keep one golden image with a stored output.
> How this goes wrong: **Fine-tuning with BatchNorm in train mode on tiny batches.** Loss is noisy and eval is worse than training promised; use batches of tens per device, or keep BatchNorm in eval() or frozen.

**Further reading:** torchvision: models and pre-trained weights (Each weights entry lists the exact preprocessing it was trained with, and how to get it); CS231n: transfer learning (Short rules of thumb for when to freeze, fine-tune and set learning rates)

**Check yourself**
1. A ViT with 16 px patches runs on 224 px input. You move to 448 px. How many tokens and how much attention cost do you get, and what are two ways to keep it affordable?
2. You have 500 labeled images of retail products. Compare frozen DINOv2 features plus a linear head against fine-tuning a ResNet, and say which you try first and why.
3. You zero-shot classify shelf crops with CLIP using the prompts 'a photo of a cereal box' and 'a photo of a bottle', then softmax over the two scores. An empty-shelf crop still gets 0.93 for 'cereal box'. Why, and what would you change?

### 05.1 How detectors work
`/course/05-1-how-detectors-work` · Part 2 · chips: YOLO, anchors, NMS, DETR / RT-DETR
**Goal:** Turn an image into boxes with classes and scores, and see how two-stage, one-stage and set-prediction detectors get there.
**Refresher:** Detection sits on the backbone and feature pyramid of lesson 04.1: every box comes from a feature map whose cells have a stride and a receptive field. Pixel coordinates follow lesson 01.1: (u, v) with the origin at the top-left. Classification metrics from lesson 04.1 (accuracy, top-k) do not carry over, because a detector's output is a set, so this lesson builds its own.
**Builds on:** 04.1 Convolutional networks
**Related (optional):** 01.1 The camera model
**Used in:** Shelf 02 Detecting dense, small products; Fall 02 People, poses and tracks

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
> How this goes wrong: **Boxes shifted after a raw ONNX or TensorRT export.** Every box sits too low or too far right by a constant amount; keep the letterbox scale and pad and invert both, and test the round trip on one image with a known box.
> Reading the paper: **You Only Look Once: Unified, Real-Time Object Detection (Redmon, Divvala, Girshick and Farhadi, CVPR 2016).** Read Section 2.1 and Section 2.4 (why one cell fails on groups of small objects) and Section 4.2, and study Figure 2, the 7 x 7 x 30 output tensor.

#### Non-maximum suppression
- Why dense detectors output many overlapping boxes per object.
- Greedy NMS: sort by score, keep the top box, drop all boxes with `IoU > τ` against it, repeat. Per-class versus class-agnostic. `torchvision.ops.nms` and `batched_nms`.
- Failure in crowds: a high `τ` keeps duplicates, a low `τ` deletes true neighbors. Soft-NMS, Weighted Boxes Fusion, and learned or end-to-end alternatives.
- Cost: NMS is sequential and hurts latency on edge runtimes, one reason to prefer NMS-free heads.
> Planned widget: **NMS and IoU playground.** Drag boxes, set IoU and score thresholds, step through greedy NMS and see which boxes survive and why.
> How this goes wrong: **The shelf count drops exactly where products are packed.** Boxes look right but counts fall in packed rows and lowering the score threshold does not help; plot count against the IoU threshold, and use Soft-NMS, an NMS-free head or tiling if no value works.

#### DETR and set prediction
- DETR: backbone, transformer encoder-decoder and a fixed set of object queries. Each query outputs one box and class, or "no object".
- Hungarian matching assigns predictions to ground truth one-to-one on a cost of class probability plus L1 and GIoU box terms. The set loss then removes the need for NMS.
- Slow convergence and small-object weakness of the original, fixed by Deformable DETR (sparse multi-scale attention) and denoising training.
- Real-time variants: RT-DETR, D-FINE and RF-DETR, and when they compete with YOLO on speed and accuracy.
> Planned figure: **Set prediction with Hungarian matching.** A bipartite graph between 6 queries and 3 ground-truth boxes with the optimal assignment highlighted and unmatched queries sent to "no object".
> In practice: convert to xyxy pixels at the boundary, and test the letterbox round trip on one image with a known box before trusting any exported model; for crowded scenes, tune the NMS threshold on packed images, not on mAP. If neighbors keep being deleted, change the suppression method (Soft-NMS, WBF, an NMS-free head) rather than the model; pick the detector family from the deployment runtime: YOLO is the safe export, and NMS-free heads remove a latency-sensitive op.

**Further reading:** You Only Look Once: Unified, Real-Time Object Detection (a short paper that states detection as one regression from image to boxes, and a good first paper to read); End-to-End Object Detection with Transformers (DETR) (the set-prediction and Hungarian matching idea from this lesson, in its original form)

**Check yourself**
1. Two boxes of the same product overlap with IoU 0.6 in a crowded shelf photo. What does greedy NMS at 0.5 do, and what are two ways to avoid losing the real second box?
2. A DETR-style model with 100 queries runs on an image with 7 products. What do the other 93 queries output, and why can the model skip NMS?
3. You export a YOLO model and, on a 1920 x 1080 frame at imgsz 640, every box is about 420 px too low. Before touching the model, what do you check, and why is the error constant rather than proportional to box size?

### 05.2 Measuring and counting
`/course/05-2-measuring-and-counting` · Part 2 · chips: precision / recall, mAP, small objects, density maps, open vocabulary
**Goal:** Measure a detector honestly, count objects that are small and packed, and detect classes you never trained on.
**Refresher:** Lesson 05.1 built the pipeline: boxes and IoU, one-stage and query-based heads, and non-maximum suppression to remove duplicates. This lesson asks how to tell whether such a detector is good, and how to get a trustworthy count out of it.
**Builds on:** 05.1 How detectors work
**Related (optional):** 04.1 Convolutional networks; 04.2 Transformers and pretraining
**Used in:** Shelf 02 Detecting dense, small products; Shelf 03 Recognizing the SKU; Fall 01 The problem, the metrics and the costs; Fall 04 False alarms versus missed falls

#### Measuring detectors: precision, recall, mAP
- A prediction is TP if its class matches and IoU with an unmatched ground-truth box passes a threshold. Precision `TP / (TP + FP)` and recall `TP / (TP + FN)`.
- Sweep the confidence threshold to trace the PR curve. Average precision is the area under it (interpolation details differ by benchmark).
- COCO mAP@[.5:.95]: AP averaged over IoU thresholds 0.50 to 0.95 in steps of 0.05 and over classes. AP50, AP75 and size-split AP for small, medium, large objects. Max detections per image can cap counts.
- Choosing an operating point in production: pick the score threshold from the PR curve and cost, not the mAP. Calibration and per-class thresholds.
> Planned widget: **PR curve builder.** Slide the confidence threshold, see TP and FP change, and watch the precision-recall curve fill in with AP shown.
> How this goes wrong: **Your mAP does not match the paper's, with the same model.** A released checkpoint scores 0.92 where the card says 0.76; write the protocol (metric, IoU thresholds, detection cap, split) next to every number and use the official evaluator.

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
> In the wild: **Counting empty frames: MegaDetector on camera traps.** Wildlife researchers run a three-class detector and discard every frame with no detection above a confidence threshold, so empty frames never reach a human reviewer.

#### Open-vocabulary detection
- Detect classes named at inference time by text. Training aligns region features with text embeddings.
- Grounding DINO (text-conditioned DETR-style), OWL-ViT and OWLv2 (CLIP-based), YOLO-World and YOLOE (fast, YOLO-style).
- Strengths: no labeling for a first pass, new products or hazards on demand. Weaknesses: attribute and fine-grained names, counting, threshold tuning, speed. Use as auto-labelers to bootstrap a closed-set model.
- Where it leads: module 09 for VLMs and SKU recognition.
> Planned table: **Detector families compared.** Rows are Faster R-CNN, YOLO, DETR variants and open-vocabulary models; columns are NMS need, speed class, small-object handling, label cost and typical use.
> In practice: for counting, tune the score threshold on packed images with true counts, not on mAP. Choose the operating point from the PR curve or the count-versus-threshold curve on deployment data; quote every metric with its protocol (IoU thresholds, detection cap); use tiling plus an overlap-aware merge for small objects, a density map as a cross-check, and an open-vocabulary model to bootstrap labels, not to ship.

**Further reading:** COCO detection evaluation metrics (the exact definition of the twelve numbers behind mAP@[.5:.95], including the detection cap)

**Check yourself**
1. A detector has mAP@[.5:.95] of 0.40 but your application counts objects at a fixed score threshold. Why can the count still be wrong, and what do you plot to choose the threshold?
2. For counting 200 tiny packed items per image, when would you prefer a density map over detect-and-count, and what do you lose?
3. A model scores 0.8 AP50 but 0.35 AP75. What does that tell you, and what would you change?

### 06.1 Segmentation models
`/course/06-1-segmentation-models` · Part 2 · chips: semantic / instance / panoptic, U-Net, Mask R-CNN, Dice and IoU
**Goal:** Label every pixel, separate instances, and measure masks with the right losses and metrics.
**Refresher:** Segmentation reuses the backbone and feature pyramid of lesson 04.1 and the detection ideas of lessons 05.1 and 05.2: IoU (now over pixels instead of boxes), average precision and Hungarian matching. Mask cleanup uses morphology and connected components from lesson 02.1.
**Builds on:** 04.1 Convolutional networks, 05.1 How detectors work
**Related (optional):** 02.1 Filters and edges; 04.2 Transformers and pretraining; 05.2 Measuring and counting

#### Three kinds of segmentation
- Semantic: one class per pixel, no instances. Instance: one mask per object, "things" only. Panoptic: both, with every pixel assigned a class and an instance ID, "stuff" and "things".
- Output formats: `H × W` label map, a list of binary masks, RLE and polygons. COCO mask encoding.
- Which to use: semantic for regions (plate, table, floor), instance for countable objects, panoptic for a full scene parse.
> Planned widget: **Prompt-to-mask sandbox.** Click positive and negative points on a toy image and watch a simulated promptable mask update; toggle semantic versus instance labels to see the same pixels grouped two ways.

#### Encoder-decoder networks
- FCN: replace the classifier with convs and upsample. Skip connections recover spatial detail.
- U-Net: symmetric encoder-decoder with concatenated skips. The workhorse for medical and small-data tasks.
- DeepLabv3+: atrous (dilated) convs, atrous spatial pyramid pooling for multi-scale context, and a light decoder.
- Practical choices: output stride, upsampling (bilinear versus transposed conv), backbone from lesson 04.2, class imbalance.
> Planned figure: **U-Net skeleton.** Encoder stages down, decoder stages up, with skip connections drawn and feature map sizes labeled.
> How this goes wrong: **Resizing a label mask like a photo.** Ghost classes appear along boundaries between two others and boundary loss spikes; resize label maps with nearest-neighbor, and assert np.unique(mask) stays within valid class IDs.

#### Mask R-CNN and instance masks
- Faster R-CNN plus a mask branch: RoIAlign (no quantization) crops features per box, and a small FCN predicts a binary `28 × 28` mask per class.
- Detect first, segment second: mask quality depends on box quality, masks are low resolution, and crowded overlap is hard.
- Instance outputs in practice: `torchvision.models.detection.maskrcnn_resnet50_fpn`, YOLO segmentation heads with prototype masks.
- Postprocess: paste masks into the image, threshold, remove small components.

#### Query-based segmentation
- Mask2Former: object queries decode into mask embeddings, dot products with per-pixel embeddings give masks, and Hungarian matching trains them (as in DETR, lesson 05.1). One architecture for semantic, instance and panoptic.
- Masked attention restricts each query to its current mask region, which speeds convergence.
- When to use: panoptic or mixed tasks and when you want a single model across label types.
- Cost: heavier than YOLO-style heads. Distillation or promptable models cover many edge cases.

#### Losses and metrics
- Pixel cross-entropy and its imbalance problem. Dice loss `1 − 2 |A ∩ B| / (|A| + |B|)` and IoU loss for small foreground. Focal and boundary-aware variants.
- Metrics: pixel accuracy (misleading), mean IoU per class, Dice, boundary IoU. Instance AP on masks. Panoptic quality PQ = SQ × RQ (segmentation quality times recognition quality).
- Label noise and boundary ambiguity, and why a 1-pixel boundary error matters for small objects and for measurements.
- Confusion between "evaluate the mask" and "evaluate the measurement derived from it".
- Central equation: `Dice = 2 |A ∩ B| / (|A| + |B|),     IoU = |A ∩ B| / |A ∪ B|`
> How this goes wrong: **Two IoU numbers for one model.** Your validation IoU is 0.55 and a colleague's script reports 0.89 on the same predictions; fix the protocol (per-image or accumulated, per-class mean, empty classes, ignore label) and state it with the number.
> In practice: pick the label type from the question: regions without a count need semantic, anything you count or measure needs instances; treat label maps as categories: nearest-neighbor resizing, fixed class IDs, and a stated ignore value. Check np.unique after every transform; write the metric protocol next to the number (per-image or dataset, per-class, empty classes), and for measurements report the error of the final number, not only IoU; start from a pretrained backbone and a simple decoder; reach for Mask2Former only when you need panoptic output or one model for several label types.

**Further reading:** Mask R-CNN (detect first, segment second, and the RoIAlign argument you computed above); U-Net: Convolutional Networks for Biomedical Image Segmentation (the skip-connection design behind the figure, written for small datasets); Masked-attention Mask Transformer for Universal Image Segmentation (the Mask2Former paper: one query-based model for semantic, instance and panoptic output)

**Check yourself**
1. A model labels all shelf pixels as "product" with 90 percent mIoU. Why can that still be useless for counting, and which segmentation type do you need?
2. Dice and IoU are monotonically related. Why do people still choose Dice as a loss, and which would you report?
3. A box edge sits at x = 13.7 on a stride-16 feature map. How far does RoIPool's rounding shift it in the image, and what does RoIAlign do instead?

### 06.2 Segment Anything and measurement
`/course/06-2-segment-anything` · Part 2 · chips: SAM 2 / SAM 3, prompts, masks to measurements
**Goal:** Use promptable foundation models to get masks with little or no training, and turn masks into areas, counts and sizes.
**Refresher:** This lesson uses the three label types and the metrics from lesson 06.1 (instance masks, IoU and the measurement-error warning), and the stand-in sandbox there for how positive and negative points steer a mask. Detector boxes come from lesson 05.1, and mask cleanup builds on morphology and connected components.
**Builds on:** 06.1 Segmentation models
**Related (optional):** 01.1 The camera model; 02.1 Filters and edges; 05.1 How detectors work
**Used in:** Food 02 Finding and naming the food

#### Segment Anything: SAM, SAM 2, SAM 3
- SAM: heavy ViT image encoder run once, light prompt encoder (points, boxes, masks) and a fast mask decoder that returns several candidate masks with scores. Trained on a very large mask dataset made with a data engine.
- SAM 2 adds video: a streaming memory of past frames and masks lets a prompt on one frame propagate through the clip. SAM 3 adds concept prompts: short noun phrases or image exemplars return all matching instances with IDs, in images and video.
- Lightweight variants for edge: MobileSAM and EfficientSAM.
- Using them well: prompt design (positive and negative points, boxes from a detector), automatic mask generation, class-agnostic output that still needs a label, and failure on thin structures, transparent items and fine boundaries.
- A common pipeline: detector or open-vocabulary model gives boxes, SAM gives masks, a classifier or VLM names them.
> Planned code: **Box-prompted masks with SAM.** Take detector boxes for a photo, pass them as box prompts to a SAM predictor, keep the highest-score mask per box and overlay them with their areas in pixels.
> How this goes wrong: **A box prompt in the wrong coordinate frame.** SAM returns a small blob or the wrong object although the box looks right on the thumbnail; pass the image and prompt in the same frame and draw the prompt on the exact array given to set_image.
> In the wild: **Promptable segmentation in consumer and science tools.** Meta reports SAM behind Backdrop and Cutouts on Instagram and in marine science for sonar images and coral reefs.
> Reading the paper: **Segment Anything (Kirillov et al., ICCV 2023).** Read Section 3, skim Sections 4 and 5, read Section 7.1 with Figure 9, and study Figure 4, where the encoder runs once and the light prompt encoder and decoder run per click.

#### From masks to measurements
- Per-mask stats: area (`cv2.contourArea` or pixel sum), centroid, orientation, convex hull, bounding box. Cleaning with the morphology tools of lesson 02.1.
- Pixels to metric: with a known scale or a depth map and K (lesson 01.2), pixel area becomes physical area, and mask plus depth becomes volume. This is the core of food segmentation.
- Mask quality targets for each downstream use: counting tolerates sloppy boundaries, volume does not.
- Tracking masks over time with SAM 2 and associating them with detections.
> In practice: for little labeled data, chain a detector for named boxes with a promptable mask model, and keep prompts and image in one coordinate frame; prefer a box prompt over a single point; add negative points only to cut away a neighbor that leaked in; always clean masks (close, open, drop small components) and reject low-solidity ones before measuring; pick the mask quality by the use: counting tolerates sloppy edges, area and volume do not. Convert pixels to metric only with a known scale or depth, and validate the final number against a measured truth.

**Further reading:** Segment Anything (the promptable task, the three-part model and the data engine, in one readable paper); SAM 2: Segment Anything in Images and Videos (the streaming memory that carries a mask through a clip)

**Check yourself**
1. You need food masks from a phone photo with no training data. Sketch a pipeline using SAM or SAM 3, and name where it will still fail.
2. You prompt SAM with a single point on a person's shirt and get a mask of only the shirt. What do you change to get the whole person, and why does that work?
3. A mask of a round plate has a pixel radius of 150 px and a 2 px boundary error. About how much does the area change, and what do you check before converting it to cm^2?

### 07.1 Motion and tracking
`/course/07-1-motion-and-tracking` · Part 2 · chips: optical flow, SORT / ByteTrack, MOTA and IDF1
**Goal:** Estimate motion between frames and keep object identities across a video.
**Refresher:** Optical flow reuses the image gradients and the structure tensor of gradients and edges and corners and keypoints. Tracking starts from what a detector gives you after non-maximum suppression: boxes, scores and IoU between boxes. Pixel coordinates are (u, v), with v growing down.
**Builds on:** 02.2 Features, homography and RANSAC, 05.1 How detectors work
**Related (optional):** 01.1 The camera model; 03.1 Two-view geometry
**Used in:** Fall 02 People, poses and tracks

#### Optical flow
- Flow is the per-pixel 2D motion between frames. Brightness constancy `I(x + u, y + v, t + 1) = I(x, y, t)` linearizes to `Ix u + Iy v + It = 0`: one equation, two unknowns (the aperture problem again).
- Lucas-Kanade solves for `(u, v)` by least squares over a small window; pyramidal LK handles larger motion (`cv2.calcOpticalFlowPyrLK`). Farneback gives dense flow (`cv2.calcOpticalFlowFarneback`).
- Learned flow: RAFT builds an all-pairs correlation volume and refines flow with a recurrent update. CoTracker tracks arbitrary points over long clips.
- Uses and limits: motion cues, stabilization, background motion, occlusion, large displacement and lighting change.
- Central equation: `Ix u + Iy v + It = 0`
> Planned figure: **Flow field rendering.** A pair of frames, the sparse LK arrows and the dense flow color wheel image for the same motion.
> In the wild: **Video stabilization in the YouTube editor.** Google's L1 optimal camera path stabilizer tracks features, rejects outliers with RANSAC in 50 by 50 pixel cells and smooths a fitted 2D similarity path, which is the sparse flow recipe in miniature.
> Go deeper (advanced mode): **07A Optical flow**, "RAFT and learned flow". The advanced page derives flow from brightness constancy and shows how RAFT refines it with a cost volume and recurrent updates.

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
> Reading the paper: **ByteTrack: Multi-Object Tracking by Associating Every Detection Box (Zhang et al., ECCV 2022).** Read Section 3 with Algorithm 1, Figure 2 and the Section 4.2 ablation (Table 2, Figure 3), and study Figure 2, where a low-score occluded person keeps its ID through the second matching pass.

#### Tracking metrics
- MOTA combines misses, false positives and ID switches, and is dominated by detection quality. IDF1 measures identity consistency over the whole track.
- HOTA balances detection and association accuracy at multiple thresholds and is the current standard on many benchmarks.
- Which to report: IDF1 or HOTA when identity matters, as for fall events on one person. Always report with fixed detections to compare trackers fairly.
- Failure analysis: fragmentation, ID switches, and the time-to-reacquire after occlusion.
> How this goes wrong: **The detector's confidence cut-off hides the low-score boxes.** You switch to ByteTrack for its occlusion handling, yet IDs still break every time someone walks behind a shelf, exactly as with SORT; the detector's default confidence cut-off (often 0.25) removed the low-score boxes before the second pass. Run the detector at about 0.1 and let the tracker's high and low thresholds filter.
> In practice: track corner-like points with Lucas-Kanade and use dense flow for a motion cue, and expect both to fail on occlusion, lighting change and blur; start with ByteTrack on a detector run at a low confidence threshold, and add appearance matching only if you see look-alikes swap IDs after crossings; judge a tracker by IDF1 or HOTA on fixed detections, and look at ID switches per minute; MOTA alone hides identity breaks.

**Further reading:** ByteTrack: Multi-Object Tracking by Associating Every Detection Box (a short, readable tracking paper whose Algorithm 1 is the whole method); Ultralytics tracking mode (the arguments and tracker config files you will tune when you run ByteTrack or BoT-SORT on a detector); Auto-Directed Video Stabilization with Robust L1 Optimal Camera Paths (optical flow and feature tracks used for something that shipped)

**Check yourself**
1. Why does the brightness-constancy equation give one equation for two unknowns, and what does Lucas-Kanade assume to solve it? Where does that assumption break on a plain white wall?
2. In ByteTrack, what happens to a person whose detection score drops to 0.3 for three frames because of partial occlusion? Compare with SORT.
3. Tracker A scores MOTA 0.90 and IDF1 0.55 on a store-entrance clip. Tracker B scores MOTA 0.85 and IDF1 0.80 on the same detections. Which one do you pick to count unique shoppers, and why can A look better on MOTA?

### 07.2 Pose and action
`/course/07-2-pose-and-action` · Part 2 · chips: pose, keypoints, action recognition, real-time pipelines
**Goal:** Find body keypoints, classify actions from sequences, and fit the whole video pipeline into a frame budget.
**Refresher:** This lesson uses the per-frame boxes and track IDs from multi-object tracking, the Kalman coasting between detections from the same section, and the idea of a metric that thresholds a similarity, as tracking metrics do with IoU.
**Builds on:** 07.1 Motion and tracking
**Related (optional):** 04.1 Convolutional networks; 05.1 How detectors work
**Used in:** Fall 02 People, poses and tracks; Fall 03 From pose sequences to a fall decision

#### Human pose estimation
- Top-down: detect people, then estimate keypoints per crop. Bottom-up: detect all keypoints and group them (OpenPose). One-stage models such as YOLO pose predict boxes and keypoints together.
- Heatmap regression: predict one heatmap per joint, take the argmax with sub-pixel refinement. HRNet keeps high resolution throughout; ViTPose uses plain ViT backbones; RTMPose for real-time and edge.
- COCO keypoints (17) and the Object Keypoint Similarity: `OKS = Σ exp(−d_i² / (2 s² k_i²)) δ(v_i > 0) / Σ δ(v_i > 0)`, with scale `s` and per-joint constant `k_i`. Pose AP uses OKS thresholds like detection AP uses IoU.
- Failure modes: occlusion, unusual poses such as lying on the floor, low-resolution and low-light images. Confidence per keypoint and how to use it.
- 3D pose lifting in one line, and smoothing of 2D pose over time.
> Planned figure: **Heatmap pose.** A person crop with 17 keypoint heatmaps summarized, the argmax points and the skeleton overlay.
> How this goes wrong: **Keypoints in the wrong units or order.** A fall classifier scores well offline and then fires on every lean or never fires on the deployed camera; build one documented feature function (pixels over person height), store the keypoint name list with the model and assert its length.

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
> How this goes wrong: **Dropped frames read as faster motion.** After a stall a steady 5 px per frame becomes 15 and the Kalman prediction breaks the IoU gate; stamp frames at capture, use the real time step and cut windows by time.
> How this goes wrong: **Frame rate too low for the IoU gate.** IDs break on fast movers whatever the tracker; lower the detection rate and keep the tracking rate, and keep displacement per frame under about half a box width.
> In practice: turn keypoints into one documented feature (units, order, confidence cut-off) and test it per camera before training a classifier on it; budget for the worst frame, carry capture timestamps, and lower the detection rate before the tracking rate.

**Further reading:** Ultralytics pose estimation (the output format of YOLO pose models (pixel and normalized keypoints, per-keypoint confidence) that the feature functions in this lesson rely on)

**Check yourself**
1. You track a person lying on the floor and the pose model returns low-confidence keypoints. List two signals you would still use for fall detection, and say what they depend on.
2. A pipeline takes 26 ms per frame at 30 FPS, of which the 9 ms detector runs every second frame. What are the average and worst-case frame times, and what does the worst case mean for the queue?
3. A fall classifier takes a window of 30 frames, trained on 30 FPS video, with a stride of 15. The camera is replaced by one running at 15 FPS and the same code is used. What changes in context length and decision rate, and what could go wrong with accuracy?

## Part 3: Frontier

### 08.1 Depth and point clouds
`/course/08-1-depth-and-point-clouds` · Part 3 · chips: monocular depth, metric depth, point clouds, meshes
**Goal:** Recover depth from one image, make it metric, and turn it into point clouds and meshes.
**Refresher:** Depth becomes 3D through the intrinsics K and the back-projected ray of lessons 01.1 and 01.2. The disparity of a stereo pair and the camera poses from structure from motion come from lesson 03.2. Depth here is always Z along the optical axis.
**Builds on:** 01.1 The camera model, 01.2 Calibration, color and back-projection
**Related (optional):** 03.2 Stereo, SfM and SLAM; 04.2 Transformers and pretraining
**Used in:** Food 03 Metric scale: depth and reference objects; Food 04 From depth to volume

#### Depth from one image
- One image does not determine depth, so a network learns priors: familiar object sizes, occlusion order, texture gradients, the ground plane. Models: MiDaS, Depth Anything V2, Marigold (a diffusion prior).
- Three output types. Relative depth keeps only ordering. Affine-invariant depth is correct up to d ≈ s·d_true + t, often in disparity space. Metric depth is in meters.
- The scale-shift ambiguity: why training on mixed datasets forces scale-and-shift-invariant losses, and why the output of a relative model cannot be measured directly.
- Aligning a relative map to a few known depths by least squares, closed form for (s, t), and why you fit in the space the model predicts (disparity or depth).
- Failure modes: glass, mirrors, sky, thin structures, smeared depth edges, out-of-distribution scenes.
> Key equation: `d_metric ≈ s · d + t     (fit s, t by least squares on pixels with known depth)`
> Planned figure: **Relative, affine-invariant and metric depth side by side.** The same photo shown as three depth maps with a line plot of one scanline. The plot makes clear which transformations (monotone, scale and shift, none) each output type allows.
> How this goes wrong: **Relative depth read as meters.** The same plate has different widths in two photos of one table; anchor each image with its own scale and shift fit (card, known plane, sparse LiDAR) or verify a metric model against a known length.

#### Making depth metric
- Metric models: ZoeDepth, Metric3D v2, UniDepth, Depth Pro, and the metric variants of Depth Anything 3. Some condition on or predict the camera intrinsics, because depth scale and focal length are entangled.
- Anchoring a relative map instead: a reference object of known size, sparse LiDAR or time-of-flight samples, a known table plane, or sparse SfM points. Fit (s, t) with RANSAC to resist bad anchors (see lesson 02.2).
- Why metric depth can still be wrong: training range, indoor versus outdoor bias, unusual lenses and crops.
- Error propagation: a 5% scale error becomes about 15% in volume. The food case study leans on this in food chapter 03.
> How this goes wrong: **Glass, mirrors and shiny plates give holes or wrong depth.** Volume of a glass or steel item comes out near zero or wildly off; count valid depth pixels inside each mask and flag items below about 90 percent, then fill from a trusted plane or reduce glare.

#### Point clouds and meshes
- Back-projection with the intrinsics from lesson 01.2: X = Z · K⁻¹ [u, v, 1]ᵀ, so X = (u − cx) Z / fx and Y = (v − cy) Z / fy.
- Organized versus unorganized clouds, color attachment, voxel downsampling, normal estimation, statistical outlier removal in Open3D.
- Flying pixels at depth edges and how to mask them. Plane fitting with RANSAC, ICP for aligning clouds.
- Surfaces from points: Poisson reconstruction and TSDF fusion of many depth maps. Where meshes are worth it and where a height map is enough.
> Planned widget: **Depth-to-point-cloud viewer.** Adjust depth scale, shift and focal length; watch a depth map back-project into a rotatable point cloud and see wrong scale bend the geometry.
> Planned code: **Back-project a depth map in NumPy.** Build the pixel grid, apply the intrinsics inverse to get an N by 3 array, filter invalid pixels, and view it in Open3D. Then check the result against a known box size.
> How this goes wrong: **A K that does not match the image the model saw.** The cloud has the right shape but the wrong size or skew and changes with input resolution; after a resize use f' = s f and c' = s (c + 0.5) - 0.5, and after a crop subtract the origin.
> In practice: ask what a depth model outputs before you measure with it: relative, affine-invariant or metric, and depth or disparity. The checkpoint's card decides; anchor every image with its own (s, t) fit from spread-out known depths, and use RANSAC so one bad anchor does not poison it; keep K matched to the pixel grid of the depth map: update it on every resize or crop; mask flying pixels and invalid depth before back-projecting, and validate the cloud against a known length or a flat wall; budget scale error: volume errors are about three times the scale error.

**Further reading:** Depth Anything V2 (a current monocular depth paper; read how it is trained and what its output means before you measure with it)

**Check yourself**
1. A relative depth model gives disparity values on a plate scene. You know the table plane is flat and a card of known size lies on it. How would you recover metric depth, and which values would you fit?
2. Your back-projected point cloud looks correct but too narrow. Which intrinsic is probably wrong, and how does that differ from a wrong depth scale?
3. A 12 megapixel phone depth estimate has a 4% scale error. By how much is a portion volume off, and what does a 4% error in fx do instead?

### 08.2 NeRF, splatting and feed-forward 3D
`/course/08-2-neural-3d` · Part 3 · chips: NeRF, Gaussian splatting, DUSt3R / VGGT, choosing a method
**Goal:** Reconstruct a scene from many views with neural representations, and know when a feed-forward model is enough and which outputs are metric.
**Refresher:** Lesson 08.1 gave you metric depth and back-projected clouds, and showed why scale needs an anchor. Here the camera poses come from structure from motion, built on the intrinsics K.
**Builds on:** 03.2 Stereo, SfM and SLAM, 08.1 Depth and point clouds
**Related (optional):** 01.1 The camera model

#### Neural radiance fields
- A coordinate MLP maps a 3D point and view direction to density and color, with positional encoding so it can fit fine detail. Rays are r(t) = o + t·d.
- Volume rendering: sample points along each ray, compute transmittance Tᵢ = exp(−Σⱼ<ᵢ σⱼ δⱼ) and sum weighted colors. Training minimizes photometric error against posed images.
- Practical setup: COLMAP poses, hours of training for the original recipe, minutes with Instant-NGP style hash grids.
- Limits: needs many posed views, static scenes, floaters, noisy extracted geometry, slow rendering for the original method.
> Key equation: `C = Σᵢ Tᵢ (1 − exp(−σᵢ δᵢ)) cᵢ,   Tᵢ = exp(−Σⱼ<ᵢ σⱼ δⱼ)`
> In the wild: **Indoor NeRFs in Google Maps Immersive View.** Google captures a venue with a DSLR, recovers poses with SfM and trains one mip-NeRF 360 based model per venue for the indoor views.
> Reading the paper: **NeRF: Representing Scenes as Neural Radiance Fields for View Synthesis (Mildenhall et al., ECCV 2020).** Read Sections 3 and 4, Section 5.1 and the start of 5.2, and Section 6.4 with Table 2, and study Figures 2 and 4, where removing positional encoding or view dependence visibly blurs the result.
> Go deeper (advanced mode): **08A Differentiable rendering**, "Volume rendering from first principles". The advanced page derives the volume rendering integral that NeRF optimizes.

#### 3D Gaussian Splatting
- The scene is millions of anisotropic 3D Gaussians, each with a mean, a covariance (scale and rotation), an opacity and view-dependent color.
- Rendering is rasterization, not ray marching: project each Gaussian to a 2D ellipse, sort per tile by depth, alpha blend front to back. It is the same compositing idea as the NeRF sum, made fast.
- Training: initialize from the COLMAP sparse points, optimize all parameters with a photometric loss, then densify and prune Gaussians adaptively.
- Compared with NeRF: real-time rendering and fast training, larger storage, and surfaces that are harder to extract. Why it is a view-synthesis tool first and a measuring tool second.
> Planned figure: **From 3D Gaussians to pixels.** Diagram of one Gaussian projected to a screen-space ellipse, then a column of overlapping ellipses sorted by depth and blended into one pixel color.
> Go deeper (advanced mode): **08A Differentiable rendering**, "Gaussian splatting as differentiable rasterization". The advanced page shows how a 3D Gaussian projects to a screen-space ellipse and why the rasterizer can be trained by gradient descent.

#### Feed-forward 3D: DUSt3R, MASt3R and VGGT
- DUSt3R takes two images and outputs a pointmap: a 3D point per pixel in a shared frame, with no known intrinsics or poses. Global alignment merges more than two views.
- MASt3R adds dense local features for matching on top of pointmaps, which improves correspondences and SfM-style pipelines.
- VGGT predicts camera parameters, depth, pointmaps and tracks for many views in one forward pass. Depth Anything 3 targets any-view depth and pose, with metric variants.
- Compared with COLMAP: no iterative bundle adjustment, tolerant of few views and low texture, but memory grows with view count and scale is often not metric. Output as initialization for splatting.
> Go deeper (advanced mode): **10D 3D from generative priors**, "Global inference: feed-forward reconstruction". The advanced page explains how a single forward pass infers a whole scene and where learned priors fill the gaps.
> How this goes wrong: **Blurry, ghosted splat from inconsistent poses.** A splat or NeRF of a table scene looks sharp from some viewpoints and shows doubled edges and floaters from others, because a few frames got wrong SfM poses or something moved; check registration count and reprojection error, drop blurry frames, undistort, lock exposure, mask moving objects and test on held-out views.

#### Choosing a 3D method
- Decide by input (one image, a few images, a video, a sensor), required output (depth, cloud, mesh, novel views) and whether you need real units.
- Rules of thumb: one phone photo and need grams means metric monocular depth plus a plane or reference object; many photos and need photoreal views means splatting; few unposed views means a feed-forward model.
- Cost to run: latency, memory, training time. Cost to trust: what check you can run on the scale.
> Planned table: **Choosing a 3D method.** Rows: monocular relative depth, monocular metric depth, RGB-D, COLMAP plus NeRF, COLMAP plus 3D Gaussian Splatting, DUSt3R and MASt3R, VGGT. Columns: input, output, metric or not, speed.

**Further reading:** NeRF project page (Mildenhall et al.) (the supplementary videos show what the PSNR numbers look like, which the paper itself asks you to watch); Reconstructing indoor spaces with NeRF (a shipped NeRF pipeline, with the capture rules that make it work)

**Check yourself**
1. A ray crosses a slab of density 8 and thickness 0.4 m, then a second slab of density 20. How much of the second slab's color can reach the pixel, and why can a thin slab disappear with few samples?
2. When would you choose Gaussian splatting over a feed-forward model like VGGT, and when the reverse?
3. You train a splat from a phone video of a table. It looks sharp from some angles and ghosted from others. What do you check first, and why can training not fix it?

### 09 Vision-language models
`/course/09-vision-language-models` · Part 3 · chips: encoder to LLM, grounding, OCR-free, zero-shot vs fine-tune
**Goal:** See how a vision encoder is wired into an LLM, what VLMs do well and badly, and when to prompt, fine-tune or train a classic model instead.
**Refresher:** Lesson 04.2 CLIP image-text embeddings and ViT patch tokens, and lessons 05.1 and 05.2 boxes, IoU and open-vocabulary detection.
**Builds on:** 04.2 Transformers and pretraining, 05.1 How detectors work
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
> Reading the paper: **Visual Instruction Tuning, the LLaVA paper (Liu, Li, Wu and Lee, NeurIPS 2023).** Read Section 4.1 with Figure 1 and Equation 1, Section 4.2 and Section 3 on data generation, and study Figure 1 with Equation 1 to see which of encoder, W and LLM trains in each stage.

#### Grounding and pointing
- Grounding as text: the model emits a box as numbers or special location tokens, or a point (Molmo). Parsing and coordinate conventions (normalized versus absolute pixels) are common bug sources.
- Referring expressions and phrase grounding: from a phrase to boxes. Contrast with detectors like Grounding DINO that have a dedicated box head.
- Pointing as a counting aid: ask for one point per instance and count the points. Where this beats asking for a number, and where it still misses.
- Scoring grounding with IoU and point-in-mask tests, see lesson 05.1.
> How this goes wrong: **A box in the model's coordinate frame, read as pixels.** Boxes are small squares near the top-left or shifted and too small; read the model card for the frame (for example 0 to 1000), convert with the original width and height and assert 0 <= x1 < x2 <= W.
> Go deeper (advanced mode): **10E.2 Diffusion, VLA and video policies**, "Vision-language-action models". The advanced page shows how grounding and pointing extend to vision-language-action models that output robot actions.

#### OCR-free reading
- Donut and its successors read documents straight from pixels, with no separate OCR engine. Modern VLMs inherit the skill from OCR-heavy instruction data.
- Tiling matters: text height after resizing decides whether a label is legible. Nutrition labels, price tags and receipts as examples.
- Hybrid option: a classic OCR engine for transcription plus an LLM for structure. When it wins (small text, strict accuracy).
> How this goes wrong: **Small text lost to the processor's downscale.** Prices and batch codes come back fluent but wrong while large text is read well; check the letter height after resizing (10 px or more), crop to the label and send the crop.
> In the wild: **Be My AI: a photo, a prompt and a follow-up question.** Be My Eyes built a description and follow-up question service for blind and low-vision users on GPT-4's image input, which is this module's encoder, language model and prompt in a product.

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
> How this goes wrong: **A hallucinated object counted as a detection.** A shelf audit lists a product that is not there or reports 14 cans where a person counts 11; treat each item as a claim, verify crops with a neutral yes/no question or a detector, and build a POPE-style absent-object probe set.

#### Evaluating a VLM on your task
- Build a task-specific eval set from real images, with slices (lighting, device, rare cases). Public benchmarks do not predict your task.
- Structured outputs: request JSON against a schema, validate it, count parse failures as errors.
- Metrics by output type: exact match or F1 for labels, MAE for counts, IoU for boxes. Run repeats to see variance, and compare against a simple non-VLM baseline.
- Report cost and latency next to accuracy.
> Planned code: **Score a VLM on a task eval set.** Loop over images, request schema-constrained JSON, validate with a parser, compute per-field accuracy, count MAE and parse-failure rate, and write a per-slice table.
> In practice: budget visual tokens first (tiles, pixel cap, merge factor); parse model output as untrusted text, convert coordinates with the right frame and count parse failures as errors; use a VLM where flexibility pays and hand off to a detector for speed, scores or defensible counts; evaluate on your own slices with absent-object probes.

**Further reading:** Visual Instruction Tuning, LLaVA (the shortest path from encoder and LLM to a VLM); Vision Language Models Explained (Hugging Face blog tour of architectures, grounding and benchmarks); Evaluating Object Hallucination in Large Vision-Language Models, POPE (the polling method for your own probe set)

**Check yourself**
1. Your app sends 12-megapixel photos to a VLM and latency is too high. Which levers cut visual tokens, and which of them hurt reading small text?
2. You need to count cans on shelves at 30 FPS on a device. Walk through the prompt, fine-tune and distill options and pick one with reasons.
3. A VLM scores well on a public benchmark but misses a third of the items on your food photos. What would you add to the eval set to find out why?

### 10 Generative vision and world models
`/course/10-generative-world-models` · Part 3 · chips: diffusion, flow matching, video generation, world models
**Goal:** A research-flavored tour of how image and video generators work, and what a world model is when a model predicts how a scene evolves.
**Refresher:** Lesson 04.2 vision transformer tokens and CLIP-style text conditioning for the denoiser, and lesson 05.1 detector training for the data-engine section.
**Builds on:** 04.2 Transformers and pretraining
**Related (optional):** 05.1 How detectors work
**Used in:** Shelf 03 Recognizing the SKU

#### Diffusion in one picture
- Forward process: add Gaussian noise on a schedule so x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε with ε ~ N(0, I). At large t the sample is pure noise.
- The network learns to predict the noise, ε_θ(x_t, t), with a simple regression loss. Sampling runs the process backward step by step (DDPM) or with fewer deterministic steps (DDIM).
- Latent diffusion (Stable Diffusion): a VAE compresses the image, diffusion runs in the smaller latent space, which makes high resolution affordable.
- Other targets exist (x₀, velocity); they are reparameterizations of the same idea.
> Key equation: `x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε,    loss = ‖ε − ε_θ(x_t, t)‖²`
> Planned widget: **Denoising stepper.** Slide through diffusion timesteps on a 2D toy distribution and watch samples move from noise to data.
> Reading the paper: **Denoising Diffusion Probabilistic Models, DDPM (Ho, Jain and Abbeel, NeurIPS 2020).** Read the forward process in Section 2, Algorithms 1 and 2 and Section 3.4 with Table 2, and study Algorithm 1 beside Algorithm 2 to find the noising line and the fresh random draw each sampling step.
> Go deeper (advanced mode): **10A Diffusion and flow matching**, "Score matching and denoising". The advanced page derives the denoising objective from score matching and links it to the reverse process.

#### Flow matching and diffusion transformers
- Flow matching and rectified flow: define a straight path between noise and data and train the network to predict the velocity along it. Sampling integrates an ODE, often in fewer steps.
- DiT: replace the U-Net with a transformer over latent patches. It scales predictably with model size and data.
- Stable Diffusion 3 and FLUX.1 are examples of recent image generators built from these parts.
- Why this matters for a vision engineer: same patch-token machinery as ViT, and the same hardware tradeoffs.
> Go deeper (advanced mode): **10A Diffusion and flow matching**, "Flow matching". The advanced page explains flow matching as regression onto a velocity field and how it relates to diffusion.

#### Conditioning and control
- Text conditioning through a text encoder and cross-attention. Image conditioning for img2img, inpainting and outpainting.
- Classifier-free guidance mixes conditional and unconditional predictions, ε̂ = ε_∅ + w (ε_c − ε_∅). Higher w follows the prompt more and reduces diversity.
- ControlNet adds a trainable copy of the encoder that reads a control image (edges, depth, pose, segmentation) so layout stays fixed.
- Personalization with LoRA or other small adapters.
> Key equation: `ε̂ = ε_∅ + w (ε_c − ε_∅)`
> How this goes wrong: **Guidance scale set too high.** Images oversaturate and seeds look alike (a toy ring of Gaussians collapses onto the middle mode at w=7); start from the model card value and sweep on fixed seeds, judging diversity as well as prompt match.
> Go deeper (advanced mode): **10A Diffusion and flow matching**, "Classifier-free guidance". The advanced page derives classifier-free guidance from Bayes' rule on scores, in a few lines.

#### Video generation
- Add a time axis: a spatiotemporal latent from a 3D VAE, attention across frames, a DiT over space-time patches.
- Examples to name generically and by name: Sora, Veo and open models such as Wan and HunyuanVideo.
- Hard parts: temporal consistency, physical plausibility, long clips, camera control, compute.
- Evaluation is weak. Visual quality metrics miss physics errors, so human review remains common.
> Go deeper (advanced mode): **10C Sequence generation**, "Diffusion Forcing". The advanced page shows how Diffusion Forcing trains per-frame noise levels so long videos stay stable.

#### Generative models as data engines
- Use generators to create rare cases (an unusual fall, a cluttered shelf) and background variety for training.
- Keep labels exact: ControlNet from depth or segmentation maps, inpainting with a known mask, composition with rendered objects.
- Risks: domain gap, artifacts the detector latches onto, narrow diversity, leakage of test content. Always evaluate on real data only.
- Compare with classical augmentation and with simulators in module 11.
> How this goes wrong: **Trusting synthetic data because it looks real.** The detector scores near-perfectly on synthetic held-out images and worse on your camera; judge generated data only by what a model trained on it does on real validation frames, per slice.
> In the wild: **Waymo World Model: generated sensor data for rare driving cases.** Waymo describes a generative simulator built on Genie 3 that produces camera and lidar data for rare cases such as a tornado or an elephant on the road.

#### Predictive world models
- Working definition: a model that predicts how a scene changes, possibly given an action. Treat the term as broad and the evidence as uneven, since many results are demos, not benchmarks.
- V-JEPA 2: predicts in a learned latent space instead of pixels, pretrained on video, and used for understanding and for planning in robotics.
- Genie 2 and Genie 3: generated interactive environments you can steer. NVIDIA Cosmos: world foundation models for physical AI. DreamerV3: a learned latent model used for reinforcement learning.
- Pixel prediction versus latent prediction: fidelity and cost against what the model is forced to represent.
- Questions to ask of any claim: is it action-conditioned, how long is the rollout, is it tested against held-out physics or just judged by eye.
> Planned figure: **Pixel versus latent prediction.** Two diagrams of the same video context: one decodes future frames, one predicts the next latent state. Callouts mark what each forces the model to represent and what each costs.
> Go deeper (advanced mode): **10E.2 Diffusion, VLA and video policies**, "Video generation as policy". The advanced page shows how a video generator can act as a policy by predicting the frames that lead to a goal.

#### Open problems
- Physical consistency and object permanence over long horizons.
- Action control and causal accuracy: does the model respond correctly to what an agent does.
- Measuring world models: metrics that test physics, not looks.
- Compute and data cost; provenance and detection of generated media; using generative priors for 3D and perception tasks.
> In practice: pick a generator by what you need (inspectable pixels for data, a latent model for planning) and check the product still exists and its output is licensed; treat synthetic data as a hypothesis and decide on real validation frames; budget latency as steps times guidance calls times tokens and set guidance by sweeping; ask the four questions of any world-model claim.

**Further reading:** Denoising Diffusion Probabilistic Models (the paper behind equations 1 and 2); Lilian Weng, What are Diffusion Models? (DDPM to guidance and latent diffusion with the algebra); Jay Alammar, The Illustrated Stable Diffusion (how text encoder, latent denoiser and decoder fit together)

**Check yourself**
1. Given the forward formula, what does the network see at t near 0 compared with t near the end, and why does that make a single network handle both?
2. A teammate wants to train a fall detector on generated videos. What would you check before trusting the result, and what test set would you use?
3. What is the difference between a video generator and a world model? Name one test that would separate them.

### 11 Shipping vision
`/course/11-shipping-vision` · Part 3 · chips: data, labeling, evaluation, edge, quantization, TensorRT
**Goal:** Get a model from notebook to device and keep it working: data, labels, evaluation, deployment and monitoring.
**Refresher:** Lesson 05.2 detection metrics (mAP, precision and recall), lesson 06.2 SAM masks for model-assisted labeling, and module 00 OpenCV conventions (BGR, NCHW, uint8).
**Builds on:** 05.2 Measuring and counting, 06.1 Segmentation models
**Related (optional):** 04.2 Transformers and pretraining; 09 Vision-language models; 10 Generative vision and world models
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
> How this goes wrong: **Training preprocessing and runtime preprocessing disagree.** The export matches PyTorch on saved tensors and scores points lower on live frames with off colors; write preprocessing once and assert tensors from the training pipeline and the runtime agree on 5 to 10 real frames.
> How this goes wrong: **A fixed shape, or one unsupported operator, in the exported model.** A fixed batch fails on the first different input, or the model runs far slower on the device with the accelerator idle; set dynamic axes, test several shapes in CI and replace the offending operator early.

#### Quantization and speed
- Why it helps: lower precision shrinks memory traffic and uses faster integer units. Many vision models are memory-bound, so bytes moved matter as much as FLOPs.
- INT8 post-training quantization needs a calibration set. QAT inserts fake-quantization during training and recovers accuracy where PTQ loses it. Typical sensitive layers: detection heads, attention.
- FP16 and BF16 first, INT8 next. Always re-evaluate on your golden set, not just overall mAP.
- Speed work beyond quantization: smaller input resolution, pruning, distillation, batching, pipelining pre/post-processing.
- For the memory hierarchy, roofline reasoning and writing your own kernels (CUDA, Triton), see [From SISD to Silicon](../hpc-course/), the sibling course.
> How this goes wrong: **INT8 calibrated on data that does not cover deployment.** INT8 matches FP32 on daytime validation and is worse at night; calibrate on deployment frames across cameras and times and compare every slice of the golden set.
> In the wild: **Coral Edge TPU: INT8 is the entry ticket.** The Coral Edge TPU runs only fully 8-bit quantized TensorFlow Lite models, via quantization-aware training or post-training quantization with a representative dataset.
> Reading the paper: **Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference (Jacob et al., CVPR 2018).** Read Section 2.1, the opening of Section 3 and Section 4.2.1, and study Figure 1.1, where the training graph adds fake-quantization nodes and nothing else changes from the integer inference graph.

#### Edge hardware
- Targets: NVIDIA Jetson Orin with DeepStream, phone NPUs, Hailo accelerators, x86 CPUs with OpenVINO.
- Budgets: latency, power, memory, thermals, and a real camera pipeline (decode, resize, color convert).
- Estimate before you buy: model FLOPs and bytes against device throughput and bandwidth, then measure on the real device.
> Planned widget: **Deployment budget calculator.** Pick model size, input resolution, precision and device; see estimated latency, FPS and memory against a target.

#### Monitoring and drift
- What to log: input statistics, confidence histograms, class frequencies, latency, rejects.
- Drift types: camera or lighting change, new products or foods, seasonal shifts. Detect with embedding distance and score distribution shifts.
- Human review of a sampled slice, feedback into the labeling loop, versioned models, canary releases and rollback.
> In practice: write preprocessing once and test it with saved tensors; split data by site; try FP16 before INT8 and calibrate INT8 on deployment frames; budget the whole pipeline on the real device, including decode, resize and NMS; monitor input statistics and score distributions together; version the model with its data and thresholds and roll out in canaries.

**Further reading:** Jacob et al., Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference (the scheme behind most INT8 toolchains); ONNX Runtime quantization guide (static and dynamic quantization with calibration options); Coral, TensorFlow models on the Edge TPU (what a fully INT8 model must satisfy)

**Check yourself**
1. A detector scores 0.9 mAP on a random split and 0.6 on a split by store. What happened, and what would you change in your data pipeline?
2. INT8 PTQ drops accuracy on small objects only. What would you try, in order, before moving to QAT?
3. List three signals you would log from a deployed fall-detection camera that do not need new labels, and what each would warn you about.

## Case study 1: Shelf product counting

Overview route `/deep/shelf`. Count every facing on a shelf photo, name each SKU, map the boxes onto the shelf plane, and compare the result with the planogram. Dense small objects, open-vocabulary and embedding-based recognition, and a homography do most of the work.

### 01 The problem and the data
`/deep/shelf/01-problem-and-data` · chips: facings, SKUs, capture, label spec, SKU-110K
**Goal:** Define exactly what gets counted, how images are captured, and what a good label looks like.
**Refresher:** Module 00 task ladder (turning an ask into a task), lesson 01.1 pinhole picture (pixels per product) and module 11 labeling and held-out evaluation.
**Builds on:** 00 The map, 11 Shipping vision
**Related (optional):** 01.1 The camera model

#### What the retailer wants to know
- Three different counts: facings (visible fronts of a product), SKUs (distinct products) and gaps (empty shelf space). A request for "how many products" must be pinned to one of them.
- Questions the business actually asks: on-shelf availability, share of shelf against a competitor, planogram compliance, price-tag presence. Each maps to a different output and tolerance.
- Why facings are not units: depth hides stock behind the front item, so the counter reports facings and gaps, not inventory. State this limit to the customer up front.
- Turn the ask into a spec: the output record (bay, row, slot, SKU, facing count, confidence), the accuracy target per bay, and the turnaround time. Task framing from module 00.
> How this goes wrong: **The contract says "count products".** The dashboard shows 14 cola facings and the customer's stock count says 56 bottles; pin the word to facings, SKUs or gaps in writing with a target for each, and offer units only as facings times planned depth, labeled an assumption.

#### Capture: phone photos versus fixed cameras
- Phone photos by a field rep: cheap, flexible, high resolution, but variable angle, glare, motion blur and partial bays. Needs capture guidance in the app (framing overlay, blur check, retake prompt).
- Fixed shelf cameras: consistent viewpoint, so a calibrated homography and a per-bay model work, but cost, installation and low coverage per camera limit it.
- Pixels per product is the key quantity: a facing should be at least tens of pixels wide after any resize. Relate to the pinhole and sampling story in lesson 01.1.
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
> How this goes wrong: **A random image split on shelf photos.** Validation looks high until a new store does much worse (0.89 on a random split against 0.36 by store); split by store with a group id and keep test stores untouched.

#### The pipeline at a glance
- Four stages: detect facings (shelf chapter 02), recognize the SKU (shelf chapter 03), rectify to the shelf plane (shelf chapter 04), compare with the planogram (shelf chapter 05).
- Where each stage can fail and how errors compound: a missed box becomes a false gap, a wrong SKU becomes a false misplacement, a bad homography shifts every slot.
- The interface between stages: boxes with scores, SKU candidates with similarity, a 3x3 matrix, a row and slot grid. Keep each stage independently testable.
> Planned figure: **Pipeline diagram.** The four stages of the shelf counter (detect, recognize, rectify, compare) as a flow, with the data passed between stages and the typical failure under each box.
> In practice: write the unit and a per-unit accuracy target into the contract before modeling; put numeric rules in the label spec and measure two-annotator agreement on 50 images; split by store and start from SKU-110K weights; give each of the four stages its own metric and interface.

**Further reading:** Goldman et al., Precise Detection in Densely Packed Scenes (introduces SKU-110K, how it was built and why it is hard); SKU-110K dataset and code (download, annotation format and original detector)

**Check yourself**
1. A customer asks for "how many bottles are on the shelf". Which of facings, SKUs or gaps can you deliver from one photo, and which can you not?
2. Why should the test split hold out whole stores rather than random images?
3. Your occlusion rule says label a facing if half is visible. What happens to the count and to the box IoU when annotators disagree on that threshold?

### 02 Detecting dense, small products
`/deep/shelf/02-dense-detection` · chips: tiling, NMS, SKU-110K, density maps, MAE
**Goal:** Find every product facing in a high-resolution shelf photo where objects are small, packed and similar.
**Refresher:** Lessons 05.1 and 05.2 detector family, stride and feature maps, greedy NMS and IoU, small and dense objects and density maps, plus the count target and held-out stores from Shelf 01.
**Builds on:** 05.1 How detectors work, 05.2 Measuring and counting
**Related (optional):** Shelf 01 The problem and the data
**Used in:** Shelf 05 Planogram compliance

#### Why shelves are hard for detectors
- Hundreds of near-identical, touching boxes per image, many only a few percent of the image width. Standard anchors, strides and training sizes assume fewer, larger objects. See the detection pipeline in lesson 05.1.
- Small objects lose detail at the stride of the coarsest feature level; a 640 px resize can shrink a facing to a handful of pixels.
- Repeated structure confuses localization: a box that straddles two neighbours scores well. Boxes also differ little between classes, so class-agnostic localization is the real task.

#### Resolution and tiling
- Run at native resolution by slicing into overlapping tiles, as in SAHI sliced inference. Tile size sets object scale; overlap must exceed the largest facing so each object appears whole in at least one tile.
- Seam merging: map tile boxes back to image coordinates, then merge duplicates in the overlap with NMS or weighted box fusion. Drop boxes cut by the tile border unless they are whole in another tile.
- Cost: number of tiles grows with the area times the overlap factor, so latency scales linearly with tiles. Also run one full-image pass at low resolution for large facings.
- Train with the same tiling so the scale distribution matches inference.
> Planned widget: **Tiling planner.** Set image size, tile size and overlap. The widget draws the tile grid over a sample shelf, highlights objects cut by seams, and reports tile count and relative compute cost.
> How this goes wrong: **Tiles without enough overlap cut products in half.** The count is about a quarter low with misses along tile borders (0, 128 and 256 px overlap lose 28, 21 and 20 of 84 facings); set overlap above the largest facing, drop boxes touching interior borders and run NMS over the merged boxes.

#### Crowded-scene NMS
- Greedy NMS with IoU > τ suppresses true neighbours when boxes overlap legitimately. Lowering the threshold trades missed counts for duplicates; this is the main failure on shelves.
- Remedies: Soft-NMS score decay, a higher IoU threshold with a stronger box-quality score, learned duplicate removal, or end-to-end detectors such as DETR variants, YOLOv10 and YOLO26 that skip NMS.
- Check by plotting predicted count against ground truth count as density rises; the error curve shows where NMS breaks.
- Duplicate-removal across tile seams is a second NMS problem with different statistics.
> How this goes wrong: **An NMS threshold tuned on sparse scenes deletes the neighbours.** Counts stay low on the densest bays and the count curve bends below the diagonal; choose the threshold by count error on dense bays, raise it to 0.5 to 0.7 or use soft-NMS, and keep a tighter threshold only for tile seams.
> Reading the paper: **Precise Detection in Densely Packed Scenes (Goldman et al., CVPR 2019).** Read Section 1 with Figure 1, Section 3 with Figure 2 and Section 4 with Table 1, and study Figure 3, where many overlapping boxes around one facing merge into one fitted ellipse.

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
> In practice: judge a detector by small-object recall at your resolution and count error on dense bays, not COCO mAP; size tile overlap above the largest facing and train at the inference tile size; pick the NMS threshold on count error; run a density-map count and review photos where the two disagree.

**Further reading:** Akyon et al., Slicing Aided Hyper Inference (SAHI) (the tiling recipe with overlap and slice size experiments); Bodla et al., Soft-NMS (the score-decay idea for crowded scenes)

**Check yourself**
1. Your overlap is smaller than the largest facing. What error appears at tile seams and how would you detect it in the data?
2. Detector count is 112 and the density-map count is 140. List three causes and what you would inspect first.
3. Why might mAP improve while per-bay count MAE gets worse after you raise the NMS IoU threshold?

### 03 Recognizing the SKU
`/deep/shelf/03-sku-recognition` · chips: embeddings, retrieval, open vocabulary, VLMs, fine-grained
**Goal:** Name the SKU for each detected facing, including products the model has never been trained on.
**Refresher:** Lesson 04.2 backbones and embeddings (CLIP, self-supervised pretraining), lesson 05.2 open-vocabulary detection, module 09 VLM trade-offs, module 10 generative data, and the facing crops from Shelf 02.
**Builds on:** 04.2 Transformers and pretraining, 05.2 Measuring and counting, 09 Vision-language models, 10 Generative vision and world models
**Related (optional):** Shelf 02 Detecting dense, small products
**Used in:** Shelf 05 Planogram compliance

#### Closed-set classification and its limits
- A classifier head over N SKUs is simple and accurate when the catalog is fixed, using a backbone from lesson 04.2.
- Limits: every new product needs data and retraining, unknown items get forced into a known class, and thousands of long-tail classes have few examples each.
- Softmax confidence is a weak unknown detector; mention calibration and why a threshold on it is brittle.
> How this goes wrong: **A closed-set classifier forced to name a product it has never seen.** A new flavour launches and the old flavour's facings rise with a confident 54 percent; add an explicit unknown outcome with a similarity floor and margin and send unknown crops to the catalog team.

#### Embedding retrieval against a product gallery
- Crop each facing, embed with a self-supervised or vision-language backbone (DINOv2, SigLIP 2, CLIP), and match to a gallery of reference embeddings by cosine similarity s = (q · g) / (‖q‖ ‖g‖).
- Top-k retrieval with a vote over gallery images per SKU; an unknown threshold on the best score and a margin over the second best.
- Gallery design: several images per SKU (front, angled, store lighting), crop style matching the detector crops, a vector index (flat or approximate) with its recall tradeoff.
- Fine-tune the embedding with a metric-learning loss (triplet or contrastive) on shelf crops when off-the-shelf features confuse similar packs.
> Equation: `cos(q, g) = (q · g) / (‖q‖ ‖g‖)`
> Planned widget: **Embedding retrieval demo.** A 2D projection of a product gallery. Drag a query point, see its top-k neighbours with scores, and move the unknown threshold to watch matches turn into "unknown".
> How this goes wrong: **A gallery of studio pack shots, queried with in-store crops.** Retrieval is perfect on catalog images and worse on real crops; add a few real in-store crops per SKU (3 recovers to 1.00 in the snippet), cut gallery crops like the detector does and test on held-out stores.

#### Open-vocabulary detectors and VLMs as recognizers
- Open-vocabulary detectors (Grounding DINO, OWLv2, YOLO-World, YOLOE) take text or image prompts, useful for cold-start catalogs and for category-level labels. See lesson 05.2 and module 09.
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
> In practice: keep the catalog in an editable gallery so a launch is a data change; return unknown and ambiguous as first-class answers with thresholds set on real lookalikes; build the gallery from in-store crops cut like the detector's; spend a VLM call only on low-margin crops and measure its accuracy there first.

**Further reading:** Oquab et al., DINOv2 (the general-purpose embeddings used for the gallery); Schroff et al., FaceNet (triplet loss and hard-negative mining behind the fine-tuning paragraph)

**Check yourself**
1. A new flavour launches next week with a pack nearly identical to an existing one. What is the process, from gallery entry to release gate?
2. How do you pick the unknown threshold and the margin, and which data do you need to set them?
3. When is a VLM verifier worth its cost, and how do you decide which crops to send?

### 04 Shelf geometry with a homography
`/deep/shelf/04-shelf-geometry` · chips: homography, DLT, RANSAC, rectification, stitching
**Goal:** Map detections onto the shelf plane so positions become shelf rows and slots.
**Refresher:** Lesson 01.1 planar pose projection and lens distortion, lessons 02.1 and 02.2 gradients and edges, homography, RANSAC and descriptors, and the boxes from Shelf 02.
**Builds on:** 01.1 The camera model, 02.2 Features, homography and RANSAC
**Related (optional):** 02.1 Filters and edges; Shelf 02 Detecting dense, small products
**Used in:** Shelf 05 Planogram compliance

#### The shelf is a plane
- The shelf front is close to planar, so image points relate to plane points by a 3x3 homography x′ ≃ H x in homogeneous coordinates. Background from lesson 01.1.
- What breaks the assumption: bulging products, depth between rows, and strong lens distortion. Undistort first when the lens is wide.
- What the plane buys: positions in shelf units (centimetres or normalized bay coordinates), comparable across photos and cameras.
> Equation: `x′ ≃ H x,   H = 3×3, 8 degrees of freedom`
> How this goes wrong: **Mapping the box center, not the point where the pack touches the shelf.** Products land one slot to the side, always in one direction per photo; map the bottom center of the front face and keep corner points on the same plane.
> How this goes wrong: **Fitting H on raw pixels from a wide-angle phone lens.** Corners reproject perfectly yet middle points are off by 15 to 26 mm and shelf edges look bowed; undistort the points or image before estimating H (the error drops to 0.0 mm in the test).

#### Finding shelf edges
- Classical route: Canny edges, Hough lines or LSD line segments, then cluster into near-horizontal shelf edges and near-vertical bay dividers (lesson 02.1).
- Learned route: detect shelf-edge and bay-corner keypoints or segment the shelf strip; combine with box rows as a cue.
- Failure modes: price-tag strips producing double lines, product edges, reflections, and bays cropped by the photo.

#### Rectifying with a homography
- Four bay corners, or the intersections of fitted edge lines, give the correspondence set. Estimate H by DLT, using cv2.findHomography, with RANSAC when the points are noisy. See lesson 02.2.
- Choose the target rectangle from the planogram bay size so the rectified aspect ratio is physical. Warp the image with cv2.warpPerspective and map box centres with cv2.perspectiveTransform.
- Check quality: reprojection error on the corners, and a sanity check that rectified shelf edges are horizontal.
> Planned widget: **Shelf rectifier.** Drag the four bay corners on a skewed shelf photo. Detections snap into rectified rows in a second panel, with the reprojection residual shown.
> Planned code: **cv2.findHomography on four bay corners.** Python example: take four clicked corners, build the target rectangle, call findHomography and warpPerspective, then map detection box centres with perspectiveTransform.

#### From boxes to rows and slots
- Cluster rectified box centres by y into rows, by 1D clustering or by assigning to detected shelf edges. Then sort by x within each row.
- Slots: map each box to a planogram slot by its x position and width. Stacked facings and tall products need an explicit rule.
- Failure modes: boxes straddling two rows, partial rows at the top of the photo, and uneven spacing from gaps.

#### Multiple photos of one bay
- Long bays need several photos. Match features (SIFT, ORB, or learned matchers such as LightGlue) between overlapping views, estimate H, and stitch in rectified coordinates. See lesson 02.2.
- Count de-duplication across photos: merge boxes whose rectified positions and SKUs agree, so overlap regions are not counted twice.
- Repetitive shelf texture produces wrong matches; rely on RANSAC and on shelf edges as constraints.
> In practice: undistort first, then estimate H, then map only points that sit on the shelf plane; take the target rectangle from the planogram bay size so units are millimetres; check every H against horizontal shelf edges and the slot grid and route failures to review; flag boxes within a few millimetres of a slot border as low confidence.

**Further reading:** OpenCV tutorial, Basic concepts of the homography explained with code (plane-induced homographies and perspective correction); OpenCV tutorial, Camera Calibration (K and distortion coefficients for the undistort step)

**Check yourself**
1. Why does a homography suffice for a shelf front but not for a whole aisle photographed from a corner?
2. You rectify with four clicked corners that are each off by 10 pixels. Which slot positions suffer most, and how would you detect the problem?
3. Two photos of one bay overlap by 20 percent. How do you avoid double-counting the facings in the overlap?

### 05 Planogram compliance
`/deep/shelf/05-planogram-compliance` · chips: planogram, alignment, out-of-stock, share of shelf, confidence
**Goal:** Compare the observed shelf with the planogram and report gaps, misplacements and share of shelf.
**Refresher:** Facings from Shelf 02 and its count MAE, SKU calls with a margin from Shelf 03, boxes in shelf millimetres from Shelf 04, and lesson 05.2 precision and recall for the gap rule.
**Builds on:** Shelf 02 Detecting dense, small products, Shelf 03 Recognizing the SKU, Shelf 04 Shelf geometry with a homography
**Related (optional):** 05.2 Measuring and counting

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
> How this goes wrong: **Slot and gap widths measured in pixels.** The same shelf is judged differently at the left and right of a bay and out-of-stock alerts cluster on one side; compare widths in rectified shelf millimetres against the planogram slot width.
> How this goes wrong: **Edge cases reported as stock-outs or products.** Alerts fire where a facing was pulled forward, at bay dividers and under shelf shadows; put each case with a photo in the test set and send gaps next to a divider, a shadow or a weak detection to review.

#### Share of shelf and facings
- Share of shelf by facings: facings(brand) / total facings, or by linear width in shelf units for products of different sizes.
- Define the denominator clearly (category, bay, store) and handle unknown products explicitly rather than dropping them.
- Aggregate over bays and photos with the de-duplication from shelf chapter 04.

#### Reporting and confidence
- Report counts with an uncertainty: per-slot confidence from detection score and recognition margin, rolled up to a bay-level interval.
- Review routing: low-confidence bays go to a human check; set the threshold from the cost of a wrong report versus a review.
- What the report contains: compliance percentage, gap list with positions, misplaced SKUs, share of shelf, photo thumbnails with overlays for audit.
> In practice: align observed and planned rows as sequences with substitution costs from SKU similarity; work in rectified millimetres for every width, gap and share; call out-of-stock only when several signals agree and route the rest to review; report each number with an interval and the planogram version.

**Further reading:** Jurafsky and Martin, Speech and Language Processing, chapter 2 (minimum edit distance and its alignment traceback, the algorithm behind the matching step)

**Check yourself**
1. One product is missing in the middle of a row. Why does naive slot-by-slot comparison mark the rest of the row wrong, and how does alignment fix it?
2. How do you tell a real out-of-stock from a missed detection?
3. Choose a review threshold for low-confidence bays. What costs enter the choice?

### 06 Shipping the shelf counter
`/deep/shelf/06-shipping` · chips: cloud vs device, cost per photo, store-level eval, gallery updates, monitoring
**Goal:** Run the counter in stores and keep it accurate as products and packaging change.
**Refresher:** Module 11 export and runtimes, evaluation that predicts production and monitoring, the held-out store split from Shelf 01, and the gallery and VLM routing from Shelf 03.
**Builds on:** 11 Shipping vision
**Related (optional):** Shelf 01 The problem and the data; Shelf 03 Recognizing the SKU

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
> How this goes wrong: **One store-level accuracy number hides per-store and per-SKU failures.** The dashboard says 94 percent while two stores and one promoted product fail; report median and worst-decile stores, per-SKU recall for paid SKUs and slices, and compare with the weekly on-site audit.

#### Catalog churn and gallery updates
- New products, new packaging, seasonal packs and discontinued items arrive constantly. Gallery versioning, a release gate and rollback.
- Embedding model upgrades require re-embedding the gallery; plan the migration and keep both versions during rollout.
- Use shelf photos with confirmed matches to add in-store gallery images for hard SKUs.
> How this goes wrong: **A new embedder or new packaging against a stale gallery.** Top-1 collapses after an embedder upgrade (0.2 percent, below the 2 percent chance level) or unknown rates climb after a packaging change; store the embedder version with the gallery, refuse mismatches and re-embed everything.

#### Monitoring in production
- Track per-photo signals without labels: boxes per image, mean score, unknown rate, retrieval margin distribution, gap rate. Alert on drift per store.
- Feedback loop: human corrections from review flow back into labeling and gallery updates, as in module 11.
- Version everything: detector, embedder, gallery, planogram and the evaluation set, so a regression is traceable.
> In practice: run a light quality check on the phone and the full pipeline in the cloud, with normalization inside the exported embedder; find the dominant cost term (here the VLM) before optimizing; judge accuracy per store and per SKU against a weekly audit; version the gallery with its embedder and alert on the per-store unknown rate.

**Further reading:** Google, Rules of Machine Learning (training-serving skew, monitoring and launching); ONNX Runtime documentation (execution providers, mobile builds and tuning for the embedder export)

**Check yourself**
1. Your cloud cost per photo doubled after adding a VLM verifier. How do you find out which crops justify it?
2. The unknown rate in one store rises sharply on Monday. List three causes and the signal that separates them.
3. What must you do to the gallery when you upgrade the embedding model?

## Case study 2: Fall detection

Overview route `/deep/fall`. Turn a camera feed into a reliable fall alarm: find and track people, estimate their pose, classify short pose sequences, and pick an operating point that balances false alarms against missed falls. Privacy and on-device inference are design constraints, not afterthoughts.

### 01 The problem, the metrics and the costs
`/deep/fall/01-problem-and-metrics` · chips: fall definition, event metrics, false alarms/day, staged falls, camera placement
**Goal:** Define a fall precisely, choose event-level metrics, and put a cost on false alarms and missed falls.
**Refresher:** Module 00 task ladder (placing fall detection as event detection), lesson 05.2 precision and recall (moved from boxes to events) and lesson 01.1 pinhole projection for camera placement.
**Builds on:** 00 The map, 05.2 Measuring and counting
**Related (optional):** 01.1 The camera model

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
> How this goes wrong: **Trained on staged falls onto mats, failing on real slow falls.** Sensitivity looks near perfect on the public split and is far lower in a home, where slow slides and sinking onto a chair go unnoticed; add slow falls, furniture and older actors, split by subject and room, and report staged and real results separately.

#### Camera placement
- Height and angle: a high corner view covers the room and keeps the whole body visible; a low view is occluded by furniture. Field of view versus distortion for wide and fisheye lenses (lesson 01.1).
- Coverage plan per room: blind spots, bathrooms and bedrooms (privacy, see fall chapter 05), doors and stairs.
- Lighting: night operation needs infrared or a sensor that does not depend on visible light; plan for it from the start.
- Installation checklist and a per-room acceptance test.
> In practice: write the fall definition and the borderline-case table before collecting data; state a sensitivity floor with an interval, a false-alarm ceiling per camera-day and a time-to-alert target; treat staged public datasets as development data and measure false alarms on days of real footage; plan camera height, distance and blind spots with pinhole numbers.

**Further reading:** Igual, Medrano and Plaza, Challenges, issues and trends in fall detection systems (the gap between simulated and real falls); Hanley and Lippman-Hand, If nothing goes wrong, is everything all right? (the rule of three for zero-alarm footage)

**Check yourself**
1. A model scores 99 percent frame accuracy. Why is that number nearly meaningless for fall detection, and what do you report instead?
2. Public datasets use staged falls. Name two ways the real-world false-alarm rate will differ from what the dataset suggests.
3. Given a target of one false alarm per home per week, how many monitored days do you need to estimate your rate with useful precision?

### 02 People, poses and tracks
`/deep/fall/02-pose-and-tracking` · chips: person detection, ByteTrack, top-down pose, One Euro filter, lying down
**Goal:** Build the perception front end: detect people, track them, and estimate a stable pose per track.
**Refresher:** Lesson 05.1 detectors and NMS, lessons 07.1 and 07.2 tracking-by-detection, ByteTrack and top-down pose estimation, and the event definition and metrics from Fall 01.
**Builds on:** 05.1 How detectors work, 07.1 Motion and tracking, 07.2 Pose and action
**Related (optional):** 01.1 The camera model; Fall 01 The problem, the metrics and the costs
**Used in:** Fall 03 From pose sequences to a fall decision

#### Person detection in homes
- Use a small detector from the YOLO family (see lesson 05.1) fine-tuned for indoor scenes. Hard cases: low light, infrared images, fisheye distortion, clutter, people lying on a sofa or the floor, partial bodies at frame edges.
- Class confusion: pets, coat racks, mannequins and TV screens. Include them as hard negatives.
- Detector recall matters most here: a missed detection is a missed fall. Choose a lower threshold and let tracking filter noise.

#### Tracking through occlusion
- Tracking by detection with ByteTrack-style association: match high-score boxes by IoU and a Kalman motion model, then use low-score boxes to rescue occluded tracks. See lesson 07.1.
- Occlusion by furniture is the main failure: keep a track alive for a time budget, mark it as occluded and re-associate by position and appearance.
- ID switches between two people corrupt the pose sequence; consider appearance features (BoT-SORT) in multi-person homes.
- Track state machine: tentative, confirmed, lost, removed.
> How this goes wrong: **A carer walks past and the track ID switches.** An alert names the wrong person or a fall splits into two short tracks, and a pose teleport reads as a fast hip drop; add an appearance embedding to the association cost and reset classifier history on a new ID or box jump.

#### Pose per track
- Top-down pose: crop each tracked box and run a pose model (RTMPose, ViTPose, HRNet or a YOLO pose model), outputting 17 keypoints with confidences.
- Choose the model by speed and by performance on lying and curled poses, which are rare in standard training data. Consider fine-tuning with such poses.
- Per-track pose rather than per-frame pose gives one sequence per person, ready for fall chapter 03.

#### Smoothing and missing keypoints
- Jitter in keypoints creates false velocity. Smooth with a One Euro filter (adaptive cutoff) or a Kalman filter per keypoint.
- Missing or low-confidence keypoints: mask, interpolate over short gaps, and pass the confidence to the classifier instead of silently filling in.
- Normalize for scale and position: express keypoints relative to hip and body length, so features are camera-independent.
> How this goes wrong: **Low-confidence keypoints filled with zeros.** The torso angle jumps to about 45 degrees whenever a shoulder drops out; mask low-confidence keypoints, interpolate short gaps, leave long gaps as NaN and normalize after masking.

#### Lying down is not falling
- A lying pose is common in normal life: sleeping, stretching, doing exercise, playing with a pet. The pose alone cannot decide.
- Information that separates them: motion before the lying pose (fast descent versus slow), location (bed or sofa regions versus floor), and what happens after.
- Scene context: a zone map per room marks beds and sofas; falls into those zones get a different rule. Prepares the features in fall chapter 03.
> Planned widget: **Skeleton timeline.** Scrub through a recorded pose sequence and see the skeleton drawn in the frame. Hip height and torso angle are plotted underneath, with the current frame marked.
> In practice: set the detection threshold low and let tracker and pose confidences filter, and measure recall on lying people separately; give every lost track a time budget and reset history on new IDs and box jumps; smooth before differentiating with a speed-adaptive filter and count its delay; never decide from posture alone.

**Further reading:** ByteTrack (the two-pass association with low-score boxes used here); Casiez, Roussel and Vogel, The 1 Euro Filter (explanation, tuning guidance and code for the adaptive filter)

**Check yourself**
1. A track is lost for two seconds behind a sofa, then reappears. What does the tracker do, and what can go wrong for the downstream fall classifier?
2. Why does raw keypoint jitter produce false falls, and how does a One Euro filter reduce that without adding much lag?
3. List three signals that separate a person lying on a bed from a person who has fallen on the floor.

### 03 From pose sequences to a fall decision
`/deep/fall/03-temporal-classifier` · chips: pose features, rule baseline, temporal conv / GRU, ST-GCN, windows
**Goal:** Turn a window of poses into a fall score, starting from rules and moving to learned temporal models.
**Refresher:** The smoothed, masked and normalized pose sequence from Fall 02, the event metrics from Fall 01, and lesson 07.2 temporal action recognition and the pose layout.
**Builds on:** 07.2 Pose and action, Fall 02 People, poses and tracks
**Related (optional):** 05.2 Measuring and counting
**Used in:** Fall 04 False alarms versus missed falls

#### Features that signal a fall
- Hip height and its velocity v = d(hip_y)/dt, normalized by body length; a fall shows a rapid drop.
- Torso angle from vertical, bounding-box aspect ratio change, and head velocity. Compute from the smoothed poses of fall chapter 02.
- Add context features: distance to the floor plane or zone type, time since the track appeared, and keypoint confidence.
- Motion features can also come from optical flow (lesson 07.1) when pose is unreliable.

#### A rule-based baseline
- Rule: a fast hip drop, then torso near horizontal, then low motion for a period. Tune thresholds on a development set.
- Value of a baseline: it sets the floor for the learned model, gives interpretable failures, and ships fast.
- Typical failures: sitting down quickly, bending to the floor, exercise, and slow falls that never exceed the speed threshold.
> Planned code: **Rule-based fall detector.** Python example: compute hip height, torso angle and velocity from a pose array with NumPy, apply thresholds in a state machine, and return event times.
> How this goes wrong: **A window and stride that add seconds or skip short events.** Alerts arrive 12 s after the fall when the target was 10 s, or a short fall never raises a positive window; choose the stride from the latency budget and use windows only a little longer than the fall.

#### Learned temporal models
- Models over pose windows: 1D temporal convolutions, a GRU, ST-GCN over the skeleton graph, or a small transformer. Input is a window of normalized keypoints with confidences.
- Training data: staged falls plus a large pool of normal activity as negatives; mine hard negatives such as sitting, bending and lying. Augment with mirroring, noise and keypoint dropout.
- Loss and imbalance: falls are rare, so weight the loss or sample, and calibrate the score so thresholds mean something. Sequence models from lesson 07.2.
- Compare with the baseline at the same false-alarm budget, not at a default 0.5 threshold.

#### Windows, strides and latency
- Window length must cover the fall (about one to two seconds) plus some context; stride sets the decision rate. A longer window adds latency and compute.
- Latency budget: pose time plus window length plus any confirmation delay; relate it to time to alert in fall chapter 01.
- Streaming inference: ring buffer per track, run the model every stride, handle track start and end.

#### Post-fall inactivity
- After impact, a person who stays down and still is the strongest evidence. Use a short inactivity check after the fall score fires.
- Distinguish stillness from sleeping or a person who rose again: a rise is a strong cancel signal.
- Trade-off: waiting longer cuts false alarms but delays the alert; fall chapter 04 sets the logic.
> In practice: ship the rule baseline first and judge a learned model only at the same false-alarm rate on hard negatives; feed confidences and masked keypoints and train with keypoint dropout; pick window and stride from the latency budget and set the inactivity time with data in Fall 04; output nothing for tracks shorter than one window.

**Further reading:** Yan, Xiong and Lin, Spatial Temporal Graph Convolutional Networks for Skeleton-Based Action Recognition (how a skeleton becomes a graph for temporal models)

**Check yourself**
1. Your GRU beats the rules at threshold 0.5. What comparison would you run before believing it is better?
2. How do window length and stride each affect time to alert and compute cost?
3. Why is a post-fall inactivity check useful, and when does it hurt?

### 04 False alarms versus missed falls
`/deep/fall/04-false-alarms` · chips: operating point, PR / DET curve, confirmation, escalation, false alarms/day
**Goal:** Pick an operating point and alert logic that a care team can live with.
**Refresher:** Scores from Fall 03 turned into alerts, the false-alarm budget from Fall 01, and lesson 05.2 thresholds and precision-recall curves.
**Builds on:** 05.2 Measuring and counting, Fall 03 From pose sequences to a fall decision
**Related (optional):** Fall 01 The problem, the metrics and the costs

#### The operating point
- Sweep the score threshold and plot event-level sensitivity against false alarms per day. A PR curve or a DET curve shows the tradeoff; see thresholds and precision/recall in lesson 05.2.
- Choose the point from the cost target set in fall chapter 01: highest sensitivity at or under the false-alarm ceiling.
- Uncertainty: with few falls the curve is noisy, so report intervals and prefer a conservative choice.
> How this goes wrong: **Thresholds tuned on a balanced test set.** The model looks excellent offline (96.5 percent on a 50/50 set) and the first home produces dozens of alerts a day; choose the threshold from a hard-negative stream and an alarms-per-camera-day budget, and confirm in shadow mode.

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
> In practice: choose the threshold from a false-alarm ceiling per camera-day, never from balanced-set accuracy; use K-of-N, a refractory period and inactivity to give one alert per event and price each delay; stage the response so most false alarms end at a local prompt and compute worst-case time to a human; measure with days of shadow-mode footage, with intervals.

**Further reading:** scikit-learn, Detection error tradeoff (DET) curve (a DET next to a ROC curve and choosing an operating point); Hanley and Lippman-Hand (the rule of three behind the days-of-footage arithmetic)

**Check yourself**
1. Two models have the same AUC. Why might one still be unusable at your false-alarm ceiling?
2. A confirmation window of 20 seconds halves false alarms. What does it cost, and who decides whether that is acceptable?
3. How many days of footage do you need to claim fewer than one false alarm per week?

### 05 Privacy and edge deployment
`/deep/fall/05-privacy-and-edge` · chips: privacy by design, on-device, Jetson, INT8, C++
**Goal:** Keep video private and run the whole pipeline on a small device in the room.
**Refresher:** The pipeline from Fall 02 and the alert logic from Fall 04, lesson 01.2 sensors and infrared imaging, and module 11 export, quantization and edge hardware.
**Builds on:** 11 Shipping vision
**Related (optional):** 01.2 Calibration, color and back-projection; Fall 02 People, poses and tracks; Fall 04 False alarms versus missed falls

#### Privacy by design
- Process on the device. Only pose-derived events and a minimal alert leave the room; no raw video is stored or sent.
- Options: output skeleton only, blur or mask faces and bodies for any review clip, short encrypted clips only with explicit consent, strict retention.
- Consent, access control and an audit log; privacy review for bathrooms and bedrooms; what the user sees about the camera status.

#### Alternative sensors
- Depth, thermal and radar sensors avoid recognizable images and work in the dark, but each has its own cost, range and clutter issues. See depth and image formation in lesson 01.1.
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
> How this goes wrong: **A quantized pose model loses keypoint precision at night.** Float and INT8 agree by day but on infrared footage keypoints jitter and false alarms appear after dark; calibrate on night, infrared, clutter and lying-person data, compare event lists on night clips and keep the first diverging stage in FP16.

#### A C++ deployment note
- Why C++: lower overhead, direct TensorRT and GStreamer integration, and predictable memory. Python for training and prototyping.
- Structure: a capture thread, an inference thread with CUDA streams, a lock-free queue between stages, and a small state machine for alerts.
- Port and test: reproduce Python outputs on recorded clips and compare event lists.
> Planned code: **TensorRT inference loop in C++.** A C++ sketch that deserializes a TensorRT engine, binds buffers, runs frames from a queue on a CUDA stream, and returns keypoints. The aim is structure, not a full app.
> In practice: make privacy an architecture decision (process on the device, send only a small event record, test traffic from outside); choose radar or thermal for bathrooms and bedrooms and a camera where accepted; budget time per stage and size the device by the slowest stage, then re-measure with the lid on; calibrate INT8 on night and lying-person data and compare float and INT8 event lists.

**Further reading:** Jacob et al., Quantization and Training of Neural Networks for Efficient Integer-Arithmetic-Only Inference (scale and zero-point arithmetic); NVIDIA TensorRT, Working with Quantized Types (the official route to INT8 engines)

**Check yourself**
1. Your design promises that no raw video leaves the room. Which parts of the system must be checked to make that true?
2. INT8 quantization leaves detector mAP unchanged but fall sensitivity drops. Where do you look?
3. When would you choose a radar or thermal sensor over a camera, and what do you give up?

## Case study 3: Food portion estimation

Overview route `/deep/food`. Go from one phone photo to grams per food item: segment and name each item, recover metric scale from depth and a reference object, integrate a height map into volume, and convert volume to mass. Every step leans on the camera model from lesson 01.1.

### 01 The problem and the error budget
`/deep/food/01-problem-and-error-budget`
**Goal:** Break 'photo to grams' into steps and see how each step's error compounds.
**Refresher:** Lesson 01.1 camera model (a pixel covers Z/f_x millimeters at depth Z) and module 00 map placing food portions among the case studies.
**Builds on:** 00 The map, 01.1 The camera model

#### From photo to grams
- The pipeline in six steps: find and name each item, recover metric scale, build a height map above the plate, integrate volume, apply density, sum to grams and nutrients.
- The core relation is m = ρ · V per item, then nutrients as m × nutrient per gram.
- Which steps are learned (segmentation, naming, depth) and which are geometry (plane fit, integration). Each chapter of this case study maps to one or two steps.
- Why a phone photo is both the right input (everyone has one) and a hard one (no scale, one viewpoint). Camera model recap from lesson 01.1.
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
> How this goes wrong: **Adding shared errors in quadrature.** A 3% focal-length error costs 6.7% of mass yet weighed plates are off by 9%; keep scale as its own 3 sigma term outside area and height and draw one random number for other shared causes.

#### Datasets and ground truth
- Nutrition5k: plated meals with RGB-D, overhead video, per-ingredient mass and nutrition. Food-101: classification only, no mass. FoodSeg103: segmentation masks, no mass.
- How ground truth is made: kitchen scale, 3D scans, water displacement for volume, recipe-based nutrient lookup. Each has its own noise.
- Dataset gaps: staged lab meals versus home plates, single cuisine, fixed camera height. Why you need your own validation set from real use.
> How this goes wrong: **Test plates that also appear in training.** Held-out error looks excellent and real-user plates are much worse because retakes of one plate score almost perfectly; split by plate, then meal, user and device.

#### What accuracy is useful
- Compare with human estimation and with what a user needs: tracking trends versus clinical dosing.
- Bias versus variance: an unbiased 20% error per meal averages out over a week, a 10% bias does not.
- Choose metrics: MAE in grams, mean absolute percentage error, per-item versus per-meal, error by food class. Set a target before building.
> In practice: write the error budget before you build and spend effort on the largest term, usually density; keep scale as its own cubed term and add a reference or depth anchor when it leads; collect about 100 weighed meals from users' phones early and report bias next to MAE; set the target from the product (15 to 20% per meal suits trends, not insulin dosing).

**Further reading:** Nutrition5k dataset repository (what each scan contains and which pipeline steps it can supervise); Meyers et al., Im2Calories (an early photo to calories pipeline and how its errors accumulate)

**Check yourself**
1. With the budget formula, what scale error equals a 10% density error in effect on mass, assuming everything else is zero?
2. Why would an error that is small per meal but always positive be worse for a diet-tracking product than a larger random error?
3. Which two steps in the pipeline would you test first on your own phone photos, and why?

### 02 Finding and naming the food
`/deep/food/02-finding-the-food`
**Goal:** Segment every item on the plate and attach a food label to each mask.
**Refresher:** Lesson 06.2 promptable masks and masks to measurements, lesson 02.1 morphology and connected components, and lesson 04.2 CLIP embeddings with module 09 VLMs for naming.
**Builds on:** 06.2 Segment Anything and measurement, 09 Vision-language models
**Related (optional):** 02.1 Filters and edges; 04.2 Transformers and pretraining; Food 01 The problem and the error budget

#### Plates, bowls and mixed dishes
- What counts as an item: separate foods on a plate, versus a stew or salad where ingredients mix. Volume per ingredient is often impossible, so define the unit you estimate.
- Finding the container: plate or bowl rim as an ellipse, which helps with the plane in chapter 04 and with a size reference.
- Hard cases: sauces, pools of liquid, garnish, overlapping items, items under other items, dark plates.

#### Promptable masks for food
- SAM and SAM 2 with point or box prompts, automatic mask generation, and SAM 3 with noun-phrase prompts such as 'rice' (see lesson 06.2).
- Detector then mask: Grounding DINO or YOLO boxes feed SAM. Fine-tuned instance segmenters (Mask R-CNN, Mask2Former) on food data.
- Fixes: merging over-split masks, removing the plate, resolving overlaps, mask smoothing near the rim.
> Planned code: **Promptable masks to labeled items.** Run a promptable segmenter on a plate photo, drop masks that match the plate, resolve overlaps, and return one mask per item ready for the label step.
> How this goes wrong: **A mask that includes the plate rim.** The height map shows a ring of positive height and volume reads 22% high on a flat dome; label the plate as its own class and subtract it, drop masks that cover most of the plate and erode masks away from the fitted rim ellipse.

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
> In practice: define the item before you segment (separable foods get masks, a stew gets one dish mask and one mixture density); treat each raw mask as a proposal and clean it, dropping plate leaks and duplicates; return top-k names with confidences and ask the user when unsure; score masks by volume change under 1 to 2 px of erosion, and score naming separately.

**Further reading:** Ravi et al., SAM 2 (the promptable model used in the click example); Wu et al., A Large-Scale Benchmark for Food Image Segmentation (FoodSeg103 and why ingredient-level masks are hard)

**Check yourself**
1. A bowl of curry with rice on one side: what are the items you would estimate, and why might the curry volume be harder than the rice volume?
2. When would you choose embedding retrieval over a fixed-class classifier for naming?
3. How could you measure whether a 2-pixel mask error matters for your volume estimate?

### 03 Metric scale: depth and reference objects
`/deep/food/03-metric-scale`
**Goal:** Recover metric scale for the scene from the camera, a reference object or a metric depth model.
**Refresher:** Lessons 01.1 and 01.2 intrinsics K and back-projection, lesson 02.2 homography and RANSAC, lesson 08.1 metric depth, and the cubed role of scale from Food 01.
**Builds on:** 01.1 The camera model, 01.2 Calibration, color and back-projection, 02.2 Features, homography and RANSAC, 08.1 Depth and point clouds
**Related (optional):** Food 01 The problem and the error budget
**Used in:** Food 04 From depth to volume

#### Why one photo has no scale
- A small plate near the camera and a large plate far away give the same image: the projection x ≃ K [R | t] X divides depth out, see lesson 01.1.
- Scale needs one extra source: known camera height, a known object, a metric depth network, or a depth sensor.
- The size of a pixel on a plane at depth Z is Z / f meters. Everything in this chapter is a way to get Z or the equivalent.
> Key equation: `meters per pixel ≈ Z / f  ;  with a reference of true size L and pixel length ℓ:  s = L / ℓ`

#### Intrinsics from the phone
- Sources: EXIF focal length (often a 35 mm equivalent that needs converting), the AR framework's reported intrinsics, or calibration with a ChArUco board.
- What shifts the effective K: digital zoom, crop, stabilization, portrait mode, lens correction, and switching between lenses.
- Principal point and distortion: small effects for food but cheap to check with cv2.calibrateCamera.
> How this goes wrong: **The EXIF focal length used as if it were pixels.** Lengths and volumes are off by a factor of 116 or a stubborn 12%; convert the 35 mm equivalent with the image diagonal, treat a zero tag as unknown and validate on a card of known size.
> How this goes wrong: **K not rescaled when the app downsizes the photo.** Mask areas come out 16 times too small for a 4x downsize and gram values are far too low; store K with its image size, rescale on resize or crop and assert mask, depth and K share one height and width.

#### Reference objects
- Objects of known size: a credit card, a coin, a printed marker, a standard plate, the user's thumb.
- Detect and measure with ArUco markers or card corners, then use a homography of the table plane to measure lengths in meters, see lesson 02.2.
- Error propagation: a pixel error on a short reference edge gives a relative scale error, which is tripled in volume. Longer references and subpixel corners help.
> Planned widget: **Scale from a reference.** Move a card of known size in the scene; see the recovered scale and how its pixel size error propagates.
> Planned code: **Scale from an ArUco marker.** Detect marker corners with cv2.aruco, estimate pixels per millimeter, and convert a mask area to square centimeters. Print the sensitivity to a one-pixel corner error.
> How this goes wrong: **A reference card that is tilted or lifted.** A card resting on a plate rim 15 mm above the table makes lengths 3.75% short and volume about 10.8% low; put the card flat on the table, detect it on the fitted plane and reject a card whose normal differs from the table's.

#### Metric depth models
- Monocular metric depth: Depth Pro, UniDepth, Metric3D v2, Depth Anything 3 metric variants, see lesson 08.1.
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
> In practice: take K from per-frame platform intrinsics when possible, otherwise convert EXIF with the image diagonal and rescale K on resize or crop; use a flat card next to the plate as the cheapest scale source and make its edge long in pixels; measure a metric depth model's bias on your own setup and anchor it with the table plane or a reference; use the depth sensor where it exists so the height-map code stays the same.

**Further reading:** Bochkovskii et al., Depth Pro (a metric depth model that also estimates focal length, the missing piece when EXIF is absent)

**Check yourself**
1. A user's phone has digital zoom on. How does that change K, and what would you do if you only have EXIF?
2. A card edge is 200 pixels long and your corner error is 1 pixel. What is the scale error in length, and in volume?
3. When would you trust a metric depth model alone, and when anchor it with the table plane or a reference?

### 04 From depth to volume
`/deep/food/04-volume`
**Goal:** Integrate a metric height map over each mask to get volume, and handle what the camera cannot see.
**Refresher:** Metric depth from Food 03, the back-projection X = Z K^-1 (u, v, 1)^T from lesson 01.2, RANSAC plane fitting, lesson 08.1 point clouds, and structure-from-motion views for the last section.
**Builds on:** 03.2 Stereo, SfM and SLAM, 08.1 Depth and point clouds, Food 03 Metric scale: depth and reference objects
**Related (optional):** 01.2 Calibration, color and back-projection; 02.2 Features, homography and RANSAC
**Used in:** Food 05 From volume to grams, and evaluation

#### Fitting the plate or table plane
- Back-project metric depth to 3D points with X = Z · K⁻¹ [u, v, 1]ᵀ, see lesson 08.1.
- RANSAC plane fit on points around the food (table or plate rim), normal and offset, with a robust threshold. Which plane: table or plate bottom.
- Tilt matters: a one-degree error over a 25 cm plate adds millimeters of fake height everywhere. Re-fit per photo.
> How this goes wrong: **The table plane fitted with the food in it.** Table pixels read negative height and volume is 23.6% low with no visible tilt; fit only outside a dilated mask, refit on inliers and check that the table ring has median height near zero.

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
> How this goes wrong: **Pixel footprint taken on the food's top surface.** A dome of known volume reads 2.7% to 9.6% low as height over distance grows; sum height times the base-plane area of each pixel cell and test on a known cap or box.
> How this goes wrong: **Metric depth on reflective plates and glossy sauces.** The height map has holes, spikes or a wrong smooth dome and two photos of one plate differ by tens of percent; mark such pixels low confidence, fill from the plane or a class prior, widen the interval and ask for a retake.

#### The hidden underside
- A single view sees only the top surface. A height map assumes the food is solid down to the plate, which overestimates hollow or domed shapes.
- Priors: shape templates per food class (cylinder, dome, flat), symmetry completion, learned volume priors.
- Items that hide others, and foods with air (salad, bread) where visible volume is not the mass story.

#### Multi-view and video capture
- Two or more views from a short phone sweep: SfM or a feed-forward model (VGGT, DUSt3R, see lesson 03.2) gives scale-consistent geometry up to scale.
- Fuse depth from several frames to reduce noise and fill occlusions. Scale from a reference or a tracked phone pose.
- Tradeoffs: user effort, capture guidance, and motion blur.
> In practice: fit the plane away from the food, refit it for every photo and print the median height of the table ring as a health check; validate integration on a known shape before any real plate; report a Monte Carlo interval over depth noise and plane fit and widen it on shiny or dark regions; pair single-photo volume with a per-class correction from weighed meals and ask for a short sweep when the underside is hidden.

**Further reading:** Meyers et al., Im2Calories (a predicted depth map turned into volume and calories, with per-meal volume error)

**Check yourself**
1. How does a 2 degree tilt error in the plane normal change the height of food 10 cm from the plane center?
2. Why does the footprint formula use Z at each pixel instead of one value for the whole plate?
3. Name one food class where the height map overestimates volume and one where it underestimates, and say what you would do about each.

### 05 From volume to grams, and evaluation
`/deep/food/05-grams-and-evaluation`
**Goal:** Convert volume to mass with density, compare with direct regression, and evaluate end to end.
**Refresher:** Volume from Food 04 and the error budget from Food 01 for m = rho V, module 11 export, quantization and monitoring for shipping, and lesson 01.1 for the last section.
**Builds on:** 11 Shipping vision, Food 04 From depth to volume
**Related (optional):** 01.1 The camera model; Food 01 The problem and the error budget

#### Density and its spread
- m = ρ V with density per food from a lookup table. Spread inside a class: packing, air, moisture, preparation.
- Use the spread as an uncertainty term in the budget from chapter 01. Report a range, not a single gram value.
- Learn density corrections from your own weighed data: per-class bias terms.
> Key equation: `m = ρ · V,     σ_m / m ≈ √( σ_V² / V² + σ_ρ² / ρ² )`
> How this goes wrong: **A table density used as it comes.** Rice comes out about 8% light and pasta 12% heavy on every plate while volume tests pass and the pooled error looks small; fit a density per class from weighed portions and check bias per class and device.

#### Direct regression to grams
- A network predicts mass from the image (or RGB-D) with no geometry, as in the Nutrition5k baselines.
- Strengths: learns density and shape priors, no explicit scale step. Weaknesses: scale and camera height are baked into the training data, out-of-distribution capture breaks it, and errors are hard to explain.
- Hybrids: feed geometry features (height map, volume estimate, scale) into a regressor as inputs, or learn a correction on top of the geometric estimate.
> Planned table: **Geometric pipeline versus direct regression.** Rows: geometric pipeline, direct regression, hybrid. Columns: needs scale, labeled data needed, explainability, robustness to new cameras, typical failure.
> Reading the paper: **Nutrition5k: Towards Automatic Nutritional Understanding of Generic Food (Thames et al., CVPR 2021).** Read Section 3 (3.4 to 3.6), Section 4.4 with Tables 3 and 4 and Section 4.6 with Figure 7, and study Table 3, where calorie error falls from 26.1% for RGB to 18.8% with depth and 16.5% with a volume scalar.

#### End-to-end evaluation
- Metrics in grams and percent: MAE, MAPE, bias, per-class errors, calibration of the reported interval.
- Split by plate, meal, user and device so the same meal is not in train and test. Stage-wise ablations: replace one step with ground truth to see its contribution.
- Compare against the error budget from chapter 01: if measured error is far above the budget, some step has a bug.
> Planned code: **Evaluate grams per item.** Join predictions with weighed ground truth, compute MAE, MAPE and bias per class, plot predicted versus true mass, and run the stage-wise ablation table.
> How this goes wrong: **Grams of error reported without percent error by dish size.** A 20 g MAE sounds good while small portions are 25% off; report MAE, MAPE and bias together, split by dish-size bins and class, with the target set in percent.

#### Shipping on a phone
- What runs where: segmenter and depth model on device (Core ML, LiteRT, quantized, see module 11) versus a server for the VLM.
- Capture UX: guide the user to show the whole plate, hold still, include the reference, and confirm the item names.
- Monitoring: log capture quality, confidence and user corrections; use corrections as labels. Privacy of meal photos.

#### Where module 01 shows up
- Intrinsics and the pinhole model give pixel footprints (lesson 01.1).
- Back-projection gives the 3D points, the plane fit gives the height, scale error enters cubed.
- A short table linking each step in this case study to the concept it uses from the course.
> Planned table: **Case study to course map.** Rows: each step of the pipeline. Columns: course concept, module, the failure it explains.
> In practice: return a range in grams, not one number, and take the density spread from your own weighed data; learn a density correction per class and check bias per class and device; evaluate in grams and percent by class and dish size with interval coverage on a split by plate, user and device; run the segmenter and depth model on the phone, call a server VLM only when unsure and watch the correction rate per class as a drift signal.

**Further reading:** Angelopoulos and Bates, A Gentle Introduction to Conformal Prediction and Distribution-Free Uncertainty Quantification (making a nominal 90% interval cover 90% of weighed plates)

**Check yourself**
1. Your pipeline's volume error is 12% and density spread is 15%. What is the expected mass error, and which would you work on first?
2. When would direct regression beat the geometric pipeline, and what data would you need to find out?
3. A user retakes the same meal from a different distance and the grams differ by 25%. Which stage do you suspect first, and what test confirms it?

## Advanced track

An optional track of thirteen lessons, modeled on MIT 6.8300 Advances in Computer Vision (Spring 2025 and Spring 2026, scenerepresentations.org). Each lesson sits right after the core lesson (module part) it builds on and goes one level deeper, for an engineer rather than a researcher: the main intuitions first, the math only where it carries the insight, and a closing "In practice" section on what the idea changes about how you build or choose systems.

- Status: fill phase complete. Every advanced lesson is written in full, with its widgets built as working interactives, its figures and tables, and Python that runs (blocks that need downloaded weights are compile-checked and marked as such on the page). No entry carries `status: 'outline'` any more. The "Planned ..." lines in each entry now record what the page contains.
- Lesson elements: every advanced lesson opens with a Refresher (what it assumes from the core course, with links), uses the shelf, fall and food case studies as running examples, and contains at least one "In the wild" callout, at least one "How this goes wrong" box (symptom, cause, fix), a "Reading the paper" guide for one key paper (what to read, what to skip, a notation map from the paper to the lesson, the one figure to study, and claims against evidence), a short "Further reading" list of one to three links, and three check-yourself questions. Brief refreshers (probability, softmax, Fourier) appear at first use.
- Glossary: `/glossary` lists every core and advanced term with a one-line definition and a link to where it is introduced, and the search palette (Cmd+K) finds terms. Advanced terms are listed and searchable only with advanced mode on. Pages link terms with `<Term id>`; core pages never link advanced terms. The "Glossary:" line of each entry below names the terms that lesson defines.
- Lesson budget: one sitting, about 20 to 30 minutes with widgets. One or two planned derivations per lesson, the ones that make the idea click; every other result is stated as "Result: ... Intuition: ...". Two to four widgets per lesson, with shared setups merged into one widget with modes. One or two "In the wild" callouts. Three check-yourself questions.
- Advanced mode: a setting, off by default, stored in `localStorage` under `cv-course-advanced-mode`. The toggle is the star button in the top bar and a switch in the settings menu, and the home page explains it. Off: the course behaves as before, and advanced lessons are hidden from the sidebar, prev/next, search, the home course map and progress totals. On: they appear nested after their parent module with an "Adv" badge, and prev/next, search and progress include them.
- Direct URLs always work. With the mode off, an advanced lesson shows a banner with a button that turns the mode on.
- Core pages carry "Go deeper" callouts (rendered only with the mode on) at the sections listed as `> Go deeper (advanced mode)` in the core entries above.
- Links: "Builds on" (the entry's `prereqs`) lists only what a lesson truly needs; "Related (optional)" (`related`) lists helpful context. Both point only at earlier pages, and no core page lists an advanced lesson. A test enforces this. "Used in" is derived from "Builds on" only.
- Linear algebra background links lessons of the sibling Linear Algebra course (`linear-algebra`, served next to this course at `/education/linear-algebra/...` in production), using its own numbering (for example LA 05B, LA 10A, LA D1, LA A6). The links are plain cross-app `<a>` elements built from the site base, open in the same tab, and lessons that are advanced-only there carry "(LA advanced)". `src/content/laRoutes.ts` snapshots the LA routes, and `laRoutes.test.ts` checks every link against it and the snapshot against the LA route tables.
- Lesson plan:

| Lesson | After lesson | Builds on | Related (optional) |
| --- | --- | --- | --- |
| 02A.1 Fourier and aliasing | 02.1 | 02.1 | 01.1 |
| 02A.2 Pyramids and resizing | 02.1 | 02A.1 | 02.1 |
| 04A Symmetry and equivariance | 04.1 | 04.1 | 02A.1 |
| 04B Representation learning | 04.2 | 04.2 | none |
| 07A Optical flow | 07.1 | 07.1 | 02A.2, 03.1 |
| 07B Tracking and 3D from motion | 07.1 | 03.1, 07A | 03.2, 04A |
| 08A Differentiable rendering | 08.2 | 08.2 | 03.2 |
| 10A Diffusion and flow matching | 10 | 10 | 04B |
| 10B Diffusion at scale | 10 | 10A | 02A.1, 04A |
| 10C Sequence generation | 10 | 10A | 07A, 07B |
| 10D 3D from generative priors | 10 | 08A, 10A | 10B |
| 10E.1 Closed loop and behavior cloning | 10 | 09, 10A | 04B, 10C |
| 10E.2 Diffusion, VLA and video policies | 10 | 10E.1 | 10C, 10D |

### 02A.1 Fourier and aliasing
`/course/02a-1-fourier-and-aliasing` · Part 1 · Advanced, follows 02.1 · chips: light field, Fourier transform, convolution theorem, sampling and aliasing
**Goal:** See an image as a sampled signal and a slice of the light field, and use the frequency view to reason about filtering and aliasing.
**Question:** When I resize, filter or subsample an image, what happens to its frequencies, and how do I avoid aliasing?
**Refresher:** You need the sliding-window picture of filtering from lesson 02.1 (a kernel, a weighted sum at every pixel), the note that big kernels switch to the FFT in separable kernels, borders and the FFT, and the sensor and pinhole picture from lesson 01.1. No signal processing is assumed: every term below gets a picture first.
**Builds on:** 02.1 Filters and edges
**Related (optional):** 01.1 The camera model
**Linear algebra background (Linear Algebra course, optional):** LA 09 Change of basis (the DFT is a change of basis); LA D2 Fourier as a change of basis; LA 10A Eigenvectors (Fourier modes are the eigenvectors of every convolution)
**Used in:** 02A.2 Pyramids and resizing

#### Images as signals and as light-field samples
- Signal, samples, pixel as box-filtered sample; plenoptic function; two-plane light field L(u, v, s, t); one image is a 2D slice; parallax and refocusing as resampling.
> Planned figure: **Two-plane light field.** Side view of rays through two planes and a 3 by 3 array of views with parallax (built).

#### The Fourier basis
- Sinusoid, amplitude, frequency in cycles per pixel, phase (figure); 2D gratings and spectrum dots (figure); DFT as change of basis; complex-number refresher; spectrum; low/high/band-pass (figure); phase carries structure.
- Central equation: `\hat f(k_x,k_y)=\sum f(u,v)e^{-2\pi i(k_xu+k_yv)/N}`
> Planned widget: **Frequency playground.** Four modes on a synthetic price tag: One sinusoid (kx, ky, amplitude, phase), Build the image (add conjugate pairs, largest magnitude or lowest frequency first), Filter the spectrum (low, high, band-pass radius), Phase versus magnitude (blend phase toward a plate).

#### The convolution theorem
- Eigenvector derivation, theorem, frequency response; kernel response figure (box sidelobes, Gaussian, derivative); FFT cost.
> Planned derivation: **Fourier modes diagonalize convolution.** Three steps (shift, convolve, expand).
> Planned code: **Convolution theorem check.** Direct vs FFT, eigenvalue H[5], gains of three kernels.

#### Sampling and aliasing
- Nyquist, derivation that 0.9 aliases to 0.1, spectral replicas, moire, anti-alias before sampling.
> Planned derivation: **A finer wave hides inside a coarser one.**
> Planned figure: **Spectral replicas.** Three rows: copies fit, overlap, low-pass first (built).
> Widget (built in the skeleton phase, kept): **Aliasing explorer.**
> Planned how this goes wrong: **Shrinking without a blur, so price tags shimmer.**
> Planned in the wild: **Camera makers blur the image on purpose, in glass, before the sensor.** Most digital cameras put an optical low-pass filter, also called an anti-aliasing or blur filter, directly in front of the sensor.
> Planned reading the paper: **BlurPool (Zhang, ICML 2019).**

**Further reading:** Sander Dieleman, "Diffusion is spectral autoregression" (2024)
**Glossary:** light field, sinusoid, spatial frequency, phase, DFT, spectrum, low-pass, high-pass, frequency response, convolution theorem, Nyquist frequency, aliasing, moire.

**Check yourself**
1. Show that a complex exponential is an eigenvector of any circular convolution and name the eigenvalue.
2. A sensor row has 200 pixels. What is the highest horizontal frequency it can record, in cycles per frame width, and what do you do before halving the resolution?
3. A camera samples one value per pixel. A fabric has stripes with a period of 1.25 pixels. What stripe period appears in the photo, and can you remove it afterwards with a blur?

### 02A.2 Pyramids and resizing
`/course/02a-2-pyramids-and-resizing` · Part 1 · Advanced, follows 02.1 · chips: Gaussian pyramid, Laplacian pyramid, resizing, anti-aliasing
**Goal:** Build Gaussian and Laplacian pyramids, and choose resize and filter settings that do not alias in training or serving.
**Question:** Once shrinking safely means blur then subsample, what happens if you do it again and again, and which resize call should a production pipeline actually use?
**Refresher:** From sampling and aliasing: keeping every n-th pixel folds frequencies above the new Nyquist limit down into low ones, and the cure is a low-pass filter before sampling. From the convolution theorem: a kernel multiplies each frequency by its response, so a Gaussian cuts cleanly and a box leaks sidelobes. The blur and subsample recipe of lesson 02.1 is the building block used here.
**Builds on:** 02A.1 Fourier and aliasing
**Related (optional):** 02.1 Filters and edges
**Linear algebra background (Linear Algebra course, optional):** LA D2 Fourier as a change of basis (frequency bands and power spectra)
**Used in:** none

#### Gaussian and Laplacian pyramids
- Blur and halve; L_i = G_i - up(G_{i+1}); exact reconstruction; 4/3 storage; band figure; scale space.
> Planned widget: **Pyramid explorer.** Select a band (L0, L1, L2, G3) and a gain; rebuilt image, its spectrum and the reconstruction error (zero at gain 1).
> Planned code: **Pyramid.** cv2.pyrDown/pyrUp, exact reconstruction.
> Planned in the wild: **Pyramid blending stitches mosaics without seams.** Burt and Adelson 1983; multi-band blending in panoramas.
> Planned reading the paper: **The Laplacian Pyramid as a Compact Image Code (Burt and Adelson, IEEE Transactions on Communications, 1983).** Read: Introduction: why neighbouring pixels are redundant, and the idea of predicting each pixel from a blurred copy and storing only the error.

#### In practice: resizing, aliasing and filtering
- Shrink with INTER_AREA or anti-aliased resize; table of methods with measured residual contrast; strided layers alias (BlurPool); resolution by smallest object; food photos; masks use nearest; FFT for kernels above about 11 by 11.
> Planned widget: **Shrink a barcode.** 1D barcode row, stripe period, shrink factor, four methods (nearest, bilinear, area, blur then pick), sine or bars; contrast left.
> Planned code: **Resize ablation.** Period-6 stripes shrunk 8x, six methods.
> Planned in the wild: **Resizing alone moves a published metric.** Parmar, Zhang, Zhu.
> Planned how this goes wrong: **Trained with one resize, served with another.**

**Further reading:** Burt and Adelson, "A Multiresolution Spline with Application to Image Mosaics" (1983); Parmar, Zhang and Zhu, "On Aliased Resizing and Surprising Subtleties in GAN Evaluation"
**Glossary:** spectrum, low-pass, frequency response, convolution theorem, aliasing, moire, Gaussian pyramid, Laplacian pyramid.

**Check yourself**
1. A 128 by 128 image gets a four-level Laplacian pyramid plus the coarsest Gaussian level, with shapes 128, 64, 32, 16 and 8 pixels wide. How many values are stored in total, how does that compare with the image, and is anything lost?
2. You shrink a fabric photo 12x with INTER_AREA and still see faint stripes in the output. Why does a box average leave them, and what do you change?
3. Your detector misses 12 pixel objects after you resize 4096 pixel images to 1024. Estimate their size after resizing and give two fixes.

### 04A Symmetry and equivariance
`/course/04a-symmetry-and-equivariance` · Part 2 · Advanced, follows 04 · chips: equivariance, invariance, group convolutions, steerable filters, augmentation
**Goal:** Understand why convolution is translation-equivariant, how to build in other symmetries such as rotation, and when that beats data augmentation.
**Question:** Why is a CNN translation-equivariant, and when should I build in rotation equivariance instead of augmenting?
**Refresher:** Weight sharing and kernel sliding from 04.1 and 02.1; stride as sampling from 02A.1 (optional).
**Builds on:** 04.1 Convolutional networks
**Related (optional):** 02A.1 Fourier and aliasing
**Linear algebra background (Linear Algebra course, optional):** LA 08 Orthogonal matrices (rotations form a group); LA 09 Change of basis; LA 10A Eigenvectors (circular harmonics as eigenfunctions of rotation)
**Used in:** none

#### Equivariance and invariance
- Definitions, commuting square, convolution equivariant (derivation, and converse: equivariant linear maps are convolutions), what breaks it (padding, stride; odd-shift test), built in versus learned, when it pays (food, shelf, fall).
- Central equation: `(T_s f) * h = T_s (f * h)`
> Planned derivation: **Convolution is translation-equivariant.** Three steps including the converse.
> Planned figure: **Equivariance versus invariance.** Commuting square and invariance triangle (built).
> Planned code: **Shift equivariance.** Stride 1 versus 2, even versus odd shifts, pooled invariance.
> Planned how this goes wrong: **A shift test that only tries even shifts.**

#### Groups and representations: the minimum vocabulary
- Group (C4, D4), action, representation as feature type (scalar, vector, orientation channels); rotation-matrix refresher.
> Planned figure: **C4 and D4 on a glyph**; **Feature types under a quarter turn** (built).

#### Group convolutions
- Lifting layer, rotation axis shifts under rotation, deeper layers, cost counting (4x activations, 4x params, 16x MACs at equal width; half width gives 2x memory, 4x compute), pooling over the group axis.
> Planned figure: **Rotation axis in feature maps.** Real C4 maps from the lifting layer (built).
> Widget (built in the skeleton phase, kept): **Equivariance checker.**
> Planned code: **C4 lifting.** Channel roll check.
> Planned reading the paper: **Group Equivariant Convolutional Networks (Cohen and Welling, 2016).**

#### Steerable filters
- G_alpha = cos a Gx + sin a Gy; steering code; derivation: harmonics turn by a phase; steerable CNNs; pixel-grid caveat.
> Planned derivation: **Turning a harmonic filter multiplies it by a phase.**
> Planned widget: **Steerable filter playground.** Harmonic order k = 1, 2, 3, filter angle sweep, edge direction; response curve and steering error.
> Planned code: **Steering check.** Steered vs direct, edge at 30 degrees.
> Planned in the wild: **Rotation-equivariant CNNs in digital pathology.** Veeling et al., MICCAI 2018, PCam.

#### In practice: augment or build in
- Default to augmentation; build in when no canonical up and data is scarce; budget 2x memory and 4x compute at equal parameters; escnn; numeric equivariance tests including odd shifts.
> Planned widget: **Which symmetry is right?** Scene (food plate, shelf, person), rotation sweep, mirror toggle; label change and whether the view occurs.
> Planned table: **Augment or build in.** Aerial, microscopy, histology, food, natural photos, shelf, documents, fall detection.
> Planned how this goes wrong: **Rotation invariance on the fall detector.**
**Further reading:** Cohen and Welling 2016; Veeling et al. 2018; Weiler and Cesa 2019.
**Glossary:** equivariance, invariance, group, C4 and D4, group action, representation, lifting layer, steerable filter, circular harmonics.

**Check yourself**
1. Derive the one-line argument that shifting the input to a convolution shifts the output.
2. You train a satellite-image segmenter with C4 filters. Roughly how much more memory per layer, and what do you do to keep the budget?
3. A pedestrian detector on dashcam images: should you build in rotation equivariance? Give a reason and what you would do instead.

### 04B Representation learning
`/course/04b-representation-learning` · Part 2 · Advanced, follows 04 · chips: surrogate tasks, InfoNCE, DINO family, JEPA, probing
**Goal:** Know what makes a representation good, how the main self-supervised objectives work, and how to measure and pick a pretrained encoder.
**Question:** Which self-supervised objective produced my encoder, and how do I test and choose one for my task?
**Refresher:** Lesson 04.2 (self-supervised pretraining, CLIP contrastive loss) and the shelf SKU gallery idea; this lesson explains why those objectives work and how each avoids collapse.
**Builds on:** 04.2 Transformers and pretraining
**Related (optional):** none
**Linear algebra background (Linear Algebra course, optional):** LA 06 Dot products and projection (similarity scores); LA 12A The SVD; LA 13 PCA and low rank (linear autoencoders, effective rank)
**Used in:** none

#### What makes a good representation
- Keeps what the task needs, drops nuisance, readable by a simple head. Running example: shelf SKU gallery with kNN, a new SKU needs 3 photos and no retraining.
- Failure modes: forgetting, and collapse. Quality is judged by kNN and linear probes, not the pretext loss.
> Planned figure: **Gallery retrieval.** 2D scatter of four SKU clusters plus a new SKU added by three gallery points, with a query and its three neighbours (built: GalleryFig).

#### Surrogate tasks: compression, denoising, imputation
- Result: a linear autoencoder learns the PCA subspace. Intuition: reconstruction keeps high-variance directions.
- Result: Tweedie, `E[x_0 | x_t] = (x_t + σ_t² ∇log p(x_t)) / α_t`, so denoising learns the score (link to module 10).
- MAE (He et al., 2022): mask 75 percent, reconstruct pixels, strong for fine-tuning, weaker for linear probes.
> Planned table: **Objectives at a glance.** Rows autoencoder, denoising, MAE, contrastive, DINO, JEPA; columns target, negatives, collapse risk, best use (built).

#### Contrastive learning and InfoNCE
- Refreshers: softmax and cross-entropy (numeric example), mutual information (coin example).
- InfoNCE as N-way classification; temperature sets how hard the negatives are; SimCLR batches, MoCo queue.
- `L = -log exp(s(z,z+)/τ) / Σ_j exp(s(z,z_j)/τ)`
> Planned derivation: **InfoNCE bounds mutual information.** Optimal critic is the density ratio, loss ≈ log N − I (CPC Section 2.3, Appendix A.1, approximation flagged); ceiling log N follows exactly from L ≥ 0.
> Planned widget: **InfoNCE explorer.** 2D embeddings on a circle; sliders N, tau, view noise; Step sweeps tau; readout loss, log N, bound, hardest-negative gradient share (built: InfoNceExplorer).
> Planned code: **infonce_ceiling.py.** Loss and bound against N and tau on random embeddings.
> Planned how this goes wrong: **Judging a run by the pretext loss.** Collapse gives a perfect loss and a useless encoder; log entropy of the mean output or effective rank plus a kNN probe.

#### Self-distillation and the DINO family
- Student matches EMA teacher on different crops, no negatives; the loss alone is minimised by collapse.
- Planned derivation (built): why centering and sharpening stop constant and uniform collapse (cross-entropy split, running mean, first-order softmax expansion); reading as high marginal entropy minus low conditional entropy.
- Lineage: iBOT, DINOv2 (2023), DINOv3 (Aug 2025, Gram anchoring), Web-SSL (ICCV 2025).
> Planned widget: **Collapse sandbox.** Toy self-distillation with toggles centering, sharpening, stop-gradient, a momentum slider and a training-step slider; plots both entropies, the cluster-by-output heat map and the singular-value bars; verdict readout (built: CollapseSandbox).
> Planned code: **dino_collapse.py.** The core update in about twenty lines of NumPy.
> Planned wild: **One frozen backbone for many tasks.** DINOv3 abstract claims: no fine-tuning, dense features, suite of sizes.
> Planned reading the paper: **DINO (Caron et al., 2021).** Read Section 3.1 with Figure 2, Algorithm 1, Section 5.3 with Figure 7, Figure 1 and Section 4.2; skip related work, the SOTA table, appendices.

#### Latent prediction for images and video: JEPA
- I-JEPA (CVPR 2023): predict embeddings of target blocks from a context block; EMA target encoder; L2 in representation space.
- V-JEPA (ICLR 2025), V-JEPA 2 (arXiv June 2025), V-JEPA 2-AC; VideoMAE is the pixel version. Bridge to predictive world models in module 10.
> Planned figure: **Where the loss lives.** MAE, contrastive and JEPA rows with the target and the stop-gradient marked (built: WhereLossLivesFig).
> Planned wild: **Planning on a robot from video.** V-JEPA 2-AC post-trained on under 62 hours of DROID video, zero-shot on Franka arms.

#### In practice: measuring and choosing a representation
- Probe order: kNN on your gallery, linear probe, per-patch dense probe; compare to a baseline before fine-tuning.
- Freeze with little data, fine-tune with low learning rate and layer-wise decay with plenty of in-domain data.
- Red flags: low effective rank, kNN far below linear, features that change with resolution.
> Planned table: **Choosing an encoder.** Rows dense task, retrieval, zero-shot, video, small data (built).
> Planned code: **gallery_probe.py.** kNN gallery, adding a new SKU with 3 photos, effective rank of a healthy and a squeezed encoder.
> Planned how this goes wrong: **Un-normalised features in the kNN probe.** Linear 80 percent against kNN 40 percent: normalise, same preprocessing.

**Further reading:** DINO paper; CPC paper (InfoNCE and the log N bound); I-JEPA paper.
**Glossary:** representation collapse, kNN probe, pretext task, mutual information, InfoNCE, contrastive temperature, self-distillation, EMA teacher, stop-gradient, centering, sharpening, latent prediction, effective rank.

**Check yourself**
1. Show that the mutual information InfoNCE can certify with N candidates never exceeds log N, and say what that means for batch size.
2. Your DINOv2 features give a linear probe of 80 percent but kNN of 40 percent. What do you check, and what does it suggest?
3. You need depth-aware features for a robot with a small labeled set. Which encoder and which probe do you run first, and why?

### 07A Optical flow
`/course/07a-optical-flow` · Part 2 · Advanced, follows 07 · chips: brightness constancy, motion field, cost volumes, RAFT
**Goal:** Derive optical flow from brightness constancy and camera motion, and see how cost volumes and RAFT turn it into a robust learned estimator.
**Question:** How does a pixel-level motion estimate follow from brightness constancy, and when can you trust it?
**Refresher:** Lesson 07.1 optical flow, lesson 02.2 structure tensor, 02A.2 pyramids and aliasing, lesson 03.1 pure-rotation homography. Running examples: fall detection flow spike, video stabilization.
**Builds on:** 07.1 Motion and tracking
**Related (optional):** 02A.2 Pyramids and resizing; 03.1 Two-view geometry
**Linear algebra background (Linear Algebra course, optional):** LA 07 Least squares (Lucas-Kanade normal equations); LA 11 Symmetric matrices (structure tensor eigenvalues); LA 14 The derivative is a linear map (the brightness Jacobian)
**Used in:** 07B Tracking and 3D from motion

#### Brightness constancy and the motion field
- 1D picture of I_t = −I_x u, then the 2D constraint `I_x u + I_y v + I_t = 0` as a line in the (u, v) plane; normal flow; the aperture problem.
- Lucas-Kanade as least squares, structure tensor eigenvalues decide flat, edge, corner.
- Result: camera translation scaled by 1/Z plus depth-free rotation (equations in the OpenCV camera frame); flow versus motion field.
> Planned derivation: **Optical flow constraint** (built) and **Lucas-Kanade as least squares** (built, short).
> Planned figure: **Brightness constancy in 1D**; **Gradient scatter for flat, edge, corner** (real gradients); **Translation versus pan flow fields** (built).
> Planned widget: **Aperture problem and Lucas-Kanade.** Select jumps to corner, edge or flat; sliders for window position and size, true speed and direction; Step sweeps the window along the top edge of a moving square; constraint lines, eigenvalues and recovered flow update (built: ApertureLk).
> Planned code: **structure_tensor.py** (built; matches the widget and cv2 LK).
> Planned wild: **Motion vectors inside every video file.** H.264 and HEVC block motion vectors at quarter-pixel precision, FFmpeg export_mvs and codecview.

#### Coarse-to-fine flow and cost volumes
- Taylor limit, pyramid algorithm (estimate, double, warp, residual), blur before subsampling (02A.1).
- Cost volume `C(x, d) = <F1(x), F2(x + d)>`, soft-argmax, memory estimate; reach R 2^(L−1); failures: small fast objects vanish, coarse errors propagate.
> Planned figure: **Displacement per pyramid level** (built).
> Planned widget: **Cost volume slice.** Single level radius 4 versus coarse-to-fine over three levels; sliders for true shift and query pixel; Step sweeps dx (built: CostVolumeSlice).
> Planned how this goes wrong: **Shrinking frames by striding before flow.** Aliased coarse levels.
> Planned how this goes wrong: **Warping with the flow in the wrong direction.** Ghosted edges.

#### RAFT and learned flow
- RAFT: features at 1/8 resolution, all-pairs volume with 4-level pooled pyramid, lookup radius r, GRU update, convex upsampling, loss with gamma 0.8; result `(HW)^2` entries.
- RAFT as a learned Gauss-Newton loop `f_{k+1} = f_k + Δf_k`. SEA-RAFT (ECCV 2024).
> Planned figure: **RAFT in one picture** (built).
> Planned widget: **RAFT-style iterations (toy).** Hand-made update on a 16 by 16 grid; Step advances the iteration; sliders for lookup radius, object motion and the inspected cell; toggle for neighbour sharing; EPE curve and lookup window (built: RaftIterations).
> Planned reading the paper: **RAFT (Teed and Deng, ECCV 2020).** Read Section 3 (3.1 to 3.4), Figures 1, 2, 5, 10, Section 4.3; skip related work, benchmark tables, appendices.

#### In practice: choosing a flow method
- Table of Lucas-Kanade, Farneback, RAFT, SEA-RAFT; stabilizer recipe (track corners, RANSAC, smooth path); fall detector motion gate; forward-backward check; resolution and iteration budget.
> Planned figure: **Flow magnitude during a synthetic fall** (built, values from fall_flow.py).
> Planned code: **fall_flow.py** (ran) and **raft_forward_backward.py** (compile-checked only).
> Planned how this goes wrong: **Auto-exposure and lights break brightness constancy.**

**Further reading:** RAFT paper; SEA-RAFT paper; FFmpeg extract_mvs example.
**Glossary:** optical flow constraint, normal flow, motion field, motion vector (video codec), coarse-to-fine flow, warping by flow, all-pairs correlation volume, recurrent flow update, end-point error, forward-backward consistency check.

**Check yourself**
1. Within a 7 by 7 window an image edge has gradient (1, 0) everywhere. Which component of flow can you recover, and what do the structure-tensor eigenvalues look like?
2. Estimate the all-pairs correlation memory for a 1088 by 1920 image at 1/8 resolution in float16, and name one design choice that keeps it affordable.
3. You must track motion in a night-time dashcam stream at 30 fps on an embedded GPU. Pick a method, an input resolution and a rejection test, and say why.

### 07B Tracking and 3D from motion
`/course/07b-tracking-and-3d-from-motion` · Part 2 · Advanced, follows 07 · chips: invariant descriptors, point tracking, scene flow, FlowMap, triangulation
**Goal:** Connect sparse matches, long-term point tracks and dense flow, and see how pixel motion turns into camera poses and depth.
**Question:** How do sparse matches, long-term tracks and dense flow relate, and how does pixel motion turn into pose and depth?
**Refresher:** Keypoints, SIFT, ratio test and RANSAC (core 02.2); two-view geometry and triangulation (core 03.1); optical flow (07A).
**Builds on:** 03.1 Two-view geometry; 07A Optical flow
**Related (optional):** 03.2 Stereo, SfM and SLAM; 04A Symmetry and equivariance
**Linear algebra background (Linear Algebra course, optional):** LA D1 The camera matrix (back-project, move, reproject); LA 07 Least squares; LA 08 Orthogonal matrices (relative rotations); LA A6 The matrix exponential and Lie groups for rotations (LA advanced) (updating rotations in pose solvers); LA A7 Sparse matrices and the Schur complement (LA advanced) (why bundle adjustment scales)
**Used in:** none

#### Sparse correspondence and invariant descriptors
- The sparse pipeline from first principles: detect keypoints, describe patches (SIFT, 128 numbers), match with the ratio test, verify with RANSAC; RANSAC trial count `N \ge \log(1-p)/\log(1-w^s)` (72 trials at w = 0.5, s = 4, p = 0.99).
- Result: normalizing a patch to its dominant gradient orientation makes the descriptor invariant to in-plane rotation. Intuition: rotation only shifts the orientation histogram cyclically, and aligning to the peak cancels the shift.
- Invariance versus equivariance (refresher note, link to 04A); learned descriptors trade hand-built invariances for training data.
> Planned figure: **The sparse pipeline.** Four stages.
> Planned figure: **The ratio test in descriptor space.** Distinctive versus ambiguous match.
> Planned figure: **Aligning to the dominant orientation.** Histogram, rotated histogram, aligned histograms.
> Planned code: **SIFT matching with OpenCV.** Rotated and scaled synthetic image, ratio test, RANSAC; prints 596/596 inliers, 30.00 degrees, scale 0.800.
> Planned in the wild: **SIFT matches anchor poses in COLMAP.** SIFT by default, matching followed by geometric verification, ALIKED and LoMa as options.

#### Point tracking
- Flow links two frames; point tracking follows a query through a video with a visibility flag (TAP-Vid, NeurIPS 2022 Datasets and Benchmarks).
- TAPIR (ICCV 2023), CoTracker (ECCV 2024) and CoTracker3 (ICCV 2025), TAPNext (ICCV 2025).
- Chained flow drifts: random error grows as `\sigma\sqrt{n}`, bias as `n\beta`, and occlusion breaks the chain. Refresher note: variance of a sum.
> Planned widget: **Drift of chained flow.** Sequence over 60 frames; sliders for flow noise, flow bias and occlusion length; toggle for the re-anchored track; chained versus re-anchored error and visibility flag.
> Planned table: **Trackers compared.** Chained flow, TAPIR, CoTracker/CoTracker3, TAPNext.
> Planned how this goes wrong: **Integrating flow over a long clip.** Points slide off the person and stay on the sofa; use a tracker and the visibility flag.

#### Scene flow and flow-based reconstruction
- Scene flow, optical flow and induced flow; depth, pose and flow are tied together.
- Central equation: `\mathbf x' = \pi\big(K R K^{-1}\tilde{\mathbf x} + K\mathbf t / Z\big)`, flow `\mathbf x' - \mathbf x`.
- Pure rotation carries no depth; a 1 degree rotation error equals the flow of a 5 cm move at 3 m (f = 1000).
- FlowMap (3DV 2025): depth network as the only free variable, pose by closed-form Procrustes, intrinsics by softmin.
> Planned derivation: **Induced flow from depth and pose.** Back-project, move, reproject, subtract; rotation term is depth-free.
> Planned widget: **Flow from camera motion.** Yaw sweep; sliders for yaw, move right, move forward, nearest and farthest depth; modes: total flow, rotation part, translation part, depth error from a wrong rotation (with yaw-error slider).
> Planned reading the paper: **FlowMap (Smith, Charatan, Tewari, Sitzmann).** Read Fig. 1, Sections 3 and 4 (Eq. 1 to 3, Figs. 2 to 4), Section 7 and Table 1; skip Sections 2, 5, 6.3, supplement; key figure Fig. 3 with Eq. 1.

#### Infinitesimal versus finite triangulation
- Flow is `f b / Z`; finite triangulation uses two distant views.
- Result: `\sigma_Z \approx Z^2\sigma_u/(f b)`. Small baseline gives easy matching and poor depth; wide baseline gives precise depth and a large search range. Food sweep: 0.8 mm at 10 cm, 8 mm at 1 cm.
> Planned derivation: **Flow noise to depth error.** Differentiate `Z = f b / d`.
> Planned code: **Triangulation numbers.** Simulated sigma_Z at 2 cm and 20 cm, induced flow, drift with bias.
> Planned widget: **Baseline versus precision.** Log baseline sweep; sliders for depth, flow noise, matcher window; depth error and search range curves.
> Planned how this goes wrong: **Depth from a phone that only rotates.** No parallax.

#### In practice: flow, tracks or matches
- Dense flow for short-range motion, tracks for objects and 4D reconstruction, sparse matches for pose and mapping; never integrate flow; check parallax; fall back to COLMAP or a feed-forward model.
> Planned table: **Decision table.**
> Planned how this goes wrong: **Repeated shelf packs give a confident wrong homography.**

**Further reading:** FlowMap (arXiv 2404.15259); COLMAP tutorial; TAP-Vid (arXiv 2211.03726).
**Glossary:** keypoint, local descriptor, rotation-invariant descriptor, geometric verification, point tracking, track drift, scene flow, induced flow, parallax, baseline (ratio test is defined in core).

**Check yourself**
1. A camera moves 2 cm sideways, f = 1000 px, and a point sits 2 m away. Predict the flow, then the depth error for 0.1 px flow noise, and compare with a 20 cm baseline.
2. Chained flow has a per-frame random error of 0.3 px and the clip has 60 frames. Estimate the drift, and say what you would use instead.
3. Derive why the induced flow from a pure camera rotation does not depend on depth, and say what that means for recovering depth.

### 08A Differentiable rendering
`/course/08a-differentiable-rendering` · Part 3 · Advanced, follows 08 · chips: fields and surfaces, hash grids, volume rendering, splatting, scene coordinates
**Goal:** Build scene representations you can render and differentiate, see where the volume rendering and splatting equations come from, and see learning enter structure from motion.
**Question:** How do you represent a scene so that a renderer can be differentiated, and what does each choice cost?
**Refresher:** The NeRF sum and Gaussian splatting from core 08.2; camera poses and SfM from core 03.2.
**Builds on:** 08.2 NeRF, splatting and feed-forward 3D
**Related (optional):** 03.2 Stereo, SfM and SLAM
**Linear algebra background (Linear Algebra course, optional):** LA D1 The camera matrix (rays from pixels); LA 14 The derivative is a linear map (the projection Jacobian in splatting); LA 11 Symmetric matrices (Gaussian covariances)
**Used in:** 10D 3D from generative priors

#### Surfaces versus fields
- Surfaces (meshes, SDF zero level set) versus fields (density): fields give gradients at every pixel, meshes give exact surfaces but silhouette discontinuities.
- Ray: `\mathbf r(s) = -R^\top\mathbf t + s R^\top K^{-1}\tilde{\mathbf u}`. NeRF codebases store OpenGL camera-to-world matrices (y up, look along -z); flip y and z, then invert.
- Result: sphere tracing steps by `f(\mathbf x)/L`. Intuition: the ball of that radius cannot contain the surface.
> Planned figure: **The same camera in two conventions.**
> Planned figure: **Sphere tracing in 2D.**
> Planned code: **OpenGL to OpenCV.** Conversion, centre check, projection with and without the flip.
> Planned how this goes wrong: **The OpenGL versus OpenCV frame flip.**

#### Grids, neural fields and hybrids
- Spectral bias and positional encoding `\gamma(x) = (\sin(2^k\pi x), \cos(2^k\pi x))_{k=0}^{L-1}`.
- Instant-NGP hash grids: `N_\ell = \lfloor N_{\min} b^\ell\rfloor`, fixed table of T slots per level, collisions resolved by training. Triplanes (EG3D), Plenoxels, TensoRF.
> Planned widget: **Encoding capacity.** Modes: positional-encoding levels L (fit and covered frequencies); hash table size T (shared slots and error). Sweep drives the active slider.

#### Volume rendering from first principles
- Absorption `dT/ds = -\sigma T`, `T = \exp(-\int\sigma)`, emission integral, exact per-interval integration to `C = \sum T_i\alpha_i\mathbf c_i`; weights sum to `1 - T_{N+1}`.
- Gradient `\partial C/\partial\alpha_i = T_i(\mathbf c_i - \mathbf c_{\text{behind }i})`.
> Planned derivation: **From the absorption ODE to the quadrature.**
> Planned widget: **One ray, step by step.** Sweep over N; sliders for N, front bump position, width, density; jitter toggle; density, transmittance, weights, brightness against a 2000-sample reference.
> Planned code: **Quadrature versus integral with autograd.** PyTorch, erf closed form, gradient check.

#### Gaussian splatting as differentiable rasterization
- `\Sigma = Q S S^\top Q^\top`, `\Sigma' = J W \Sigma W^\top J^\top`; alpha compositing has the form of the volume sum, so gradients reach opacity, colour, mean, covariance.
> Planned widget: **Projected ellipse and compositing order.** Modes: project a 3D Gaussian (depth, sideways, focal length, size, yaw; coverage of the 2-sigma ellipse); composite three splats (order select, opacity sliders, per-splat gradients).
> Planned reading the paper: **3D Gaussian Splatting (Kerbl et al., TOG 2023).** Read Fig. 2, Sections 3 to 6, 7.2, 7.4; skip Section 2, appendices, ablations; key figure Fig. 2; Table 1 numbers.
> Planned in the wild: **Phone capture apps that ship splats.** Scaniverse (SPZ and PLY export), Polycam Object Mode and Reconstruction API.
> Planned how this goes wrong: **Wrong poses make floaters.**
> Planned how this goes wrong: **A splat of the plate in the wrong units.**

#### Learned structure from motion: scene coordinate regression
- Network maps a patch to a 3D scene point; pose by PnP with RANSAC; DSAC makes hypothesis selection differentiable. Loss `\|\mathbf u - \pi(K(R\mathbf Y + \mathbf t))\|`.
- ACE (CVPR 2023), ACE0 (ECCV 2024), ACE-G (ICCV 2025).
> Planned figure: **Scene coordinate regression pipeline.**
> Planned table: **Matching versus regression SfM.** COLMAP-style, ACE, ACE0, feed-forward.

#### In practice: choosing a scene representation
- Pick by deliverable; default to 3DGS for viewing, fields for compact differentiable components, meshes and SDFs for measuring; check poses, scale, staticness.
> Planned table: **Decision table.** NeRF-style fields, 3DGS, meshes and SDFs, feed-forward models.

**Further reading:** 3D Gaussian Splatting (arXiv 2308.04079); NeRF (arXiv 2003.08934); ACE (arXiv 2305.14059).
**Glossary:** signed distance function, sphere tracing, spectral bias, positional encoding, multiresolution hash grid, transmittance, Gaussian splat, scene coordinate regression.

**Check yourself**
1. A learned SDF has gradient norm 1.4 near the surface. Can plain sphere tracing overshoot? Give the step that fixes it.
2. Compute the weights for N = 3 samples with sigma = (0.5, 2, 1) and delta = 1, and check that they sum to 1 minus T_4.
3. A Gaussian with isotropic standard deviation 0.1 m sits 4 m away, f = 800 px. Estimate its projected radius in pixels, and say what changes at 2 m.

### 10A Diffusion and flow matching
`/course/10a-diffusion-and-flow-matching` · Part 3 · Advanced, follows 10 · chips: score matching, SDE and ODE sampling, flow matching, guidance
**Goal:** Understand diffusion and flow matching as learning a score or a velocity, why sampling is solving an equation, and what guidance does.
**Question:** How do diffusion and flow matching turn a learned score or velocity into samples, and which knobs (target, steps, guidance) should I set?
**Refresher:** Core 10 (diffusion in one picture, flow matching, conditioning), notation x_t = alpha_t x_0 + sigma_t eps with alpha_t = sqrt(abar_t), flow time t (core 10 writes tau); 04B denoising.
**Builds on:** 10 Generative vision and world models
**Related (optional):** 04B Representation learning
**Linear algebra background (Linear Algebra course, optional):** LA 14 The derivative is a linear map (scores are gradients); LA 11 Symmetric matrices (Gaussian covariances); LA 15A Gradients with respect to matrices; LA 15B Backprop
**Used in:** 10B Diffusion at scale; 10C Sequence generation; 10D 3D from generative priors; 10E.1 Closed loop and behavior cloning

#### The generative zoo
- Fit p_theta to p_data; refresher on conditional expectation. Result: MSE-optimal predictor is the conditional mean, with the variance plus bias decomposition and a numeric hedge example (predicting 0 costs 1, predicting +1 costs 2).
- Refresher on what a gradient of log-density means (Gaussian score -x). Result: the score does not need Z_theta.
> Planned widget: **Mean versus samples.** (built) Two-mode toy, sliders for mode separation and P(upper), select regressor/sampler/both, Draw again; readout of regressor output, distance to nearest mode, irreducible MSE.
> Planned table: **The generative zoo.** (built) VAE, GAN, autoregressive, normalizing flow, diffusion, flow matching by objective, exact likelihood, sampling cost, coverage, failure mode.
> Planned figure: **Score of a two-bump density.** (built, 1D arrows)
> Planned code: `mean_vs_samples.py` (torch regressor, loss floor 1.003, output -0.062).

#### Score matching and denoising
- Refreshers: Gaussian and sampling; Bayes' rule (P(+1 | x_t=0.3) = 0.79). Forward noising, SNR (alpha 0.8, sigma 0.6 gives 1.78). Conditional score -eps/sigma, denoising score matching.
> Planned derivation: **Denoising equals score estimation (Tweedie).** (built, 3 steps)
> Planned code: `tweedie_check.py` (Bayes 0.5828 equals Tweedie 0.5828).
> Planned widget: **Two-moons lab.** (built, one widget, five modes; Gaussian-mixture approximation of two moons with exact closed-form score; 400 points) (1) forward noising with schedule select (linear, cosine, variance exploding) and log-SNR curve; (2) score field, probe point set by sliders (not clicks), Tweedie estimate; (3) SDE versus ODE, steps slider, trajectories; (4) flow matching paths, independent versus reflowed pairs, Euler steps slider, crossings per 100 segments, on-moon fraction (kernel-regression stand-in for a network); (5) guidance weight w, share in requested class, spread. Each mode has a progress slider driven by Play/Step/Reset.

#### Sampling: reverse SDE and probability-flow ODE
- Result: reverse-time SDE; intuition. Result: probability-flow ODE same marginals (Fokker-Planck). Worked case: data a point at 0, one step sigma 1 to 0.5: ODE exact (variance 0.25), SDE Euler variance 0.81. DDIM as Euler step; Heun in EDM. Lab mode 3 numbers: 5 steps ODE 88% on the moons versus SDE 68%.

#### Flow matching
- Straight path, target eps - x_0, marginal velocity E[eps - x_0 | x_t]; velocity affine in x and score (equals PF-ODE); reflow with lab mode 4 numbers (crossings 3920 versus 55 per 100 segments; one step 27% versus 84%).
> Planned code: `flow_matching.py` (MLP, 1 step 0.04, 2 steps 0.33, 4 steps 0.64, 20 steps 0.72 near the data).
> Planned reading the paper: **Flow Matching for Generative Modeling (Lipman et al., ICLR 2023).** Read 1, 2, 3 (3.1, 3.2), 4.1, 6.2; skip appendices; notation map including reversed time; key figure Fig 3 with Fig 2 and Eq 9, 22; claims Theorem 2, Table 1, Sec 6.2.
> Planned wild: **Stable Diffusion 3 trains with rectified flow** (Esser et al., ICML 2024).

#### Classifier-free guidance
> Planned derivation: **CFG from Bayes on scores.** (built, 3 steps) Guided density p(x)(p(x|c)/p(x))^w; velocity form identical; numeric ratio 5.7, 32, over 1000.
- Lab mode 5 numbers: in-class share 50, 83, 96, 100 percent at w = 0, 1, 2, 4; spread 1.40, 1.24, 1.14, 0.98, 0.79 at w = 8.
> Planned how this goes wrong: **Guidance weight too high.** Burnt colours, same layout; spread collapses.

#### In practice: targets, samplers and guidance
- Target as clothes (epsilon, x_0, v / flow velocity), conditioning of each end; steps times 2 cost; default flow matching.
> Planned table: **Decision table.** (built)
> Planned wild: **Flow matching outside images: pi-zero** (Black et al., 2024).
> Planned how this goes wrong: **Time direction mixed up when porting a flow checkpoint.** Lipman has t = 0 at noise.

**Further reading:** Lipman et al. (flow matching); Dieleman, Perspectives on diffusion; Esser et al. (SD3 paper).
**Glossary:** conditional-mean, score-function, diffusion-snr, denoising-score-matching, tweedie-formula, reverse-sde, probability-flow-ode, ddim-sampler, flow-velocity-field, rectified-flow, reflow, guidance-weight, v-prediction.

**Check yourself**
1. Starting from `x_t=\alpha_t x_0+\sigma_t\epsilon` and Tweedie's formula, write `\epsilon`-prediction as a function of the score, and say what this means for how you would initialize or weight the loss.
2. A sampler uses 30 steps with guidance weight 5. How many network evaluations per image, and which single change cuts the cost most without retraining?
3. You train a regressor to predict the next frame of a street scene and the output is blurry at intersections. Explain why in one sentence and name what you would change.

### 10B Diffusion at scale
`/course/10b-diffusion-at-scale` · Part 3 · Advanced, follows 10 · chips: DiT and MMDiT, latent video, spectral view, generalization, memorization
**Goal:** See how image and video diffusion models are built at scale, why diffusion works coarse to fine, and why these models generalize instead of copying their data.
**Question:** What does a diffusion network cost on video, why does it generate coarse to fine, and why does it not simply copy its training set?
**Refresher:** 10A objects (noised sample, SNR, Tweedie denoiser, flow samplers); core 10 latent diffusion and DiT; 02A.1 spectra (recap inside the spectral section).
**Builds on:** 10A Diffusion and flow matching
**Related (optional):** 02A.1 Fourier and aliasing; 04A Symmetry and equivariance
**Linear algebra background (Linear Algebra course, optional):** LA D2 Fourier as a change of basis (power spectra); LA D3 A neural network as linear maps (attention cost)
**Used in:** none

#### Architectures for images and video
- U-Net, DiT (adaLN-Zero), MMDiT; latent VAE; token count N = T/c_t * H/(c_s p) * W/(c_s p) = 108,000 for 5 s, 24 fps, 720p, 8x/4x/patch 2 (rechecked); N^2 attention (1.17e10 pairs, 23 GB in fp16); refresher on attention shapes and einsum.
> Planned table: **Architecture comparison.** (built) U-Net, DiT, MMDiT.
> Planned figure: **Pixels to tokens shapes.** (built)
> Planned widget: **Token budget.** (built) clip length sweep, resolution, VAE spatial, temporal, patch; log-scale bars; tokens, pairs, GB, ratio to baseline.
> Planned code: `video_tokens.py`.

#### A spectral view of diffusion
- Refresher on spectrum (link to 02A.1); 1/f^2 law; flat noise; cutoff; coarse to fine (spectral autoregression, inverse heat dissipation); resolution shift (SD3 Sec 5.3.2, Eq. 23): same scene at 4x side, t = 0.5 matches t = 0.8.
> Planned derivation: **Cutoff frequency per noise level.** (built) k_c = sqrt(A) alpha/sigma.
> Planned widget: **Spectrum meets noise.** (built) noise slider, image side select, shaded recoverable band, shift readout.
> Planned code: `spectrum_cutoff.py` (predicted 25.4 vs measured 23 at sigma 1).
> Planned how this goes wrong: **Sampling at a new resolution with the old schedule.**

#### Why diffusion models generalize
- Refresher on softmax; empirical denoiser; Kadkhodaie et al.; Kamb and Ganguli; Bonnaire et al.
> Planned widget: **Memorize or generalize.** (built) 12 training points, smoothing width slider, exact toggle, ODE samples; near-training fraction, distance, ring error.
> Planned reading the paper: **Generalization in diffusion models arises from geometry-adaptive harmonic representations (Kadkhodaie et al., ICLR 2024).**
> Planned wild: **Extracting training images from diffusion models** (Carlini et al., USENIX Security 2023). Dropped: the "mostly duplicated ones" claim could not be verified.

#### In practice: resolution, data and memorization
- Shift schedule, compute is token count, deduplicate and keep faces out (link to fall 05 privacy by design), test the tail of nearest-neighbour distances.
> Planned code: `nn_memorization.py`.
> Planned how this goes wrong: **A good mean hides copies of real faces.**

**Further reading:** Kadkhodaie et al.; Dieleman, Diffusion is spectral autoregression; Carlini et al.
**Glossary:** mmdit, adaln-conditioning, latent-token-count, quadratic-attention-cost, natural-image-power-law, diffusion-cutoff-frequency, spectral-autoregression, schedule-shift, empirical-denoiser, diffusion-memorization, geometry-adaptive-basis, nn-memorization-test.

**Check yourself**
1. Estimate the token count and the relative attention cost when you double the clip length and double both image sides, with the same VAE and patch size.
2. Given `S(f)=Af^{-2}`, how does the cutoff frequency change when the noise standard deviation doubles, and what does it say about spending steps at high versus low noise?
3. Samples from your model have nearly zero nearest-neighbour distance to the training set. Name two changes to data or training and say which you try first.

### 10C Sequence generation
Route: /course/10c-sequence-generation. Goal: compare autoregressive and full-sequence generators, see why long rollouts drift, and how Diffusion Forcing and history guidance keep video stable.
**Question:** how should a model produce 48 frames that agree (synthetic fall clips for a rare-event set), and how long can it run?
**Refresher:** 10A zoo and CFG; module 10 video generation.
Builds on: 10A. Related: 07A, 07B. Linear algebra background: LA 10B Eigenvalues in action (spectral radius and error growth); LA 17 Numerics (error accumulation). Used in: 10E.1 and 10E.2 (related).
**Autoregressive and full-sequence models** (chain rule, teacher forcing, exposure bias)
> Planned figure: chain versus joint denoiser. > Planned table: three ways to generate a clip. Refresher note: chain rule.
**Compounding errors and stability** e_T <= eps (rho^T-1)/(rho-1)
> Planned derivation: error growth over a rollout. > Planned widget: Rollout drift (sweep over steps; sliders per-step error, gain, contraction; worst-case toggle). > Planned code: drift_bound.py.
> Planned how this goes wrong: **Clips perfect for 2 seconds and melted by 4.**
**Diffusion Forcing** per-frame noise levels
> Planned derivation: one objective, two limits. > Planned widget: Noise-level matrix (schedules: full, autoregressive, pyramid, noised past; Step moves the call).
> Planned reading the paper: **Diffusion Forcing (Chen et al., NeurIPS 2024).**
**History guidance** eps~ = eps_0 + w(eps_h - eps_0)
> Planned widget: History guidance in 1D (sweep over w; history noise slider).
**Long rollouts and memory** sum L_f/lambda^j <= L_f lambda/(lambda-1)
> Planned figure: FramePack token halving. > Planned wild: **Genie 3 and the memory problem.**
**In practice: evaluating and choosing a sequence model**
> Planned code: warp_error.py. > Planned how this goes wrong: **A good FVD and a bad training set.** > Planned table: choosing a sequence generator.
**Further reading:** Diffusion Forcing; History-Guided Video Diffusion; Ge et al. FVD content bias.
**Glossary:** autoregressive generation, teacher forcing, exposure bias, compounding error, spectral radius, Diffusion Forcing, noise-level matrix, history guidance, FramePack, FVD, flow warp error.
Check yourself: (1) error 0.02, gain 1.05, 100 steps; gain for under 0.5. (2) noise levels for autoregressive sampling and evaluation count. (3) FVD better after shuffle: what and which metric.

### 10D 3D from generative priors
Route: /course/10d-3d-from-generative-priors. Goal: reconstruct 3D and synthesize views from few images by adding learned priors.
**Question:** where do the hidden back side of a food portion and its grams come from?
**Refresher:** 08A volume rendering; 10A zoo; core 08.2 feed-forward 3D.
Builds on: 08A, 10A. Related: 10B. Linear algebra background: LA 05B The four fundamental subspaces (what few views leave unconstrained); LA 06 Dot products and projection (the conditional mean as a projection); LA D1 The camera matrix. Used in: 10E.1 and 10E.2 (related).
**Why few-view 3D needs priors** -log p(S|I) = sum ||I-R||^2/(2 sigma^2) - log p(S)
> Planned derivation: photometric loss as NLL plus prior. > Planned widget: Views versus prior (sweep over number of views; length scale slider).
**Global inference: feed-forward reconstruction**
> Planned table: pixelSplat, MVSplat, LRM, DUSt3R, MASt3R, VGGT. Result: confidence C*l - alpha log C minimized at alpha/l.
**Light field inference**
> Planned figure: Plucker ray invariance.
**Generative novel view synthesis**
> Planned widget: Camera relative to the inputs (sweep over target azimuth; spread slider). > Planned reading the paper: **CAT3D (Gao et al., NeurIPS 2024).**
**Score distillation**
> Planned derivation: SDS from the diffusion loss. > Planned code: sds_mixture.py. > Planned how this goes wrong: **A distilled scene that is bright, flat and the same from every side.**
**In practice: uncertainty, evaluation and choosing a method**
> Planned code: mean_vs_sample.py. > Planned widget: Mean versus samples (sweep over N). > Planned wild: **CAT3D.** > Planned how this goes wrong: **Reading grams off a hallucinated back side.** > Planned table: choosing a method.
**Further reading:** CAT3D; DUSt3R.
**Glossary:** scene prior, MAP estimate, posterior sampling, pointmap, light field inference, Plucker ray, score distillation sampling, Janus problem.
Check yourself: (1) two back sides, MSE-optimal prediction; (2) 3 photos, 2 percent dimension: which method; (3) effect of sigma^2.
Cut from the old outline: Stable Virtual Camera (not verified). ReconFusion is cited as CVPR 2024 (verified). "independent sample costs about 3 dB" kept as exact 2x MSE.

### 10E.1 Closed loop and behavior cloning
`/course/10e-1-closed-loop-and-behavior-cloning` · Part 3 · Advanced, follows 10 · chips: closed loop, latency, behavior cloning, compounding error, DAgger
**Goal:** See what changes when vision drives actions, and why copying a demonstrator from pixels drifts and how to correct it.
**Question:** What changes when vision drives actions, and why does simply copying a demonstrator from pixels go wrong?
**Refresher:** You need two things from earlier. A network trained with a squared error predicts the average of the answers it saw (10A, the generative zoo), which this lesson turns into a problem for actions. And a vision model turns an image into features, in a pretrained form you can reuse (09, wiring an encoder to an LLM). The flow-matching and VLM details wait for 10E.2.
**Builds on:** 09 Vision-language models; 10A Diffusion and flow matching
**Related (optional):** 04B Representation learning; 10C Sequence generation
**Linear algebra background (Linear Algebra course, optional):** LA 10B Eigenvalues in action (stability of a delayed controller); LA 06 Dot products and projection
**Used in:** 10E.2 Diffusion, VLA and video policies

#### What changes when the camera acts
- Closed loop, partial observability (frame stacks, proprioception), delayed proportional control with stability bound `\kappa < 2\sin(\pi/(2(2d+1)))`, period `4d+2` at the limit; per-second gain barely depends on frame rate.
> Planned figure: **The closed loop.** Camera, policy, arm, scene, with the delay and the feedback arrow.
> Planned widget: **Delayed visual servoing.** Sliders for gain and delay, step response, gauge with the bound.
> Planned code: `a10e_delay.py` confirms the bound at 0.9x and 1.1x for d = 0, 1, 3, 6.
> Planned how this goes wrong: **The gains were tuned without the camera delay.** Smooth in sim, rocking on the real arm.

#### Behavior cloning from pixels
- BC as maximum likelihood (Gaussian policy = MSE), random crops, covariate shift, DAgger, visual front ends (R3M, VC-1, DINO, from-scratch ResNet-18), spatial softmax.
- Central equation: `J(\pi_\theta) \le J(\pi^*) + T^2 \epsilon` (BC), `+ uT\epsilon` (DAgger).
> Planned derivation: **Why the cost grows with the square of the horizon.** Union bound, cost after first mistake, sum to `T^2 \epsilon`.
> Planned widget: **Compounding error.** Sliders for T, error per step and DAgger rounds; exact two-state chain, both bounds.
> Planned code: `a10e_bc.py` exact versus Monte Carlo.
> Planned reading the paper: **A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning (Ross, Gordon and Bagnell, AISTATS 2011).** Read: Section 1 (Introduction): why predictions that feed the next input break the usual i.i.d. assumption.
> Planned in the wild: **NVIDIA DAVE-2: steering from camera pixels, and the fix for drift.** Bojarski et al. (NVIDIA, 2016) trained a small CNN on one front camera image and the human steering angle, hit the drift problem of this lesson, and fixed it with off-center camera views and a viewpoint transform.

**Further reading:** Ross, Gordon and Bagnell, A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning (arXiv 1011.0686); Bojarski et al., End to End Learning for Self-Driving Cars (arXiv 1604.07316)
**Glossary:** closed-loop policy, proprioception, behavior cloning, DAgger, spatial softmax, diffusion policy.

**Check yourself**
1. A controller sees images 3 frames old (`d = 3`). What is the largest stable gain `κ`, and how does it change at twice the frame rate with the same delay in seconds?
2. A BC policy has 1 percent error per step on expert states over a horizon of 100. Bound its cost with and without DAgger, and say when the bound is vacuous.
3. A behavior-cloning policy has 2 percent error on held-out demonstration frames, yet it fails most real rollouts of 30 steps. Explain the gap, and name two ways to close it with what each one costs.

### 10E.2 Diffusion, VLA and video policies
`/course/10e-2-generative-policies` · Part 3 · Advanced, follows 10 · chips: diffusion policy, action chunking, VLA models, video as policy, evaluation
**Goal:** Learn how diffusion policies, vision-language-action models and video generators turn pixels into control, and how to evaluate and choose one.
**Question:** Which policy head fixes the averaging problem of a regression head, how far can pretrained vision-language and video models take you, and how do you tell whether one policy really beats another?
**Refresher:** You need four things from earlier. A policy that acts in a closed loop faces delay and compounding error (10E.1, what changes when the camera acts), and a squared-error head predicts the average of the demonstrations (10E.1, behavior cloning from pixels). A vision-language model reads an image and text through a projector into an LLM (09, wiring an encoder to an LLM). Flow matching trains a network to predict a velocity along the path x_t = (1-t) x_0 + t ε and samples by integrating it (10A, flow matching).
**Builds on:** 10E.1 Closed loop and behavior cloning
**Related (optional):** 10C Sequence generation; 10D 3D from generative priors
**Linear algebra background (Linear Algebra course, optional):** LA 08 Orthogonal matrices (end-effector rotations); LA A6 The matrix exponential and Lie groups for rotations (LA advanced) (rotation representations)
**Used in:** none

#### Multimodal actions: diffusion policy and action chunking
- Regression averages modes (10A), flow policy samples one, one Euler step collapses to the mean; Diffusion Policy (receding horizon, DDIM 10 steps); ACT (chunks, temporal ensembling, CVAE); chunking cuts error by about `k`.
> Planned widget: **Regression versus flow policy.** Select head, steps slider, share-left slider; histogram from the exact velocity of a Gaussian mixture.
> Planned figure: **Action chunking** with overlapping chunks.
> Planned table: **Policy heads.**
> Planned in the wild: **ALOHA with ACT.**
> Planned how this goes wrong: **A chunk that is too long ignores what happens next.**
> Planned reading the paper: **Diffusion Policy (Chi et al., RSS 2023; IJRR 2024).**
> Planned code: `a10e_flow.py`.

#### Vision-language-action models
- Tokens versus continuous heads; RT-2, OpenVLA, π0 (flow-matching expert), π0.5, Gemini Robotics, GR00T N1; flow direction differs between papers.
> Planned table: **VLA models.**
> Planned in the wild: **π0 checkpoints you can fine-tune (openpi).**
> Planned how this goes wrong: **The flow direction was swapped when porting a head.**

#### Video generation as policy
- UniPi, inverse dynamics, VPP, UVA, DreamGen, Cosmos Policy; trade-offs.
> Planned figure: **A video policy.**

#### In practice: evaluating and choosing a policy
- Wilson interval, 14/20 vs 17/20, trials needed (121 per policy at 70 vs 85 percent; about 1,250 at 70 vs 75), matched initial conditions, logging.
> Planned widget: **Trials versus confidence.**
> Planned table: **Choosing a policy head.**

**Further reading:** Chi et al., Diffusion Policy (arXiv 2303.04137); Zhao et al., Learning Fine-Grained Bimanual Manipulation with Low-Cost Hardware (arXiv 2304.13705); Black et al., π0: A Vision-Language-Action Flow Model for General Robot Control (arXiv 2410.24164)
**Glossary:** proprioception, behavior cloning, diffusion policy, action chunking, receding-horizon control, vision-language-action model, inverse dynamics model, Wilson interval.

**Check yourself**
1. Demonstrators walk the arm around a box on the left or on the right, half each. What does an MSE head output, and what do a flow policy with 1 and with 16 Euler steps do? Why does the step count matter?
2. A task has 100 steps and 1 percent error per step. A policy predicts chunks of k = 10 actions and executes all of them, at 50 Hz. Use the lesson's argument to estimate the worst-case cost against one-step prediction, and say what you give up.
3. Policy A succeeds 14 of 20 trials and policy B 17 of 20. Can you claim B is better? Estimate how many trials you would need and what you would change in the test setup.
