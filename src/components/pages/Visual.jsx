import ProjectVisual from '../visuals/ProjectVisual.jsx'

/** Holds the 16:10 space, so the page does not move when a picture draws itself. */
export default function Visual({ id }) {
  return <div className="pg-visual"><ProjectVisual id={id} /></div>
}
