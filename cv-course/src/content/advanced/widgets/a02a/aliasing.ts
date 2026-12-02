/** Frequency in [0, fs/2] that a sinusoid of frequency f takes after sampling at fs. */
export function aliasFrequency(f: number, fs: number): number {
  const r = ((Math.abs(f) % fs) + fs) % fs
  return r > fs / 2 ? fs - r : r
}

/** True when f lies above the Nyquist frequency fs/2. */
export const isAliased = (f: number, fs: number): boolean => Math.abs(f) > fs / 2 + 1e-9

/** Gaussian low-pass gain exp(-2 (pi f sigma)^2) with sigma = 0.5 / fs. */
export const blurGain = (f: number, fs: number): number => Math.exp(-2 * (Math.PI * f * (0.5 / fs)) ** 2)
