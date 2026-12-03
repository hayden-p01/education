import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { allEntries } from '../content/registry'
import { SPLIT_ROUTES } from '../content/redirects'
import { DeepOverview } from './DeepOverview'
import { Glossary } from './Glossary'
import { Home } from './Home'
import { Layout } from './Layout'
import { NotFound } from './NotFound'
import { PageShell } from './PageShell'
import { SplitRedirect } from './SplitRedirect'

export function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          {allEntries.map((e) => (
            <Route key={e.path} path={e.path} element={<PageShell entry={e} />} />
          ))}
          {SPLIT_ROUTES.map((r) => (
            <Route key={r.from} path={r.from} element={<SplitRedirect parts={r.parts} />} />
          ))}
          <Route path="/deep/shelf" element={<DeepOverview group="shelf" />} />
          <Route path="/deep/fall" element={<DeepOverview group="fall" />} />
          <Route path="/deep/food" element={<DeepOverview group="food" />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
