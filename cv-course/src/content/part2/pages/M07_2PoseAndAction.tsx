import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Term, TryIt, Walk, useUid } from '../../../components'
import { PipelineBudgetFigure, PoseHeatmapFigure } from '../widgets/m07Figures'
import { BUDGET_PY, OKS_PY, TEMPORAL_CONV_PY, YOLO_POSE_PY } from '../widgets/m07Code'
import '../widgets/m67.css'

export default function M07_2PoseAndAction() {
  const uid = useUid()
  return (
    <div className="m07">
      <Refresher>
        <p>
          This lesson uses the per-frame boxes and track IDs from <Link to="/course/07-1-motion-and-tracking#multi-object-tracking">multi-object tracking</Link>, the Kalman coasting between detections from the same section, and the idea of a metric that thresholds a similarity, as <Link to="/course/07-1-motion-and-tracking#tracking-metrics">tracking metrics</Link> do with IoU.
        </p>
      </Refresher>
      <p>
        What does a person do over time, and can the whole system run in one frame time? This lesson answers by turning each tracked person into body keypoints, classifying sequences of them as actions, and then fitting the whole chain into a latency budget.
      </p>
      <H3>Human pose estimation</H3>
      <p>
        <Term id="pose-estimation">Pose estimation</Term> finds body keypoints: 17 per person in the COCO format (nose, eyes, ears, shoulders, elbows, wrists, hips, knees, ankles). There are two ways to organize it. <strong><Term id="top-down-pose">Top-down</Term></strong>: detect people, crop each, estimate the keypoints inside the crop. It is accurate, and its cost grows with the number of people. <strong><Term id="bottom-up-pose">Bottom-up</Term></strong>: detect every <Term id="pose-keypoint">keypoint</Term> in the image and group them into people (OpenPose with part affinity fields). Its cost is flat in the number of people, and grouping is the hard part. One-stage models such as YOLO pose predict the box and its keypoints together and are the practical choice for real-time.
      </p>
      <p>
        Most accurate models use <strong><Term id="heatmap-regression">heatmap regression</Term></strong>: the network outputs one heatmap per joint, and the keypoint is the peak. HRNet keeps a high-resolution branch through the whole network, ViTPose uses plain ViT backbones, and RTMPose targets real-time and edge. A worked decode: for a 256 × 192 crop the heatmaps are 64 × 48 (stride 4). If the peak is at heatmap cell (17, 30), the image position is <M>{String.raw`(17 \times 4,\ 30 \times 4) = (68, 120)`}</M> in the crop, plus a sub-cell refinement of about a quarter of a heatmap cell toward the larger neighbor. Without it, quantization error alone is up to 2 pixels.
      </p>
      <PoseHeatmapFigure uid={uid} />
      <p>
        Pose quality is measured by <strong>Object Keypoint Similarity</strong>, the analog of IoU:
      </p>
      <Math label="(5)">{String.raw`\mathrm{OKS} = \frac{\sum_i \exp\!\left(-\dfrac{d_i^{2}}{2 s^{2} k_i^{2}}\right)\delta(v_i > 0)}{\sum_i \delta(v_i > 0)}`}</Math>
      <p>
        <M>d_i</M> is the pixel distance between predicted and true keypoint <M>i</M>, <M>s^2</M> is the object's area (so the allowed error scales with person size), <M>{String.raw`k_i = 2\sigma_i`}</M> is a per-joint constant (wrists and ankles are harder to place than the nose, so they are more forgiving), and <M>{String.raw`\delta(v_i > 0)`}</M> counts only labeled joints. Example: for a person of area 60 × 200 = 12,000 px², a wrist (<M>{String.raw`k = 0.124`}</M>) that is 10 px off scores <M>{String.raw`\exp(-100 / (2 \cdot 12000 \cdot 0.0154)) = 0.76`}</M>, while a hip (<M>{String.raw`k = 0.214`}</M>) 10 px off scores 0.91. Pose AP then thresholds <Term id="oks">OKS</Term> at 0.50, 0.55, ..., 0.95 exactly as detection AP thresholds IoU.
      </p>
      <Code lang="python" file="oks.py">{OKS_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>K</code> holds the 17 COCO constants <M>{String.raw`k_i = 2\sigma_i`}</M> in keypoint order. The sigmas are the ones COCO uses in its evaluation.</Walk.Step>
        <Walk.Step><code>oks</code> is equation (5): squared distances, the exponential per joint, and a mean over labeled joints only. Here the two wrists are marked unlabeled (<code>vis = 0</code>) and do not count.</Walk.Step>
        <Walk.Step>The loop adds Gaussian noise to the true keypoints. OKS falls from 1.0 to 0.80 at 5 px of noise, 0.62 at 10 px and 0.34 at 20 px, so an OKS threshold of 0.5 tolerates roughly 13 px of error on this person.</Walk.Step>
      </Walk>
      <Code lang="python" file="yolo_pose.py">{YOLO_POSE_PY}</Code>
      <p>
        <strong>Failure modes.</strong> Occlusion (a limb behind the body or furniture), unusual poses (a person lying on the floor, seen from above, sitting in a wheelchair), low resolution, low light and motion blur all produce wrong keypoints, and the network is often confident about them. Use the per-keypoint confidence: drop joints below a threshold instead of drawing them, and require several confident joints before deriving a feature from them. Two cheap upgrades: smooth the 2D track of each keypoint over time (a One Euro or Savitzky-Golay filter removes jitter), and <em>lift</em> to 3D by regressing 3D joint positions from a short sequence of 2D poses, which resolves some depth ambiguities.
      </p>

      <GoesWrong
        title="Keypoints in the wrong units or order"
        symptom="A fall classifier scores well offline, then fires on every lean or never fires on the deployed camera. Nothing crashes, because the input still has the right shape."
        cause={<>Ultralytics returns <code>keypoints.xy</code> in pixels and <code>keypoints.xyn</code> normalized by the image width and height separately, so on a 1920 by 1080 frame a 45 degree lean computed from <code>xyn</code> reads 60.6 degrees, and a pixel limb length shrinks by a third at 1280 by 720. Skeletons also differ: COCO has 17 points starting nose, left eye, right eye, while MediaPipe returns 33 landmarks. A mirror augmentation that flips the image without swapping left and right indices teaches the model a mirrored body.</>}
        fix={<>Pick one representation and build it in a single feature function: pixel coordinates divided by the person's box height for lengths, and angles computed in pixels. Store the keypoint name list next to the model, assert its length, and when you augment by mirroring, swap the left and right indices (Ultralytics calls this <code>flip_idx</code>). Test the feature on one known pose per camera.</>}
      />

      <H3>Temporal action recognition</H3>
      <p>
        Single frames cannot tell a person sitting down from a person falling. <Term id="action-recognition">Action recognition</Term> adds time, and there are two families: <em>appearance clips</em> (feed pixels) and <em>skeleton sequences</em> (feed keypoints).
      </p>
      <p>
        <strong>Clip classification.</strong> I3D inflates 2D convolutions into 3D (a 3 × 3 kernel becomes 3 × 3 × 3) so the network sees motion and appearance together, usually next to an optical-flow stream in the two-stream design. SlowFast runs two pathways on the same clip: a slow pathway at a low frame rate with many channels for semantics, and a fast pathway at a high frame rate with few channels for motion. TSM (temporal shift module) gets temporal modeling almost free: it shifts a fraction of the channels one frame forward and backward in time inside a normal 2D network, so adjacent frames mix at no extra FLOPs, which makes it a good fit for edge devices. <strong>Transformer video models</strong> use spacetime patches, and <strong>VideoMAE</strong> pretrains them by masking a very large fraction of spacetime patches (around 90 percent) and reconstructing them, which scales to unlabeled video.
      </p>
      <p>
        <strong>Skeleton-based recognition.</strong> Run pose estimation (and tracking) per frame, then classify the sequence of keypoints. ST-GCN treats the joints as a graph with spatial edges (bones) and temporal edges (the same joint in the next frame), and applies graph convolutions. A simpler option is to treat the keypoint tracks as a multichannel time series for a temporal convolution or a small transformer. The inputs are tiny: 30 frames of 17 joints with (x, y) is 1,020 numbers, against <M>{String.raw`30 \times 224 \times 224 \times 3 = 4.5`}</M> million pixel values for the same clip. The model is small and fast, appearance (clothing, identity, background) is gone, which helps privacy and robustness, and it is the route used for fall detection in the <Link to="/deep/fall/03-temporal-classifier">temporal classifier</Link> chapter. Its limits are exactly the limits of pose: no pose, no action.
      </p>
      <Code lang="python" file="temporal_conv.py">{TEMPORAL_CONV_PY}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>make_clip</code> builds a synthetic 30-frame sequence of 17 joints on a vertical line. For a fall class the body rotates to horizontal and drops over about 6 frames starting at a random time; noise of 0.03 is added everywhere.</Walk.Step>
        <Walk.Step>The tensor layout is <code>(N, channels, time)</code> with 34 channels (17 joints times x and y), which is what <code>Conv1d</code> expects. Joints are treated as channels, and the convolution slides over time.</Walk.Step>
        <Walk.Step>The network is two 1D convolutions (kernel 5, so a receptive field of 9 frames), a global max over time, and a linear layer. The max over time makes it indifferent to <em>when</em> in the window the fall starts, so it detects the event anywhere in the clip.</Walk.Step>
        <Walk.Step>The task is easy by construction, so accuracy is near-perfect. The point is the plumbing: the shapes, the layout, and a model of about ten thousand parameters. Real data has harder confounders (lying down on purpose, bending to pick something up).</Walk.Step>
      </Walk>
      <p>
        <strong>Windows, strides and latency.</strong> A window of <M>W</M> frames at <M>f</M> FPS covers <M>W/f</M> seconds of context, and the decision cannot come before the window has seen the event. With 30 frames at 30 FPS (1 s) and a stride of 15 frames (0.5 s) you get a decision every half second, with up to 0.5 s of wait for the next window plus compute time. Longer windows see more context and delay decisions. Overlap raises the chance that an event falls fully inside some window, at the cost of more compute. Pose sequences are cheap and private but depend on pose quality. Appearance clips carry richer evidence (objects, scene) and cost much more compute and privacy exposure.
      </p>

      <H3>Real-time video pipelines</H3>
      <p>
        A video system is a chain of stages, and the chain must finish in one frame time. At 30 FPS that is 33.3 ms. Typical stages: decode, resize and normalize, detect, track, pose (per person), classify a window of poses, and post-process or draw. Measure each stage on the target device before you design anything.
      </p>
      <PipelineBudgetFigure />
      <Code lang="python" file="budget.py">{BUDGET_PY}</Code>
      <p>
        The milliseconds are illustrative. What matters is the shape: detection and pose dominate, tracking is almost free, and the sum must stay below the frame budget with headroom for jitter. Pose cost multiplies by the number of people in the frame, so budget for the crowded case, not the average.
      </p>
      <h4>Tricks that buy back time</h4>
      <ul>
        <li><strong>Detect every N frames</strong> and let the Kalman filter coast in between (the tracker costs 0.3 ms per coasting frame in the script). This works as long as objects move little between detections. The worst-case frame is the one with a detection, so size your queue for it.</li>
        <li><strong>Batch across streams.</strong> One batch of 8 frames from 8 cameras uses a GPU much better than eight batches of 1.</li>
        <li><strong>Lower the resolution for far subjects</strong> or run a second, cropped detector pass only on regions of interest.</li>
        <li><strong>Skip static frames</strong> with a cheap frame difference or motion check and run the full pipeline only when something changes.</li>
      </ul>
      <h4>Engineering for stability</h4>
      <p>
        Decode with hardware (NVDEC through GStreamer or DeepStream, or the platform's video API) so the CPU is not the bottleneck. Connect stages with bounded queues and threads, and decide what happens under load: drop the oldest frame, never grow the queue, since latency that grows without bound is worse than a skipped frame. Carry the capture timestamp with every frame through the pipeline, because tracker velocity and the windowed classifier assume uniform spacing, and dropped frames silently break that. Export and edge runtimes are covered in <Link to="/course/11-shipping-vision">module 11</Link>.
      </p>
      <GoesWrong
        title="Dropped frames read as faster motion"
        symptom="A person walking at a steady 5 px per frame suddenly has a velocity of 15 px per frame after a stall, and the Kalman prediction overshoots the box, so the IoU gate rejects the real detection and the ID breaks."
        cause={<>The tracker used the frame index as time. When the stream drops two frames, one index step covers three frame intervals, so the velocity computed from the index is 3 times too high. Windows counted in frames (30 frames as one second) also stretch.</>}
        fix={<>Stamp every frame at capture, and build the transition matrix with the real <M>{String.raw`\Delta t`}</M> between stamps. Cut windows by time, not by count, and log the number of dropped frames per minute so a stalling camera shows up as a metric.</>}
      />
      <GoesWrong
        title="Frame rate too low for the IoU gate"
        symptom="IDs break on fast movers whatever tracker you pick, and the trouble grows when you lower the frame rate to save compute."
        cause={<>A gate of IoU 0.2 assumes consecutive boxes still overlap. A 1.5 m/s walker at 5 FPS moves 30 cm per frame, about a body width in a close shot, so the new box does not touch the old prediction.</>}
        fix={<>Lower the <em>detection</em> rate and keep the tracking rate, with the Kalman filter coasting in between. Check that the displacement per frame stays under about half a box width.</>}
      />

      <Note kind="key" label="In practice">
        <ul>
          <li>Turn keypoints into one documented feature (units, order, confidence cut-off) and test it per camera before training a classifier on it.</li>
          <li>Budget for the worst frame, carry capture timestamps, and lower the detection rate before the tracking rate.</li>
        </ul>
      </Note>

      <TryIt>
        <li>In <code>oks.py</code>, shrink <code>area</code> to a quarter. At 5 px of noise, how does OKS change, and why does the same pixel error hurt a small person more?</li>
        <li>In <code>budget.py</code>, double the number of people from 3 to 6 and add a 4 ms classifier stage. Which stage grows, does the frame still fit in 33.3 ms, and which trick from this lesson would you use first?</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Ultralytics pose estimation', href: 'https://docs.ultralytics.com/tasks/pose/', why: 'the output format of YOLO pose models (pixel and normalized keypoints, per-keypoint confidence) that the feature functions in this lesson rely on.' },
        ]}
      />

      <Checks>
        <Check q="You track a person lying on the floor and the pose model returns low-confidence keypoints. List two signals you would still use for fall detection, and say what they depend on.">
          <p>First, the track box itself: its aspect ratio flips from tall to wide, and its center drops and stays low. This depends on the detector still finding a person in a lying pose (train or fine-tune with such poses) and on the tracker keeping the ID. Second, motion: optical flow or box velocity shows a rapid downward movement followed by stillness for several seconds, which depends on a stable camera (or motion compensation) and a sufficient frame rate. Other options are the time since the last upright detection and the head or hip height from the few keypoints that are confident. Combine them with the confidence of each signal so that weak pose evidence lowers, not decides, the alarm.</p>
        </Check>
        <Check q="A pipeline takes 26 ms per frame at 30 FPS, of which the 9 ms detector runs every second frame. What are the average and worst-case frame times, and what does the worst case mean for the queue?">
          <p>Skipping the detector on half the frames saves <M>{String.raw`9 / 2 = 4.5`}</M> ms on average, and the coasting frame adds about 0.15 ms, so the average is near 21.6 ms (46 FPS at most). The worst case is still the full 26 ms frame (a detection frame), which is under the 33.3 ms budget. The queue must be sized and the drop policy set for that worst case, not the average: if the full frame were over budget, two detection frames in a row would not recover, and latency would grow. Averages hide the frames that cause drops.</p>
        </Check>
        <Check q="A fall classifier takes a window of 30 frames, trained on 30 FPS video, with a stride of 15. The camera is replaced by one running at 15 FPS and the same code is used. What changes in context length and decision rate, and what could go wrong with accuracy?">
          <p>The window still holds 30 frames but now spans 2 s instead of 1 s, and the stride of 15 frames is 1 s instead of 0.5 s, so you get one decision per second and wait up to a second for the next window. Accuracy can drop because the model learned that a fall takes about 6 frames (0.2 s) and now it takes 3 frames, so the motion looks twice as fast, and a window now holds twice as much unrelated context. The fix is to define windows and strides in seconds, resample the keypoint tracks to the training frame rate, and test on footage from the new camera.</p>
        </Check>
      </Checks>
    </div>
  )
}
