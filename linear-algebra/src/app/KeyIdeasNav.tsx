import { Link } from 'react-router-dom'
import { useKeyIdeas, type KeyIdeaItem } from './useKeyIdeas'

function List({ items, active }: { items: KeyIdeaItem[]; active: string | null }) {
  return (
    <ul>
      {items.map((k) => (
        <li key={k.id}>
          <Link to={{ hash: `idea-${k.id}` }} replace className={active === k.id ? 'on' : undefined} aria-current={active === k.id ? 'location' : undefined}>
            {k.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** "Key ideas" list for the right margin, under "On this page". Hidden when the page has none. */
export function KeyIdeasNav() {
  const { items, active } = useKeyIdeas()
  if (items.length === 0) return null
  return (
    <nav className="toc toc-ideas" aria-label="Key ideas on this page">
      <p className="toc-h">Key ideas</p>
      <List items={items} active={active} />
    </nav>
  )
}

/** The same list for narrow screens, where the margin is hidden: a fold under the title block. */
export function KeyIdeasFold() {
  const { items } = useKeyIdeas()
  if (items.length === 0) return null
  return (
    <details className="ki-fold">
      <summary>Key ideas on this page ({items.length})</summary>
      <List items={items} active={null} />
    </details>
  )
}
