import { useId } from 'react'

export function ProgressRing({ done, total, size = 30, label }: { done: number; total: number; size?: number; label?: string }) {
  const gid = useId().replace(/:/g, '')
  const r = (size - 5) / 2
  const c = 2 * Math.PI * r
  const frac = total > 0 ? done / total : 0
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label ?? `${done} of ${total} done`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--heat)" />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-track" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        className="ring-fill"
        stroke={`url(#${gid})`}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - frac)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      {frac >= 1 && <path d={`M${size * 0.34} ${size * 0.52} l${size * 0.12} ${size * 0.12} l${size * 0.22} -${size * 0.26}`} className="ring-check" />}
    </svg>
  )
}
