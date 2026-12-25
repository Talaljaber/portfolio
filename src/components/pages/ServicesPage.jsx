import { Fragment } from 'react'
import { Link } from 'react-router'
import { getProjectById } from '../../content/projects.js'
import { services } from '../../content/services.js'
import ContactBlock from './ContactBlock.jsx'
import { PageHead } from './parts.jsx'

export default function ServicesPage() {
  return (
    <div className="pg">
      <PageHead label="Freelance services" title="What I build for clients, how long it takes and what it costs.">
        <p className="pg-lede">
          Prices and timelines are starting points in Jordanian dinar. The final scope depends on the work.
        </p>
      </PageHead>

      {services.map(({ id, title, description, startingPrice, timeline, includes, technologies, projects }) => (
        <section key={id} id={id} className="pg-block" aria-labelledby={`${id}-label`}>
          <div>
            <h2 className="pg-row-title" id={`${id}-label`}>{title}</h2>
            <p className="pg-price">{startingPrice}</p>
            <p className="pg-meta">{timeline}</p>
          </div>
          <div className="pg-block-body">
            <p className="pg-text">{description}</p>
            <dl className="pg-defs">
              <div className="pg-long"><dt>Includes</dt><dd className="pg-dim">{includes.join('. ')}.</dd></div>
              <div className="pg-long"><dt>Built with</dt><dd className="pg-dim">{technologies.join(', ')}</dd></div>
              {projects.length > 0 && (
                <div>
                  <dt>Similar work</dt>
                  <dd>
                    {projects.map((projectId, i) => (
                      <Fragment key={projectId}>
                        {i > 0 && ', '}
                        <Link to={`/projects/${projectId}`}>{getProjectById(projectId).name}</Link>
                      </Fragment>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </section>
      ))}

      <ContactBlock heading="Tell me what you need, and I’ll tell you what it takes." />
    </div>
  )
}
