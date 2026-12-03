import type { ReactNode } from 'react'

/** Thumbnails for the lesson 02T intuitions. Tokens and .sym-* classes only; see marks.css for .pic-*. */
const Svg = ({ label, children }: { label: string; children: ReactNode }) => (
  <svg viewBox="0 0 160 100" role="img" aria-label={label} className="idea-svg">
    {children}
  </svg>
)

const cells = (n: number, x0: number, y: number, w: number, cls: string) =>
  Array.from({ length: n }, (_, i) => <rect key={i} className={cls} x={x0 + i * w} y={y} width={w - 2} height={16} rx={2} fill="none" strokeWidth={1.5} />)

export function ShapeAxesPicture() {
  const names = ['N', 'C', 'H', 'W']
  return (
    <Svg label="The shape (32, 3, 224, 224) read as four named axes N, C, H and W">
      <text className="pic-mono" x="80" y="28" textAnchor="middle">(32, 3, 224, 224)</text>
      {names.map((n, i) => (
        <g key={n}>
          <rect className={`pic-rule ${i % 2 ? 's-sym-b' : 's-sym-a'}`} x={14 + i * 34} y={44} width={28} height={28} rx={3} strokeWidth={1.8} />
          <text className={`pic-sym ${i % 2 ? 't-sym-b' : 't-sym-a'}`} x={28 + i * 34} y={63} textAnchor="middle">{n}</text>
        </g>
      ))}
      <text className="pic-cap" x="80" y="92" textAnchor="middle">name every axis first</text>
    </Svg>
  )
}

export function MemoryLinePicture() {
  return (
    <Svg label="A two by three grid and the same six numbers on one flat line, with jumps of 3 and 1">
      {[0, 1].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} className="pic-rule s-sym-a" x={18 + c * 16} y={10 + r * 16} width={14} height={14} rx={2} />))}
      <text className="pic-cap" x="74" y="28" textAnchor="start">(2, 3)</text>
      {cells(6, 22, 56, 20, 's-sym-b')}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <text key={i} className="pic-cap" x={22 + i * 20 + 9} y={68} textAnchor="middle">{i}</text>
      ))}
      <path className="s-sym-a pic-dash" d="M31 54Q61 40 91 54" />
      <text className="pic-cap" x="61" y="44" textAnchor="middle">row: jump 3</text>
      <text className="pic-cap" x="80" y="92" textAnchor="middle">column: jump 1</text>
    </Svg>
  )
}

export function ViewPicture() {
  return (
    <Svg label="One row of six cells read two ways, as two rows of three and as three rows of two, without moving a number">
      {cells(6, 22, 42, 20, 's-sym-a')}
      <path className="s-sym-a pic-dash" d="M22 38Q50 20 80 38" />
      <path className="s-sym-a pic-dash" d="M82 38Q110 20 140 38" />
      <text className="pic-cap" x="80" y="16" textAnchor="middle">x: rows of 3</text>
      <path className="s-sym-b pic-dash" d="M31 64Q60 82 91 64" />
      <text className="pic-cap" x="80" y="92" textAnchor="middle">x.T: same cells, other order</text>
    </Svg>
  )
}

export function BroadcastRightPicture() {
  return (
    <Svg label="The shapes (5, 1, 4) and (3, 4) aligned on the right give (5, 3, 4)">
      <text className="pic-mono t-sym-a" x="108" y="26" textAnchor="end">(5, 1, 4)</text>
      <text className="pic-mono t-sym-b" x="108" y="50" textAnchor="end">(3, 4)</text>
      <path className="pic-rule" d="M20 58H112" />
      <text className="pic-mono t-sym-c" x="108" y="78" textAnchor="end">(5, 3, 4)</text>
      <text className="pic-cap" x="118" y="26">align right</text>
      <text className="pic-cap" x="118" y="78">1 stretches</text>
    </Svg>
  )
}

export function ShapeEvidencePicture() {
  return (
    <Svg label="A list of 4 minus a column of 4 gives a 4 by 4 grid of every pair, with no error">
      <text className="pic-mono" x="10" y="30"><tspan className="t-sym-a">(4,)</tspan> − <tspan className="t-sym-b">(4, 1)</tspan></text>
      <text className="pic-mono t-sym-c" x="10" y="56">= (4, 4)</text>
      <text className="pic-cap" x="10" y="80">no error: the shape is the clue</text>
      {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} className="f-sym-c" x={104 + c * 12} y={14 + r * 12} width={10} height={10} rx={1.5} opacity={0.55} />))}
    </Svg>
  )
}

export function EinsumPicture() {
  return (
    <Svg label="The einsum string ik,kj->ij with i and j kept and k summed away">
      <text className="pic-mono" x="80" y="40" textAnchor="middle">
        <tspan className="t-sym-a">i</tspan><tspan className="t-sym-b">k</tspan>,<tspan className="t-sym-b">k</tspan><tspan className="t-sym-a">j</tspan>→<tspan className="t-sym-a">ij</tspan>
      </text>
      <text className="pic-cap" x="80" y="62" textAnchor="middle">
        <tspan className="t-sym-a">i, j kept</tspan>
      </text>
      <text className="pic-cap" x="80" y="78" textAnchor="middle">
        <tspan className="t-sym-b">k missing from the output: summed</tspan>
      </text>
    </Svg>
  )
}

export function BatchMatmulPicture() {
  return (
    <Svg label="A stack of three matrices, each multiplied by the same matrix, giving a stack of three results">
      {[0, 1, 2].map((i) => (
        <rect key={i} className="pic-rule s-sym-a" x={14 + i * 7} y={30 - i * 7} width={30} height={24} rx={2} strokeWidth={1.6} />
      ))}
      <text className="pic-mono" x="62" y="48">@</text>
      <rect className="pic-rule s-sym-b" x="78" y="30" width="24" height="24" rx={2} strokeWidth={1.6} />
      {[0, 1, 2].map((i) => (
        <rect key={i} className="pic-rule s-sym-c" x={116 + i * 7} y={30 - i * 7} width={28} height={24} rx={2} strokeWidth={1.6} />
      ))}
      <text className="pic-cap" x="80" y="84" textAnchor="middle">last two axes multiply, the rest batch</text>
    </Svg>
  )
}

export function PermutePicture() {
  return (
    <Svg label="A permute keeps each pixel's three colour values together, a reshape cuts the same line into mixed pieces">
      <rect className="f-sym-a" x="14" y="16" width="10" height="24" opacity={0.7} />
      <rect className="f-sym-b" x="26" y="16" width="10" height="24" opacity={0.7} />
      <rect className="f-sym-c" x="38" y="16" width="10" height="24" opacity={0.7} />
      <text className="pic-cap" x="31" y="54" textAnchor="middle">permute: planes</text>
      <path className="s-sym-c pic-line" d="M60 28H72" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} className={['f-sym-a', 'f-sym-b', 'f-sym-c'][i % 3]} x={86 + i * 11} y={16} width={10} height={24} opacity={0.7} />
      ))}
      <path className="pic-dash s-sym-b" d="M118 12V44" />
      <text className="pic-cap" x="118" y="54" textAnchor="middle">reshape: mixed</text>
      <text className="pic-cap" x="118" y="66" textAnchor="middle">colours</text>
      <text className="pic-cap" x="80" y="88" textAnchor="middle">HWC to CHW moves axes</text>
    </Svg>
  )
}
