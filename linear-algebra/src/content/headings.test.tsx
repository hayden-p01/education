import { render, waitFor } from '@testing-library/react'
import { Suspense } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { allEntries } from './registry'

describe('page headings', () => {
  for (const entry of allEntries) {
    it(`${entry.path} renders the h3 ids listed in index.ts`, async () => {
      const Page = entry.Component
      const { container } = render(
        <MemoryRouter>
          <Suspense fallback={null}>
            <Page />
          </Suspense>
        </MemoryRouter>,
      )
      const expected = entry.headings.map((h) => h.id)
      await waitFor(() => expect(container.querySelectorAll('h3').length).toBeGreaterThan(0), { timeout: 15000 })
      expect(container.querySelectorAll('.katex-error'), 'katex errors').toHaveLength(0)
      expect([...container.querySelectorAll('h3')].map((h) => h.id)).toEqual(expected)
    }, 30000)
  }
})
