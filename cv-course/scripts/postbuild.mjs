// Static hosts without an SPA rewrite (GitHub Pages) need a real file for every route.
// 1. Copy index.html to 404.html (fallback when this app is hosted at a domain root).
// 2. Write one copy of index.html per route (and per old, split route), as <route>.html and <route>/index.html,
//    so deep links return 200 with or without a trailing slash. Asset URLs are absolute
//    (they include the Vite base), so the copies work at any depth.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { lessonMeta } from './lessonMeta.mjs'

const DIST = 'dist'
const index = join(DIST, 'index.html')
if (!existsSync(index)) process.exit(0)

copyFileSync(index, join(DIST, '404.html'))

// Development progress for the home page: lesson count and how many are upgraded (see scripts/lessonMeta.mjs).
const meta = lessonMeta()
writeFileSync(join(DIST, 'meta.json'), JSON.stringify(meta) + '\n')
console.log(`postbuild: meta.json, ${meta.upgraded} / ${meta.lessons} lessons upgraded`)

// Collect route paths from the content route tables and the router.
const sources = [
  ...readdirSync('src/content', { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => join('src/content', d.name, 'index.ts'))
    .filter(existsSync),
  'src/app/App.tsx',
]
const routes = new Set()
for (const file of sources) {
  const text = readFileSync(file, 'utf8')
  for (const m of text.matchAll(/\bpath[:=]\s*["'](\/[^"'*]+)["']/g)) routes.add(m[1].replace(/\/$/, ''))
}
// Old routes that were split into parts (src/content/redirects.ts): the SPA redirects them to the right part.
for (const m of readFileSync('src/content/redirects.ts', 'utf8').matchAll(/\bfrom:\s*["'](\/[^"']+)["']/g)) routes.add(m[1])
routes.delete('')

for (const route of routes) {
  const rel = route.slice(1)
  for (const target of [join(DIST, rel + '.html'), join(DIST, rel, 'index.html')]) {
    mkdirSync(dirname(target), { recursive: true })
    copyFileSync(index, target)
  }
}
console.log(`postbuild: 404.html + ${routes.size} route pages`)
