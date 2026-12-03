import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { allEntries } from '../content/registry'
import { Glossary } from './Glossary'
import { Intuitions } from './Intuitions'
import { Home } from './Home'
import { Layout } from './Layout'
import { NotFound } from './NotFound'
import { PageShell } from './PageShell'

export function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          {allEntries.map((e) => (
            <Route key={e.path} path={e.path} element={<PageShell entry={e} />} />
          ))}
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/intuitions" element={<Intuitions />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
