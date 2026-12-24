import { contactMethods } from '../../content/contact.js'
import { Block, CvButton, ExternalLink } from './parts.jsx'

function ContactList() {
  return (
    <dl className="pg-contact">
      {contactMethods.map(({ id, title, value, href, external }) => (
        <div key={id}>
          <dt className="pg-meta">{title}</dt>
          <dd>{external ? <ExternalLink href={href}>{value}</ExternalLink> : <a href={href}>{value}</a>}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Ways to reach me. `bare` leaves out the section around the list, for the home page. */
export default function ContactBlock({ heading, bare = false }) {
  if (bare) return <><CvButton /><ContactList /></>
  return (
    <Block id="contact" label="Contact">
      {heading && <p className="pg-h2">{heading}</p>}
      <ContactList />
    </Block>
  )
}
