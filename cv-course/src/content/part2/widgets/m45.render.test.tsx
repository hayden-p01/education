import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PatchifyFigure } from './M04Patchify'
import { ReceptiveFieldWidget } from './M04ReceptiveField'
import { NmsPlayground } from './M05NmsPlayground'
import { PrCurveBuilder } from './M05PrCurve'

afterEach(cleanup)
const click = (name: string | RegExp) => act(() => void fireEvent.click(screen.getByText(name)))

describe('module 04 and 05 widgets', () => {
  it('receptive field widget steps, resets and reports r = 21 for the default stack', () => {
    const { container } = render(<ReceptiveFieldWidget />)
    expect(container.textContent).toContain('sees 21 input cells')
    click('Reset') // restores the value at mount
    expect(container.textContent).toContain('sees 21 input cells')
    click('Step →') // sweep frame 1: two layers, 3x3 stride 1 then 3x3 stride 2
    expect(container.textContent).toContain('sees 5 input cells')
  })
  it('patchify figure reports 196 tokens at 224 px and 16 px', () => {
    const { container } = render(<PatchifyFigure />)
    expect(container.textContent).toContain('196')
    expect(container.textContent).toContain('197 x 197')
  })
  it('nms playground steps through decisions', () => {
    const { container } = render(<NmsPlayground />)
    expect(container.textContent).toContain('boxes survive')
    click('Reset')
    expect(container.textContent).toContain('Press Step')
    click('Step →')
    expect(container.textContent).toContain('Step 1 of')
  })
  it('pr widget shows counts and AP', () => {
    const { container } = render(<PrCurveBuilder />)
    expect(container.textContent).toMatch(/TP = \d+, FP = \d+, FN = \d+/)
    expect(container.textContent).toMatch(/AP \(COCO style/)
    click('Step →')
    expect(container.textContent).toContain('threshold')
  })
})
