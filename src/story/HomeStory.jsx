import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { siteConfig } from '../content/site.js'
import { scrollToElement } from '../lib/scroll.js'
import { CHAPTERS } from './chapters.js'
import { SAMPLES, logRows } from './samples.js'
import PathSketch from './PathSketch.jsx'
import { useStoryScene } from './useStoryScene.js'

const pad = (i) => String(i + 1).padStart(2, '0')

function Console({ sample, onPick, canPause, paused, onPause }) {
  const current = SAMPLES[sample]
  const chipsRef = useRef(null)

  // On phones the people are one row that scrolls sideways: keep the current one in view.
  useEffect(() => {
    const row = chipsRef.current, chip = row.children[sample]
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' })
  }, [sample])

  return (
    <div className="console">
      <div className="console-head">
        <span className="console-label">Example<span> request from</span><b>: {current.chip.toLowerCase()}</b></span>
        {/* out of sight until someone reaches it with the keyboard */}
        {canPause && (
          <button type="button" className="pause" onClick={onPause} aria-label={paused ? 'Play the animation' : 'Pause the animation'}>
            <svg viewBox="0 0 10 10" aria-hidden="true"><path d={paused ? 'M2 1l7 4-7 4z' : 'M2 1h2v8H2zM6 1h2v8H6z'} /></svg>
          </button>
        )}
        <div className="chips" ref={chipsRef} role="group" aria-label="Who is asking">
          {SAMPLES.map((s, i) => (
            <button key={s.chip} type="button" aria-pressed={i === sample} onClick={() => onPick(i)}>{s.chip}</button>
          ))}
        </div>
      </div>
      {/* The scene marks words and rows as it reaches them, so each request gets fresh elements. */}
      <div className="req" key={`req-${sample}`}>
        <p className="words" lang={current.lang} dir={current.dir}>
          {current.text.split(' ').flatMap((word, i) => [<span key={i}>{word}</span>, ' '])}
        </p>
        {current.gloss && <p className="gloss">{current.gloss}</p>}
      </div>
      <ol className="log" key={`log-${sample}`}>
        {logRows(current).map((row) => (
          <li key={row.key} data-state={row.state}><span>{row.label}</span> <b>{row.value}</b></li>
        ))}
      </ol>
    </div>
  )
}

function Chapter({ index, chapter: { step, title, body, stats } }) {
  const id = `step-${index + 1}`
  return (
    <section className="step" id={id} aria-labelledby={`${id}-title`}>
      <div className="step-in">
        <p className="eyebrow">{pad(index)} · {step}</p>
        <h2 id={`${id}-title`}>{title}</h2>
        <p className="body">{body}</p>
        {stats && (
          <ul className="stats">
            {stats.map(([value, what, name, to]) => (
              <li key={what}>
                <b>{value}</b> <span>{what}{name && <><i className="sep"> · </i><Link to={to}>{name}</Link></>}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default function HomeStory() {
  const rootRef = useRef(null)
  const [sample, setSample] = useState(0)
  const { status, compact, stage, chapter, left, paused, canPause, play, togglePause, seek } = useStoryScene(rootRef, setSample)

  // A plain anchor, so it works before React does. The address keeps the step without adding history entries.
  const goTo = (e, i) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    // on phones the story plays in place, so there is nowhere to scroll to
    if (compact) return seek(i)
    const id = `step-${i + 1}`
    window.history.replaceState(window.history.state, '', `#${id}`)
    scrollToElement(document.getElementById(id))
  }

  return (
    <div className="story" ref={rootRef} data-scene={status}>
      {/* The scene stays pinned behind the text while scrolling moves it along, then leaves with the page. */}
      <div className="stage" aria-hidden="true">
        <div className="gl" />
        <div className="safe">{status === 'none' && <PathSketch stage={stage} />}</div>
        <div className="fx" />
      </div>

      <div className="flow">
        <section className="step top">
          <div className="step-in">
            <h1>I turn customers’ pain into working solutions.</h1>
            <p className="lede"><b>I give you the benefit, not the feature.</b> <span>I’m Talal Jaber, an AI engineer, software engineer and founder in Amman, Jordan. Pick a person and follow their problem down the page.</span></p>
            <Console sample={sample} onPick={play} canPause={canPause} paused={paused} onPause={togglePause} />
            {/* Only where the window is tall enough; the header has the CV at every size. */}
            <div className="hint"><span>Scroll to follow it</span> <a href={siteConfig.cv} download>Download CV</a></div>
          </div>
        </section>
        {CHAPTERS.map((c, i) => <Chapter key={c.step} index={i} chapter={c} />)}
      </div>
      {/* Without scripts nothing fades the steps in and out, so they become an ordinary column. */}
      <noscript>
        <style>{'.story .step{height:auto;margin:0}.story .step .step-in{position:relative;top:0;opacity:1!important;pointer-events:auto;min-height:0;padding-block:40px}.story .flow{padding-bottom:20px}.story .rail-pin{display:none}@media (max-width:599px),(max-height:480px){.story{height:auto;min-height:0;max-height:none}.story .flow{position:relative}.story .step+.step{position:relative;bottom:auto;height:auto}.story .body{display:block}}'}</style>
      </noscript>

      <nav className="rail-pin" aria-label="Steps" inert={left}>
        <ol className="rail">
          {CHAPTERS.map((c, i) => (
            <li key={c.step} className={i === stage ? 'on' : i < stage ? 'done' : undefined}>
              <a href={`#step-${i + 1}`} onClick={(e) => goTo(e, i)} aria-current={i === (compact ? stage : chapter) ? 'step' : undefined}>
                <i>{pad(i)}</i> <b>{c.step}</b> <span>{c.rail}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  )
}
