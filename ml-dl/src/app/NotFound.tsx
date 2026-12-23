import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="page">
      <article className="page-main notfound">
        <p className="eyebrow">Error 404</p>
        <h1>That page does not exist</h1>
        <p className="lede">The address does not match any lesson. It may have moved, or the link has a typo.</p>
        <p>
          <Link to="/" className="cta">Back to the lesson list</Link>
        </p>
      </article>
    </div>
  )
}
