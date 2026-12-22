import { allEntries } from '../registry'
import type { Intuition } from './types'
import { intuitions as m01 } from './lessons/m01'
import { intuitions as m02 } from './lessons/m02'
import { intuitions as m02t } from './lessons/m02t'
import { intuitions as m03 } from './lessons/m03'
import { intuitions as m04 } from './lessons/m04'
import { intuitions as m05a } from './lessons/m05a'
import { intuitions as m05b } from './lessons/m05b'
import { intuitions as m06 } from './lessons/m06'
import { intuitions as m07 } from './lessons/m07'
import { intuitions as m08 } from './lessons/m08'
import { intuitions as m09 } from './lessons/m09'

export type { Intuition } from './types'

/** Every named intuition, in lesson reading order (see `allEntries`), then in file order. */
const lessonRank = (route: string) => allEntries.findIndex((e) => e.path === route)
export const INTUITIONS: Intuition[] = [...m01, ...m02, ...m02t, ...m03, ...m04, ...m05a, ...m05b, ...m06, ...m07, ...m08, ...m09]
  .map((x, i) => ({ x, i }))
  .sort((a, b) => lessonRank(a.x.lesson) - lessonRank(b.x.lesson) || a.i - b.i)
  .map((r) => r.x)

export const intuitionById: ReadonlyMap<string, Intuition> = new Map(INTUITIONS.map((x) => [x.id, x]))
