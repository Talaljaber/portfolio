// What the document head needs from the palettes: the default colours as CSS, and a small script that
// repaints a stored choice before the first frame, so the wrong palette never flashes.
import { DEFAULT_TONE, PALETTES, TONE_KEY, cssVars } from '../theme/palettes.js'

export const DEFAULT_PALETTE = PALETTES[DEFAULT_TONE]

const toCss = (palette) => Object.entries(cssVars(palette)).map(([name, value]) => `${name}:${value}`).join(';')

export const rootStyle = `:root{${toCss(DEFAULT_PALETTE)}}`

const choices = Object.fromEntries(
  Object.entries(PALETTES).map(([key, palette]) => [key, [cssVars(palette), palette.light ? 1 : 0]]),
)

export const toneScript =
  `(function(){try{var c=${JSON.stringify(choices)},k=localStorage.getItem(${JSON.stringify(TONE_KEY)}),r=document.documentElement;` +
    `if(!k||!Object.prototype.hasOwnProperty.call(c,k))return;for(var n in c[k][0])r.style.setProperty(n,c[k][0][n]);` +
    `if(c[k][1])r.dataset.light='1';else delete r.dataset.light}catch(e){}})()`
