import ServicesPage from '../components/pages/ServicesPage.jsx'
import { pageMeta } from '../lib/seo.js'

export const meta = () => pageMeta('/services')

export default function Services() {
  return <ServicesPage />
}
