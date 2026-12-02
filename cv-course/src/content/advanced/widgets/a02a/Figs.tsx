import { Fig, useUid } from '../../../../components'
import { GrayPanel } from './Gray'
import { N, dft2, logSpectrum, response1d, sinusoid } from './fourier'
import './figs.css'

const pts = (xs: number[], f: (x: number) => number, X: (x: number) => number, Y: (y: number) => number) => xs.map((x) => `${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`).join(' ')
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)

/** Side view of the two-plane light field and the 3 x 3 array of views it contains. */
export function TwoPlaneFig() {
  const uid = useUid()
  const cams = [46, 100, 154]
  const targets = [40, 70, 100, 130, 160]
  return (
    <Fig caption={<>A ray is fixed by where it crosses two parallel planes, <b>(u, v)</b> on the camera plane and <b>(s, t)</b> on the focal plane. A pinhole at one spot (u, v) collects every ray through that point: one image <b>I(s, t) = L(u, v, s, t)</b>. Moving the pinhole picks another slice, and the near disc shifts against the far square (parallax).</>}>
      <svg viewBox="0 0 480 210" role="img" aria-label="Side view of two planes with rays, and a three by three array of views with parallax">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path className="ah-heat" d="M0 0L8 4L0 8z" /></marker>
        </defs>
        <line className="f-plane" x1={30} x2={30} y1={25} y2={180} />
        <line className="f-plane" x1={200} x2={200} y1={25} y2={180} />
        <text className="t t-s" x={2} y={16}>camera plane</text>
        <text className="t t-s" x={200} y={16} textAnchor="middle">focal plane</text>
        <text className="t t-s" x={30} y={198} textAnchor="middle">u</text>
        <text className="t t-s" x={200} y={198} textAnchor="middle">s</text>
        {cams.flatMap((cy, i) => targets.map((ty, j) => (i === 1 && j === 3 ? null : <line key={`${i}${j}`} className="f-ray" x1={30} y1={cy} x2={200} y2={ty} />)))}
        <line className="f-ray-hi" x1={30} y1={100} x2={200} y2={130} markerEnd={`url(#${uid}a)`} />
        {cams.map((cy) => <circle key={cy} className="f-cam" cx={30} cy={cy} r={4} />)}
        <text className="t t-s" x={235} y={16}>views indexed by (u, v)</text>
        {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => {
          const x = 250 + c * 76
          const y = 26 + r * 56
          const sel = r === 1 && c === 1
          return (
            <g key={`${r}${c}`}>
              <rect className={sel ? 'f-tile f-tile-hi' : 'f-tile'} x={x} y={y} width={68} height={48} />
              <rect className="f-far" x={x + 38} y={y + 10} width={14} height={14} />
              <circle className="f-near" cx={x + 22 + (c - 1) * 9} cy={y + 28 - (r - 1) * 5} r={8} />
            </g>
          )
        }))}
        <text className="t t-s" x={250 + 114} y={198} textAnchor="middle">one tile = one image I(s, t)</text>
      </svg>
    </Fig>
  )
}

/** A 1D sinusoid with its amplitude, period and phase marked and the pixel samples drawn as dots. */
export function SinusoidAnatomyFig() {
  const X = (x: number) => 40 + x * 26
  const Y = (y: number) => 90 - y * 50
  const A = 0.9
  const T = 8
  const phi = 1.2 // radians: the wave is shifted left by phi / (2 pi) * T
  const f = (x: number) => A * Math.cos((2 * Math.PI * x) / T + phi)
  const xs = range(0, 16, 160)
  const pix = Array.from({ length: 17 }, (_, i) => i)
  const peak = (T * (2 * Math.PI - phi)) / (2 * Math.PI) // first maximum after x = 0
  return (
    <Fig caption={<>One sinusoid along a row of pixels. <b>Amplitude</b> A = 0.9 is the height of a peak above the middle. The <b>period</b> is 8 pixels, so the <b>frequency</b> is 1/8 = 0.125 cycles per pixel. The <b>phase</b> says where the wave starts: here the first peak sits at x = {peak.toFixed(1)} px instead of 0. The dots are the pixel samples.</>}>
      <svg viewBox="0 0 480 190" role="img" aria-label="A cosine over 16 pixels with amplitude, period and phase labelled and pixel samples as dots">
        <line className="f-axis" x1={X(0)} x2={X(16)} y1={Y(0)} y2={Y(0)} />
        <line className="f-axis" x1={X(0)} x2={X(0)} y1={Y(1.1)} y2={Y(-1.1)} />
        <polyline className="f-wave" points={pts(xs, f, X, Y)} />
        {pix.map((i) => <circle key={i} className="f-dot" cx={X(i)} cy={Y(f(i))} r={3} />)}
        <line className="f-dim" x1={X(peak)} x2={X(peak + T)} y1={Y(1.12)} y2={Y(1.12)} />
        <text className="t t-s mid" x={X(peak + T / 2)} y={Y(1.12) - 5}>period T = 8 px</text>
        <line className="f-dim" x1={X(peak) + 6} x2={X(peak) + 6} y1={Y(0)} y2={Y(A)} />
        <text className="t t-s" x={X(peak) + 10} y={Y(0.45)}>A</text>
        <line className="f-dim f-dash" x1={X(0)} x2={X(peak)} y1={Y(A) - 0} y2={Y(A)} />
        <text className="t t-s" x={X(peak / 2)} y={Y(A) + 14} textAnchor="middle">phase</text>
        {[0, 4, 8, 12, 16].map((i) => <text key={i} className="t t-s mid" x={X(i)} y={Y(-1.1) + 18}>{i}</text>)}
        <text className="t t-s" x={X(16) - 18} y={Y(-1.1) + 34}>x (px)</text>
        <text className="t t-s" x={X(2.2)} y={178}>f = 1/T = 0.125 cycles per pixel</text>
      </svg>
    </Fig>
  )
}

const gratings: { k: [number, number]; name: string }[] = [
  { k: [4, 0], name: '(4, 0)' },
  { k: [0, 8], name: '(0, 8)' },
  { k: [5, 5], name: '(5, 5)' },
]

/** Three 2D gratings with their spectra: orientation of the stripes versus position of the dots. */
export function Gratings2DFig() {
  const cell = 3
  const w = N * cell
  return (
    <Fig caption={<>Top: three gratings on a 32 by 32 image. (kx, ky) counts cycles across the width and down the height. Bottom: the 2D spectrum of each, centered, with the middle at zero frequency. A grating becomes two dots, at (kx, ky) and (-kx, -ky). The dots lie <i>across</i> the stripes: vertical stripes give dots left and right, horizontal stripes give dots above and below. Farther from the middle means finer stripes.</>}>
      <svg viewBox="0 0 480 252" role="img" aria-label="Three gratings and their spectra, each a pair of dots">
        {gratings.map(({ k, name }, i) => {
          const x = 14 + i * 156
          const g = sinusoid(k[0], k[1], 0)
          return (
            <g key={name}>
              <text className="t t-s" x={x} y={11}>(kx, ky) = {name}</text>
              <GrayPanel values={g.map((v) => 0.5 + 0.5 * v)} x={x} y={18} cell={cell} />
              <GrayPanel values={logSpectrum(dft2(g), (N * N) / 2)} x={x} y={18 + w + 34} cell={cell} tone="spec" />
              <text className="t t-s" x={x} y={18 + w + 26}>spectrum</text>
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}

/** Three ideal gain curves over frequency. */
export function FilterShapesFig() {
  const shapes: { name: string; g: (f: number) => number }[] = [
    { name: 'low-pass', g: (f) => (f <= 0.2 ? 1 : 0) },
    { name: 'high-pass', g: (f) => (f >= 0.2 ? 1 : 0) },
    { name: 'band-pass', g: (f) => (f >= 0.15 && f <= 0.3 ? 1 : 0) },
  ]
  return (
    <Fig caption={<>The gain of an ideal filter at each frequency, from 0 (flat regions) to 0.5 cycles per pixel (the finest alternation a pixel grid can hold). Gain 1 passes a frequency unchanged and gain 0 removes it.</>}>
      <svg viewBox="0 0 480 130" role="img" aria-label="Gain versus frequency for a low-pass, a high-pass and a band-pass filter">
        {shapes.map(({ name, g }, i) => {
          const x0 = 14 + i * 156
          const X = (f: number) => x0 + f * 270
          const Y = (v: number) => 90 - v * 55
          const fs = range(0, 0.5, 200)
          return (
            <g key={name}>
              <text className="t t-s" x={x0} y={14}>{name}</text>
              <line className="f-axis" x1={X(0)} x2={X(0.5)} y1={Y(0)} y2={Y(0)} />
              <polyline className="f-curve" points={pts(fs, g, X, Y)} />
              <text className="t t-s" x={X(0)} y={112}>0</text>
              <text className="t t-s" x={X(0.5)} y={112} textAnchor="end">0.5 cycles/px</text>
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}

/** Kernels (top) and their frequency responses (bottom): box, Gaussian, derivative. */
export function KernelResponseFig() {
  const gauss = (() => {
    const k = Array.from({ length: 9 }, (_, i) => Math.exp(-0.5 * ((i - 4) / 1.5) ** 2))
    const s = k.reduce((a, b) => a + b, 0)
    return k.map((v) => v / s)
  })()
  const items = [
    { name: 'box, 5 taps', k: [0.2, 0.2, 0.2, 0.2, 0.2], cls: 'f-c1' },
    { name: 'Gaussian, sigma 1.5', k: gauss, cls: 'f-c2' },
    { name: 'derivative, 3 taps', k: [0.5, 0, -0.5], cls: 'f-c3' },
  ]
  return (
    <Fig caption={<>Top: the kernels as taps. Bottom: the gain |h-hat(f)| each kernel applies to a frequency f, computed from the kernel by a DFT. The box has a main lobe and then bumps (sidelobes), so it lets some high frequencies through. The Gaussian has no bumps. The derivative is zero at f = 0 and grows toward 0.25, so it boosts fine detail and noise.</>}>
      <svg viewBox="0 0 480 270" role="img" aria-label="Three kernels as stem plots and their frequency response curves">
        {items.map(({ name, k, cls }, i) => {
          const x0 = 14 + i * 156
          const bins = 120
          const resp = response1d(k, bins)
          const X = (f: number) => x0 + f * 270
          const Yr = (v: number) => 235 - v * 70
          const m = Math.max(...k.map(Math.abs))
          const sx = 140 / Math.max(k.length, 7)
          return (
            <g key={name}>
              <text className="t t-s" x={x0} y={14}>{name}</text>
              <line className="f-axis" x1={x0} x2={x0 + 140} y1={65} y2={65} />
              {k.map((v, j) => (
                <g key={j}>
                  <line className={`f-stem ${cls}`} x1={x0 + 8 + j * sx} x2={x0 + 8 + j * sx} y1={65} y2={65 - (v / m) * 35} />
                  <circle className={`f-stemdot ${cls}`} cx={x0 + 8 + j * sx} cy={65 - (v / m) * 35} r={3} />
                </g>
              ))}
              <text className="t t-s" x={x0} y={122}>gain versus frequency</text>
              <line className="f-axis" x1={X(0)} x2={X(0.5)} y1={Yr(0)} y2={Yr(0)} />
              <polyline className={`f-curve ${cls}`} points={resp.map((v, b) => `${X((0.5 * b) / bins).toFixed(1)},${Yr(v).toFixed(1)}`).join(' ')} />
              <text className="t t-s" x={X(0)} y={254}>0</text>
              <text className="t t-s" x={X(0.5)} y={254} textAnchor="end">0.5 cyc/px</text>
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}

/** Spectral replicas: no overlap, overlap, and low-pass before sampling. */
export function ReplicasFig() {
  const fmax = 1
  const rows: { title: string; fs: number; lp: boolean }[] = [
    { title: 'a. fs = 3 fmax: copies fit', fs: 3, lp: false },
    { title: 'b. fs = 1.5 fmax: copies overlap', fs: 1.5, lp: false },
    { title: 'c. same fs, low-pass first: no overlap', fs: 1.5, lp: true },
  ]
  const X = (f: number) => 240 + f * 56
  const tri = (c: number, h: number, w: number) => `${X(c - w)},0 ${X(c)},${-h} ${X(c + w)},0`
  return (
    <Fig caption={<>Sampling at rate fs copies the spectrum of the signal to every multiple of fs. In row b the copies overlap between fs - fmax and fmax, and the overlapping part cannot be separated again. Row c removes everything above fs/2 before sampling, so the copies touch but do not overlap, at the price of a blurrier picture. Shaded: the overlap.</>}>
      <svg viewBox="0 0 480 270" role="img" aria-label="Spectrum copies for three sampling cases: far apart, overlapping, and low-passed">
        {rows.map(({ title, fs, lp }, r) => {
          const y0 = 62 + r * 88
          const w = lp ? fs / 2 : fmax
          const copies = [-2, -1, 0, 1, 2].map((k) => k * fs).filter((c) => Math.abs(c) < 4.1)
          return (
            <g key={title} transform={`translate(0 ${y0})`}>
              <text className="t t-s" x={10} y={-48}>{title}</text>
              <line className="f-axis" x1={X(-4.1)} x2={X(4.1)} y1={0} y2={0} />
              {copies.map((c) => (
                <polygon key={c} className={c === 0 ? 'f-rep f-rep0' : 'f-rep'} points={tri(c, 38, w)} />
              ))}
              {fs < 2 * fmax && !lp && [1, -1].map((sg) => (
                <rect key={sg} className="f-over" x={sg > 0 ? X(fs - fmax) : X(-fmax)} y={-38} width={X(fmax) - X(fs - fmax)} height={38} />
              ))}
              {[-fs, 0, fs].map((v) => <text key={v} className="t t-s mid" x={X(v)} y={16}>{v === 0 ? '0' : v < 0 ? '-fs' : 'fs'}</text>)}
              <line className="f-nyq" x1={X(fs / 2)} x2={X(fs / 2)} y1={-44} y2={4} />
              <text className="t t-s" x={X(fs / 2) + 3} y={-44}>fs/2</text>
            </g>
          )
        })}
      </svg>
    </Fig>
  )
}

/** Which frequencies each pyramid level holds. */
export function PyramidBandsFig() {
  const X = (f: number) => 28 + f * 840
  const rows = [
    { name: 'G0', a: 0, b: 0.5, cls: 'f-b0' },
    { name: 'G1', a: 0, b: 0.25, cls: 'f-b1' },
    { name: 'G2', a: 0, b: 0.125, cls: 'f-b2' },
    { name: 'L0', a: 0.25, b: 0.5, cls: 'f-b0' },
    { name: 'L1', a: 0.125, b: 0.25, cls: 'f-b1' },
    { name: 'L2', a: 0.0625, b: 0.125, cls: 'f-b2' },
  ]
  return (
    <Fig caption={<>Frequencies held by each level, in cycles per pixel of the original. Every blur-and-halve step keeps the lower half of what remains (G1 is 0 to 0.25). A Laplacian level is the difference of two Gaussian levels, so it holds just the band the step removed (L0 is 0.25 to 0.5). The bands tile the axis without gaps, which is why nothing is lost.</>}>
      <svg viewBox="0 0 480 196" role="img" aria-label="Frequency ranges of Gaussian levels G0 to G2 and Laplacian levels L0 to L2 on a frequency axis">
        {rows.map(({ name, a, b, cls }, i) => {
          const y = 14 + i * 24 + (i >= 3 ? 8 : 0)
          return (
            <g key={name}>
              <text className="t t-s" x={0} y={y + 12}>{name}</text>
              <rect className={`f-band ${cls}`} x={X(a)} y={y} width={X(b) - X(a)} height={16} />
            </g>
          )
        })}
        <line className="f-axis" x1={X(0)} x2={X(0.5)} y1={176} y2={176} />
        {[0, 0.125, 0.25, 0.5].map((f) => <text key={f} className="t t-s mid" x={X(f)} y={190}>{f}</text>)}
        <text className="t t-s" x={X(0.25)} y={163}>cycles per pixel</text>
      </svg>
    </Fig>
  )
}
