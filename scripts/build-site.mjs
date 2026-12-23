// Build every live course in courses.json and assemble the static site in _site/.
//   node scripts/build-site.mjs                 # base /education/ (GitHub Pages project site)
//   SITE_BASE=/ node scripts/build-site.mjs     # base / (local preview: npx serve _site)
//   SKIP_INSTALL=1 node scripts/build-site.mjs  # reuse existing node_modules
//   SKIP_COURSES=1 node scripts/build-site.mjs  # assemble the landing page only (no course builds)
// Only "live" courses are built. "draft" and "planned" entries appear on the landing page as cards without links.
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
const STATUSES = { live: 'Live', draft: 'In progress', planned: 'Not developed yet' }
const STAGES = {
  foundations: ['Foundations', 'Math. Take these side by side.'],
  core: ['Core', ''],
  applications: ['Applications', ''],
  capstone: ['Capstone', ''],
  systems: ['Systems track', 'Needs only programming. Start any time. Pays off most alongside ML and deep learning and computer vision.'],
}
const ids = new Set(courses.map((c) => c.slug))
if (ids.size !== courses.length) throw new Error('courses.json: duplicate slug')
for (const c of courses) {
  if (!STATUSES[c.status]) throw new Error(`${c.slug}: bad status ${c.status}`)
  if (!STAGES[c.stage]) throw new Error(`${c.slug}: bad stage ${c.stage}`)
  for (const r of [...(c.requires ?? []), ...(c.recommends ?? [])])
    if (!ids.has(r)) throw new Error(`${c.slug}: unknown prerequisite ${r}`)
  if (c.beginner && !(c.beginner.title && c.beginner.blurb && Number.isInteger(c.beginner.lessons) && c.beginner.lessons > 0))
    throw new Error(`${c.slug}: beginner needs a title, a blurb and a lesson count`)
}

rmSync(out, { recursive: true, force: true })

for (const c of process.env.SKIP_COURSES ? [] : live) {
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

// Development progress: each live course writes dist/meta.json at build time ({ lessons, upgraded, upgradedRoutes }).
// A course without a valid meta.json simply shows nothing.
const metaOf = {}
for (const c of live) {
  try {
    const m = JSON.parse(readFileSync(join(out, c.slug, 'meta.json'), 'utf8'))
    if (Number.isInteger(m.lessons) && Number.isInteger(m.upgraded) && m.lessons > 0 && m.upgraded >= 0 && m.upgraded <= m.lessons) metaOf[c.slug] = m
  } catch {}
}

// A live course whose only lessons so far are its beginner track: linked, but not shown as finished.
const onlyBeginner = (c) => c.status === 'live' && c.beginner?.only === true
const statusOf = (c) => (onlyBeginner(c) ? ['draft', 'Beginner track only'] : [c.status, STATUSES[c.status]])

const titleOf = Object.fromEntries(courses.map((c) => [c.slug, c.title]))
const node = (c) => {
  const m = c.map ?? {}
  const style = [m.row && `--row:${m.row}`, m.col && `--col:${m.col}`, m.span && `--span:${m.span}`].filter(Boolean).join(';')
  const needs = [
    (c.requires ?? []).length ? `Needs: ${c.requires.map((r) => esc(titleOf[r])).join(', ')}.` : '',
    (c.recommends ?? []).length ? `Helps: ${c.recommends.map((r) => esc(titleOf[r])).join(', ')}.` : '',
  ].filter(Boolean)
  const meta = c.status === 'live' ? metaOf[c.slug] : undefined
  const upgrade = meta
    ? `<p class="upgrade" title="Lessons rebuilt in the new format: runnable code, named intuitions, key ideas"><span class="upgrade-label" aria-hidden="true">Upgraded ${meta.upgraded} / ${meta.lessons}</span><span class="upgrade-bar" aria-hidden="true"><i style="width:${((meta.upgraded / meta.lessons) * 100).toFixed(1)}%"></i></span><span class="sr">${meta.upgraded} of ${meta.lessons} lessons upgraded to the new format: runnable code, named intuitions, key ideas.</span></p>`
    : ''
  const inner = `${c.slug === 'linear-algebra' ? '<span class="start">Start here</span>' : ''}
    <div class="card-top"><h4 class="title">${esc(c.title)}</h4></div>
    <p class="blurb">${esc(c.blurb ?? c.tagline ?? '')}</p>
    ${needs.length ? `<p class="needs">${needs.join(' ')}</p>` : ''}
    <div class="card-foot"><span class="badge badge-${statusOf(c)[0]}">${statusOf(c)[1]}</span>${c.optional ? '<span class="badge badge-optional">Optional</span>' : ''}<span class="progress" hidden></span></div>
    ${upgrade}`
  const cls = `card${c.status === 'live' ? ' is-live' : ''}`
  const card =
    c.status === 'live'
      ? `<a class="${cls}" href="./${c.slug}/" aria-label="${esc(c.title)}, ${statusOf(c)[1]}">${inner}</a>`
      : `<div class="${cls}">${inner}</div>`
  return `<li class="node${c.optional ? ' optional' : ''}" id="n-${c.slug}" style="${style}" data-id="${c.slug}"${(c.requires ?? []).length ? ` data-requires="${c.requires.join(' ')}"` : ''}${(c.recommends ?? []).length ? ` data-recommends="${c.recommends.join(' ')}"` : ''}${c.status === 'live' && !onlyBeginner(c) ? ` data-progress-key="${c.slug}-progress-v1"` : ''}${meta ? ` data-lessons="${meta.lessons}"` : ''}>${card}</li>`
}
const stage = (key) => {
  const [label, note] = STAGES[key]
  const items = courses.filter((c) => c.stage === key)
  return `<section class="stage stage-${key}" aria-labelledby="h-${key}">
  <div class="stage-head"><h3 id="h-${key}">${label}</h3>${note ? `<p>${note}</p>` : ''}</div>
  <ol>
${items.map(node).join('\n')}
  </ol>
</section>`
}
const progression = `<div class="map" id="map">
<svg class="arrows" id="arrows" aria-hidden="true"></svg>
<div class="grid main">
${['foundations', 'core', 'applications', 'capstone'].map(stage).join('\n')}
</div>
<div class="grid lane">
${stage('systems')}
</div>
</div>`

// The Ms. Snowman lane: every live course with a beginner track, for readers with no background.
const beginners = live.filter((c) => c.beginner)
const beginnerLane = beginners.length
  ? `<section class="snowman" aria-labelledby="h-snowman">
  <h2 id="h-snowman">Ms. Snowman</h2>
  <p>No background needed: no programming, and no math beyond percentages and a simple chart.</p>
  <ul>
${beginners
  .map(
    ({ slug, beginner: b }) =>
      `<li data-progress-key="${slug}-snowman-progress-v1" data-lessons="${b.lessons}"><a class="card is-live" href="./${slug}/snowman"><h3 class="snowman-title">${esc(b.title)}</h3><p class="blurb">${esc(b.blurb)}</p><div class="card-foot"><span class="badge badge-live">${b.lessons} short lessons</span><span class="progress" hidden></span></div></a></li>`,
  )
  .join('\n')}
  </ul>
</section>`
  : ''

const home = join(out, 'index.html')
const html = readFileSync(home, 'utf8')
if (!html.includes('<!--PROGRESSION-->')) throw new Error('home/index.html is missing the <!--PROGRESSION--> marker')
if (!html.includes('<!--BEGINNERS-->')) throw new Error('home/index.html is missing the <!--BEGINNERS--> marker')
writeFileSync(home, html.replace('<!--BEGINNERS-->', () => beginnerLane).replace('<!--PROGRESSION-->', () => progression))

// The 404 page is served at any depth, so its links use the absolute base.
const nf = join(out, '404.html')
if (existsSync(nf) && base !== '/education/') writeFileSync(nf, readFileSync(nf, 'utf8').replaceAll('"/education/', `"${base}`))

writeFileSync(join(out, '.nojekyll'), '')
console.log(`\nSite ready in _site/ (${live.length} live course${live.length === 1 ? '' : 's'}, base ${base})`)
