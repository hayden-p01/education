/**
 * Spectral view of noising. An n x n image has per-coefficient power S(k) = A_n / k^2 at k cycles per image
 * (orthonormal FFT; A_n = a n^2 because the same scene at n pixels per side has n^2 times the energy).
 * x_t = alpha x_0 + sigma eps puts a flat floor sigma^2 under every coefficient.
 */
export const A_PER_PIXEL = 1 / 64
export const amplitude = (n: number): number => A_PER_PIXEL * n * n

/** Rectified-flow schedule used by this widget: alpha = 1 - t, sigma = t. */
export const linearSchedule = (t: number) => ({ alpha: 1 - t, sigma: t })

/** SNR at frequency k (cycles per image): alpha^2 A_n / (k^2 sigma^2). */
export const snrAt = (k: number, n: number, alpha: number, sigma: number): number => (alpha * alpha * amplitude(n)) / (k * k * sigma * sigma)

/** Cutoff frequency where the SNR crosses 1: f_c = sqrt(A_n) alpha / sigma. */
export const cutoff = (n: number, alpha: number, sigma: number): number => (Math.sqrt(amplitude(n)) * alpha) / sigma

/** Cutoff as a fraction of the Nyquist frequency n / 2. */
export const cutoffFraction = (n: number, alpha: number, sigma: number): number => Math.min(1, cutoff(n, alpha, sigma) / (n / 2))

/**
 * Time at resolution nTo that destroys the same band (same cutoff in cycles per image, up to the size ratio)
 * as time t at resolution nFrom. This is the shift of Esser et al. (2024), eq. 23, with sqrt(m / n) = nTo / nFrom.
 */
export function shiftedTime(t: number, nFrom: number, nTo: number): number {
  const r = nTo / nFrom
  return (r * t) / (1 + (r - 1) * t)
}
