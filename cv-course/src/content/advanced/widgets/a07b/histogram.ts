/** 36-bin gradient orientation histogram of a patch, 10 degrees per bin: two strong directions and a weak third. */
export function orientationHistogram(): number[] {
  const bump = (deg: number, centre: number, width: number): number => {
    const d = Math.min(Math.abs(deg - centre), 360 - Math.abs(deg - centre))
    return Math.exp(-0.5 * (d / width) ** 2)
  }
  return Array.from({ length: 36 }, (_, i) => {
    const deg = 10 * i + 5
    return 0.05 + 0.9 * bump(deg, 65, 14) + 0.5 * bump(deg, 195, 18) + 0.25 * bump(deg, 305, 22)
  })
}
/** Rotating the patch by k bins shifts the histogram cyclically. */
export const shiftHist = (h: number[], k: number): number[] => h.map((_, i) => h[(((i - k) % h.length) + h.length) % h.length])
export const peakBin = (h: number[]): number => h.indexOf(Math.max(...h))
/** Rotate so the peak sits in bin 0. */
export const alignToPeak = (h: number[]): number[] => shiftHist(h, -peakBin(h))
