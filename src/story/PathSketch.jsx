// The same six steps as a flat drawing, for browsers without WebGL.
const GOLDEN = 2.39996
const round = (n) => Math.round(n * 10) / 10
const voices = Array.from({ length: 15 }, (_, i) => {
  const r = 62 * Math.sqrt((i + 0.5) / 15)
  return [round(70 + r * 0.55 * Math.cos(i * GOLDEN)), round(150 + r * Math.sin(i * GOLDEN))]
})
const columns = [3, 5, 5, 6].map((n, l) => Array.from({ length: n }, (_, j) => [400 + l * 42, 150 + (j - (n - 1) / 2) * 24]))
const edges = columns.slice(0, -1).flatMap((from, l) => from.flatMap((a) => columns[l + 1].map((b) => [...a, ...b])))
const ticks = (n, cx, r) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a)
  return `M${round(cx + x * r)} ${round(150 + y * r)}L${round(cx + x * (r + 7))} ${round(150 + y * (r + 7))}`
}).join('')
const clusters = [[900, 92], [980, 100], [888, 196], [986, 204], [940, 150], [1016, 152]]
const cloud = clusters.flatMap(([cx, cy], c) => Array.from({ length: 16 }, (_, i) => {
  const r = 5.4 * Math.sqrt(i)
  return [round(cx + r * Math.cos(i * GOLDEN + c)), round(cy + r * Math.sin(i * GOLDEN + c))]
}))

// Middle of each step in the drawing, as a fraction of its width: narrow screens zoom in on the current one.
const CENTRES = [0.12, 0.26, 0.44, 0.6, 0.73, 0.9]

export default function PathSketch({ stage }) {
  const step = (i) => ({ className: i === stage ? 'on' : undefined })
  return (
    <svg className="sketch" style={{ '--at': CENTRES[Math.max(0, stage)] }} viewBox="0 0 1050 300" fill="none" stroke="currentColor">
      <path d="M150 150H860" strokeDasharray="3 5" opacity=".5" />
      <g {...step(0)}>
        {voices.map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y}L150 150`} opacity=".4" />)}
        {voices.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="currentColor" stroke="none" />)}
        <circle cx="150" cy="150" r="5" fill="currentColor" stroke="none" />
      </g>
      <g {...step(1)}>
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${236 + k * 34} 96l22 14v92l-22 -14z`} fill="var(--bg)" />
        ))}
      </g>
      <g {...step(2)}>
        {edges.map((e) => <path key={e.join()} d={`M${e[0]} ${e[1]}L${e[2]} ${e[3]}`} opacity=".28" />)}
        {columns.flat().map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="currentColor" stroke="none" />)}
      </g>
      <g {...step(3)}>
        <circle cx="628" cy="150" r="54" /><path d={ticks(9, 628, 36)} strokeWidth="4" />
      </g>
      <g {...step(4)}>
        <circle cx="766" cy="150" r="54" /><path d={ticks(108, 766, 42)} />
      </g>
      <g {...step(5)}>
        {cloud.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" fill="currentColor" stroke="none" />)}
      </g>
    </svg>
  )
}
