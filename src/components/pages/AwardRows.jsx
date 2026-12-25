import { Link } from 'react-router'
import { getProjectById } from '../../content/projects.js'
import { ExternalLink } from './parts.jsx'

export default function AwardRows({ items }) {
  return (
    <ul className="pg-rows">
      {items.map(({ id, year, title, description, project, link, linkLabel }) => (
        <li key={id} className="pg-row">
          <span className="pg-meta pg-long">{year}</span>
          <div>
            <h3 className="pg-row-title">{title}</h3>
            <p className="pg-dim pg-long">{description}</p>
          </div>
          {(project || link) && (
            <p className="pg-row-links">
              {project && <Link to={`/projects/${project}`}>{getProjectById(project).name}</Link>}
              {link && <ExternalLink href={link}>{linkLabel}</ExternalLink>}
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}
