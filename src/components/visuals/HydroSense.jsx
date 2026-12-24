import { At, Dot, Frame, Lines, Signal } from './parts.jsx'
import { useSteps } from './useSteps.js'

const SENSORS = [30, 80, 130]                      // where the sensors sit on the pipe
const WIDE = 38
const MID = 46
const HUB = [80, 13]
const PHASES = 3                                   // steady flow, leak starts, leak detected
const ORDER = [1, 2, 0]                            // which sensor hears the leak, turn by turn
const TIMES = ORDER.flatMap(() => [1500, 1500, 2800])

// Drawn, not measured: a low hum, and the same hum with the high, uneven burst of a leak.
function trace(sensor, leak) {
  const x0 = SENSORS[sensor] - WIDE / 2
  const points = []
  for (let i = 0; i <= 152; i++) {
    const t = i / 152
    const hum = 1.5 * Math.sin(t * 25 + sensor * 1.7) + 0.7 * Math.sin(t * 58 + sensor)
    const swell = Math.exp(-(((t - 0.58) / 0.17) ** 2))
    const burst = leak ? swell * (8.4 * Math.sin(t * 172) + 4.6 * Math.sin(t * 263 + 1)) : 0
    points.push(`${(x0 + t * WIDE).toFixed(1)} ${(MID + hum + burst).toFixed(1)}`)
  }
  return `M${points.join('L')}`
}
const HUMS = SENSORS.map((_, i) => trace(i, false))
const LEAKS = SENSORS.map((_, i) => trace(i, true))
const lead = (i) => (SENSORS[i] === HUB[0] ? `M80 28V${HUB[1]}` : `M${SENSORS[i]} 28V20Q${SENSORS[i]} 13 ${SENSORS[i] + (i ? -7 : 7)} 13H${HUB[0]}`)
const DROPS = [[0, 91, 0.9], [-2.6, 95, 0.7], [2.2, 96.4, 0.8], [0.4, 99, 0.6]]

export default function HydroSense() {
  const clock = useSteps(TIMES, 2)
  const phase = clock.step % PHASES
  const turn = Math.floor(clock.step / PHASES)
  const heard = ORDER[turn]
  const x = SENSORS[heard]

  return (
    <Frame
      clock={clock}
      name="hydro"
      label="Three acoustic sensors on a water pipe share one hub. A leak starts, its sound shows up in the nearest sensor’s signal, and it is detected. In testing, 1,326 of 1,351 leak windows were caught."
    >
      <Lines>
        {SENSORS.map((sx, i) => (
          <path key={sx} className={`pv-line ${phase === 2 && i === heard ? 'pv-alert' : ''}`} d={lead(i)} />
        ))}
        {SENSORS.map((sx, i) => {
          const leaking = phase > 0 && i === heard
          return (
            <g key={sx}>
              <path className="pv-line" d={`M${sx} 62V76`} />
              <path className="pv-hydro-hum" data-on={leaking ? 0 : 1} d={HUMS[i]} />
              {leaking && <path className="pv-hydro-leak" data-draw={phase === 1 ? 1 : 0} d={LEAKS[i]} />}
              <Dot className="pv-node" x={sx} y="76" r="1.7" />
            </g>
          )
        })}
        <path className="pv-hydro-pipe" d="M-2 78H162M-2 87H162" />
        <Signal key={turn} d="M-6 82.5H166" run={phase === 0} ms={1500} />
        <g key={`leak${turn}`} className="pv-hydro-wet" data-on={phase > 0 ? 1 : 0}>
          <path className="pv-hydro-gap" d={`M${x + 5.6} 87H${x + 8.4}`} />
          {DROPS.map(([dx, y, r], i) => (
            <Dot key={y} className="pv-node pv-alert" x={x + 7 + dx} y={y} r={r} style={{ transitionDelay: `${phase ? i * 130 : 0}ms` }} />
          ))}
        </g>
        <g className="pv-hydro-box" data-on={phase === 2 ? 1 : 0}>
          <path key={turn} d={`M${x - 8} 29H${x - 11}V63H${x - 8}M${x + 14} 29H${x + 17}V63H${x + 14}`} />
        </g>
        <Signal key={`up${turn}`} d={lead(heard)} run={phase === 2} ms={600} alert />
        <Dot className="pv-cut" x={HUB[0]} y={HUB[1]} r="4.6" />
        <Dot className={`pv-node ${phase === 2 ? 'pv-alert' : 'pv-hot'}`} x={HUB[0]} y={HUB[1]} r="2.2" />
      </Lines>
      <At x={HUB[0] + 7} y={6.5} from="start" className={phase === 2 ? 'pv-alert' : 'pv-on'}>
        {phase === 2 ? 'leak detected' : 'shared hub'}
      </At>
      <At x={80} y={82.5} className="pv-hydro-score">1,326 of 1,351 leak windows caught<span className="pv-wide"> in testing</span></At>
      {SENSORS.map((sx, i) => (
        <span key={sx}>
          <At x={sx - 3} y={69.5} from="end" className={phase === 2 && i === heard ? 'pv-alert' : ''}><span className="pv-wide">sensor </span>{i + 1}</At>
          <span
            className="pv-hydro-hit"
            style={{ left: `${(sx - 22) / 1.6}%` }}
            onPointerEnter={() => clock.go(ORDER.indexOf(i) * PHASES + 1, ORDER.indexOf(i) * PHASES + 2)}
          />
        </span>
      ))}
    </Frame>
  )
}
