import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, M, Note, Refresher, Table, Term, TryIt, Walk, useUid } from '../../../components'
import { laHref } from '../../laRoutes'
import { TaskLadder } from '../widgets/m00TaskLadder'

/** Figure: which modules are geometry, which are learning, and where they hand off. */
function TraditionsFigure() {
  const uid = useUid()
  const col = (x: number, title: string, sub: string, mods: [string, string][], cls: string) => (
    <g>
      <rect className={cls} x={x} y={36} width={188} height={212} rx={8} />
      <text className="t t-b mid" x={x + 94} y={58}>{title}</text>
      <text className="t t-s mid" x={x + 94} y={74}>{sub}</text>
      {mods.map(([n, label], i) => (
        <g key={n}>
          <rect className="s-box" x={x + 12} y={88 + i * 36} width={164} height={28} rx={4} />
          <text className="t t-b t-acc" x={x + 22} y={106 + i * 36}>{n}</text>
          <text className="t" x={x + 48} y={106 + i * 36}>{label}</text>
        </g>
      ))}
    </g>
  )
  return (
    <svg viewBox="0 0 640 270" role="img" aria-label="Three columns: modules 01 to 03 are geometry, 04 to 07 are learning, 08 to 11 combine both. Arrows show geometry and learning handing results to each other.">
      <defs>
        <marker id={`${uid}a`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse">
          <path className="ah-heat" d="M0 0 L10 5 L0 10 z" />
        </marker>
      </defs>
      {col(14, 'Geometry', 'physics defines the answer', [['01', 'Image formation'], ['02', 'Classical vision'], ['03', 'Multi-view']], 's-panel')}
      {col(226, 'Learning', 'people define the answer', [['04', 'Learning to see'], ['05', 'Detection'], ['06', 'Segmentation'], ['07', 'Video and pose']], 's-panel')}
      {col(438, 'Both', 'geometry checks learning', [['08', 'Depth and 3D'], ['09', 'Vision-language'], ['10', 'Generative'], ['11', 'Shipping']], 's-acc')}
      <path className="s-lineheat" d="M204 150 H222" markerEnd={`url(#${uid}a)`} />
      <path className="s-lineheat" d="M416 150 H434" markerEnd={`url(#${uid}a)`} />
      <text className="t t-s mid" x={320} y={264}>handoffs: boxes and masks into geometry (homography, volume), learned matches into RANSAC</text>
    </svg>
  )
}

/** Figure: three case-study routes through modules 00 to 11. */
function RoutesFigure() {
  const X = (m: number) => 44 + m * 48
  const routes: { name: string; y: number; cls: string; sol: string; mods: number[] }[] = [
    { name: 'shelf counting', y: 70, cls: 's-lineacc', sol: 's-accf', mods: [5, 4, 9, 2, 1, 11] },
    { name: 'fall detection', y: 140, cls: 's-lineheat', sol: 's-heatf', mods: [5, 7, 11, 1] },
    { name: 'food portions', y: 210, cls: 's-line', sol: 's-okf', mods: [1, 6, 8, 3, 11] },
  ]
  return (
    <svg viewBox="0 0 640 262" role="img" aria-label="Three lanes, one per case study. Each lane marks the modules the case study uses, numbered in the order the chapters use them. Shelf counting visits 05, 04, 09, 02, 01 and 11. Fall detection visits 05, 07, 11 and 01. Food portions visits 01, 06, 08, 03 and 11.">
      {Array.from({ length: 12 }, (_, m) => (
        <g key={m}>
          <line className="s-grid" x1={X(m)} y1={30} x2={X(m)} y2={236} />
          <text className="t t-s mid" x={X(m)} y={22}>{String(m).padStart(2, '0')}</text>
        </g>
      ))}
      {routes.map((r) => {
        const sorted = [...r.mods].sort((a, b) => a - b)
        return (
          <g key={r.name}>
            <text className="t t-b" x={14} y={r.y - 22}>{r.name}</text>
            <line className={r.cls} style={{ filter: 'none' }} x1={X(sorted[0])} y1={r.y} x2={X(sorted[sorted.length - 1])} y2={r.y} />
            {r.mods.map((m, i) => (
              <g key={m}>
                <circle className={r.sol} style={{ filter: 'none' }} cx={X(m)} cy={r.y} r={11} />
                <text className="t t-b t-on mid" x={X(m)} y={r.y + 4}>{i + 1}</text>
              </g>
            ))}
          </g>
        )
      })}
      <text className="t t-s" x={14} y={256}>number in the circle = the order in which the case-study chapters use that module</text>
    </svg>
  )
}

export default function M00TheMap() {
  return (
    <div className="m00">
      <Refresher>
        <p>
          This is the first page, so it recalls what the course assumes from outside. You should be comfortable with NumPy arrays: <code>shape</code>, indexing and slicing, and broadcasting. You should also be able to read a matrix as a 2D array of numbers and a matrix product as a sum of products over a shared axis. If those feel shaky, the linear algebra course covers <a href={laHref('/course/02t-arrays-and-tensors')}>arrays and tensors in code</a>, and its <a href={laHref('/course/02-matrix-as-function')}>matrix as a function</a> lesson shows what a matrix does to a vector.
        </p>
      </Refresher>
      <H3>What computer vision is for</H3>
      <p>
        A camera turns a 3D scene into a grid of numbers: a 4032 × 3024 phone photo is 12.2 million pixels, 36.6 million 8-bit values. Computer vision is the <Term id="inverse-problem">inverse problem</Term>. Given those numbers, recover what is in the scene, where it is, how it moves and how big it is. Everything in this course is a way of answering one of those four questions.
      </p>
      <p>The tasks that engineers actually ship fall into a short list:</p>
      <ul>
        <li><strong>Classification</strong> says what the image shows (one label, or a few).</li>
        <li><strong>Detection</strong> says what is where, as <Term id="bounding-box">boxes</Term> with scores.</li>
        <li><strong>Segmentation</strong> says which pixels belong to which thing.</li>
        <li><strong>Keypoints and pose</strong> locate named points such as a person's joints.</li>
        <li><strong>Depth and 3D</strong> recover distance and shape.</li>
        <li><strong>Tracking and motion</strong> follow things over time.</li>
        <li><strong>Retrieval and matching</strong> find the same thing in another image or a database.</li>
        <li><strong>Captioning and question answering</strong> describe the image in language.</li>
        <li><strong>Generation</strong> goes the other way and produces pixels.</li>
      </ul>
      <p>
        The inverse problem is ill-posed, and that explains most of the field. Projection divides by depth, so a thumb at 30 cm and a person at 3 m can cover the same pixels. Light and material mix: a pixel value is illumination times reflectance times the sensor response, and you only see the product. Objects hide each other. No amount of arithmetic recovers what the camera never recorded, so every method adds a <Term id="prior"><em>prior</em></Term>: an assumption that picks one answer out of the many that fit. A geometric prior says the table is flat. A learned prior says a mug usually has a handle.
      </p>
      <Note label="What you own">
        <p>
          An AI engineer rarely owns only the model. You choose the <em>output type</em> (a count, a box, a mask, a metric volume), the <em>data</em> that defines it, the <em>metric</em> that says whether it works, and the <em>deployment target</em> (a phone, a Jetson, a server). Most of the failures you will debug trace back to one of those four choices rather than to the architecture.
        </p>
      </Note>
      <p>The widget below shows the first of those choices on one synthetic scene. Pick an output type, or press Play to climb from a single label to tracks, and read what each task returns.</p>
      <TaskLadder />
      <p>
        Count the numbers each rung returns on this small 640 × 360 scene. A label is 3 numbers. Boxes are 3 objects × 6 values, 18 numbers. Keypoints are 13 points × 3, 39 numbers. A depth map is 230,400 numbers, and three instance masks are 691,200 bools. Each rung returns more structure, so it costs more to label, to train, to run and to check.
      </p>

      <H3>Two traditions: geometry and learning</H3>
      <p>
        Computer vision grew from two traditions. <strong>Geometry</strong> gives exact, explainable maps from 3D to pixels, such as <M>{String.raw`\mathbf{x} \simeq K\,[R \mid \mathbf{t}]\,\mathbf{X}`}</M>, and you will meet it in modules 01 to 03. It needs calibration or known structure, and because it is a model of physics it extrapolates: a calibrated camera projects a point correctly even if you have never seen that point before. <strong>Learning</strong> gives recognition, semantics and priors that no equation writes down. Nobody can write the formula for "this is a ripe banana". It needs labeled data, and it can fail silently off-distribution, with a confident score on an input unlike anything it trained on.
      </p>
      <Fig
        caption={
          <>
            <strong>The course in three columns.</strong> Modules 01 to 03 are geometry, 04 to 07 are learning, and 08 onward use both. The magenta arrows are the usual handoffs: learned masks and depth feed geometric reasoning, and geometry checks what learning proposes.
          </>
        }
      >
        <TraditionsFigure />
      </Fig>
      <p>Modern systems mix the two. A network proposes, and geometry checks or converts. Three patterns you will build later:</p>
      <ul>
        <li>A detector finds the four corners of a shelf, and a <Term id="homography">homography</Term> rectifies the photo so a facing is a fixed number of pixels wide.</li>
        <li>A segmentation network finds the food, a depth network gives metric <M>{String.raw`Z`}</M>, and the camera intrinsics turn that into grams.</li>
        <li>A learned matcher proposes thousands of correspondences, and <Term id="ransac">RANSAC</Term> keeps the ones that agree with a single geometric model.</li>
      </ul>
      <Note>
        <p>
          A rule of thumb for choosing: if <em>physics</em> defines the answer (a distance, an angle, a volume), use geometry. If <em>people</em> define the answer (this is a fall, this is the same product), use learning. If both are involved, let learning propose and geometry check.
        </p>
      </Note>

      <H3>The task ladder</H3>
      <p>
        Read the widget above as a ladder. Rung by rung: an image label, boxes with scores, instance or semantic masks, keypoints, dense depth, and tracks across frames. Each rung adds output size and labeling cost, and each answers a different question. The tensors they return are worth memorizing, because a shape mismatch is the most common integration bug:
      </p>
      <ul>
        <li>A label is a class vector of length <M>{String.raw`C`}</M>.</li>
        <li>Detection returns an <M>{String.raw`N \times 6`}</M> list: <M>{String.raw`(x_1, y_1, x_2, y_2, \text{score}, \text{class})`}</M> in pixels, <M>{String.raw`N`}</M> varying per image.</li>
        <li>A semantic mask is an <M>{String.raw`H \times W`}</M> integer label map. Instance masks are <M>{String.raw`N \times H \times W`}</M>.</li>
        <li>Keypoints are <M>{String.raw`N \times K \times 3`}</M>: <M>{String.raw`(x, y, \text{visibility})`}</M> for <M>{String.raw`K`}</M> named points per object.</li>
        <li>A depth map is <M>{String.raw`H \times W`}</M> floats, and you must know whether it holds metric <M>{String.raw`Z`}</M> or something relative.</li>
        <li>A track adds one integer ID per detection and frame.</li>
      </ul>
      <Table label="Task ladder table">
        <thead>
          <tr><th>Task</th><th>Output</th><th>Typical metric</th><th>Typical model family</th><th>Module</th></tr>
        </thead>
        <tbody>
          <tr><td>Classification</td><td>class vector <M>{String.raw`C`}</M></td><td>top-1 accuracy</td><td>ResNet, ConvNeXt, ViT</td><td><Link to="/course/04-1-convolutional-networks">04.1</Link>, <Link to="/course/04-2-transformers-and-pretraining">04.2</Link></td></tr>
          <tr><td>Detection</td><td><M>{String.raw`N \times 6`}</M> boxes</td><td>mAP over IoU thresholds</td><td>YOLO family, RT-DETR, RF-DETR</td><td><Link to="/course/05-1-how-detectors-work">05.1</Link>, <Link to="/course/05-2-measuring-and-counting">05.2</Link></td></tr>
          <tr><td>Segmentation</td><td><M>{String.raw`H \times W`}</M> or <M>{String.raw`N \times H \times W`}</M></td><td>mIoU, mask AP</td><td>Mask R-CNN, Mask2Former, SAM</td><td><Link to="/course/06-1-segmentation-models">06.1</Link>, <Link to="/course/06-2-segment-anything">06.2</Link></td></tr>
          <tr><td>Keypoints and pose</td><td><M>{String.raw`N \times K \times 3`}</M></td><td>OKS-based AP</td><td>ViTPose, RTMPose</td><td><Link to="/course/07-2-pose-and-action">07.2</Link></td></tr>
          <tr><td>Depth</td><td><M>{String.raw`H \times W`}</M> float</td><td>AbsRel, RMSE</td><td>Depth Anything V2, Depth Pro</td><td><Link to="/course/08-1-depth-and-point-clouds">08.1</Link></td></tr>
          <tr><td>Tracking</td><td>boxes plus track ID</td><td>MOTA, IDF1, HOTA</td><td>ByteTrack, SAM 2</td><td><Link to="/course/07-1-motion-and-tracking">07.1</Link></td></tr>
          <tr><td>Retrieval and matching</td><td>embedding vector, ranked list</td><td>recall@K</td><td>DINOv2, CLIP, SigLIP</td><td><Link to="/course/04-2-transformers-and-pretraining">04.2</Link></td></tr>
          <tr><td>Captioning and VQA</td><td>text</td><td>task accuracy, human rating</td><td>vision-language models</td><td><Link to="/course/09-vision-language-models">09</Link></td></tr>
          <tr><td>Generation</td><td>pixels or video</td><td>human preference, FID</td><td>latent diffusion, DiT, flow matching</td><td><Link to="/course/10-generative-world-models">10</Link></td></tr>
        </tbody>
      </Table>
      <p>
        The practical rule is to pick the <strong>lowest rung that answers the business question</strong>, because every rung up multiplies cost. Counting facings on a shelf needs boxes: you count objects, not their exact outlines, and boxes are 4 clicks to label while a polygon mask takes 20 to 40. Estimating a portion needs masks <em>and</em> depth: the mask says which pixels are food, and depth turns pixels into centimeters. A fall alarm needs tracks and keypoints, because a fall is a statement about one person over time. Going down a rung is often the smartest optimization you have.
      </p>
      <p>
        Forward links: lessons <Link to="/course/05-1-how-detectors-work">05.1</Link> and <Link to="/course/05-2-measuring-and-counting">05.2</Link> for boxes, lessons <Link to="/course/06-1-segmentation-models">06.1</Link> and <Link to="/course/06-2-segment-anything">06.2</Link> for masks, <Link to="/course/07-1-motion-and-tracking">lesson 07.1</Link> for tracks, <Link to="/course/07-2-pose-and-action">lesson 07.2</Link> for pose, and lessons <Link to="/course/08-1-depth-and-point-clouds">08.1</Link> and <Link to="/course/08-2-neural-3d">08.2</Link> for depth and 3D.
      </p>

      <H3>How the case studies use the map</H3>
      <p>
        The course has three case studies, each a complete system. Each is a chain of modules, and each chapter names the link in the chain that dominates the error. Following the chain is the point of the map.
      </p>
      <Fig
        caption={
          <>
            <strong>Three routes through the course.</strong> Each lane lists the modules one case study uses. The circles are numbered in the order its chapters need them, so a lane that revisits an earlier module (01 for homography, 02 for features) shows where a later chapter reaches back.
          </>
        }
      >
        <RoutesFigure />
      </Fig>
      <ul>
        <li>
          <strong>Shelf counting</strong> (<Link to="/deep/shelf">overview</Link>): dense detection from lessons 05.1 and 05.2 and embeddings from 04.2 for product recognition, open vocabulary from 09 for new products, then homography (02.2, 01.1) to rectify the shelf, and 11 to ship it. Dominant error: recall of the detector on tightly packed items, then perspective.
        </li>
        <li>
          <strong>Fall detection</strong> (<Link to="/deep/fall">overview</Link>): people from 05, tracking, pose and temporal models from 07, edge deployment from 11, and the optics of 01 for privacy-relevant choices such as resolution and field of view. Dominant error: false alarms, not misses.
        </li>
        <li>
          <strong>Food portions</strong> (<Link to="/deep/food">overview</Link>): the camera model from 01, masks from 06, metric depth from 08, volume geometry from 03, then 11. Dominant error: scale, which is the depth and intrinsics link.
        </li>
      </ul>
      <p>
        Notice that 01 appears in all three lanes. The pinhole model is the shared contract between a pixel and the world, so lesson 01.1 is the one to read slowly.
      </p>

      <H3>Conventions: coordinates, tensors and units</H3>
      <p>
        Most real bugs in vision code are convention bugs, not math bugs: a transposed index, swapped channels, an <M>{String.raw`R`}</M> that goes the wrong way. The course fixes one set of conventions and uses it on every page, widget and code block. Here is the short version. Lesson 01.1 gives the full camera conventions, and every page that needs a different one says so and shows the conversion.
      </p>
      <Table label="Course conventions">
        <thead>
          <tr><th>Topic</th><th>Convention</th></tr>
        </thead>
        <tbody>
          <tr><td><Term id="pixel-coordinates">Pixels</Term></td><td><M>{String.raw`(u, v)`}</M> with <M>{String.raw`u`}</M> to the right (column) and <M>{String.raw`v`}</M> down (row), origin at the top-left. Integers are pixel centers, as in OpenCV.</td></tr>
          <tr><td>NumPy and PyTorch</td><td><M>{String.raw`img[v, u]`}</M>, shape <M>{String.raw`(H, W, C)`}</M>. PyTorch tensors are <Term id="nchw"><M>{String.raw`(N, C, H, W)`}</M></Term>.</td></tr>
          <tr><td>Channels and types</td><td>OpenCV loads <Term id="bgr-order">BGR</Term> <code>uint8</code> in [0, 255]. Models usually want RGB <code>float32</code>, often in [0, 1], then mean and std.</td></tr>
          <tr><td><Term id="camera-frame">Camera frame</Term></td><td>OpenCV: <M>{String.raw`x`}</M> right, <M>{String.raw`y`}</M> down, <M>{String.raw`z`}</M> forward. In front of the camera means <M>{String.raw`Z > 0`}</M>.</td></tr>
          <tr><td>Pose</td><td><M>{String.raw`X_c = R X_w + \mathbf{t}`}</M>, world to camera. The camera center is <M>{String.raw`C = -R^\top \mathbf{t}`}</M>.</td></tr>
          <tr><td>Units</td><td>Pixels for image quantities, meters for 3D, radians in code, degrees in prose.</td></tr>
          <tr><td>Boxes</td><td><M>{String.raw`(x_1, y_1, x_2, y_2)`}</M> in pixels. IoU uses continuous coordinates.</td></tr>
          <tr><td>Depth</td><td>A depth map stores metric <M>{String.raw`Z`}</M> along the optical axis, not the range to the camera center.</td></tr>
        </tbody>
      </Table>
      <p>
        The last warning is about units. A focal length in pixels and a focal length in millimeters are different numbers for the same lens, and mixing them is the classic way to get a 10× wrong size. Lesson 01.1 converts between them with a worked example.
      </p>
      <Code lang="python" file="conventions_cheatsheet.py">{String.raw`
import cv2
import numpy as np
import torch

# A synthetic 120x200 BGR image (H=120 rows, W=200 columns): blue background, red square at x=150..170, y=20..40
img = np.zeros((120, 200, 3), np.uint8)
img[:] = (200, 60, 20)                        # BGR: blue-ish
cv2.rectangle(img, (150, 20), (170, 40), (0, 0, 255), -1)   # points are (x, y) = (col, row)

print("shape (H, W, C):", img.shape, "dtype:", img.dtype)
print("img[30, 160] (row 30, col 160):", img[30, 160])      # the red square
print("img[160, 30] would be out of range: rows only go to", img.shape[0] - 1)

rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)     # BGR -> RGB for PyTorch / matplotlib
print("pixel (x=160, y=30) BGR:", img[30, 160], " RGB:", rgb[30, 160])

# NumPy HWC uint8 -> PyTorch NCHW float32 in [0, 1], then ImageNet mean/std
x = torch.from_numpy(rgb).permute(2, 0, 1).float().div(255.0).unsqueeze(0)
mean = torch.tensor([0.485, 0.456, 0.406]).view(1, 3, 1, 1)
std = torch.tensor([0.229, 0.224, 0.225]).view(1, 3, 1, 1)
x = (x - mean) / std
print("tensor shape (N, C, H, W):", tuple(x.shape), "contiguous:", x.is_contiguous())

# And back: un-normalize, NCHW -> HWC, float -> uint8, RGB -> BGR
back = (x * std + mean).squeeze(0).permute(1, 2, 0).mul(255).round().clamp(0, 255).byte().numpy()
back_bgr = cv2.cvtColor(np.ascontiguousarray(back), cv2.COLOR_RGB2BGR)   # OpenCV wants contiguous memory
print("round trip exact:", np.array_equal(back_bgr, img))

# The classic transposed bug: the slice img[x0:x1, y0:y1] selects rows by x
patch_ok = img[20:40, 150:170]   # rows (y) first, then columns (x)
print("patch rows 20:40, cols 150:170 is all red:", bool((patch_ok == (0, 0, 255)).all()))
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>
          <code>img.shape</code> is <code>(120, 200, 3)</code>: 120 rows, 200 columns. <code>cv2.rectangle</code> takes points as <code>(x, y)</code>, which is <code>(column, row)</code>, while indexing the array takes <code>img[row, col]</code>. Same pixel, two orders.
        </Walk.Step>
        <Walk.Step>
          <code>cv2.cvtColor(..., COLOR_BGR2RGB)</code> swaps channel 0 and 2. The printed red pixel reads <code>[0 0 255]</code> in BGR and <code>[255 0 0]</code> in RGB.
        </Walk.Step>
        <Walk.Step>
          <code>permute(2, 0, 1)</code> moves channels first (HWC to CHW), <code>unsqueeze(0)</code> adds the batch axis, and <code>div(255)</code> maps <code>uint8</code> to [0, 1]. Mean and std then work per channel, so they need the shape <code>(1, 3, 1, 1)</code> to broadcast.
        </Walk.Step>
        <Walk.Step>
          <code>permute</code> returns a view with odd strides, not a copy. OpenCV functions require C-contiguous arrays, so <code>np.ascontiguousarray</code> makes one before the last color conversion.
        </Walk.Step>
        <Walk.Step>
          The last line checks the row-first rule: <code>img[20:40, 150:170]</code> is rows 20 to 39 and columns 150 to 169, which is exactly the rectangle you drew.
        </Walk.Step>
      </Walk>
      <GoesWrong
        title="Transposed index: img[x, y]"
        symptom={<>On a non-square image, <code>IndexError: index 160 is out of bounds for axis 0 with size 120</code>. On a square image there is no error: the code reads the wrong pixel, returns black or the wrong patch, and a mask or crop looks mirrored along the diagonal.</>}
        cause={<>OpenCV drawing and detector outputs use <code>(x, y)</code>, which is <code>(column, row)</code>. NumPy indexes <code>img[row, col]</code>, so a point from one world must be flipped before it indexes the other. Square test images hide the mistake.</>}
        fix={<>Index as <code>img[y, x]</code> and name variables <code>u, v</code> or <code>x, y</code> consistently. Assert <code>img.shape[:2] == (H, W)</code> at interfaces and test on a non-square synthetic image.</>}
      />
      <GoesWrong
        title="BGR into a model that expects RGB"
        symptom={<>No error. Accuracy is lower than expected (by how much depends on the model), reds and blues look swapped when you plot the tensor, and the drop is worst on classes that depend on color.</>}
        cause={<><code>cv2.imread</code> returns BGR, while torchvision, timm and most checkpoints were trained on RGB. Both are <code>(H, W, 3)</code> <code>uint8</code>, so nothing complains.</>}
        fix={<>Convert once at the boundary with <code>cv2.cvtColor(img, cv2.COLOR_BGR2RGB)</code> and write the color order in the name (<code>img_rgb</code>). Test with a pure red image: its RGB value must be <code>[255, 0, 0]</code>.</>}
      />
      <GoesWrong
        title="reshape where you needed permute"
        symptom={<>The tensor has the right shape <code>(3, H, W)</code> and the model runs, but outputs are garbage: each channel plane holds interleaved pieces of several channels.</>}
        cause={<><code>reshape</code> only reinterprets memory in order. Moving channels from last to first needs <code>permute(2, 0, 1)</code>, which reorders the axes. On a tiny <code>(2, 3, 3)</code> HWC array, <code>reshape(3, 2, 3)</code> and <code>permute(2, 0, 1)</code> have the same shape and different values.</>}
        fix={<>Use <code>permute</code> (or <code>np.transpose</code>) to change axis order and <code>reshape</code> only to merge or split axes. Check by printing one pixel before and after: <code>x[1, 2]</code> (all three channels of the HWC array) against <code>t[:, 1, 2]</code>.</>}
      />

      <H3>How to read this course</H3>
      <p>
        The course has three parts. <strong>Foundations</strong> (modules 00 to 03) covers image formation, classical vision and multi-view geometry. <strong>Learned perception</strong> (04 to 07) covers representation learning, detection, segmentation and video. <strong>Frontier</strong> (08 to 11) covers depth and 3D, vision-language models, generative and world models, and shipping. Prerequisites are shown at the top of every page, and a "Used in" box at the bottom lists the case-study chapters that rely on it.
      </p>
      <p>
        The case-study deep dives apply the modules to one product each. Read them after the modules their chapters list as prerequisites. A page with a widget expects you to touch it: drag the slider before you read the paragraph under it.
      </p>
      <p>
        For the code you need Python 3.12 with NumPy, OpenCV (<code>opencv-contrib-python</code>, version 4.10 or newer), PyTorch and torchvision, installed in a virtual environment. Code on these pages is Python and is written to run as shown, with synthetic inputs and no downloads. A few snippets in later modules use packages with pretrained weights, and they say so in the first line. C++ appears only in deployment notes. Math is typeset as TeX, and the symbols match the conventions table above.
      </p>
      <TryIt>
        <li>Run the cheat sheet and change the red square to <code>(150, 20)</code> to <code>(20, 150)</code> in <code>cv2.rectangle</code>. Which index into <code>img</code> now finds the red pixel, and which index would have worked before?</li>
        <li>In the <Term id="task-ladder">task ladder</Term>, step through all six rungs and write down the shape string of each. Which rung has the largest output, and which one could you label fastest by hand?</li>
        <li>Pick a problem from your own work and place it on the ladder. Which is the lowest rung that answers the question you are paid to answer?</li>
      </TryIt>
      <Note kind="key" label="In practice">
        <ul>
          <li>Start every project by naming the output type, the data that defines it, the metric and the deployment target. Most failures trace back to one of these four.</li>
          <li>Pick the lowest rung of the task ladder that answers the business question, because each rung up costs more to label, train and run.</li>
          <li>Let learning propose and geometry check when both are involved, and use geometry alone when physics defines the answer.</li>
          <li>Fix conventions at the interfaces: pixel order, channel order, tensor layout and units. Convert once, name the convention, and assert shapes.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'Szeliski, Computer Vision: Algorithms and Applications, 2nd edition (free online)', href: 'https://szeliski.org/Book/', why: 'Chapter 1 is a readable tour of the whole field, including why vision is an inverse problem.' },
          { title: 'NumPy: indexing on ndarrays', href: 'https://numpy.org/doc/stable/user/basics.indexing.html', why: 'The reference for slicing, views and copies, which the conventions above rely on.' },
        ]}
      />
      <Checks>
        <Check q="A phone photo of a shelf must return '12 facings of product A'. Which rung of the task ladder is the lowest that suffices, and what does the next rung up add?">
          <p>
            Boxes (rung 2) suffice: you need one detection per facing, a class per box, and a count, which is <M>{String.raw`N`}</M> after filtering on class and score. The next rung, masks, adds the exact outline of each facing. That helps if you need to separate touching packages or measure shelf fill, but it costs a 20 to 40 point polygon per object instead of 4 corners, and it does not change the count you were asked for.
          </p>
        </Check>
        <Check q="Name one problem in your own work where geometry alone fails and one where learning alone fails. What would you combine?">
          <p>
            Geometry alone fails when the answer depends on meaning: a homography can rectify a shelf but cannot tell cereal from crackers. Learning alone fails when the answer is a measurement and the data under-determines it: a network that guesses a volume from appearance is wrong by a large factor on a bowl size it has not seen, while depth plus calibrated intrinsics gives a number that scales correctly. The usual combination is a learned model for <em>what</em> and <em>which pixels</em>, and geometry for <em>how far</em>, <em>how big</em> and <em>does this agree across views</em>.
          </p>
        </Check>
        <Check q="A colleague indexes an image as img[x, y] and gets a transposed result. Which convention mix-up is this, and how would you catch it?">
          <p>
            NumPy indexes <code>img[row, col]</code>, which is <code>img[y, x]</code>, while OpenCV drawing and detection calls take points as <code>(x, y)</code>. On a non-square image the swapped version either raises an index error (x is larger than the number of rows) or returns a patch with the wrong shape, for example <code>(200, 120)</code> where you expected <code>(120, 200)</code>. Catch it by asserting <code>img.shape[:2] == (H, W)</code> at the interface, drawing a known point and viewing the result, and testing on a non-square synthetic image where the transpose cannot hide.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
