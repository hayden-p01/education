import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { Controls } from './Controls'
import { Slider } from './Inputs'
import { useSweep } from './useSweep'

function Demo() {
  const [v, setV] = useState(3)
  const anim = useSweep({ from: 0, to: 10, steps: 5, value: v, setValue: setV })
  return (
    <div>
      <Controls anim={anim}>
        <Slider label="Param" min={0} max={10} step={0.5} value={v} onChange={setV} />
      </Controls>
      <output data-testid="v">{v}</output>
    </div>
  )
}

afterEach(cleanup)

describe('useSweep', () => {
  it('steps the value along the sweep and reset restores it', () => {
    render(<Demo />)
    const out = () => screen.getByTestId('v').textContent
    expect(out()).toBe('3')
    act(() => void fireEvent.click(screen.getByText('Reset')))
    expect(out()).toBe('3')
    act(() => void fireEvent.click(screen.getByText(/Step/)))
    expect(out()).toBe('2') // frame 1 of 5 over 0..10
    act(() => void fireEvent.click(screen.getByText(/Step/)))
    expect(out()).toBe('4')
    act(() => void fireEvent.click(screen.getByText('Reset')))
    expect(out()).toBe('3')
  })

  it('labels the slider and exposes aria-valuetext', () => {
    render(<Demo />)
    const s = screen.getByLabelText('Param')
    expect(s.getAttribute('aria-valuetext')).toBe('3.0')
  })
})
