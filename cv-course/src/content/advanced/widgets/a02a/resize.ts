/** 1D stand-in for shrinking a barcode: a row of S pixels shrunk by an integer factor n with four methods. */
export type Method = 'nearest' | 'bilinear' | 'box' | 'blur'
export const S = 96

/** Stripes of the given period in pixels, sampled at pixel centers. Values in [0.05, 0.95]. */
export function sourceRow(period: number, bars: boolean): number[] {
  return Array.from({ length: S }, (_, x) => {
    const c = Math.cos((2 * Math.PI * (x + 0.5)) / period)
    return bars ? (c > 0 ? 0.95 : 0.05) : 0.5 + 0.45 * c
  })
}

const at = (a: number[], i: number) => a[Math.max(0, Math.min(a.length - 1, i))]

export function shrink(a: number[], n: number, method: Method): number[] {
  const m = Math.floor(a.length / n)
  return Array.from({ length: m }, (_, j) => {
    const center = (j + 0.5) * n - 0.5 // source coordinate of the output pixel center
    if (method === 'nearest') return at(a, Math.floor(center + 0.5))
    if (method === 'bilinear') {
      const i = Math.floor(center)
      const w = center - i
      return (1 - w) * at(a, i) + w * at(a, i + 1)
    }
    if (method === 'box') return a.slice(j * n, (j + 1) * n).reduce((s, v) => s + v, 0) / n
    const sigma = 0.5 * n
    const r = Math.ceil(3 * sigma)
    const c0 = Math.floor(center + 0.5)
    let num = 0
    let den = 0
    for (let k = -r; k <= r; k++) {
      const w = Math.exp(-(k * k) / (2 * sigma * sigma))
      num += w * at(a, c0 + k)
      den += w
    }
    return num / den
  })
}

/** Half the peak-to-peak range, relative to the source stripes (1 means the stripes survived at full strength). */
export const contrast = (out: number[], src: number[]): number => {
  const mid = out.slice(2, -2) // ignore the border samples, where the blur sees replicated edges
  return (Math.max(...mid) - Math.min(...mid)) / (Math.max(...src) - Math.min(...src))
}

export const METHODS: { value: Method; label: string }[] = [
  { value: 'nearest', label: 'nearest (pick one pixel)' },
  { value: 'bilinear', label: 'bilinear (blend two pixels)' },
  { value: 'box', label: 'area average (box)' },
  { value: 'blur', label: 'Gaussian blur, then pick' },
]
