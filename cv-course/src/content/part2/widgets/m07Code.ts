// Generated from the checked Python files (pycheck-p2b). Do not edit by hand.

export const LK_FLOW_PY = String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(1)
# A smooth random texture, so there are corners to track and gradients in both directions.
tex = cv2.GaussianBlur(rng.random((240, 320)).astype(np.float32), (0, 0), 3)
tex = cv2.normalize(tex, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
dx, dy = 3.0, -2.0                                     # true motion of the content, pixels per frame
M = np.float32([[1, 0, dx], [0, 1, dy]])
frame2 = cv2.warpAffine(tex, M, (320, 240), borderMode=cv2.BORDER_REFLECT)

# Sparse: pyramidal Lucas-Kanade on Shi-Tomasi corners.
p0 = cv2.goodFeaturesToTrack(tex, maxCorners=100, qualityLevel=0.01, minDistance=8)
p1, st, err = cv2.calcOpticalFlowPyrLK(tex, frame2, p0, None, winSize=(21, 21), maxLevel=3)
good = st.ravel() == 1
d = (p1[good] - p0[good]).reshape(-1, 2)
print(f"LK: tracked {good.sum()} of {len(p0)} corners, median flow = ({np.median(d[:, 0]):.2f}, {np.median(d[:, 1]):.2f}), truth = ({dx}, {dy})")

# Dense: Farneback. Returns flow[v, u] = (du, dv) for every pixel.
flow = cv2.calcOpticalFlowFarneback(tex, frame2, None, pyr_scale=0.5, levels=3, winsize=15, iterations=3, poly_n=5, poly_sigma=1.2, flags=0)
inner = flow[20:-20, 20:-20]
print(f"Farneback: flow shape {flow.shape}, mean = ({inner[..., 0].mean():.2f}, {inner[..., 1].mean():.2f})")
mag = np.hypot(inner[..., 0], inner[..., 1])
print(f"Farneback: median magnitude {np.median(mag):.2f} px (truth {np.hypot(dx, dy):.2f})")

# A large jump breaks small windows without pyramids: compare maxLevel=0 and 3 for a 12 px shift.
big = cv2.warpAffine(tex, np.float32([[1, 0, 12], [0, 1, 0]]), (320, 240), borderMode=cv2.BORDER_REFLECT)
for lvl in (0, 3):
    q1, s, _ = cv2.calcOpticalFlowPyrLK(tex, big, p0, None, winSize=(15, 15), maxLevel=lvl)
    ok = s.ravel() == 1
    print(f"12 px shift, maxLevel={lvl}: median dx = {np.median((q1[ok] - p0[ok])[:, 0, 0]):.2f}")
`

export const KALMAN_PY = String.raw`
import numpy as np

class ConstantVelocityKF:
    """State x = [cx, cy, vx, vy]. One time step = one frame (dt = 1)."""
    def __init__(self, cx, cy, q=0.05, r=3.0):
        self.x = np.array([cx, cy, 0.0, 0.0])
        self.P = np.diag([r, r, 40.0, 40.0])                      # unknown velocity: large variance
        self.F = np.array([[1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0], [0, 0, 0, 1]], float)
        self.H = np.array([[1, 0, 0, 0], [0, 1, 0, 0]], float)
        G = np.array([[0.5, 0], [0, 0.5], [1, 0], [0, 1]])       # acceleration noise enters position and velocity
        self.Q = q * G @ G.T
        self.R = r * np.eye(2)

    def predict(self):
        self.x = self.F @ self.x                                  # x' = F x
        self.P = self.F @ self.P @ self.F.T + self.Q              # P' = F P F^T + Q
        return self.x[:2].copy()

    def update(self, z):
        S = self.H @ self.P @ self.H.T + self.R                   # innovation covariance
        K = self.P @ self.H.T @ np.linalg.inv(S)                  # Kalman gain
        y = np.asarray(z, float) - self.H @ self.x                # innovation
        self.x = self.x + K @ y
        self.P = (np.eye(4) - K @ self.H) @ self.P
        return self.x.copy()

rng = np.random.default_rng(0)
true = np.array([[10 + 5 * t, 50 - 2 * t] for t in range(30)], float)      # constant velocity (5, -2)
meas = true + rng.normal(0, 1.7, true.shape)

kf = ConstantVelocityKF(*meas[0])
err_meas, err_kf = [], []
for t in range(1, 30):
    pred = kf.predict()
    if t in (15, 16, 17):                    # occlusion: no detection, keep coasting on the prediction
        est = pred
    else:
        est = kf.update(meas[t])[:2]
    err_meas.append(np.linalg.norm(meas[t] - true[t])); err_kf.append(np.linalg.norm(est - true[t]))
print("learned velocity:", np.round(kf.x[2:], 2), "(truth [5, -2])")
print(f"mean error: raw detections {np.mean(err_meas):.2f} px, Kalman estimate {np.mean(err_kf):.2f} px")
print("position std after the last update:", np.round(np.sqrt(np.diag(kf.P))[:2], 2))
`

export const ASSOCIATE_PY = String.raw`
import numpy as np
from scipy.optimize import linear_sum_assignment

def iou_matrix(a, b):
    """a: (N, 4), b: (M, 4) boxes as x1, y1, x2, y2 in continuous coordinates."""
    x1 = np.maximum(a[:, None, 0], b[None, :, 0]); y1 = np.maximum(a[:, None, 1], b[None, :, 1])
    x2 = np.minimum(a[:, None, 2], b[None, :, 2]); y2 = np.minimum(a[:, None, 3], b[None, :, 3])
    inter = np.clip(x2 - x1, 0, None) * np.clip(y2 - y1, 0, None)
    area_a = (a[:, 2] - a[:, 0]) * (a[:, 3] - a[:, 1]); area_b = (b[:, 2] - b[:, 0]) * (b[:, 3] - b[:, 1])
    return inter / (area_a[:, None] + area_b[None, :] - inter)

def associate(pred, dets, gate=0.2):
    iou = iou_matrix(pred, dets)
    rows, cols = linear_sum_assignment(1.0 - iou)           # minimize total (1 - IoU)
    matches = [(int(r), int(c)) for r, c in zip(rows, cols) if iou[r, c] >= gate]       # gating: drop weak pairs
    um_t = sorted(set(range(len(pred))) - {r for r, _ in matches})
    um_d = sorted(set(range(len(dets))) - {c for _, c in matches})
    return iou, matches, um_t, um_d

pred = np.array([[10, 10, 40, 50], [60, 12, 90, 52], [120, 20, 150, 60]], float)   # 3 tracks
dets = np.array([[12, 11, 43, 52], [58, 14, 88, 54], [200, 30, 230, 70]], float)   # 2 matches + 1 new object
iou, matches, um_t, um_d = associate(pred, dets)
print(np.round(iou, 2))
print("matches (track, det):", matches)
print("unmatched tracks:", um_t, " unmatched detections (births):", um_d)

# Greedy matching fails when two tracks both want the same detection.
pred2 = np.array([[0, 0, 40, 40], [20, 0, 60, 40]], float)
dets2 = np.array([[14, 0, 54, 40], [40, 0, 80, 40]], float)
iou2 = iou_matrix(pred2, dets2)
r, c = linear_sum_assignment(1 - iou2)
print("IoU matrix:\n", np.round(iou2, 2))
print("Hungarian total IoU:", round(iou2[r, c].sum(), 3), " pairs:", list(zip(r.tolist(), c.tolist())))
def greedy(iou):
    pairs = sorted(((iou[r, c], r, c) for r in range(iou.shape[0]) for c in range(iou.shape[1])), reverse=True)
    used_r, used_c, total = set(), set(), 0.0
    for v, r, c in pairs:
        if r not in used_r and c not in used_c:
            used_r.add(r); used_c.add(c); total += v
    return total
print("greedy (best pair first) total IoU:", round(greedy(iou2), 3))
`

export const MOT_METRICS_PY = String.raw`
import numpy as np
from scipy.optimize import linear_sum_assignment

# Per-frame ground-truth ids and tracker ids for the SAME frames, after boxes were already matched
# by IoU >= 0.5. None means "not matched". Object g1 changes id from 7 to 9 at frame 4.
frames = [
    {"g1": 7, "g2": 8}, {"g1": 7, "g2": 8}, {"g1": 7, "g2": 8}, {"g1": 7, "g2": 8},
    {"g1": 9, "g2": 8}, {"g1": 9, "g2": 8}, {"g1": 9, "g2": None}, {"g1": 9, "g2": 8},
]
n_gt_per_frame = 2
n_frames = len(frames)
gt_total = n_gt_per_frame * n_frames

fn = sum(v is None for f in frames for v in f.values())
fp = 0                                       # no extra tracker boxes in this toy example
idsw, last = 0, {}
for f in frames:
    for g, t in f.items():
        if t is None: continue
        if g in last and last[g] != t: idsw += 1
        last[g] = t
mota = 1 - (fn + fp + idsw) / gt_total
print(f"GT={gt_total}  FN={fn}  FP={fp}  IDSW={idsw}  MOTA = {mota:.3f}")

# IDF1: build the global overlap table (GT id x tracker id) = frames in which they are matched, then solve ONE assignment.
gids = sorted({g for f in frames for g in f}); tids = sorted({t for f in frames for t in f.values() if t is not None})
ov = np.zeros((len(gids), len(tids)))
for f in frames:
    for g, t in f.items():
        if t is not None: ov[gids.index(g), tids.index(t)] += 1
r, c = linear_sum_assignment(-ov)
idtp = ov[r, c].sum()
n_tracker_dets = sum(t is not None for f in frames for t in f.values())
idfn, idfp = gt_total - idtp, n_tracker_dets - idtp
print(f"IDTP={idtp:.0f} IDFN={idfn:.0f} IDFP={idfp:.0f}  IDF1 = 2 IDTP / (2 IDTP + IDFP + IDFN) = {2 * idtp / (2 * idtp + idfp + idfn):.3f}")
`

export const OKS_PY = String.raw`
import numpy as np

# COCO per-keypoint constants k_i = 2 * sigma_i for the 17 keypoints (nose, eyes, ears, shoulders, elbows, wrists, hips, knees, ankles).
SIGMAS = np.array([.26, .25, .25, .35, .35, .79, .79, .72, .72, .62, .62, 1.07, 1.07, .87, .87, .89, .89]) / 10.0
K = 2 * SIGMAS

def oks(pred_xy, gt_xy, gt_vis, area):
    """pred_xy, gt_xy: (17, 2) pixels; gt_vis: (17,) with v > 0 meaning labeled; area: object area s^2 in px^2 (COCO uses the segment area)."""
    d2 = ((pred_xy - gt_xy) ** 2).sum(axis=1)
    s2 = area                                              # s^2
    e = np.exp(-d2 / (2 * s2 * K ** 2))
    labeled = gt_vis > 0
    return float((e * labeled).sum() / max(1, labeled.sum()))

rng = np.random.default_rng(0)
gt = np.stack([np.linspace(100, 140, 17), np.linspace(50, 250, 17)], axis=1)   # a toy 17-point "person"
vis = np.full(17, 2); vis[[9, 10]] = 0                                          # both wrists unlabeled
area = 60.0 * 200.0                                                             # roughly a 60 x 200 px person

for noise in (0.0, 2.0, 5.0, 10.0, 20.0):
    pred = gt + rng.normal(0, noise, gt.shape)
    print(f"keypoint noise sigma {noise:5.1f} px -> OKS = {oks(pred, gt, vis, area):.3f}")
# Pose AP thresholds OKS the way detection AP thresholds IoU (0.50, 0.55, ..., 0.95).
`

export const TEMPORAL_CONV_PY = String.raw`
import numpy as np
import torch
import torch.nn as nn

torch.manual_seed(0); rng = np.random.default_rng(0)
T, J = 30, 17                                          # 30 frames, 17 keypoints, (x, y) each

def make_clip(fall):
    """Normalized keypoints (hip-centered, height 1). A fall rotates the body to horizontal and lowers it."""
    base = np.stack([np.zeros(J), np.linspace(-1, 1, J)], axis=1)         # a vertical line of joints
    clip = np.zeros((T, J, 2))
    t0 = rng.integers(8, 16)                                               # when the fall starts
    for t in range(T):
        a = 0.0 if not fall else np.clip((t - t0) / 6.0, 0, 1) * (np.pi / 2)       # body angle from vertical
        R = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])
        clip[t] = base @ R.T + rng.normal(0, 0.03, (J, 2))
        clip[t, :, 1] += (0.0 if not fall else -0.8 * np.clip((t - t0) / 6.0, 0, 1))      # the hips drop toward the floor
    return clip

def dataset(n):
    ys = rng.integers(0, 2, n)
    xs = np.stack([make_clip(bool(y)) for y in ys]).reshape(n, T, J * 2).transpose(0, 2, 1)   # (N, channels, time)
    return torch.tensor(xs, dtype=torch.float32), torch.tensor(ys)

xtr, ytr = dataset(400); xte, yte = dataset(200)
net = nn.Sequential(
    nn.Conv1d(J * 2, 32, kernel_size=5, padding=2), nn.ReLU(),
    nn.Conv1d(32, 32, kernel_size=5, padding=2, dilation=1), nn.ReLU(),
    nn.AdaptiveMaxPool1d(1), nn.Flatten(), nn.Linear(32, 2),
)
opt = torch.optim.Adam(net.parameters(), lr=3e-3)
for epoch in range(30):
    perm = torch.randperm(len(xtr))
    for i in range(0, len(xtr), 50):
        b = perm[i:i + 50]
        loss = nn.functional.cross_entropy(net(xtr[b]), ytr[b])
        opt.zero_grad(); loss.backward(); opt.step()
with torch.no_grad():
    acc = (net(xte).argmax(1) == yte).float().mean().item()
print("input shape (N, channels, time):", tuple(xte.shape), " final train loss:", round(loss.item(), 4))
print("test accuracy on synthetic falls:", round(acc, 3))
print("receptive field of the two convs:", 5 + (5 - 1), "frames")
`

export const BUDGET_PY = String.raw`
# Per-stage latency budget for one stream at 30 FPS (milliseconds are made-up but typical orders of magnitude).
stages = {"decode": 3.0, "resize + normalize": 1.5, "detect": 9.0, "track": 0.8, "pose (per person, 2 people)": 2 * 3.5, "classify window": 0.6, "draw + encode": 4.0}
budget = 1000 / 30
total = sum(stages.values())
for k, v in stages.items():
    print(f"{k:30s} {v:5.1f} ms  {'#' * int(v * 2)}")
print(f"{'total':30s} {total:5.1f} ms   budget {budget:.1f} ms -> {'fits' if total <= budget else 'over'}")

# Detect every N frames: the tracker's Kalman prediction fills the gaps (cost ~0.3 ms instead of the detector's 9 ms).
for n in (1, 2, 3):
    avg = total - stages["detect"] + (stages["detect"] / n) + (n - 1) / n * 0.3
    print(f"detect every {n}: average {avg:.1f} ms/frame, max FPS ~ {1000 / avg:.0f}")
# But the worst-case frame still pays the full detector cost, so the queue needs headroom for it.
print("worst-case frame:", round(total, 1), "ms")
`

export const YOLO_BYTETRACK_PY = String.raw`
# needs: pip install ultralytics  (downloads yolo11n.pt on first run; a YOLO26 checkpoint is called the same way)
import csv
from ultralytics import YOLO

model = YOLO("yolo11n.pt")
rows = []
# stream=True yields one Results per frame without holding the whole video in memory
for frame_idx, r in enumerate(model.track(source="people.mp4", tracker="bytetrack.yaml", persist=True, classes=[0], conf=0.1, stream=True, verbose=False)):
    if r.boxes.id is None:                             # no confirmed tracks in this frame
        continue
    for box, tid, score in zip(r.boxes.xyxy.tolist(), r.boxes.id.int().tolist(), r.boxes.conf.tolist()):
        x1, y1, x2, y2 = box
        rows.append([frame_idx, tid, (x1 + x2) / 2, (y1 + y2) / 2, score])

with open("tracks.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["frame", "track_id", "cx", "cy", "score"])
    w.writerows(rows)
print(len(rows), "track-frames,", len({r[1] for r in rows}), "ids")
`

export const YOLO_POSE_PY = String.raw`
# needs: pip install ultralytics  (downloads yolo11n-pose.pt on first run)
from ultralytics import YOLO

model = YOLO("yolo11n-pose.pt")
r = model("person.jpg", verbose=False)[0]
xy = r.keypoints.xy.cpu().numpy()                      # (n_people, 17, 2) pixels, COCO order
conf = r.keypoints.conf.cpu().numpy()                  # (n_people, 17) per-keypoint confidence
for person, c in zip(xy, conf):
    visible = c > 0.5                                  # trust only confident joints
    print("confident joints:", int(visible.sum()), "of 17; left hip", person[11].round(1), "conf", round(float(c[11]), 2))
`
