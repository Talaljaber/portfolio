import AwardsPage from '../components/pages/AwardsPage.jsx'
import { pageMeta } from '../lib/seo.js'

export const meta = () => pageMeta('/awards')

export default function Awards() {
  return <AwardsPage />
}
