// Everything is placed on one 160 x 100 grid, shared by the SVG lines and the HTML labels,
// so lines scale with the box while text keeps a readable size.

/** The 16:10 frame. One label for assistive tech; the drawing itself is hidden from it. */
export function Frame({ clock, name, label, children, ...rest }) {
  return (
    <div ref={clock?.ref} className={`pv pv-${name}`} role="img" aria-label={label} data-live={clock?.live ? 1 : 0} {...rest}>
      <div className="pv-in" aria-hidden="true">{children}</div>
    </div>
  )
}

export function Lines({ children, ...rest }) {
  return <svg className="pv-svg" viewBox="0 0 160 100" focusable="false" {...rest}>{children}</svg>
}

/** An HTML element centred on (or, with `from`, starting or ending at) a grid point. */
export function At({ x, y, from = 'mid', className = '', children, ...rest }) {
  return (
    <span className={`pv-at pv-at-${from} ${className}`} style={{ left: `${x / 1.6}%`, top: `${y}%` }} {...rest}>
      {children}
    </span>
  )
}

/** A point whose size eases off as the box grows, so it stays a point at 900px and visible at 320px. */
export function Dot({ x, y, r, className = '', ...rest }) {
  return <circle className={`pv-pt ${className}`} cx={x} cy={y} r={r} {...rest} style={{ '--r': `${r}px`, ...rest.style }} />
}

/** A point of light that runs along `d` once, each time `run` turns true. */
export function Signal({ d, run, ms = 800, delay = 0, alert = false }) {
  if (!run) return null
  const style = { animationDuration: `${ms}ms`, animationDelay: `${delay}ms` }
  return (
    <g className={alert ? 'pv-signal pv-alert' : 'pv-signal'}>
      <path className="pv-signal-tail" d={d} pathLength="1" style={style} />
      <path className="pv-signal-head" d={d} pathLength="1" style={style} />
    </g>
  )
}
