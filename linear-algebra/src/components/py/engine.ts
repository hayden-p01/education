// Runs notebook code in Pyodide and converts variables to JS values. No React, no DOM: the browser runtime and the
// Node test both use it, with a Pyodide instance they load themselves.
import type { PyodideAPI } from 'pyodide'
import type { NamedValue } from './values'

const HELPERS = String.raw`
import ast, io, json, sys, traceback, contextlib, math

def _la_new_globals():
    return {'__name__': '__main__'}

_LA_SKIP = (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda, ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp)

def _la_assigned(tree):
    names = []
    def visit(node):
        if isinstance(node, _LA_SKIP):
            return
        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store) and node.id not in names:
            names.append(node.id)
        for child in ast.iter_child_nodes(node):
            visit(child)
    visit(tree)
    return [n for n in names if not n.startswith('_')]

def _la_run(code, g):
    res = {'assigned': [], 'error': None, 'stdout': ''}
    try:
        tree = ast.parse(code, '<cell>', 'exec')
    except SyntaxError as e:
        res['error'] = {'type': 'SyntaxError', 'message': '%s (line %s)' % (e.msg, e.lineno), 'frames': [{'line': e.lineno or 0, 'text': (e.text or '').rstrip()}]}
        return json.dumps(res)
    res['assigned'] = _la_assigned(tree)
    out = io.StringIO()
    last = None
    if tree.body and isinstance(tree.body[-1], ast.Expr):
        last = tree.body.pop()
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            exec(compile(tree, '<cell>', 'exec'), g)
            if last is not None:
                v = eval(compile(ast.Expression(last.value), '<cell>', 'eval'), g)
                if v is not None:
                    print(repr(v))
    except BaseException as e:
        lines = code.splitlines()
        frames = []
        for f in traceback.extract_tb(e.__traceback__):
            if f.filename == '<cell>':
                frames.append({'line': f.lineno, 'text': lines[f.lineno - 1].strip() if 0 < f.lineno <= len(lines) else ''})
        res['error'] = {'type': type(e).__name__, 'message': str(e), 'frames': frames[-3:]}
    res['stdout'] = out.getvalue()
    return json.dumps(res)

def _la_num(x):
    if isinstance(x, float):
        if math.isnan(x):
            return None
        if math.isinf(x):
            return 1.7976931348623157e308 if x > 0 else -1.7976931348623157e308
    return x

def _la_strided(a, limit):
    idx = tuple(slice(None, None, max(1, -(-n // limit))) if i < 2 else slice(None) for i, n in enumerate(a.shape))
    return a[idx]

def _la_value(v, np):
    if v is None:
        return {'kind': 'repr', 'type': 'NoneType', 'text': 'None'}
    if isinstance(v, bool):
        return {'kind': 'scalar', 'type': 'bool', 'value': v}
    if isinstance(v, (int, float)):
        return {'kind': 'scalar', 'type': type(v).__name__, 'value': _la_num(v)}
    if isinstance(v, str):
        return {'kind': 'scalar', 'type': 'str', 'value': v[:200]}
    if np is not None and isinstance(v, np.generic):
        if v.dtype.kind in 'biuf':
            item = v.item()
            return {'kind': 'scalar', 'type': type(item).__name__, 'value': _la_num(item), 'dtype': str(v.dtype)}
        return {'kind': 'repr', 'type': str(v.dtype), 'text': repr(v)[:120]}
    if np is not None and isinstance(v, np.ndarray):
        if v.dtype.kind not in 'biuf':
            return {'kind': 'repr', 'type': 'ndarray', 'text': 'shape %s, dtype %s' % (v.shape, v.dtype), 'len': int(v.size)}
        if v.ndim == 0:
            item = v.item()
            return {'kind': 'scalar', 'type': type(item).__name__, 'value': _la_num(item), 'dtype': str(v.dtype)}
        a = v
        if a.ndim == 1:
            a = a[:256]
        elif a.ndim == 2:
            a = _la_strided(a, 64)
        elif a.ndim == 3 and a.shape[2] in (1, 3, 4):
            a = _la_strided(a, 96)
        else:
            a = a.ravel()[:64]
        if a.dtype.kind == 'b':
            a = a.astype('int8')
        flat = [_la_num(float(x)) if a.dtype.kind == 'f' else int(x) for x in a.ravel().tolist()]
        return {'kind': 'ndarray', 'shape': list(v.shape), 'dtype': str(v.dtype), 'data': flat, 'dataShape': list(a.shape), 'size': int(v.size)}
    if callable(v) or type(v).__name__ == 'module':
        return None
    text = repr(v)
    n = len(v) if hasattr(v, '__len__') else None
    return {'kind': 'repr', 'type': type(v).__name__, 'text': text if len(text) <= 120 else text[:117] + '...', 'len': n}

def _la_describe(g, names):
    np = sys.modules.get('numpy')
    out = []
    for n in names:
        if n in g:
            d = _la_value(g[n], np)
            if d is not None:
                out.append({'name': n, 'value': d})
    return json.dumps(out)
`

export type PyErrorInfo = { type: string; message: string; frames: { line: number; text: string }[] }
export type CellResult = { stdout: string; error: PyErrorInfo | null; assigned: string[] }

export type Engine = {
  newGlobals(): unknown
  run(globals: unknown, code: string): CellResult
  describe(globals: unknown, names: string[]): NamedValue[]
  /** Latest values of all non-underscore variables that can be drawn. */
  describeAll(globals: unknown): NamedValue[]
}

type Callable = ((...args: unknown[]) => unknown) & { destroy?: () => void }

/** Wrap a loaded Pyodide instance. Defines the Python helpers once. */
export function createEngine(py: PyodideAPI): Engine {
  py.runPython(HELPERS)
  const get = (name: string) => py.globals.get(name) as Callable
  const newG = get('_la_new_globals')
  const runPy = get('_la_run')
  const describePy = get('_la_describe')
  const keysPy = py.runPython('lambda g: [k for k in g.keys() if not k.startswith("_")]') as Callable
  return {
    newGlobals: () => newG(),
    run: (g, code) => JSON.parse(runPy(code, g) as string) as CellResult,
    describe: (g, names) => JSON.parse(describePy(g, names) as string) as NamedValue[],
    describeAll: (g) => {
      const proxy = keysPy(g) as { toJs(): string[]; destroy(): void }
      const names = proxy.toJs()
      proxy.destroy()
      return JSON.parse(describePy(g, names) as string) as NamedValue[]
    },
  }
}
