import { Link } from 'react-router-dom'
import { useTrack } from './context'

/** "Go deeper" at the end of a track lesson. Renders nothing until a target lesson exists. */
export function DeeperLinks({ path }: { path: string }) {
  const list = useTrack().deeperFor(path)
  if (list.length === 0) return null
  return (
    <aside className="crosslinks" aria-label="Go deeper">
      <h4>Go deeper</h4>
      <ul>
        {list.map((f) => (
          <li key={f.path}>
            <Link to={f.path}>
              {f.number ? `${f.number} ` : ''}
              {f.title}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}
