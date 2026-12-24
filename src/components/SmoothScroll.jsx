import { useEffect } from 'react'
import Lenis from 'lenis'
import { registerSmoother } from '../lib/scroll.js'
import { ORDER, addJob } from '../story/ticker.js'

const CALM = '(prefers-reduced-motion: reduce)'

// Eases mouse-wheel steps. Touch, keyboard and find-in-page keep the browser's own scrolling, and Lenis follows them.
export default function SmoothScroll() {
  useEffect(() => {
    const calm = window.matchMedia(CALM)
    let lenis = null, job = null

    const stop = () => {
      registerSmoother(null)
      job?.remove()
      lenis?.destroy()
      lenis = job = null
    }
    const start = () => {
      stop()
      if (calm.matches) return
      lenis = new Lenis({ lerp: 0.12, smoothWheel: true, syncTouch: false, autoRaf: false })
      job = addJob((now) => lenis.raf(now), ORDER.scroll)
      job.wake()
      registerSmoother(lenis)
    }
    start()
    calm.addEventListener('change', start)
    return () => {
      calm.removeEventListener('change', start)
      stop()
    }
  }, [])
  return null
}
