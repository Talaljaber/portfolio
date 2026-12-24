import { useEffect, useRef } from 'react'
import { exitPoint } from './exitPoint.js'
import { ORDER, addJob } from './ticker.js'

const clamp = (x) => Math.min(1, Math.max(0, x))
const CURVE_STEPS = 40

/**
 * The travelling point after it leaves the 3D scene: a line that curves from the scene into the left gutter and
 * runs down to the last section, lighting a node at every `[data-stop]` heading. The gutter holds no text.
 * Headings side by side share one node.
 * It also sets `data-reached` on each stop the point has passed. Must sit next to `.story` in a positioned parent.
 */
export default function Thread() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current, home = el.parentElement
    const story = home.querySelector('.story'), pin = story.querySelector('.stage'), safe = story.querySelector('.safe')
    const svg = el.querySelector('svg'), [track, drawn] = svg.querySelectorAll('path')
    const lane = el.querySelector('.thread-lane'), fill = lane.firstElementChild
    const dot = el.querySelector('.thread-dot'), nodes = el.querySelector('.thread-nodes')
    let stops = [], g = null, exit = null, table = null, lastY = -1

    // Geometry in pixels from the top of `home`. `release` is the scroll position at which the scene lets go of the window.
    const measure = () => {
      const top = home.getBoundingClientRect().top + window.scrollY
      const height = pin.offsetHeight, storyEnd = story.offsetTop + story.offsetHeight
      stops = [...home.querySelectorAll('[data-stop]')].map((section) => {
        const heading = section.querySelector('h1, h2, h3') ?? section
        const box = heading.getBoundingClientRect()
        return { section, left: box.left, y: box.top + window.scrollY - top + Math.min(box.height, 24) / 2 }
      }).sort((a, b) => a.y - b.y || a.left - b.left)
      if (!stops.length) { g = null; el.hidden = true; return }
      el.hidden = false
      const gutter = Math.max(8, Math.min(...stops.map((stop) => stop.left))), end = stops.at(-1).y
      const sceneTop = storyEnd - height
      g = {
        top, height, sceneTop, end,
        release: sceneTop + top,
        max: document.documentElement.scrollHeight - window.innerHeight,
        x: gutter > 30 ? Math.round(gutter * 0.42) : 6,
        bend: sceneTop + height * 0.8,
        joint: Math.max(sceneTop + height * 0.8 + 40, stops[0].y - 30),
      }
      const rows = []
      stops.forEach((stop) => {
        const row = rows.at(-1)
        if (row && stop.y - row.y < 40) row.left = Math.min(row.left, stop.left)
        else rows.push({ y: stop.y, left: stop.left })
        stop.row = rows.length - 1
      })
      nodes.replaceChildren(...rows.map(({ y, left }) => {
        const node = document.createElement('i')
        node.style.transform = `translate(${g.x}px, ${y}px)`
        node.style.setProperty('--reach', `${Math.max(0, left - g.x - 12)}px`)
        return node
      }))
      lane.style.transform = `translate(${g.x}px, ${g.joint}px)`
      lane.style.height = `${end - g.joint}px`
      exit = null
      lastY = -1
    }

    // Down from the exit point, then across to the gutter below the scene's text.
    const bendFrom = (x, y) => {
      const bend = Math.max(g.bend, y + 20), mid = (bend + g.joint) / 2
      table = [[y, x, 0], [bend, x, bend - y]]
      for (let i = 1; i <= CURVE_STEPS; i++) {
        const t = i / CURVE_STEPS, u = 1 - t
        const bx = (u * u * u + 3 * u * u * t) * x + (3 * u * t * t + t * t * t) * g.x
        const by = u * u * u * bend + 3 * u * u * t * mid + 3 * u * t * t * mid + t * t * t * g.joint
        const [py, px, pl] = table.at(-1)
        table.push([by, bx, pl + Math.hypot(bx - px, by - py)])
      }
      const d = `M${x} ${y - g.sceneTop}V${bend - g.sceneTop}C${x} ${mid - g.sceneTop} ${g.x} ${mid - g.sceneTop} ${g.x} ${g.joint - g.sceneTop}`
      const length = table.at(-1)[2]
      track.setAttribute('d', d)
      drawn.setAttribute('d', d)
      drawn.setAttribute('stroke-dasharray', `${length} ${length}`)
      svg.style.transform = `translateY(${g.sceneTop}px)`
      svg.style.height = `${g.joint - g.sceneTop}px`
      return length
    }

    const draw = () => {
      if (!g) return false
      const y = window.scrollY
      const inScene = y < g.release + g.height && y > g.release - g.height
      if (y === lastY && !inScene) return false
      lastY = y

      // Until the scene has been here, or without WebGL, assume where the last step is drawn.
      const beside = safe.offsetLeft > pin.offsetWidth * 0.15
      const x = exitPoint.known ? exitPoint.x : safe.offsetLeft + safe.offsetWidth * (beside ? 0.9 : 0.5)
      const ey = g.sceneTop + (exitPoint.known ? exitPoint.y : safe.offsetTop + safe.offsetHeight / 2)
      if (!exit || Math.abs(exit.x - x) + Math.abs(exit.y - ey) > 0.3) exit = { x, y: ey, length: bendFrom(x, ey) }

      // The point starts where the scene left it on screen and reaches the last stop at the bottom of the page.
      const u = clamp((y - g.release) / Math.max(1, g.max - g.release))
      const from = exit.y - g.sceneTop, to = g.end + g.top - g.max
      const at = Math.min(g.end, Math.max(exit.y, y - g.top + from + (to - from) * u))
      let px = g.x, length = exit.length
      if (at < g.joint) {
        let i = 1
        while (i < table.length - 1 && table[i][0] < at) i++
        const [y0, x0, l0] = table[i - 1], [y1, x1, l1] = table[i], f = clamp((at - y0) / (y1 - y0 || 1))
        px = x0 + (x1 - x0) * f
        length = l0 + (l1 - l0) * f
      }
      drawn.setAttribute('stroke-dashoffset', (exit.length - length).toFixed(1))
      fill.style.transform = `scaleY(${clamp((at - g.joint) / (g.end - g.joint)).toFixed(4)})`
      dot.style.transform = `translate(${px.toFixed(1)}px, ${at.toFixed(1)}px)`
      // While the scene is still pinned the exit point stays glued to it; the labels fade out as the thread fades in.
      const ahead = Math.max(0, g.release - y)
      el.style.transform = ahead ? `translateY(${-ahead}px)` : ''
      el.style.opacity = clamp(1 - ahead / (g.height * 0.2)).toFixed(2)
      stops.forEach((stop, i) => {
        const reached = at >= stop.y - 1
        if (stop.reached === reached) return
        stop.reached = reached
        if (stops[i - 1]?.row !== stop.row) nodes.children[stop.row].classList.toggle('on', reached)
        stop.section.toggleAttribute('data-reached', reached)
      })
      return true
    }

    const job = addJob(draw, ORDER.thread)
    const onLayout = () => { measure(); job.wake() }
    onLayout()
    window.addEventListener('scroll', job.wake, { passive: true })
    window.addEventListener('resize', onLayout)
    const observer = new ResizeObserver(onLayout)
    observer.observe(home)
    return () => {
      job.remove()
      window.removeEventListener('scroll', job.wake)
      window.removeEventListener('resize', onLayout)
      observer.disconnect()
      stops.forEach(({ section }) => section.removeAttribute('data-reached'))
    }
  }, [])

  return (
    <div className="thread" ref={ref} aria-hidden="true">
      <svg><path className="thread-track" /><path className="thread-drawn" /></svg>
      <div className="thread-lane"><div /></div>
      <div className="thread-nodes" />
      <div className="thread-dot" />
    </div>
  )
}
