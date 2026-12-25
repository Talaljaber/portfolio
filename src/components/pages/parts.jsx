import { Link } from 'react-router'
import { siteConfig } from '../../content/site.js'

// Small pieces shared by the home sections and every inner page. Styles: src/styles/pages.css.

/** A link that leaves the site: arrow for the eye, words for a screen reader. */
export function ExternalLink({ href, className, children }) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="pg-ext" aria-hidden="true"> ↗</span>
      <span className="pg-sr"> (opens in a new tab)</span>
    </a>
  )
}

export function CvButton() {
  return <p className="pg-buttons"><a className="pg-main" href={siteConfig.cv} download>Download CV (PDF)</a></p>
}

export function PageHead({ label, title, children }) {
  return (
    <header className="pg-head">
      {label && <p className="pg-label">{label}</p>}
      <h1 className="pg-title">{title}</h1>
      {children}
    </header>
  )
}

/** One ruled section: its label on the left, its content on the right. `long` leaves it out on phones. */
export function Block({ id, label, long = false, children }) {
  return (
    <section className={long ? 'pg-block pg-long' : 'pg-block'} id={id} aria-labelledby={`${id}-label`}>
      <h2 className="pg-label" id={`${id}-label`}>{label}</h2>
      <div className="pg-block-body">{children}</div>
    </section>
  )
}

/** Project rows. The link covers the whole row. */
export function ProjectRows({ projects, headingLevel: Heading = 'h3' }) {
  return (
    <ul className="pg-rows">
      {projects.map((project) => (
        <li key={project.id} className="pg-row pg-row-link">
          <span className="pg-meta pg-long">{project.year}</span>
          <div>
            <Heading className="pg-row-title">
              <Link to={`/projects/${project.id}`}>{project.name}</Link>
            </Heading>
            <p className="pg-dim">{project.shortDescription}.</p>
          </div>
          <span className="pg-long">{project.highlight ?? project.role}</span>
        </li>
      ))}
    </ul>
  )
}

export function Tick({ items }) {
  return (
    <ul className="pg-list">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}
