import { Link } from 'react-router'
import { PageHead } from './parts.jsx'

export default function NotFoundPage() {
  return (
    <div className="pg pg-lost">
      <PageHead label="404" title="There is no page at this address.">
        <p className="pg-lede">It may have moved, or the link has a typo.</p>
      </PageHead>
      <ul className="pg-buttons">
        <li><Link to="/">Go to the home page</Link></li>
        <li><Link to="/projects">See all projects</Link></li>
      </ul>
    </div>
  )
}
