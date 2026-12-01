import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="page">
      <article className="page-main notfound">
        <p className="eyebrow">Error 404</p>
        <h1>That page is not on the map</h1>
        <p className="lede">The address does not match any module or chapter. It may have moved, or the link has a typo.</p>
        <p>
          <Link to="/" className="cta">Back to the course map</Link>
        </p>
        <pre className="nf-art" aria-hidden="true">{'query box   [120, 80, 340, 260]\nbest match   none above threshold\nIoU 0.00     no route matched'}</pre>
      </article>
    </div>
  )
}
