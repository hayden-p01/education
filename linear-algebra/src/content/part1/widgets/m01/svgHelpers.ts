import type { Vec2 } from '../../../../components'
import type { Tone } from './svgBits'

export const markerOf = (uid: string, t: Tone) => `url(#${uid}${t})`

/** Keep a label fully inside a square viewBox. */
export const clampLabel = (p: Vec2, size: number, pad = 16): Vec2 => [Math.max(pad, Math.min(size - pad, p[0])), Math.max(pad + 4, Math.min(size - pad, p[1]))]
