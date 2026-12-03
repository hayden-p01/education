import { Navigate, useLocation } from 'react-router-dom'
import { splitTarget } from './splitTarget'

/** An old route that was split into parts: replace it with the right part, keeping the heading hash. */
export function SplitRedirect({ parts }: { parts: string[] }) {
  const { hash, search } = useLocation()
  return <Navigate to={`${splitTarget(parts, hash)}${search}${hash}`} replace />
}
