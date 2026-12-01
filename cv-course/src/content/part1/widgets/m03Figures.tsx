import type { ReactNode } from 'react'
import { useUid } from '../../../components'

type P = [number, number]
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]]
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]]
const mul = (a: P, s: number): P => [a[0] * s, a[1] * s]
const unit = (a: P): P => mul(a, 1 / Math.hypot(a[0], a[1]))
const dot2 = (a: P, b: P) => a[0] * b[0] + a[1] * b[1]
const pt = (p: P) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`

/** A labelled box with one or two lines of text. */
function Box({ x, y, w, h, lines, cls = 's-box', tcls = '' }: { x: number; y: number; w: number; h: number; lines: string[]; cls?: string; tcls?: string }) {
  return (
    <g>
      <rect className={cls} x={x} y={y} width={w} height={h} rx={5} />
      {lines.map((l, i) => (
        <text key={i} className={`t mid ${i === 0 ? 't-b' : 't-s'} ${tcls}`} x={x + w / 2} y={y + h / 2 + (i - (lines.length - 1) / 2) * 15 + 4}>{l}</text>
      ))}
    </g>
  )
}

/** Epipolar geometry in the epipolar plane: two cameras, one scene point, epipoles. */
export function EpipolarGeometryFig() {
  const f = 70
  const half = 52
  const C1: P = [150, 215]
  const C2: P = [470, 215]
  const a1 = unit([0.35, -1])
  const a2 = unit([-0.2, -1])
  const X: P = [330, 55]
  const plane = (C: P, a: P) => {
    const c = add(C, mul(a, f))
    const d: P = [-a[1], a[0]]
    return { c, d, p0: sub(c, mul(d, half)), p1: add(c, mul(d, half)), a }
  }
  const pl1 = plane(C1, a1)
  const pl2 = plane(C2, a2)
  const hit = (C: P, T: P, pl: ReturnType<typeof plane>): P => {
    const dir = sub(T, C)
    const s = dot2(sub(pl.c, C), pl.a) / dot2(dir, pl.a)
    return add(C, mul(dir, s))
  }
  const x1 = hit(C1, X, pl1)
  const x2 = hit(C2, X, pl2)
  const e1 = hit(C1, C2, pl1)
  const e2 = hit(C2, C1, pl2)
  return (
    <svg viewBox="0 0 640 290" role="img" aria-label="Two cameras with centers C1 and C2 and a scene point X. The plane through C1, C2 and X is the page. Each image plane appears as a line. The ray from C1 through X meets image 1 at x1, and the baseline meets image 1 at the epipole e1. The same holds for camera 2, so the epipolar line of x1 in image 2 is the line through e2 and x2.">
      <polygon className="s-acc" points={`${pt(C1)} ${pt(C2)} ${pt(X)}`} style={{ opacity: 0.35 }} />
      <line className="s-line s-dash" x1={C1[0]} y1={C1[1]} x2={C2[0]} y2={C2[1]} />
      <line className="s-line" x1={C1[0]} y1={C1[1]} x2={X[0]} y2={X[1]} />
      <line className="s-line" x1={C2[0]} y1={C2[1]} x2={X[0]} y2={X[1]} />
      {[pl1, pl2].map((p, i) => <line key={i} className="s-lineacc" x1={p.p0[0]} y1={p.p0[1]} x2={p.p1[0]} y2={p.p1[1]} />)}
      <line className="s-grid s-dash" x1={pl1.p1[0]} y1={pl1.p1[1]} x2={e1[0]} y2={e1[1]} />
      <line className="s-grid s-dash" x1={pl2.p0[0]} y1={pl2.p0[1]} x2={e2[0]} y2={e2[1]} />
      {[C1, C2].map((c, i) => <circle key={i} className="s-accf" cx={c[0]} cy={c[1]} r={5} />)}
      <circle className="s-heatf" cx={X[0]} cy={X[1]} r={5} />
      {[x1, x2].map((p, i) => <circle key={i} className="s-heatf" cx={p[0]} cy={p[1]} r={4} />)}
      {[e1, e2].map((p, i) => <circle key={i} className="s-okf" cx={p[0]} cy={p[1]} r={4} />)}
      <text className="t t-b" x={C1[0] + 4} y={C1[1] + 20}>C1</text>
      <text className="t t-b" x={C2[0] - 4} y={C2[1] + 20} textAnchor="end">C2</text>
      <text className="t t-b t-heat" x={X[0] + 10} y={X[1] + 4}>X</text>
      <text className="t t-heat" x={x1[0] - 8} y={x1[1] - 8} textAnchor="end">x1</text>
      <text className="t t-heat" x={x2[0] + 8} y={x2[1] - 8}>x2</text>
      <text className="t t-s" x={e1[0]} y={e1[1] + 20} textAnchor="middle">e1 (image of C2)</text>
      <text className="t t-s" x={e2[0]} y={e2[1] - 12} textAnchor="middle">e2 (image of C1)</text>
      <text className="t t-s mid" x={270} y={207}>baseline</text>
      <text className="t t-s" x={pl1.p0[0] - 6} y={pl1.p0[1] - 6} textAnchor="end">image 1</text>
      <text className="t t-s" x={pl2.p1[0] + 6} y={pl2.p1[1] - 6}>image 2</text>
      <text className="t t-acc" x={330} y={150} textAnchor="middle">epipolar plane</text>
      <text className="t t-s" x={10} y={266}>The page is the epipolar plane, so each image plane is seen edge-on.</text>
      <text className="t t-s" x={10} y={282}>The epipolar line l2 is the line through e2 and x2: here, the whole image-2 line.</text>
    </svg>
  )
}

/** The four (R, t) candidates and the cheirality outcome. */
export function FourPosesFig() {
  const panels: { title: string; sub: string; right: boolean; down: boolean; xBelow: boolean; ok: [boolean, boolean] }[] = [
    { title: 'A: (Ra, t)', sub: 'in front of both', right: true, down: false, xBelow: false, ok: [true, true] },
    { title: 'B: (Ra, −t)', sub: 'behind both', right: false, down: false, xBelow: true, ok: [false, false] },
    { title: 'C: (Rb, t)', sub: 'behind camera 2', right: true, down: true, xBelow: false, ok: [true, false] },
    { title: 'D: (Rb, −t)', sub: 'behind camera 1', right: false, down: true, xBelow: true, ok: [false, true] },
  ]
  const cam = (x: number, y: number, down: boolean, label: string, ok: boolean) => (
    <g>
      <polygon className={ok ? 's-acc' : 's-heat'} points={down ? `${x - 9},${y - 8} ${x + 9},${y - 8} ${x},${y + 10}` : `${x - 9},${y + 8} ${x + 9},${y + 8} ${x},${y - 10}`} />
      <text className="t t-s mid" x={x} y={down ? y - 14 : y + 22}>{label}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 700 190" role="img" aria-label="Four panels, each with camera 1 and camera 2 as triangles pointing in their viewing direction and the triangulated point as a dot. In panel A the point is in front of both cameras. In B it is behind both. In C and D camera 2 is rotated 180 degrees about the baseline and the point is in front of only one camera.">
      {panels.map((p, i) => {
        const ox = 10 + i * 172
        const c1: P = [ox + 86, 110]
        const c2: P = [ox + (p.right ? 130 : 42), 110]
        const X: P = [ox + 86, p.xBelow ? 146 : 40]
        return (
          <g key={p.title}>
            <rect className="s-panel" x={ox} y={4} width={164} height={180} rx={6} />
            <text className="t t-b" x={ox + 8} y={20}>{p.title}</text>
            <line className="s-grid" x1={c1[0]} y1={c1[1]} x2={X[0]} y2={X[1]} />
            <line className="s-grid" x1={c2[0]} y1={c2[1]} x2={X[0]} y2={X[1]} />
            {cam(c1[0], c1[1], false, 'cam 1', p.ok[0])}
            {cam(c2[0], c2[1], p.down, 'cam 2', p.ok[1])}
            <circle className={p.ok[0] && p.ok[1] ? 's-okf' : 's-heatf'} cx={X[0]} cy={X[1]} r={4.5} />
            <text className={`t t-s ${p.ok[0] && p.ok[1] ? 't-acc' : 't-heat'}`} x={ox + 8} y={176}>{p.sub}</text>
          </g>
        )
      })}
    </svg>
  )
}

/** A rectified stereo rig seen from above, with the similar-triangles relation Z = f B / d. */
export function StereoRigFig() {
  const f = 60
  const CL: P = [210, 200]
  const CR: P = [410, 200]
  const X: P = [290, 40]
  const Z = CL[1] - X[1]
  const xl = CL[0] + (f * (X[0] - CL[0])) / Z
  const xr = CR[0] + (f * (X[0] - CR[0])) / Z
  const yp = CL[1] - f
  return (
    <svg viewBox="0 0 640 240" role="img" aria-label="Top view of a rectified stereo pair. Two cameras a baseline B apart look up the page at a point at depth Z. The point appears at uL in the left image and uR in the right image. The disparity d = uL minus uR equals f B over Z.">
      <line className="s-line s-dash" x1={CL[0]} y1={CL[1]} x2={CR[0]} y2={CR[1]} />
      <line className="s-line" x1={CL[0]} y1={CL[1]} x2={X[0]} y2={X[1]} />
      <line className="s-line" x1={CR[0]} y1={CR[1]} x2={X[0]} y2={X[1]} />
      {[CL, CR].map((c, i) => <line key={i} className="s-lineacc" x1={c[0] - 55} y1={yp} x2={c[0] + 55} y2={yp} />)}
      {[CL, CR].map((c, i) => <circle key={i} className="s-accf" cx={c[0]} cy={c[1]} r={5} />)}
      <circle className="s-heatf" cx={X[0]} cy={X[1]} r={5} />
      <circle className="s-heatf" cx={xl} cy={yp} r={4} />
      <circle className="s-heatf" cx={xr} cy={yp} r={4} />
      <line className="s-grid s-dash" x1={X[0]} y1={X[1]} x2={X[0]} y2={CL[1]} />
      <text className="t t-s" x={X[0] + 6} y={120}>Z</text>
      <text className="t t-s mid" x={310} y={218}>baseline B</text>
      <text className="t t-b" x={CL[0] - 10} y={CL[1] + 18} textAnchor="end">left</text>
      <text className="t t-b" x={CR[0] + 10} y={CR[1] + 18}>right</text>
      <text className="t t-heat" x={xl} y={yp - 8} textAnchor="middle">uL</text>
      <text className="t t-heat" x={xr} y={yp - 8} textAnchor="middle">uR</text>
      <text className="t t-b t-heat" x={X[0] + 10} y={X[1] + 4}>X</text>
      <text className="t" x={12} y={34}>d = uL − uR</text>
      <text className="t t-b t-acc" x={12} y={58}>Z = f B / d</text>
      <text className="t t-s" x={12} y={80}>similar triangles:</text>
      <text className="t t-s" x={12} y={96}>f / Z = d / B</text>
      <text className="t t-s" x={12} y={118}>here f = 60, B = 200,</text>
      <text className="t t-s" x={12} y={134}>Z = 160, so d = 75</text>
    </svg>
  )
}

/** Structure-from-motion pipeline. */
export function SfmPipelineFig() {
  const uid = useUid()
  const a = `${uid}a`
  const row1 = [['Images', 'N photos'], ['Features', 'SIFT or learned'], ['Matching', 'ratio test, pairs'], ['Verify', 'E or F + RANSAC']]
  const row2 = [['Init pair', 'E, recoverPose'], ['Register', 'PnP + RANSAC'], ['Triangulate', 'new 3D points'], ['Bundle adjust', 'LM, robust loss']]
  return (
    <svg viewBox="0 0 700 250" role="img" aria-label="Structure from motion pipeline: images, features, matching, geometric verification, then an initial pair, registering the next image with PnP, triangulating new points and bundle adjustment, looping back to register the next image, ending in poses and a sparse point cloud.">
      <defs>
        <marker id={a} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah" d="M0,0 L10,5 L0,10 z" /></marker>
      </defs>
      {row1.map(([t, s], i) => <Box key={t} x={10 + i * 172} y={12} w={140} h={50} lines={[t, s]} />)}
      {row1.slice(0, 3).map((_, i) => <line key={i} className="s-line" x1={152 + i * 172} y1={37} x2={180 + i * 172} y2={37} markerEnd={`url(#${a})`} />)}
      <path className="s-line" d="M 524 62 V 82 H 80 V 100" markerEnd={`url(#${a})`} />
      {row2.map(([t, s], i) => <Box key={t} x={10 + i * 172} y={102} w={140} h={50} lines={[t, s]} cls={i === 3 ? 's-heat' : 's-acc'} />)}
      {row2.slice(0, 3).map((_, i) => <line key={i} className="s-line" x1={152 + i * 172} y1={127} x2={180 + i * 172} y2={127} markerEnd={`url(#${a})`} />)}
      <path className="s-lineheat" d="M 612 152 V 178 H 238 V 154" markerEnd={`url(#${a})`} fill="none" />
      <text className="t t-s t-heat" x={420} y={172} textAnchor="middle">repeat for the next image</text>
      <Box x={110} y={196} w={480} h={44} lines={['Output: camera poses (R, t per image) and a sparse 3D point cloud']} cls="s-ok" />
    </svg>
  )
}

/** SLAM block diagram. */
export function SlamFig() {
  const uid = useUid()
  const a = `${uid}s`
  return (
    <svg viewBox="0 0 680 250" role="img" aria-label="A SLAM system: camera frames enter a tracking thread that estimates the pose against a map every frame; local mapping adds keyframes and points and runs local bundle adjustment; loop closing recognizes revisited places and corrects drift through a pose graph. All three read and write the shared map.">
      <defs>
        <marker id={a} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah" d="M0,0 L10,5 L0,10 z" /></marker>
      </defs>
      <Box x={10} y={88} w={100} h={50} lines={['Camera', 'frames, IMU']} />
      <line className="s-line" x1={112} y1={113} x2={148} y2={113} markerEnd={`url(#${a})`} />
      <Box x={150} y={20} w={180} h={70} lines={['Tracking', 'every frame: pose by', 'matching to the map']} cls="s-acc" />
      <Box x={150} y={160} w={180} h={70} lines={['Local mapping', 'keyframes, new points,', 'local bundle adjustment']} cls="s-acc" />
      <Box x={480} y={20} w={190} h={70} lines={['Loop closing', 'place recognition,', 'pose-graph optimization']} cls="s-heat" />
      <Box x={390} y={104} w={140} h={50} lines={['Map', 'keyframes, points']} cls="s-ok" />
      <line className="s-line" x1={332} y1={55} x2={388} y2={118} markerEnd={`url(#${a})`} />
      <line className="s-line" x1={332} y1={195} x2={388} y2={142} markerEnd={`url(#${a})`} />
      <line className="s-lineheat" x1={535} y1={92} x2={470} y2={102} markerEnd={`url(#${a})`} />
      <line className="s-line" x1={240} y1={92} x2={240} y2={158} markerEnd={`url(#${a})`} />
      <text className="t t-s" x={248} y={128}>new keyframe</text>
      <text className="t t-s" x={520} y={190} textAnchor="middle">fixes drift when the</text>
      <text className="t t-s" x={520} y={206} textAnchor="middle">camera returns somewhere</text>
    </svg>
  )
}

/** Classical versus learned reconstruction pipelines with shared outputs. */
export function ClassicalVsLearnedFig() {
  const uid = useUid()
  const a = `${uid}l`
  const top = ['Features', 'Matching', 'RANSAC', 'Triang. + BA']
  const mid = ['Learned kpts', 'Learned match', 'RANSAC', 'Triang. + BA']
  return (
    <svg viewBox="0 0 720 330" role="img" aria-label="Three stacked pipelines. Top: classical, SIFT or ORB features, matching, RANSAC, triangulation and bundle adjustment. Middle: hybrid, learned features and a learned matcher, then the same RANSAC and bundle adjustment. Bottom: a feed-forward network maps images directly to pointmaps, depth and poses. All three produce camera poses, depth and 3D points.">
      <defs>
        <marker id={a} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah" d="M0,0 L10,5 L0,10 z" /></marker>
      </defs>
      <text className="t t-b" x={10} y={16}>Classical</text>
      {top.map((t, i) => <Box key={t} x={10 + i * 130} y={24} w={112} h={40} lines={[t]} />)}
      {[0, 1, 2].map((i) => <line key={i} className="s-line" x1={124 + i * 130} y1={44} x2={138 + i * 130} y2={44} markerEnd={`url(#${a})`} />)}
      <text className="t t-b" x={10} y={96}>Learned matching, geometric back end</text>
      {mid.map((t, i) => <Box key={t} x={10 + i * 130} y={104} w={112} h={40} lines={[t]} cls={i < 2 ? 's-heat' : 's-box'} />)}
      {[0, 1, 2].map((i) => <line key={i} className="s-line" x1={124 + i * 130} y1={124} x2={138 + i * 130} y2={124} markerEnd={`url(#${a})`} />)}
      <text className="t t-b" x={10} y={176}>Feed-forward</text>
      <Box x={10} y={184} w={242} h={40} lines={['One network pass over all images']} cls="s-heat" />
      <line className="s-line" x1={254} y1={204} x2={268} y2={204} markerEnd={`url(#${a})`} />
      <Box x={270} y={184} w={242} h={40} lines={['pointmaps, depth, poses, rays']} cls="s-heat" />
      <rect className="s-ok" x={560} y={20} width={150} height={204} rx={6} />
      <text className="t t-b mid" x={635} y={46}>shared outputs</text>
      {['camera poses', 'depth maps', '3D points'].map((s, i) => <text key={s} className="t mid" x={635} y={80 + i * 28}>{s}</text>)}
      {[44, 124, 204].map((y) => <line key={y} className="s-lineacc" x1={530} y1={y} x2={558} y2={y} markerEnd={`url(#${a})`} />)}
      <text className="t t-s" x={10} y={250}>Geometry audits the learned parts: RANSAC on learned matches, bundle adjustment on learned tracks.</text>
      <text className="t t-s" x={10} y={268}>Feed-forward models trade that audit trail for speed and robustness on hard, low-texture or few-view inputs.</text>
      <text className="t t-s" x={10} y={286}>Magenta boxes are the learned components.</text>
    </svg>
  )
}

export type { ReactNode }
