import { useEffect, useMemo, useRef, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, clamp, homographyDLT, applyH, ransacIterations, useAnimation, useUid, type Vec2 } from '../../../components'
import {
  N_MATCHES, OUT_CORNERS, PANEL_H, PANEL_W, START_CORNERS, TRUE_CORNERS, cornerError, inlierRatio, makeMatches, productPolys, rectifyH, ransacTrace, shelfProducts,
} from './m02Homography'
import { fmtMat, svgPoint } from './m02Util'

const OX1 = 10
const OX2 = 350
const OY = 22
const MORPH = 12
const ITERS = 60
const poly = (pts: Vec2[]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
const CORNER_NAMES = ['top-left', 'top-right', 'bottom-right', 'bottom-left']
const CORNER_OPTS = CORNER_NAMES.map((l, i) => ({ value: i, label: l }))

export function HomographyLab() {
  const uid = useUid()
  const [mode, setMode] = useState<'rectify' | 'ransac'>('rectify')
  const [handles, setHandles] = useState<Vec2[]>(START_CORNERS)
  const [sel, setSel] = useState(0)
  const [frac, setFrac] = useState(0.4)
  const [thr, setThr] = useState(3)
  const drag = useRef<number | null>(null)
  const anim = useAnimation({ steps: mode === 'rectify' ? MORPH : ITERS, intervalMs: mode === 'rectify' ? 90 : 350, autoplay: false, initial: 0, hold: 6, onFrame: () => {} })
  const { goto } = anim
  useEffect(() => goto(0), [mode, frac, thr, goto])
  const t = anim.t

  const products = useMemo(() => shelfProducts(), [])
  const matches = useMemo(() => makeMatches(frac), [frac])
  const trace = useMemo(() => ransacTrace(matches, ITERS, thr), [matches, thr])

  const disp: Vec2[] = mode === 'rectify' ? handles.map((h, i) => [h[0] + ((TRUE_CORNERS[i][0] - h[0]) * t) / MORPH, h[1] + ((TRUE_CORNERS[i][1] - h[1]) * t) / MORPH] as Vec2) : handles
  const commit = (next: Vec2[]) => {
    setHandles(next)
    if (t !== 0) goto(0)
  }
  const moveHandle = (i: number, p: Vec2) => commit(disp.map((h, k) => (k === i ? ([clamp(p[0], 0, PANEL_W), clamp(p[1], 0, PANEL_H)] as Vec2) : h)))

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (drag.current === null) return
    const [x, y] = svgPoint(e, e.currentTarget, 680, 294)
    moveHandle(drag.current, [x - OX1, y - OY])
  }
  const key = (i: number) => (e: React.KeyboardEvent) => {
    const s = e.shiftKey ? 10 : 2
    const d: Record<string, Vec2> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }
    if (d[e.key]) {
      e.preventDefault()
      moveHandle(i, [disp[i][0] + d[e.key][0], disp[i][1] + d[e.key][1]])
    }
  }

  const pp = productPolys(products, disp)
  const Hr = rectifyH(disp)
  const w = inlierRatio(matches)
  const wc = clamp(w, 0.001, 0.999)
  const Nform = Math.max(1, ransacIterations(0.99, wc, 4))
  const frame = t > 0 ? trace[t - 1] : null
  const bestH = frame?.bestH ?? null
  const finalRefit = t === ITERS && frame && frame.best.length >= 4 ? homographyDLT(frame.best.map((i) => matches[i].src), frame.best.map((i) => matches[i].dst)) : null

  return (
    <Widget title="Homography and RANSAC lab" id="homography-lab" ref={anim.ref}>
      <Controls anim={anim} speeds={[1, 2, 4]} label="Lab controls">
        <Select label="Mode" value={mode} onChange={setMode} options={[{ value: 'rectify', label: 'Rectify the shelf' }, { value: 'ransac', label: 'RANSAC on matches' }]} />
        {mode === 'rectify' ? (
          <>
            <Select label="Corner" value={sel} onChange={setSel} options={CORNER_OPTS} />
            <Slider label="u" min={0} max={PANEL_W} step={1} value={Math.round(disp[sel][0])} onChange={(v) => moveHandle(sel, [v, disp[sel][1]])} unit="px" />
            <Slider label="v" min={0} max={PANEL_H} step={1} value={Math.round(disp[sel][1])} onChange={(v) => moveHandle(sel, [disp[sel][0], v])} unit="px" />
            <button type="button" className="btn" onClick={() => commit(START_CORNERS)}>Scramble corners</button>
          </>
        ) : (
          <>
            <Slider label="Outlier fraction" min={0} max={0.8} step={0.05} value={frac} onChange={setFrac} format={(v) => `${Math.round(v * 100)}%`} />
            <Slider label="Threshold" min={1} max={8} step={0.5} value={thr} onChange={setThr} unit="px" />
          </>
        )}
      </Controls>
      <div className="fig-scroll wide">
        <svg
          viewBox="0 0 680 294"
          role="img"
          aria-label={mode === 'rectify' ? 'Left: a skewed photo of a shelf with product rectangles and four draggable corner handles. Right: the rectified shelf produced by the homography from the four handles.' : 'Left and right: two views with point matches. Sampled matches, hypothesis inliers and the best model so far are highlighted as RANSAC iterates.'}
          style={{ width: '100%', minWidth: 680, display: 'block' }}
          onPointerMove={onMove}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          <defs>
            <clipPath id={`${uid}c1`}><rect x={0} y={0} width={PANEL_W} height={PANEL_H} /></clipPath>
          </defs>
          <text className="t t-s" x={OX1} y={14}>{mode === 'rectify' ? 'photo: drag the four handles onto the bay corners' : 'view 1: matches'}</text>
          <text className="t t-s" x={OX2} y={14}>{mode === 'rectify' ? 'rectified: H from the handles' : 'view 2: matches and hypothesis'}</text>
          <g transform={`translate(${OX1},${OY})`}>
            <rect className="s-panel" x={0} y={0} width={PANEL_W} height={PANEL_H} />
            {mode === 'rectify' ? (
              <g clipPath={`url(#${uid}c1)`}>
                <polygon className="s-grid s-dash" points={poly(TRUE_CORNERS)} />
                {pp.photo.map((q, i) => <polygon key={i} className="s-box" points={poly(q)} />)}
                <polygon className="s-lineacc" points={poly(disp)} />
              </g>
            ) : (
              <g>
                {matches.map((m, i) => {
                  const st = frame ? (frame.sample.includes(i) ? 'h' : frame.inliers.includes(i) ? 'a' : frame.best.includes(i) ? 'b' : 'm') : 'm'
                  return <circle key={i} cx={m.src[0]} cy={m.src[1]} r={st === 'h' ? 5 : 3.2} className={st === 'h' ? 's-heatf' : st === 'a' ? 's-accf' : st === 'b' ? 's-okf' : 's-waste'} />
                })}
              </g>
            )}
          </g>
          <g transform={`translate(${OX2},${OY})`}>
            <rect className="s-panel" x={0} y={0} width={PANEL_W} height={PANEL_H} />
            {mode === 'rectify' ? (
              <g clipPath={`url(#${uid}c1)`}>
                <polygon className="s-grid" points={poly(OUT_CORNERS)} />
                {pp.ideal.map((q, i) => <polygon key={`i${i}`} className="s-pend" points={poly(q)} />)}
                {pp.rect.map((q, i) => <polygon key={i} className="s-acc" points={poly(q)} />)}
              </g>
            ) : (
              <g clipPath={`url(#${uid}c1)`}>
                {bestH && <polygon className="s-none s-lineacc" points={poly([[0, 0], [PANEL_W, 0], [PANEL_W, PANEL_H], [0, PANEL_H]].map((p) => applyH(bestH, p as Vec2)))} />}
                {frame?.H && <polygon className="s-none s-lineheat s-dash" points={poly([[0, 0], [PANEL_W, 0], [PANEL_W, PANEL_H], [0, PANEL_H]].map((p) => applyH(frame.H!, p as Vec2)))} />}
                {matches.map((m, i) => {
                  const st = frame ? (frame.sample.includes(i) ? 'h' : frame.inliers.includes(i) ? 'a' : frame.best.includes(i) ? 'b' : 'm') : 'm'
                  return <circle key={i} cx={m.dst[0]} cy={m.dst[1]} r={st === 'h' ? 5 : 3.2} className={st === 'h' ? 's-heatf' : st === 'a' ? 's-accf' : st === 'b' ? 's-okf' : 's-waste'} />
                })}
              </g>
            )}
          </g>
          {mode === 'ransac' && (
            <g>
              <text className="t t-s" x={OX1} y={272}>magenta: sample of 4 · cyan: inliers of this hypothesis · lime: inliers of the best model</text>
              <text className="t t-s" x={OX1} y={288}>solid frame: best model so far · dashed frame: this hypothesis</text>
            </g>
          )}
          {mode === 'ransac' && frame && frame.sample.map((i) => <line key={i} className="s-lineheat" x1={OX1 + matches[i].src[0]} y1={OY + matches[i].src[1]} x2={OX2 + matches[i].dst[0]} y2={OY + matches[i].dst[1]} />)}
          {mode === 'rectify' && (
            <g transform={`translate(${OX1},${OY})`}>
              {disp.map((h, i) => (
                <g key={i}>
                  <circle cx={h[0]} cy={h[1]} r={18} className="s-none" style={{ cursor: 'grab', touchAction: 'none', pointerEvents: 'all' }} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = i; setSel(i); if (t !== 0) commit(disp) }} />
                  <circle cx={h[0]} cy={h[1]} r={7} className="s-accf" tabIndex={0} role="slider" aria-label={`${CORNER_NAMES[i]} corner handle at ${Math.round(h[0])}, ${Math.round(h[1])}. Arrow keys move it.`} aria-valuetext={`${Math.round(h[0])}, ${Math.round(h[1])}`} onKeyDown={key(i)} onFocus={() => setSel(i)} style={{ pointerEvents: 'none' }} />
                </g>
              ))}
            </g>
          )}
        </svg>
      </div>
      <Readout live>
        {mode === 'rectify' ? (
          <div style={{ whiteSpace: 'pre', overflowX: 'auto' }}>
            {`H (handles to rectified panel, dst ~ H src)\n${fmtMat(Hr)}\n`}
            {`rectified corner error: ${pp.rmsErr.toFixed(2)} px RMS   edge tilt: ${pp.angleErr.toFixed(2)} deg\n`}
            {pp.rmsErr < 0.05 ? 'The handles sit on the bay corners: every product is an upright rectangle.' : 'Move the handles until the filled boxes cover the dashed target boxes.'}
          </div>
        ) : (
          <div style={{ whiteSpace: 'pre', overflowX: 'auto' }}>
            {`iteration ${t} of ${ITERS}   matches ${N_MATCHES}, true inliers ${Math.round(w * N_MATCHES)} (w = ${w.toFixed(2)})\n`}
            {frame ? (frame.H ? `sample ${frame.sample.map((i) => '#' + i).join(' ')}  hypothesis inliers ${frame.inliers.length}  best so far ${frame.best.length}${frame.bestIter ? ` (iteration ${frame.bestIter})` : ''}\n` : `sample ${frame.sample.map((i) => '#' + i).join(' ')}  degenerate (collinear), skipped  best so far ${frame.best.length}\n`) : 'press Step or Play to draw the first sample of 4 matches\n'}
            {`N = log(1-0.99) / log(1-w^4) = ${Nform.toLocaleString()} iterations for 99% confidence${t >= Nform ? ' (reached)' : ''}\n`}
            {finalRefit ? `refit on ${frame!.best.length} inliers: corner error ${cornerError(finalRefit).toFixed(2)} px   best 4-point model: ${bestH ? cornerError(bestH).toFixed(2) : '-'} px` : ''}
          </div>
        )}
      </Readout>
    </Widget>
  )
}
