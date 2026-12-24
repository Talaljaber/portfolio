import { index, route } from '@react-router/dev/routes'

import { projects } from './content/projects.js'

export default [
  index('routes/home.jsx'),
  route('about', 'routes/about.jsx'),
  route('projects', 'routes/projects.jsx'),
  // One route per real project, so an unknown /projects/... address falls through to the 404 page.
  ...projects.map(({ id }) => route(`projects/${id}`, 'routes/project.jsx', { id: `project-${id}` })),
  route('awards', 'routes/awards.jsx'),
  route('services', 'routes/services.jsx'),
  route('*', 'routes/not-found.jsx'),
]
