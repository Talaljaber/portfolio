import { Frame } from './parts.jsx'
import { useSteps } from './useSteps.js'

// A made-up file with made-up keys: [before, culprit, after, problem].
// Each problem is a class that VibeSafe has rules for; its second word is dropped in very small boxes.
const CODE = [
  ['import { app, db } from "./app"'],
  [''],
  ['const KEY = ', '"FAKE-0000"', '', ['hardcoded', ' secret']],
  [''],
  ['// runs in the browser'],
  ['pay(', 'env.PUBLIC_SECRET', ')', ['exposed', ' key']],
  [''],
  ['', 'app.delete', '("/user/:id",', ['no auth', ' check']],
  ['  (req) => db.remove(req.id))'],
]
const SCAN = 3000
const TIMES = [700, SCAN + 200, 3600]

export default function VibeSafe() {
  const clock = useSteps(TIMES, 2)
  const phase = ['wait', 'scan', 'done'][clock.step]
  return (
    <Frame
      clock={clock}
      name="vibe"
      data-phase={phase}
      label="A scan runs down a short sample code file and catches three problems before deploy: a hardcoded secret, an exposed key and a missing auth check."
    >
      <span className="pv-vibe-head"><span>sample.ts</span><span>vibesafe scan</span></span>
      <span className="pv-vibe-file" onPointerDown={() => clock.go(0)}>
        {CODE.map(([code, culprit, rest, find], i) => (
          <span key={i} className={`pv-vibe-row ${find ? 'pv-vibe-bad' : ''}`} style={{ '--at': `${((i + 0.5) / CODE.length) * SCAN}ms` }}>
            <i>{i + 1}</i>
            <code className={code.startsWith('//') ? 'pv-vibe-note' : ''}>{code}{culprit && <em>{culprit}</em>}{rest}</code>
            {find && <><u /><b>{find[0]}<span className="pv-more">{find[1]}</span></b></>}
          </span>
        ))}
        <span className="pv-vibe-beam" style={{ '--scan': `${SCAN}ms` }}><span /></span>
      </span>
      <span className="pv-vibe-foot">
        <span className="pv-vibe-marks"><i /><i /><i /></span>
        <span className="pv-vibe-sum">3 problems<span className="pv-more"> to fix</span></span>
        <span className="pv-vibe-gate">before deploy</span>
      </span>
    </Frame>
  )
}
