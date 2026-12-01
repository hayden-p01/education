/** Rough deployment planning. Every throughput below is ILLUSTRATIVE; measure on the device. */

export type Precision = 'FP32' | 'FP16' | 'INT8'
export type ModelId = 'n' | 's' | 'm' | 'l' | 'x'
export type DeviceId = 'jetson' | 'npu' | 'desktop' | 'cpu'

export const MODELS: Record<ModelId, { label: string; paramsM: number; gflops640: number }> = {
  n: { label: 'Nano (3 M params, 9 GFLOPs @640)', paramsM: 3, gflops640: 9 },
  s: { label: 'Small (11 M params, 28 GFLOPs @640)', paramsM: 11, gflops640: 28 },
  m: { label: 'Medium (25 M params, 79 GFLOPs @640)', paramsM: 25, gflops640: 79 },
  l: { label: 'Large (44 M params, 165 GFLOPs @640)', paramsM: 44, gflops640: 165 },
  x: { label: 'XL (68 M params, 258 GFLOPs @640)', paramsM: 68, gflops640: 258 },
}

/** Effective (achieved, not peak) TFLOPS or TOPS per precision, plus a fixed per-call overhead in ms. */
export const DEVICES: Record<DeviceId, { label: string; eff: Record<Precision, number>; overheadMs: number }> = {
  jetson: { label: 'Edge GPU module (Jetson-class)', eff: { FP32: 1.5, FP16: 6, INT8: 14 }, overheadMs: 3 },
  npu: { label: 'Phone NPU', eff: { FP32: 0.15, FP16: 2.5, INT8: 6 }, overheadMs: 5 },
  desktop: { label: 'Desktop GPU', eff: { FP32: 12, FP16: 40, INT8: 80 }, overheadMs: 1.5 },
  cpu: { label: 'CPU, 8 cores', eff: { FP32: 0.15, FP16: 0.15, INT8: 0.4 }, overheadMs: 2 },
}

export const BYTES: Record<Precision, number> = { FP32: 4, FP16: 2, INT8: 1 }

export type Inputs = { model: ModelId; res: number; precision: Precision; device: DeviceId; batch: number; targetFps: number }
export type Estimate = {
  gflopsFrame: number
  gflopsBatch: number
  latencyMs: number
  fps: number
  weightMB: number
  budgetMs: number
  meets: boolean
}

export function estimate(i: Inputs): Estimate {
  const m = MODELS[i.model]
  const d = DEVICES[i.device]
  const gflopsFrame = m.gflops640 * (i.res / 640) ** 2
  const gflopsBatch = gflopsFrame * i.batch
  const computeMs = (gflopsBatch / (d.eff[i.precision] * 1000)) * 1000
  const latencyMs = computeMs + d.overheadMs
  const fps = (i.batch * 1000) / latencyMs
  return {
    gflopsFrame,
    gflopsBatch,
    latencyMs,
    fps,
    weightMB: (m.paramsM * BYTES[i.precision]),
    budgetMs: 1000 / i.targetFps,
    meets: fps >= i.targetFps,
  }
}
