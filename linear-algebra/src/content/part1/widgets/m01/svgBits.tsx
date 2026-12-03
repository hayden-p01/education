export type Tone = 'a' | 'b' | 'r' | 'g' | 'f' | 'd'

/** Arrowhead markers for the six tones used by the m01 widgets. Colors come from CSS (see m01.css). */
export function ArrowDefs({ uid }: { uid: string }) {
  return (
    <defs>
      {(['a', 'b', 'r', 'g', 'f', 'd'] as const).map((t) => (
        <marker key={t} id={`${uid}${t}`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path className={`m01-ah m01-ah-${t}`} d="M0,0 L10,5 L0,10 z" />
        </marker>
      ))}
    </defs>
  )
}
