import { useCallback, useEffect, useRef, useState } from 'react'
import { Controls, Readout, Select, Widget, columns, det, fmt, useAnimation, useNotebookValue, useUid, type Mat2, type Notebook, type Vec2 } from '../../../../components'
import { F_SHAPE, UNIT_SQUARE, VIEW_H, VIEW_W, XMAX, clampToView, fromSvg, mapPoly, placeLabels, polyPoints, setColumn, snap, toSvg } from '../gridTransformMath'
import { CUBE, CUBE_EDGES, CUBE_FACES, PRESETS2, PRESETS3, apply3, det3, handedness, matches2, matches3, morph2, morph3, project, shoelace, type Mat3 } from './detMath'
import { Entry } from './Entry'

const STEPS = 24
const NAMES2 = ['a11', 'a12', 'a21', 'a22']
const NAMES3 = ['a11', 'a12', 'a13', 'a21', 'a22', 'a23', 'a31', 'a32', 'a33']
const clampEntry = (v: number) => Math.max(-3, Math.min(3, v))
const F_AREA = shoelace(F_SHAPE)

const line = (a: Vec2, b: Vec2) => {
  const p = toSvg(a)
  const q = toSvg(b)
  return { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }
}

/** Follows a 2x2 matrix variable of a notebook, so editing a cell and running it moves the widget. */
function NbSync({ nb, name, onMatrix }: { nb: Notebook; name: string; onMatrix: (m: Mat2) => void }) {
  const v = useNotebookValue(nb, name)
  useEffect(() => {
    if (v && v.kind === 'ndarray' && v.shape.length === 2 && v.shape[0] === 2 && v.shape[1] === 2 && v.data.every((d) => d !== null)) {
      onMatrix(v.data.map((d) => Math.max(-3, Math.min(3, d as number))) as unknown as Mat2)
    }
  }, [v, onMatrix])
  return null
}

export type SignedAreaProps = {
  /** Notebook and variable name of a 2x2 matrix the widget should follow (optional). Entries are clamped to [-3, 3]. */
  follow?: { nb: Notebook; name: string }
}

export function SignedArea({ follow }: SignedAreaProps = {}) {
  const uid = useUid()
  const [mode, setMode] = useState<'2' | '3'>('2')
  const [A, setA] = useState<Mat2>([3, 1, 1, 2])
  const [B, setB] = useState<Mat3>([1.5, 0.5, 0, 0, 1, 0.5, 0.5, 0, 1.2])
  const svgRef = useRef<SVGSVGElement>(null)
  const dragging = useRef<0 | 1 | null>(null)
  const anim = useAnimation({ steps: STEPS, intervalMs: 90, autoplay: false, initial: 'end', hold: 6, onFrame: () => {} })
  const { goto } = anim

  const commit2 = (m: Mat2) => {
    setA(m)
    goto(STEPS)
  }
  const fromNotebook = useCallback(
    (m: Mat2) => {
      setA(m)
      setMode('2')
      goto(STEPS)
    },
    [goto],
  )
  const commit3 = (m: Mat3) => {
    setB(m)
    goto(STEPS)
  }
  const M2 = morph2(A, anim.t, STEPS)
  const M3 = morph3(B, anim.t, STEPS)
  const [c1, c2] = columns(M2)
  const d2 = det(M2)
  const d3 = det3(M3)
  const d = mode === '2' ? d2 : d3
  const flipped = d < -1e-9
  const morphing = anim.t < STEPS

  const moveHandle = (col: 0 | 1, p: Vec2) => commit2(setColumn(A, col, clampToView([snap(p[0]), snap(p[1])])))
  const onMove = (col: 0 | 1) => (e: React.PointerEvent) => {
    if (dragging.current !== col || !svgRef.current) return
    const ctm = svgRef.current.getScreenCTM()
    if (!ctm) return
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    moveHandle(col, fromSvg([pt.x, pt.y]))
  }
  const onKey = (col: 0 | 1) => (e: React.KeyboardEvent) => {
    const s = e.shiftKey ? 0.5 : 0.1
    const dv: Record<string, Vec2> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }
    const step = dv[e.key]
    if (!step) return
    e.preventDefault()
    const cur = columns(M2)[col]
    moveHandle(col, [cur[0] + step[0], cur[1] + step[1]])
  }
  const handle = (col: 0 | 1, v: Vec2) => {
    const tip = toSvg(clampToView(v))
    const name = col === 0 ? 'a1' : 'a2'
    return (
      <g
        key={col}
        className="m03-handle"
        tabIndex={0}
        role="slider"
        aria-label={`${name} tip: drag or use arrow keys. Shift moves by 0.5.`}
        aria-valuetext={`${name} = (${fmt(v[0], 1)}, ${fmt(v[1], 1)})`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          dragging.current = col
        }}
        onPointerMove={onMove(col)}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
        onKeyDown={onKey(col)}
      >
        <circle cx={tip[0]} cy={tip[1]} r={20} className="ring" />
        <circle cx={tip[0]} cy={tip[1]} r={7} className={col === 0 ? 'dot dot1' : 'dot dot2'} />
      </g>
    )
  }

  const origin = toSvg([0, 0])
  const tip1 = toSvg(clampToView(c1))
  const tip2 = toSvg(clampToView(c2))
  const [l1, l2] = placeLabels(origin, tip1, tip2, 16, VIEW_W, VIEW_H, 24, 14)
  const unitTicks = [-3, -2, -1, 1, 2, 3]

  const imgCube = CUBE.map((p) => project(apply3(M3, p)))
  const refCube = CUBE.map((p) => project(p))
  const ptsOf = (idx: number[], src: Vec2[]) => polyPoints(idx.map((i) => src[i]))

  const sign = flipped ? 'negative' : Math.abs(d) < 1e-9 ? 'zero' : 'positive'
  const entries2 = mode === '2'
  const preset2 = PRESETS2.find((p) => p.value !== 'custom' && matches2(p.m, A))?.value ?? 'custom'
  const preset3 = PRESETS3.find((p) => p.value !== 'custom' && matches3(p.m, B))?.value ?? 'custom'

  return (
    <Widget title="Signed area explorer" id="m03-signed-area" ref={anim.ref}>
      {follow && <NbSync nb={follow.nb} name={follow.name} onMatrix={fromNotebook} />}
      <div className="m03-root">
        <div className="m03-top">
          <Select label="Mode" value={mode} options={[{ value: '2', label: '2×2 area' }, { value: '3', label: '3×3 volume' }]} onChange={(v) => { setMode(v); goto(STEPS) }} />
          {entries2 ? (
            <Select label="Preset" value={preset2} options={PRESETS2.filter((p) => p.value !== 'custom' || preset2 === 'custom').map((p) => ({ value: p.value, label: p.label }))} onChange={(v) => { const p = PRESETS2.find((x) => x.value === v); if (p && v !== 'custom') commit2(p.m) }} />
          ) : (
            <Select label="Preset" value={preset3} options={PRESETS3.filter((p) => p.value !== 'custom' || preset3 === 'custom').map((p) => ({ value: p.value, label: p.label }))} onChange={(v) => { const p = PRESETS3.find((x) => x.value === v); if (p && v !== 'custom') commit3(p.m) }} />
          )}
        </div>
        <div className={entries2 ? 'm03-entries m03-e2' : 'm03-entries m03-e3'} role="group" aria-label="Matrix entries">
          {entries2
            ? NAMES2.map((n, i) => <Entry key={n} name={n} value={A[i]} onCommit={(v) => commit2(A.map((x, k) => (k === i ? clampEntry(v) : x)) as unknown as Mat2)} />)
            : NAMES3.map((n, i) => <Entry key={n} name={n} value={B[i]} onCommit={(v) => commit3(B.map((x, k) => (k === i ? clampEntry(v) : x)) as unknown as Mat3)} />)}
        </div>
        <svg
          ref={svgRef}
          className="m03-svg"
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role="img"
          aria-label={entries2 ? `The unit square and the letter F mapped by the matrix. The image of the unit square is a parallelogram of signed area ${fmt(d2)}.` : `The unit cube mapped by the 3 by 3 matrix to a slanted box of signed volume ${fmt(d3)}.`}
        >
          <defs>
            <clipPath id={`${uid}clip`}><rect x={0} y={0} width={VIEW_W} height={VIEW_H} /></clipPath>
            <marker id={`${uid}a1`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse"><path className="m03-ah1" d="M0,0 L10,5 L0,10 z" /></marker>
            <marker id={`${uid}a2`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse"><path className="m03-ah-b" d="M0,0 L10,5 L0,10 z" /></marker>
          </defs>
          <g clipPath={`url(#${uid}clip)`}>
            {unitTicks.map((k) => <line key={`v${k}`} {...line([k, -3], [k, 3])} className="m03-grid" />)}
            {unitTicks.map((k) => <line key={`h${k}`} {...line([-XMAX, k], [XMAX, k])} className="m03-grid" />)}
            <line {...line([-XMAX, 0], [XMAX, 0])} className="m03-axis" />
            <line {...line([0, -3], [0, 3])} className="m03-axis" />
            {entries2 ? (
              <>
                <polygon className="m03-ghost" points={polyPoints(UNIT_SQUARE)} />
                <polygon className={flipped ? 'm03-sq flip' : 'm03-sq'} points={polyPoints(mapPoly(M2, UNIT_SQUARE))} />
                <polygon className="m03-shape" points={polyPoints(mapPoly(M2, F_SHAPE))} />
                <line className="m03-arrow1" x1={origin[0]} y1={origin[1]} x2={tip1[0]} y2={tip1[1]} markerEnd={`url(#${uid}a1)`} />
                <line className="m03-arrow2" x1={origin[0]} y1={origin[1]} x2={tip2[0]} y2={tip2[1]} markerEnd={`url(#${uid}a2)`} />
              </>
            ) : (
              <>
                {CUBE_EDGES.map(([i, j], k) => <line key={`r${k}`} {...line(refCube[i], refCube[j])} className="m03-ghost-line" />)}
                {CUBE_FACES.map((f, k) => <polygon key={`f${k}`} className={flipped ? 'm03-face flip' : 'm03-face'} points={ptsOf(f, imgCube)} />)}
                {CUBE_EDGES.map(([i, j], k) => <line key={`e${k}`} {...line(imgCube[i], imgCube[j])} className={flipped ? 'm03-edge flip' : 'm03-edge'} />)}
                <line {...line([0, 0], project(apply3(M3, [1, 0, 0])))} className="m03-arrow1" />
                <line {...line([0, 0], project(apply3(M3, [0, 1, 0])))} className="m03-arrow2" />
                <line {...line([0, 0], project(apply3(M3, [0, 0, 1])))} className="m03-arrow3" />
              </>
            )}
          </g>
          {entries2 && (
            <>
              <text className="t t-b m03-lab m03-lab1" x={l1.x} y={l1.y} textAnchor={l1.anchor}>a1</text>
              <text className="t t-b m03-lab m03-lab2" x={l2.x} y={l2.y} textAnchor={l2.anchor}>a2</text>
              {handle(0, c1)}
              {handle(1, c2)}
            </>
          )}
        </svg>
        <Controls anim={anim} label="Animate from identity" />
        <Readout live>
          <div className={flipped ? 'm03-pre m03-neg' : 'm03-pre'}>
            {morphing ? `morph ${Math.round((100 * anim.t) / STEPS)}% (identity to A)\n` : 'A\n'}
            {entries2
              ? `det A = ${fmt(d2)}  (${sign})\ne1 to e2 becomes a1 to a2: ${handedness(d2)}\narea of image of the square = ${fmt(Math.abs(d2))}\narea of image of F / area of F = ${fmt(shoelace(mapPoly(M2, F_SHAPE)) / F_AREA)}`
              : `det A = ${fmt(d3)}  (${sign})\nvolume of the image of the cube = ${fmt(Math.abs(d3))}\n${Math.abs(d3) < 1e-9 ? 'flat box: the three columns lie in one plane' : d3 < 0 ? 'handedness flipped (mirror image)' : 'handedness kept'}`}
          </div>
        </Readout>
      </div>
    </Widget>
  )
}

