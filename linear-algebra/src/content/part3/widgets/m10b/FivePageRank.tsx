import { useMemo, useState } from 'react'
import { Controls, Readout, Slider, Widget, fmt, useAnimation, useUid } from '../../../../components'
import { DEFAULT_LINKS, NAMES, googleMatrix, iterates, l1, mulVec, nodePos, stationary, type Links } from './pageRankMath'

const STEPS = 30
const W = 400
const GH = 270
const BH = 170

export function FivePageRank() {
  const [links, setLinks] = useState<Links>(DEFAULT_LINKS)
  const [d, setD] = useState(0.85)
  const uid = useUid()
  const anim = useAnimation({ steps: STEPS, intervalMs: 350, autoplay: false, initial: 0, hold: 4, onFrame: () => undefined })
  const k = anim.t

  const G = useMemo(() => googleMatrix(links, d), [links, d])
  const its = useMemo(() => iterates(G, STEPS), [G])
  const star = useMemo(() => stationary(G), [G])
  const r = its[k]
  const resid = l1(mulVec(G, r).map((v, i) => v - r[i]))
  const err = l1(r.map((v, i) => v - star[i]))
  const errPrev = k > 0 ? l1(its[k - 1].map((v, i) => v - star[i])) : 0
  const ratio = k > 0 && errPrev > 1e-12 ? err / errPrev : null

  const pos = NAMES.map((_, i) => nodePos(i, W / 2, GH / 2 + 4, 98))
  const top = r.indexOf(Math.max(...r))
  const toggle = (i: number, j: number) => setLinks(links.map((row, a) => row.map((on, b) => (a === i && b === j ? !on : on))))

  const rad = (i: number) => 12 + 26 * r[i]
  const edge = (i: number, j: number) => {
    const [x1, y1] = pos[i]
    const [x2, y2] = pos[j]
    const dx = x2 - x1
    const dy = y2 - y1
    const L = Math.hypot(dx, dy)
    const ux = dx / L
    const uy = dy / L
    // shift the line sideways a little so a pair of opposite links does not overlap
    const sx = -uy * 5
    const sy = ux * 5
    return (
      <line key={`${i}-${j}`} className="m10b-edge" x1={x1 + ux * (rad(i) + 2) + sx} y1={y1 + uy * (rad(i) + 2) + sy} x2={x2 - ux * (rad(j) + 6) + sx} y2={y2 - uy * (rad(j) + 6) + sy} markerEnd={`url(#${uid}pr)`} />
    )
  }

  const bx = (i: number) => 40 + i * 64
  const maxBar = 0.5
  const bar = (v: number) => Math.min(1, v / maxBar) * (BH - 54)
  const dangling = links.map((row, i) => row.every((on, j) => !on || i === j))

  return (
    <Widget title="Five-page PageRank" id="m10b-pagerank" ref={anim.ref}>
      <div className="m10b-pr">
        <Slider label="Damping d" min={0.5} max={0.99} step={0.01} value={d} onChange={setD} />
        <fieldset className="m10b-links">
          <legend>Links: row page links to column page</legend>
          <div className="m10b-linkgrid" role="group" aria-label="Link matrix">
            <span />
            {NAMES.map((n) => (
              <span key={n} className="m10b-hd">
                {n}
              </span>
            ))}
            {links.map((row, i) => (
              <div key={NAMES[i]} className="m10b-row">
                <span className="m10b-hd">{NAMES[i]}</span>
                {row.map((on, j) => (
                  <input key={NAMES[j]} type="checkbox" checked={on} disabled={i === j} aria-label={`${NAMES[i]} links to ${NAMES[j]}`} onChange={() => toggle(i, j)} />
                ))}
              </div>
            ))}
          </div>
        </fieldset>

        <svg className="m10b-svg" viewBox={`0 0 ${W} ${GH}`} role="img" aria-label={`Five pages and their links. After ${k} steps page ${NAMES[top]} has the highest rank, ${fmt(r[top], 3)}.`}>
          <defs>
            <marker id={`${uid}pr`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path className="m10b-ah" d="M0,0 L10,5 L0,10 z" />
            </marker>
          </defs>
          {links.flatMap((row, i) => row.map((on, j) => (on && i !== j ? edge(i, j) : null)))}
          {pos.map(([x, y], i) => (
            <g key={NAMES[i]}>
              <circle className={i === top ? 'm10b-node top' : 'm10b-node'} cx={x} cy={y} r={rad(i)} />
              <text className="t t-b m10b-nlab" x={x} y={y + 5} textAnchor="middle">
                {NAMES[i]}
              </text>
            </g>
          ))}
        </svg>

        <svg className="m10b-svg" viewBox={`0 0 ${W} ${BH}`} role="img" aria-label="Bar chart of the rank of each page. The tick marks show the final ranks.">
          <line className="m10b-axis" x1={20} y1={BH - 30} x2={W - 20} y2={BH - 30} />
          {r.map((v, i) => (
            <g key={NAMES[i]}>
              <rect className="m10b-bar" x={bx(i)} y={BH - 30 - bar(v)} width={44} height={bar(v)} />
              <line className="m10b-tick" x1={bx(i) - 4} y1={BH - 30 - bar(star[i])} x2={bx(i) + 48} y2={BH - 30 - bar(star[i])} />
              <text className="t m10b-vlab" x={bx(i) + 22} y={Math.max(14, BH - 34 - bar(v))} textAnchor="middle">
                {fmt(v, 2)}
              </text>
              <text className="t t-b m10b-nlab" x={bx(i) + 22} y={BH - 10} textAnchor="middle">
                {NAMES[i]}
              </text>
            </g>
          ))}
        </svg>

        <Controls anim={anim} />

        <Readout live>
          <div>step k = {k},  r = ({r.map((v) => fmt(v, 3)).join(', ')})</div>
          <div>sum of r = {fmt(r.reduce((a, b) => a + b, 0), 4)}</div>
          <div>eigenvalue 1 check: |G r − r|₁ = {resid.toExponential(2)}</div>
          <div>
            distance to final ranks = {err.toExponential(2)}
            {ratio !== null && <>,  shrank by a factor {fmt(ratio, 3)} (never above d = {fmt(d, 2)})</>}
          </div>
          {dangling.some(Boolean) && <div>a page with no out-links spreads its rank evenly over all pages</div>}
        </Readout>
      </div>
    </Widget>
  )
}
