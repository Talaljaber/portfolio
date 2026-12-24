import { Dot, Frame, Lines } from './parts.jsx'

const COLS = 15
const ROWS = 9
const px = (c) => 10 + c * 10
const py = (r) => 10 + r * 10

/** For projects without their own picture: a field of points and one path through it, steady per id. */
export default function Generic({ id }) {
  let hash = 7
  for (const char of String(id ?? '')) hash = (hash * 31 + char.codePointAt(0)) % 9973
  const path = []
  let row = 2 + (hash % 5)
  for (let c = 1; c < COLS; c += 3) {
    path.push([px(c), py(row)])
    hash = (hash * 31 + 17) % 9973
    row = Math.min(ROWS - 2, Math.max(1, row + (hash % 5) - 2))
  }
  const last = path[path.length - 1]
  return (
    <Frame name="generic" label="An abstract pattern: one path through a field of points.">
      <Lines>
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <Dot key={i} className="pv-dot" x={px(i % COLS)} y={py(Math.floor(i / COLS))} r=".5" />
        ))}
        <polyline className="pv-mid" points={path.map((p) => p.join()).join(' ')} />
        {path.map(([x, y]) => <Dot key={x} className="pv-node" x={x} y={y} r="1.1" />)}
        <Dot className="pv-node pv-hot" x={last[0]} y={last[1]} r="1.8" />
      </Lines>
    </Frame>
  )
}
