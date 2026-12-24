import { routePaths } from './src/lib/seo.js'

// Static output only: every URL is prerendered to HTML, there is no server at runtime.
// '/404' has no route of its own, so it renders the catch-all page; scripts/seo.mjs turns it into 404.html.
export default {
  appDirectory: 'src',
  // BUILD_DIR lets two builds run side by side; Netlify and npm run preview use dist.
  buildDirectory: process.env.BUILD_DIR ?? 'dist',
  ssr: false,
  prerender: [...routePaths(), '/404'],
}
