import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import '../styles/marks.css'
import { ScrollManager } from './ScrollManager'
import { SearchPalette } from './SearchPalette'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { useMediaQuery } from './useMediaQuery'
import { useTheme } from './theme'

const COLLAPSE_KEY = 'linear-algebra-sidebar-collapsed'

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === '1'
  } catch {
    return false
  }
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
        <Sidebar onNavigate={closeDrawer} />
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
