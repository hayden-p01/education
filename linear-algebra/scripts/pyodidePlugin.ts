// Self-hosts Pyodide (core + numpy only). Dev: serves /<base>pyodide/<file>. Build: emits exactly the needed files
// to <outDir>/pyodide/ and verifies the numpy wheel against pyodide-lock.json.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const CORE = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']
const MIME: Record<string, string> = {
  '.mjs': 'text/javascript',
  '.wasm': 'application/wasm',
  '.zip': 'application/zip',
  '.json': 'application/json',
  '.whl': 'application/octet-stream',
}

type Lock = { packages: Record<string, { file_name: string; sha256: string }> }

/** Resolve the files to ship: [served name, absolute path]. Throws when the wheel is missing or does not match the lock. */
export function pyodideFiles(root: string): [string, string][] {
  const core = join(root, 'node_modules/pyodide')
  const vendor = join(root, 'vendor/pyodide')
  const lock = JSON.parse(readFileSync(join(core, 'pyodide-lock.json'), 'utf8')) as Lock
  const np = lock.packages.numpy
  if (!np) throw new Error('pyodide-lock.json has no numpy entry')
  const wheel = join(vendor, np.file_name)
  if (!existsSync(wheel)) throw new Error(`Missing ${wheel}. See vendor/pyodide/README.md.`)
  const sha = createHash('sha256').update(readFileSync(wheel)).digest('hex')
  if (sha !== np.sha256) throw new Error(`${np.file_name}: sha256 ${sha} does not match pyodide-lock.json (${np.sha256})`)
  return [...CORE.map((f): [string, string] => [f, join(core, f)]), [np.file_name, wheel]]
}

export function pyodidePlugin(): Plugin {
  let root = process.cwd()
  let base = '/'
  return {
    name: 'pyodide-self-host',
    configResolved(config) {
      root = config.root
      base = config.base
    },
    configureServer(server) {
      const prefix = `${base.replace(/\/$/, '')}/pyodide/`
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? '').split('?')[0]
        if (!url.startsWith(prefix)) return next()
        const name = decodeURIComponent(url.slice(prefix.length))
        const hit = pyodideFiles(root).find(([n]) => n === name)
        if (!hit) {
          res.statusCode = 404
          res.end('not found')
          return
        }
        const ext = name.slice(name.lastIndexOf('.'))
        res.setHeader('Content-Type', MIME[ext] ?? 'application/octet-stream')
        res.setHeader('Content-Length', statSync(hit[1]).size)
        res.end(readFileSync(hit[1]))
      })
    },
    generateBundle() {
      for (const [name, file] of pyodideFiles(root)) this.emitFile({ type: 'asset', fileName: `pyodide/${name}`, source: readFileSync(file) })
    },
  }
}
