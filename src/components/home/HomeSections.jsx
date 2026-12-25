import { Link } from 'react-router'
import { experience } from '../../content/experience.js'
import { topRoles } from '../../content/home.js'
import { projects } from '../../content/projects.js'
import ContactBlock from '../pages/ContactBlock.jsx'
import { ExternalLink } from '../pages/parts.jsx'
import ProjectList from './ProjectList.jsx'

const BERLIN_PITCH = 'https://youtu.be/W_XHHXGQXUU'
const LAB_NEWS = 'https://tti-jo.org/tti-empowers-innovators-at-falling-walls-lab-jordan'

/** `data-stop` marks the sections that the story's thread runs past. */
function Stop({ id, stop = id, title, children }) {
  return (
    <section id={id} data-stop={stop} className="pg-stop" aria-labelledby={`${id}-label`}>
      <h2 id={`${id}-label`} className="pg-h2">{title}</h2>
      {children}
    </section>
  )
}

function Role({ org, role, period, summary, brief, link, project }) {
  return (
    <li className="pg-role">
      <h3 className="pg-row-title">
        {project && <Link to={`/projects/${project}`}>{org}</Link>}
        {link && <ExternalLink href={link}>{org}</ExternalLink>}
        {!project && !link && org}
      </h3>
      <p className="pg-long">{summary}</p>
      <p className="pg-meta pg-long">{role}, <span className="pg-nowrap">{period}</span></p>
      <p className="pg-brief pg-meta">{role.split(',')[0]}</p>
      <p className="pg-brief pg-dim">{brief}</p>
    </li>
  )
}

/** `brief` replaces the sentence on phones; without it the title says enough. */
function Win({ place, title, brief, children }) {
  return (
    <li className="pg-win">
      <p className="pg-win-place">{place}</p>
      <div>
        <h3 className="pg-row-title">{title}</h3>
        <p className="pg-long">{children}</p>
        {brief && <p className="pg-brief pg-dim">{brief}</p>}
      </div>
    </li>
  )
}

/** What follows the 3D story. The page ground shows through, so the two read as one page. */
export default function HomeSections() {
  return (
    <div className="pg-home">
      <Stop id="projects" title="Projects">
        <p className="pg-text pg-long">I build with people who don’t write code: restaurant owners, barbers, accountants and a dentist.</p>
        <ProjectList />
        <p><Link to="/projects">All {projects.length} projects</Link></p>
      </Stop>

      <div className="pg-pair">
        <Stop id="experience" title="Experience">
          <ul className="pg-lines">
            {topRoles.map((id) => <Role key={id} {...experience.find((job) => job.id === id)} />)}
          </ul>
          <p><Link to="/about">All roles, education and skills</Link></p>
        </Stop>

        <Stop id="recognition" stop="awards" title="Awards">
          <ul className="pg-lines">
            <Win place="1st" title="Falling Walls Lab Jordan, 2025">
              First of 50+ competitors, with DineLink. <ExternalLink href={LAB_NEWS}>TTi announcement</ExternalLink>
            </Win>
            <Win place="Top 100" title="Falling Walls Global Finals, Berlin, 2025" brief="Youngest finalist, for Jordan">
              I represented Jordan as the youngest finalist, chosen from 2,750+ applicants.{' '}
              <ExternalLink href={BERLIN_PITCH}>Watch the pitch</ExternalLink>
            </Win>
            <Win place="1st" title="AI Quest 2026 “Fix My Campus!”">
              My university’s AI competition, won with <Link to="/projects/campuspulse">CampusPulse</Link>.
            </Win>
            <Win place="5th" title="Rally Fintech Hackathon, 2026">
              With <Link to="/projects/eltizamati">Eltizamati</Link>.
            </Win>
          </ul>
          <p><Link to="/awards">Finals, talks and press</Link></p>
        </Stop>
      </div>

      <Stop id="contact" title="Got a problem worth solving? Tell me about it.">
        <ContactBlock bare />
      </Stop>
    </div>
  )
}
