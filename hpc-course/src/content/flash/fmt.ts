/** Number formatting helpers shared by the FlashAttention widgets (ported from the source page). */
export function f(x: number, n = 2): string {
  return (Object.is(x, -0) ? 0 : x).toFixed(n)
}
export const pv = (x: number): string => (x < 0 ? '(' + f(x, 1) + ')' : f(x, 1))
export const fi = (x: number, n = 2): string => (x === -Infinity ? '-inf' : f(x, n))
