import '@fontsource-variable/geist/wght.css'
import '@fontsource-variable/geist-mono/wght.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css'
import './styles/base.css'
import './styles/pages.css'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from 'react-router'
import geistUrl from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'
import geistMonoUrl from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?url'

import SiteFooter from './components/layout/SiteFooter.jsx'
import SiteHeader from './components/layout/SiteHeader.jsx'
import SkipLink from './components/layout/SkipLink.jsx'
import SmoothScroll from './components/SmoothScroll.jsx'
import { haltSmoother } from './lib/scroll.js'
import { DEFAULT_PALETTE, rootStyle, toneScript } from './lib/tone.js'

const preloadFont = (href) => ({ rel: 'preload', as: 'font', type: 'font/woff2', href, crossOrigin: 'anonymous' })

export const links = () => [
  preloadFont(geistUrl),
  preloadFont(geistMonoUrl),
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'icon', href: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
  { rel: 'icon', href: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
  { rel: 'manifest', href: '/site.webmanifest' },
]

export function Layout({ children }) {
  return (
    // The inline script may restyle <html> before React starts, so its attributes can differ on purpose.
    <html lang="en" dir="ltr" data-light={DEFAULT_PALETTE.light ? '1' : undefined} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="author" content="Talal Jaber" />
        <meta name="theme-color" content={DEFAULT_PALETTE.bg} />
        <Meta />
        <style dangerouslySetInnerHTML={{ __html: rootStyle }} />
        <script dangerouslySetInnerHTML={{ __html: toneScript }} />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

function Frame({ children }) {
  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id="main" tabIndex={-1}>{children}</main>
      <SiteFooter />
    </>
  )
}

/** After an in-site navigation, settle the scroll position and move keyboard and screen-reader focus to the new page. */
function useAfterNavigation() {
  const { pathname, key } = useLocation()
  const previous = useRef(pathname)
  // A layout effect here runs before <ScrollRestoration> places the page, which is the order Lenis needs.
  useLayoutEffect(haltSmoother, [key])
  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])
}

export default function Root() {
  useAfterNavigation()
  return (
    <Frame>
      <SmoothScroll />
      <Outlet />
    </Frame>
  )
}

export function ErrorBoundary() {
  return (
    <Frame>
      <div className="pg">
        <header className="pg-head">
          <h1 className="pg-title">Something went wrong on this page.</h1>
          <p className="pg-lede">
            Reload it, or go back to the <Link to="/">home page</Link>.
          </p>
        </header>
      </div>
    </Frame>
  )
}
