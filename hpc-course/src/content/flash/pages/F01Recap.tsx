import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Controls, Fig, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Note, Readout, Refresher, Table, Term, svg, useAnimation } from '../../../components'
import '../flash.css'

type Xfer = { n: string; mb: number; rd: boolean; txt: string }
const HB: Xfer[] = [
  { n: 'read Q, K', mb: 4, rd: true, txt: 'Kernel 1 reads Q and K (2 MiB each) from HBM and computes S = QKᵀ/√d.' },
  { n: 'write S', mb: 128, rd: false, txt: 'Kernel 1 writes the 8192×8192 matrix S to HBM: 128 MiB.' },
  { n: 'read S', mb: 128, rd: true, txt: 'Kernel 2 (softmax) reads all of S back: another 128 MiB.' },
  { n: 'write P', mb: 128, rd: false, txt: 'Kernel 2 writes P = softmax(S) to HBM: 128 MiB.' },
  { n: 'read P, V', mb: 130, rd: true, txt: 'Kernel 3 reads P (128 MiB) and V (2 MiB) and computes O = PV.' },
  { n: 'write O', mb: 2, rd: false, txt: 'Kernel 3 writes O: 2 MiB.' },
]

function HbmFigure() {
  const svgRef = useRef<SVGSVGElement>(null)
  const anim = useAnimation({
    steps: 6,
    intervalMs: 1500,
    onFrame: (t) => {
      const sv = svgRef.current
      if (!sv) return
      const A = (tag: string, cls: string | null, attrs: Record<string, string | number>, text?: string) => svg.S(sv, tag, cls, attrs, text)
      svg.wipe(sv)
      svg.R(sv, 's-panel', 20, 20, 300, 250, 8)
      A('text', 't-h', { x: 34, y: 46 }, 'HBM')
      svg.R(sv, 's-box', 520, 90, 220, 120, 8)
      A('text', 't-h', { x: 534, y: 116 }, 'SMs')
      svg.T(sv, 't-s', 534, 136, 'registers, SRAM, Tensor Cores')
      const cur = t > 0 ? HB[t - 1] : null
      svg.T(sv, 't-s', 534, 160, cur ? (t <= 2 ? 'kernel 1: S = QKᵀ' : t <= 4 ? 'kernel 2: softmax' : 'kernel 3: O = PV') : 'idle')
      const small = (x: number, y: number, lab: string, on: boolean) => {
        svg.R(sv, on ? 's-acc' : 's-box', x, y, 14, 14, 2)
        svg.T(sv, 't-s mid', x + 7, y + 28, lab)
      }
      small(36, 66, 'Q', true)
      small(66, 66, 'K', true)
      small(96, 66, 'V', true)
      small(250, 66, 'O', t >= 6)
      const big = (x: number, y: number, lab: string, on: boolean) => {
        svg.S(sv, 'rect', on ? 's-heat' : 's-box', { x, y, width: 112, height: 112, rx: 4, style: on ? '' : 'fill:none;stroke-dasharray:4 3' })
        svg.T(sv, 't-b mid', x + 56, y + 52, lab)
        svg.T(sv, 't-s mid', x + 56, y + 68, on ? '128 MiB' : 'not yet written')
      }
      big(36, 130, 'S', t >= 2)
      big(176, 130, 'P', t >= 4)
      if (cur) {
        const w = 2 + (cur.mb / 130) * 9
        const y = 150
        if (cur.rd) {
          svg.S(sv, 'line', 's-lineacc', { style: 'stroke-width:' + w, x1: 326, y1: y, x2: 500, y2: y })
          svg.S(sv, 'polygon', 'ah-acc', { points: `518,${y} 498,${y - 13} 498,${y + 13}` })
        } else {
          svg.S(sv, 'line', 's-lineheat', { style: 'stroke-width:' + w, x1: 516, y1: y, x2: 346, y2: y })
          svg.S(sv, 'polygon', 'ah-heat', { points: `326,${y} 346,${y - 13} 346,${y + 13}` })
        }
        svg.T(sv, 't-b mid ' + (cur.rd ? 't-acc' : 't-heat'), 420, y - 24, cur.n + '  ' + cur.mb + ' MiB')
      } else {
        svg.T(sv, 't-s mid', 420, 150, 'press Step or Play')
      }
      const X0 = 20, W = 720, Y = 300, total = 520
      let acc = 0
      svg.T(sv, 't-s', X0, Y - 8, 'HBM traffic so far (full bar = 520 MiB)')
      svg.S(sv, 'rect', 's-box', { x: X0, y: Y, width: W, height: 18, rx: 3, style: 'fill:none' })
      for (let i = 0; i < t; i++) {
        const sw = (HB[i].mb / total) * W
        svg.S(sv, 'rect', HB[i].rd ? 's-acc' : 's-heat', { x: X0 + (acc / total) * W, y: Y, width: sw, height: 18, style: i === t - 1 ? 'stroke-width:2.5' : '' })
        acc += HB[i].mb
      }
      svg.T(sv, 't-s', X0, Y + 34, '0')
      svg.T(sv, 't-s end', X0 + W, Y + 34, '520 MiB')
      if (!cur) return 'Start. Q, K and V (2 MiB each) sit in HBM. Nothing has moved yet.'
      return (
        `<b>Step ${t} of 6, ${cur.n}.</b> ${cur.txt} Traffic so far: <b>${acc} MiB</b>.` +
        (t === 6 ? '<br>Total 520 MiB (≈545 MB) for 34.4 GFLOP: <span class="hot">63 FLOP/byte</span>. S and P account for 512 of the 520 MiB.' : '')
      )
    },
  })
  return (
    <Fig
      id="hb-fig"
      ref={anim.ref}
      controls={<Controls anim={anim} label="HBM traffic animation controls" showBack speeds={[0.5, 1, 2]} />}
      readout={<Readout ref={anim.readout} live />}
      caption={
        <>
          <strong>Area is proportional to bytes.</strong> The small squares are the 2 MiB inputs and output. S and P are 64 times larger, and each makes a full round trip (written, then read back) through HBM.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 760 350"
        role="img"
        aria-label="Diagram of the standard attention pipeline. HBM on the left holds Q, K, V and, as the pipeline runs, the 128 MiB matrices S and P and the output O. Arrows to the compute units on the right show six HBM transfers totalling 520 MiB. A bar below shows each transfer as a segment, dominated by the S and P round trips."
      />
    </Fig>
  )
}

export default function F01Recap() {
  return (
    <div className="fl">
      <Refresher>
        <p>Module 02 introduced <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">arithmetic intensity and the roofline</Link>: a kernel that does few FLOPs per byte is limited by memory, not math. <Link to="/course/07-triton#flashattention-fusion-taken-to-its-limit">Module 07</Link> sketched FlashAttention as fusion taken to its limit. This page puts real byte counts on that claim, using the <Link to="/deep/mindset/06-memory-spaces">memory ladder</Link> (HBM, then on-chip SRAM) from the mindset deep dive.</p>
      </Refresher>
      <p>For one attention head, the inputs are three matrices <code>Q</code>, <code>K</code>, <code>V</code>, each N×d: N is the sequence length and d the head dimension. A model runs <code>batch × heads</code> independent copies of this computation, so a kernel launches one unit of work per (batch, head) and the analysis below is per head.</p>
      <div className="fl-eq">
        <i>S</i> = <i>Q</i> <i>K</i><sup>T</sup> / √<i>d</i> &nbsp;&nbsp;<span className="cm">N×N scores</span><br />
        <i>P</i> = softmax(<i>S</i>) &nbsp;&nbsp;<span className="cm">row-wise, N×N</span><br />
        <i>O</i> = <i>P</i> <i>V</i> &nbsp;&nbsp;<span className="cm">N×d output</span>
      </div>
      <p>Row i of <code>S</code> holds the scores of query i against every key. Softmax turns each row into weights that sum to 1, and row i of <code>O</code> is the weighted average of the rows of <code>V</code>. With a causal mask, entries with j &gt; i are set to −∞ before the softmax, so token i only sees tokens up to i.</p>

      <H3>The cost of the standard implementation</H3>
      <p>Take N = 8192, d = 128, fp16 (2 bytes per element), one head.</p>
      <Table>
        <thead><tr><th>Quantity</th><th>Arithmetic</th><th>Result</th></tr></thead>
        <tbody>
          <tr><td>Q, K, V or O</td><td className="num">8192 × 128 × 2 B</td><td className="num">2 MiB each</td></tr>
          <tr><td>S (or P)</td><td className="num">8192² × 2 B</td><td className="num"><b>128 MiB each</b></td></tr>
          <tr><td>FLOPs, S = QKᵀ</td><td className="num">2 · N² · d = 2 · 2²⁶ · 2⁷</td><td className="num">17.2 GFLOP</td></tr>
          <tr><td>FLOPs, O = PV</td><td className="num">2 · N² · d</td><td className="num">17.2 GFLOP</td></tr>
          <tr><td>Total matmul FLOPs</td><td className="num">4 · N² · d = 2³⁵</td><td className="num">34.4 GFLOP</td></tr>
        </tbody>
      </Table>
      <p>The factor 2 in <code>2·N²·d</code> counts a multiply and an add for each of the N² · d products. The softmax adds a handful of FLOPs per element of S, tiny next to the matmuls.</p>
      <p>The standard implementation runs three separate kernels: a GEMM for S, a softmax, a GEMM for O. Each kernel reads its inputs from <Term id="hbm">HBM</Term> and writes its result back. Press Play and watch the traffic accumulate.</p>

      <HbmFigure />

      <p>Adding the six transfers: 4 + 128 + 128 + 128 + 130 + 2 = <strong>520 MiB</strong> (about 545 MB) of HBM traffic for 34.4 GFLOP. That is an <Term id="arithmetic-intensity">arithmetic intensity</Term> of 34.4e9 / 545e6 ≈ <strong>63 FLOP/byte</strong>. Module 02 of the <Link to="/course/02-memory-roofline">main course</Link> put the H100 ridge point near 300 FLOP/byte, so the whole pipeline sits well left of the ridge and is <Term id="memory-bound">memory-bound</Term>.</p>
      <p>The per-kernel picture is worse. Using approximate H100 SXM figures (989 TFLOP/s dense fp16 and 3.35 TB/s HBM, vendor numbers; 989 is also the number the FlashAttention-3 paper quotes):</p>
      <Table>
        <thead><tr><th>Kernel</th><th>HBM traffic</th><th>Time at 3.35 TB/s</th><th>Math time at 989 TFLOP/s</th></tr></thead>
        <tbody>
          <tr><td>S = QKᵀ/√d</td><td className="num">4 MiB read + 128 MiB write</td><td className="num">≈ 41 µs</td><td className="num">≈ 17 µs</td></tr>
          <tr><td>P = softmax(S)</td><td className="num">128 MiB read + 128 MiB write</td><td className="num">≈ 80 µs</td><td className="num">≈ 0</td></tr>
          <tr><td>O = PV</td><td className="num">130 MiB read + 2 MiB write</td><td className="num">≈ 41 µs</td><td className="num">≈ 17 µs</td></tr>
          <tr><td><b>Total</b></td><td className="num">520 MiB</td><td className="num"><b>≈ 162 µs</b></td><td className="num">≈ 35 µs</td></tr>
        </tbody>
      </Table>
      <p>The math would take 35 µs if the Tensor Cores were fed continuously. The memory system makes it about 4.6 times slower. These are lower bounds from bandwidth alone; real kernels add launch gaps and imperfect bandwidth.</p>
      <p>The second cost is capacity. S alone is 128 MiB per head at N = 8192. A batch of 4 with 32 heads holds 128 matrices, so S takes 16 GiB, and P and the saved softmax output for backward take as much again. Memory grows with N², which caps the context length long before compute does.</p>

      <GoesWrong
        title="Saving P for the backward pass: out of memory at long sequence"
        symptom={<>Training works at N = 2048, then <code>torch.cuda.OutOfMemoryError</code> appears at N = 16384 even with a small batch. The memory report shows one allocation of tens of GiB inside the attention module.</>}
        cause={<>A hand-written attention (<code>softmax(q @ k.T) @ v</code>) lets autograd keep S and P for backward. At N = 16384 and fp16, one N×N matrix is 512 MiB per head. Batch 4 with 32 heads is 128 matrices, so 64 GiB for S alone, and P doubles it. The growth is N², so doubling the context quadruples it.</>}
        fix={<>Call <code>torch.nn.functional.scaled_dot_product_attention</code>, which dispatches to a fused kernel that never materializes S or P (sections 03 and 06). Check that the fused path is really taken, since PyTorch silently falls back to the math backend when no fused kernel fits.</>}
      />

      <Note label="The idea in one sentence">
        <p>Do the three steps inside one <Term id="kernel-fusion">kernel</Term>, one tile at a time, so S and P live only in on-chip SRAM and registers. The obstacle is softmax, which seems to need an entire row of S before it can produce anything. Section 02 removes that obstacle.</p>
      </Note>

      <InTheWild title="PyTorch picks a fused attention kernel for you">
        <p>PyTorch's <code>scaled_dot_product_attention</code> has three implementations according to its documentation: a FlashAttention-2 kernel, a memory-efficient attention kernel, and a plain C++ (math) fallback that does materialize the N×N matrix. All are enabled by default and one is chosen from the inputs, device and dtype. The <code>torch.nn.attention.sdpa_kernel</code> context manager restricts the choice, and disabling the math backend makes PyTorch warn with the reasons if no fused kernel fits.</p>
      </InTheWild>

      <InPractice>
        <p>Never write attention as three tensor operations on long sequences. Use the fused call, and when you profile a model, look for a large <code>softmax</code> kernel and N×N-sized allocations: they mean the fused path was not taken. For a quick estimate of whether a shape is worth fusing, compute S in bytes (N² × 2 per head in fp16) and compare it with Q, K, V.</p>
      </InPractice>

      <Checks>
        <Check q="Why is the softmax kernel the most expensive of the three even though it does almost no math?">
          <p>It moves the most bytes: it reads all of S and writes all of P, 256 MiB, with only a few FLOPs per element. Its time is pure HBM bandwidth.</p>
        </Check>
        <Check q="Does a larger head dimension d make the standard implementation more or less memory-bound?">
          <p>Less. The N² traffic for S and P is independent of d, while the FLOPs grow with d, so intensity rises. FlashAttention matters most for small d and long N.</p>
        </Check>
      </Checks>
      <FurtherReading
        items={[
          { title: 'Dao et al., FlashAttention (arXiv 2205.14135)', href: 'https://arxiv.org/abs/2205.14135', why: 'The paper that made this byte counting the central argument; section 2 covers the standard implementation.' },
          { title: 'Horace He, Making Deep Learning Go Brrrr From First Principles', href: 'https://horace.io/brrr_intro.html', why: 'The compute, bandwidth and overhead way of thinking behind this page.' },
        ]}
      />
    </div>
  )
}
