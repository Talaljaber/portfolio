import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import { homeProjects } from '../../content/home.js'
import Visual from '../pages/Visual.jsx'
import { ExternalLink } from '../pages/parts.jsx'

// The same widths as the media queries for `.pg-work` in pages.css.
const WIDE = '(min-width: 900px)'
const COUNT = homeProjects.length

function subscribe(onChange) {
  const query = window.matchMedia(WIDE)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/**
 * Wide screens: one row per project, and one picture beside them for the row being pointed at or focused.
 * Phones and small tablets: the same list as a row of slides to swipe, each with its own picture.
 */
export default function ProjectList() {
  const listRef = useRef(null)
  const [active, setActive] = useState(0)
  // null until the page runs, so the prerendered text never waits for a picture
  const wide = useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => null)

  useEffect(() => {
    const list = listRef.current
    if (wide !== false) return undefined
    const onScroll = () => {
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4
      const step = list.children[1].offsetLeft - list.children[0].offsetLeft
      setActive(atEnd ? COUNT - 1 : Math.min(COUNT - 1, Math.round(list.scrollLeft / step)))
    }
    onScroll()
    list.addEventListener('scroll', onScroll, { passive: true })
    return () => list.removeEventListener('scroll', onScroll)
  }, [wide])

  const slideTo = (i) => {
    const list = listRef.current, calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollTo({ left: list.children[i].offsetLeft - list.children[0].offsetLeft, behavior: calm ? 'instant' : 'smooth' })
  }
  const pick = (i) => { if (wide) setActive(i) }

  return (
    <div className="pg-work">
      <ul ref={listRef}>
        {homeProjects.map(({ id, name, who, line, value, unit, link }, i) => (
          // pointermove, not pointerenter: scrolling past a still pointer must not change the picture
          <li key={id} className={i === active ? 'pg-work-row on' : 'pg-work-row'} onPointerMove={() => pick(i)} onFocus={() => pick(i)}>
            {/* only the slide in view and its neighbours draw */}
            <div className="pg-work-pic">{wide === false && Math.abs(i - active) < 2 && <Visual id={id} />}</div>
            <div className="pg-work-name">
              <h3 className="pg-row-title"><Link to={`/projects/${id}`}>{name}</Link></h3>
              <p className="pg-meta">{who}</p>
            </div>
            <p className="pg-work-line">{line}</p>
            {value && <p className="pg-work-value"><b>{value}</b> <span className="pg-meta">{unit}</span></p>}
            <p className="pg-work-link"><ExternalLink href={link.href}>{link.label}</ExternalLink></p>
          </li>
        ))}
      </ul>
      <div className="pg-work-steps">
        <button type="button" aria-label="Previous project" disabled={active === 0} onClick={() => slideTo(active - 1)}>←</button>
        <span className="pg-work-bar" aria-hidden="true"><i style={{ transform: `scaleX(${(active + 1) / COUNT})` }} /></span>
        <span className="pg-meta">{active + 1} / {COUNT}</span>
        <button type="button" aria-label="Next project" disabled={active === COUNT - 1} onClick={() => slideTo(active + 1)}>→</button>
      </div>
      <div className="pg-work-view">{wide && <Visual key={active} id={homeProjects[active].id} />}</div>
    </div>
  )
}
