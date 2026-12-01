/** Pure ViT patchify numbers for the module 04 figure. */
export type PatchStats = {
  grid: number
  tokens: number
  tokensWithCls: number
  patchDim: number
  attnEntries: number
  /** attention matrix size relative to the 224 px, 16 px baseline (197 x 197) */
  relCost: number
  /** per head, per layer, fp16 */
  attnMiB: number
}

export function patchStats(res: number, patch: number): PatchStats {
  const grid = Math.floor(res / patch)
  const tokens = grid * grid
  const tokensWithCls = tokens + 1
  const attnEntries = tokensWithCls * tokensWithCls
  const base = 197 * 197
  return {
    grid,
    tokens,
    tokensWithCls,
    patchDim: patch * patch * 3,
    attnEntries,
    relCost: attnEntries / base,
    attnMiB: (attnEntries * 2) / (1024 * 1024),
  }
}
