import { At, Dot, Frame, Lines, Signal } from './parts.jsx'
import { useSteps } from './useSteps.js'

// Sample questions. The answer is drawn as lines on purpose: the picture is about where it comes from.
const ASKS = [
  { lang: 'ar', dir: 'rtl', text: 'كم يوم إجازة بطلعلي بالسنة؟', near: [0, 4, 8], cite: 4 },
  { lang: 'en', dir: 'ltr', text: 'Can I expense a standing desk?', near: [] },
]
const PHASES = 3                                  // ask, search, answer
const TIMES = ASKS.flatMap(() => [1100, 1200, 3200])

const COLS = 4
const SHEETS = Array.from({ length: 12 }, (_, i) => [94 + (i % COLS) * 14.6, 18 + Math.floor(i / COLS) * 24])
const W = 11
const H = 18
const reach = (i) => {
  const [x, y] = SHEETS[i]
  return `M76 27C86 27 84 ${y + H / 2} ${x} ${y + H / 2}`
}
const CITED = SHEETS[ASKS[0].cite]
const BACK = `M${CITED[0]} ${CITED[1] + 12.5}C88 ${CITED[1] + 12.5} 88 77 72 77`

export default function OnboardingAcademy() {
  const clock = useSteps(TIMES, 2)
  const phase = clock.step % PHASES
  const turn = Math.floor(clock.step / PHASES)
  const ask = ASKS[turn]
  const next = ((turn + 1) % ASKS.length) * PHASES
  const answered = phase === 2 && ask.cite !== undefined
  const declined = phase === 2 && ask.cite === undefined

  return (
    <Frame
      clock={clock}
      name="onb"
      label="A new employee’s question is matched to the company’s sources, and the answer cites the one it came from. A question the sources don’t cover is declined."
    >
      <Lines>
        {ask.near.map((i) => <path key={i} className="pv-onb-reach" data-on={phase > 0 ? 1 : 0} d={reach(i)} />)}
        {ask.near.map((i) => <Signal key={i} d={reach(i)} run={phase === 1} ms={700} />)}
        {ask.cite !== undefined && <path className="pv-onb-back" data-on={answered ? 1 : 0} d={BACK} />}
        <Signal d={BACK} run={answered} ms={700} />
        {SHEETS.map(([x, y], i) => {
          const near = phase > 0 && ask.near.includes(i)
          const cited = answered && i === ask.cite
          return (
            <g key={i} className="pv-onb-sheet" data-state={cited ? 'cited' : near ? 'near' : phase === 1 ? 'seen' : 'idle'} style={{ transitionDelay: phase === 1 ? `${(i % COLS) * 90}ms` : '0ms' }}>
              <rect x={x} y={y} width={W} height={H} />
              {[4, 7, 10, 13].map((dy, line) => (
                <path key={dy} className={line === 2 ? 'pv-onb-key' : ''} d={`M${x + 2} ${y + dy + 0.5}h${[7, 5.4, 7, 3.6][(line + i) % 4]}`} />
              ))}
            </g>
          )
        })}
        <Dot className="pv-node pv-hot" x="76" y="27" r="1.5" />
        <g className="pv-onb-answer" data-on={answered ? 1 : 0}>
          <path d="M72 65H10M72 71H22M60 77H30" />
          <Dot className="pv-node pv-hot" x="72" y="77" r="1.5" />
        </g>
        <path className="pv-onb-none" data-on={declined ? 1 : 0} d="M10 60.5H72" />
      </Lines>
      <At x={8} y={12} from="start">question</At>
      <At x={94} y={12} from="start">sources</At>
      <At x={CITED[0] + W / 2} y={CITED[1] - 3} className="pv-onb-id pv-on pv-more" data-on={answered ? 1 : 0}>{ASKS[0].cite + 1}</At>
      <span className={`pv-onb-ask ${phase === 0 ? 'pv-fresh' : ''}`} key={turn} lang={ask.lang} dir={ask.dir} onPointerDown={() => clock.go(next, next + 2)}>{ask.text}</span>
      <At x={8} y={54} from="start" className={phase === 2 ? 'pv-on' : ''}>
        {phase < 2 ? 'searching' : declined ? 'declined' : <><span className="pv-wide">answer, </span>cites source {ask.cite + 1}</>}
      </At>
      <span className="pv-onb-no" data-on={declined ? 1 : 0}>Not in the sources, so no answer is made up.</span>
    </Frame>
  )
}
