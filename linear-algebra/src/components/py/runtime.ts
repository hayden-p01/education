// Loads Pyodide once per page session, only when the first cell is run. Everything comes from our own origin:
// <base>pyodide/ holds pyodide.mjs, the wasm, the stdlib zip, the lock file and the numpy wheel.
import type { PyodideAPI } from 'pyodide'
import { createEngine, type Engine } from './engine'
import { setRuntime } from './store'

/** Approximate transfer size of the first load (gzip), shown before the first run. */
export const LOAD_SIZE_MB = 9

const noop = () => {}
let loading: Promise<Engine> | null = null

/** Absolute URL of the self-hosted folder, independent of the current page URL. */
export const pyodideIndexURL = (): string => new URL(import.meta.env.BASE_URL + 'pyodide/', location.href).href

/** The singleton engine. The first call starts the load; later calls share the promise. */
export function getEngine(): Promise<Engine> {
  if (!loading) {
    loading = (async () => {
      try {
        setRuntime({ phase: 'downloading' })
        const indexURL = pyodideIndexURL()
        const mod = (await import(/* @vite-ignore */ indexURL + 'pyodide.mjs')) as { loadPyodide: (o: object) => Promise<PyodideAPI> }
        const py = await mod.loadPyodide({ indexURL, stdout: noop, stderr: noop })
        setRuntime({ phase: 'numpy' })
        await py.loadPackage('numpy', { messageCallback: noop, errorCallback: noop })
        const engine = createEngine(py)
        setRuntime({ phase: 'ready' })
        return engine
      } catch (e) {
        loading = null
        setRuntime({ phase: 'error', error: e instanceof Error ? e.message : String(e) })
        throw e
      }
    })()
  }
  return loading
}

export const PHASE_TEXT = {
  idle: '',
  downloading: 'Downloading Python…',
  numpy: 'Loading NumPy…',
  ready: 'Ready',
  error: 'Could not load Python',
} as const
