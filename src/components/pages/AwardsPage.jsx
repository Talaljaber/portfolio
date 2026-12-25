import { achievements, press } from '../../content/achievements.js'
import AwardRows from './AwardRows.jsx'
import DotField from './DotField.jsx'
import { Block, ExternalLink, PageHead } from './parts.jsx'

const groups = [
  { id: 'wins', label: 'Wins and results' },
  { id: 'finals', label: 'Other finals' },
  { id: 'talks', label: 'Talks' },
]

export default function AwardsPage() {
  return (
    <div className="pg">
      <PageHead label="Awards" title="Two first places, a final in Berlin and an accepted paper.">
        <p className="pg-lede pg-long">Competitions, talks and press since 2025, with links to the projects behind them.</p>
      </PageHead>
      {groups.map(({ id, label }) => (
        <Block key={id} id={id} label={label}>
          <AwardRows items={achievements.filter((item) => item.group === id)} />
          {id === 'wins' && <DotField />}
        </Block>
      ))}
      <Block id="press" label="Press">
        <ul className="pg-rows">
          {press.map(({ id, outlet, title, href }) => (
            <li key={id} className="pg-row pg-row-role">
              <span className="pg-meta">{outlet}</span>
              <h3 className="pg-row-title"><ExternalLink href={href}>{title}</ExternalLink></h3>
            </li>
          ))}
        </ul>
      </Block>
    </div>
  )
}
