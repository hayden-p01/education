import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InTheWild, M, Math, Note, ReadingPaper, Refresher, Table, Term } from '../../../components'
import { ApertureLk } from '../widgets/a07a/ApertureLk'
import { CostVolumeSlice } from '../widgets/a07a/CostVolumeSlice'
import { BlockMatchFig, BrightnessFig, FallFlowFig, MotionFieldFig, PyramidFig, RaftOverviewFig, TensorFig } from '../widgets/a07a/figures'
import { RaftIterations } from '../widgets/a07a/RaftIterations'
import '../styles/a07a.css'

export default function A07aOpticalFlow() {
  return (
    <div className="a07a">
      <Refresher>
        <p>
          Module 07 introduced <Link to="/course/07-1-motion-and-tracking#optical-flow">optical flow</Link> as a motion vector per pixel and named Lucas-Kanade, Farneback and RAFT. This lesson builds them from the ground up. It uses the gradients and the structure tensor of <Link to="/course/02-2-features-and-homography#corners-and-keypoints">lesson 02.2</Link>, the image pyramid of <Link to="/course/02a-2-pyramids-and-resizing#gaussian-and-laplacian-pyramids">lesson 02A</Link>, and the pure-rotation homography of <Link to="/course/03-1-two-view-geometry#two-views-of-one-point">lesson 03.1</Link>.
        </p>
      </Refresher>
      <p>
        A fall detector has a cheap cue that needs no pose model: when a person falls, the pixels covering them move fast for a fraction of a second, and the flow magnitude spikes (see <Link to="/deep/fall/03-temporal-classifier#features-that-signal-a-fall">the fall features</Link>). A video stabilizer needs the opposite: the motion of the camera, separated from the motion of things. Both rest on one question that sounds simple: for each pixel, where did it go in the next frame? A pixel is only a number, and a number alone cannot say where it went. This lesson shows what can be recovered from brightness alone, exactly where it fails, and how a learned model works around the failures.
      </p>

      <H3>Brightness constancy and the motion field</H3>
      <p>
        Start with one assumption: a point in the scene keeps its brightness as it moves. This is <Term id="brightness-constancy">brightness constancy</Term>. The picture is one-dimensional. A bright edge sits in frame <i>t</i> and has moved <i>u</i> pixels to the right in frame <i>t+1</i>. At a fixed position <i>x0</i>, the brightness has dropped, because the dark side of the edge has arrived.
      </p>
      <BrightnessFig />
      <p>
        Read the picture as a similar-triangles argument. The brightness change at <i>x0</i> is the slope times the displacement, with a minus sign: <M>{String.raw`I_t = -I_x\,u`}</M>. If you can measure <M>I_t</M> (subtract the frames) and <M>I_x</M> (take a spatial difference), you can solve for <i>u</i>. Now do the same in two dimensions.
      </p>
      <h4>Derivation: the optical flow constraint</h4>
      <Math>{String.raw`I(x + u,\; y + v,\; t + 1) = I(x, y, t)`}</Math>
      <Math>{String.raw`I(x, y, t) + I_x u + I_y v + I_t \approx I(x, y, t)`}</Math>
      <Math>{String.raw`I_x\, u + I_y\, v + I_t = 0`}</Math>
      <p>
        Step 1 is the assumption itself: the brightness at the new position in the next frame equals the brightness at the old position. Step 2 replaces the left side by its first-order Taylor expansion around <M>{String.raw`(x, y, t)`}</M>, where <M>{String.raw`I_x, I_y, I_t`}</M> are the partial derivatives and <M>{String.raw`(u, v)`}</M> is the displacement in pixels per frame. Step 3 cancels <M>{String.raw`I(x, y, t)`}</M> from both sides. The result is one linear equation in two unknowns. In the <M>{String.raw`(u, v)`}</M> plane it is a line, the <Term id="flow-constraint-line">constraint line</Term>, with normal direction <M>{String.raw`\nabla I = (I_x, I_y)`}</M>. A worked case: with <M>{String.raw`I_x = I_y = 0.5`}</M> and <M>{String.raw`I_t = -1`}</M> the constraint is <M>{String.raw`0.5u + 0.5v = 1`}</M>, the line <M>{String.raw`u + v = 2`}</M>. The point on it closest to the origin is <M>{String.raw`(1, 1)`}</M>, at distance <M>{String.raw`\sqrt 2 = 1.41`}</M>, and that distance <M>{String.raw`-I_t / |\nabla I|`}</M> is called the <Term id="flow-normal-flow">normal flow</Term>: the part of the motion along the gradient.
      </p>
      <p>
        The expansion is only valid when the motion is small compared with how fast the image changes, which will matter in the next section. And the single line is the whole problem. Look through a small round hole at a straight edge sliding across it: you can tell how far it moved perpendicular to itself, but a slide along the edge looks identical. That is the <Term id="aperture-problem">aperture problem</Term>. The widget below lets you see it. Slide a window over a moving bright square.
      </p>
      <p>
        <Term id="lucas-kanade">Lucas-Kanade</Term> removes the ambiguity with an extra assumption: all pixels in a small window share one flow. Each pixel contributes one constraint line, and several lines with different normals cross at one point.
      </p>
      <h4>Derivation: Lucas-Kanade as least squares</h4>
      <Math>{String.raw`\underbrace{\begin{bmatrix} I_x(p_1) & I_y(p_1) \\ \vdots & \vdots \\ I_x(p_n) & I_y(p_n) \end{bmatrix}}_{A\;(n \times 2)} \begin{bmatrix} u \\ v \end{bmatrix} = \underbrace{-\begin{bmatrix} I_t(p_1) \\ \vdots \\ I_t(p_n) \end{bmatrix}}_{\mathbf b\;(n)} \;\Rightarrow\; \underbrace{A^{\top} A}_{T}\, \mathbf d = A^{\top} \mathbf b`}</Math>
      <p>
        Step 1: stack one constraint per pixel of the window to get <M>{String.raw`A \mathbf d = \mathbf b`}</M>, with more equations than unknowns. Step 2: minimise the squared error <M>{String.raw`\|A \mathbf d - \mathbf b\|^2`}</M>; setting its gradient to zero gives the normal equations <M>{String.raw`A^{\top}A\, \mathbf d = A^{\top}\mathbf b`}</M>. Step 3: look at the matrix <M>{String.raw`T = A^{\top}A = \sum \begin{bmatrix} I_x^2 & I_x I_y \\ I_x I_y & I_y^2 \end{bmatrix}`}</M>. This is the <Term id="structure-tensor">structure tensor</Term> of the Harris detector from module 02, now with a second meaning: it decides whether the least-squares problem can be solved.
      </p>
      <TensorFig />
      <p>
        The figure plots the gradients of one window. The eigenvalues of <M>T</M> measure how spread out they are: <M>{String.raw`\lambda_1`}</M> along the dominant gradient direction and <M>{String.raw`\lambda_2`}</M> across it. If both are tiny (flat region), there is nothing to match. If <M>{String.raw`\lambda_1`}</M> is large and <M>{String.raw`\lambda_2 \approx 0`}</M> (edge), all constraint lines are parallel and <M>T</M> is singular: the component along the edge is undetermined. If both are large (corner), the lines cross and <M>{String.raw`\mathbf d = T^{-1} A^{\top}\mathbf b`}</M> is well defined. The error in the direction of the weak eigenvector grows like the noise divided by <M>{String.raw`\lambda_2`}</M>, which is why corner detectors pick points by <M>{String.raw`\lambda_2`}</M>.
      </p>
      <ApertureLk />
      <p>
        Try three things. First, press Step to sweep the window along the top edge of the square: it starts on the flat background, hits the corner, slides along the edge, and meets the next corner. At the corner the lines cross and the estimate lands on the true flow; on the edge the lines are parallel and the estimate sits on the line nearest the origin, so only the component across the edge is right. Second, rotate the true direction while the window is on the edge: the error is the part of the motion that lies along the edge. Third, raise the speed to 6 pixels at the corner: the estimate drifts off because the first-order expansion no longer holds, which is the next section's problem.
      </p>
      <Code lang="python" file="structure_tensor.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(0)
H = W = 96
# a bright square on a dark background, softened so the gradients are smooth
img1 = np.full((H, W), 40.0)
img1[30:66, 30:66] = 210.0
img1 = cv2.GaussianBlur(img1, (0, 0), 2.0) + rng.normal(0, 0.5, (H, W))
M = np.float32([[1, 0, 1.0], [0, 1, 0.6]])                  # true motion: (u, v) = (1.0, 0.6) pixels
img2 = cv2.warpAffine(img1.astype(np.float32), M, (W, H), flags=cv2.INTER_CUBIC)

Ix = cv2.Sobel(img1, cv2.CV_64F, 1, 0, ksize=3) / 8          # (96, 96), d/du, scaled so a unit ramp gives 1
Iy = cv2.Sobel(img1, cv2.CV_64F, 0, 1, ksize=3) / 8          # (96, 96), d/dv
It = img2.astype(np.float64) - img1                           # (96, 96), frame difference

def lk_window(cu, cv_, half=3):
    """Lucas-Kanade in a (2*half+1)^2 window centred on column cu, row cv_."""
    s = (slice(cv_ - half, cv_ + half + 1), slice(cu - half, cu + half + 1))
    A = np.stack([Ix[s].ravel(), Iy[s].ravel()], axis=1)      # (49, 2): one constraint per pixel
    b = -It[s].ravel()                                        # (49,)
    T = A.T @ A                                               # (2, 2) structure tensor
    lam = np.linalg.eigvalsh(T)[::-1]                         # largest first
    flow = np.linalg.pinv(T, rcond=0.01) @ (A.T @ b) if lam[0] > 100 else np.zeros(2)
    return lam, flow

for name, (cu, cv_) in {"corner": (30, 30), "edge": (48, 30), "flat": (48, 48)}.items():
    lam, flow = lk_window(cu, cv_)
    print(f"{name:6s} eigenvalues {lam[0]:10.1f} {lam[1]:10.1f}   flow ({flow[0]:5.2f}, {flow[1]:5.2f})")

# OpenCV's pyramidal LK on the same corner agrees
p0 = np.array([[[30.0, 30.0]]], np.float32)
p1, ok, _ = cv2.calcOpticalFlowPyrLK(img1.astype(np.uint8), img2.astype(np.uint8), p0, None, winSize=(7, 7), maxLevel=0)
print("cv2 LK at the corner:", np.round(p1[0, 0] - p0[0, 0], 2), "found:", bool(ok[0, 0]))

# prints: corner eigenvalues    17525.7     4585.7   flow ( 0.92,  0.60)
#         edge   eigenvalues    27222.6        1.6   flow (-0.00,  0.59)
#         flat   eigenvalues        2.6        1.6   flow ( 0.00,  0.00)
#         cv2 LK at the corner: [1.02 0.56] found: True
`}</Code>
      <p>
        The numbers match the widget. The corner window has eigenvalues 17,526 and 4,586 and recovers (0.92, 0.60) for a true (1.0, 0.6). The edge window has eigenvalues 27,223 and 1.6, a ratio of 17,000 to one. It recovers v = 0.59 correctly and returns u = 0, which is not an estimate but the minimum-norm answer to an under-determined system. OpenCV's pyramidal tracker gives (1.02, 0.56) at the same corner.
      </p>
      <h4>The motion field of a moving camera</h4>
      <p>
        Optical flow is the motion of brightness patterns. The <Term id="flow-motion-field">motion field</Term> is something else: the projection of the true 3D velocities onto the image. They agree when the surfaces are textured and the light is steady, and differ otherwise: a rotating featureless sphere has a motion field but zero optical flow, and a moving shadow has optical flow on a wall that did not move.
      </p>
      <p>
        <b>Result.</b> For a camera with translation velocity <M>{String.raw`\mathbf T = (T_x, T_y, T_z)`}</M> and rotation rate <M>{String.raw`\boldsymbol\omega = (\omega_x, \omega_y, \omega_z)`}</M> in the OpenCV camera frame, a static point at depth <M>Z</M> and normalised image coordinates <M>{String.raw`(x, y) = (X/Z, Y/Z)`}</M> moves with
      </p>
      <Math>{String.raw`\begin{aligned}
\dot x &= \frac{x T_z - T_x}{Z} + x y\,\omega_x - (1 + x^2)\,\omega_y + y\,\omega_z \\
\dot y &= \frac{y T_z - T_y}{Z} + (1 + y^2)\,\omega_x - x y\,\omega_y - x\,\omega_z
\end{aligned}`}</Math>
      <p>
        Multiply by the focal length to get pixels. <b>Intuition.</b> The first term of each line depends on depth: translation moves near points more than far ones, in proportion to <M>{String.raw`1/Z`}</M>. The rest does not contain <M>Z</M> at all: a pure rotation moves every pixel the same way whatever its distance, so it carries no depth information. A camera moving sideways by 0.05 m between frames, with <M>{String.raw`f = 1000`}</M> px, moves a point at <M>{String.raw`Z = 2`}</M> m by <M>{String.raw`1000 \times 0.05 / 2 = 25`}</M> px and a point at 10 m by 5 px.
      </p>
      <MotionFieldFig />
      <p>
        Two uses follow. A stabilizer that fights hand shake is mostly removing rotation: the flow from rotation is depth-free, so a global model fits it, and the matching warp is the homography <M>{String.raw`H = K R K^{-1}`}</M> from module 03. And a fall detector with a fixed camera has no camera motion at all, so any flow is a moving thing, and only the near-and-far scaling needs care when choosing a threshold (a person near the camera moves more pixels for the same speed).
      </p>
      <InTheWild title="Motion vectors inside every video file">
        <p>
          Video codecs estimate block motion vectors to predict frames. H.264 and HEVC predict each block of a frame from a displaced block of an already coded frame and code the displacement, a <Term id="flow-motion-vector">motion vector</Term>, at quarter-pixel precision; H.264 supports blocks from 16 by 16 down to 4 by 4 luma samples, and the vectors are coded as differences from a prediction made from neighbours. The encoder searches a bounded window around each block, which is why local motion search with a limited range is practical. The vectors are in the bitstream already, and FFmpeg can export them as frame side data with the decoder option <code>-flags2 +export_mvs</code>; its <code>codecview</code> filter draws them as arrows. They are a free, coarse flow field, though they are chosen to minimise bits, not to follow true motion.
        </p>
      </InTheWild>
      <BlockMatchFig />

      <H3>Coarse-to-fine flow and cost volumes</H3>
      <p>
        The first-order expansion has a limit. Taylor expansion treats the image as a straight line between the two positions, and a real image is only straight over about one blur width. At the corner in the widget, a 7 by 7 window with a true motion of (1, 0.6) gives an error of 0.11 px; at triple the speed the error is nine times larger. For a person falling at 12 pixels per frame it fails outright.
      </p>
      <p>
        The classical remedy is to work <Term id="flow-coarse-to-fine">coarse to fine</Term> on the image pyramid from <Link to="/course/02a-2-pyramids-and-resizing#gaussian-and-laplacian-pyramids">lesson 02A</Link>. Shrink both frames by half repeatedly; the motion shrinks with them.
      </p>
      <PyramidFig />
      <p>
        The algorithm runs from the top. At the coarsest level, estimate the flow with Lucas-Kanade; it is under a pixel, so the expansion holds. Double it and carry it to the next level. There, <Term id="flow-warping">warp</Term> frame 2 backwards by the current flow, so that it should now look like frame 1 apart from a small leftover, and estimate that residual with Lucas-Kanade. Add it to the flow and repeat down to full resolution. Each level solves a small problem; the sum is large.
      </p>
      <Note kind="key" label="Why the pyramid must blur first">
        <p>
          Subsampling without a low-pass filter aliases: fine texture folds into false coarse texture, and the coarse matches are wrong from the start (<Link to="/course/02a-1-fourier-and-aliasing#sampling-and-aliasing">lesson 02A</Link>). The pyramid functions blur before they drop pixels, for example <code>cv2.pyrDown</code>, which applies a 5-by-5 Gaussian first. Strided slicing, <code>img[::2, ::2]</code>, does not.
        </p>
      </Note>
      <p>
        There is a second way to think about the same search. Instead of linearising, simply try every displacement in a window and keep the best match. Collect the match scores for pixel <M>{String.raw`\mathbf x`}</M> against every candidate displacement <M>{String.raw`\mathbf d`}</M> into the <Term id="correlation-volume">cost volume</Term> (correlation volume):
      </p>
      <Math>{String.raw`C(\mathbf{x}, \mathbf{d}) = \big\langle F_1(\mathbf{x}),\, F_2(\mathbf{x} + \mathbf{d}) \big\rangle`}</Math>
      <p>
        <M>{String.raw`F_1, F_2`}</M> are descriptors of the two frames: raw patches in this lesson's widget, learned features in RAFT. For a search window of radius 4 the volume has <M>{String.raw`9 \times 9 = 81`}</M> scores per pixel, so a 480 by 640 frame needs 307,200 × 81 ≈ 25 million values. The best displacement is the peak; a soft-argmax (the average displacement weighted by a softmax over the scores) gives a sub-pixel answer that also has a gradient, which learned methods need.
      </p>
      <CostVolumeSlice />
      <p>
        The widget shows the 9-by-9 slice of the cost volume for one pixel. Start in "coarse to fine" mode: the heat map is a single sharp peak at the true displacement, wherever you move the query. Switch to "single level, radius 4" and push the shift past 4 pixels: the peak leaves the window and the best of what remains is a repeat of the texture. Go back to the pyramid and sweep the shift out to 24: it works up to about 16 pixels and then fails. The reach is <M>{String.raw`R \cdot 2^{L-1}`}</M> for radius <M>R</M> and <M>L</M> levels, here <M>{String.raw`4 \cdot 4 = 16`}</M>, because only the coarsest level has no starting guess.
      </p>
      <p>
        The pyramid has two characteristic failures. A thin or small fast object, such as a hand-held phone or a falling cup, can vanish at the coarse levels, where it is blurred to nothing, and then it is simply assigned the background's motion. And a mistake at a coarse level is inherited: the next level can only correct it by its own search radius, so a wrong coarse peak by 3 pixels at level 2 is 12 pixels at full resolution and cannot be repaired. A learned model fixes the first problem with features instead of raw intensities, and the second by keeping the full cost volume available at every iteration.
      </p>
      <GoesWrong
        title="Shrinking frames by striding before flow"
        symptom="Flow on a downscaled stream is noisy, and large motions that the full-resolution run found are wrong. Textured surfaces such as brick or fabric show random flow."
        cause={<>The frames were reduced by taking every second pixel, which aliases fine texture into false coarse texture. The coarse levels, which decide the large motion, then match the wrong thing.</>}
        fix={<>Low-pass first: use <code>cv2.resize(..., interpolation=cv2.INTER_AREA)</code> or <code>cv2.pyrDown</code>, then run the flow. See <Link to="/course/02a-1-fourier-and-aliasing#sampling-and-aliasing">02A</Link>.</>}
      />
      <GoesWrong
        title="Warping with the flow in the wrong direction"
        symptom="You warp frame 2 by the computed flow to compare it with frame 1 and see ghosted, doubled edges, or the error gets worse instead of better."
        cause={<>The flow <code>flow[v, u]</code> from <code>calcOpticalFlowFarneback(a, b, ...)</code> says where each pixel of <code>a</code> goes in <code>b</code>. Backward warping, <code>cv2.remap(b, u + flow[..., 0], v + flow[..., 1], ...)</code>, samples <code>b</code> at those positions and produces a picture aligned with <code>a</code>. Subtracting the flow, or applying it to <code>a</code> directly, moves the image the wrong way.</>}
        fix="Decide which frame is the target, pass the flow that maps target pixels to the source, and test with a synthetic shift of 3 px before trusting the sign."
      />

      <H3>RAFT and learned flow</H3>
      <p>
        Hand-built flow needs three choices that are all weak: how to describe a pixel (raw intensity), how to search (small steps on a pyramid) and how to combine neighbours (smoothness assumptions). RAFT (Teed and Deng, ECCV 2020) replaces each with something learned, and keeps the iterative structure. Its name stands for Recurrent All-Pairs Field Transforms. The figure shows the three parts.
      </p>
      <RaftOverviewFig />
      <p>
        <b>Features.</b> A convolutional encoder maps each frame to a feature map at 1/8 resolution with 256 channels, so a pixel of the feature map describes an 8 by 8 patch. A second encoder, applied to frame 1 only, produces context features that tell the update unit what the frame looks like.
      </p>
      <p>
        <b>All-pairs correlation.</b> The <Term id="flow-all-pairs-correlation">all-pairs correlation volume</Term> takes the dot product of every feature vector of frame 1 with every feature vector of frame 2, once. It is a 4D array of size <M>{String.raw`H \times W \times H \times W`}</M>, where <M>H, W</M> are now the feature-map size. RAFT then average-pools its last two dimensions with kernel sizes 1, 2, 4 and 8, producing a four-level pyramid: the same matches at coarser reach, without losing the fine ones.
      </p>
      <Note kind="key" label="Result and intuition: the cost of all pairs">
        <p>
          <b>Result.</b> The volume has <M>{String.raw`(HW)^2`}</M> entries. For a 1088 by 1920 frame at 1/8 resolution the feature map is 136 by 240 = 32,640 positions, so the volume has <M>{String.raw`32640^2 \approx 1.07 \times 10^9`}</M> entries, about 2.1 GB in float16. <b>Intuition.</b> That cost is why RAFT works at 1/8 resolution and upsamples the answer, and why each iteration reads only a small neighbourhood of the volume instead of using all of it. The full volume exists so that any match can be found; the lookup keeps each step cheap.
        </p>
      </Note>
      <p>
        <b>Iterative updates.</b> The flow starts at zero and is refined by a <Term id="flow-recurrent-update">recurrent update</Term>. In each iteration, for every pixel, RAFT looks up the correlations at positions around where the current flow points: a neighbourhood of radius <i>r</i> at each of the four pyramid levels, read by bilinear sampling. A convolutional gated recurrent unit (GRU), which also sees the current flow and the context features, turns those lookups into a correction, and the flow is updated by <M>{String.raw`\mathbf f_{k+1} = \mathbf f_k + \Delta\mathbf f_k`}</M>. After the loop, the 1/8-resolution flow is upsampled to full resolution by a learned step in which each output pixel is a convex combination of nine coarse neighbours, which keeps motion boundaries sharp.
      </p>
      <p>
        <b>Why this is a learned optimisation step.</b> Compare it with classical Lucas-Kanade at one pyramid level: warp by the current flow, linearise, solve a 2 by 2 system for the correction, add it, repeat. That loop is a Gauss-Newton iteration on the matching error. RAFT keeps the loop, <M>{String.raw`\mathbf f_{k+1} = \mathbf f_k + \Delta\mathbf f_k`}</M>, and replaces the hand-derived solve with a network that has seen the whole cost volume neighbourhood, so it can handle ambiguity, occlusion and large motion that the linearisation cannot. It is trained with the loss <M>{String.raw`\sum_{i=1}^{N} \gamma^{N-i}\, \|\mathbf f_{\text{gt}} - \mathbf f_i\|_1`}</M> over all iterations, with <M>{String.raw`\gamma = 0.8`}</M>, so later iterations count more and earlier ones are still pushed to be useful. More iterations buy accuracy at a linear cost in time.
      </p>
      <RaftIterations />
      <p>
        The widget is a toy, not RAFT. The update here is hand-made: each cell soft-argmaxes its own lookup window and moves half way, and one toggle lets cells with no texture borrow flow from confident neighbours, which is the job the learned context does. It still shows the properties that matter. The plot shows the <Term id="flow-endpoint-error">end-point error</Term>, the mean length of the difference between the estimated and the true flow vector, in cells. Press Step: the error falls over the first few iterations and then flattens. Lower the lookup radius to 1 and raise the object motion: the object, which moves farther than the window sees, never converges, and the error plateaus above zero. The reach of one iteration is the lookup radius, and RAFT's pyramid is what stretches it. Inspect a cell inside the textureless blob near the bottom right: its window is flat (no peak), and only the neighbour-sharing toggle gives it the right flow.
      </p>
      <ReadingPaper
        paper="RAFT: Recurrent All-Pairs Field Transforms for Optical Flow (Teed and Deng, ECCV 2020)"
        href="https://arxiv.org/abs/2003.12039"
        read={[
          <Fragment key="r1">Section 3 (Approach), in four subsections: 3.1 Feature Extraction, 3.2 Computing Visual Similarity (the correlation volume, its pyramid and the lookup), 3.3 Iterative Updates, 3.4 Supervision (the loss with gamma).</Fragment>,
          <Fragment key="r2">Figure 1 (the three-part overview) and Figure 2 (slices of the 4D volume pooled with kernels 1, 2, 4, 8).</Fragment>,
          <Fragment key="r3">Section 4.3 (Ablations) with Figure 10 (error against iterations), and Figure 5 for the accuracy, speed and parameter trade-off.</Fragment>,
        ]}
        skip={[
          <Fragment key="s1">Section 2 (related work) and the tables of Sections 4.1 and 4.2, until you want to compare with another method.</Fragment>,
          <Fragment key="s2">The appendices (network architecture, the upsampling module, training details) until you reimplement or fine-tune.</Fragment>,
        ]}
        notation={[
          [<M key="a">{String.raw`f_k`}</M>, <M key="a2">{String.raw`\mathbf f_k`}</M>, 'the flow estimate at iteration k, starting from zero'],
          [<M key="b">{String.raw`g_\theta`}</M>, <M key="b2">{String.raw`F_1, F_2`}</M>, 'feature encoder output, 1/8 resolution, 256 channels'],
          [<M key="c">{String.raw`h_\theta`}</M>, 'context features', 'a second encoder applied to frame 1 only'],
          [<M key="d">C</M>, <M key="d2">{String.raw`C(\mathbf x, \mathbf d)`}</M>, 'the all-pairs correlation volume of dot products, H x W x H x W'],
          [<M key="e">r</M>, 'lookup radius', 'size of the neighbourhood read from each pyramid level at every iteration'],
          [<M key="f">{String.raw`\gamma`}</M>, <M key="f2">{String.raw`\gamma = 0.8`}</M>, 'weight of the loss that grows with the iteration index'],
        ]}
        keyFigure={
          <p>
            Figure 1 for the structure and Figure 2 for the pooling. Then read the update equation in Section 3.3 side by side with this lesson's <M>{String.raw`\mathbf f_{k+1} = \mathbf f_k + \Delta\mathbf f_k`}</M>: look for what goes into the GRU (the current flow, the lookup, the context) and what comes out.
          </p>
        }
        claims={[
          ['State-of-the-art accuracy on Sintel and KITTI.', 'Sintel final pass endpoint error 2.855 px, a 30 percent reduction from the best published 4.098; KITTI F1-all 5.10 percent, 16 percent below the prior best of 6.10.'],
          ['More iterations improve the result, with diminishing returns.', 'Figure 10: end-point error against the number of iterations at inference, with the update magnitude shrinking.'],
          ['It is efficient.', 'Section 4.4 and Figure 5: about 10 fps on 1088 by 436 video on a 1080Ti, about 20 fps for the small model; about 5.3M parameters for the full model.'],
        ]}
      />
      <p>
        SEA-RAFT (Wang, Lipson and Deng, ECCV 2024) changes the training and the start. Per its abstract, it trains with a mixture-of-Laplace loss, predicts an initial flow directly so that the iterations start closer and converge faster, and adds pre-training on rigid motion for better generalisation. The authors report the best published result on the Spring benchmark (end-point error 3.69, 1-pixel outlier rate 0.36) and runs at least 2.3 times faster than existing methods at competitive accuracy.
      </p>

      <H3>In practice: choosing a flow method</H3>
      <p>
        Choose by the motion you expect and the hardware you have, not by the leaderboard. Back to the two running examples. The fall detector needs a motion cue per camera at low cost; the stabilizer needs a global motion estimate per frame.
      </p>
      <Table label="Flow methods">
        <thead>
          <tr><th>Method</th><th>Hardware</th><th>Large motion</th><th>Density</th><th>What you pay</th></tr>
        </thead>
        <tbody>
          <tr><td>Lucas-Kanade (pyramidal)</td><td>CPU</td><td>moderate (pyramid)</td><td>sparse: corners</td><td>no weights; fails on textureless areas</td></tr>
          <tr><td>Farneback</td><td>CPU</td><td>moderate</td><td>dense</td><td>no weights; blurry boundaries, can underestimate fast motion</td></tr>
          <tr><td>RAFT</td><td>GPU</td><td>strong</td><td>dense</td><td>memory grows with (HW)^2; about 10 fps at 1088 by 436 on a 1080Ti</td></tr>
          <tr><td>SEA-RAFT</td><td>GPU</td><td>strong</td><td>dense</td><td>weights and a GPU; reported at least 2.3 times faster than existing methods</td></tr>
        </tbody>
      </Table>
      <p>
        For the stabilizer, a sparse method is enough: track about 200 corners with pyramidal Lucas-Kanade, fit a global motion with RANSAC (the model is a rotation-induced homography or, for small shake, a similarity), smooth the camera path over time and warp each frame to the smoothed path. The flow from rotation is depth-free, so a single model fits most points, and RANSAC rejects the points on moving objects. For the fall detector, dense flow is not the point. Compute Farneback on a downscaled grayscale frame, take a high percentile of the magnitude inside the person's box, and treat the spike as one input to the classifier, next to pose.
      </p>
      <Code lang="python" file="fall_flow.py">{String.raw`
import cv2
import numpy as np

rng = np.random.default_rng(1)
H, W, T = 144, 192, 40
bg = cv2.GaussianBlur(rng.normal(128, 40, (H, W)), (0, 0), 2.5)          # static textured background
body = cv2.GaussianBlur(rng.normal(128, 60, (60, 24)), (0, 0), 1.5)      # a textured "person", 60 x 24 px

def frame(t):
    """The person stands, then at t = 20 falls: height of the top edge follows free fall, then rests on the floor."""
    img = bg.copy()
    fall = max(0, t - 20)
    drop = min(64, 0.5 * 2.2 * fall ** 2)                                # px, constant acceleration
    top = int(20 + drop)
    img[top:top + 60, 80:104] = body
    return cv2.GaussianBlur(img, (0, 0), 1.0).clip(0, 255).astype(np.uint8)

frames = [frame(t) for t in range(T)]
print("frames", len(frames), frames[0].shape, frames[0].dtype)

def flow(a, b):                                                          # (H, W, 2), flow[v, u] = (du, dv)
    return cv2.calcOpticalFlowFarneback(a, b, None, 0.5, 4, 15, 3, 5, 1.2, 0)

mag = []
for t in range(T - 1):
    f = flow(frames[t], frames[t + 1])
    m = np.linalg.norm(f, axis=2)
    mag.append(np.percentile(m, 99))                                      # robust "how fast is the fastest thing"
mag = np.array(mag)
print("99th percentile flow magnitude (px/frame):")
print("  standing, t=0..19: max %.2f" % mag[:19].max())
print("  falling,  t=21..30: peak %.2f at t=%d" % (mag[20:30].max(), 20 + mag[20:30].argmax()))
print("  on the floor, t=36..38: max %.2f" % mag[35:].max())

# forward-backward consistency at the fastest frame
t = 20 + int(mag[20:30].argmax())
ff, fb = flow(frames[t], frames[t + 1]), flow(frames[t + 1], frames[t])
v, u = np.mgrid[0:H, 0:W].astype(np.float32)
bw = cv2.remap(fb, u + ff[..., 0], v + ff[..., 1], cv2.INTER_LINEAR)     # backward flow sampled where each pixel lands
err = np.linalg.norm(ff + bw, axis=2)                                    # a good match returns to the start
print(f"forward-backward error > 1 px on {(err > 1).mean():.1%} of pixels at t={t}")

# prints: frames 40 (144, 192) uint8
#         99th percentile flow magnitude (px/frame):
#           standing, t=0..19: max 0.00
#           falling,  t=21..30: peak 11.96 at t=25
#           on the floor, t=36..38: max 0.00
#         forward-backward error > 1 px on 5.5% of pixels at t=25
`}</Code>
      <FallFlowFig />
      <p>
        The synthetic person stands still, falls from frame 20 and lands near frame 28. The 99th percentile of the flow magnitude is zero while nothing moves and reaches 12 pixels per frame during the fall, so a threshold between them works as a motion gate. Notice the one frame pair, 26, where it reads 5.2 against a real 14 pixels: the large-motion failure of the previous section, on a texture of the kind a real room would have. A detector that depends on one frame's flow would need a margin, or the max over a short window. The last line is the forward-backward check, and the next block shows it for a learned model.
      </p>
      <p>
        <b><Term id="flow-forward-backward-check">Forward-backward consistency</Term>.</b> Compute the flow from frame A to B and from B to A. If the match is right, following the forward flow and then the backward flow from where you land returns to the start, so <M>{String.raw`\mathbf f_{AB}(\mathbf x) + \mathbf f_{BA}(\mathbf x + \mathbf f_{AB}(\mathbf x)) \approx 0`}</M>. Mask pixels where the round trip misses by more than about a pixel: those are occlusions, out-of-frame motion and mismatches, and the flow there is a guess. In the synthetic fall above, 5.5 percent of pixels fail at the peak frame. The same check works for any method; here it is for RAFT in torchvision.
      </p>
      <Code lang="python" file="raft_forward_backward.py">{String.raw`
# needs pretrained weights: torchvision downloads them on first use (internet), CPU is fine for a small image
import torch
import torch.nn.functional as F
from torchvision.models.optical_flow import raft_small, Raft_Small_Weights

weights = Raft_Small_Weights.DEFAULT
model = raft_small(weights=weights).eval()
preprocess = weights.transforms()                  # scales to [-1, 1]; H and W must be divisible by 8

@torch.no_grad()
def flow(a, b, iters=12):
    """a, b: (N, 3, H, W) RGB frames. Returns (N, 2, H, W) pixel flow after iters recurrent updates."""
    a, b = preprocess(a, b)
    return model(a, b, num_flow_updates=iters)[-1]  # the model returns the flow after every iteration

def warp(x, f):
    """Sample x (N, C, H, W) at pixel + flow f (N, 2, H, W): backward warping with bilinear interpolation."""
    n, _, h, w = x.shape
    v, u = torch.meshgrid(torch.arange(h), torch.arange(w), indexing="ij")
    grid = torch.stack([u, v]).float()[None] + f                      # (N, 2, H, W), pixel coordinates
    grid = torch.stack([2 * grid[:, 0] / (w - 1) - 1, 2 * grid[:, 1] / (h - 1) - 1], dim=-1)  # to [-1, 1]
    return F.grid_sample(x, grid, align_corners=True)

def forward_backward_fail(a, b, tol=1.0):
    """Fraction of pixels whose round trip a -> b -> a misses the start by more than tol pixels."""
    fw, bw = flow(a, b), flow(b, a)
    err = (fw + warp(bw, fw)).norm(dim=1)           # (N, H, W): forward flow plus backward flow at the landing point
    return (err > tol).float().mean().item()
`}</Code>
      <p>
        This block needs the pretrained weights, which torchvision downloads, so it is only compile-checked here, and the function logic was run with random weights to confirm the shapes. The input constraints are the ones to remember: height and width divisible by 8, and at least 128 pixels, because the correlation pyramid pools four times.
      </p>
      <GoesWrong
        title="Auto-exposure and lights break brightness constancy"
        symptom="At night the flow magnitude jumps over the whole frame when an infrared filter switches, a light turns on or the exposure adjusts, and the fall detector fires on frames where nobody moved."
        cause={<>The method assumes a point keeps its brightness. A global gain change adds a temporal derivative <M>{String.raw`I_t`}</M> everywhere with no motion behind it, and the flow solves for motion to explain it.</>}
        fix={<>Normalise brightness between frames (match mean and variance, or use gradient or edge images), ignore frames where the global brightness changes sharply, and require that motion is spatially localised: a spike that covers the whole frame is the camera or the light, not a person. In any case treat flow at textureless or dark regions as a guess.</>}
      />
      <p>
        A final word on what to expect. Flow fails at occlusions (a pixel that disappears has no match), under lighting changes, on textureless regions and on motion blur. Runtime and memory scale with resolution, so run at reduced size or tile the frame, then upsample, and set the iteration count as a budget. Pass single-channel <code>uint8</code> images to the classical functions: Farneback rejects a three-channel array, and the conversion should be <code>cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)</code> for an OpenCV-loaded image (not the RGB code), so that brightness matches between frames and runs.
      </p>

      <FurtherReading
        items={[
          { title: 'RAFT: Recurrent All-Pairs Field Transforms for Optical Flow', href: 'https://arxiv.org/abs/2003.12039', why: 'the paper behind modern flow; Section 3 and Figures 1 and 2 are the whole idea.' },
          { title: 'SEA-RAFT: Simple, Efficient, Accurate RAFT for Optical Flow', href: 'https://arxiv.org/abs/2405.14793', why: 'what to change when RAFT is too slow or generalises badly, in a short paper.' },
          { title: 'FFmpeg extract_mvs example', href: 'https://ffmpeg.org/doxygen/trunk/extract__mvs_8c_source.html', why: 'twenty lines that read the motion vectors your video file already contains.' },
        ]}
      />

      <Checks>
        <Check q="Within a 7 by 7 window an image edge has gradient (1, 0) everywhere. Which component of flow can you recover, and what do the structure-tensor eigenvalues look like?">
          <p>
            Only the component along the gradient, here the horizontal <i>u</i>. The constraint is <M>{String.raw`1 \cdot u + 0 \cdot v + I_t = 0`}</M>, so <M>{String.raw`u = -I_t`}</M> and <i>v</i> does not appear: the 49 constraint lines are all vertical and parallel. The tensor is <M>{String.raw`T = 49 \begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}`}</M> with eigenvalues 49 and 0. It is singular, so the least-squares solution is not unique, and software returns the minimum-norm answer with <M>{String.raw`v = 0`}</M>, which is a convention, not a measurement.
          </p>
        </Check>
        <Check q="Estimate the all-pairs correlation memory for a 1088 by 1920 image at 1/8 resolution in float16, and name one design choice that keeps it affordable.">
          <p>
            At 1/8 resolution the feature map is 136 by 240, which is 32,640 positions. The volume holds one dot product for each pair: <M>{String.raw`32640^2 \approx 1.07 \times 10^9`}</M> values, times 2 bytes is about 2.1 GB (the pooled pyramid adds about a third more). Working at 1/8 resolution is the first design choice: at full resolution the count would be <M>{String.raw`64^2 = 4096`}</M> times larger. The second is that each iteration only reads a small lookup window of radius <i>r</i> from the volume, at each pyramid level, instead of the whole array.
          </p>
        </Check>
        <Check q="You must track motion in a night-time dashcam stream at 30 fps on an embedded GPU. Pick a method, an input resolution and a rejection test, and say why.">
          <p>
            A RAFT-family model such as SEA-RAFT, chosen for large motion (a car at speed moves many pixels per frame) and for being the faster family, with a modest iteration count as a latency budget. Run it on downscaled frames, for example 640 by 360, because the cost grows with the resolution squared and the motion that matters is large. Keep to the divisible-by-8 and 128-pixel minimum. Reject with the forward-backward check at about one pixel, which costs a second pass (so measure the budget for two flows per frame, or run the check only on a subsample of frames), and also mask very dark pixels and frames where the global brightness changes, because noise and exposure changes break brightness constancy at night. If the latency budget cannot afford even that, fall back to sparse pyramidal Lucas-Kanade on tracked corners with a RANSAC global motion fit.
          </p>
        </Check>
      </Checks>
    </div>
  )
}
