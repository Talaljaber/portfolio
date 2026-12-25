import { Link } from 'react-router'
import { aboutIntro, aboutParagraphs, workingSteps } from '../../content/about.js'
import { education, experience } from '../../content/experience.js'
import { siteConfig } from '../../content/site.js'
import { languages, skillGroups } from '../../content/skills.js'
import ContactBlock from './ContactBlock.jsx'
import { Block, CvButton, ExternalLink, PageHead, Tick } from './parts.jsx'

export default function AboutPage() {
  return (
    <div className="pg">
      <PageHead label="About" title="I’m Talal Jaber, an AI and software engineer in Amman, Jordan.">
        <p className="pg-lede">{aboutIntro}</p>
        <CvButton />
        <img className="pg-photo" {...siteConfig.photo} />
      </PageHead>

      <Block id="bio" label="In short">
        <div className="pg-prose">
          {aboutParagraphs.map((text, i) => <p key={text} className={i ? 'pg-long' : undefined}>{text}</p>)}
          <p>
            In 2025 I won Falling Walls Lab Jordan and represented the country in Berlin as the youngest finalist.{' '}
            <Link to="/awards">All awards</Link>
          </p>
        </div>
      </Block>

      <Block id="how" label="How I work" long>
        <ol className="pg-rows">
          {workingSteps.map(({ title, text }) => (
            <li key={title} className="pg-row pg-row-half">
              <h3 className="pg-row-title">{title}</h3>
              <p className="pg-dim">{text}</p>
            </li>
          ))}
        </ol>
      </Block>

      <Block id="experience" label="Experience">
        <ul className="pg-rows">
          {experience.map(({ id, org, role, period, context, points, brief, link, project }) => (
            <li key={id} className="pg-row pg-row-role">
              <span className="pg-meta">{period}</span>
              <div>
                <h3 className="pg-row-title">
                  {project && <Link to={`/projects/${project}`}>{org}</Link>}
                  {link && <ExternalLink href={link}>{org}</ExternalLink>}
                  {!project && !link && org}
                </h3>
                <p className="pg-dim">{role}</p>
                {context && <p className="pg-context pg-long">{context}</p>}
                <div className="pg-long"><Tick items={points} /></div>
                <p className="pg-brief">{brief}</p>
              </div>
            </li>
          ))}
        </ul>
      </Block>

      <Block id="education" label="Education">
        <div className="pg-row pg-row-role">
          <span className="pg-meta">{education.period}</span>
          <div>
            <h3 className="pg-row-title">{education.degree}</h3>
            <p className="pg-dim">{education.institution}</p>
          </div>
        </div>
      </Block>

      <Block id="skills" label="Skills">
        <dl className="pg-defs">
          {skillGroups.map(({ id, label, text }) => (
            <div key={id}>
              <dt>{label}</dt>
              <dd className="pg-dim">{text}</dd>
            </div>
          ))}
          <div>
            <dt>Spoken languages</dt>
            <dd className="pg-dim">{languages.map(({ name, level }) => `${name} (${level})`).join(', ')}.</dd>
          </div>
        </dl>
      </Block>

      <ContactBlock />
    </div>
  )
}
