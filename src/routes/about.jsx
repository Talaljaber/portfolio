import AboutPage from '../components/pages/AboutPage.jsx'
import { pageMeta } from '../lib/seo.js'

export const meta = () => pageMeta('/about')

export default function About() {
  return <AboutPage />
}
