import { Link } from 'react-router'

import { siteConfig } from '../../content/site.js'

const PAGES = [
  ['/projects', 'Projects'],
  ['/about', 'About'],
  ['/awards', 'Awards'],
  ['/services', 'Freelance services'],
]

const ELSEWHERE = [
  [siteConfig.socials.email, 'Email'],
  [siteConfig.socials.github, 'GitHub'],
  [siteConfig.socials.linkedin, 'LinkedIn'],
]

export default function SiteFooter() {
  return (
    <footer className="site-foot">
      <p>Talal Jaber, {siteConfig.location}</p>
      <nav aria-label="Footer">
        <ul>
          {PAGES.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
          <li><a href={siteConfig.cv} download>CV (PDF)</a></li>
          {ELSEWHERE.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}
        </ul>
      </nav>
    </footer>
  )
}
