STATUS: READY

# Portable Ms. Snowman framework

Copy `src/track/` unchanged into a course. It imports only React and React Router, nothing from the course.

## Changes
- 2026-12-23, `mlTerms.ts`: "practice examples" is now "the examples a model learns from" (was "used to adjust the model", which did not fit a model that only copies). Re-copy `mlTerms.ts`.

## Configure
```ts
// src/content/snowman/config.ts
export const config: TrackConfig = {
  progressKey: '<slug>-snowman-progress-v1', // its own key, apart from the full course
  courseName: '…',                           // h1 of the track home, and in page titles
  intro: ['…', '…'],                         // paragraphs on the track home
}
// src/content/snowman/index.ts
const lessons: TrackEntry[] = [{
  path: '/snowman/01-name', number: '01', title: 'The question?', idea: 'One sentence.',
  headings: heads('…'),          // for the table of contents and search; [] for a stub
  prereqs: [], deeper: ['/course/04-x'],
  reminder: { text: 'At most two sentences.', ml: ['/snowman/01-learning-from-examples'] },
  Component: lazy(() => import('./pages/Name')), // leave out for a "coming soon" stub
}]
export const snowmanEntries = lessons.map((e) => ({ ...e, minutes: readingMinutes(e.path) }))
// src/app/track.ts
export const track = makeTrack(config, snowmanEntries, fullLessons /* FullRef[]: { path, number?, title } */)
// App.tsx
<TrackContext.Provider value={track}>
  <Route path="/snowman" element={<TrackHome />} />
  {track.entries.map((e) => (
    <Route key={e.path} path={e.path} element={<TrackPage key={e.path} entry={e} aside={<MiniToc headings={e.headings} />} />} />
  ))}
```

## Components
| Component | Props | Notes |
| --- | --- | --- |
| `TrackHome` | none | intro, "Start / Continue", list of lessons |
| `TrackPage` | `entry: TrackEntry`, `aside?: ReactNode` | crumbs, title, reminder, page or stub, "Go deeper", "Mark as done", pager |
| `TrackSwitch` | none | header switch. Renders nothing while `fullLessons` is empty |
| `TrackSidebar` | `brand: ReactNode`, `children?` (reference links), `onNavigate: () => void` | |
| `DeeperLinks` | `path` (track lesson) | already inside `TrackPage`; only targets that exist |
| `SimplerVersion` | `path` (full lesson) | put on full lesson pages; derived from `deeper` |
| `Reminder` | `reminder`, `published?` | already inside `TrackPage`. Throws over two sentences. `{ text, ml: [...] }` links to ML (only once ML is published), `{ text, here: [...] }` to written lessons of this track |

Lesson building blocks, from `lesson.tsx`:
```tsx
<Analogy breaks={<ul><li>…</li></ul>}>Picture a fence…</Analogy>   {/* breaks is required */}
<NewWord id="score" />                                              {/* shared word from mlTerms.ts */}
<NewWord word={{ id: 'pixel', term: 'pixel', aka: undefined, def: 'one dot of a picture' }} />
<Trust can={['…']} careful={['…']} />
<TellAFriend prompt="…" answer="…" />
<Peek><p>A little formula or code, closed by default.</p></Peek>    {/* not counted in reading time */}
<DatedBox date="December 2026"><p>A fact that can go stale.</p></DatedBox>
```
Other exports: `makeTrack`, `isTrackPath`, `TRACK_BASE` (`trackRegistry.ts`); `TrackContext`, `useTrack` (`context.ts`); `useProgress(track.progress)`, `countDone(state, paths)`, `track.progress.{toggleDone,reset}` (`progress.ts`); `ML_TERMS`, `findWord` (`mlTerms.ts`); `sentenceCount`.

## Files to copy
- `src/track/` (all of it, tests included).
- For a whole course shell, use `ml-dl/` as the model: `src/app/{track.ts,App,Layout,TopBar,Glossary,SearchPalette,searchIndex,MiniToc}`, `src/content/{snowman,slug.ts}`.

## The course must supply
- `import './track/track.css'` after its own styles. It needs the theme tokens of the newer courses (`--accent`, `--accent-soft`, `--col-text`, `--ok`, `--warn`, `--heat`, …).
- CSS classes `.page`, `.page-main`, `.page-toc`, `.title-block`, `.title-rule`, `.eyebrow`, `.crumbs`, `.prose`, `.pager`, `.pager-link`, `.done-row`, `.done-btn`, `.nav-item`, `.modules`, `.group-h`, `.cta`, `.crosslinks`, `.h3` (in `src/styles` and `src/app/app.css`).
- A `/glossary` route: `NewWord` links to `/glossary#<id>`, so list every word used there.
- Search over the track's entries and words.
- A test environment like `ml-dl/vite.config.ts` (the `.test.tsx` files render React).

## A course with full lessons also edits
- `App.tsx`: keep `index` on the full home; add the `/snowman` routes above.
- `Layout.tsx`: show `TrackSidebar` when `isTrackPath(pathname)`, the full sidebar otherwise.
- `TopBar.tsx`: add `<TrackSwitch />` (check it at 400px) and use the matching progress store.
- The full lesson page shell: `<SimplerVersion path={lesson.path} />`.
- `SearchPalette` / `searchIndex`: search the list the reader is in.
- `scripts/readingTime.ts`: take `ml-dl`'s copy, or apply its two changes (`src/track` counts as shared code like `src/components`; `<Peek>` is skipped).
- `scripts/lessonMeta.mjs`: skip the `snowman` folder, so these lessons do not count as upgraded.

## ML snapshots
`mlRoutes.ts` and `mlTerms.ts` are snapshots of the machine learning track. Their tests compare them with `ml-dl/` when it is present. Flip `ML_PUBLISHED` in `mlRoutes.ts` when `ml-dl` goes live.
