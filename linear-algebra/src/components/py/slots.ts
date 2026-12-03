import { COLOR_SLOTS, type ColorSlot } from './notebook'

export const slotColor = (slot: ColorSlot): string =>
  ({ a: 'var(--sym-a, var(--accent))', b: 'var(--sym-b, var(--heat))', c: 'var(--sym-c, var(--ok))', d: 'var(--sym-d, var(--syn-type))', e: 'var(--sym-e, var(--warn))' })[slot]

export const slotAt = (i: number): ColorSlot => COLOR_SLOTS[i % COLOR_SLOTS.length]
