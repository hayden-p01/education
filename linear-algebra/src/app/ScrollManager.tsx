import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/** Scroll to the hash target (waiting for lazy content to mount), otherwise to the top on route change. */
export function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const prevPath = useRef<string | null>(null)

  useEffect(() => {
    const samePage = prevPath.current === pathname
    prevPath.current = pathname
    if (!hash) {
      if (!samePage) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      return
    }
    let id = hash.slice(1)
    try {
      id = decodeURIComponent(id)
    } catch {
      /* keep raw */
    }
    const go = () => {
      const el = document.getElementById(id)
      if (!el) return false
      // A target inside a closed <details> (a "Show the algebra" fold) has no layout: open its folds first.
      for (let d = el.closest('details'); d; d = d.parentElement?.closest('details') ?? null) d.open = true
      el.scrollIntoView({ block: 'start', behavior: samePage ? 'smooth' : 'instant' })
      return true
    }
    if (go()) return
    let tries = 0
    const iv = window.setInterval(() => {
      if (go() || ++tries > 60) window.clearInterval(iv)
    }, 50)
    return () => window.clearInterval(iv)
  }, [pathname, hash, key])

  return null
}
