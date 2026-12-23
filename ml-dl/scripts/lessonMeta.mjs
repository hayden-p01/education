// Development-progress numbers for the home page.
// A "lesson page" is every entry in a content/<area>/index.ts registry block (core, deep dives or case studies,
// advanced). Home, overview pages, glossary, intuitions and redirect stubs are not entries, so they are not counted.
// An entry is "upgraded" (rebuilt in the new lesson format: runnable stepped code, named intuitions, key ideas)
// when its block carries `upgraded: true`.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export function lessonMeta(contentDir = 'src/content') {
  const routes = []
  const upgradedRoutes = []
  for (const d of readdirSync(contentDir, { withFileTypes: true })) {
    const file = join(contentDir, d.name, 'index.ts')
    // Ms. Snowman lessons are a separate track and never count towards the home page numbers.
    if (!d.isDirectory() || d.name === 'snowman' || !existsSync(file)) continue
    for (const block of readFileSync(file, 'utf8').split(/\n  \{/)) {
      const path = block.match(/^\s*path:\s*["'](\/[^"']+)["']/)?.[1]
      if (!path) continue
      routes.push(path)
      if (/^\s*upgraded:\s*true\b/m.test(block)) upgradedRoutes.push(path)
    }
  }
  return { lessons: routes.length, upgraded: upgradedRoutes.length, upgradedRoutes }
}
