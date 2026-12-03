import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { M, Math as MathBlock } from './Math'

afterEach(cleanup)

describe('KaTeX components', () => {
  it('renders inline and display math with a label', () => {
    const { container } = render(
      <>
        <M>{String.raw`K = \begin{bmatrix} f_x & 0 & c_x \\ 0 & f_y & c_y \end{bmatrix}`}</M>
        <MathBlock label="(1)">{String.raw`\mathbf{x} \simeq K [R \mid \mathbf{t}] \mathbf{X}`}</MathBlock>
      </>,
    )
    expect(container.querySelectorAll('.katex').length).toBe(2)
    expect(container.querySelector('.katex-display')).not.toBeNull()
    expect(container.querySelector('.math-tag')?.textContent).toBe('(1)')
    expect(container.querySelector('.katex-error')).toBeNull()
  })
  it('falls back to a katex-error code element on bad TeX', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(<M>{String.raw`\frac{1`}</M>)
    const el = container.querySelector('code.katex-error')
    expect(el?.textContent).toBe(String.raw`\frac{1`)
    expect(el?.getAttribute('title')).toBeTruthy()
  })
  it('renders colour-coded symbols with \\ca without errors or console warnings', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(<M>{String.raw`\ca{\mathbf{u}} + \cb{v} = \cc{w}`}</M>)
    expect(container.querySelector('.sym-a')).not.toBeNull()
    expect(container.querySelector('.sym-b')).not.toBeNull()
    expect(container.querySelector('.sym-c')).not.toBeNull()
    expect(container.querySelector('.katex-error')).toBeNull()
    expect(warn).not.toHaveBeenCalled()
  })
  it('does not trust other \\htmlClass names', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(<M>{String.raw`\htmlClass{evil}{x}`}</M>)
    expect(container.querySelector('.evil')).toBeNull()
  })
})
