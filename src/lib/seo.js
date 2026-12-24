// Titles, descriptions, canonicals and structured data for every URL, in one place.
// Plain JavaScript with explicit file extensions, because the build scripts import it under Node.
import { achievements } from '../content/achievements.js'
import { getProjectById, projects } from '../content/projects.js'
import { services } from '../content/services.js'
import { siteConfig } from '../content/site.js'

export const SITE_URL = siteConfig.seo.url
export const OG_IMAGE = `${SITE_URL}${siteConfig.seo.image}`
const OG_ALT = 'Talal Jaber, AI engineer and software engineer in Amman, Jordan'

// Date of the last content change. Update it when the text changes; the sitemap uses it.
export const LAST_UPDATED = '2026-12-24'

const PAGES = {
  '/': {
    name: 'Home',
    title: 'Talal Jaber: AI Engineer, Software Engineer, Founder',
    description:
      'Talal Jaber is an AI and software engineer in Amman, Jordan. Works at Activepieces, founded DineLink and VibeSafe, won Falling Walls Lab Jordan 2025.',
  },
  '/about': {
    name: 'About',
    title: 'About Talal Jaber, AI and Software Engineer in Amman',
    description:
      'Software engineer at Activepieces, founder of DineLink, Mawa3eed and VibeSafe, and Computer Engineering student at the German Jordanian University.',
  },
  '/projects': {
    name: 'Projects',
    title: 'Projects by Talal Jaber: AI Systems, Products, Client Work',
    description: `${projects.length} projects with the problem, what was built and the result, including CampusPulse, Onboarding Academy, VibeSafe, DineLink and MedModelle.`,
  },
  '/awards': {
    name: 'Awards',
    title: 'Awards, Talks and Press | Talal Jaber',
    description:
      'Talal Jaber’s awards: 1st place at Falling Walls Lab Jordan 2025 and AI Quest 2026, youngest finalist in Berlin, and 5th at the Rally Fintech Hackathon.',
  },
  '/services': {
    name: 'Services',
    title: 'Freelance Web, E-Commerce and Backend Development | Talal Jaber',
    description:
      'Web applications, online stores, restaurant systems, backends, deployment and workflow automation, with starting prices and timelines.',
  },
}

const NOT_FOUND = {
  name: 'Page not found',
  title: 'Page not found | Talal Jaber',
  description: 'This page does not exist.',
}

const sentence = (text) => (/[.!?]$/.test(text) ? text : `${text}.`)

/** The short description plus as many whole sentences of the longer one as search results can show. */
function describe(project, max = 160) {
  let text = sentence(project.shortDescription)
  for (const next of project.description.match(/[^.!?]+[.!?]+/g) ?? []) {
    if (`${text} ${next.trim()}`.length > max) break
    text = `${text} ${next.trim()}`
  }
  return text
}

function projectPage(project) {
  return {
    name: project.name,
    title: `${project.title} | Talal Jaber`,
    description: describe(project),
    project,
  }
}

function findPage(path) {
  if (Object.hasOwn(PAGES, path)) return PAGES[path]
  const project = path.startsWith('/projects/') ? getProjectById(path.slice('/projects/'.length)) : null
  return project ? projectPage(project) : null
}

/** Every indexable path. No trailing slashes anywhere except the root. */
export function routePaths() {
  return [...Object.keys(PAGES), ...projects.map((project) => `/projects/${project.id}`)]
}

export function pageInfo(path) {
  return findPage(path) ?? NOT_FOUND
}

export const absoluteUrl = (path) => `${SITE_URL}${path}`

/* ------------------------------------------------------------ structured data */

const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`
const ref = (id) => ({ '@id': id })

const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Talal Jaber',
  url: `${SITE_URL}/`,
  image: `${SITE_URL}${siteConfig.photo.src}`,
  jobTitle: ['AI Engineer', 'Software Engineer'],
  description: PAGES['/'].description,
  email: siteConfig.contact.email,
  address: { '@type': 'PostalAddress', addressLocality: 'Amman', addressCountry: 'JO' },
  worksFor: { '@type': 'Organization', name: 'Activepieces', url: 'https://www.activepieces.com' },
  affiliation: {
    '@type': 'CollegeOrUniversity',
    name: 'German Jordanian University',
    url: 'https://www.gju.edu.jo',
  },
  award: achievements
    .filter((item) => item.featured && item.id !== 'icft-2026')
    .map((item) => (item.title.includes(item.year) ? item.title : `${item.title} (${item.year})`)),
  knowsAbout: [
    'Retrieval-augmented generation',
    'LLM agents',
    'Model Context Protocol servers',
    'LLM evaluation and guardrails',
    'Arabic natural language processing',
    'Machine learning',
    'Full-stack web development',
    'Application security scanning',
  ],
  knowsLanguage: ['ar', 'en', 'de'],
  // Pages about the same person, so search engines can tell this Talal Jaber from the others.
  sameAs: [siteConfig.socials.github, siteConfig.socials.linkedin, siteConfig.socials.fallingWalls],
}

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: 'Talal Jaber',
  description: PAGES['/'].description,
  inLanguage: 'en',
  publisher: ref(PERSON_ID),
}

function projectNode(project) {
  const url = absoluteUrl(`/projects/${project.id}`)
  return {
    '@type': project.repo ? 'SoftwareSourceCode' : 'CreativeWork',
    '@id': `${url}#project`,
    name: project.name,
    description: project.shortDescription,
    url,
    creator: ref(PERSON_ID),
    keywords: project.technologies.join(', '),
    ...(project.link ? { sameAs: project.link } : {}),
    ...(project.repo ? { codeRepository: project.repo } : {}),
  }
}

/** Nodes that only some pages need, plus the WebPage subtype that fits the page. */
function pageNodes(path, page) {
  if (page.project) {
    const node = projectNode(page.project)
    return { type: 'ItemPage', main: ref(node['@id']), nodes: [node] }
  }
  if (path === '/projects') {
    const id = `${absoluteUrl(path)}#list`
    return {
      type: 'CollectionPage',
      main: ref(id),
      nodes: [
        {
          '@type': 'ItemList',
          '@id': id,
          itemListElement: projects.map((project, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: project.name,
            url: absoluteUrl(`/projects/${project.id}`),
          })),
        },
      ],
    }
  }
  if (path === '/services') {
    const id = `${absoluteUrl(path)}#services`
    return {
      type: 'WebPage',
      main: ref(id),
      nodes: [
        {
          '@type': 'ItemList',
          '@id': id,
          itemListElement: services.map((service, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'Service',
              name: service.title,
              description: service.shortDescription ?? service.description,
              provider: ref(PERSON_ID),
            },
          })),
        },
      ],
    }
  }
  return { type: path === '/' || path === '/about' ? 'ProfilePage' : 'WebPage', main: ref(PERSON_ID), nodes: [] }
}

function breadcrumbs(path, page) {
  const url = absoluteUrl(path)
  const trail = [{ name: PAGES['/'].name, path: '/' }]
  if (page.project) trail.push({ name: PAGES['/projects'].name, path: '/projects' })
  trail.push({ name: page.name, path })
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: trail.map((step, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: step.name,
      item: absoluteUrl(step.path),
    })),
  }
}

export function pageGraph(path) {
  const page = pageInfo(path)
  const url = absoluteUrl(path)
  const { type, main, nodes } = pageNodes(path, page)
  const crumbs = path === '/' ? [] : [breadcrumbs(path, page)]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      website,
      {
        '@type': type,
        '@id': `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        inLanguage: 'en',
        dateModified: LAST_UPDATED,
        isPartOf: ref(WEBSITE_ID),
        about: ref(PERSON_ID),
        mainEntity: main,
        ...(crumbs.length ? { breadcrumb: ref(crumbs[0]['@id']) } : {}),
      },
      ...crumbs,
      ...nodes,
    ],
  }
}

/* ------------------------------------------------------------- route metadata */

/**
 * React Router `meta` array for a path, with or without a trailing slash. `extra` overrides title or description.
 * Unknown paths get noindex and no canonical, so an error page never claims to be a real one.
 */
export function pageMeta(pathname, extra = {}) {
  const path = pathname.replace(/\/+$/, '') || '/'
  const found = findPage(path)
  const { title, description } = { ...(found ?? NOT_FOUND), ...extra }

  if (!found) {
    return [{ title }, { name: 'description', content: description }, { name: 'robots', content: 'noindex' }]
  }

  const url = absoluteUrl(path)
  return [
    { title },
    { name: 'description', content: description },
    { name: 'robots', content: 'index, follow, max-image-preview:large' },
    { tagName: 'link', rel: 'canonical', href: url },
    // Proves to Google Search Console who owns the site. Keep it: Google checks again from time to time.
    ...(path === '/' ? [{ name: 'google-site-verification', content: 'CYlTzPT9psIMsNrOYmLPnLD2GxmMRHIDCb5C1nTnRIw' }] : []),
    { property: 'og:type', content: path === '/' || path === '/about' ? 'profile' : 'website' },
    { property: 'og:site_name', content: 'Talal Jaber' },
    { property: 'og:locale', content: 'en_US' },
    { property: 'og:url', content: url },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: OG_IMAGE },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: OG_ALT },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: OG_IMAGE },
    { name: 'twitter:image:alt', content: OG_ALT },
    { 'script:ld+json': pageGraph(path) },
  ]
}
