export type CostInputs = {
  tiles: number
  crops: number
  ambiguousShare: number
  detMsPerTile: number
  embedMsPerCrop: number
  cpuMs: number
  gpuPerHour: number
  vlmPerCall: number
  storage: number
  photosPerDay: number
}

export const DEFAULT_COST: CostInputs = {
  tiles: 12,
  crops: 140,
  ambiguousShare: 0.05,
  detMsPerTile: 18,
  embedMsPerCrop: 1.5,
  cpuMs: 55,
  gpuPerHour: 1.2,
  vlmPerCall: 0.003,
  storage: 0.0002,
  photosPerDay: 50000,
}

export type CostRow = { stage: string; unit: string; calls: string; ms: number; usd: number }

/** Cost and latency per photo, stage by stage. GPU time is billed per hour, VLM per call. */
export function costBreakdown(c: CostInputs): { rows: CostRow[]; totalUsd: number; totalMs: number; perDay: number; dominant: string } {
  const gpu = (ms: number) => (ms / 3.6e6) * c.gpuPerHour
  const rows: CostRow[] = [
    { stage: 'Detector (tiles)', unit: `${c.detMsPerTile} ms per tile`, calls: `${c.tiles} per photo`, ms: c.detMsPerTile * c.tiles, usd: gpu(c.detMsPerTile * c.tiles) },
    { stage: 'Embedding (crops)', unit: `${c.embedMsPerCrop} ms per crop`, calls: `${c.crops} per photo`, ms: c.embedMsPerCrop * c.crops, usd: gpu(c.embedMsPerCrop * c.crops) },
    { stage: 'Decode, geometry, alignment', unit: 'CPU', calls: '1 per photo', ms: c.cpuMs, usd: 0 },
    { stage: 'VLM verifier', unit: `$${c.vlmPerCall} per call`, calls: `${(c.crops * c.ambiguousShare).toFixed(1)} per photo`, ms: 0, usd: c.crops * c.ambiguousShare * c.vlmPerCall },
    { stage: 'Storage', unit: 'per photo', calls: '1 per photo', ms: 0, usd: c.storage },
  ]
  const totalUsd = rows.reduce((s, r) => s + r.usd, 0)
  const totalMs = rows.reduce((s, r) => s + r.ms, 0)
  const top = rows.reduce((a, b) => (b.usd > a.usd ? b : a))
  return { rows, totalUsd, totalMs, perDay: totalUsd * c.photosPerDay, dominant: top.stage }
}
