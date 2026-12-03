import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoDeeper, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term, TryIt, Walk, useUid } from '../../../components'
import { FlowFigure } from '../widgets/m07Figures'
import { TrackerStepper } from '../widgets/m07TrackerWidget'
import { ASSOCIATE_PY, KALMAN_PY, LK_FLOW_PY, MOT_METRICS_PY, YOLO_BYTETRACK_PY } from '../widgets/m07Code'
import '../widgets/m67.css'

export default function M07_1MotionAndTracking() {
  const uid = useUid()
  return (
    <div className="m07">
      <Refresher>
        <p>
          Optical flow reuses the image gradients and the structure tensor of <Link to="/course/02-1-filters-and-edges#gradients-and-edges">gradients and edges</Link> and <Link to="/course/02-2-features-and-homography#corners-and-keypoints">corners and keypoints</Link>. Tracking starts from what a detector gives you after <Link to="/course/05-1-how-detectors-work#non-maximum-suppression">non-maximum suppression</Link>: boxes, scores and IoU between boxes. Pixel coordinates are <M>{String.raw`(u, v)`}</M>, with <i>v</i> growing down.
        </p>
      </Refresher>
      <p>
        How do you follow things through time? This lesson answers in two steps: first how pixels move between two frames (optical flow), then how to keep one identity per object across a whole video (multi-object tracking) and how to score it. The next lesson, <Link to="/course/07-2-pose-and-action">07.2</Link>, adds body pose and action recognition on top of tracks.
      </p>
      <H3>Optical flow</H3>
      <p>
        <Term id="optical-flow">Optical flow</Term> is the per-pixel 2D motion between two frames: for each pixel <M>{String.raw`(x, y)`}</M> a vector <M>{String.raw`(u, v)`}</M> saying where that bit of the scene went. It is the oldest way to add time to vision, and it still sits inside stabilizers, motion detectors, video codecs and the motion cues many fall detectors use.
      </p>
      <p>
        Everything starts from <strong><Term id="brightness-constancy">brightness constancy</Term></strong>: a scene point keeps its brightness as it moves, <M>{String.raw`I(x + u,\, y + v,\, t + 1) = I(x, y, t)`}</M>. A first-order Taylor expansion for small motion gives one linear equation per pixel:
      </p>
      <Math label="(1)">{String.raw`I_x\, u + I_y\, v + I_t = 0`}</Math>
      <p>
        <M>I_x, I_y</M> are the image gradients and <M>I_t</M> the temporal difference. One equation, two unknowns: this is the <strong><Term id="aperture-problem">aperture problem</Term></strong> (the same one that makes a straight edge ambiguous in <Link to="/course/02-2-features-and-homography">lesson 02.2</Link>). Looking through a small hole at a moving edge you can only see the motion perpendicular to it. The equation fixes the component of <M>{String.raw`(u, v)`}</M> along the gradient, and says nothing about the component along the edge.
      </p>
      <p>
        <strong><Term id="lucas-kanade">Lucas-Kanade</Term></strong> resolves it by assuming that all pixels in a small window move together. With <M>n</M> pixels in the window you get <M>n</M> equations in the same two unknowns and solve by least squares: <M>{String.raw`(A^{\top}A)\, \mathbf{d} = -A^{\top}\mathbf{b}`}</M>, where each row of <M>A</M> is <M>{String.raw`(I_x, I_y)`}</M>, <M>b</M> holds the <M>I_t</M> values and <M>{String.raw`\mathbf{d} = (u, v)`}</M>. The matrix <M>{String.raw`A^{\top}A = \sum \begin{bmatrix} I_x^2 & I_x I_y \\ I_x I_y & I_y^2 \end{bmatrix}`}</M> is exactly the structure tensor of the Harris corner detector. It is invertible only when both eigenvalues are large, that is, at a corner. A worked case: in a 5 × 5 window with <M>{String.raw`I_x = 2`}</M>, <M>{String.raw`I_y = 0`}</M> and <M>{String.raw`I_t = -6`}</M> everywhere (a vertical edge), the first row of the system gives <M>{String.raw`u = 3`}</M> but the matrix has a zero eigenvalue, so <M>v</M> is undetermined. On a plain white wall <M>{String.raw`I_x = I_y = 0`}</M> and neither component can be recovered. That is why you track corner-like points with Lucas-Kanade (Shi-Tomasi <code>goodFeaturesToTrack</code> picks the good ones).
      </p>
      <p>
        The small-motion assumption breaks for motion over about a pixel. <strong>Pyramidal LK</strong> builds an image pyramid, solves at the coarsest level where a large motion is small, then refines at each finer level. A 12-pixel shift looks like 1.5 pixels at level 3 (1/8 resolution). <strong>Farneback</strong> gives <em>dense</em> flow: it approximates each neighborhood by a quadratic polynomial and reads the displacement from how the polynomial coefficients move, over a pyramid. You get a vector for every pixel, including flat regions, where it fills in from neighbors.
      </p>
      <Code lang="python" file="lk_flow.py">{LK_FLOW_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>A blurred random texture has corners everywhere. The second frame is the same texture shifted by <M>{String.raw`(+3, -2)`}</M> with <code>warpAffine</code>, so the true flow is known exactly.</Walk.Step>
        <Walk.Step><code>goodFeaturesToTrack</code> chooses points whose structure tensor has two large eigenvalues, then <code>calcOpticalFlowPyrLK</code> tracks them. The <code>status</code> array marks which were found. The median flow is (3.00, −2.00): correct to two decimals.</Walk.Step>
        <Walk.Step><code>calcOpticalFlowFarneback</code> returns a <code>(240, 320, 2)</code> array indexed <code>flow[v, u] = (du, dv)</code>. Its median magnitude is 3.60 against a true <M>{String.raw`\sqrt{3^2 + 2^2} = 3.61`}</M>.</Walk.Step>
        <Walk.Step>The last loop shows why pyramids exist: for a 12 px jump with <code>maxLevel=0</code> the window cannot follow and the median <code>dx</code> is 0.62. With <code>maxLevel=3</code> it recovers 12.00.</Walk.Step>
      </Walk>
      <FlowFigure uid={uid} />
      <p>
        <strong>Learned flow.</strong> RAFT computes features for both frames at 1/8 resolution, builds an <em>all-pairs <Term id="correlation-volume">correlation volume</Term></em> (every pixel of frame 1 against every pixel of frame 2: for a 440 × 1024 input that is 55 × 128 = 7,040 locations, so <M>{String.raw`7040^2 \approx 5 \times 10^7`}</M> correlations), and refines the flow with a recurrent update that looks up the correlation around the current estimate. It handles large displacements and thin structures far better than classical methods. <strong>CoTracker</strong> goes beyond two frames: it tracks arbitrary query points jointly over long clips, through occlusions, which makes it a point-track tool for motion and video editing.
      </p>
      <p>
        Uses and limits: flow gives motion cues (is anything moving, how fast), stabilization and background motion estimation, and temporal smoothing. It fails on occlusion (a pixel that disappears has no match), on large displacements for classical methods, on lighting change (it breaks brightness constancy), on motion blur, and on textureless regions where it can only guess from the neighbors.
      </p>

      <InTheWild title="Video stabilization in the YouTube editor">
        <p>
          Google Research's L1 optimal camera path stabilizer (Grundmann, Kwatra and Essa, CVPR 2011) was deployed in the YouTube video editor, and it is the sparse recipe in miniature. It tracks features from frame to frame, rejects outliers with RANSAC inside 50 by 50 pixel grid cells (keeping matches within 2 pixels of the cell's motion), fits a 2D similarity to each frame pair, and then solves a linear program for the smoothest camera path made of constant, linear and parabolic pieces. It needs no 3D reconstruction, and it works on video from any camera. The same four steps (track, fit a robust global motion, smooth the path, warp) are how you would build a stabilizer yourself.
        </p>
      </InTheWild>

      <GoDeeper to="/course/07a-optical-flow#raft-and-learned-flow">The advanced page derives flow from brightness constancy and shows how RAFT refines it with a cost volume and recurrent updates.</GoDeeper>

      <H3>Multi-object tracking</H3>
      <p>
        <Term id="tracking-by-detection">Tracking-by-detection</Term> is the dominant recipe. Run a detector (<Link to="/course/05-1-how-detectors-work">lesson 05.1</Link>) on each frame, then <em>associate</em> the detections over time so that each physical object keeps one ID. The tracker does not need to see pixels. It needs boxes, scores, and a model of how things move.
      </p>
      <p>
        <strong>The motion model</strong> is a <Term id="kalman-filter">Kalman filter</Term>, the standard recursive estimator for a linear system with Gaussian noise. <Term id="sort">SORT</Term> tracks <M>{String.raw`(u, v, s, r)`}</M> (center, area, aspect ratio) and their velocities. <Term id="deepsort">DeepSORT</Term> tracks <M>{String.raw`(c_x, c_y, a, h)`}</M> and velocities. The widget below uses the simplest form, constant velocity on the box center, <M>{String.raw`\mathbf{x} = [c_x, c_y, v_x, v_y]^{\top}`}</M>, with one time step per frame. The two steps are:
      </p>
      <Math label="(2)">{String.raw`\begin{aligned} \text{predict:}\quad & \hat{\mathbf{x}}^{-} = F\hat{\mathbf{x}}, \qquad P^{-} = F P F^{\top} + Q \\ \text{update:}\quad & S = H P^{-} H^{\top} + R, \qquad K = P^{-} H^{\top} S^{-1} \\ & \hat{\mathbf{x}} = \hat{\mathbf{x}}^{-} + K\,(\mathbf{z} - H\hat{\mathbf{x}}^{-}), \qquad P = (I - K H)\,P^{-} \end{aligned}`}</Math>
      <p>
        Here <M>F</M> adds velocity to position (<M>{String.raw`c_x \leftarrow c_x + v_x`}</M>), <M>H</M> picks the position out of the state, <M>Q</M> is how much the object can accelerate between frames, and <M>R</M> is the detector's box-center noise. A one-dimensional example: the predicted position has variance <M>{String.raw`P^{-} = 9`}</M> px², the detector noise is <M>{String.raw`R = 4`}</M> px², the prediction is 8 and the detection says 10. The gain is <M>{String.raw`K = 9 / (9 + 4) = 0.69`}</M>, the new estimate is <M>{String.raw`8 + 0.69 \times 2 = 9.38`}</M>, and the variance shrinks to <M>{String.raw`(1 - 0.69) \times 9 = 2.8`}</M>. A noisy detector (large <M>R</M>) lowers the gain and the filter trusts its own prediction more. When no detection arrives, you skip the update and keep predicting: the estimate coasts at constant velocity and its variance grows. For a moving camera, the tracker also needs a global motion estimate (a homography or affine from feature matches) to correct predictions before <Term id="data-association">association</Term>.
      </p>
      <Code lang="python" file="kalman.py">{KALMAN_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>The state is <code>[cx, cy, vx, vy]</code>. <code>F</code> is the constant-velocity transition, <code>H</code> selects the position, and the initial covariance gives velocity a large variance (40) because we know nothing about it yet.</Walk.Step>
        <Walk.Step><code>Q</code> comes from a random acceleration with matrix <code>G</code>: acceleration noise enters position with weight 0.5 and velocity with weight 1, which is what a constant-acceleration step over <M>{String.raw`\Delta t = 1`}</M> implies.</Walk.Step>
        <Walk.Step><code>predict</code> and <code>update</code> are equation (2) line for line. During frames 15 to 17 the loop skips <code>update</code> to imitate an occlusion, and the filter coasts.</Walk.Step>
        <Walk.Step>Fed detections with 1.7 px of noise, the filter recovers the velocity (about 4.6, −2.3 against the true 5, −2) and its position error is 1.29 px against 1.97 px for the raw detections, even across a 3-frame gap.</Walk.Step>
      </Walk>
      <p>
        <strong>Association</strong> matches predicted boxes to detections. Build a cost matrix <M>{String.raw`C_{ij} = 1 - \mathrm{IoU}(\text{pred}_i, \text{det}_j)`}</M> (optionally mixed with an appearance distance), solve the assignment with the <strong><Term id="hungarian-matching">Hungarian algorithm</Term></strong> (<code>scipy.optimize.linear_sum_assignment</code>), then <strong>gate</strong> the result: a pair whose IoU is below a threshold (here 0.2) is rejected even if the solver chose it. The solver minimizes the <em>total</em> cost, which is better than greedy matching when two tracks want the same detection.
      </p>
      <Code lang="python" file="associate.py">{ASSOCIATE_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>iou_matrix</code> computes all pairwise IoUs with broadcasting. The two good pairs give 0.79 and 0.80, every other entry is 0 (the boxes are disjoint).</Walk.Step>
        <Walk.Step><code>linear_sum_assignment(1 - iou)</code> returns one column per row; the gate drops matches below 0.2. Track 2 has no detection (a missed object) and detection 2 has no track (a birth).</Walk.Step>
        <Walk.Step>The second example is built to trap a greedy matcher. IoUs are [[0.48, 0], [0.74, 0.33]]. Greedy takes the largest value, 0.74 (track 1 with detection 0), and is then left with a zero for track 0: total 0.74. Hungarian pairs (0, 0) and (1, 1) for a total of 0.81, so both tracks keep a detection.</Walk.Step>
      </Walk>
      <p>
        <strong><Term id="track-lifecycle">Track lifecycle</Term>.</strong> A new unmatched detection starts a <em>tentative</em> track. After a few consecutive hits (3 in DeepSORT) it is <em>confirmed</em>. A track with no match becomes <em>lost</em> and keeps coasting on its Kalman prediction, then is <em>deleted</em> after a maximum age (a common default is around 30 frames, a second at 30 FPS). Birth and death thresholds trade fragmentation against ghost tracks. <strong><Term id="re-identification">Re-identification</Term></strong> after a long occlusion needs more than motion, since a coasting prediction drifts. That is where an appearance embedding comes in (next section).
      </p>
      <p>
        Now watch it run. Each Step is one frame. The cyan dashed boxes are the Kalman predictions, the dashed or solid gray boxes are detections with their scores, the colored boxes are track IDs after the update, and the two matrices at the bottom are the IoU cost matrices the Hungarian algorithm solves, with the chosen pairs outlined in green.
      </p>
      <TrackerStepper />
      <Note>
        <p>
          Read frames 11 to 13 with the second pass off, then on. The lime object is partly hidden and its detections drop to a score near 0.3. A tracker that only accepts scores of 0.5 or more sees nothing there, the track coasts for three frames, passes the maximum age of 2 used in this widget, and is deleted. The object then returns as a new track with a new ID. With the second pass on, the same detections are used and the track survives.
        </p>
      </Note>

      <H3>SORT, DeepSORT and ByteTrack</H3>
      <p>
        <strong>SORT</strong> (2016) is the baseline: a Kalman filter per track, IoU cost, Hungarian matching. It runs at hundreds of frames per second, so the tracker is never the bottleneck. Its weakness is identity: when two people cross or one is occluded, only motion and box overlap keep the IDs straight, and ID switches pile up.
      </p>
      <p>
        <strong>DeepSORT</strong> adds an appearance embedding from a small re-identification network, one vector per detection, and mixes cosine distance to each track's recent embeddings into the cost. It also uses cascaded matching, so recently seen tracks get priority over old ones. Identity improves, especially after occlusion, but you pay for a second network run on every crop, and the embedding model must suit your camera and clothing domain.
      </p>
      <p>
        <strong><Term id="bytetrack">ByteTrack</Term></strong> keeps SORT's simplicity and fixes a different problem: most trackers throw away low-score detections, but a low score often means "partly occluded", not "false positive". ByteTrack splits detections into high and low by score. Pass 1 matches all tracks to high-score detections. Pass 2 matches the tracks <em>left over</em> to the low-score detections by IoU, so an occluded person who was detected at score 0.3 still updates their track. Low-score detections never start new tracks, which keeps background clutter out. Compare the widget's two modes: the second pass changes nothing when everything is clear, and is the difference between one ID and two when the object is half hidden. BoT-SORT adds camera motion compensation and appearance cues. OC-SORT adds observation-centric fixes that reduce Kalman drift when a track is lost.
      </p>
      <Table label="Trackers compared">
        <thead><tr><th>Tracker</th><th>Association cost</th><th>Extra network</th><th>Strength</th><th>Weakness</th></tr></thead>
        <tbody>
          <tr><td>SORT</td><td>IoU</td><td>none</td><td>Very fast</td><td>ID switches in occlusion</td></tr>
          <tr><td>DeepSORT</td><td>IoU + appearance</td><td>re-ID embedder</td><td>Better identity after occlusion</td><td>Extra compute, domain-dependent embedder</td></tr>
          <tr><td>ByteTrack</td><td>IoU, two passes</td><td>none</td><td>Recovers occluded objects with low-score boxes</td><td>No appearance: look-alikes can swap</td></tr>
          <tr><td>BoT-SORT, OC-SORT</td><td>IoU (+ appearance)</td><td>optional</td><td>Moving cameras, less drift</td><td>More parameters to tune</td></tr>
        </tbody>
      </Table>
      <p>
        In practice you rarely write a tracker. With Ultralytics, tracking is a mode of any detector: <code>model.track(..., tracker="bytetrack.yaml")</code>. The config file holds the knobs that matter: the high and low score thresholds, the score needed to start a new track, the buffer of frames to keep lost tracks (scale it with your frame rate), and the IoU matching threshold. Check the shipped YAML in your install for defaults. The tracker is only as good as the detector: lower the detector's confidence so low-score detections reach the second pass, and keep the frame rate high enough that objects move less than their own width between frames.
      </p>
      <Code lang="python" file="yolo_bytetrack.py">{YOLO_BYTETRACK_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>conf=0.1</code> deliberately lets low-score boxes through the detector, so ByteTrack's second pass has something to work with. The tracker itself splits high and low.</Walk.Step>
        <Walk.Step><code>persist=True</code> matters when you call <code>model.track</code> once per frame (a camera loop): it keeps the tracker state between calls. With a whole video file in one call, as here, the state is kept anyway; the flag is harmless.</Walk.Step>
        <Walk.Step><code>r.boxes.id</code> is <code>None</code> when no track is confirmed on a frame, so the loop skips those frames.</Walk.Step>
        <Walk.Step>Each row stores the center of the box, which is all you need for trajectories, speed and dwell-time analysis. A YOLO26 checkpoint is used the same way.</Walk.Step>
      </Walk>

      <ReadingPaper
        paper="ByteTrack: Multi-Object Tracking by Associating Every Detection Box (Zhang et al., ECCV 2022)"
        href="https://arxiv.org/abs/2110.06864"
        read={[
          <Fragment key="r1">Section 3 (BYTE) with Algorithm 1: it is one page, and each numbered line maps to a step of the two-pass matching above.</Fragment>,
          <Fragment key="r2">Figure 2, the three-panel example of an occluded person whose score falls, and the first page of the Introduction that motivates it.</Fragment>,
          <Fragment key="r3">Section 4.2 (Ablation Studies on BYTE): Table 2 against SORT and DeepSORT, and Figure 3 on the score threshold.</Fragment>,
        ]}
        skip={[
          <Fragment key="s1">Section 2 (related work) and the leaderboard Tables 4 to 6, until you want to compare with another tracker.</Fragment>,
          <Fragment key="s2">The appendix tables on input size, training data and interpolation, which tune the detector rather than the association.</Fragment>,
        ]}
        notation={[
          [<M key="a">{String.raw`\tau,\ \tau_{\text{high}}`}</M>, 'high-score threshold', 'splits detections into a high group and a low group; Algorithm 1 writes one threshold, Section 4.2 names it'],
          [<M key="b">{String.raw`\tau_{\text{low}}`}</M>, 'lowest score kept', 'boxes below it are treated as background and never reach the tracker'],
          [<M key="c">{String.raw`D_{\text{high}},\ D_{\text{low}}`}</M>, 'high and low detections', 'the two groups used by pass 1 and pass 2'],
          [<M key="d">{String.raw`\mathcal{T},\ \mathcal{T}_{\text{remain}}`}</M>, 'tracks, leftover tracks', 'all tracks, and those with no high-score match: they go on to pass 2'],
          ['Similarity#1, #2', 'association cost', 'the 1 - IoU cost of each pass (Re-ID distance is optional in pass 1 only)'],
          ['IDs', <M key="e">IDSW</M>, 'identity switches, the column to watch in Table 2'],
        ]}
        keyFigure={
          <p>
            Figure 2. Follow the red person across the three frames: the score falls from 0.8 to 0.4 to 0.1 as the person is occluded. In panel (b), with only boxes above 0.5 kept, the track disappears. In panel (c) the Kalman-predicted dashed box is matched by IoU to the low-score box and the ID survives, while the unmatched background box is dropped.
          </p>
        }
        claims={[
          ['Using low-score boxes helps trackers that already exist.', 'Abstract and Table 3: BYTE raises IDF1 by 1 to 10 points on 9 trackers on MOT17 validation, for example CenterTrack from 64.2 to 74.0.'],
          ['With the same Kalman filter, it beats SORT at the same speed.', 'Table 2 (MOT17 validation): MOTA 74.6 to 76.6, IDF1 76.9 to 79.3, ID switches 291 to 159, at 29.6 FPS against 30.1.'],
          ['ByteTrack is accurate and fast.', 'Table 4 (MOT17 test): 80.3 MOTA, 77.3 IDF1 and 63.1 HOTA at about 30 FPS on one V100 GPU.'],
        ]}
      />

      <H3>Tracking metrics</H3>
      <p>
        <strong><Term id="mota">MOTA</Term></strong> combines three error counts over the whole sequence:
      </p>
      <Math label="(3)">{String.raw`\mathrm{MOTA} = 1 - \frac{\mathrm{FN} + \mathrm{FP} + \mathrm{IDSW}}{\mathrm{GT}}`}</Math>
      <p>
        FN are missed ground-truth objects, FP are tracker boxes with no object, IDSW are <Term id="id-switch">identity switches</Term> (a ground-truth object whose tracker ID changes from one frame to the next), and GT is the total number of ground-truth boxes over all frames. In the widget's scene (3 objects, 20 frames, GT = 60), the SORT-style run misses 3 object-frames and has 1 ID switch, so MOTA is <M>{String.raw`1 - (3 + 0 + 1)/60 = 0.933`}</M>, while the ByteTrack run has none and scores 1.0. MOTA can go negative, and because FN and FP count every frame while an ID switch counts once, MOTA is dominated by detection quality and says little about whether an identity is held.
      </p>
      <p>
        <strong><Term id="idf1">IDF1</Term></strong> measures identity consistency instead. It first finds the best <em>global</em> one-to-one pairing between ground-truth identities and tracker identities over the whole sequence (one assignment, not one per frame), then counts frames that agree: <M>{String.raw`\mathrm{IDF1} = \dfrac{2\,\mathrm{IDTP}}{2\,\mathrm{IDTP} + \mathrm{IDFP} + \mathrm{IDFN}}`}</M>. A track that changes ID halfway is matched to only one of its two IDs, so half of its frames count as IDFN and half of the other tracker ID as IDFP.
      </p>
      <p>
        <strong><Term id="hota">HOTA</Term></strong> splits the question explicitly into detection and association, then takes the geometric mean, averaged over localization thresholds <M>{String.raw`\alpha \in \{0.05, 0.10, \dots, 0.95\}`}</M>:
      </p>
      <Math label="(4)">{String.raw`\mathrm{HOTA}_\alpha = \sqrt{\mathrm{DetA}_\alpha \cdot \mathrm{AssA}_\alpha}, \quad \mathrm{DetA} = \frac{TP}{TP + FN + FP}, \quad \mathrm{AssA} = \frac{1}{|TP|} \sum_{c \in TP} \frac{TPA(c)}{TPA(c) + FNA(c) + FPA(c)}`}</Math>
      <p>
        For each matched detection <M>c</M>, <M>{String.raw`\mathrm{AssA}`}</M> asks how well the whole trajectory of its tracker ID agrees with the trajectory of its ground-truth ID. With <M>{String.raw`\mathrm{DetA} = 0.8`}</M> and <M>{String.raw`\mathrm{AssA} = 0.5`}</M>, HOTA is <M>{String.raw`\sqrt{0.4} = 0.63`}</M>, and you can see at once that association, not detection, is the weak part. MOTA could not show you that.
      </p>
      <Code lang="python" file="mot_metrics.py">{MOT_METRICS_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step>Two ground-truth objects over 8 frames, so GT = 16. Object <code>g1</code> is tracked as ID 7 for four frames and ID 9 after, and <code>g2</code> is missed once.</Walk.Step>
        <Walk.Step>MOTA counts one FN and one ID switch: <M>{String.raw`1 - (1 + 0 + 1)/16 = 0.875`}</M>. It looks excellent.</Walk.Step>
        <Walk.Step>IDF1 builds the table of co-occurrence counts (ground-truth ID by tracker ID) and solves a single assignment. The best pairing gives IDTP = 11 (4 for <code>g1</code> with one of its IDs, 7 for <code>g2</code>). So IDF1 is <M>{String.raw`2 \cdot 11 / (22 + 4 + 5) = 0.71`}</M>. The identity break that MOTA forgave costs 16 points of IDF1.</Walk.Step>
      </Walk>
      <p>
        <strong>What to report.</strong> Report IDF1 or HOTA whenever identity is the product, as in a fall detector that must follow one person through a room, or a store counter that must not count a shopper twice. MOTA is fine as a detection-heavy sanity number. Always compare trackers on the <em>same fixed detections</em>, otherwise you are measuring the detector. Do failure analysis beyond the scores: fragmentation (how many pieces a true trajectory is broken into), ID switches per minute, and the time to re-acquire a person after occlusion.
      </p>

      <GoesWrong
        title="The detector's confidence cut-off hides the low-score boxes"
        symptom="You switch to ByteTrack for its occlusion handling, yet IDs still break every time someone walks behind a shelf, exactly as with SORT."
        cause={<>The detector was left at its default confidence threshold (often 0.25), so boxes scored 0.1 to 0.25 are removed before the tracker sees them. The second pass then has nothing to match, and the tracker behaves like a one-pass tracker.</>}
        fix={<>Run the detector at a low confidence (for example 0.1) and let the tracker's own high and low thresholds do the filtering. Then check on a clip with a known occlusion that the track keeps its ID, and scale the lost-track buffer with your frame rate.</>}
      />

      <Note kind="key" label="In practice">
        <ul>
          <li>Track corner-like points with Lucas-Kanade and use dense flow for a motion cue, and expect both to fail on occlusion, lighting change and blur.</li>
          <li>Start with ByteTrack on a detector run at a low confidence threshold, and add appearance matching only if you see look-alikes swap IDs after crossings.</li>
          <li>Judge a tracker by IDF1 or HOTA on fixed detections, and look at ID switches per minute; MOTA alone hides identity breaks.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In the tracker stepper, press Reset, then Step to frame 10 with the second pass off. Which two tracks cross? Read the IoU matrix: how close is the best and second-best entry in each row, and why does the filter keep the IDs straight anyway?</li>
        <li>Step through frames 11 to 14 with the second pass off, then repeat with it on. Write down at which frame the SORT-style run deletes the lime track, and the frame at which a new ID appears.</li>
        <li>In <code>lk_flow.py</code>, change the true shift to (30, 20) and the window to 9 × 9. At what shift does pyramidal LK stop working, and how does <code>maxLevel</code> change that limit?</li>
        <li>In <code>kalman.py</code>, set <code>q</code> to 5 and then to 0.005. Which setting follows a turning object better, and which smooths noise better?</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'ByteTrack: Multi-Object Tracking by Associating Every Detection Box', href: 'https://arxiv.org/abs/2110.06864', why: 'a short, readable tracking paper whose Algorithm 1 is the whole method.' },
          { title: 'Ultralytics tracking mode', href: 'https://docs.ultralytics.com/modes/track/', why: 'the arguments and tracker config files you will tune when you run ByteTrack or BoT-SORT on a detector.' },
          { title: 'Auto-Directed Video Stabilization with Robust L1 Optimal Camera Paths', href: 'https://research.google/pubs/auto-directed-video-stabilization-with-robust-l1-optimal-camera-paths/', why: 'optical flow and feature tracks used for something that shipped.' },
        ]}
      />

      <Checks>
        <Check q="Why does the brightness-constancy equation give one equation for two unknowns, and what does Lucas-Kanade assume to solve it? Where does that assumption break on a plain white wall?">
          <p>The constraint <M>{String.raw`I_x u + I_y v + I_t = 0`}</M> is one scalar equation per pixel, so it fixes only the flow component along the image gradient (the aperture problem). Lucas-Kanade assumes that all pixels in a small window share the same flow, which gives <M>n</M> equations for two unknowns, solved by least squares. That works when the gradients in the window point in at least two different directions (a corner). On a white wall every gradient is 0, so <M>{String.raw`A^{\top}A`}</M> is the zero matrix and the flow is undetermined. On a straight edge only one direction is constrained. That is why you track corner points and let dense methods fill textureless areas from their neighbors.</p>
        </Check>
        <Check q="In ByteTrack, what happens to a person whose detection score drops to 0.3 for three frames because of partial occlusion? Compare with SORT.">
          <p>ByteTrack first matches the track to high-score detections and finds none, then runs the second pass: the leftover track is matched by IoU to the 0.3-score detection, and the Kalman filter is updated with a real measurement. The track keeps its ID with a correct position through all three frames. A SORT-style tracker that only accepts high-score detections sees no match, so the track coasts on the prediction. If its maximum age is longer than three frames the track may still pick up the person afterwards, but the position has drifted and any change of velocity during the occlusion breaks the match. If the age limit is short (2 in the widget), the track is deleted and the person returns with a new ID, which counts as an ID switch and a fragmented trajectory.</p>
        </Check>
        <Check q="Tracker A scores MOTA 0.90 and IDF1 0.55 on a store-entrance clip. Tracker B scores MOTA 0.85 and IDF1 0.80 on the same detections. Which one do you pick to count unique shoppers, and why can A look better on MOTA?">
          <p>Pick B. Counting unique shoppers needs identity to hold, and IDF1 measures that. MOTA charges an ID switch once (one term in <M>{String.raw`\mathrm{FN} + \mathrm{FP} + \mathrm{IDSW}`}</M>) however long the wrong ID then lasts, and its FN and FP terms count every frame, so a tracker can lose identities often and still score high on MOTA. IDF1 matches identities globally, so each broken track costs frames of both IDFN and IDFP. A is probably splitting people into several IDs, which would count one shopper several times. Confirm by counting ID switches per minute and the number of fragments per true trajectory.</p>
        </Check>
      </Checks>
    </div>
  )
}
