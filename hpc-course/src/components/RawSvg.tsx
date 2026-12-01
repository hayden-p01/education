/**
 * Renders trusted, hand-written SVG markup verbatim (large static diagrams).
 * Own content only. Ids inside the markup (markers) must be unique on the page.
 */
export function RawSvg({ markup }: { markup: string }) {
  return <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: markup.trim() }} />
}
