# Talal Jaber: portfolio

The personal site of Talal Jaber, AI engineer and software engineer. React 19 and React Router (framework mode), prerendered to static HTML and hosted on Netlify. The home page scene is three.js, loaded after the text.

## Commands

```bash
npm install
npm run dev                # development server
npm run build              # static site in dist/client
npm run preview -- 4173    # serve the build the way Netlify does
npm run lint
```

## Where things are

- `src/content/`: all text and facts (projects, experience, awards, services, contact)
- `src/lib/seo.js`: titles, descriptions and structured data for every page
- `src/theme/palettes.js`: every colour, for the page and the 3D scene. Visitors switch between them in the header; `DEFAULT_TONE` is the first one shown
- `src/story/`: the home page story and its scene
- `src/routes/`, `src/components/`: pages and their parts
- `scripts/seo.mjs`: runs after the build; writes `404.html`, `sitemap.xml`, `robots.txt` and `llms.txt`

URLs have no trailing slash. When the text changes, update `LAST_UPDATED` in `src/lib/seo.js`.
