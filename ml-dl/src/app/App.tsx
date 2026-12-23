import { Navigate, Route, Routes } from 'react-router-dom'
import { TrackContext } from '../track/context'
import { TrackHome } from '../track/TrackHome'
import { TrackPage } from '../track/TrackPage'
import { TRACK_BASE } from '../track/trackRegistry'
import { Glossary } from './Glossary'
import { Layout } from './Layout'
import { MiniToc } from './MiniToc'
import { NotFound } from './NotFound'
import { track } from './track'

export function App() {
  return (
    <TrackContext.Provider value={track}>
      <Routes>
        <Route element={<Layout />}>
          {/* There are no full lessons yet, so the course home is the Ms. Snowman track. */}
          <Route index element={<Navigate to={TRACK_BASE} replace />} />
          <Route path="/snowman" element={<TrackHome />} />
          {track.entries.map((e) => (
            <Route key={e.path} path={e.path} element={<TrackPage key={e.path} entry={e} aside={<MiniToc headings={e.headings} />} />} />
          ))}
          <Route path="/glossary" element={<Glossary />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </TrackContext.Provider>
  )
}
