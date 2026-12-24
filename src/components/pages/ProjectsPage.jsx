import { getProjectCategories, projects } from '../../content/projects.js'
import { Block, PageHead, ProjectRows } from './parts.jsx'

export default function ProjectsPage() {
  return (
    <div className="pg">
      <PageHead label="Projects" title="What I’ve built, and what came of it.">
        <p className="pg-lede">{projects.length} projects: AI systems, products I founded, client work and other builds.</p>
      </PageHead>
      {getProjectCategories().map((category) => (
        <Block key={category} id={category.toLowerCase().replaceAll(' ', '-')} label={category}>
          <ProjectRows projects={projects.filter((project) => project.category === category)} />
        </Block>
      ))}
    </div>
  )
}
