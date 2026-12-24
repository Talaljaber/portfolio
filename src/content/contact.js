import { siteConfig } from './site.js'

export const contactMethods = [
  { id: 'email', title: 'Email', value: siteConfig.contact.email, href: siteConfig.socials.email },
  { id: 'whatsapp', title: 'WhatsApp', value: '+962 7 9048 9125', href: siteConfig.socials.whatsapp, external: true },
  { id: 'github', title: 'GitHub', value: 'github.com/talaljaber', href: siteConfig.socials.github, external: true },
  { id: 'linkedin', title: 'LinkedIn', value: 'linkedin.com/in/talal-jaber1', href: siteConfig.socials.linkedin, external: true },
]
