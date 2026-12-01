import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Heading } from '../content/types'

/** "On this page" list with scroll-spy. Reads the DOM on scroll, so it works with lazily loaded content. */
export function MiniToc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      let cur: string | null = null
      for (const h of headings) {
        const el = document.getElementById(h.id)
        if (el && el.getBoundingClientRect().top <= 110) cur = h.id
      }
      setActive(cur)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    const t1 = window.setTimeout(update, 400)
    const t2 = window.setTimeout(update, 1500)
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [headings])

  if (headings.length === 0) return null
  return (
    <nav className="toc" aria-label="On this page">
      <p className="toc-h">On this page</p>
      <ul>
        {headings.map((h) => (
          <li key={h.id}>
            <Link to={{ hash: h.id }} replace className={active === h.id ? 'on' : undefined} aria-current={active === h.id ? 'location' : undefined}>
              {h.text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
