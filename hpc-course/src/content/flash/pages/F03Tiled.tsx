import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Controls, Fig, FurtherReading, GoesWrong, H3, InPractice, Readout, ReadingPaper, Refresher, Term, TryIt, svg, useAnimation } from '../../../components'
import { f, fi } from '../fmt'
import '../flash.css'

const TN = 12
const TD = 4
const TB = 2
const TT = TN / TB

/* Deterministic pseudo-random Q, K, V (same generator as the source). */
let seed = 11
function rnd() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return (seed / 4294967296) * 2 - 1
}
const TQ: number[][] = []
const TK: number[][] = []
const TV: number[][] = []
for (let i = 0; i < TN; i++) {
  TQ.push([])
  TK.push([])
  TV.push([])
  for (let d = 0; d < TD; d++) {
    TQ[i].push(rnd() * 1.6)
    TK[i].push(rnd() * 1.6)
    TV[i].push(rnd() * 1.6)
  }
}
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0)

type TileStep = { i: number; j: number; S: (number | null)[][]; mp: number[]; m: number[]; al: number[]; l: number[]; o: number[][]; last: boolean }

function buildTiles(causal: boolean) {
  const steps: TileStep[] = []
  const O: number[][] = []
  let maxErr = 0
  const scale = 1 / Math.sqrt(TD)
  for (let i = 0; i < TT; i++) {
    const m = [-Infinity, -Infinity]
    const l = [0, 0]
    const o = [[0, 0, 0, 0], [0, 0, 0, 0]]
    const jmax = causal ? i : TT - 1
    for (let j = 0; j <= jmax; j++) {
      const S: (number | null)[][] = [[0, 0], [0, 0]]
      const mp = m.slice()
      const al = [0, 0]
      for (let r = 0; r < TB; r++) {
        let best = m[r]
        for (let c = 0; c < TB; c++) {
          const masked = causal && j * TB + c > i * TB + r
          S[r][c] = masked ? null : dot(TQ[i * TB + r], TK[j * TB + c]) * scale
          if (S[r][c] !== null) best = Math.max(best, S[r][c] as number)
        }
        al[r] = Math.exp(m[r] - best)
        let rs = 0
        for (let d = 0; d < TD; d++) o[r][d] *= al[r]
        for (let c = 0; c < TB; c++) {
          const sv = S[r][c]
          const p = sv === null ? 0 : Math.exp(sv - best)
          rs += p
          for (let d = 0; d < TD; d++) o[r][d] += p * TV[j * TB + c][d]
        }
        l[r] = l[r] * al[r] + rs
        m[r] = best
      }
      steps.push({ i, j, S, mp, m: m.slice(), al, l: l.slice(), o: [o[0].slice(), o[1].slice()], last: j === jmax })
    }
    for (let r = 0; r < TB; r++) O.push(o[r].map((x) => x / l[r]))
  }
  for (let q = 0; q < TN; q++) {
    const sc: number[] = []
    let mx = -Infinity
    for (let k = 0; k < TN; k++) {
      const v = causal && k > q ? -Infinity : dot(TQ[q], TK[k]) * scale
      sc.push(v)
      mx = Math.max(mx, v)
    }
    let den = 0
    const acc = [0, 0, 0, 0]
    for (let k = 0; k < TN; k++) {
      const e = Math.exp(sc[k] - mx)
      den += e
      for (let d = 0; d < TD; d++) acc[d] += e * TV[k][d]
    }
    for (let d = 0; d < TD; d++) maxErr = Math.max(maxErr, Math.abs(acc[d] / den - O[q][d]))
  }
  return { steps, err: maxErr }
}

const GX = 44
const GY = 72
const GC = 36
const RX = 300
const RY: Record<string, number> = { Q: 80, K: 110, V: 140, O: 170, L: 200 }
const RP = 26
const SLOT: Record<string, [number, number]> = { Q: [500, 76], K: [580, 76], V: [660, 76] }
const CHIPS = ['Q', 'K', 'V'] as const
const rowTxt = (arr: number[]) => '[' + arr.map((x) => (x < 0 ? '' : ' ') + f(x, 2)).join(' ') + ']'
const reduced = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function TiledFigure() {
  const svgRef = useRef<SVGSVGElement>(null)
  const staticRef = useRef<SVGGElement>(null)
  const chipRefs = useRef<Record<string, SVGGElement | null>>({})
  const chipText = useRef<Record<string, SVGTextElement | null>>({})
  const prevI = useRef(-1)
  const [causal, setCausal] = useState(false)
  const data = useMemo(() => buildTiles(causal), [causal])

  const moveChip = (g: SVGGElement, from: [number, number], to: [number, number], animate: boolean) => {
    if (animate && !reduced()) {
      g.style.transition = 'none'
      g.style.transform = `translate(${from[0]}px,${from[1]}px)`
      void g.getBoundingClientRect()
      g.style.transition = ''
      g.style.transform = `translate(${to[0]}px,${to[1]}px)`
    } else {
      g.style.transition = 'none'
      g.style.transform = `translate(${to[0]}px,${to[1]}px)`
    }
  }

  const anim = useAnimation({
    steps: data.steps.length,
    intervalMs: 1100,
    initial: 14,
    onFrame: (t) => {
      const g = staticRef.current
      if (!g) return
      const steps = data.steps
      svg.wipe(g)
      const cur = t > 0 ? steps[t - 1] : null
      svg.T(g, 't-b', GX, 24, 'Score tiles (never stored)')
      const done: Record<string, boolean> = {}
      for (let k = 0; k < t - 1; k++) done[steps[k].i + ',' + steps[k].j] = true
      for (let i = 0; i < TT; i++) {
        svg.T(g, 't-s end', GX - 6, GY + i * GC + 22, 'Q' + i)
        svg.T(g, 't-s mid', GX + i * GC + GC / 2, GY - 8, 'K' + i)
        for (let j = 0; j < TT; j++) {
          const key = i + ',' + j
          const skipped = causal && j > i
          const isCur = !!cur && cur.i === i && cur.j === j
          let cls = 's-box'
          if (skipped) cls = 's-panel'
          else if (isCur) cls = 's-accf'
          else if (done[key]) cls = causal && j === i ? 's-heat' : 's-acc'
          svg.S(g, 'rect', cls, { x: GX + j * GC + 1, y: GY + i * GC + 1, width: GC - 2, height: GC - 2, rx: 3, style: skipped ? 'opacity:.55' : '' })
          if (causal && j === i && !skipped) {
            svg.S(g, 'rect', 's-panel', { x: GX + j * GC + GC / 2, y: GY + i * GC + 2, width: GC / 2 - 2, height: GC / 2 - 2, rx: 2, style: 'opacity:.9' })
            if (!isCur && !done[key]) svg.S(g, 'rect', 's-none', { x: GX + j * GC + 1, y: GY + i * GC + 1, width: GC - 2, height: GC - 2, rx: 3, style: 'stroke:var(--heat);stroke-width:1.6' })
          }
          if (skipped) svg.T(g, 't-s mid', GX + j * GC + GC / 2, GY + i * GC + 22, 'skip')
        }
      }
      svg.S(g, 'rect', 's-panel', { x: 284, y: 44, width: 176, height: 188, rx: 8 })
      svg.S(g, 'text', 't-h', { x: 296, y: 66 }, 'HBM')
      for (const rn of ['Q', 'K', 'V', 'O', 'L']) {
        svg.T(g, 't-s', RX - 2, RY[rn] - 4, rn)
        for (let b = 0; b < TT; b++) {
          let written = false
          if ((rn === 'O' || rn === 'L') && cur) for (let q = 0; q < t; q++) if (steps[q].last && steps[q].i === b) written = true
          svg.S(g, 'rect', written ? 's-heat' : 's-box', {
            x: RX + b * RP, y: RY[rn], width: 22, height: 14, rx: 2,
            style: (rn === 'O' || rn === 'L') && !written ? 'fill:none;stroke-dasharray:3 2' : '',
          })
        }
      }
      svg.S(g, 'rect', 's-panel', { x: 484, y: 44, width: 264, height: 270, rx: 8 })
      svg.S(g, 'text', 't-h', { x: 496, y: 66 }, 'SRAM')
      for (const nm of CHIPS) svg.S(g, 'rect', 's-none', { x: SLOT[nm][0] - 4, y: SLOT[nm][1] - 3, width: 32, height: 22, rx: 4, style: 'stroke:var(--line-strong);stroke-dasharray:3 2' })
      if (cur) {
        svg.T(g, 't-s', 496, 122, 'S tile = Qᵢ Kⱼᵀ / √d  (2×2)')
        for (let r = 0; r < 2; r++) {
          const cells = cur.S[r].map((x) => (x === null ? ' -inf' : (x < 0 ? '' : ' ') + f(x, 2))).join('  ')
          svg.T(g, '', 508, 140 + r * 15, '[' + cells + ' ]')
        }
        svg.T(g, 't-s', 496, 182, 'running state after this tile')
        for (let r = 0; r < 2; r++) {
          svg.T(g, 't-b', 496, 200 + r * 48, 'row ' + (cur.i * TB + r) + '  m=' + f(cur.m[r], 2) + '  ℓ=' + f(cur.l[r], 2))
          svg.T(g, 't-s', 496, 216 + r * 48, 'õ = ' + rowTxt(cur.o[r]))
        }
        svg.T(g, 't-s', 496, 300, 'S and P tiles live only here')
      } else {
        svg.T(g, 't-s', 496, 130, 'empty: press Step or Play')
      }
      let wrote = 0
      for (let q = 0; q < t; q++) if (steps[q].last) wrote++
      svg.T(g, 't-s', GX, 318, 'O row-blocks written to HBM: ' + wrote + ' of ' + TT)
      svg.T(g, 't-s t-acc', GX, 338, 'N×N score values written to HBM: 0')
      // chips
      if (cur) {
        for (const nm of CHIPS) {
          const gch = chipRefs.current[nm]
          const tx = chipText.current[nm]
          if (!gch || !tx) continue
          const idx = nm === 'Q' ? cur.i : cur.j
          tx.textContent = nm + idx
          const from: [number, number] = [RX + idx * RP - 1, RY[nm] - 1]
          moveChip(gch, from, SLOT[nm], !(nm === 'Q' && prevI.current === cur.i))
          gch.style.display = ''
        }
        prevI.current = cur.i
      } else {
        for (const nm of CHIPS) {
          const gch = chipRefs.current[nm]
          if (gch) gch.style.display = 'none'
        }
        prevI.current = -1
      }
      if (!cur) return 'Nothing loaded yet. The outer loop picks a Q block; the inner loop walks K/V blocks.'
      const rr = cur.i * TB
      let txt =
        `<b>Q block ${cur.i} (rows ${rr}–${rr + 1}), K/V block ${cur.j}.</b> ` +
        `m: (${fi(cur.mp[0], 2)}, ${fi(cur.mp[1], 2)}) → (${f(cur.m[0], 2)}, ${f(cur.m[1], 2)}); α = (${f(cur.al[0], 2)}, ${f(cur.al[1], 2)}); ℓ = (${f(cur.l[0], 2)}, ${f(cur.l[1], 2)}).`
      if (causal && cur.j === cur.i) txt += ' <span class="hot">Diagonal tile: the entry above the diagonal is masked to −inf, so it adds 0.</span>'
      if (cur.last) txt += `<br>Last tile of this row: write O = õ/ℓ for rows ${rr}–${rr + 1} and L = m + ln ℓ to HBM.`
      if (t === steps.length) txt += `<br><b>Finished.</b> ${steps.length} tiles${causal ? ` (${TT * TT - steps.length} skipped)` : ''}. Max |O − naive attention| over all outputs = ${data.err.toExponential(1)}.`
      return txt
    },
  })

  // Toggling the mask changes the tile list: stop and rest on a mid-run frame, as the source did.
  const { pause, goto } = anim
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    prevI.current = -1
    pause()
    goto(causal ? 8 : 14)
  }, [causal, pause, goto])

  return (
    <Fig
      id="tl-fig"
      ref={anim.ref}
      controls={
        <Controls anim={anim} label="Tiled attention animation controls" showBack speeds={[0.5, 1, 2]}>
          <label>
            <input type="checkbox" checked={causal} onChange={(e) => setCausal(e.target.checked)} /> Causal mask
          </label>
        </Controls>
      }
      readout={
        <>
          <Readout ref={anim.readout} live />
          <div className="fl-legend"><span><i className="f" />current tile</span><span><i className="a" />done</span><span><i className="h" />partly masked (causal)</span><span><i className="s" />skipped (causal)</span></div>
        </>
      }
      caption={
        <>
          <strong>Rows of tiles are independent.</strong> The outer loop (rows of the grid) is what a GPU runs in parallel across thread blocks. The inner loop (along a row) is sequential and keeps the running statistics in SRAM. Tick the causal box: tiles above the diagonal are skipped, and diagonal tiles are masked inside.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 760 360"
        role="img"
        aria-label="Tiled attention. On the left, a 6 by 6 grid of score tiles with the current tile highlighted. In the middle, the HBM holding Q, K, V, O and L blocks. On the right, an SRAM box into which the current Q, K and V blocks move, showing the running max, normalizer and partial output for two rows."
      >
        <g ref={staticRef} />
        <g>
          {CHIPS.map((nm) => (
            <g key={nm} className="chipmv" ref={(el) => { chipRefs.current[nm] = el }} style={{ display: 'none' }}>
              <rect className="s-accf" x={0} y={0} width={24} height={16} rx={3} />
              <text ref={(el) => { chipText.current[nm] = el }} className="t t-on mid" x={12} y={12} style={{ fontSize: '10.5px' }}>{nm}</text>
            </g>
          ))}
        </g>
      </svg>
    </Fig>
  )
}

export default function F03Tiled() {
  return (
    <div className="fl">
      <Refresher>
        <p>The <Link to="/deep/flash/02-online-softmax#process-the-row-in-blocks">recurrence from section 02</Link> keeps a running max m, sum ℓ and unnormalized output õ per row. This page applies it to tiles of S, the same <Term id="tiling">tiling</Term> idea as <Link to="/deep/matmul/k3-shared-memory">shared-memory matmul</Link>, so that S lives only in on-chip <Term id="shared-memory">SRAM</Term>.</p>
      </Refresher>
      <p>Split Q into row blocks of B<sub>r</sub> rows and K, V into blocks of B<sub>c</sub> rows. The structure below is the one used by the Triton tutorial and by FlashAttention-2. The original FlashAttention paper nests the loops the other way round (K/V blocks outside); section 07 explains why the order was swapped.</p>
      <div className="fl-eq">
        for each Q block <i>Q</i><sub><i>i</i></sub> (B<sub>r</sub>×d) &nbsp;<span className="cm">parallel across thread blocks</span><br />
        &nbsp;&nbsp;load <i>Q</i><sub><i>i</i></sub> to SRAM; set <i>m</i> = −∞, <i>ℓ</i> = 0, <i>õ</i> = 0 per row<br />
        &nbsp;&nbsp;for each K/V block <i>j</i> &nbsp;<span className="cm">sequential</span><br />
        &nbsp;&nbsp;&nbsp;&nbsp;load <i>K</i><sub><i>j</i></sub>, <i>V</i><sub><i>j</i></sub> (B<sub>c</sub>×d) to SRAM<br />
        &nbsp;&nbsp;&nbsp;&nbsp;<i>S</i><sub><i>ij</i></sub> = <i>Q</i><sub><i>i</i></sub> <i>K</i><sub><i>j</i></sub><sup>T</sup> / √d &nbsp;<span className="cm">B<sub>r</sub>×B<sub>c</sub> tile, never leaves the chip</span><br />
        &nbsp;&nbsp;&nbsp;&nbsp;<i>m</i><sub>new</sub> = max(<i>m</i>, rowmax(<i>S</i><sub><i>ij</i></sub>)); <i>α</i> = e<sup><i>m</i> − <i>m</i><sub>new</sub></sup><br />
        &nbsp;&nbsp;&nbsp;&nbsp;<i>P</i><sub><i>ij</i></sub> = e<sup><i>S</i><sub><i>ij</i></sub> − <i>m</i><sub>new</sub></sup><br />
        &nbsp;&nbsp;&nbsp;&nbsp;<i>ℓ</i> = <i>α</i><i>ℓ</i> + rowsum(<i>P</i><sub><i>ij</i></sub>); &nbsp;<i>õ</i> = <i>α</i><i>õ</i> + <i>P</i><sub><i>ij</i></sub> <i>V</i><sub><i>j</i></sub>; &nbsp;<i>m</i> = <i>m</i><sub>new</sub><br />
        &nbsp;&nbsp;write <i>O</i><sub><i>i</i></sub> = <i>õ</i> / <i>ℓ</i>, and <i>L</i><sub><i>i</i></sub> = <i>m</i> + log <i>ℓ</i> to HBM
      </div>
      <p>The HBM writes are O (N×d) and the logsumexp <code>L</code> (one number per row, N total). <code>L</code>, the <Term id="logsumexp">logsumexp</Term>, is what the backward pass needs to rebuild P without having stored it (section 06). Nothing of size N×N is ever written.</p>
      <p>What lives where: the Q tile, the current K and V tiles, the S/P tile, and the per-row <code>m</code>, <code>ℓ</code>, <code>õ</code> stay in SRAM and registers for the whole inner loop. The inner loop touches HBM only to stream K and V in. The animation below runs this algorithm for real, on 12 tokens with d = 4 and tiles of 2×2, using random numbers it generates.</p>

      <TiledFigure />

      <ReadingPaper
        paper="Dao, Fu, Ermon, Rudra, Ré. FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness. NeurIPS 2022"
        href="https://arxiv.org/abs/2205.14135"
        read={[
          <>Section 1 (Introduction) and its Figure 1, for the picture of tiling and the 7.6x attention speedup on GPT-2.</>,
          <>Section 3.1, with Algorithm 1. Read the algorithm line by line next to the recurrence on this page.</>,
          <>Section 3.2 for Theorem 2 (the IO bound), which section 04 explains in plain terms.</>,
          <>Appendix B.4 if you want Algorithm 4, the backward pass (section 06 of this course).</>,
        ]}
        skip={[
          <>Section 2.1 and 2.2 on hardware and standard attention, which section 01 already covered.</>,
          <>Section 3.3 on block-sparse attention, and most of Section 4 apart from the benchmarks.</>,
          <>Appendix C (proofs) on a first pass.</>,
        ]}
        notation={[
          [<>S<sub>ij</sub> = Q<sub>i</sub>K<sub>j</sub><sup>T</sup>, P̃<sub>ij</sub></>, <>S tile and P tile, B<sub>r</sub>×B<sub>c</sub></>, <>The paper omits the 1/√d scale in Algorithm 1 and treats it as part of the softmax scaling constant; the lesson folds it into S.</>],
          [<>m, ℓ, with m̃<sub>ij</sub>, ℓ̃<sub>ij</sub> for the block</>, <>running max, running sum, and the block's own max and sum</>, <>Same recurrence as section 02. The paper keeps m and ℓ in HBM and reloads them each step.</>],
          [<>Algorithm 1 line 12: O<sub>i</sub> ← diag(ℓ<sup>new</sup>)<sup>-1</sup>(...)</>, <>O is re-normalized every step</>, <>The lesson (and FlashAttention-2) keeps õ unnormalized and divides once at the end.</>],
          [<>M, B<sub>c</sub> = ⌈M/4d⌉, B<sub>r</sub> = min(⌈M/4d⌉, d)</>, <>SRAM size in elements and the tile heights it allows</>, <>Section 04 uses these to get the IO count.</>],
          [<>outer loop j over K/V blocks, inner loop i over Q blocks (lines 5 and 7)</>, <>the lesson swaps them: Q blocks outside</>, <>Section 07 explains why the swap helps.</>],
        ]}
        keyFigure={<>Figure 1 (left): the N×N attention matrix drawn as a dotted box that is never written to HBM, with K and V blocks in the outer loop (red arrows) and Q blocks in the inner loop (blue arrows). If you remember one picture from the paper, remember this one. Figure 2 (left) is the evidence: for GPT-2 medium (N = 1024) the paper reports 66.6 vs 75.2 GFLOPs, 40.3 vs 4.4 GB of HBM traffic, and 41.7 vs 7.3 ms for standard attention vs FlashAttention.</>}
        claims={[
          [<>The output is exact, uses O(N²d) FLOPs and O(N) extra memory (Theorem 1).</>, <>Proof in Appendix C; the animation above checks it numerically against naive attention.</>],
          [<>HBM accesses fall from Θ(Nd + N²) to Θ(N²d²M⁻¹), and no exact algorithm can do asymptotically better for all M (Theorem 2, Proposition 3).</>, <>A proof, plus Figure 2: runtime tracks HBM traffic, not FLOPs.</>],
          [<>Up to 3x end-to-end speedup on GPT-2 over the HuggingFace implementation, and up to 2.4x on long-range arena.</>, <>Section 4.1, Table 2 and the LRA results. Measured on A100 GPUs at 1K to 4K sequence length.</>],
        ]}
      />

      <H3>Causal masking</H3>
      <p>For a <Term id="causal-masking">causal</Term> model, entry (i, j) of S is −∞ whenever j &gt; i. At tile granularity, with square tiles, there are three cases:</p>
      <ul>
        <li><strong>Tile entirely above the diagonal</strong> (every column index greater than every row index): all scores are −∞, so the tile contributes nothing. Skip it. The loop for Q block i simply stops after the diagonal. This removes about half of all tiles, and the FlashAttention-2 paper reports around 1.7 to 1.8 times speedup over the unmasked case from it.</li>
        <li><strong>Tile entirely below the diagonal:</strong> no masking needed, run the fast path.</li>
        <li><strong>Diagonal tile:</strong> apply the element-wise mask <code>row ≥ col</code> before the max. Per row of tiles, only this one tile pays for masking.</li>
      </ul>
      <p>A subtle point: masked entries must be −∞ <em>before</em> taking the row max, so that e<sup>−∞</sup> = 0 and they add nothing to <code>ℓ</code>. The first tile of every row always contains at least one unmasked entry in the causal case (column 0), so <code>m</code> is finite from the first step and no NaN appears from −∞ − (−∞).</p>

      <GoesWrong
        title="Causal mask off by one on the diagonal"
        symptom={<>With <code>j &gt;= i</code> masked instead of <code>j &gt; i</code>, query 0 sees no key at all: its row is all −∞, the max is −∞, and the output is <code>NaN</code> for the first token. With the opposite error (mask only <code>j &gt; i + 1</code>) nothing crashes, but each token sees its successor: training loss drops suspiciously fast and generation quality collapses at test time.</>}
        cause={<>The diagonal tile is where the element-wise mask lives, so the comparison and its boundary are easy to get wrong. A comparison on tile indices (<code>j &gt; i</code>) is not the same as one on element indices.</>}
        fix={<>Mask with <code>query_index &gt;= key_index</code> as the valid condition, on global indices (tile start plus offset). Test with a tiny N, and with a model-free check: perturb token t+1 and confirm outputs at positions up to t do not change.</>}
      />

      <InPractice>
        <p>Pass <code>is_causal=True</code> to the fused call instead of building an N×N boolean mask: the kernel can then skip whole tiles and avoid reading a mask at all. An explicit mask tensor reintroduces an N×N object in HBM. And when you evaluate a causal kernel, remember about half the tile work disappears, so FLOP counts must be halved too (section 07).</p>
      </InPractice>

      <Checks>
        <Check q="At step (i, j), which quantities are written to HBM?">
          <p>None. HBM writes happen once per Q block, after its inner loop: O<sub>i</sub> and L<sub>i</sub>.</p>
        </Check>
        <Check q="Why can the Q-block loop run in parallel but the K/V loop cannot?">
          <p>Different Q blocks own different rows of O and different (m, ℓ, õ) state, so they share nothing. Within one row, each K/V block updates the same running state, so the blocks must be consumed in sequence (order does not change the answer mathematically, but the state is shared).</p>
        </Check>
      </Checks>
      <TryIt>
        <li>Tick causal, step to the diagonal tile of block row 3 and read the three S entries. Which entry is masked?</li>
        <li>Count tiles: 36 without the mask, 21 with it. For a large grid of T×T tiles, derive the fraction skipped (answer: (T−1)/(2T), approaching 1/2).</li>
      </TryIt>
      <FurtherReading
        items={[
          { title: 'FlashAttention (arXiv 2205.14135), Algorithm 1 and Figure 1', href: 'https://arxiv.org/abs/2205.14135', why: 'The original algorithm; compare its K/V-outer loop with the Q-outer loop used here.' },
          { title: 'Triton fused attention tutorial', href: 'https://triton-lang.org/main/getting-started/tutorials/06-fused-attention.html', why: 'The same tiled algorithm as runnable code, with causal handling.' },
        ]}
      />
    </div>
  )
}
