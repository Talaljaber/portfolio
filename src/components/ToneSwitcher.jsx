import { useEffect, useState } from 'react'
import { DEFAULT_TONE, PALETTES, applyTone, storedTone, tintBrowser } from '../theme/palettes.js'
import '../styles/tones.css'

// Visitors pick the colours of the whole site, 3D scene included. The choice is remembered.
export default function ToneSwitcher() {
  const [tone, setTone] = useState(DEFAULT_TONE)
  // The prerendered page cannot know the stored choice, so it is read after hydration.
  useEffect(() => {
    const stored = storedTone()
    setTone(stored)
    tintBrowser(PALETTES[stored])
  }, [])

  const pick = (key) => {
    applyTone(key)
    setTone(key)
  }

  const keys = Object.keys(PALETTES)
  const { name, bg, accent } = PALETTES[tone]

  return (
    <>
      {/* phones have room for one swatch: each tap moves to the next palette */}
      <button
        type="button" className="tone-next" style={{ '--a': bg, '--b': accent }} aria-label={`Colours: ${name}. Next palette`}
        onClick={() => pick(keys[(keys.indexOf(tone) + 1) % keys.length])}
      />
      <Swatches tone={tone} onPick={pick} />
    </>
  )
}

function Swatches({ tone, onPick }) {
  return (
    <fieldset className="tones">
      <legend>Colours</legend>
      {Object.entries(PALETTES).map(([key, { name, bg, accent }]) => (
        <label key={key} title={name} style={{ '--a': bg, '--b': accent }}>
          <input type="radio" name="tone" value={key} checked={key === tone} onChange={() => onPick(key)} aria-label={name} />
        </label>
      ))}
    </fieldset>
  )
}
