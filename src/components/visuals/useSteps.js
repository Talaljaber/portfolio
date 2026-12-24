import { useEffect, useRef, useState } from 'react'

/**
 * The one clock each visual has: a list of steps, each held for its own time, played in a circle.
 * `still` is the step that explains the project on its own. It is what the prerendered HTML shows, what
 * reduced motion keeps, and where the loop starts, so nothing jumps when the page wakes up.
 * The clock only runs while the visual is on screen and the tab is visible.
 * `durations` must be a constant from module scope.
 */
export function useSteps(durations, still) {
  const ref = useRef(null)
  const [step, setStep] = useState(still)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    let seen = false
    const sync = () => {
      setLive(seen && !document.hidden && !calm.matches)
      if (calm.matches) setStep(still)
    }
    const observer = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      sync()
    }, { threshold: 0.3 })
    observer.observe(ref.current)
    document.addEventListener('visibilitychange', sync)
    calm.addEventListener('change', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      calm.removeEventListener('change', sync)
    }
  }, [still])

  useEffect(() => {
    if (!live) return undefined
    const timer = setTimeout(() => setStep((s) => (s + 1) % durations.length), durations[step])
    return () => clearTimeout(timer)
  }, [durations, live, step])

  // Play from a step. When the clock is stopped (reduced motion), show that turn's finished step instead.
  const go = (next, settled = still) => setStep(live ? next : settled)

  return { ref, step, live, go }
}
