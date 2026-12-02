/** Token count of a latent video transformer: (frames / ct) * (H / (cs p)) * (W / (cs p)). */
export type TokenCfg = { seconds: number; fps: number; H: number; W: number; cs: number; ct: number; p: number }

export function tokens(c: TokenCfg): number {
  const frames = Math.round(c.seconds * c.fps)
  return Math.floor(frames / c.ct) * Math.floor(c.H / (c.cs * c.p)) * Math.floor(c.W / (c.cs * c.p))
}

/** Attention scores per head per layer: N^2. */
export const attnPairs = (n: number): number => n * n

/** Bytes to store one N x N attention matrix in 16-bit floats (what fused kernels avoid writing out). */
export const attnBytes16 = (n: number): number => 2 * n * n

export const BASELINE: TokenCfg = { seconds: 5, fps: 24, H: 720, W: 1280, cs: 8, ct: 4, p: 2 }
