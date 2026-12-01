import { useRef } from 'react'
import { Check, Checks, Controls, Fig, H3, Readout, svg, useAnimation } from '../../../components'
import '../flash.css'

const WPT = [
  '<b>Phase 1, S = QKᵀ.</b> Each of the 4 warps computes one band of the score tile. FA1 gives each warp a band of <i>columns</i> (its own slice of K). FA2 gives each warp a band of <i>rows</i> (its own slice of Q).',
  '<b>Phase 2, softmax.</b> Look at the outlined row. In FA1 its four pieces sit in four different warps, so the row max and sum need cross-warp exchange. In FA2 the whole row sits in one warp, and the reductions are register shuffles inside it.',
  '<b>Phase 3, multiply by V.</b> FA1: every warp multiplies its slice of P by its slice of V, giving four <i>partial</i> sums of the same output rows. FA2: each warp multiplies its rows of P by the whole V tile and holds its finished rows of O.',
  '<b>Phase 4, finish.</b> FA1 must write the partials to shared memory, synchronize, and add them (extra shared-memory traffic and a barrier). FA2 is already done: no communication between warps.',
]
const OP = [0.18, 0.36, 0.56, 0.8]
const PANELS: [number, boolean, string, string][] = [
  [28, false, 'FlashAttention (split-K)', 'warps split the columns of S'],
  [398, true, 'FlashAttention-2 (split-Q)', 'warps split the rows of S'],
]

function WarpFigure() {
  const svgRef = useRef<SVGSVGElement>(null)
  const anim = useAnimation({
    steps: 4,
    intervalMs: 2200,
    onFrame: (t) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      const A = (tag: string, cls: string | null, attrs: Record<string, string | number>, text?: string) => svg.S(sv, tag, cls, attrs, text)
      for (const [x0, q, title, sub] of PANELS) {
        const C = 54
        A('rect', 's-panel', { x: x0 - 12, y: 8, width: 346, height: 388, rx: 8 })
        A('text', 't-h', { x: x0, y: 34 }, title)
        svg.T(sv, 't-s', x0, 52, sub)
        const gx = x0 + 40
        const gy = 84
        svg.T(sv, 't-s', x0, gy + (4 * C) / 2, 'Q')
        for (let r = 0; r < 4; r++)
          for (let c = 0; c < 4; c++) {
            const w = q ? r : c
            A('rect', 's-box', { x: gx + c * C, y: gy + r * C, width: C, height: C })
            A('rect', 's-accf', { x: gx + c * C, y: gy + r * C, width: C, height: C, style: 'fill-opacity:' + OP[w] })
            if ((q && c === 0) || (!q && r === 0)) svg.T(sv, 't-b mid', gx + c * C + C / 2, gy + r * C + C / 2 + 4, 'W' + w)
          }
        // label text sits on a tinted cell: use the foreground colour
        sv.querySelectorAll('text.t-b.mid').forEach((n) => ((n as SVGElement).style.fill = 'var(--fg)'))
        svg.T(sv, 't-s mid', gx + 2 * C, gy - 6, 'Kᵀ columns →')
        if (t >= 1) A('rect', 's-none', { x: gx - 2, y: gy - 2, width: 4 * C + 4, height: C + 4, rx: 3, style: 'stroke:var(--heat);stroke-width:3' })
        if (t >= 1) svg.T(sv, 't-s t-heat', gx, gy + 4 * C + 16, q ? 'row 0: held by W0 only' : 'row 0: held by W0, W1, W2, W3')
        const oy = gy + 4 * C + 34
        svg.T(sv, 't-s', x0, oy + 14, 'O')
        if (t < 2) {
          A('rect', 's-none', { x: gx, y: oy, width: 4 * C, height: 22, rx: 3, style: 'stroke:var(--line-strong);stroke-dasharray:3 2' })
        } else if (q) {
          for (let w = 0; w < 4; w++) {
            A('rect', 's-box', { x: gx + w * C, y: oy, width: C, height: 22 })
            A('rect', 's-accf', { x: gx + w * C, y: oy, width: C, height: 22, style: 'fill-opacity:' + OP[w] })
            A('text', 't t-s mid', { x: gx + w * C + C / 2, y: oy + 15, style: 'fill:var(--fg)' }, 'rows W' + w)
          }
          if (t >= 3) svg.T(sv, 't-b t-acc', gx, oy + 40, 'finished, no cross-warp sync')
        } else if (t === 2) {
          for (let w = 3; w >= 0; w--) {
            A('rect', 's-box', { x: gx + w * 4, y: oy - w * 4 + 6, width: 4 * C - 12, height: 22 })
            A('rect', 's-accf', { x: gx + w * 4, y: oy - w * 4 + 6, width: 4 * C - 12, height: 22, style: 'fill-opacity:' + OP[w] })
          }
          svg.T(sv, 't-s', gx, oy + 44, '4 partial O’s, one per warp')
        } else {
          A('rect', 's-heat', { x: gx, y: oy, width: 4 * C, height: 22, rx: 3 })
          svg.T(sv, 't-s mid', gx + 2 * C, oy + 15, 'summed via shared memory')
          svg.T(sv, 't-b t-heat', gx, oy + 40, 'write smem, barrier, read, add')
        }
      }
      return t === 0 ? 'Four warps share one tile of S. Press Step to walk through one inner-loop iteration.' : WPT[t - 1]
    },
  })
  return (
    <Fig
      id="wp-fig"
      ref={anim.ref}
      controls={<Controls anim={anim} label="Warp partitioning animation controls" showBack />}
      readout={<Readout ref={anim.readout} live />}
      caption={
        <>
          <strong>Darker shades are different warps (W0 to W3).</strong> The S tile is split into four bands. In FA1 a row of S is spread over all four warps, so row statistics and output rows need cross-warp combining. In FA2 each row lives in one warp, so softmax and PV stay inside the warp.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 760 404"
        role="img"
        aria-label="Two panels compare how four warps share one 64 by 64 score tile. On the left, FlashAttention splits the tile by columns, so each warp holds part of every row and partial outputs must be combined through shared memory. On the right, FlashAttention-2 splits the tile by rows, so each warp owns whole rows and no cross-warp combine is needed."
      />
    </Fig>
  )
}

export default function F07Fa2() {
  return (
    <div className="fl">
      <p>FlashAttention fixed the bytes but the original kernel still left speed on the table. The FlashAttention-2 paper (Dao, 2023) says the original reaches only 25 to 40% of the theoretical maximum FLOPs/s, and that FlashAttention-2 gets around a 2× speedup over it, reaching 50 to 73% on A100. It attributes the gap to work partitioning, and makes three changes.</p>

      <H3>1. Fewer non-matmul FLOPs</H3>
      <p>The paper's argument: an A100 does 312 TFLOP/s of fp16 matmul on Tensor Cores but only 19.5 TFLOP/s of non-matmul fp32 work, so each non-matmul FLOP costs about 16 times as much as a matmul FLOP. The inner loop of the algorithm contains exps, maxes, sums and rescales, all non-matmul. Two tweaks shrink them:</p>
      <ul>
        <li>Keep the output unnormalized (<code>õ</code> in section 02) and divide by ℓ once at the end, instead of rescaling by ℓ<sub>old</sub>/ℓ<sub>new</sub> every iteration.</li>
        <li>Save only the logsumexp L for backward instead of both max and sum.</li>
      </ul>

      <H3>2. Parallelize over sequence length, with the loops swapped</H3>
      <p>FlashAttention (v1) launched one thread block per (batch, head). With batch 1 and 16 heads on a 108-SM A100, most SMs sit idle, and long sequences (which force small batches) make it worse. FlashAttention-2 makes the outer loop run over Q blocks and gives each its own thread block, so the grid is (Q blocks) × (batch · heads), which is exactly the grid of the Triton kernel in section 05. The paper notes the outer loop over sequence length is embarrassingly parallel because rows of O are independent, and credits Phil Tillet's Triton implementation for the idea of parallelizing over sequence length. The loop swap also means the running m, ℓ, õ of a row stay in registers of one thread block, with no need to write and reload them between K/V blocks, as the K/V-outer order of v1 required.</p>
      <p>In the backward pass the roles reverse: each thread block takes a column block of the attention matrix, with dQ accumulated across blocks.</p>

      <H3>3. Split the work across warps along Q, not along K</H3>
      <p>Inside one thread block (typically 4 or 8 warps) the work has to be divided among warps. The paper contrasts two schemes for the forward pass:</p>
      <ul>
        <li><strong>FlashAttention (split-K):</strong> K and V are divided across the 4 warps, all warps see Q. Each warp computes a slice of QKᵀ, then multiplies by its slice of V. Every warp ends up with a partial sum of the same output rows, so the warps must write their partial results to shared memory, synchronize, and add them. The paper says these shared-memory reads and writes slow the forward pass.</li>
        <li><strong>FlashAttention-2 (split-Q):</strong> Q is divided across the warps, K and V are visible to all. Each warp computes a slice of QKᵀ for its own rows and multiplies by the whole V tile to get its own rows of O. Rows are independent, so there is no communication between warps.</li>
      </ul>

      <WarpFigure />

      <p>Split-Q has a second benefit that the figure hints at: the softmax needs a row max and row sum. With split-Q, those reductions run inside one warp (a few register shuffles, as in the CUDA pseudocode). With split-K they would also cross warps.</p>
      <p>The paper also notes that larger tiles reduce shared-memory traffic but raise register use, and that block sizes (typically 64 or 128 by 64 to 128) are chosen per head dimension and device. It reports up to 230 TFLOPs/s (73% of the A100 peak) for the forward pass, and up to 225 TFLOPs/s per A100 (72% model FLOPs utilization) in end-to-end GPT-style training, up to 1.3× faster than FlashAttention and 2.8× faster than a baseline without FlashAttention (paper's figures, for 1.3B and 2.7B models).</p>

      <Checks>
        <Check q="Why does FA2 help most at long sequence and small batch?">
          <p>FA1 parallelized over batch × heads only. At small batch, the thread-block count can be below the SM count. FA2 adds N/BLOCK_M more independent programs, which fills the machine.</p>
        </Check>
        <Check q="Does split-Q mean each warp reads a different part of K and V?">
          <p>No. All warps read the same K and V tiles from shared memory (read-only), and each applies them to its own Q rows. Reading shared data is fine; it is the combining of partial results that costs synchronization.</p>
        </Check>
      </Checks>
    </div>
  )
}
