import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { PALETTES, TONE_EVENT, storedTone } from '../theme/palettes.js'
import { exitPoint } from './exitPoint.js'
import { DEFAULT_JOURNEY, SAMPLES } from './samples.js'
import { ORDER, addJob } from './ticker.js'

const CALM = '(prefers-reduced-motion: reduce)'
const watchCalm = (notify) => {
  const query = window.matchMedia(CALM)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

const clamp = (x) => Math.min(1, Math.max(0, x))

// Fractions of one step's scroll length (--len in story.css).
const HOLD = 0.76        // the text stands still this long, see the .step rules in story.css
const FADE_IN = 0.13     // it appears while rising the last stretch to its place
const FADE_OUT = 0.1     // and is gone before the next one appears
const EARLY = 0.15       // the scene starts a step this much before its text is in place
const LEAVE = 0.3        // the end of the last step, where labels fade and the point steps out of the scene

/**
 * Starts the 3D scene behind the story and ties it, the texts and the step rail to the scroll position.
 *
 * status   'idle' until the scene runs, then 'live', or 'none' without WebGL
 * stage    the step the travelling point is in (autoplay included), -1 for none
 * chapter  the step the reader has scrolled to, -1 at the top of the page
 * left     the story is over: the scene scrolls away and the step rail is gone
 */
export function useStoryScene(rootRef, setSample) {
  const still = useSyncExternalStore(watchCalm, () => window.matchMedia(CALM).matches, () => false)
  const sceneRef = useRef(null)
  const journeyRef = useRef(DEFAULT_JOURNEY)
  const [status, setStatus] = useState('idle')
  const [stage, setStage] = useState(-1)
  const [chapter, setChapter] = useState(-1)
  const [left, setLeft] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    const pin = root.querySelector('.stage'), rail = root.querySelector('.rail'), fx = root.querySelector('.fx')
    const steps = [...root.querySelectorAll('.step')]           // the top of the page, then the six chapters
    const boxes = steps.map((el) => el.firstElementChild)
    let scene = null, dead = false
    let spans = [], end = Infinity, height = 1, cuts = null, seen = {}

    const measure = () => {
      const y = window.scrollY, head = parseFloat(getComputedStyle(boxes[0]).top)
      height = pin.offsetHeight
      const tops = steps.map((el) => el.getBoundingClientRect().top + y - head)
      end = root.getBoundingClientRect().bottom + y - height
      spans = tops.map((top, k) => [top, (tops[k + 1] ?? end) - top])
      // Stacked layout: the scene starts where the text of the current step ends.
      cuts = getComputedStyle(root).getPropertyValue('--stacked').trim() !== '1' ? null : boxes.map((box) => {
        const last = [...box.children].findLast((el) => el.offsetHeight)
        return `${Math.round(Math.min(head + last.offsetTop + last.offsetHeight + 12, height * 0.66))}px`
      })
      seen = {}
    }

    // Scroll position -> what the scene shows. null at the top, where it plays by itself.
    const getScrub = () => {
      const y = window.scrollY
      if (!spans.length) return null
      if (y >= end + height) return { hide: true }
      let i = -1
      for (let k = 1; k < spans.length; k++) if (y >= spans[k][0] - EARLY * spans[k][1]) i = k - 1
      if (i < 0) return null
      const [top, len] = spans[i + 1], last = i === spans.length - 2
      const from = top - EARLY * len, to = last ? end - LEAVE * len : top + (1 - EARLY) * len
      return { i, p: clamp((y - from) / (to - from)), leave: last ? clamp((y - to) / (end - to)) : 0 }
    }

    const set = (el, key, name, value) => { if (seen[key] !== value) { seen[key] = value; el.style.setProperty(name, value) } }

    // Moves text, rail and labels. Runs on every scroll change, before the scene draws.
    const follow = () => {
      const y = window.scrollY, at = getScrub()
      let now = -1
      spans.forEach(([top, len], k) => {
        const d = (y - top) / len, last = k === spans.length - 1
        const enter = k === 0 ? 1 : clamp((d + FADE_IN) / FADE_IN), exit = last ? 0 : clamp((d - HOLD) / FADE_OUT)
        const shown = Math.min(enter, 1 - exit)
        if (shown > 0) now = k - 1
        set(boxes[k], `text${k}`, 'opacity', shown.toFixed(2))
        if (seen[`on${k}`] !== shown > 0.5) boxes[k].classList.toggle('shown', seen[`on${k}`] = shown > 0.5)
      })
      const gone = at?.hide ? 1 : at?.leave ?? 0
      set(rail, 'rail', 'opacity', (1 - gone).toFixed(2))
      set(fx, 'fx', 'opacity', (1 - gone).toFixed(2))
      if (cuts) set(root, 'cut', '--cut', cuts[(at?.i ?? (at?.hide ? cuts.length - 2 : -1)) + 1])
      else if (seen.cut !== 0) { seen.cut = 0; root.style.removeProperty('--cut') }
      if (now >= 0 || !at) setChapter(now)
      setLeft(gone === 1)
    }

    let lastY = -1
    const page = addJob(() => {
      const moved = window.scrollY !== lastY
      if (moved) { lastY = window.scrollY; follow(); scene?.wake() }
      return moved
    }, ORDER.page)
    const onLayout = () => { measure(); lastY = -1; page.wake() }
    const onTone = (e) => scene?.setTheme(PALETTES[e.detail] ?? PALETTES[storedTone()])

    // Tabbing to something in a step that is not on screen brings that step into place first.
    const onFocus = (e) => {
      const k = steps.findIndex((el) => el.contains(e.target))
      if (k < 0 || boxes[k].classList.contains('shown')) return
      window.scrollTo({ top: k ? spans[k][0] + 0.3 * spans[k][1] : 0, behavior: 'instant' })
    }

    onLayout()
    window.addEventListener('scroll', page.wake, { passive: true })
    window.addEventListener('resize', onLayout)
    window.addEventListener(TONE_EVENT, onTone)
    root.addEventListener('focusin', onFocus)
    const observer = new ResizeObserver(onLayout)
    observer.observe(root)

    const stop = () => {
      scene?.dispose()
      scene = null
      sceneRef.current = null
      exitPoint.known = false
      setStage(-1)
    }

    const start = async () => {
      try {
        // The words fly out of the text, so their font should be in place; but never wait long for it.
        await Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 1500))])
        if (dead) return
        const { mountStory } = await import('./scene.js')
        if (dead) return
        measure()
        follow()
        scene = mountStory({
          root,
          palette: PALETTES[storedTone()],
          still,
          getScrub,
          getJourney: () => journeyRef.current,
          onSample: (i) => flushSync(() => setSample(i)),
          onStage: setStage,
          onPoint: (x, y) => { exitPoint.x = x; exitPoint.y = y; exitPoint.known = true },
          onLost: () => { stop(); setStatus('none') },
        })
        sceneRef.current = scene
        setPaused(false)
        setStatus('live')
        document.fonts.ready.then(() => { if (!dead) { onLayout(); scene?.refit() } })
      } catch (error) {
        if (dead) return
        console.warn('The 3D scene could not start; the page works without it.', error)
        setStatus('none')
      }
    }
    start()

    return () => {
      dead = true
      page.remove()
      window.removeEventListener('scroll', page.wake)
      window.removeEventListener('resize', onLayout)
      window.removeEventListener(TONE_EVENT, onTone)
      root.removeEventListener('focusin', onFocus)
      observer.disconnect()
      stop()
      setStatus('idle')
    }
  }, [rootRef, setSample, still])

  const play = useCallback((i) => {
    setPaused(false)
    // The person you pick is the one you follow down the page, unless their request gets declined on the way.
    journeyRef.current = SAMPLES[i].declined ? DEFAULT_JOURNEY : i
    if (sceneRef.current) sceneRef.current.play(i)
    else setSample(i)
  }, [setSample])

  const togglePause = useCallback(() => {
    const next = !paused
    setPaused(next)
    sceneRef.current?.setPaused(next)
  }, [paused])

  return {
    status, chapter, left, paused, play, togglePause,
    canPause: status === 'live' && !still,
    stage: status === 'live' ? stage : chapter,
  }
}
