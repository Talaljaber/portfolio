import { Link } from 'react-router'
import { projects } from '../../content/projects.js'
import Visual from './Visual.jsx'
import { Block, ExternalLink, PageHead, Tick } from './parts.jsx'

// Projects that have a drawing in components/visuals.
const DRAWN = new Set(['campuspulse', 'onboarding-academy', 'vibesafe', 'dinelink', 'mawa3eed', 'medmodelle', 'hydrosense', 'eltizamati'])

function Shot({ src, width, height, alt, caption, href }) {
  return (
    <figure className="pg-shot">
      <img src={src} width={width} height={height} alt={alt} loading="lazy" decoding="async" />
      <figcaption className="pg-meta">{href ? <ExternalLink href={href}>{caption}</ExternalLink> : caption}</figcaption>
    </figure>
  )
}

function projectLinks({ link, linkLabel = 'Visit the site', repo, moreLinks = [] }) {
  return [
    link && { label: linkLabel, href: link },
    repo && { label: 'Source on GitHub', href: repo },
    ...moreLinks,
  ].filter(Boolean)
}

export default function ProjectPage({ project }) {
  const { name, category, year, role, shortDescription, problem, built, stats, result, technologies, shots } = project
  const links = projectLinks(project)
  const index = projects.indexOf(project)
  const previous = projects[index - 1]
  const next = projects[index + 1]
  const drawn = DRAWN.has(project.id)

  return (
    <article className="pg">
      <PageHead title={name}>
        <p className="pg-lede">{shortDescription}.</p>
        {links.length > 0 && (
          <ul className="pg-buttons" aria-label="Project links">
            {links.map(({ label, href }) => (
              <li key={href}><ExternalLink href={href}>{label}</ExternalLink></li>
            ))}
          </ul>
        )}
      </PageHead>

      <div className={drawn ? 'pg-overview' : undefined}>
        {drawn && <Visual id={project.id} />}
        <dl className="pg-facts">
          <div><dt className="pg-meta">Role</dt><dd>{role}</dd></div>
          <div><dt className="pg-meta">When</dt><dd>{year}</dd></div>
          <div><dt className="pg-meta">Type</dt><dd>{category}</dd></div>
          {technologies.length > 0 && <div><dt className="pg-meta">Stack</dt><dd>{technologies.join(', ')}</dd></div>}
        </dl>
      </div>

      {problem && <Block id="problem" label="Problem"><p className="pg-text">{problem}</p></Block>}

      <Block id="built" label="What I built"><Tick items={built} /></Block>

      {(stats || result) && (
        <Block id="result" label="Result">
          {stats && (
            <ul className="pg-stats">
              {stats.map(({ value, label }) => (
                <li key={label}><b>{value}</b> <span>{label}</span></li>
              ))}
            </ul>
          )}
          {result?.map((text) => <p key={text} className="pg-text">{text}</p>)}
        </Block>
      )}

      {shots && (
        <Block id="screenshot" label="Screenshot">
          {shots.map((shot) => <Shot key={shot.src} {...shot} />)}
        </Block>
      )}

      <nav className="pg-pager" aria-label="More projects">
        {previous && <Link to={`/projects/${previous.id}`} className="pg-prev"><span className="pg-meta">Previous</span>{previous.name}</Link>}
        <Link to="/projects" className="pg-all"><span className="pg-meta">Back to</span>All projects</Link>
        {next && <Link to={`/projects/${next.id}`} className="pg-next"><span className="pg-meta">Next</span>{next.name}</Link>}
      </nav>
    </article>
  )
}
