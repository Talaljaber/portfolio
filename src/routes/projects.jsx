import ProjectsPage from '../components/pages/ProjectsPage.jsx'
import { pageMeta } from '../lib/seo.js'

export const meta = () => pageMeta('/projects')

export default function Projects() {
  return <ProjectsPage />
}
