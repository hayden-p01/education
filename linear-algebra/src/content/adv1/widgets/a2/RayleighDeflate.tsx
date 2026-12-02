import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Toggle, Widget, useSweep, useUid } from '../../../../components'
import { SYM3, deflate3, eigSym2, jacobiEig, matVec, rayleigh2, rayleigh3, sidePull2, sidePull3, toAzEl, unit3, type V3 } from './a2math'

type Mode = 'two' | 'three'
const D2R = Math.PI / 180
const W = 440

/** Panel for the 2x2 case: the unit circle with x, S x and its sideways pull, then R(theta) below. */
function TwoByTwo({ a, b, c, deg, deflated }: { a: number; b: number; c: number; deg: number; deflated: boolean }) {
  const uid = useUid()
  const { l1, l2, th1 } = eigSym2(a, b, c)
  const th = deg * D2R
  const cx = 220
  const cy = 100
  const r = 80
  const big = Math.max(Math.abs(l1), Math.abs(l2), 1e-9)
  const px = (x: number, y: number) => [cx + r * x, cy - r * y] as const
  const x = [Math.cos(th), Math.sin(th)]
  const sx = [(a * x[0] + b * x[1]) / big, (b * x[0] + c * x[1]) / big]
  const pull = sidePull2(a, b, c, th)
  const [bx, by] = px(x[0], x[1])
  const [sxx, sxy] = px(sx[0], sx[1])
  const [ox, oy] = px(0, 0)
  const rq = rayleigh2(a, b, c, th)
  const ghost = Array.from({ length: 73 }, (_, i) => {
    const t = (i * 5 * Math.PI) / 180
    const [gx, gy] = px((a * Math.cos(t) + b * Math.sin(t)) / big, (b * Math.cos(t) + c * Math.sin(t)) / big)
    return `${i ? 'L' : 'M'}${gx.toFixed(1)},${gy.toFixed(1)}`
  }).join('')
  const [e1x, e1y] = px(Math.cos(th1), Math.sin(th1))
  const [e2x, e2y] = px(-Math.sin(th1), Math.cos(th1))
  const [m1x, m1y] = px(-Math.cos(th1), -Math.sin(th1))
  const [m2x, m2y] = px(Math.sin(th1), -Math.cos(th1))
  const th2 = th1 + Math.PI / 2
  const [dx, dy] = px(Math.cos(th2), Math.sin(th2))

  // R(theta) plot
  const y0 = 340
  const y1 = 220
  const x0 = 54
  const x1 = 420
  const lo = Math.min(l2, l1) - 0.35 * Math.max(0.5, l1 - l2)
  const hi = Math.max(l2, l1) + 0.35 * Math.max(0.5, l1 - l2)
  const X = (d: number) => x0 + ((x1 - x0) * d) / 360
  const Y = (v: number) => y0 - ((y0 - y1) * (v - lo)) / (hi - lo)
  const curve = Array.from({ length: 121 }, (_, i) => `${i ? 'L' : 'M'}${X(i * 3).toFixed(1)},${Y(rayleigh2(a, b, c, i * 3 * D2R)).toFixed(1)}`).join('')
  const dm = ((((th2 / D2R) % 360) + 360) % 360)
  const mark = (d: number, k: string) => <circle key={k} className="a2-dot2" cx={X(d)} cy={Y(l2)} r={5} />

  return (
    <>
      <defs>
        <marker id={`${uid}x`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path className="ah-acc" d="M0,0 L10,5 L0,10 z" />
        </marker>
        <marker id={`${uid}s`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path className="ah-heat" d="M0,0 L10,5 L0,10 z" />
        </marker>
      </defs>
      <line className="a2-axis" x1={20} x2={W - 20} y1={cy} y2={cy} />
      <line className="a2-axis" x1={cx} x2={cx} y1={8} y2={192} />
      <circle className="a2-circle" cx={cx} cy={cy} r={r} />
      <path className="a2-ghost" d={ghost + 'Z'} />
      {!deflated && (
        <>
          <line className="a2-eig" x1={m1x} y1={m1y} x2={e1x} y2={e1y} />
          <line className="a2-eig" x1={m2x} y1={m2y} x2={e2x} y2={e2y} />
        </>
      )}
      {deflated && (
        <>
          <line className="a2-eig" x1={m1x} y1={m1y} x2={e1x} y2={e1y} opacity={0.35} />
          <circle className="a2-ring" cx={dx} cy={dy} r={7} />
          <circle className="a2-ring" cx={2 * cx - dx} cy={2 * cy - dy} r={7} />
        </>
      )}
      <line className="a2-sx" x1={ox} y1={oy} x2={sxx} y2={sxy} markerEnd={`url(#${uid}s)`} />
      <line className="a2-x" x1={ox} y1={oy} x2={bx} y2={by} markerEnd={`url(#${uid}x)`} />
      <line className="a2-pull" x1={cx + r * (sx[0] - pull[0] / big)} y1={cy - r * (sx[1] - pull[1] / big)} x2={sxx} y2={sxy} />
      <text className="t t-s a2-lab a2-lab-x" x={Math.min(W - 24, Math.max(24, bx + 12 * x[0] + 6))} y={by - 8 * x[1] + 4}>
        x
      </text>
      <text className="t t-s a2-lab a2-lab-sx" x={Math.min(W - 40, Math.max(14, sxx + 8))} y={sxy - 6}>
        Sx
      </text>
      <text className="t t-s a2-tick" x={14} y={22}>
        circle: unit x; dashed: S x
      </text>

      <line className="a2-grid" x1={x0} x2={x1} y1={Y(l1)} y2={Y(l1)} />
      <line className="a2-grid" x1={x0} x2={x1} y1={Y(l2)} y2={Y(l2)} />
      <line className="a2-axis" x1={x0} x2={x1} y1={y0} y2={y0} />
      <path className="a2-curve" d={curve} />
      <text className="t t-s a2-tick" x={x0 - 6} y={Y(l1) + 4} textAnchor="end">
        λ1
      </text>
      <text className="t t-s a2-tick" x={x0 - 6} y={Y(l2) + 4} textAnchor="end">
        λ2
      </text>
      {[0, 90, 180, 270, 360].map((d) => (
        <text key={d} className="t t-s a2-tick" x={X(d)} y={y0 + 18} textAnchor="middle">
          {d}°
        </text>
      ))}
      <text className="t t-s a2-ax" x={x0} y={y1 - 14}>
        R(x) against the angle of x
      </text>
      {deflated ? (
        <>
          {mark(dm, 'd1')}
          {mark((dm + 180) % 360, 'd2')}
        </>
      ) : (
        <circle className="a2-dot" cx={X(((deg % 360) + 360) % 360)} cy={Y(rq)} r={5.5} />
      )}
    </>
  )
}

/** Panel for the 3x3 case: an azimuth-elevation heat map of R over the unit sphere. */
function ThreeByThree({ S, az, el, deflated }: { S: number[][]; az: number; el: number; deflated: boolean }) {
  const v1 = useMemo<V3>(() => {
    const { V } = jacobiEig(S)
    return [V[0][0], V[1][0], V[2][0]]
  }, [S])
  const cells = useMemo(() => {
    const out: { i: number; j: number; o: number }[] = []
    let lo = Infinity
    let hi = -Infinity
    const vals: number[][] = []
    for (let j = 0; j < 18; j++) {
      vals.push([])
      for (let i = 0; i < 36; i++) {
        const v = rayleigh3(S, unit3((i + 0.5) * 10 * D2R, (89.9 - (j + 0.5) * 10 + 0.1) * D2R))
        vals[j].push(v)
        lo = Math.min(lo, v)
        hi = Math.max(hi, v)
      }
    }
    for (let j = 0; j < 18; j++) for (let i = 0; i < 36; i++) out.push({ i, j, o: (vals[j][i] - lo) / (hi - lo || 1) })
    return out
  }, [S])
  const mx = 40
  const my = 14
  const X = (a: number) => mx + (a / (2 * Math.PI)) * 360
  const Y = (e: number) => my + ((Math.PI / 2 - e) / Math.PI) * 180
  const x0: V3 = unit3(az * D2R, el * D2R)
  const x: V3 = deflated ? deflate3(x0, v1) : x0
  const [xa, xe] = toAzEl(x)
  const [a1, e1] = toAzEl(v1)
  const [a1b, e1b] = toAzEl([-v1[0], -v1[1], -v1[2]])
  // great circle perpendicular to v1
  const ring = useMemo(() => {
    const u = deflate3([1, 0.2, 0.1], v1)
    const w: V3 = [v1[1] * u[2] - v1[2] * u[1], v1[2] * u[0] - v1[0] * u[2], v1[0] * u[1] - v1[1] * u[0]]
    const segs: string[] = []
    let prev: number | null = null
    let d = ''
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * 2 * Math.PI
      const p: V3 = [Math.cos(t) * u[0] + Math.sin(t) * w[0], Math.cos(t) * u[1] + Math.sin(t) * w[1], Math.cos(t) * u[2] + Math.sin(t) * w[2]]
      const [pa, pe] = toAzEl(p)
      const px = X(pa)
      if (prev !== null && Math.abs(px - prev) > 180) {
        segs.push(d)
        d = ''
      }
      d += `${d ? 'L' : 'M'}${px.toFixed(1)},${Y(pe).toFixed(1)}`
      prev = px
    }
    segs.push(d)
    return segs.join('')
  }, [v1])
  return (
    <>
      {cells.map((c) => (
        <rect key={`${c.i}-${c.j}`} className="a2-cell" x={mx + c.i * 10} y={my + c.j * 10} width={10.2} height={10.2} fillOpacity={0.04 + 0.9 * c.o} />
      ))}
      <rect className="a2-map-frame" x={mx} y={my} width={360} height={180} />
      {deflated && <path className="a2-path" d={ring} />}
      {[a1, a1b].map((a, k) => (
        <circle key={k} className="a2-ring" cx={X(a)} cy={Y(k ? e1b : e1)} r={6} />
      ))}
      <circle className="a2-dot" cx={X(xa)} cy={Y(xe)} r={5.5} />
      {[0, 90, 180, 270, 360].map((d) => (
        <text key={d} className="t t-s a2-tick" x={mx + (d / 360) * 360} y={my + 198} textAnchor="middle">
          {d}°
        </text>
      ))}
      {[90, 0, -90].map((d) => (
        <text key={d} className="t t-s a2-tick" x={mx - 6} y={Y(d * D2R) + 4} textAnchor="end">
          {d}°
        </text>
      ))}
      <text className="t t-s a2-ax" x={mx} y={my + 222}>
        azimuth (across), elevation (down); bright = large R
      </text>
    </>
  )
}

export function RayleighDeflate() {
  const [mode, setMode] = useState<Mode>('two')
  const [a, setA] = useState(2)
  const [b, setB] = useState(1)
  const [c, setC] = useState(2)
  const [deg, setDeg] = useState(20)
  const [preset, setPreset] = useState(SYM3[0].id)
  const [az, setAz] = useState(30)
  const [el, setEl] = useState(25)
  const [deflated, setDeflated] = useState(false)

  const sweep2 = useSweep({ from: 0, to: 360, steps: 36, value: deg, setValue: setDeg })
  const sweep3 = useSweep({ from: 0, to: 360, steps: 36, value: az, setValue: setAz })
  const anim = mode === 'two' ? sweep2 : sweep3

  const S = SYM3.find((p) => p.id === preset)!.S
  const e3 = useMemo(() => jacobiEig(S), [S])
  const v1: V3 = [e3.V[0][0], e3.V[1][0], e3.V[2][0]]
  const e2 = eigSym2(a, b, c)
  const th = deg * D2R
  const th2 = e2.th1 + Math.PI / 2
  const x0 = unit3(az * D2R, el * D2R)
  const x3: V3 = deflated ? deflate3(x0, v1) : x0
  const aria =
    mode === 'two'
      ? `Unit circle with a point x at ${deg.toFixed(0)} degrees, its image Sx, and R of x plotted against angle. The largest value is ${e2.l1.toFixed(2)} and the smallest ${e2.l2.toFixed(2)}.`
      : `Heat map of the Rayleigh quotient over the unit sphere for a 3 by 3 symmetric matrix with eigenvalues ${e3.values.map((v) => v.toFixed(2)).join(', ')}.`

  return (
    <Widget title="Rayleigh quotient: find the maximizer, then deflate" id="a2-rayleigh">
      <Controls anim={anim}>
        <Select
          label="Mode"
          value={mode}
          options={[
            { value: 'two', label: '2×2: circle and R(θ)' },
            { value: 'three', label: '3×3: sphere heat map' },
          ]}
          onChange={setMode}
        />
        {mode === 'two' ? (
          <>
            <Slider label="Angle of x" min={0} max={360} step={1} value={deg} onChange={setDeg} unit="°" />
            <Slider label="S entry a (top left)" min={-3} max={3} step={0.1} value={a} onChange={setA} />
            <Slider label="S entry b (off diagonal)" min={-3} max={3} step={0.1} value={b} onChange={setB} />
            <Slider label="S entry c (bottom right)" min={-3} max={3} step={0.1} value={c} onChange={setC} />
          </>
        ) : (
          <>
            <Select label="Matrix" value={preset} options={SYM3.map((p) => ({ value: p.id, label: p.label }))} onChange={setPreset} />
            <Slider label="Azimuth of x" min={0} max={360} step={1} value={az} onChange={setAz} unit="°" />
            <Slider label="Elevation of x" min={-90} max={90} step={1} value={el} onChange={setEl} unit="°" />
          </>
        )}
        <Toggle label="Deflate: remove the top eigenvector v1" checked={deflated} onChange={setDeflated} />
      </Controls>
      <svg className="a2-svg" viewBox={mode === 'two' ? `0 0 ${W} 366` : `0 0 ${W} 250`} role="img" aria-label={aria}>
        {mode === 'two' ? <TwoByTwo a={a} b={b} c={c} deg={deg} deflated={deflated} /> : <ThreeByThree S={S} az={az} el={el} deflated={deflated} />}
      </svg>
      <Readout live>
        {mode === 'two' ? (
          <>
            <div>S = [[{a.toFixed(1)}, {b.toFixed(1)}], [{b.toFixed(1)}, {c.toFixed(1)}]], eigenvalues λ1 = {e2.l1.toFixed(3)}, λ2 = {e2.l2.toFixed(3)}</div>
            {!deflated ? (
              <>
                <div>R(x) at {deg.toFixed(0)}° = {rayleigh2(a, b, c, th).toFixed(3)} (never above λ1, never below λ2)</div>
                <div>sideways pull of Sx = {Math.hypot(...sidePull2(a, b, c, th)).toFixed(3)}, zero only at {((e2.th1 / D2R + 360) % 180).toFixed(1)}° and {((e2.th1 / D2R + 450) % 180).toFixed(1)}°</div>
              </>
            ) : (
              <>
                <div>after removing v1 only ±v2 is left, at {Math.round((((th2 / D2R) % 360) + 360) % 360)}° and {Math.round((((th2 / D2R + 180) % 360) + 360) % 360)}°</div>
                <div>R on what is left = {rayleigh2(a, b, c, th2).toFixed(3)} = λ2, whatever angle you drag to</div>
              </>
            )}
          </>
        ) : (
          <>
            <div>eigenvalues λ1, λ2, λ3 = {e3.values.map((v) => v.toFixed(3)).join(', ')}</div>
            <div>R(x) = {rayleigh3(S, x3).toFixed(3)} at azimuth {az.toFixed(0)}°, elevation {el.toFixed(0)}°{deflated ? ' (after removing v1)' : ''}</div>
            <div>sideways pull ‖Sx − R(x)x‖ = {sidePull3(S, x3).toFixed(3)}; ‖Sx‖ = {Math.hypot(...matVec(S, x3)).toFixed(3)}</div>
            {deflated && <div>the best R on the circle perpendicular to v1 is λ2 = {e3.values[1].toFixed(3)}</div>}
          </>
        )}
      </Readout>
    </Widget>
  )
}
