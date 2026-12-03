import { useSkimMode } from './skimMode'

/** Small switch in the lesson title block. Skim mode itself is applied by PageShell (`data-skim` on `.prose`). */
export function SkimToggle() {
  const [skim, setSkim] = useSkimMode()
  return (
    <button type="button" role="switch" aria-checked={skim} className={skim ? 'skim-toggle is-on' : 'skim-toggle'} onClick={() => setSkim(!skim)} title="Show only headings, key ideas, figures and checks">
      <span className="skim-track" aria-hidden="true">
        <span className="skim-knob" />
      </span>
      <span>Skim: key ideas only</span>
    </button>
  )
}
