import { Link } from 'react-router-dom'
import { useTrack } from './context'

/** "Simpler version" on a full lesson page, derived from the track lessons' `deeper` lists. */
export function SimplerVersion({ path }: { path: string }) {
  const list = useTrack().simplerFor(path)
  if (list.length === 0) return null
  return (
    <aside className="crosslinks" aria-label="Simpler version">
      <h4>Simpler version</h4>
      <ul>
        {list.map((e) => (
          <li key={e.path}>
            <Link to={e.path}>
              Ms. Snowman {e.number}: {e.title}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}
