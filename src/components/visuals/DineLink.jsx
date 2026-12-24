import { At, Dot, Frame, Lines, Signal } from './parts.jsx'
import { useSteps } from './useSteps.js'

// Fifteen interviews on the left become the fifteen seats of the restaurant on the right.
const N = 15
const HUB = [80, 46]
const r1 = (v) => Math.round(v * 10) / 10
const VOICES = Array.from({ length: N }, (_, i) => {
  const r = 27 * Math.sqrt((i + 0.6) / N)
  const a = i * 2.39996
  return [r1(36 + r * Math.cos(a)), r1(46 + r * Math.sin(a))]
})
const TABLES = [[111, 29], [139, 29], [125, 46], [111, 63], [139, 63]]
const SEATS = TABLES.flatMap(([x, y], t) => [0, 1, 2].map((s) => {
  const a = (s / 3) * Math.PI * 2 + (t % 2 ? 0.5 : -0.55)
  return [r1(x + 7.6 * Math.cos(a)), r1(y + 7.6 * Math.sin(a))]
}))
const LEVEL = [1.2, 2.6, 1.8, 3.2, 1.5]                // how loud each short voice mark is
const say = ([x, y]) => `M${x} ${y}Q${r1((x + 80) / 2)} ${r1(y * 0.4 + 46 * 0.6)} ${HUB}`
const serve = ([x, y]) => (y === HUB[1] ? `M${HUB}H${x}` : `M${HUB}H96C${x > 125 ? 118 : 106} 46 ${x > 125 ? 118 : 100} ${y} ${x} ${y}`)
const TIMES = [700, 2300, 1500, 3000]               // quiet, interviews, building, open

export default function DineLink() {
  const clock = useSteps(TIMES, 3)
  const { step } = clock
  const heard = step > 0
  const built = step > 1

  return (
    <Frame
      clock={clock}
      name="dine"
      data-heard={heard ? 1 : 0}
      data-built={built ? 1 : 0}
      label="Interviews with more than 15 restaurant owners come together into one restaurant management platform."
      onPointerDown={() => clock.go(0)}
    >
      <Lines>
        {VOICES.map((v, i) => <path key={i} className="pv-dine-say" style={{ '--i': i }} d={say(v)} />)}
        {VOICES.map((v, i) => <Signal key={i} d={say(v)} run={step === 1} ms={700} delay={i * 105} />)}
        {VOICES.map(([x, y], i) => (
          <g key={i} className="pv-dine-voice" style={{ '--i': i }}>
            <Dot x={x} y={y} r={1.5} />
            <path d={[-1.6, 0, 1.6].map((dx, b) => `M${r1(x + dx)} ${r1(y - 2.7)}v${-LEVEL[(i + b) % 5]}`).join('')} />
          </g>
        ))}
        {TABLES.map((t, i) => <path key={i} className="pv-dine-serve" d={serve(t)} />)}
        {TABLES.map((t, i) => <Signal key={i} d={serve(t)} run={step === 2} ms={650} delay={i * 90} />)}
        <path className="pv-dine-room" pathLength="1" d="M98 52V79H152V13H98V40" />
        {TABLES.map(([x, y], i) => <circle key={i} className="pv-dine-table" style={{ '--i': i }} cx={x} cy={y} r="4.3" />)}
        {SEATS.map(([x, y], i) => <Dot key={i} className="pv-dine-seat" style={{ '--i': Math.floor(i / 3) }} x={x} y={y} r="1.5" />)}
        <Dot className="pv-cut" x={HUB[0]} y={HUB[1]} r="4.6" />
        <Dot className="pv-node pv-hot" x={HUB[0]} y={HUB[1]} r="2.2" />
      </Lines>
      <At x={36} y={90} className={heard ? 'pv-on' : ''}>15+<span className="pv-more"> owner</span> interviews</At>
      <At x={125} y={90} className={built ? 'pv-on' : ''}>one platform</At>
    </Frame>
  )
}
