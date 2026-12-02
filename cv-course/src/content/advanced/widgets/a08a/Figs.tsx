import { useUid } from '../../../../components'
import { CIRCLES, sphereTrace } from './trace'

function Axis({ x, y, dx, dy, label, cls, id }: { x: number; y: number; dx: number; dy: number; label: string; cls: string; id: string }) {
  return (
    <g>
      <line className={cls} x1={x} y1={y} x2={x + dx} y2={y + dy} markerEnd={`url(#${id})`} />
      <text className="wt-b" x={x + dx * 1.25} y={y + dy * 1.25 + 4} textAnchor="middle">{label}</text>
    </g>
  )
}

/** The same camera drawn with OpenGL/NeRF axes (left) and OpenCV axes (right): y and z are flipped. */
export function CameraFramesFig() {
  const uid = useUid()
  const id = `${uid}a`
  const cam = (cx: number) => (
    <g>
      <rect className="s-box" x={cx - 18} y={90} width={36} height={26} rx={4} />
      <path className="s-box" d={`M${cx - 18} 90 L${cx - 28} 78 H${cx + 28} L${cx + 18} 90 z`} />
    </g>
  )
  return (
    <svg viewBox="0 0 480 200" role="img" aria-label="Two copies of the same camera. In the NeRF and OpenGL convention x is right, y is up and the camera looks along minus z. In the OpenCV convention x is right, y is down and the camera looks along plus z.">
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
        </marker>
      </defs>
      <text className="wt-b" x={120} y={20} textAnchor="middle">NeRF codebases (OpenGL)</text>
      <text className="wt-b" x={360} y={20} textAnchor="middle">this course (OpenCV)</text>
      {cam(120)}
      {cam(360)}
      <Axis x={120} y={103} dx={46} dy={0} label="x" cls="w-arrow" id={id} />
      <Axis x={120} y={103} dx={0} dy={-50} label="y" cls="w-arrow w-arrow-trans" id={id} />
      <Axis x={120} y={103} dx={-30} dy={30} label="z" cls="w-arrow w-arrow-rot" id={id} />
      <Axis x={360} y={103} dx={46} dy={0} label="x" cls="w-arrow" id={id} />
      <Axis x={360} y={103} dx={0} dy={50} label="y" cls="w-arrow w-arrow-trans" id={id} />
      <Axis x={360} y={103} dx={30} dy={-30} label="z" cls="w-arrow w-arrow-rot" id={id} />
      <text className="wt" x={120} y={178} textAnchor="middle">looks along -z, y up</text>
      <text className="wt" x={360} y={178} textAnchor="middle">looks along +z, y down</text>
    </svg>
  )
}

/** Sphere tracing a 2D scene: each circle is the largest ball around the point that cannot contain the surface. */
export function SphereTraceFig() {
  const tr = sphereTrace([16, 96], [1, 0.1])
  return (
    <svg viewBox="0 0 480 220" role="img" aria-label="A ray stepping toward two circles. At each step a circle shows the safe distance, which equals the signed distance at that point. The steps shrink as the ray nears the surface.">
      <rect className="w-box" x={0} y={0} width={480} height={220} />
      {CIRCLES.map((k, i) => (
        <circle key={i} className="s-acc" cx={k.c[0]} cy={k.c[1]} r={k.r} fill="none" strokeWidth={2} />
      ))}
      {tr.radii.map((r, i) => (
        <circle key={i} className="w-grid" cx={tr.points[i][0]} cy={tr.points[i][1]} r={r} />
      ))}
      <polyline className="w-chain" points={tr.points.map((p) => p.join(',')).join(' ')} />
      {tr.points.map((p, i) => (
        <circle key={i} className="w-dot" cx={p[0]} cy={p[1]} r={3} />
      ))}
      <text className="wt" x={8} y={212}>{tr.points.length} points: big steps in open space, tiny ones near the surface</text>
    </svg>
  )
}

/** Scene coordinate regression: patch to 3D point, then pose from many pairs. */
export function ScrFig() {
  const uid = useUid()
  const id = `${uid}a`
  const boxes = [
    { x: 4, a: 'Image patch', b: 'pixel (u, v)' },
    { x: 126, a: 'Network', b: 'weights = map' },
    { x: 248, a: '3D point Y', b: 'scene frame' },
    { x: 370, a: 'PnP + RANSAC', b: 'camera pose' },
  ]
  return (
    <svg viewBox="0 0 480 110" role="img" aria-label="A pipeline: image patch, network, predicted 3D scene point, then PnP with RANSAC gives the camera pose">
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path d="M0 0 L10 5 L0 10 z" className="s-accf" />
        </marker>
      </defs>
      {boxes.map((bx, i) => (
        <g key={bx.a}>
          <rect className="s-box" x={bx.x} y={24} width={106} height={52} rx={6} />
          <text className="wt-b" x={bx.x + 53} y={46} textAnchor="middle">{bx.a}</text>
          <text className="wt" x={bx.x + 53} y={64} textAnchor="middle">{bx.b}</text>
          {i < 3 && <line className="s-line" x1={bx.x + 108} x2={bx.x + 122} y1={50} y2={50} markerEnd={`url(#${id})`} />}
        </g>
      ))}
      <text className="wt" x={240} y={100} textAnchor="middle">no image pairs, no matching: the map lives in the weights</text>
    </svg>
  )
}
