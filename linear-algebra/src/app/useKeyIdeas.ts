import { useEffect, useState } from 'react'

export type KeyIdeaItem = { id: string; name: string }

/** Key ideas on the page, read from the DOM in document order, and the current one by scroll position. Works with lazily loaded content. */
export function useKeyIdeas(): { items: KeyIdeaItem[]; active: string | null } {
  const [items, setItems] = useState<KeyIdeaItem[]>([])
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    let raf = 0
    const scan = () => {
      raf = 0
      const els = [...document.querySelectorAll<HTMLElement>('[data-key-idea]')]
      const next = els.map((el) => ({ id: el.dataset.keyIdea ?? '', name: el.dataset.name ?? el.dataset.keyIdea ?? '' }))
      setItems((prev) => (prev.length === next.length && prev.every((p, i) => p.id === next[i].id && p.name === next[i].name) ? prev : next))
      // The current idea is the last box whose top is above 40% of the viewport.
      const line = window.innerHeight * 0.4
      let cur: string | null = null
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.dataset.keyIdea ?? null
      setActive(cur)
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(scan)
    }
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    const root = document.querySelector('.prose') ?? document.body
    const mo = new MutationObserver(queue)
    mo.observe(root, { childList: true, subtree: true })
    queue()
    return () => {
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      mo.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return { items, active }
}
