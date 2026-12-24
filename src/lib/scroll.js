// One place that moves the page, whether or not smooth scrolling (Lenis) is running.
let smoother = null

/** SmoothScroll.jsx passes its Lenis instance here when it starts, and null when it stops. */
export function registerSmoother(lenis) {
  smoother = lenis
}

/** Smoothly bring an element to the top of the window; jumps when the visitor prefers less motion. */
export function scrollToElement(element) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (smoother) smoother.scrollTo(element, { immediate: calm, force: true })
  else element.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
}

/** End any scroll still in flight, so it cannot pull the next page towards the old target. */
export function haltSmoother() {
  smoother?.reset()
}
