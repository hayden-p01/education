import { memo, useMemo, useState } from 'react'
import { Controls, Readout, Select, Toggle, Widget, useAnimation } from '../../../components'
import { IMG, PRESETS, corrAt, filterImage, flipKernel, isSeparable, isZeroSum, kernelSum, makeImage, posSum, type Kernel3 } from './m02Kernel'
import { cellPaths, svgPoint } from './m02Util'

const CELL = 8
const PX = IMG * CELL // 256
const OX1 = 10
const OX2 = 294
const OY = 22
const START = 12 * IMG + 22

const Cells = memo(function Cells({ values, signed, scale, ox }: { values: number[]; signed: boolean; scale: number; ox: number }) {
  const paths = useMemo(
    () =>
      cellPaths(
        values.map((v, i) =>
          signed ? { i, color: v > 0 ? 'var(--accent)' : 'var(--heat)', a: Math.min(1, Math.abs(v) / scale / 128) } : { i, color: 'var(--fg)', a: 0.04 + 0.92 * (Math.min(255, Math.max(0, v)) / 255) },
        ),
        IMG,
        CELL,
      ),
    [values, signed, scale],
  )
  return (
    <g transform={`translate(${ox},${OY})`}>
      <rect className="s-panel" x={0} y={0} width={PX} height={PX} />
      {paths.map((p, k) => (
        <path key={k} d={p.d} style={{ fill: p.color, fillOpacity: p.a }} />
      ))}
    </g>
  )
})

const f2 = (x: number) => (Math.abs(x) < 5e-10 ? 0 : x).toFixed(Math.abs(x) >= 100 ? 0 : 2)

export function KernelPlayground() {
  const img = useMemo(() => makeImage(), [])
  const [kernel, setKernel] = useState<Kernel3>(PRESETS[4].k)
  const [preset, setPreset] = useState('sobelx')
  const [flip, setFlip] = useState(false)
  const anim = useAnimation({ steps: IMG * IMG - 1, intervalMs: 45, autoplay: false, initial: START, hold: 6, onFrame: () => {} })
  const kk = flip ? flipKernel(kernel) : kernel
  const out = useMemo(() => filterImage(img, kernel, flip), [img, kernel, flip])
  const signed = isZeroSum(kernel)
  const scale = signed ? Math.max(1e-9, posSum(kernel)) : 1

  const t = anim.t
  const cu = t % IMG
  const cv = Math.floor(t / IMG)
  const patch = [0, 1, 2].map((i) => [0, 1, 2].map((j) => img[Math.min(IMG - 1, Math.max(0, cv + i - 1)) * IMG + Math.min(IMG - 1, Math.max(0, cu + j - 1))]))
  const dotv = corrAt(img, kk, cu, cv)

  const setCell = (i: number, j: number, x: number) => {
    setKernel((k) => k.map((r, a) => r.map((c, b) => (a === i && b === j ? x : c))))
    setPreset('custom')
  }
  const pick = (name: string) => {
    setPreset(name)
    const p = PRESETS.find((q) => q.value === name)
    if (p) setKernel(p.k.map((r) => [...r]))
  }
  const onPick = (e: React.PointerEvent<SVGSVGElement>) => {
    const [x, y] = svgPoint(e, e.currentTarget, 560, 300)
    const u = Math.floor((x - OX1) / CELL)
    const v = Math.floor((y - OY) / CELL)
    if (u >= 0 && u < IMG && v >= 0 && v < IMG) {
      anim.pause()
      anim.goto(v * IMG + u)
    }
  }
  const row = (r: number[], fmt: (x: number) => string) => r.map((x) => fmt(x).padStart(7)).join('')

  return (
    <Widget title="Kernel playground" id="kernel-playground" ref={anim.ref}>
      <Controls anim={anim} speeds={[1, 4, 16]} label="Kernel sweep controls">
        <Select label="Preset" value={preset} onChange={pick} options={[...PRESETS.map((p) => ({ value: p.value, label: p.label })), { value: 'custom', label: 'Custom' }]} />
        <Toggle label="Flip kernel (true convolution)" checked={flip} onChange={setFlip} />
      </Controls>
      <div className="controls" role="group" aria-label="3 by 3 kernel editor" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 4.6em)', gap: 6, justifyContent: 'start' }}>
        {kernel.map((r, i) =>
          r.map((c, j) => (
            <input
              key={`${i}${j}`}
              type="number"
              step={0.25}
              value={Number(c.toFixed(4))}
              aria-label={`kernel row ${i + 1} column ${j + 1}`}
              onChange={(e) => setCell(i, j, Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : 0)}
              style={{ width: '4.6em', fontFamily: 'var(--mono)', fontSize: 13, padding: '4px 6px', background: 'var(--surface)', color: 'var(--fg)', border: '1px solid var(--line-strong)', borderRadius: 6 }}
            />
          )),
        )}
      </div>
      <div className="fig-scroll wide" style={{ marginTop: 12 }}>
        <svg
          viewBox="0 0 560 300"
          role="img"
          aria-label="Left: a 32 by 32 grayscale test image with a disk, a vertical step edge and noise. Right: the image filtered with the 3 by 3 kernel. A box marks the pixel under the kernel. Click the left image to move it."
          style={{ width: '100%', minWidth: 560, display: 'block' }}
          onPointerDown={onPick}
        >
          <text className="t t-s" x={OX1} y={14}>input image (click a pixel)</text>
          <text className="t t-s" x={OX2} y={14}>{signed ? 'output: cyan +, magenta −' : 'output (clamped 0..255)'}</text>
          <Cells values={img} signed={false} scale={1} ox={OX1} />
          <Cells values={out} signed={signed} scale={scale} ox={OX2} />
          <g transform={`translate(${OX1},${OY})`}>
            <rect className="s-none s-lineacc" x={(cu - 1) * CELL} y={(cv - 1) * CELL} width={3 * CELL} height={3 * CELL} />
          </g>
          <g transform={`translate(${OX2},${OY})`}>
            <rect className="s-none s-lineheat" x={cu * CELL} y={cv * CELL} width={CELL} height={CELL} />
          </g>
          <text className="t t-s" x={OX1} y={OY + PX + 14}>pixel (u, v) = ({cu}, {cv})   border: replicate</text>
        </svg>
      </div>
      <Readout live>
        <div style={{ whiteSpace: 'pre', overflowX: 'auto' }}>
          {`patch (rows v-1..v+1)          kernel${flip ? ' (flipped for convolution)' : ''}\n`}
          {[0, 1, 2].map((i) => `${row(patch[i], (x) => String(x))}      ${row(kk[i], f2)}\n`).join('')}
          {`dot product = ${f2(dotv)}   input value = ${img[t]}\n`}
          {`kernel sum = ${f2(kernelSum(kernel))}   separable: ${isSeparable(kernel) ? 'yes' : 'no'}   zero-sum: ${signed ? 'yes' : 'no'}`}
        </div>
      </Readout>
    </Widget>
  )
}
