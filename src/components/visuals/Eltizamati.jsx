import { Frame, Lines } from './parts.jsx'
import { useSteps } from './useSteps.js'

// Each debt pays on its own rhythm. Positions are a sample, in grid units along the time axis.
const DEBTS = [
  { en: 'Loan', ar: 'قرض', y: 21, days: [20, 44, 68, 92, 116, 140] },
  { en: 'Murabaha', ar: 'مرابحة', y: 39, days: [30, 56, 82, 108, 134] },
  { en: 'Credit card', ar: 'بطاقة ائتمان', y: 57, days: [37, 75, 100, 124, 147] },
]
const ONE = 82
const NEXT = 20
// Merge in English, turn into Arabic, come apart, and turn back: the cycle closes without a reset.
const STEPS = [
  { ar: false, merged: false },
  { ar: false, merged: true },
  { ar: true, merged: true },
  { ar: true, merged: false },
  { ar: true, merged: true },
  { ar: false, merged: true },
]
const TIMES = [1500, 3000, 2600, 1500, 2600, 1600]

function Mark({ kind }) {
  if (kind === 0) return <circle r="2.1" />
  if (kind === 1) return <path d="M0-2.7L2.7 0L0 2.7L-2.7 0Z" />
  return <circle className="pv-elt-hollow" r="1.75" />
}

export default function Eltizamati() {
  const clock = useSteps(TIMES, 1)
  const { ar, merged } = STEPS[clock.step]
  const x = (day) => (ar ? 160 - day : day)       // in Arabic, time runs from right to left

  const label = (en, arabic) => (
    <>
      <span className="pv-elt-word" data-on={ar ? 0 : 1}>{en}</span>
      <span className="pv-elt-word pv-elt-ar" data-on={ar ? 1 : 0} lang="ar" dir="rtl">{arabic}</span>
    </>
  )

  return (
    <Frame
      clock={clock}
      name="elt"
      data-merged={merged ? 1 : 0}
      label="Payments for a loan, a Murabaha financing and a credit card, each on its own schedule, drop onto one clear timeline. The app works in Arabic and English, so the picture turns to read right to left."
      onPointerDown={() => clock.go((clock.step + 1) % STEPS.length, ar ? 1 : 2)}
    >
      <Lines>
        <path className="pv-elt-one" d={`M10 ${ONE}H150`} />
        {DEBTS.map(({ en, y, days }, kind) => (
          <g key={en}>
            <path className="pv-line" d={`M10 ${y}H150`} />
            {days.map((day) => (
              <g key={day} className="pv-elt-move" style={{ transform: `translate(${x(day)}px, ${y}px)` }}>
                <path className="pv-elt-drop" d={`M0 0V${ONE - y}`} />
                <g className="pv-elt-ghost"><Mark kind={kind} /></g>
              </g>
            ))}
            {days.map((day) => (
              <g
                key={day}
                className={`pv-elt-move pv-elt-mark ${day === NEXT ? 'pv-elt-next' : ''}`}
                style={{ transform: `translate(${x(day)}px, ${merged ? ONE : y}px)`, transitionDelay: `${day * 3}ms` }}
              >
                <Mark kind={kind} />
              </g>
            ))}
          </g>
        ))}
        <g className="pv-elt-move pv-elt-flag" style={{ transform: `translate(${x(NEXT)}px, ${ONE}px)` }}>
          <circle r="4.6" />
        </g>
      </Lines>
      {DEBTS.map(({ en, ar: arabic, y }) => (
        <span key={en} className="pv-elt-label" style={{ top: `${y - 6.5}%` }}>{label(en, arabic)}</span>
      ))}
      <span className="pv-elt-label pv-elt-total" style={{ top: `${ONE + 10.5}%` }}>
        {label('next payment', 'الدفعة القادمة')}
      </span>
      <span className="pv-elt-label pv-elt-total pv-elt-far" style={{ top: `${ONE + 10.5}%` }}>
        {label('one timeline', 'جدول واحد')}
      </span>
    </Frame>
  )
}
