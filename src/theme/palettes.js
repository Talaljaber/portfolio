// Every palette drives both the page (CSS variables) and the 3D scene, so the two can never drift apart.

export const PALETTES = {
  trace:  { name: 'Trace',  bg: '#080d14', glow: '#101b2b', ink: '#e9eef5', dim: '#8a97a8', accent: '#ffb224', alert: '#ff3d6e', cloud: '#7f9cc4', cell: '#24344d', idle: '#52617a' },
  mono:   { name: 'Mono',   bg: '#0a0a0b', glow: '#19191c', ink: '#f4f4f1', dim: '#93938f', accent: '#ffffff', alert: '#ff3b30', cloud: '#77777c', cell: '#27272b', idle: '#606065' },
  board:  { name: 'Board',  bg: '#050b08', glow: '#0c1a12', ink: '#f2efe4', dim: '#a2ad9f', accent: '#e7b95a', alert: '#ff5a4d', cloud: '#8fae98', cell: '#1c3226', idle: '#55695b' },
  plum:   { name: 'Plum',   bg: '#150a1a', glow: '#27122f', ink: '#f5edf4', dim: '#ab95ae', accent: '#ff7a45', alert: '#ff3d8b', cloud: '#b59ac6', cell: '#34203c', idle: '#6d5674' },
  paper:  { name: 'Paper',  bg: '#f2f0e9', glow: '#fcfbf7', ink: '#15171b', dim: '#5f6670', accent: '#1f45ff', alert: '#cf1f15', cloud: '#6f7683', cell: '#dcd9cf', idle: '#9a9fa8', light: true },
}

export const DEFAULT_TONE = 'mono'

export const TONE_KEY = 'tone'
export const TONE_EVENT = 'tonechange'

const channel = (hex, i) => {
  const v = parseInt(hex.slice(i, i + 2), 16) / 255
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const luminance = (hex) => 0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5)

// The palette as CSS custom properties. --line, --panel and the fonts are derived in base.css.
export function cssVars(palette) {
  return {
    '--bg': palette.bg,
    '--glow': palette.glow,
    '--ink': palette.ink,
    '--dim': palette.dim,
    '--accent': palette.accent,
    '--alert': palette.alert,
    '--on-accent': luminance(palette.accent) > 0.18 ? '#0b0c0e' : '#ffffff',
    'color-scheme': palette.light ? 'light' : 'dark',
  }
}

export function storedTone() {
  if (typeof window === 'undefined') return DEFAULT_TONE
  try {
    const key = window.localStorage.getItem(TONE_KEY)
    return Object.hasOwn(PALETTES, key) ? key : DEFAULT_TONE
  } catch {
    return DEFAULT_TONE
  }
}

// Phones colour the browser's own bar from this tag.
export function tintBrowser(palette) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palette.bg)
}

// Paint a palette onto <html>, remember it, and tell the running scene.
export function applyTone(key) {
  const palette = PALETTES[key] ?? PALETTES[DEFAULT_TONE]
  const root = document.documentElement
  Object.entries(cssVars(palette)).forEach(([name, value]) => root.style.setProperty(name, value))
  if (palette.light) root.dataset.light = '1'
  else delete root.dataset.light
  tintBrowser(palette)
  try {
    window.localStorage.setItem(TONE_KEY, key)
  } catch { /* private mode: the choice just does not persist */ }
  window.dispatchEvent(new CustomEvent(TONE_EVENT, { detail: key }))
}
