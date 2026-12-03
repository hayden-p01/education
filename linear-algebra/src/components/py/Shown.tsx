// Draws the variables a step produced, below its output.
import type { ReactNode } from 'react'
import type { ColorSlot, StepDef } from './notebook'
import { ArrowPlane, Arrow3Plane, GridView, Head, ImageView, NdSummary, ReprChip, ScalarChip, VectorStrip, WarpPlane } from './draw'
import { slotAt } from './slots'
import { resolveKind, type NamedValue, type NdArrayValue } from './values'

type A = { name: string; v: number[]; slot: ColorSlot }

export function Shown({ values, step }: { values: NamedValue[]; step: StepDef }): ReactNode {
  const items: ({ key: string; node: ReactNode } | { key: string; plane: 2 | 3 })[] = []
  const arrows: Record<2 | 3, { heads: ReactNode[]; list: A[] }> = { 2: { heads: [], list: [] }, 3: { heads: [], list: [] } }
  for (const { name, value } of values) {
    if (value.kind === 'scalar') {
      items.push({ key: name, node: <ScalarChip name={name} v={value} /> })
      continue
    }
    if (value.kind === 'repr') {
      items.push({ key: name, node: <ReprChip name={name} v={value} /> })
      continue
    }
    const kind = resolveKind(value, step.as?.[name])
    const head = <Head key={name} name={name} shape={value.shape} dtype={value.dtype} />
    const nums = value.data.map((x) => x ?? 0)
    if (kind === 'arrow' || kind === 'arrow3') {
      const dim = kind === 'arrow' ? 2 : 3
      const group = arrows[dim]
      if (group.list.length === 0) items.push({ key: `plane${dim}`, plane: dim })
      group.list.push({ name, v: nums, slot: step.colors?.[name] ?? slotAt(group.list.length) })
      group.heads.push(head)
    } else if (kind === 'columns') {
      const [r, c] = value.dataShape
      const cols: A[] = Array.from({ length: c }, (_, j) => ({ name: `${name}[:, ${j}]`, v: Array.from({ length: r }, (_, i) => nums[i * c + j]), slot: slotAt(j) }))
      items.push({ key: name, node: <Item head={head}>{r === 2 ? <ArrowPlane arrows={cols} /> : <Arrow3Plane arrows={cols} />}</Item> })
    } else {
      items.push({ key: name, node: <Item head={head}>{body(kind, value)}</Item> })
    }
  }
  return items.map((it) =>
    'plane' in it ? (
      <Item key={it.key} head={<div className="py-heads">{arrows[it.plane].heads}</div>}>
        {it.plane === 2 ? <ArrowPlane arrows={arrows[2].list} /> : <Arrow3Plane arrows={arrows[3].list} />}
      </Item>
    ) : (
      <div key={it.key}>{it.node}</div>
    ),
  )
}

function Item({ head, children }: { head: ReactNode; children: ReactNode }) {
  return (
    <div className="py-item">
      {head}
      {children}
    </div>
  )
}

function body(kind: ReturnType<typeof resolveKind>, v: NdArrayValue): ReactNode {
  switch (kind) {
    case 'vector': return <VectorStrip v={v} />
    case 'grid': return <GridView v={v} />
    case 'heatmap': return <GridView v={v} heatmap />
    case 'warp': return <div className="py-row"><GridView v={v} /><WarpPlane v={v} /></div>
    case 'image': return <ImageView v={v} />
    default: return <NdSummary v={v} />
  }
}
