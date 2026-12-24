import NotFoundPage from '../components/pages/NotFoundPage.jsx'
import { pageMeta } from '../lib/seo.js'

export const meta = () => pageMeta('/404')

export default function NotFound() {
  return <NotFoundPage />
}
