// A square 0 to 10 chart for lessons 06 and 07, and the tinted areas on it.
export const LEFT = 30
export const TOP = 8
export const SIZE = 350
const CELLS = 100

export const place = (x: number, y: number): [number, number] => [LEFT + x * (SIZE / 10), TOP + SIZE - y * (SIZE / 10)]

/** An SVG path covering every spot where `inside` holds, as rows of small cells. */
export function area(inside: (x: number, y: number) => boolean): string {
  const cell = SIZE / CELLS
  let d = ''
  for (let row = 0; row < CELLS; row++) {
    let start = -1
    for (let col = 0; col <= CELLS; col++) {
      const on = col < CELLS && inside(((col + 0.5) / CELLS) * 10, ((row + 0.5) / CELLS) * 10)
      if (on && start < 0) start = col
      if (!on && start >= 0) {
        d += `M${LEFT + start * cell} ${TOP + SIZE - (row + 1) * cell}h${(col - start) * cell}v${cell}h${-(col - start) * cell}z`
        start = -1
      }
    }
  }
  return d
}
