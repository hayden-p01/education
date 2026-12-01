import { gaussian, rng } from '../../../components/geom'

export const IMG = 32

export type Kernel3 = number[][]

export const PRESETS: { value: string; label: string; k: Kernel3 }[] = [
  { value: 'identity', label: 'Identity', k: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] },
  { value: 'box', label: 'Box blur', k: [[1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9]] },
  { value: 'gauss', label: 'Gaussian', k: [[1 / 16, 2 / 16, 1 / 16], [2 / 16, 4 / 16, 2 / 16], [1 / 16, 2 / 16, 1 / 16]] },
  { value: 'sharpen', label: 'Sharpen', k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
  { value: 'sobelx', label: 'Sobel x', k: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]] },
  { value: 'sobely', label: 'Sobel y', k: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]] },
  { value: 'laplacian', label: 'Laplacian', k: [[0, 1, 0], [1, -4, 1], [0, 1, 0]] },
]

/** Synthetic 32x32 grayscale image in 0..255: a bright disk, a vertical step edge and Gaussian noise. Row-major, index = v * 32 + u. */
export function makeImage(seed = 11, noise = 10): number[] {
  const r = rng(seed)
  const img: number[] = []
  for (let v = 0; v < IMG; v++)
    for (let u = 0; u < IMG; u++) {
      let g = 50
      if (u >= 23) g = 150 // a step edge on the right
      if (Math.hypot(u - 10, v - 11) <= 6) g = 220 // a disk on the left
      img.push(Math.min(255, Math.max(0, Math.round(g + noise * gaussian(r)))))
    }
  return img
}

/** Border replicate index clamp (cv2.BORDER_REPLICATE: aaaa|abcd|dddd). */
const cl = (i: number) => Math.min(IMG - 1, Math.max(0, i))

/** Rotate the kernel by 180 degrees (flip both axes). */
export const flipKernel = (k: Kernel3): Kernel3 => k.map((_, i) => k[2 - i].map((__, j) => k[2 - i][2 - j]))

/** Value of the 3x3 correlation at pixel (u, v): sum over (i, j) of k[i][j] * img[v + i - 1][u + j - 1], border replicate. */
export function corrAt(img: number[], k: Kernel3, u: number, v: number): number {
  let s = 0
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += k[i][j] * img[cl(v + i - 1) * IMG + cl(u + j - 1)]
  return s
}

/** cv2.filter2D semantics: correlation with the kernel as given. With `flip`, true convolution (kernel rotated by 180 degrees). */
export function filterImage(img: number[], k: Kernel3, flip = false): number[] {
  const kk = flip ? flipKernel(k) : k
  const out = new Array<number>(IMG * IMG)
  for (let v = 0; v < IMG; v++) for (let u = 0; u < IMG; u++) out[v * IMG + u] = corrAt(img, kk, u, v)
  return out
}

export const kernelSum = (k: Kernel3): number => k.reduce((s, r) => s + r.reduce((a, b) => a + b, 0), 0)
/** Sum of the positive weights, used to scale zero-sum kernels for display. */
export const posSum = (k: Kernel3): number => k.reduce((s, r) => s + r.reduce((a, b) => a + (b > 0 ? b : 0), 0), 0)
/** True when the kernel has (numerically) zero sum, so its output is signed and shown with a diverging colour scale. */
export const isZeroSum = (k: Kernel3): boolean => Math.abs(kernelSum(k)) < 1e-9
/** Is the 3x3 kernel an outer product of two 1D kernels (rank 1)? Then it can run as two 1D passes. */
export function isSeparable(k: Kernel3): boolean {
  const det2 = (a: number, b: number, c: number, d: number) => a * d - b * c
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) if (Math.abs(det2(k[i][a], k[i][b], k[j][a], k[j][b])) > 1e-9) return false
  return true
}
