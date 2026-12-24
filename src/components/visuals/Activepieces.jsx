import { useState } from 'react'

import { At, Dot, Frame, Lines, Signal } from './parts.jsx'
import { useSteps } from './useSteps.js'

// One point per integration: 55 x 14 = 770. PX repeats as the dash length in visuals.css.
const COLS = 55
const ROWS = 14
const PX = 2.618
const PY = 2.9
const LEFT = 8
const TOP = 53.4
const at = ([c, r]) => [LEFT + (c + 0.5) * PX, TOP + (r + 0.5) * PY]

// Each row is one dotted line, so 770 points cost a single path.
const FIELD = Array.from({ length: ROWS }, (_, r) => `M${at([0, r]).join(' ')}h${(COLS - 1) * PX + 0.1}`).join('')

const FLOW = 23
const AGENT = 80
const CALLS = [
  { app: 'inbox', cell: [10, 5] },
  { app: 'sheet', cell: [27, 9] },
  { app: 'chat', cell: [44, 4] },
]
const TIMES = [1100, 850, 850, 850, 3000]           // trigger, three calls, done
const wire = ([x, y]) => `M${AGENT} ${FLOW} C${AGENT} ${FLOW + 18} ${x} ${y - 22} ${x} ${y}`

export default function Activepieces() {
  const clock = useSteps(TIMES, 4)
  const { step } = clock
  const [probe, setProbe] = useState(null)          // the integration under the pointer
  const done = step === 4

  const point = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    const c = Math.floor(((event.clientX - box.left) / box.width) * COLS)
    const r = Math.floor(((event.clientY - box.top) / box.height) * ROWS)
    setProbe(c >= 0 && c < COLS && r >= 0 && r < ROWS ? [c, r] : null)
  }

  return (
    <Frame
      clock={clock}
      name="ap"
      label="A workflow: a trigger starts an AI agent, the agent calls integrations out of a field of 770, and the result goes to the next step."
    >
      <Lines>
        <path className="pv-line pv-hot" d={`M24 ${FLOW}H${AGENT}`} />
        <path className={`pv-line ${done ? 'pv-hot' : ''}`} d={`M${AGENT} ${FLOW}H136`} />
        <path className="pv-ap-dots" d={FIELD} />
        {CALLS.map(({ app, cell }, i) => {
          const p = at(cell)
          return (
            <g key={app} className="pv-ap-call" data-on={step > i ? 1 : 0}>
              <rect className="pv-ap-cut" x={p[0] - 1.5 * PX} y={p[1] - 1.5 * PY} width={3 * PX} height={3 * PY} />
              <rect className="pv-ap-cut" x={p[0] - 3.5 * PX} y={p[1] + 1.5 * PY} width={7 * PX} height={2 * PY} />
              <path className="pv-mid" d={wire(p)} />
              <Dot className="pv-ap-ring" x={p[0]} y={p[1]} r="3.1" />
              <Dot className="pv-node pv-hot" x={p[0]} y={p[1]} r="1.3" />
            </g>
          )
        })}
        {probe && (
          <g className="pv-ap-probe">
            <path className="pv-hot" d={wire(at(probe))} />
            <Dot className="pv-node pv-hot" x={at(probe)[0]} y={at(probe)[1]} r="1.5" />
          </g>
        )}
        <Signal d={`M24 ${FLOW}H${AGENT}`} run={step === 0} ms={900} />
        {CALLS.map(({ app, cell }, i) => <Signal key={app} d={wire(at(cell))} run={step === i + 1} ms={650} />)}
        <Signal d={`M${AGENT} ${FLOW}H136`} run={done} ms={700} />
        <Dot className="pv-node pv-hot" x="24" y={FLOW} r="2.4" />
        <Dot className="pv-cut pv-hot" x={AGENT} y={FLOW} r="5.2" />
        <Dot className="pv-node pv-hot" x={AGENT} y={FLOW} r="2.4" />
        <Dot className={`pv-node ${done ? 'pv-hot' : ''}`} x="136" y={FLOW} r="2.4" />
      </Lines>
      <span className="pv-ap-field" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setProbe(null)} />
      <At x={24} y={13} className="pv-on">trigger</At>
      <At x={AGENT} y={12} className="pv-on">AI agent</At>
      <At x={136} y={13} className={done ? 'pv-on' : ''}>next step</At>
      {CALLS.map(({ app, cell }, i) => {
        const [x, y] = at(cell)
        return <At key={app} x={x} y={y + 2.4 * PY} className="pv-ap-app" data-on={step > i ? 1 : 0}>{app}</At>
      })}
      <At x={8} y={37} from="start">770 integrations</At>
    </Frame>
  )
}
