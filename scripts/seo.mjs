// Runs after `react-router build`. Turns dist/client into the exact set of files Netlify should serve:
// one flat .html file per route (so /about answers without a trailing slash), a real 404.html,
// and sitemap.xml, robots.txt and llms.txt made from the site's own content.
import { copyFileSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { achievements } from '../src/content/achievements.js'
import { experience } from '../src/content/experience.js'
import { projects } from '../src/content/projects.js'
import { siteConfig } from '../src/content/site.js'
import { LAST_UPDATED, absoluteUrl, pageInfo, routePaths } from '../src/lib/seo.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, process.env.BUILD_DIR ?? 'dist', 'client')
const file = (...parts) => join(out, ...parts)
const paths = routePaths()
// Windows can hold a new file open for a moment, hence the retries.
const remove = (path) => rmSync(path, { force: true, recursive: true, maxRetries: 10, retryDelay: 100 })

/* ------------------------------------------------------------- flat html files */

for (const path of [...paths, '/404']) {
  if (path === '/') continue
  const folder = file(path)
  copyFileSync(join(folder, 'index.html'), `${folder}.html`)
  remove(join(folder, 'index.html'))
  if (readdirSync(folder).length === 0) remove(folder)
}
remove(file('__spa-fallback.html'))
// A copy of the stylesheet left over from prerendering; no page links to it.
for (const name of readdirSync(file('assets'))) if (name.startsWith('server-build-')) remove(file('assets', name))

/* ----------------------------------------------------- refuse to ship a bad page */

for (const path of paths) {
  const html = readFileSync(path === '/' ? file('index.html') : `${file(path)}.html`, 'utf8')
  const problems = [
    !html.includes(`<link rel="canonical" href="${absoluteUrl(path)}"/>`) && 'canonical is missing or wrong',
    (html.match(/<title>/g) ?? []).length !== 1 && 'expected one <title>',
    (html.match(/<h1[\s>]/g) ?? []).length !== 1 && 'expected one <h1>',
    (html.match(/<main[\s>]/g) ?? []).length !== 1 && 'expected one <main>',
    /name="robots" content="noindex"/.test(html) && 'has noindex',
  ].filter(Boolean)
  if (problems.length) throw new Error(`${path}: ${problems.join('; ')}`)
}
if (!readFileSync(file('404.html'), 'utf8').includes('content="noindex"')) throw new Error('404.html lacks noindex')
for (const asset of [siteConfig.seo.image, siteConfig.photo.src, siteConfig.cv]) {
  if (!existsSync(file(asset))) throw new Error(`${asset} is linked but missing from public/`)
}

/* ------------------------------------------------------------------ sitemap.xml */

writeFileSync(
  file('sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${absoluteUrl(path)}</loc><lastmod>${LAST_UPDATED}</lastmod></url>`).join('\n')}
</urlset>
`,
)

/* ------------------------------------------------------------------- robots.txt */

// `*` already allows these. They are named so the choice to welcome AI search and assistants is explicit.
const AI_CRAWLERS = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'meta-externalagent',
]

writeFileSync(
  file('robots.txt'),
  `User-agent: *
Allow: /

${AI_CRAWLERS.map((agent) => `User-agent: ${agent}`).join('\n')}
Allow: /

Sitemap: ${absoluteUrl('/sitemap.xml')}
`,
)

/* --------------------------------------------------------------------- llms.txt */

const link = (path, note) => `- [${pageInfo(path).name}](${absoluteUrl(path)}): ${note}`
const sentence = (text) => (/[.!?]$/.test(text) ? text : `${text}.`)

writeFileSync(
  file('llms.txt'),
  `# Talal Jaber

> ${pageInfo('/').description}

## Roles

${experience.map((job) => `- ${job.org}, ${job.role} (${job.period}): ${sentence(job.summary ?? job.points[0])}`).join('\n')}

## Projects

${projects.map((project) => link(`/projects/${project.id}`, `${sentence(project.shortDescription)}${project.highlight ? ` ${sentence(project.highlight)}` : ''}`)).join('\n')}

## Recognition

${achievements.filter((item) => item.featured).map((item) => `- ${item.title}${item.title.includes(item.year) ? '' : ` (${item.year})`}: ${sentence(item.description)}`).join('\n')}

## Pages

${['/about', '/projects', '/awards', '/services'].map((path) => link(path, pageInfo(path).description)).join('\n')}

## Contact

- Email: ${siteConfig.contact.email}
- GitHub: ${siteConfig.socials.github}
- LinkedIn: ${siteConfig.socials.linkedin}
- CV (PDF): ${absoluteUrl(siteConfig.cv)}
`,
)

console.log(`Checked ${paths.length} pages; wrote 404.html, sitemap.xml, robots.txt and llms.txt to dist/client`)
