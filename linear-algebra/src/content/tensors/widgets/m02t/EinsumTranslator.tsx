import { useState } from 'react'
import { Controls, Readout, Select, Widget, useSweep } from '../../../../components'
import { EINSUM_PRESETS, analyzeEinsum, parseShapes } from './einsumMath'

const W = 480
const BW = 70

/** An einsum string against operand shapes: which letters are kept, which are summed. */
export function EinsumTranslator() {
  const [preset, setPreset] = useState('AB')
  const [eq, setEq] = useState('ik,kj->ij')
  const [shapes, setShapes] = useState('(2, 3); (3, 5)')
  const [t, setT] = useState(0)
  const anim = useSweep({ from: 0, to: 8, steps: 8, value: t, setValue: setT })
  const pick = (v: string) => {
    setPreset(v)
    const p = EINSUM_PRESETS.find((q) => q.value === v)
    if (p) {
      setEq(p.eq)
      setShapes(p.shapes)
    }
  }
  const parsed = parseShapes(shapes)
  const info = parsed ? analyzeEinsum(eq, parsed) : null
  const ok = info !== null && info.error === null && parsed !== null
  const maxLen = ok ? Math.max(...info.inputs.map((s) => s.length), info.output.length) : 0
  const tooWide = ok && maxLen > 5
  const draw = ok && !tooWide
  const rowsN = ok ? info.inputs.length + 1 : 0
  const H = 24 + Math.max(rowsN, 2) * 58
  const nLet = ok ? info.letters.length : 0
  const hot = ok && Math.round(t) > 0 ? info.letters[(Math.round(t) - 1) % nLet] : null
  const preMatch = EINSUM_PRESETS.find((p) => p.eq.replace(/\s/g, '') === eq.replace(/\s/g, ''))

  const letterBoxes = (s: string, sizes: number[] | null, y: number) =>
    [...s].map((ch, j) => {
      const kept = info?.letters.find((l) => l.ch === ch)?.kept
      const size = sizes ? sizes[j] : (info?.letters.find((l) => l.ch === ch)?.size ?? 0)
      return (
        <g key={j}>
          <rect className={`m02t-box ${kept ? 'm02t-b-keep' : 'm02t-b-sum'} ${hot && hot.ch === ch ? 'm02t-hot' : ''}`} x={92 + j * (BW + 6)} y={y} width={BW} height={38} rx={5} />
          <text className="m02t-val" x={92 + j * (BW + 6) + BW / 2} y={y + 24} textAnchor="middle">
            {`${ch} = ${size}`}
          </text>
        </g>
      )
    })

  let readout = ''
  if (!parsed) readout = 'Shapes look like (3, 4); (4,), one per operand, separated by a semicolon.'
  else if (info && info.error) readout = info.error
  else if (tooWide) readout = 'This drawing shows up to 5 letters per operand.'
  else if (ok) {
    const sum = info.letters.filter((l) => !l.kept).map((l) => l.ch).join(', ') || 'none'
    readout = `einsum('${eq.replace(/\s/g, '')}')  output shape (${info.outShape.join(', ')}${info.outShape.length === 1 ? ',' : ''})  summed: ${sum}  multiply-adds: ${info.cost}`
    readout += hot ? `\n${hot.ch}: size ${hot.size}, ${hot.kept ? 'kept in the output, so every value of it gets its own result entry' : 'not in the output, so it is summed away'}.` : '\nPress Step to walk through the letters.'
    readout += `\n@ form: ${preMatch ? preMatch.at : 'no preset for this string'}`
  }

  return (
    <Widget title="Einsum translator" id="m02t-einsum" ref={anim.ref}>
      <Controls anim={anim} label="Highlight the next letter">
        <Select label="Formula" value={preset} options={[...EINSUM_PRESETS.map((p) => ({ value: p.value, label: p.label })), { value: 'custom', label: 'Your own string' }]} onChange={pick} />
        <div className="inp">
          <label htmlFor="m02t-ein-eq">Einsum string</label>
          <input id="m02t-ein-eq" type="text" value={eq} onChange={(e) => (setEq(e.target.value), setPreset('custom'))} />
        </div>
        <div className="inp">
          <label htmlFor="m02t-ein-sh">Operand shapes</label>
          <input id="m02t-ein-sh" type="text" value={shapes} onChange={(e) => (setShapes(e.target.value), setPreset('custom'))} />
        </div>
      </Controls>
      <svg className="m02t-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ok ? `Einsum ${eq}: summed letters in magenta, kept letters in cyan, output shape ${info.outShape.join(' by ')}.` : 'Einsum string not valid yet.'}>
        {draw && (
          <>
            {info.inputs.map((s, k) => (
              <g key={k}>
                <text className="m02t-cap" x={8} y={24 + k * 58 + 24} textAnchor="start">{`in ${k + 1}`}</text>
                {letterBoxes(s, parsed[k], 24 + k * 58)}
              </g>
            ))}
            <text className="m02t-cap" x={8} y={24 + info.inputs.length * 58 + 24} textAnchor="start">
              out
            </text>
            {info.output === '' ? (
              <text className="m02t-val" x={92} y={24 + info.inputs.length * 58 + 24} textAnchor="start">
                a single number
              </text>
            ) : (
              letterBoxes(info.output, null, 24 + info.inputs.length * 58)
            )}
          </>
        )}
        {!draw && (
          <text className="m02t-cap" x={W / 2} y={H / 2} textAnchor="middle">
            Fix the string or shapes
          </text>
        )}
      </svg>
      <Readout live>{readout}</Readout>
    </Widget>
  )
}
