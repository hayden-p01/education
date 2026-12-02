import { useMemo, useState } from 'react'
import { Controls, Readout, Select, Slider, Widget, fmt, useSweep, type Mat2, type Vec2 } from '../../../../components'
import { SECOND_MAPS, STAGE_NAMES, cloud, foldLine, inputGrid, localMatrix, pattern, patternIndex, rank2, stagePoint, viewRadius, type LayerParams } from './d3Math'

const SIZE = 420
const NAMES = ['w11', 'w12', 'w21', 'w22']
const CLOUD = cloud()
const GRID = inputGrid()

/** A 2D layer in slow motion: W1, then + b, then ReLU, then W2. The grid folds where a unit switches off. */
export function LayerByLayer() {
  const [W1, setW1] = useState<Mat2>([1, 0.5, -0.5, 1])
  const [b, setB] = useState<Vec2>([0.3, -0.4])
  const [second, setSecond] = useState('rotate')
  const [probe, setProbe] = useState<Vec2>([0.8, 0.5])
  const [s, setS] = useState(0)
  const anim = useSweep({ from: 0, to: 4, steps: 16, value: s, setValue: setS })

  const W2 = SECOND_MAPS.find((m) => m.id === second)?.m ?? SECOND_MAPS[0].m
  const params: LayerParams = useMemo(() => ({ W1, b, W2 }), [W1, b, W2])
  const R = useMemo(() => viewRadius(params), [params])
  const k = SIZE / 2 / R
  const X = (x: number) => SIZE / 2 + x * k
  const Y = (y: number) => SIZE / 2 - y * k
  const path = (pts: readonly Vec2[]) =>
    pts
      .map((p, i) => {
        const q = stagePoint(params, p, s)
        return `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`
      })
      .join('')

  const stage = Math.min(4, Math.round(s))
  const fold = [foldLine(params, 0), foldLine(params, 1)]
  const pp = stagePoint(params, probe, s)
  const pat = pattern(params, probe)
  const J = localMatrix(params, probe)
  const setEntry = (i: number, v: number) => {
    const next = W1.slice() as unknown as [number, number, number, number]
    next[i] = v
    setW1(next)
  }

  return (
    <Widget title="Layer by layer" id="d3-layers" ref={anim.ref}>
      <Controls anim={anim} label="Walk through the layer">
        <Slider label="Stage" min={0} max={4} step={0.25} value={s} onChange={setS} format={(v) => fmt(v, 2)} />
      </Controls>
      <div className="d3-inputs">
        <div className="d3-cells" role="group" aria-label="W₁ entries">
          {NAMES.map((n, i) => (
            <label key={n}>
              {n}
              <input type="number" step={0.1} min={-3} max={3} aria-label={n} value={W1[i]} onChange={(e) => Number.isFinite(e.target.valueAsNumber) && setEntry(i, e.target.valueAsNumber)} />
            </label>
          ))}
          {(['b1', 'b2'] as const).map((n, i) => (
            <label key={n}>
              {n}
              <input
                type="number"
                step={0.1}
                min={-3}
                max={3}
                aria-label={n}
                value={b[i]}
                onChange={(e) => {
                  const v = e.target.valueAsNumber
                  if (Number.isFinite(v)) setB(i === 0 ? [v, b[1]] : [b[0], v])
                }}
              />
            </label>
          ))}
        </div>
        <Select label="Second map W₂" value={second} options={SECOND_MAPS.map((m) => ({ value: m.id, label: m.label }))} onChange={setSecond} />
        <Slider label="Probe x₁" min={-1.8} max={1.8} step={0.1} value={probe[0]} onChange={(v) => setProbe([v, probe[1]])} />
        <Slider label="Probe x₂" min={-1.8} max={1.8} step={0.1} value={probe[1]} onChange={(v) => setProbe([probe[0], v])} />
      </div>
      <svg
        className="d3-svg"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={`A grid and a point cloud at stage ${stage} of 4: ${STAGE_NAMES[stage]}. Points are colored by which of the two ReLU units are on. The probe point is at x = (${fmt(probe[0], 1)}, ${fmt(probe[1], 1)}).`}
      >
        <line className="d3-axis" x1={0} y1={Y(0)} x2={SIZE} y2={Y(0)} />
        <line className="d3-axis" x1={X(0)} y1={0} x2={X(0)} y2={SIZE} />
        {GRID.map((g, i) => (
          <path key={i} className={g.dir === 'h' ? 'd3-gh' : 'd3-gv'} d={path(g.pts)} />
        ))}
        {s < 0.01 &&
          fold.map(
            (f, i) =>
              f && (
                <line key={i} className={i === 0 ? 'd3-fold d3-fold-1' : 'd3-fold d3-fold-2'} x1={X(f[0][0])} y1={Y(f[0][1])} x2={X(f[1][0])} y2={Y(f[1][1])} />
              ),
          )}
        {CLOUD.map((p, i) => {
          const q = stagePoint(params, p, s)
          return <circle key={i} className={`d3-pt d3-pat${patternIndex(params, p)}`} cx={X(q[0])} cy={Y(q[1])} r={3.6} />
        })}
        <circle className="d3-probe" cx={X(pp[0])} cy={Y(pp[1])} r={7} />
      </svg>
      <p className="d3-legend">
        <span className="d3-sw d3-pat0" /> both units off <span className="d3-sw d3-pat1" /> unit 1 on <span className="d3-sw d3-pat2" /> unit 2 on <span className="d3-sw d3-pat3" /> both on. Dashed lines at stage 0 are where a unit switches.
      </p>
      <Readout live>
        <div className="d3-pre">
          {`stage ${fmt(s, 2)}: ${STAGE_NAMES[stage]}\n`}
          {`probe x = (${fmt(probe[0], 1)}, ${fmt(probe[1], 1)}), units on: (${pat[0] ? 1 : 0}, ${pat[1] ? 1 : 0})\n`}
          {`local matrix W₂ D W₁ = [${fmt(J[0])} ${fmt(J[1])}; ${fmt(J[2])} ${fmt(J[3])}]\n`}
          {`its rank: ${rank2(J)}, determinant ${fmt(J[0] * J[3] - J[1] * J[2])}`}
        </div>
      </Readout>
    </Widget>
  )
}
