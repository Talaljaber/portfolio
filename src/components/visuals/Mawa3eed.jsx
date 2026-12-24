import { useState } from 'react'

import { At, Frame, Lines, Signal } from './parts.jsx'
import { useSteps } from './useSteps.js'

// Four rows for the four pilot salons. The day itself is a sample: [start hour, hours].
const DAY = [
  [[10.5, 1], [11.5, 1], [13, 0.5], [13.5, 1], [16, 0.5], [16.5, 1]],
  [[10, 1], [11, 0.5], [12, 1], [13.5, 1], [14.5, 0.5], [16, 1], [17, 1]],
  [[10, 0.5], [10.5, 1], [12, 0.5], [12.5, 1], [14, 1], [15.5, 1], [17, 0.5]],
  [[10.5, 0.5], [11, 1], [12.5, 1], [14.5, 1], [15.5, 0.5], [16.5, 1.5]],
]
const FREE = [
  [[12.5, 0.5], [17.5, 0.5]],
  [[11.5, 0.5], [15, 1]],
  [[11.5, 0.5], [15, 0.5], [17.5, 0.5]],
  [[10, 0.5], [12, 0.5], [16, 0.5]],
]
const LAST = [0, 14.5, 1.5]                         // the booking that lands while you watch: row, start, hours
const OPEN = 10
const HOUR = 16.4
const X0 = 20
const rowY = (r) => 27 + r * 16
const TALL = 12.4
const hx = (h) => X0 + (h - OPEN) * HOUR
const box = (row, [start, hours]) => ({
  left: `${hx(start) / 1.6}%`, top: `${rowY(row)}%`, width: `${(hours * HOUR - 1) / 1.6}%`, height: `${TALL}%`,
})
const TIMES = [700, 2600, 900, 3600]                // empty, filling, one more comes in, full
const land = hx(LAST[1]) + (LAST[2] * HOUR - 1) / 2
const FALL = `M${land} 4V${rowY(LAST[0]) + TALL / 2}`

export default function Mawa3eed() {
  const clock = useSteps(TIMES, 3)
  const { step } = clock
  const [mine, setMine] = useState([])              // free slots the visitor has booked

  return (
    <Frame
      clock={clock}
      name="maw"
      data-full={step > 0 ? 1 : 0}
      label="A sample day at four barbershops: the hours fill up with bookings, and one more lands in a free slot."
    >
      <Lines>
        {[0, 2, 4, 6, 8].map((h) => <path key={h} className="pv-line" d={`M${hx(OPEN + h) - 0.5} 23V88`} />)}
        <path className="pv-maw-fall" data-on={step > 1 ? 1 : 0} d={`M${land} 4V${rowY(LAST[0])}`} />
      </Lines>
      <span className="pv-maw-pole" data-turn={step === 1 || step === 2 ? 1 : 0}><span /></span>
      {DAY.flatMap((row, r) => row.map((slot, i) => (
        <span key={`${r}-${slot[0]}`} className="pv-maw-slot" style={{ ...box(r, slot), '--i': (i * 5 + r * 3) % 11 }} />
      )))}
      {FREE.flatMap((row, r) => row.map((slot) => {
        const key = `${r}-${slot[0]}`
        return (
          <span
            key={key}
            className="pv-maw-free"
            data-on={mine.includes(key) ? 1 : 0}
            style={box(r, slot)}
            onPointerEnter={() => setMine((list) => (list.includes(key) ? list : [...list, key]))}
          />
        )
      }))}
      <span className="pv-maw-last" data-on={step === 3 ? 1 : 0} style={box(LAST[0], LAST.slice(1))}>
        <span lang="ar" dir="rtl">محجوز</span>
      </span>
      <Lines><Signal d={FALL} run={step === 2} ms={850} /></Lines>
      {[10, 12, 14, 16, 18].map((h) => <At key={h} x={hx(h) - 0.5} y={93}>{h}<span className="pv-wide">:00</span></At>)}
      {DAY.map((_, r) => <At key={r} x={15.5} y={rowY(r) + TALL / 2}>{r + 1}</At>)}
      <At x={8} y={11} from="start" className="pv-on">4 salons, one sample day</At>
      <At x={land + 4} y={11} from="start" className={`pv-maw-new ${step > 1 ? 'pv-on' : ''}`}>booked</At>
    </Frame>
  )
}
