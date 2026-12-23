import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ScrollManager } from './ScrollManager'
import { SearchPalette } from './SearchPalette'
import { Link } from 'react-router-dom'
import { TrackSidebar } from '../track/TrackSidebar'
import { TopBar } from './TopBar'
import { useMediaQuery } from './useMediaQuery'
import { useTheme } from './theme'

const COLLAPSE_KEY = 'ml-dl-sidebar-collapsed'

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === '1'
  } catch {
    return false
  }
}

function Brand({ onNavigate }: { onNavigate: () => void }) {
  return (
    <Link to="/" className="brand" onClick={onNavigate}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 22 22" width="18" height="18">
          <circle className="bm-dot" cx="6" cy="7" r="2.2" />
          <circle className="bm-dot" cx="10" cy="4.5" r="2.2" />
          <circle className="bm-dot heat" cx="13" cy="17" r="2.2" />
          <circle className="bm-dot heat" cx="17" cy="14" r="2.2" />
          <path className="bm-arrow" d="M4 17L18 4" />
        </svg>
      </span>
      <span>
        <span className="brand-name">Lines to Layers</span>
        <span className="brand-sub">Machine learning</span>
      </span>
    </Link>
  )
}

export function Layout() {
  const [theme, toggleTheme] = useTheme()
  const mobile = useMediaQuery('(max-width: 959px)')
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [drawerAt, setDrawerAt] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const { pathname } = useLocation()
  const drawer = drawerAt === pathname // closes automatically on navigation

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      } else if (e.key === 'Escape') setDrawerAt(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const toggleSidebar = useCallback(() => {
    if (mobile) setDrawerAt((d) => (d === pathname ? null : pathname))
    else
      setCollapsed((c) => {
        try {
          localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1')
        } catch {
          /* ignore */
        }
        return !c
      })
  }, [mobile, pathname])

  const sidebarOpen = mobile ? drawer : !collapsed
  const closeDrawer = useCallback(() => setDrawerAt(null), [])

  return (
    <div className="app" data-sidebar={sidebarOpen ? 'open' : 'closed'} data-mobile={mobile ? 'true' : 'false'}>
      <a className="skip" href="#main">Skip to content</a>
      <TopBar theme={theme} onToggleTheme={toggleTheme} onToggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} onSearch={() => setSearchOpen(true)} />
      <aside id="sidebar" className="sidebar" aria-hidden={!sidebarOpen} inert={!sidebarOpen}>
        <TrackSidebar brand={<Brand onNavigate={closeDrawer} />} onNavigate={closeDrawer}>
          <p className="group-h">Reference</p>
          <ol className="modules">
            <li>
              <NavLink to="/glossary" className="nav-item nav-ref" onClick={closeDrawer}>
                <span className="t">Words</span>
              </NavLink>
            </li>
          </ol>
        </TrackSidebar>
      </aside>
      <div className="scrim" onClick={closeDrawer} aria-hidden="true" />
      <main id="main" className="main" tabIndex={-1}>
        <Outlet />
      </main>
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ScrollManager />
    </div>
  )
}
