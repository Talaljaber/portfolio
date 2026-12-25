import { useRef } from 'react'
import { Link } from 'react-router'

import { siteConfig } from '../../content/site.js'
import ToneSwitcher from '../ToneSwitcher.jsx'
import HomeAnchor from './HomeAnchor.jsx'

const SECTIONS = [
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['recognition', 'Awards'],
  ['contact', 'Contact'],
]

const PAGES = [
  ['/about', 'About me'],
  ['/services', 'Freelance services'],
]

export default function SiteHeader() {
  const menu = useRef(null)
  // One list for every size: base.css shows it in the bar, or as a pop-up panel on phones.
  const close = () => {
    if (menu.current?.matches(':popover-open')) menu.current.hidePopover()
  }

  return (
    <header className="bar">
      <Link className="brand" to="/">
        <b>Talal Jaber</b>
        <span>AI engineer · software engineer · founder</span>
      </Link>
      <button className="menu-button" type="button" popoverTarget="site-nav">Menu</button>
      <nav className="site-nav" id="site-nav" popover="auto" aria-label="Main" ref={menu}>
        <ul>
          {SECTIONS.map(([section, label]) => (
            <li key={section}><HomeAnchor section={section} onClick={close}>{label}</HomeAnchor></li>
          ))}
          {/* the bar has no room for these; the phone panel does */}
          {PAGES.map(([to, label]) => (
            <li key={to} className="menu-only"><Link to={to} onClick={close}>{label}</Link></li>
          ))}
        </ul>
        <ToneSwitcher />
      </nav>
      <a className="cv-button" href={siteConfig.cv} download aria-label="Download CV (PDF)">CV</a>
    </header>
  )
}
