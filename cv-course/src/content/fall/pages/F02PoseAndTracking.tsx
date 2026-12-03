import { Link } from 'react-router-dom'
import { Check, Checks, Code, Fig, FurtherReading, GoesWrong, H3, M, Math, Note, Refresher, Table, Term, TryIt, Walk } from '../../../components'
import { SkeletonTimeline } from '../widgets/SkeletonTimeline'
import '../fall.css'

// One Euro smoothing factor as a function of keypoint speed: min_cutoff 1 Hz, beta 0.02 per px/s, 20 fps.
const alphaOf = (speed: number) => {
  const fc = 1 + 0.02 * speed
  const tau = 1 / (2 * 3.14159265 * fc)
  return 1 / (1 + tau * 20)
}
const speeds = Array.from({ length: 41 }, (_, i) => i * 12.5)
const alphaPath = speeds.map((v, i) => `${i ? 'L' : 'M'}${(50 + (v / 500) * 540).toFixed(1)},${(150 - ((alphaOf(v) - 0.2) / 0.65) * 110).toFixed(1)}`).join(' ')

const STATES: { name: string; x: number; y: number }[] = [
  { name: 'tentative', x: 20, y: 70 },
  { name: 'confirmed', x: 190, y: 70 },
  { name: 'lost', x: 360, y: 70 },
  { name: 'removed', x: 530, y: 70 },
]

export default function F02PoseAndTracking() {
  return (
    <div className="fall">
      <Refresher>
        <p>
          This chapter builds on the detectors and non-maximum suppression of <Link to="/course/05-1-how-detectors-work#non-maximum-suppression">lesson 05.1</Link>, the tracking-by-detection loop and ByteTrack of <Link to="/course/07-1-motion-and-tracking#sort-deepsort-and-bytetrack">lesson 07.1</Link>, and top-down pose estimation from <Link to="/course/07-2-pose-and-action#human-pose-estimation">lesson 07.2</Link>. From the fall study, it uses the event definition and metrics of <Link to="/deep/fall/01-problem-and-metrics#event-level-versus-frame-level-metrics">chapter 01</Link>.
        </p>
      </Refresher>
      <p>
        The perception front end turns video into one clean pose sequence per person. Everything downstream, from the rules in <Link to="/deep/fall/03-temporal-classifier">chapter 03</Link> to the alert logic in chapter 04, assumes that sequence is stable. This chapter is where most real-world error is introduced, so it is where most of your measurement effort should go.
      </p>

      <H3>Person detection in homes</H3>
      <p>
        Use a small detector from the YOLO family (see <Link to="/course/05-1-how-detectors-work#from-two-stage-to-one-stage">lesson 05.1</Link>) as the first stage, fine-tuned on indoor scenes. A detector in a home faces conditions that general datasets under-represent:
      </p>
      <Table label="Hard cases for indoor person detection">
        <thead>
          <tr><th>Case</th><th>What goes wrong</th><th>What to do</th></tr>
        </thead>
        <tbody>
          <tr><td>Night and infrared images</td><td>Grayscale, flat contrast, no color cues</td><td>Include IR frames in training and validation. Augment RGB frames to grayscale.</td></tr>
          <tr><td>Fisheye or wide lenses</td><td>Bent bodies, people small at the edge</td><td>Calibrate and undistort, or train on distorted images (<Link to="/course/01-1-the-camera-model#lens-distortion">lesson 01.1</Link>).</td></tr>
          <tr><td>Lying or curled on a sofa or the floor</td><td>Rare in detection data, so confidence is low exactly during and after a fall</td><td>Add lying poses to training. Evaluate recall on lying people separately.</td></tr>
          <tr><td>Partial bodies at frame edges, behind furniture</td><td>Boxes cut off or merged with the furniture</td><td>Allow truncated boxes in labels. Keep the tracker alive through gaps.</td></tr>
          <tr><td>Pets, coat racks, mannequins, TV screens</td><td>False person detections that create phantom tracks</td><td>Label them as hard negatives. A phantom that is still on the floor looks like a fall.</td></tr>
        </tbody>
      </Table>
      <p>
        Recall matters most at this stage because a missed detection is a missed fall. Choose a low detection threshold (for example 0.25) and let the tracker, the pose confidences and the temporal model filter noise. The failure to watch is correlated: a detector that is weak on lying people loses the target exactly when the person is on the floor. If the person is detected in only 60% of frames after impact, a 2-of-4 confirmation window still works but a 4-of-4 window almost never fires. Measure detection recall conditioned on posture, not on average.
      </p>
      <p>
        Ultralytics bundles detection, tracking and pose in one call. The snippet below (not run here, it needs weights and a video) returns per-track keypoints. The weights file <code>yolo11n-pose.pt</code> is one of the Ultralytics pose checkpoints, and other pose checkpoints work the same way.
      </p>
      <Code lang="python" file="pose_ultra.py">{String.raw`
# needs: pip install ultralytics   (downloads yolo11n-pose.pt on first run; any Ultralytics pose checkpoint works)
# Tracked pose for one video: boxes, track ids and 17 COCO keypoints per person per frame.
import numpy as np
from ultralytics import YOLO

model = YOLO("yolo11n-pose.pt")
tracks = {}                                         # track id -> list of (17, 3) arrays: x, y, confidence
for r in model.track(source="room.mp4", stream=True, persist=True, tracker="bytetrack.yaml", conf=0.25, verbose=False):
    if r.boxes.id is None:                          # nobody tracked in this frame
        continue
    ids = r.boxes.id.int().cpu().tolist()
    xy = r.keypoints.xy.cpu().numpy()               # (n_people, 17, 2) pixels
    cf = r.keypoints.conf.cpu().numpy()             # (n_people, 17)
    for i, tid in enumerate(ids):
        tracks.setdefault(tid, []).append(np.concatenate([xy[i], cf[i][:, None]], 1))
print({tid: len(seq) for tid, seq in tracks.items()})
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>model.track(..., persist=True, tracker="bytetrack.yaml")</code> runs the detector, the ByteTrack association and the pose head on each frame. <code>persist=True</code> keeps the tracker state between frames of the same stream, and it should be set only for consecutive frames of one stream.</Walk.Step>
        <Walk.Step><code>conf=0.25</code> lowers the detection threshold on purpose. ByteTrack uses low-score boxes to keep existing tracks alive, so you want them.</Walk.Step>
        <Walk.Step><code>r.boxes.id</code> is <code>None</code> when nothing is tracked in a frame. The tracker's ids are what let you collect one sequence per person.</Walk.Step>
        <Walk.Step><code>r.keypoints.xy</code> is an array of shape (people, 17, 2) in pixels and <code>r.keypoints.conf</code> has shape (people, 17). Store both. The classifier will use the confidences.</Walk.Step>
      </Walk>

      <H3>Tracking through occlusion</H3>
      <p>
        Detection gives boxes per frame. A fall classifier needs a pose <em>sequence</em> per person, which requires associating boxes across frames. The standard <Term id="tracking-by-detection">tracking-by-detection</Term> recipe (<Link to="/course/07-1-motion-and-tracking#sort-deepsort-and-bytetrack">lesson 07.1</Link>) predicts each track's box with a motion model, matches predictions to new boxes by IoU with the Hungarian algorithm and updates. <Term id="bytetrack">ByteTrack</Term> adds one idea that suits this problem: after matching high-score boxes, it matches the leftover tracks to <em>low-score</em> boxes. A person half hidden behind a sofa produces a weak detection, and the second pass uses it to keep the identity instead of dropping the track.
      </p>
      <Fig
        wide
        caption={
          <>
            <strong>Track state machine.</strong> A new box starts a tentative track that is confirmed after a few hits. If the match fails, the track is lost but remembered. It returns to confirmed on a re-association, or it is removed after a time budget.
          </>
        }
      >
        <svg viewBox="0 0 640 170" role="img" aria-label="Four states in a row: tentative, confirmed, lost and removed. Arrows: tentative to confirmed after 3 hits, confirmed to lost on a miss, lost back to confirmed on a rematch, lost to removed after the time budget. Tentative is removed after 2 misses.">
          <defs>
            <marker id="f2a1" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah" d="M0,0 L10,5 L0,10 z" /></marker>
            <marker id="f2a2" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah-heat" d="M0,0 L10,5 L0,10 z" /></marker>
          </defs>
          {STATES.map((s, i) => (
            <g key={s.name}>
              <rect className={i === 1 ? 's-acc' : i === 3 ? 's-mute' : 's-box'} x={s.x} y={s.y} width={90} height={36} rx={6} />
              <text className="t mid" x={s.x + 45} y={s.y + 22}>{s.name}</text>
            </g>
          ))}
          <line className="s-line" x1={110} y1={82} x2={188} y2={82} markerEnd="url(#f2a1)" />
          <text className="t t-s mid" x={150} y={72}>3 hits</text>
          <line className="s-line" x1={280} y1={82} x2={358} y2={82} markerEnd="url(#f2a1)" />
          <text className="t t-s mid" x={320} y={72}>no match</text>
          <line className="s-line" x1={450} y1={82} x2={528} y2={82} markerEnd="url(#f2a1)" />
          <text className="t t-s mid" x={490} y={72}>time budget</text>
          <path className="s-lineacc" d="M385,106 C385,146 255,146 255,108" fill="none" markerEnd="url(#f2a1)" />
          <text className="t t-s mid" x={320} y={152}>re-associated</text>
          <path className="s-lineheat" d="M65,70 C65,24 575,24 575,68" fill="none" markerEnd="url(#f2a2)" />
          <text className="t t-s mid t-heat" x={320} y={34}>tentative: 2 misses, removed</text>
        </svg>
      </Fig>
      <p>
        Occlusion by furniture is the main real failure. The policy is to keep a lost track alive for a time budget and to predict its position meanwhile. A budget of 2 s is 40 frames at 20 fps. Longer budgets recover more identities but also glue a returning person to the wrong ghost track. Here is a small but complete two-pass tracker so you can see the mechanism and the states:
      </p>
      <Code lang="python" file="tracks.py">{String.raw`
import numpy as np
from scipy.optimize import linear_sum_assignment

def iou(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    inter = max(0.0, w) * max(0.0, h)
    return inter / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter + 1e-9)

class Track:
    """States: tentative -> confirmed -> lost -> removed. A lost track keeps its last box and a decaying velocity."""
    def __init__(self, tid, box):
        self.id, self.box, self.vel = tid, np.array(box, float), np.zeros(4)
        self.state, self.hits, self.misses = "tentative", 1, 0

    def predict(self):
        return self.box + self.vel * self.misses

    def update(self, box, confirm=3):
        box = np.asarray(box, float)
        self.vel = 0.7 * self.vel + 0.3 * (box - self.box) / (self.misses + 1)
        self.box, self.hits, self.misses = box, self.hits + 1, 0
        if self.hits >= confirm or self.state == "lost":
            self.state = "confirmed"

    def miss(self, max_lost=40):
        self.misses += 1
        self.vel *= 0.9
        if self.state == "tentative" and self.misses > 2:
            self.state = "removed"
        elif self.state == "confirmed":
            self.state = "lost"
        if self.misses > max_lost:
            self.state = "removed"

def associate(tracks, boxes, thr=0.3):
    if not tracks or not len(boxes):
        return [], list(range(len(tracks))), list(range(len(boxes)))
    cost = np.array([[1 - iou(t.predict(), b) for b in boxes] for t in tracks])
    rows, cols = linear_sum_assignment(cost)
    ok = [(r, c) for r, c in zip(rows, cols) if cost[r, c] <= 1 - thr]
    return ok, [i for i in range(len(tracks)) if i not in {r for r, _ in ok}], [j for j in range(len(boxes)) if j not in {c for _, c in ok}]

def step(tracks, dets, scores, next_id, hi=0.5, lo=0.1):
    """ByteTrack-style two-pass association: high-score boxes first, then low-score boxes rescue unmatched tracks."""
    dets, scores = np.asarray(dets, float).reshape(-1, 4), np.asarray(scores, float)
    high, low = dets[scores >= hi], dets[(scores >= lo) & (scores < hi)]
    m1, ut, ub = associate(tracks, high)
    for r, c in m1:
        tracks[r].update(high[c])
    rest = [tracks[i] for i in ut]
    m2, ut2, _ = associate(rest, low)                       # low-score boxes never start tracks
    for r, c in m2:
        rest[r].update(low[c])
    for i in ut2:
        rest[i].miss()
    for j in ub:                                            # unmatched high-score boxes start tentative tracks
        tracks.append(Track(next_id, high[j]))
        next_id += 1
    return [t for t in tracks if t.state != "removed"], next_id

# A person walks right for 30 frames, stands behind a sofa for 25 frames (no or weak detections), then is seen again.
tracks, nid, log = [], 0, []
for f in range(70):
    x = 100 + 4 * min(f, 30)
    box = [x, 50, x + 60, 170]
    if f < 30 or f >= 55:
        tracks, nid = step(tracks, [box], [0.9], nid)
    elif f < 40:
        tracks, nid = step(tracks, [box], [0.25], nid)       # sofa hides most of the body: weak detection
    else:
        tracks, nid = step(tracks, [], [], nid)              # nothing at all
    log.append((f, [(t.id, t.state) for t in tracks]))
for f in (0, 2, 29, 35, 45, 54, 55, 56, 69):
    print(f, log[f][1])
print("track ids ever created:", nid)
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>Track.predict</code> extrapolates the last box by its velocity times the number of missed frames. <code>miss</code> multiplies the velocity by 0.9 each time so a lost track drifts to a stop instead of flying away.</Walk.Step>
        <Walk.Step><code>associate</code> builds a cost matrix of <M>{String.raw`1 - \text{IoU}`}</M> between predicted boxes and detections and solves it with <code>linear_sum_assignment</code>. Pairs with IoU below the threshold are rejected.</Walk.Step>
        <Walk.Step>In <code>step</code> the first pass uses boxes with score at least 0.5. The second pass uses only boxes with score between 0.1 and 0.5 and may only update existing tracks. Low-score boxes never start tracks, which prevents phantom tracks from noise.</Walk.Step>
        <Walk.Step>The demo walks a person in, hides most of the body for 10 frames (score 0.25), then shows nothing for 15 frames. The output shows the track going lost and back to confirmed with the same id, and that only one id is ever created.</Walk.Step>
      </Walk>
      <GoesWrong
        title="A carer walks past and the track ID switches"
        symptom={<>An alert names the wrong person, or a fall is cut into two short tracks that each look too brief to classify. A resident's pose sequence also contains a sudden teleport that the classifier reads as a fast hip drop.</>}
        cause={<>When two boxes cross or overlap, IoU matching can hand the resident's identity to the carer (or the reverse) for a few frames. The pose history of one person is then glued to another person's pose, or a new id starts with no past.</>}
        fix={<>Add an appearance embedding (BoT-SORT style) to the association cost. Reset the classifier history whenever a track starts or its box jumps by more than a threshold in one frame, and treat an id change as a gap in the alert logic, not as evidence. Count id switches on your own crossing clips.</>}
      />

      <H3>Pose per track</H3>
      <p>
        With a stable track you can estimate pose by <em><Term id="top-down-pose">top-down</Term></em> inference: crop the tracked box, resize to the pose model's fixed input, and predict 17 COCO keypoints with a confidence for each. RTMPose, ViTPose, HRNet and the YOLO pose models all output this layout. A bottom-up model finds all joints and then groups them, which costs less when many people are present but is rarely the right choice for a home with one to three residents.
      </p>
      <Table label="The COCO-17 layout and how fall features use it">
        <thead>
          <tr><th>Index</th><th>Keypoints</th><th>Used for</th></tr>
        </thead>
        <tbody>
          <tr><td className="num">0 to 4</td><td>nose, eyes, ears</td><td>Head position and body height (nose to ankles)</td></tr>
          <tr><td className="num">5, 6</td><td>shoulders</td><td>Torso angle (with the hips)</td></tr>
          <tr><td className="num">7 to 10</td><td>elbows, wrists</td><td>Bounding box extent, arm-reach cues</td></tr>
          <tr><td className="num">11, 12</td><td>hips</td><td>Hip height and its velocity, the main fall signal</td></tr>
          <tr><td className="num">13 to 16</td><td>knees, ankles</td><td>Body height, floor contact, sitting versus lying</td></tr>
        </tbody>
      </Table>
      <p>
        Choose the pose model by speed and by accuracy on <em>lying and curled poses</em>, which are rare in the standard training data. A model that returns confident but wrong keypoints for a person on the floor is worse than one that returns low confidences, because the classifier can use a low confidence. Evaluate keypoint error on a small set of lying and sitting frames from your target rooms, then fine-tune if needed. One sequence per track, not one per frame, is what the next chapter consumes.
      </p>

      <H3>Smoothing and missing keypoints</H3>
      <p>
        Pose models are accurate to a few pixels, and that error is independent frame to frame. A fall feature is a derivative, and derivatives amplify noise. Suppose the hip keypoint jitters by 1.5 px (one standard deviation) and the person is 190 px tall. A central difference at 20 fps has standard deviation <M>{String.raw`\sqrt{2}\,\sigma \cdot 20 / 2 \approx 21`}</M> px/s, which is 0.11 body heights per second. A fall threshold of 0.8 body heights per second is well above that, but the same jitter is twice as large at twice the distance, and several keypoints entering a feature at once make it worse. Smooth before you differentiate.
      </p>
      <p>
        A fixed-cutoff filter has a lag problem: strong <Term id="keypoint-smoothing">smoothing</Term> removes jitter but also delays a real fall. The One Euro filter adapts. It low-pass filters the signal and also filters its derivative, then sets the cutoff from the speed:
      </p>
      <Math>{String.raw`f_c = f_\text{min} + \beta\,|\dot{\hat{x}}|, \qquad \tau = \frac{1}{2\pi f_c}, \qquad \alpha = \frac{1}{1 + \tau / T_e}, \qquad \hat{x}_t = \alpha\,x_t + (1-\alpha)\,\hat{x}_{t-1}`}</Math>
      <p>
        Take <M>{String.raw`f_\text{min} = 1`}</M> Hz, <M>{String.raw`\beta = 0.02`}</M> per px/s and <M>{String.raw`T_e = 0.05`}</M> s (20 fps). A still keypoint has <M>{String.raw`\tau = 0.159`}</M> s, so <M>{String.raw`\alpha = 1/(1 + 3.18) = 0.24`}</M>: heavy smoothing. A hip falling at 285 px/s (1.5 body heights per second) has <M>{String.raw`f_c = 1 + 0.02 \times 285 = 6.7`}</M> Hz, <M>{String.raw`\tau = 0.024`}</M> s and <M>{String.raw`\alpha = 0.68`}</M>: the filter nearly follows the measurement. That is the whole trick.
      </p>
      <Fig
        caption={
          <>
            <strong>The smoothing factor adapts to speed.</strong> Slow keypoints get <M>{String.raw`\alpha \approx 0.24`}</M>, which removes jitter. At fall speed <M>{String.raw`\alpha`}</M> rises toward 0.7 to 0.8, so the output follows the motion with little lag. An EMA has one fixed <M>{String.raw`\alpha`}</M> for both cases.
          </>
        }
      >
        <svg viewBox="0 0 640 190" role="img" aria-label="Plot of the One Euro smoothing factor alpha against keypoint speed in pixels per second from 0 to 500. The curve rises from about 0.24 at rest to about 0.78 at 500 pixels per second. A dashed horizontal line at 0.3 shows a fixed EMA.">
          <rect className="s-panel" x={50} y={40} width={540} height={110} />
          <path className="s-lineacc" d={alphaPath} />
          <line className="s-line s-dash" x1={50} x2={590} y1={150 - ((0.3 - 0.2) / 0.65) * 110} y2={150 - ((0.3 - 0.2) / 0.65) * 110} />
          <text className="t t-s" x={56} y={150 - ((0.3 - 0.2) / 0.65) * 110 - 6}>EMA, alpha 0.3</text>
          <text className="t t-s" x={56} y={170}>0 px/s</text>
          <text className="t t-s end" x={590} y={170}>500 px/s</text>
          <text className="t t-s mid" x={320} y={170}>keypoint speed</text>
          <text className="t t-s" x={56} y={34}>One Euro alpha</text>
          <circle className="s-heatf" cx={50 + (285 / 500) * 540} cy={150 - ((alphaOf(285) - 0.2) / 0.65) * 110} r={4.5} />
          <text className="t t-s t-heat" x={50 + (285 / 500) * 540 - 6} y={150 - ((alphaOf(285) - 0.2) / 0.65) * 110 + 18} style={{ textAnchor: 'end' }}>fall speed, alpha 0.68</text>
        </svg>
      </Fig>
      <p>
        <strong>Missing keypoints</strong> need a policy, not a silent fill. Keypoints with confidence below about 0.3 should be masked. Interpolate over short gaps (a few frames), leave long gaps empty, and give the classifier the confidence so it can discount what was filled. Finally, <strong>normalize</strong> so features do not depend on the camera: express keypoints relative to the hip centre and divide by a body scale, <M>{String.raw`\hat{p}_k = (p_k - p_\text{hip}) / L`}</M>, where <M>L</M> is the torso length or the standing body height of this track.
      </p>
      <GoesWrong
        title="Low-confidence keypoints filled with zeros"
        symptom={<>The torso angle jumps to about 45 degrees (or the box aspect ratio explodes) for a few frames whenever a shoulder drops out, and the rule or model reads it as a body tilting.</>}
        cause={<>A missing keypoint often arrives as <code>(0, 0)</code>, the top-left image corner. Feeding it to the feature code pulls the shoulder line, the box and the velocity toward that corner. Example: shoulders at (320, 200) and hips at (320, 300) give 0 degrees. With both shoulders zero-filled the angle is 46.8 degrees.</>}
        fix={<>Mask keypoints below a confidence threshold, interpolate short gaps, leave long gaps as NaN and skip features that need them, and pass the confidences to the model. Normalize after masking, never before.</>}
      />
      <Code lang="python" file="one_euro.py">{String.raw`
import numpy as np

class OneEuro:
    """One Euro filter (Casiez, Roussel, Vogel 2012) for one scalar stream."""
    def __init__(self, fps, min_cutoff=1.0, beta=0.02, d_cutoff=1.0):
        self.fps, self.min_cutoff, self.beta, self.d_cutoff = fps, min_cutoff, beta, d_cutoff
        self.x = None
        self.dx = 0.0

    def _alpha(self, cutoff):
        tau = 1.0 / (2 * np.pi * cutoff)
        return 1.0 / (1.0 + tau * self.fps)

    def __call__(self, x):
        if self.x is None:
            self.x = x
            return x
        dx = (x - self.x) * self.fps
        a_d = self._alpha(self.d_cutoff)
        self.dx = a_d * dx + (1 - a_d) * self.dx
        cutoff = self.min_cutoff + self.beta * abs(self.dx)   # fast motion -> higher cutoff -> less lag
        a = self._alpha(cutoff)
        self.x = a * x + (1 - a) * self.x
        return self.x

def fill_gaps(track, conf, thr=0.3, max_gap=10):
    """track: (T, 2) one keypoint, conf: (T,). Interpolate gaps up to max_gap frames; longer gaps stay NaN."""
    out = track.copy()
    bad = conf < thr
    out[bad] = np.nan
    idx = np.arange(len(track))
    good = ~bad
    for d in range(2):
        out[:, d] = np.interp(idx, idx[good], track[good, d])
    run = 0
    for i in range(len(bad)):                              # re-mask gaps that were too long to trust
        run = run + 1 if bad[i] else 0
        if run > max_gap:
            out[i - run + 1:i + 1] = np.nan
    return out

def normalize(kp, hip=(11, 12), sho=(5, 6)):
    """kp: (T, 17, 2) pixels -> hip-centred, divided by torso length, so features ignore camera distance."""
    hipc = kp[:, list(hip)].mean(1, keepdims=True)
    torso = np.linalg.norm(kp[:, list(sho)].mean(1) - hipc[:, 0], axis=1).mean()
    return (kp - hipc) / torso, hipc[:, 0], torso

# Synthetic still person: 60 frames at 20 fps, a 1.5 px jitter, and a hip that drops 60 px in 0.5 s at frame 30
rng = np.random.default_rng(1)
T, fps = 60, 20
true = np.full(T, 100.0)
true[30:40] -= np.linspace(0, 60, 10)
true[40:] = 40.0
obs = true + rng.normal(0, 1.5, T)
f = OneEuro(fps)
one = np.array([f(v) for v in obs])
ema = np.zeros(T)
ema[0] = obs[0]
for i in range(1, T):
    ema[i] = 0.3 * obs[i] + 0.7 * ema[i - 1]

vel = lambda y: np.gradient(y) * fps                           # px/s
quiet = slice(0, 28)
print("velocity std while still (px/s): raw %.1f  EMA %.1f  OneEuro %.1f" % (vel(obs)[quiet].std(), vel(ema)[quiet].std(), vel(one)[quiet].std()))
lag = lambda y: int(np.argmax(y < 70)) - int(np.argmax(true < 70))
print("frames late at the 70 px crossing: EMA %d  OneEuro %d" % (lag(ema), lag(one)))

conf = np.ones(T)
conf[20:24] = 0.0                                              # a 4-frame dropout
xy = np.stack([np.arange(T) * 2.0, obs], 1)
filled = fill_gaps(xy, conf)
print("filled gap x:", filled[19:25, 0])
`}</Code>
      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>OneEuro.__call__</code> first estimates the derivative <code>dx</code> and low-passes it with a fixed 1 Hz cutoff. That smoothed speed sets the cutoff for the value filter. <code>beta</code> is in 1 over the units of the signal, here 1 over px/s, so it must be retuned if you filter in body heights instead of pixels.</Walk.Step>
        <Walk.Step>The demo signal is a still hip with 1.5 px noise, then a 60 px drop in 0.5 s. The velocity standard deviation while still drops from 20.5 px/s (raw) to 5.5 (One Euro) and 5.9 (EMA with 0.3). The two filters smooth the still part about equally.</Walk.Step>
        <Walk.Step>The difference shows at the fall: the One Euro output crosses the 70 px line 1 frame late, the EMA 2 frames late. At 20 fps that is 50 ms against 100 ms, and with a heavier EMA the gap grows quickly.</Walk.Step>
        <Walk.Step><code>fill_gaps</code> interpolates keypoints whose confidence is under the threshold and then re-masks gaps longer than <code>max_gap</code> frames, so a keypoint that has been missing for a second stays missing. <code>normalize</code> returns the hip trajectory and the scale, because the hip height still matters as a feature after you removed it from the pose.</Walk.Step>
      </Walk>

      <H3>Lying down is not falling</H3>
      <p>
        A lying pose is normal life: sleeping, stretching, exercise, playing with a pet. The pose at a single instant cannot decide whether a person has fallen. Three groups of evidence separate the cases:
      </p>
      <ul>
        <li><strong>Motion before the lying pose.</strong> A fall has a fast hip descent of roughly 1 body height per second or more. Lying down on purpose is slower, and a sit-then-lie sequence descends in two gentle stages.</li>
        <li><strong>Location.</strong> A hip height of 0.35 body heights in a room where a sofa is marked in the <Term id="zone-map">zone map</Term> is a very different statement from the same posture at 0.2 on open floor. Falls into a bed or sofa zone use a different rule.</li>
        <li><strong>What happens after.</strong> Getting up within seconds cancels a fall. Staying exactly where you are, completely still, increases suspicion. The inactivity logic of <Link to="/deep/fall/03-temporal-classifier">chapter 03</Link> uses this.</li>
      </ul>
      <p>
        The widget below makes the contrast visible. It draws a synthetic COCO-17 skeleton generated from a small articulated model with seeded keypoint noise and a few missing keypoints. The first sequence walks, stumbles, falls and lies still. The second walks, sits on a sofa and lies down. Both end with a horizontal torso. Scrub the slider, press Play, and compare the four curves under the skeleton. Then switch the filter on and off.
      </p>
      <SkeletonTimeline />
      <p>What to look for, using the default seeds:</p>
      <ul>
        <li>In the fall sequence the raw hip velocity reaches about -1.7 body heights per second. In the sofa sequence the most negative value is about -0.45. Both end with a torso angle of 80 degrees or more and a bounding box wider than tall (aspect about 3.7 versus 2.7), so <em>pose alone</em> cannot separate them. Velocity and hip height can.</li>
        <li>The final hip height is about 0.2 for the fall and 0.35 for the sofa. The dashed line at 0.3 marks the rule's height threshold. This is the zone-and-height signal, but a person who falls onto a sofa cushion would also read 0.35, which is why the sofa zone must be a labelled region and not just a height.</li>
        <li>With the One Euro filter the jitter on the velocity curve drops by about three times (standard deviation 0.10 to 0.03 body heights per second while walking), and the fall peak stays at about -1.6. The EMA gives the same jitter reduction but flattens the peak to about -1.0, so a velocity threshold tuned on raw data will not transfer to an EMA-smoothed stream. Smoothing is not free: the rule fires at 2.35 s on raw data, 2.7 s with One Euro and 2.75 s with EMA, because the torso angle and hip height also lag. Put that delay in the latency budget.</li>
        <li>The dashed skeleton lines and hollow circles are keypoints that the model did not return. The ankles disappear around impact in the fall sequence, which is common because the body occludes them.</li>
      </ul>
      <Note>
        <p>Scene context is cheap and strong. Keep a per-room <em>zone map</em> that marks beds, sofas and floor areas, and give the classifier the zone of the hip as a feature. Zone maps are part of the installation record from <Link to="/deep/fall/01-problem-and-metrics">chapter 01</Link>.</p>
      </Note>

      <Note kind="key" label="In practice">
        <ul>
          <li>Set the detection threshold low and let the tracker and pose confidences filter. Measure detection recall on lying people separately.</li>
          <li>Give every lost track a time budget, and reset downstream history on new ids and box jumps.</li>
          <li>Smooth before you differentiate, with a speed-adaptive filter, and put the added delay in the latency budget.</li>
          <li>Never decide from posture alone: combine hip velocity, zone and what happens next.</li>
        </ul>
      </Note>
      <FurtherReading
        items={[
          { title: 'ByteTrack: Multi-Object Tracking by Associating Every Detection Box (Zhang et al.)', href: 'https://arxiv.org/abs/2110.06864', why: 'The two-pass association with low-score boxes used here.' },
          { title: 'The 1 Euro Filter (Casiez, Roussel, Vogel)', href: 'https://gery.casiez.net/1euro/', why: 'Short explanation, tuning guidance and code for the adaptive filter.' },
        ]}
      />

      <Checks>
        <Check q="A track is lost for two seconds behind a sofa, then reappears. What does the tracker do, and what can go wrong for the downstream fall classifier?">
          <p>The track becomes lost, keeps its last box and a decaying velocity, and is matched again when a box overlaps its predicted position (IoU above the threshold). A 2 s budget is 40 frames at 20 fps. Failure modes: if the person moved while hidden, IoU is too low, a new id starts and the pose history is cut, so the classifier sees a track with no past. If the old ghost track is glued to a different person, the pose sequence contains a jump that looks like a fast drop. Reset the classifier history on track starts and box jumps, and let the alert logic treat an id change as a gap, not as evidence.</p>
        </Check>
        <Check q="Why does raw keypoint jitter produce false falls, and how does a One Euro filter reduce that without adding much lag?">
          <p>Fall features use the velocity of the hip, and differentiating amplifies noise by about <M>{String.raw`\sqrt{2}\cdot f_s`}</M>. A 1.5 px jitter on a 190 px body at 20 fps gives about 0.11 body heights per second, and at twice the distance or with a bigger error it approaches a threshold. The One Euro filter sets the cutoff from the measured speed. At rest <M>{String.raw`\alpha \approx 0.24`}</M> averages jitter away, and at fall speed <M>{String.raw`\alpha`}</M> is near 0.7, so the filtered position tracks the real motion. An EMA with a single <M>{String.raw`\alpha`}</M> has to choose between jitter and lag.</p>
        </Check>
        <Check q="List three signals that separate a person lying on a bed from a person who has fallen on the floor.">
          <p>First, the location: the hip is inside the bed zone of the zone map, and the hip height is that of the mattress surface (about 0.3 to 0.4 body heights) instead of near the floor. Second, the preceding motion: a slow descent through sitting, with a peak hip velocity of about -0.4 body heights per second, instead of a drop of 1 or more. Third, the time course: a bed occupant is still and stays so, or turns over slowly, while a person who has fallen may move erratically at first and then not get up. Context such as time of day and a lights-off signal also help.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>In the widget, select the fall sequence, switch smoothing on and scrub through frames 40 to 60. Note the frame where the velocity curve reaches its minimum and the frame where the rule fires, then repeat with EMA.</li>
        <li>In <code>one_euro.py</code>, set <code>beta</code> to 0 and see that the filter becomes a fixed low-pass with a lag. Then set <code>min_cutoff</code> to 3 and watch the jitter increase.</li>
        <li>In <code>tracks.py</code>, lower <code>max_lost</code> to 10 and extend the occlusion to 25 frames. The id after the gap changes, and <code>nid</code> becomes 2.</li>
      </TryIt>
    </div>
  )
}
