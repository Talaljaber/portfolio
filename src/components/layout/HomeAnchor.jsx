import { Link, useLocation } from 'react-router'

import { scrollToElement } from '../../lib/scroll.js'

/** A link to a home page section: scrolls there on the home page, navigates there from any other page. */
export default function HomeAnchor({ section, onClick, children }) {
  const { pathname } = useLocation()

  const go = (event) => {
    onClick?.()
    if (pathname !== '/' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = document.getElementById(section)
    if (!target) return
    event.preventDefault()
    scrollToElement(target)
    window.history.replaceState(window.history.state, '', `/#${section}`)
    // Keyboard and screen-reader users continue from the section, not from the header.
    target.tabIndex = -1
    target.focus({ preventScroll: true })
  }

  return <Link to={`/#${section}`} onClick={go}>{children}</Link>
}
