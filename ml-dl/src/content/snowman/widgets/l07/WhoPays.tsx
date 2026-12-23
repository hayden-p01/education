import { useId, useMemo, useState } from 'react'
import { Widget } from '../../../../components/Widget'
import { ADDED, alarms, fit, line, PRACTICE, split, TEST, type Split } from '../../logic/groups'
import { area, LEFT, place, SIZE, TOP } from '../grid'

const share = (s: Split) => `${s.right} of ${s.clips} (${Math.round((100 * s.right) / s.clips)}%)`

export function WhoPays() {
  const [splitUp, setSplitUp] = useState(false)
  const [added, setAdded] = useState(false)
  const dials = useMemo(() => fit(added ? [...PRACTICE, ...ADDED] : PRACTICE), [added])
  const zone = useMemo(() => area((speed, low) => alarms(dials, { speed, low, fall: false, frame: false })), [dials])
  const all = split(dials)
  const rows = [
    { key: 'others', name: 'No walking frame', s: split(dials, TEST.filter((c) => !c.frame)) },
    { key: 'frame', name: 'Uses a walking frame', s: split(dials, TEST.filter((c) => c.frame)) },
  ]
  const mid = TOP + SIZE / 2
  const clip = useId()
  const [[x1, y1], [x2, y2]] = line(dials).map(([speed, low]) => place(speed, low))

  return (
    <Widget id="who-pays" title="Who gets the mistakes?">
      <p className="l07-tag">Invented illustration with a tiny live model. The people and numbers are made up.</p>
      <p className="l07-task">
        {added
          ? 'Its practice now includes people who use walking frames. It was tested on the same clips as before.'
          : 'A second fall alarm: a dividing line, as in lesson 03, fitted to 40 practice clips. None of them shows anyone who uses a walking frame.'}
      </p>
      <p className="l07-acc" aria-live="polite">
        On test clips it never practiced on, it is right on <b data-testid="overall">{share(all)}</b>.
      </p>

      {splitUp && (
        <table className="l07-table">
          <thead>
            <tr>
              <th scope="col">Group</th>
              <th scope="col">Falls caught</th>
              <th scope="col">False alarms</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ key, name, s }) => (
              <tr key={key} data-group={key}>
                <th scope="row">{name}</th>
                <td>
                  {s.caught} of {s.falls}
                </td>
                <td>
                  {s.falseAlarms} of {s.calm}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="btnrow l07-buttons">
        {!splitUp && (
          <button type="button" className="btn l07-next" onClick={() => setSplitUp(true)}>
            Split the results by group
          </button>
        )}
        {splitUp && !added && (
          <button type="button" className="btn l07-next" onClick={() => setAdded(true)}>
            Add walking-frame examples and train again
          </button>
        )}
        {(splitUp || added) && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setSplitUp(false)
              setAdded(false)
            }}
          >
            Start over
          </button>
        )}
      </div>

      <p className="l07-key">
        <span>
          <b className="l07-k-fall" aria-hidden="true">
            ✕
          </b>{' '}
          a fall
        </span>
        <span>
          <b aria-hidden="true">○</b> no fall
        </span>
        {splitUp && (
          <span>
            <span className="l07-k-frame" aria-hidden="true" /> walking frame
          </span>
        )}
        <span>
          <span className="l07-k-zone" aria-hidden="true" /> alarm sounds
        </span>
      </p>
      <svg
        className="l07-chart"
        viewBox={`0 0 ${LEFT + SIZE + 8} ${TOP + SIZE + 30}`}
        role="img"
        aria-label={`Test clips by how fast the body drops and how low it ends up. Right on ${all.right} of ${all.clips}.`}
      >
        <rect className="l07-plot" x={LEFT} y={TOP} width={SIZE} height={SIZE} />
        <path className="l07-area" d={zone} />
        <clipPath id={clip}>
          <rect x={LEFT} y={TOP} width={SIZE} height={SIZE} />
        </clipPath>
        <path className="l07-line" clipPath={`url("#${clip}")`} d={`M${x1} ${y1}L${x2} ${y2}`} />
        {TEST.map((c, i) => {
          const [x, y] = place(c.speed, c.low)
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              {alarms(dials, c) !== c.fall && <circle className="wrong-ring" r="12" data-wrong="" />}
              {splitUp && c.frame && <rect className="l07-frame" x="-9" y="-9" width="18" height="18" rx="3" />}
              {c.fall ? <path className="l07-fall" d="M-5 -5L5 5M5 -5L-5 5" /> : <circle className="l07-calm" r="5" />}
            </g>
          )
        })}
        <text className="l07-axis-text" x={LEFT} y={TOP + SIZE + 22}>
          slow
        </text>
        <text className="l07-axis-text" x={LEFT + SIZE / 2} y={TOP + SIZE + 22} textAnchor="middle">
          how fast the body drops →
        </text>
        <text className="l07-axis-text" x={LEFT + SIZE} y={TOP + SIZE + 22} textAnchor="end">
          fast
        </text>
        <text className="l07-axis-text" transform={`translate(20 ${mid}) rotate(-90)`} textAnchor="middle">
          how low it ends up →
        </text>
        <text className="l07-axis-text" transform={`translate(20 ${TOP + SIZE}) rotate(-90)`}>
          upright
        </text>
        <text className="l07-axis-text" transform={`translate(20 ${TOP}) rotate(-90)`} textAnchor="end">
          lying down
        </text>
      </svg>
      <p className="lab-note">A red dashed ring marks a clip the alarm gets wrong.</p>
      <p className="lab-note">
        The circles near the top left are people lying down on purpose. They move slowly and end up low, which is why a slow fall is
        hard to tell apart from them.
      </p>
    </Widget>
  )
}
