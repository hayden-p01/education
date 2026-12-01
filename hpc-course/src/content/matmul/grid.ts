import { svg } from '../../components'

/** A small grid of cells whose classes are set per frame, then drawn once into a freshly wiped svg. */
export class Grid {
  cls: string[]
  readonly x: number
  readonly y: number
  readonly r: number
  readonly c: number
  readonly s: number
  readonly gap: number
  constructor(x: number, y: number, r: number, c: number, s: number, gap: number) {
    this.x = x
    this.y = y
    this.r = r
    this.c = c
    this.s = s
    this.gap = gap
    this.cls = new Array<string>(r * c).fill('s-box')
  }
  set(i: number, j: number, cl: string): void {
    this.cls[i * this.c + j] = cl
  }
  all(cl: string): void {
    this.cls.fill(cl)
  }
  cx(j: number): number {
    return this.x + j * this.s + (this.s - this.gap) / 2
  }
  cy(i: number): number {
    return this.y + i * this.s + (this.s - this.gap) / 2 + 4
  }
  draw(sv: Element): void {
    for (let i = 0; i < this.r; i++)
      for (let j = 0; j < this.c; j++)
        svg.R(sv, this.cls[i * this.c + j], this.x + j * this.s, this.y + i * this.s, this.s - this.gap, this.s - this.gap, 2)
  }
}
