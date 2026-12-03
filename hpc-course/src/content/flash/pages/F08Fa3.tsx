import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Controls, Fig, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Note, Readout, ReadingPaper, Refresher, Term, svg, useAnimation, useUid } from '../../../components'
import '../flash.css'

const FT_T = 18
const FT_G = 2
const FT_X0 = 118
const FT_U = 35

type Block = { w: number; k: 'g' | 's'; a: number; b: number }

function ftSched(nWG: number, s: number): Block[] {
  let tensorFree = 0
  const ready = [0, 0]
  const blocks: Block[] = []
  let guard = 0
  while (guard++ < 400) {
    let w = 0
    if (nWG === 2 && ready[1] < ready[0]) w = 1
    if (ready[w] >= FT_T) {
      if (nWG === 1 || ready[1 - w] >= FT_T) break
      w = 1 - w
    }
    const st = Math.max(ready[w], tensorFree)
    const en = st + FT_G
    blocks.push({ w, k: 'g', a: st, b: en })
    tensorFree = en
    blocks.push({ w, k: 's', a: en, b: en + s })
    ready[w] = en + s
  }
  return blocks
}

function PingPongFigure() {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)
  const [nWG, setNWG] = useState(2)
  const [s, setS] = useState(1)

  const anim = useAnimation({
    steps: FT_T * 2,
    intervalMs: 220,
    onFrame: (t) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      const A = (parent: Element, tag: string, cls: string | null, attrs: Record<string, string | number>, text?: string) => svg.S(parent, tag, cls, attrs, text)
      const blocks = ftSched(nWG, s)
      const tp = t / 2
      const clipId = `${uid}clip`
      const defs = A(sv, 'defs', null, {})
      const cp = A(defs, 'clipPath', null, { id: clipId })
      A(cp, 'rect', null, { x: FT_X0, y: 0, width: Math.max(0, tp * FT_U), height: 270 })
      const lanes: [string, number, string][] = [['Producer', 30, 'TMA loads'], ['Warpgroup 1', 84, 'consumer'], ['Warpgroup 2', 138, nWG === 2 ? 'consumer' : '(unused)'], ['Tensor Cores', 204, 'busy']]
      for (const l of lanes) {
        svg.T(sv, 't-b', 8, l[1] + 17, l[0])
        svg.T(sv, 't-s', 8, l[1] + 31, l[2])
        svg.L(sv, 's-grid', FT_X0, l[1] + 38, FT_X0 + FT_T * FT_U, l[1] + 38)
      }
      for (let u = 0; u <= FT_T; u += 2) {
        svg.L(sv, 's-grid', FT_X0 + u * FT_U, 14, FT_X0 + u * FT_U, 246)
        svg.T(sv, 't-s mid', FT_X0 + u * FT_U, 262, String(u))
      }
      const gcl = A(sv, 'g', null, { 'clip-path': `url(#${clipId})` })
      const per = nWG === 2 ? Math.max(FT_G + s, 2 * FT_G) / 2 : FT_G + s
      for (let k = 0, tt = 0; tt < FT_T; k++, tt = k * per) {
        svg.R(gcl, 's-box', FT_X0 + tt * FT_U + 1, 36, Math.min(FT_U * 1, FT_U * per) - 3, 22, 3)
        A(gcl, 'text', 't t-s', { x: FT_X0 + tt * FT_U + 5, y: 51, style: 'font-size:9.5px' }, 'KV' + k)
      }
      let busy = 0
      const W0 = 6
      const W1 = 18
      for (const b of blocks) {
        if (b.a >= FT_T) continue
        const y = b.w === 0 ? 84 : 138
        const e = Math.min(b.b, FT_T)
        const isG = b.k === 'g'
        svg.R(gcl, isG ? 's-acc' : 's-heat', FT_X0 + b.a * FT_U + 1, y + 4, (e - b.a) * FT_U - 2, 30, 3)
        if (e - b.a >= 0.75) svg.T(gcl, 't-s mid', FT_X0 + ((b.a + e) / 2) * FT_U, y + 23, isG ? 'GEMM' : e - b.a >= 1.75 ? 'softmax' : 'exp')
        if (isG) {
          svg.R(gcl, 's-accf', FT_X0 + b.a * FT_U + 1, 208, (e - b.a) * FT_U - 2, 26, 3)
          busy += Math.max(0, Math.min(b.b, W1) - Math.max(b.a, W0))
        }
      }
      if (t < FT_T * 2) A(sv, 'line', 's-lineheat', { x1: FT_X0 + tp * FT_U, y1: 14, x2: FT_X0 + tp * FT_U, y2: 246, style: 'stroke-width:2' })
      const util = (busy / (W1 - W0)) * 100
      const ideal = Math.min(1, (nWG * FT_G) / (FT_G + s)) * 100
      return (
        (nWG === 1
          ? `<b>One warpgroup.</b> GEMM (2 units), then softmax (${s.toFixed(2)} units); the Tensor Cores wait during every softmax block.`
          : "<b>Ping-pong.</b> Warpgroup 2's GEMM runs while warpgroup 1 does softmax, then they swap.") +
        `<br>Tensor Core busy in steady state (t = 6 to 18): <b>${util.toFixed(0)}%</b>` +
        (nWG === 2 && ideal < 99.5 ? ' <span class="hot">(softmax is too long to hide completely with two groups)</span>' : '') +
        (nWG === 2 && ideal >= 99.5 ? ' (softmax fully hidden)' : '') +
        `<br>Time ${tp.toFixed(1)} of ${FT_T}.`
      )
    },
  })

  const { redraw } = anim
  useEffect(() => redraw(), [nWG, s, redraw])

  return (
    <Fig
      id="ft-fig"
      ref={anim.ref}
      controls={
        <Controls anim={anim} label="Ping-pong timeline controls" showBack speeds={[0.5, 1, 2]}>
          <label>
            Schedule{' '}
            <select value={nWG} onChange={(e) => setNWG(Number(e.target.value))} aria-label="Schedule">
              <option value={1}>One warpgroup: GEMM then softmax, serial</option>
              <option value={2}>Two warpgroups, ping-pong</option>
            </select>
          </label>
          <label>
            Softmax time{' '}
            <input type="range" min={0.5} max={3} step={0.25} value={s} onChange={(e) => setS(Number(e.target.value))} aria-label="Softmax duration in units where one GEMM block is 2" />{' '}
            <span className="val">{s.toFixed(2)}</span>
          </label>
        </Controls>
      }
      readout={<Readout ref={anim.readout} live />}
      caption={
        <>
          <strong>Schematic, not measured.</strong> One GEMM block takes 2 time units; the softmax slider sets the exp work in the same units. The schedule is produced by a small simulator: each warpgroup runs GEMM then softmax in a loop, and the Tensor Core serves one GEMM at a time. Slide the softmax time up and watch the point where two warpgroups can no longer hide it.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 760 270"
        role="img"
        aria-label="Timeline of a producer warpgroup issuing TMA loads, two consumer warpgroups alternating GEMM and softmax blocks, and a Tensor Core lane showing when matrix math is running. With ping-pong scheduling the Tensor Core lane has no gaps."
      />
    </Fig>
  )
}

export default function F08Fa3() {
  return (
    <div className="fl">
      <Refresher>
        <p><Link to="/deep/flash/07-flashattention-2">FlashAttention-2</Link> fixed the work split but still leaves softmax and matmul taking turns. This page uses the Hopper features covered conceptually in <Link to="/deep/matmul/10-tensor-cores#hopper-tma-wgmma-and-warp-specialization-conceptual">the matmul deep dive</Link> (TMA, wgmma, warp specialization), and the FP8 formats from <Link to="/course/08-ai-silicon#the-precision-race">the AI silicon module</Link>.</p>
      </Refresher>
      <p>The FlashAttention-3 paper (Shah et al., 2024) starts from a measurement: FlashAttention-2 reaches only about 35% utilization on an H100. The kernel was designed for Ampere. Hopper adds hardware that makes data movement and matrix math <em>asynchronous</em>, and the paper builds the algorithm around it. Its headline results on an H100 SXM5: FP16 forward reaches up to 740 TFLOPs/s (75% utilization), a 1.5 to 2.0× speedup over FlashAttention-2, and FP8 reaches close to 1.2 PFLOPs/s. Backward gets 1.5 to 1.75×.</p>

      <H3>Three Hopper features it uses</H3>
      <ul>
        <li><strong><Term id="wgmma">WGMMA</Term></strong>: a matrix-multiply instruction issued by a <em><Term id="warpgroup">warpgroup</Term></em> (4 warps, 128 threads) that runs asynchronously on the Tensor Cores. The warps can do other work while it executes, and wait on it later.</li>
        <li><strong><Term id="tma">TMA</Term></strong> (Tensor Memory Accelerator): a hardware unit that copies whole tiles between HBM and shared memory. One thread issues the copy and the hardware does the address generation and transfer.</li>
        <li><strong>Register reallocation</strong> (<code>setmaxnreg</code>): lets a warpgroup that only moves data give up registers to the warpgroups that compute.</li>
      </ul>

      <H3>1. Warp specialization: producers and consumers</H3>
      <p>In FA2 every warp loads data, computes, and waits. In FA3 a thread block is divided by role (<Term id="warp-specialization">warp specialization</Term>). A <strong>producer</strong> warpgroup issues TMA loads of K and V tiles into a circular buffer of shared-memory stages, and signals when a stage is full. <strong>Consumer</strong> warpgroups wait for a stage, run WGMMA on it, do the softmax, and release the stage. Because loads run ahead into the buffer, memory latency is hidden. The producer needs few registers; the consumers need many, which is what <code>setmaxnreg</code> rebalances.</p>

      <H3>2. Ping-pong scheduling between two warpgroups</H3>
      <p>The paper's motivating numbers: an H100 SXM5 offers 989 TFLOPS of FP16 matmul but only 3.9 TFLOPS of special functions such as the exponential (16 operations per SM per clock times 132 SMs times 1830 MHz). For head dimension 128 there are 512× more matmul FLOPs than exponentials, but the exponential has 256× lower throughput, so the exps alone can take about 50% as long as the matmuls. In FP8 the matmul rate doubles and the exp rate does not, which makes it worse.</p>
      <p>The exponentials run on a different hardware unit from the Tensor Cores, the <Term id="multi-function-unit">multi-function unit</Term>. So while one warpgroup does softmax, another can keep the Tensor Cores busy with its GEMMs. The kernel uses barriers (<Term id="ping-pong-scheduling">ping-pong scheduling</Term>) to force warpgroup 1's GEMMs to be issued before warpgroup 2's, so that warpgroup 1's softmax lines up with warpgroup 2's GEMMs, then the roles swap. The paper reports that this raised FP16 forward throughput (head dim 128, sequence length 8192) from 570 to 620 to 640 TFLOPS, while noting that real scheduling is less clean than the diagram.</p>
      <p>Within one warpgroup the paper adds a second overlap: a two-stage pipeline in which WGMMA computes the next score block asynchronously while the current block's softmax runs. Its ablation (Table 2) lists 661 TFLOPs/s for the full kernel, 582 without the GEMM-softmax pipelining and without warp specialization, and 570 with pipelining but no warp specialization.</p>

      <PingPongFigure />

      <H3>3. FP8, block quantization and incoherent processing</H3>
      <p><Term id="fp8">FP8</Term> Tensor Cores double matmul throughput but E4M3 keeps only 3 mantissa bits and large models have outlier activations that wreck a single per-tensor scale. FA3 uses two remedies. <strong><Term id="block-quantization">Block quantization</Term></strong> keeps one scale per block of Q, K and V (the blocks of the tiling) instead of one per tensor; the scale of a block of S is applied at no extra cost because the algorithm already works block by block. <strong><Term id="incoherent-processing">Incoherent processing</Term></strong> multiplies Q and K by the same random orthogonal matrix M before quantizing. Since MMᵀ = I, <code>(QM)(KM)ᵀ = QKᵀ</code> and the attention output is unchanged, but each entry of QM is a mix of many entries of Q, which spreads outliers out. The paper chooses M as random ±1 diagonal matrices times a Hadamard matrix, which can be applied in O(d log d) and fused with the rotary embedding.</p>
      <p>On an outlier-heavy test input, the paper reports that FP8 FlashAttention-3 is 2.6× more accurate than a baseline FP8 attention with per-tensor scaling. It also had to bridge a layout mismatch: the FP32 accumulator layout of the first GEMM does not match the FP8 operand layout the second GEMM expects, so the kernel permutes V in a matching way (details in the paper).</p>

      <ReadingPaper
        paper="Shah, Bikshandi, Zhang, Thakkar, Ramani, Dao. FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision. NeurIPS 2024"
        href="https://arxiv.org/abs/2407.08608"
        read={[
          <>Section 1 (Introduction), for the 35% utilization starting point and the contribution list.</>,
          <>Section 3.1 with Algorithm 1 (warp specialization, CTA view) and Figure 1 (ping-pong).</>,
          <>Section 3.2 with Figure 2 (two-stage pipelining) and Section 3.3, the paragraphs on block quantization and incoherent processing.</>,
          <>Section 4.2 (Table 2, ablation) and Section 4.3 (Table 3, numerical error).</>,
        ]}
        skip={[
          <>Section 2.2 (GPU hardware primer) if you read the matmul deep dive.</>,
          <>The layout transformation part of Section 3.3 (Figures 3 and 4, byte permutes, in-kernel V transpose) on a first pass.</>,
          <>Appendix B (Algorithm 3 backward, Algorithm 4 three-stage pipelining) and the full benchmark plots.</>,
        ]}
        notation={[
          [<>CTA</>, <>thread block</>, <>NVIDIA's term; the paper's Algorithm 1 is a view of one CTA.</>],
          [<>SS-GEMM and RS-GEMM</>, <>matmul with both operands in shared memory, or with the first in registers</>, <>S = QKᵀ reads Q and K from shared memory; P·V takes P straight from registers.</>],
          [<>Q<sub>i</sub>, K<sub>j</sub>, V<sub>j</sub>, S<sub>i</sub><sup>(j)</sup>, P<sub>i</sub><sup>(j)</sup>, O<sub>i</sub>, ℓ<sub>i</sub>, m<sub>i</sub>, L<sub>i</sub></>, <>the same names as FlashAttention-2 and this course</>, <>O is kept unnormalized in the loop and divided by ℓ at the end (Algorithm 1, last lines).</>],
          [<>pingpong</>, <>the two-warpgroup schedule</>, <>One word in the paper; "ping-pong" here.</>],
        ]}
        keyFigure={<>Figure 1: pingpong scheduling for two warpgroups. The softmax of one warpgroup is drawn under the GEMMs of the other. The paper warns that real schedules are less clean than the drawing, and Table 2 is the evidence that the two overlap techniques matter.</>}
        claims={[
          [<>FP16 forward reaches up to 740 TFLOPs/s (75% of peak) on an H100, 1.5 to 2.0x faster than FlashAttention-2; backward is 1.5 to 1.75x faster; FP8 gets close to 1.2 PFLOPs/s.</>, <>Section 4.1 benchmarks (Figures 5 to 7) on H100 SXM5, sequence lengths 512 to 16k with 16k total tokens, head dimensions 64, 128 and 256.</>],
          [<>Warp specialization plus GEMM-softmax pipelining reach 661 TFLOPs/s on a non-causal FP16 forward; without either it is 582, and with pipelining alone 570.</>, <>Table 2, with batch 4, sequence length 8448, 16 heads, head dimension 128.</>],
          [<>FP8 attention with block quantization and incoherent processing has 2.6x lower numerical error than per-tensor FP8.</>, <>Table 3: RMSE 9.1e-3 against 2.4e-2, on inputs with a 0.1% chance of large outliers added to standard normal values.</>],
        ]}
      />

      <GoesWrong
        title="FP8 attention loses accuracy on outliers"
        symptom={<>A model quantized to FP8 for attention scores fine on a clean benchmark but its outputs drift on real activations, with some tokens badly wrong. A sweep shows the error grows with the largest activation, not the typical one.</>}
        cause={<>E4M3 has 3 mantissa bits, and a single per-tensor scale is set by the largest value. A few outliers force a coarse scale, and most entries land on a handful of levels. The paper's test uses N(0,1) plus rare N(0,100) outliers: baseline per-tensor FP8 has RMSE 2.4e-2, while FlashAttention-3 gets 9.1e-3. Turning off incoherent processing alone brings the error back to 2.4e-2.</>}
        fix={<>Use one scale per block, and rotate Q and K by a random orthogonal (Hadamard-based) matrix before quantizing, as in this section. When evaluating FP8, test on outlier-heavy real activations, not only on random data.</>}
      />
      <GoesWrong
        title="Running the Hopper kernel on the wrong GPU or toolkit"
        symptom={<>Building or importing the FlashAttention-3 module fails on an A100 or an RTX card, or no supported kernel is found; on an H100 the build fails with an old CUDA toolkit.</>}
        cause={<>The kernel depends on Hopper-only instructions (WGMMA, TMA, setmaxnreg). At the time of writing the repository README labels it a beta for H100 and H800 with CUDA 12.3 or newer.</>}
        fix={<>Use FlashAttention-2 (or PyTorch's fused attention) on Ampere and Ada, and check the README for current requirements before you pin versions.</>}
      />

      <Note label="Version scope">
        <p>This page covers the three published FlashAttention papers (2022, 2023, 2024). Later kernels and libraries target newer GPUs, and their details are not covered here because they were not checked against a paper for this page.</p>
      </Note>

      <InTheWild title="FlashAttention-3 in the repository">
        <p>The flash-attention repository ships FlashAttention-3 under a <code>hopper</code> directory, labeled a beta for H100 and H800 GPUs, with FP16 and BF16 forward and backward and FP8 forward. The README also lists a FlashAttention-4 written in CuTeDSL for Hopper and Blackwell, which this page does not cover.</p>
      </InTheWild>

      <InPractice>
        <p>If you train or serve on H100s, the attention kernel is worth checking: an Ampere-era kernel can leave more than half the Tensor Core peak unused. On A100 and older GPUs nothing here applies. For FP8, treat accuracy as a measurement to take on your own data. The method is not a drop-in switch, and per-block scales and rotations are what make it viable.</p>
      </InPractice>

      <Checks>
        <Check q="Why can softmax overlap with a GEMM at all, given softmax depends on the GEMM output?">
          <p>Inside one warpgroup it cannot, without pipelining. Across warpgroups it can: warpgroup 1's softmax depends on warpgroup 1's GEMM, but warpgroup 2's GEMM is independent work on different Q rows. Ping-pong schedules them so the dependency chains interleave.</p>
        </Check>
        <Check q="In the figure, with softmax time 1 and two warpgroups, is the Tensor Core ever idle in steady state? And at softmax time 3?">
          <p>At 1 it stays busy: the two groups together offer 4 units of GEMM per 3-unit loop. At 3 each loop is 5 units long and offers 4 units of GEMM, so the Tensor Core idles about 20% of the time. Hiding more would need a bigger overlap, such as the intra-warpgroup pipelining.</p>
        </Check>
      </Checks>
      <FurtherReading
        items={[
          { title: 'FlashAttention-3 (arXiv 2407.08608)', href: 'https://arxiv.org/abs/2407.08608', why: 'Section 3 is the clearest description of producer, consumer and ping-pong scheduling on Hopper.' },
          { title: 'Dao-AILab/flash-attention, hopper directory notes', href: 'https://github.com/Dao-AILab/flash-attention', why: 'Current status, requirements and install steps for the Hopper kernel.' },
        ]}
      />
    </div>
  )
}
