// Serves dist/client the way Netlify does (clean URLs, the redirects in netlify.toml, a real 404 status).
// Usage: npm run preview -- 4173
import { createReadStream, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, process.env.BUILD_DIR ?? 'dist', 'client')
const port = Number(process.argv[2] ?? 4173)

const redirects = new Map(
  [...readFileSync(join(root, 'netlify.toml'), 'utf8').matchAll(/from = "([^"]+)"\s+to = "([^"]+)"/g)].map((m) => [m[1], m[2]]),
)

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json', '.pdf': 'application/pdf', '.webmanifest': 'application/manifest+json',
}

const isFile = (path) => {
  try { return statSync(path).isFile() } catch { return false }
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  let path
  try { path = normalize(decodeURIComponent(url.pathname)).replaceAll('\\', '/') } catch { path = '/404' }

  const move = (to) => { res.writeHead(301, { location: to }); res.end() }
  if (path !== '/' && path.endsWith('/')) return move(path.replace(/\/+$/, '') + url.search)
  if (redirects.has(path)) return move(redirects.get(path))

  const found = [path === '/' ? '/index.html' : path, `${path}.html`].map((p) => join(dir, p)).find(isFile)
  const file = found ?? join(dir, '404.html')
  res.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
  // A rebuild can remove a file while it is being read.
  createReadStream(file).on('error', () => res.end()).pipe(res)
}).listen(port, () => console.log(`http://localhost:${port}`))
