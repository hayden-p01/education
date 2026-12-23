import { Children, isValidElement, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { slugify } from '../content/slug'

function textOf(node: ReactNode): string {
  let out = ''
  Children.forEach(node, (c) => {
    if (typeof c === 'string' || typeof c === 'number') out += c
    else if (isValidElement<{ children?: ReactNode }>(c)) out += textOf(c.props.children)
  })
  return out
}

/** Section heading with a deep-link anchor. `id` defaults to slugify(text), the same rule `heads()` uses. */
export function H3({ id, children }: { id?: string; children: ReactNode }) {
  const anchor = id ?? slugify(textOf(children))
  return (
    <h3 id={anchor} className="h3">
      {children}
      <Link className="anchor" to={{ hash: anchor }} aria-label="Link to this section" replace>
        #
      </Link>
    </h3>
  )
}
