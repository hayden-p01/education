// Build every live course in courses.json and assemble the static site in _site/.
//   node scripts/build-site.mjs                 # base /education/ (GitHub Pages project site)
//   SITE_BASE=/ node scripts/build-site.mjs     # base / (local preview: npx serve _site)
//   SKIP_INSTALL=1 node scripts/build-site.mjs  # reuse existing node_modules
import { execSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const out = join(root, '_site')
const base = ('/' + (process.env.SITE_BASE ?? '/education/') + '/').replace(/\/+/g, '/')

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const courses = JSON.parse(readFileSync(join(root, 'courses.json'), 'utf8'))
const live = courses.filter((c) => c.status === 'live')

rmSync(out, { recursive: true, force: true })

for (const c of live) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.slug)) throw new Error(`bad slug: ${c.slug}`)
  const dir = join(root, c.slug)
  if (!existsSync(join(dir, 'package.json'))) throw new Error(`${c.slug}: no package.json`)
  const run = (cmd, env = {}) =>
    execSync(cmd, { cwd: dir, stdio: 'inherit', env: { ...process.env, ...env } })
  console.log(`\n=== ${c.slug} (base ${base}${c.slug}/)`)
  if (!process.env.SKIP_INSTALL) run('npm ci')
  run('npm run build', { VITE_BASE: `${base}${c.slug}/` })
  cpSync(join(dir, 'dist'), join(out, c.slug), { recursive: true })
}

// Landing page and site-wide 404.
for (const f of readdirSync(join(root, 'home'))) cpSync(join(root, 'home', f), join(out, f), { recursive: true })

const cards = live
  .map(
    (c) => `<a class="course-card" href="./${c.slug}/">
  <div class="course-head"><h2 class="course-title">${esc(c.title)}</h2><span class="course-status">${esc(c.status)}</span></div>
  <p class="course-tagline">${esc(c.tagline ?? '')}</p>
  <p class="course-desc">${esc(c.description ?? '')}</p>
  <ul class="course-tags">${(c.tags ?? []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
</a>`,
  )
  .join('\n')

const home = join(out, 'index.html')
const html = readFileSync(home, 'utf8')
if (!html.includes('<!--COURSES-->')) throw new Error('home/index.html is missing the <!--COURSES--> marker')
writeFileSync(home, html.replace('<!--COURSES-->', cards))

// The 404 page is served at any depth, so its links use the absolute base.
const nf = join(out, '404.html')
if (existsSync(nf) && base !== '/education/') writeFileSync(nf, readFileSync(nf, 'utf8').replaceAll('"/education/', `"${base}`))

writeFileSync(join(out, '.nojekyll'), '')
console.log(`\nSite ready in _site/ (${live.length} course${live.length === 1 ? '' : 's'}, base ${base})`)
