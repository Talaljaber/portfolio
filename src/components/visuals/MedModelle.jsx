import { At, Dot, Frame, Lines, Signal } from './parts.jsx'
import { useSteps } from './useSteps.js'

const STAGES = ['ordered', 'packed', 'delivered']
const XS = [32, 88, 134]
const LEGS = ['M46 36H76', 'M100 36H122']
const TIMES = [1200, 1400, 1400, 3200]              // on the shelf, ordered, packed, delivered

export default function MedModelle() {
  const clock = useSteps(TIMES, 3)
  const { step } = clock
  const on = (n) => (step >= n ? 1 : 0)

  return (
    <Frame
      clock={clock}
      name="med"
      label="One sample order for a medical scrub top goes from the store to a parcel to the customer’s door, while the shop’s admin view follows it: ordered, packed, delivered."
    >
      <Lines>
        <path className="pv-line" d={`${LEGS[0]}${LEGS[1]}`} />
        <path className="pv-med-leg" data-on={on(2)} d={LEGS[0]} />
        <path className="pv-med-leg" data-on={on(3)} d={LEGS[1]} />

        <g className="pv-med-thing" data-on="1">
          <path d="M25 13L14 18L9 31L17 34.5L19.5 29V59H44.5V29L47 34.5L55 31L50 18L39 13L32 25Z" />
          <path d="M25 13Q32 16.5 39 13" />
          <path className="pv-med-stitch" d="M23 14.5L32 29.5L41 14.5M19.5 56.5H44.5M10 28.6L18 32M54 28.6L46 32" />
          <path d="M35 36H42V44H35Z" />
        </g>
        <g className="pv-med-thing" data-on={on(2)}>
          <path d="M79 30L88 25.5L97 30V42L88 46.5L79 42ZM79 30L88 34.5L97 30M88 34.5V46.5" />
          <path className="pv-med-stitch" d="M83.5 27.7L92.5 32.2V37" />
        </g>
        <g className="pv-med-thing" data-on={on(3)}>
          <path d="M125 48V33L134 25L143 33V48ZM131 48V38.5H137V48" />
          <circle className="pv-med-knob" cx="135.6" cy="43.4" r=".6" />
        </g>

        <Signal d="M42 40C46 40 46 36 47 36H76" run={step === 1} ms={900} />
        <Signal d={LEGS[1]} run={step === 2} ms={900} />

        <rect className="pv-med-admin" x="8" y="70" width="144" height="22" />
        <path className="pv-line" d="M40 70V92" />
        <path className="pv-line" d="M57 78H132" />
        <path className="pv-med-bar" d="M57 78H132" style={{ transform: `scaleX(${[0, 0, 0.5, 1][step]})` }} />
        {STAGES.map((name, i) => <Dot key={name} className={`pv-node ${on(i + 1) ? 'pv-hot' : ''}`} x={57 + i * 37.5} y="78" r="1.9" />)}
      </Lines>
      {['store', 'parcel', 'door'].map((name, i) => (
        <At key={name} x={XS[i]} y={i ? 54 : 64} className={on(i ? i + 1 : 0) ? 'pv-on' : ''}>{name}</At>
      ))}
      <At x={13} y={78} from="start" className="pv-on">admin</At>
      <At x={13} y={86} from="start">sample</At>
      {STAGES.map((name, i) => <At key={name} x={57 + i * 37.5} y={86} className={on(i + 1) ? 'pv-on' : ''}>{name}</At>)}
    </Frame>
  )
}
