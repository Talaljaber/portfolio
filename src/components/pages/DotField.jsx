const LABEL = '2,750 dots, one for each applicant. The 100 finalists are highlighted, and one of them is ringed.'

/** 2,750 dots on a 10-unit grid: 2,650 dim ones as a pattern, 100 highlighted ones drawn on top, and me. */
function Dots({ name, columns, rows, dim, finalist, me }) {
  const pattern = `pg-dot-${name}`
  const [x, y] = finalist(me)
  return (
    <svg className={`pg-dots-${name}`} viewBox={`0 0 ${columns * 10} ${rows * 10}`} role="img" aria-label={LABEL}>
      <defs>
        <pattern id={pattern} width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.7" /></pattern>
      </defs>
      <rect width={dim[0]} height={dim[1]} fill={`url(#${pattern})`} />
      <g className="pg-dots-top">
        {Array.from({ length: 100 }, (_, i) => {
          const [cx, cy] = finalist(i)
          return <circle key={i} cx={cx} cy={cy} r="2.8" />
        })}
      </g>
      <circle className="pg-dots-ring" cx={x} cy={y} r="13" />
      <circle className="pg-dots-me" cx={x} cy={y} r="6" />
    </svg>
  )
}

/** The applicants of Falling Walls 2025. Wide: the finalists are the last 4 of 110 columns. Narrow: the last 2 of 55 rows. */
export default function DotField() {
  return (
    <figure className="pg-dots">
      <Dots name="wide" columns={110} rows={25} dim={[1060, 250]} me={49} finalist={(i) => [1065 + 10 * (i % 4), 5 + 10 * Math.floor(i / 4)]} />
      <Dots name="narrow" columns={50} rows={55} dim={[500, 530]} me={36} finalist={(i) => [5 + 10 * (i % 50), 535 + 10 * Math.floor(i / 50)]} />
      <figcaption className="pg-meta">Falling Walls 2025: each dot is an applicant. The highlighted ones reached Berlin, and the ringed one is me.</figcaption>
    </figure>
  )
}
