import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { Algebra, CanSay, ExplainBack, Hi, KeyIdea, PaperWrites, Sym } from './Ideas'

afterEach(cleanup)
const wrap = (ui: React.ReactNode, at = '/') => render(<MemoryRouter initialEntries={[at]}>{ui}</MemoryRouter>)

describe('KeyIdea', () => {
  it('renders the named box with anchor, data attributes, breaks footer and map link', () => {
    const { container, getByText } = wrap(
      <KeyIdea id="three-faces" breaks={<p>Not every list is a vector.</p>}>
        <p>Body.</p>
      </KeyIdea>,
    )
    const box = container.querySelector('#idea-three-faces')!
    expect(box.getAttribute('data-key-idea')).toBe('three-faces')
    expect(box.getAttribute('data-name')).toBe('A vector has three faces')
    expect(box.textContent).toContain('Key idea')
    expect(getByText('Where the picture breaks')).toBeTruthy()
    expect(getByText('On the intuitions map').getAttribute('href')).toBe('/intuitions#three-faces')
  })
  it('omits the footer without breaks', () => {
    const { container } = wrap(<KeyIdea id="three-faces">x</KeyIdea>)
    expect(container.querySelector('.ki-breaks')).toBeNull()
  })
})

describe('small marks', () => {
  it('Hi renders a mark.hi and Sym a coloured bold span', () => {
    const { container } = wrap(
      <p>
        <Hi>aha</Hi> <Sym c="b">u</Sym>
      </p>,
    )
    expect(container.querySelector('mark.hi')?.textContent).toBe('aha')
    expect(container.querySelector('span.sym-b.sym-strong')?.textContent).toBe('u')
  })
  it('CanSay lists its items', () => {
    const { container } = wrap(
      <CanSay>
        <li>one</li>
        <li>two</li>
      </CanSay>,
    )
    expect(container.querySelectorAll('.cansay li')).toHaveLength(2)
  })
})

describe('Algebra', () => {
  it('is closed by default and reads "Derivation: title" for derivations', () => {
    const { container } = wrap(
      <Algebra title="Why it works" kind="derivation">
        <p>Steps.</p>
      </Algebra>,
    )
    const d = container.querySelector('details')!
    expect(d.open).toBe(false)
    expect(d.querySelector('summary')?.textContent).toBe('Derivation: Why it works')
  })
  it('opens when the hash targets something inside it', () => {
    const { container } = wrap(
      <Algebra title="t">
        <h4 id="inner">Inner</h4>
      </Algebra>,
      '/#inner',
    )
    expect(container.querySelector('details')!.open).toBe(true)
  })
  it('opens for printing and closes again afterwards', () => {
    const { container } = wrap(<Algebra title="t">x</Algebra>)
    const d = container.querySelector('details')!
    act(() => void window.dispatchEvent(new Event('beforeprint')))
    expect(d.open).toBe(true)
    act(() => void window.dispatchEvent(new Event('afterprint')))
    expect(d.open).toBe(false)
  })
})

describe('ExplainBack', () => {
  it('hides the model answer until asked, and keeps typed text', () => {
    const { getByRole, queryByText, getByPlaceholderText } = wrap(<ExplainBack prompt={<p>Why?</p>}>The model answer.</ExplainBack>)
    fireEvent.change(getByPlaceholderText('Explain it in two sentences'), { target: { value: 'mine' } })
    expect(queryByText('The model answer.')).toBeNull()
    fireEvent.click(getByRole('button', { name: 'Show a model answer' }))
    expect(queryByText('The model answer.')).not.toBeNull()
    expect((getByPlaceholderText('Explain it in two sentences') as HTMLTextAreaElement).value).toBe('mine')
  })
})

describe('PaperWrites', () => {
  it('renders the paper line with KaTeX, the citation link and the decoding', () => {
    const { container, getByText } = wrap(
      <PaperWrites paper="Vaswani et al., Attention Is All You Need (NeurIPS 2017)" href="https://arxiv.org/abs/1706.03762" tex={String.raw`\mathrm{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V`} where="Section 3.2.1, eq. (1)">
        <p>Decoded.</p>
      </PaperWrites>,
    )
    expect(container.querySelector('.katex')).not.toBeNull()
    expect(container.querySelector('.katex-error')).toBeNull()
    expect(getByText(/Attention Is All You Need/).getAttribute('href')).toBe('https://arxiv.org/abs/1706.03762')
    expect(container.textContent).toContain('Section 3.2.1, eq. (1)')
  })
})
