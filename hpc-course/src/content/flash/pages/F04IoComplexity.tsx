import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Readout, Refresher, Term, Widget } from '../../../components'
import '../flash.css'

const fmtB = (b: number) => (b >= 2 * Math.pow(2, 30) ? (b / Math.pow(2, 30)).toFixed(1) + ' GiB' : (b / Math.pow(2, 20)).toFixed(0) + ' MiB')

function IoCalculator() {
  const [nExp, setNExp] = useState(13)
  const [d, setD] = useState(128)
  const [br, setBr] = useState(128)
  const N = Math.pow(2, nExp)
  const std = (4 * N * d + 4 * N * N) * 2
  const fl = (2 * N * d + Math.ceil(N / br) * 2 * N * d) * 2
  const sMat = N * N * 2
  return (
    <Widget title="HBM traffic per head, standard vs tiled (fp16)">
      <div className="fl-ctl">
        <label>
          N <input type="range" min={9} max={16} step={1} value={nExp} onChange={(e) => setNExp(Number(e.target.value))} aria-label="Sequence length as a power of two" /> <span className="val">{N}</span>
        </label>
        <label>
          d{' '}
          <select value={d} onChange={(e) => setD(Number(e.target.value))} aria-label="Head dimension">
            <option>64</option>
            <option>128</option>
          </select>
        </label>
        <label>
          B<sub>r</sub>{' '}
          <select value={br} onChange={(e) => setBr(Number(e.target.value))} aria-label="Q tile rows">
            <option>64</option>
            <option>128</option>
            <option>256</option>
          </select>
        </label>
      </div>
      <div className="ladder" aria-hidden="true">
        <div className="rung"><span className="nm">Standard</span><div className="bar slow" style={{ width: '100%' }}><span>4Nd + 4N² elements</span></div><span className="sz">{fmtB(std)}</span></div>
        <div className="rung"><span className="nm">Tiled</span><div className="bar" style={{ width: Math.max(1.5, (fl / std) * 100) + '%' }}><span>2Nd + (N/Bᵣ)·2Nd</span></div><span className="sz">{fmtB(fl)}</span></div>
      </div>
      <Readout live>
        N = {N}, d = {d}, B<sub>r</sub> = {br}: standard <b>{fmtB(std)}</b>, tiled <b>{fmtB(fl)}</b> per head, a <b>{(std / fl).toFixed(1)}×</b> reduction (large-N limit 2B<sub>r</sub>/d = {((2 * br) / d).toFixed(1)}×).
        <br />
        Memory for S alone: <span className="hot">{fmtB(sMat)}</span> per head in standard attention, 0 in the tiled kernel (it works on one tile at a time in SRAM). K/V re-reads are an upper bound, since many are served from L2.
      </Readout>
    </Widget>
  )
}

export default function F04IoComplexity() {
  return (
    <div className="fl">
      <Refresher>
        <p>Module 02 defined the <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">roofline</Link>: time is set by bytes moved when intensity is low. <Link to="/deep/flash/01-attention-recap">Section 01</Link> counted 520 MiB for standard attention, and <Link to="/deep/flash/03-tiled-algorithm">section 03</Link> gave the tiled loop whose traffic this page counts. Tile reuse here is the same idea as in <Link to="/deep/matmul/00-setup#minimum-traffic-and-the-best-possible-intensity">the matmul traffic bound</Link>.</p>
      </Refresher>
      <p>The FlashAttention paper states the result in terms of M, the size of SRAM in elements. Standard attention needs <code>Θ(Nd + N²)</code> HBM accesses (this count is the <Term id="io-complexity">IO complexity</Term>). FlashAttention needs <code>Θ(N²d²/M)</code>. The paper also shows that no exact attention algorithm can beat this bound across a range of M, so the algorithm is optimal in that sense. For typical d (64 to 128) and M (about 100 KB per SM, tens of thousands of elements), d² is much smaller than M, so the second expression is much smaller than N².</p>

      <H3>Where the formula comes from</H3>
      <p>Fix the tile sizes. The Q tile (B<sub>r</sub>×d), K tile and V tile (B<sub>c</sub>×d each) and the S tile (B<sub>r</sub>×B<sub>c</sub>) must all fit in SRAM, which forces B<sub>r</sub>·d and B<sub>c</sub>·d to be on the order of M. In the paper's analysis B<sub>c</sub> = ⌈M/4d⌉ and B<sub>r</sub> = min(⌈M/4d⌉, d). So each tile holds Θ(M/d) rows.</p>
      <p>Now count the traffic for the loop order of section 03. Q is read once and O written once: 2Nd. K and V are streamed through in full once <em>per Q block</em>, and there are N/B<sub>r</sub> Q blocks:</p>
      <div className="fl-eq">
        HBM traffic ≈ 2<i>Nd</i> + (<i>N</i>/B<sub>r</sub>) · 2<i>Nd</i> = Θ(<i>N</i><sup>2</sup><i>d</i> / B<sub>r</sub>)<br />
        with B<sub>r</sub> = Θ(<i>M</i>/<i>d</i>): &nbsp;Θ(<i>N</i><sup>2</sup><i>d</i><sup>2</sup> / <i>M</i>)
      </div>
      <p>The original paper nests the loops the other way (each K/V block is read once, and Q and O are passed over N/B<sub>c</sub> times), which gives the same order. Either way, the number of passes over the big operand equals N divided by the tile height, and the tile height is capped by SRAM. Bigger SRAM, fewer passes.</p>

      <H3>Numbers</H3>
      <p>Standard attention, counted element by element as in the figure of section 01, moves 4Nd + 4N² elements. The calculator below compares that with 2Nd + (N/B<sub>r</sub>)·2Nd for the tiled kernel.</p>
      <IoCalculator />
      <p>At N = 8192, d = 128, B<sub>r</sub> = 128 the tiled kernel moves 260 MiB against 520 MiB, only a factor of two. For N much larger than d the ratio approaches <code>2·B<sub>r</sub>/d</code>. That ratio is the honest summary of the theorem: the saving is the tile height divided by the head dimension. Smaller d or a bigger tile (more SRAM or registers) saves more. Three things push real results beyond this simple count:</p>
      <ul>
        <li>The K and V re-reads are not all served by HBM. Thread blocks working on the same head read the same K and V at about the same time, so a large share hits the L2 cache. The count above is an upper bound on DRAM traffic.</li>
        <li>The standard implementation is worse than the count suggests. Softmax and the two GEMMs are separate kernels with their own launch overhead, and the middle kernel reaches only a fraction of peak bandwidth in practice.</li>
        <li>Memory footprint falls from O(N²) to O(N). This is often the bigger win: at N = 8192 the 128 MiB S matrix per head simply disappears, and so does the limit on context length it implied.</li>
      </ul>
      <p>For measured speed, take the papers' own statements. The FlashAttention paper reports a 3× speedup on GPT-2 (sequence length 1K) and 2.4× on long-range arena (sequence lengths 1K to 4K) over standard implementations, and the FlashAttention-2 paper describes the original as giving 2 to 4× over optimized baselines. These depend on hardware and shapes, so treat them as the papers' claims, not as predictions for your GPU.</p>

      <GoesWrong
        title="Expecting the N/d speedup, then seeing almost nothing at d = 128"
        symptom={<>A hand-written tiled kernel with 64-row Q tiles and head dimension 128 benchmarks no faster than the unfused version on a short sequence, even though S is never written to HBM.</>}
        cause={<>The traffic ratio for large N is about 2·B<sub>r</sub>/d. With B<sub>r</sub> = 64 and d = 128 that is 1, so the K/V re-reads cost as many bytes as S and P did. Large d eats the tile height, since the Q, K and V tiles all scale with d and must fit in SRAM.</>}
        fix={<>Raise B<sub>r</sub> (more registers or shared memory per block, fewer stages), rely on L2 hits for the K/V re-reads, and measure with a profiler's DRAM bytes, not from the formula. The footprint win (no N×N allocation) holds regardless of tile size.</>}
      />

      <InTheWild title="What the paper measured">
        <p>Figure 2 (left) of the FlashAttention paper profiles GPT-2 medium (sequence length 1024, head dimension 64, 16 heads, batch 64, A100), forward plus backward. Standard attention: 66.6 GFLOPs, 40.3 GB of HBM reads and writes, 41.7 ms. FlashAttention: 75.2 GFLOPs (more, because of recomputation), 4.4 GB, 7.3 ms. FLOPs went up 13% while traffic fell about 9x and runtime fell about 5.7x, which is the whole argument in one row.</p>
      </InTheWild>

      <InPractice>
        <p>When a kernel is slow, count bytes before FLOPs. For attention the question is how many times the big operand streams through HBM, and the answer is N divided by the tile height. Anything that grows the tile (smaller head dimension, more SRAM, fewer pipeline stages) cuts traffic, and anything that forces a re-read (an explicit mask, a separate softmax kernel) adds it.</p>
      </InPractice>

      <Checks>
        <Check q="If SRAM per SM doubled, what happens to the tiled kernel's HBM traffic?">
          <p>B<sub>r</sub> can roughly double, so the number of passes over K and V halves and the K/V traffic halves. Compute is unchanged. This is one reason newer GPUs with larger shared memory and register files help attention.</p>
        </Check>
        <Check q="Does FlashAttention reduce FLOPs?">
          <p>No. It does the same matmul FLOPs (slightly more non-matmul work, and more matmul work in backward because of recomputation). The speedup comes entirely from moving fewer bytes and from fusing the three kernels.</p>
        </Check>
      </Checks>
      <FurtherReading
        items={[
          { title: 'FlashAttention (arXiv 2205.14135), Section 3.2', href: 'https://arxiv.org/abs/2205.14135', why: 'Theorem 2 and the lower bound, with the profile of FLOPs against HBM traffic against runtime.' },
        ]}
      />
    </div>
  )
}
