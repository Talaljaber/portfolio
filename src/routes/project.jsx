import { useLocation } from 'react-router'
import NotFoundPage from '../components/pages/NotFoundPage.jsx'
import ProjectPage from '../components/pages/ProjectPage.jsx'
import { getProjectById } from '../content/projects.js'
import { pageMeta } from '../lib/seo.js'

// Reads the id from the path, so it works with one route per project as well as with a :id route.
export const meta = ({ location }) => pageMeta(location.pathname)

export default function Project() {
  const project = getProjectById(useLocation().pathname.split('/')[2])
  // The key gives every project a fresh page, including its visual.
  return project ? <ProjectPage key={project.id} project={project} /> : <NotFoundPage />
}
