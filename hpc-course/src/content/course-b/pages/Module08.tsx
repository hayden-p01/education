import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, Controls, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Note, ReadingPaper, Readout, Refresher, Table, Term, TryIt, Walk, Widget, svg, useAnimation } from '../../../components'
import '../course-b.css'

/* ---------------- systolic array ---------------- */

const SY_A = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
const SY_B = [[1, 0, 2], [0, 1, 0], [3, 0, 1]]
const SY_N = 3
const SY_TMAX = 3 * SY_N - 2 // last useful cycle is 3n-3; one extra "done" frame

function syPartial(i: number, j: number, t: number): number {
  let s = 0
  for (let k = 0; k < SY_N; k++) if (i + j + k <= t) s += SY_A[i][k] * SY_B[k][j]
  return s
}

function SystolicWidget() {
  const svgRef = useRef<SVGSVGElement>(null)
  const anim = useAnimation({
    steps: SY_TMAX,
    intervalMs: 1100,
    autoplay: false,
    initial: 2,
    hold: 3,
    onFrame: (t) => {
      const sv = svgRef.current
      if (!sv) return
      const { R, T, wipe } = svg
      wipe(sv)
      const n = SY_N
      const gx = 250
      const gy = 150
      const cs = 86
      const slot = 34
      T(sv, 't-s', 20, gy - 14, 'A rows enter →')
      T(sv, 't-s', gx, 20, 'B columns enter ↓')
      for (let i = 0; i < n; i++) {
        for (let d = 1; d <= 4; d++) {
          const k = t + d - i
          const x = gx - d * slot - 4
          const y = gy + i * cs + cs / 2 - 13
          if (k >= 0 && k < n) {
            R(sv, 's-heat', x, y, slot - 6, 26, 3)
            T(sv, 't-s mid', x + (slot - 6) / 2, y + 17, String(SY_A[i][k]))
          }
        }
      }
      for (let j = 0; j < n; j++) {
        for (let d = 1; d <= 4; d++) {
          const k = t + d - j
          const x = gx + j * cs + cs / 2 - 14
          const y = gy - d * 28 - 2
          if (k >= 0 && k < n) {
            R(sv, 's-heat', x, y, 28, 24, 3)
            T(sv, 't-s mid', x + 14, y + 16, String(SY_B[k][j]))
          }
        }
      }
      let active = 0
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const kk = t - i - j
          const on = kk >= 0 && kk < n
          if (on) active++
          const px = gx + j * cs
          const py = gy + i * cs
          R(sv, on ? 's-acc' : 's-box', px + 4, py + 4, cs - 8, cs - 8, 6)
          T(sv, 't-s', px + 12, py + 22, `PE ${i},${j}`)
          if (on) T(sv, 't-acc mid', px + cs / 2, py + 46, `${SY_A[i][kk]}×${SY_B[kk][j]}`)
          T(sv, 't-b mid', px + cs / 2, py + 70, 'c=' + syPartial(i, j, t))
        }
      if (t > 3 * n - 3)
        return '<b>Finished.</b> Every PE holds its element of C = A·B = [[10,2,5],[22,5,14],[34,8,23]]. 27 multiply-adds in 7 cycles on 9 PEs; each input value was read from memory once.'
      return `Cycle ${t}: <b>${active} of 9</b> PEs busy. Each cyan PE multiplies the A value arriving from the left by the B value arriving from above, adds it to its running c, and passes both values on to its neighbours.`
    },
  })
  const label = anim.t > 3 * SY_N - 3 ? 'done' : 'cycle ' + anim.t
  return (
    <Widget title="Systolic array, cycle by cycle">
      <Controls anim={anim} label="Systolic array controls" showBack>
        <span className="val" style={{ minWidth: 120 }}>{label}</span>
      </Controls>
      <div className="fig-scroll">
        <svg
          ref={svgRef}
          viewBox="0 0 540 420"
          role="img"
          aria-label="A 3 by 3 systolic array computing C = A times B. A values enter from the left, B values from the top, and each processing element accumulates one element of C."
        />
      </div>
      <Readout ref={anim.readout} live />
    </Widget>
  )
}

/* ---------------- page ---------------- */

export default function Module08() {
  return (
    <div className="m08">
      <Refresher>
        <p>
          The <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">roofline</Link> splits workloads into memory-bound and compute-bound, which is the lens for this whole page. Module 6 introduced <Link to="/course/06-cuda#the-road-to-cublas-speed">Tensor Cores</Link> and <Link to="/course/06-cuda#matmul-on-the-gpu-naive-then-tiled">tiling</Link>, and module 5 the <Link to="/course/05-mpi#from-mpi-to-distributed-training">parallelism schemes</Link> that TPU pods and GPU clusters both serve.
        </p>
      </Refresher>
      <H3>Why specialize?</H3>
      <p>Hennessy and Patterson call this the "new golden age" of computer architecture. Moore's law has slowed and Dennard scaling (constant power per area) ended around 2006, so you can no longer get free speed from general-purpose chips. You get efficiency by removing generality. In a CPU, fetching, decoding and scheduling an instruction, then reading registers, costs far more energy than the multiply itself. Deep learning is mostly dense matrix multiply, so a chip that streams numbers through a large grid of multiply-accumulate units, with almost no per-operation overhead, wins by a large factor in performance per watt.</p>

      <H3>The systolic array</H3>
      <p>A <Term id="systolic-array">systolic array</Term> (H. T. Kung, 1978) is a grid of simple processing elements (PEs). Data enters at the edges and is passed from neighbour to neighbour, one hop per clock, like blood pumped through tissue. Each value is fetched from memory <strong>once</strong> and then reused by every PE it passes through, without any register-file or cache access along the way. Google's <Term id="tpu">TPU</Term> is built around one: the MXU, 128×128 PEs in v2–v5 and 256×256 in v6 (Trillium).</p>
      <p>Step through a 3×3 example. A's rows flow in from the left and B's columns from the top, each skewed by one cycle so the right pair meets in the right PE. Each PE multiplies what passes through it and keeps a running sum of its C element. This is the "output-stationary" variant. TPUs use "weight-stationary", where B is preloaded and the partial sums flow instead, but the rhythm is the same.</p>

      <SystolicWidget />

      <h4>What the demo shows</h4>
      <Walk>
        <Walk.Step>PE(i,j) sees <code>a[i][k]</code> and <code>b[k][j]</code> at cycle <code>t = i + j + k</code>. The skew in the input queues makes that line up. There is no addressing logic inside the array.</Walk.Step>
        <Walk.Step>An n×n array finishes an n×n×n product in about 3n cycles while doing n² MACs per cycle. With 128×128 = 16,384 MACs per clock, that is 32K FLOPs per cycle from one unit with very little control logic.</Walk.Step>
        <Walk.Step>Every value travels to a neighbour, not to memory, so the array behaves like an extreme version of tiling, built directly into the wiring.</Walk.Step>
      </Walk>

      <ReadingPaper
        paper="TPU v1 (Jouppi et al., ISCA 2017)"
        href="https://arxiv.org/abs/1704.04760"
        read={[
          <>Section 1 (introduction): the six production networks and why inference, not training, was the target.</>,
          <>Section 2 (TPU origin, architecture, implementation and software), with Figure 1 (block diagram), Figure 2 (floorplan) and Figure 4 (systolic data flow).</>,
          <>Section 4 (performance), centered on Figure 5, the roofline, and Table 3 on what limits each network.</>,
          <>Section 7 (evaluation of alternative TPU designs): which knob would have helped most.</>,
        ]}
        skip={[
          <>Section 3 (the CPU and GPU platforms being compared): read it only when you doubt a comparison.</>,
          <>Sections 5 and 6 (cost-performance, TCO and energy proportionality): useful for procurement, not for the architecture.</>,
          <>Section 9 (related work) on first pass.</>,
        ]}
        notation={[
          ['Operational intensity (MAC ops per weight byte)', 'Arithmetic intensity', 'The paper counts multiply-accumulates and divides by weight bytes only, not all bytes.'],
          ['Matrix Multiply Unit', 'The MXU, the systolic array above', '256 × 256 = 65,536 8-bit MACs.'],
          ['Unified Buffer (24 MiB) and Accumulators (4 MiB)', 'On-chip SRAM, like GPU shared memory', 'Activations live in the buffer, 32-bit partial sums in the accumulators.'],
          ['Weight Memory', 'The weight store, like HBM', 'Off-chip DDR3 DRAM at 34 GB/s in this chip.'],
          ['TOPS', 'Tera operations per second', 'One MAC counts as two operations.'],
        ]}
        keyFigure={<>Figure 5, the TPU roofline. The ridge point sits at about 1,350 operations per weight byte, far to the right, so the two MLPs and two LSTMs fall on the slanted memory-bound part and only the CNNs reach the flat roof. This is the decode argument of this page, measured.</>}
        claims={[
          [<>On average the TPU is about 15 to 30 times faster than the contemporary K80 GPU and Haswell CPU on inference, with TOPS per Watt about 30 to 80 times higher.</>, <>Table 6 (relative performance) and the performance per Watt comparison in Section 5.</>],
          [<>Four of the six networks are memory-bound, and faster weight memory would help far more than a faster clock.</>, <>Figure 5, and Section 7 (Figure 11), where scaling memory bandwidth moves the mean most.</>],
          [<>Peak is 92 TOPS, but real networks use a fraction of it. CNN1 reaches 14.1 TOPS and CNN0 reaches 86.</>, <>Table 3, from hardware performance counters.</>],
        ]}
      />

      <h4>Programming a TPU</h4>
      <p>You don't write per-PE code. You write array programs in <strong>JAX</strong> (or PyTorch/XLA), and the <strong>XLA</strong> compiler fuses operations, tiles matmuls onto the MXU, and lays tensors out for the hardware. <strong>Pallas</strong> is the escape hatch for custom kernels.</p>
      <Code lang="python" file="tpu_layer.py">{String.raw`
import jax
import jax.numpy as jnp

@jax.jit                                   # trace once -> XLA HLO -> compiled for CPU/GPU/TPU
def mlp(params, x):
    h = jax.nn.gelu(x @ params["w1"])      # matmul runs on the MXU; gelu is fused into it
    return h @ params["w2"]

key = jax.random.PRNGKey(0)
params = {"w1": jax.random.normal(key, (1024, 4096), jnp.bfloat16),
          "w2": jax.random.normal(key, (4096, 1024), jnp.bfloat16)}
x = jnp.ones((256, 1024), jnp.bfloat16)
print(mlp(params, x).shape, jax.devices())  # same code on any backend
# Scale-out: jax.sharding + a device Mesh express data/tensor parallelism (module 5)
# and XLA inserts the collectives over the TPU interconnect (ICI).
`}</Code>
      <p>TPUs are deployed as <strong>pods</strong>: thousands of chips linked directly by a dedicated inter-chip interconnect (ICI) in a torus topology, so a pod behaves like one huge MIMD machine with collectives built into the network. The newest generation is <strong>Ironwood</strong> (TPU v7), aimed mainly at inference.</p>

      <H3>The precision race</H3>
      <p>Fewer bits per number means smaller multipliers (more of them per mm²) and fewer bytes per weight (more effective bandwidth). It helps both roofs at once.</p>
      <Table>
        <thead><tr><th>Format</th><th>Bits</th><th>Typical use</th></tr></thead>
        <tbody>
          <tr><td>FP32</td><td className="num">32</td><td>classic training, accumulators</td></tr>
          <tr><td><Term id="bfloat16">BF16</Term> (from Google Brain)</td><td className="num">16</td><td>standard for training: FP32's range, less precision</td></tr>
          <tr><td><Term id="fp8">FP8</Term> (E4M3 / E5M2)</td><td className="num">8</td><td>training and inference on Hopper and later</td></tr>
          <tr><td>FP4 / MXFP4 / NVFP4, INT4</td><td className="num">4</td><td>inference weights; Blackwell-generation Tensor Cores</td></tr>
        </tbody>
      </Table>

      <InTheWild title="BF16 in, FP32 out, on a TPU">
        <p>Google's Cloud TPU documentation says an MXU takes bfloat16 inputs for its multiplies and performs accumulations in FP32, and that it is 128 × 128 multiply-accumulators before TPU v6e and 256 × 256 from v6e on. Narrow inputs save bandwidth and multiplier area, and the wide accumulator protects the sum. Tensor Cores follow the same pattern.</p>
      </InTheWild>

      <GoesWrong
        title="Summing in BF16 stalls at 256"
        symptom={<>A running sum or a loss average in BF16 stops growing. Adding 1.0 repeatedly sticks at 256, and the training loss curve drifts or goes flat for no obvious reason.</>}
        cause={<>BF16 keeps 7 explicit mantissa bits. Between 256 and 512, representable values are 2 apart, so 256 + 1 rounds back to 256 and every later increment is lost. Long reductions and gradient accumulation hit this first.</>}
        fix={<>Keep accumulators in FP32, as the MXU and Tensor Cores do internally (<code>acc = tl.zeros(..., tl.float32)</code> in the Triton matmul), and cast to BF16 only when you store. Use FP32 for loss and normalization statistics.</>}
      />

      <GoesWrong
        title="FP8 overflow turns the loss into NaN"
        symptom={<>After switching a layer to FP8, the loss becomes NaN or infinity within a few hundred steps, usually after a spike in one layer's activations.</>}
        cause={<>E4M3 tops out at 448 and E5M2 at 57,344, while FP16 reaches 65,504. An activation outlier above 448 saturates or overflows when cast to E4M3 with no scaling.</>}
        fix={<>Scale each tensor by its absolute maximum before the cast (per-tensor or per-block scaling, as NVIDIA's Transformer Engine does), use E5M2 for gradients, which vary more, and watch per-layer amax during training.</>}
      />

      <H3>Inference is a memory problem</H3>
      <p>LLM serving has two phases with very different rooflines:</p>
      <ul>
        <li><strong><Term id="prefill-and-decode">Prefill</Term></strong> processes the whole prompt at once. These are big matmuls, <Term id="compute-bound">compute-bound</Term>, so FLOPs matter.</li>
        <li><strong>Decode</strong> produces one token at a time. Every step must read <em>all</em> the weights (and the <Term id="kv-cache">KV cache</Term>) to do about 2 FLOPs per weight. At batch 1 that is ~1 FLOP/byte, deep in the memory-bound region.</li>
      </ul>
      <Note label="Back-of-envelope">
        <p>An 8B-parameter model in BF16 is 16 GB of weights. On an H100 (3.35 TB/s), one decode step cannot take less than 16 / 3350 s ≈ <strong>4.8 ms</strong>, so at most about 210 tokens/s per sequence at batch 1, however many TFLOPs the chip has. Batching B sequences reuses each weight B times (AI ≈ B), which is why serving systems batch aggressively and why <strong>HBM capacity and bandwidth</strong> are the headline numbers on inference chips.</p>
      </Note>

      <GoesWrong
        title="The KV cache fills HBM before the batch does"
        symptom={<>The server runs out of memory at about 60 concurrent 8K-token requests, although the 16 GB of weights fit with room to spare. Throughput stops improving long before the batch size you planned for.</>}
        cause={<>Every token stores a key and a value per layer. For a Llama-3-8B-shaped model (32 layers, 8 KV heads, head dimension 128, BF16) that is 2 × 32 × 8 × 128 × 2 bytes = 128 KiB per token, or 1 GiB per 8K-token sequence. On an 80 GB GPU, about 64 GB is left after the weights, so roughly 60 sequences.</>}
        fix={<>Budget KV bytes per sequence before choosing batch size. Cut them with grouped-query attention, an FP8 KV cache or a shorter maximum context, and allocate in pages so no sequence reserves memory it never uses.</>}
      />

      <InTheWild title="vLLM treats the KV cache like virtual memory">
        <p>The vLLM paper (Kwon et al., SOSP 2023) argues that KV cache memory is often wasted by fragmentation and over-reservation, which limits batch size. Its PagedAttention stores the cache in fixed-size blocks, much like OS pages, and reports 2 to 4 times higher throughput than FasterTransformer and Orca at the same latency.</p>
      </InTheWild>

      <H3>The landscape</H3>
      <Table>
        <thead><tr><th>Chip</th><th>Design idea</th><th>How you program it</th></tr></thead>
        <tbody>
          <tr><td><strong>NVIDIA GPUs</strong> (Hopper, Blackwell…)</td><td>General SIMT plus Tensor Cores; NVLink for scale-up</td><td>CUDA, CUTLASS, Triton, cuDNN</td></tr>
          <tr><td><strong>AMD Instinct</strong> (MI300X and later)</td><td>GPU with very large HBM capacity</td><td>ROCm / HIP, Triton</td></tr>
          <tr><td><strong>Google TPU</strong> (Trillium, Ironwood)</td><td>Systolic MXUs; pod-scale ICI torus</td><td>JAX / XLA, Pallas</td></tr>
          <tr><td><strong>AWS Trainium / Inferentia</strong></td><td>NeuronCores with systolic tensor engines</td><td>Neuron SDK, NKI kernels</td></tr>
          <tr><td><strong>Groq LPU</strong></td><td>No HBM; large on-chip SRAM, deterministic compiler-scheduled execution</td><td>Groq compiler</td></tr>
          <tr><td><strong>Cerebras WSE-3</strong></td><td>A whole wafer as one chip, ~44 GB on-chip SRAM</td><td>Cerebras SDK, PyTorch</td></tr>
          <tr><td><strong>OpenAI Jalapeño</strong> (with Broadcom)</td><td>Inference-only ASIC. Reported: 216 GiB HBM, ~15.4 TB/s, ~700 W TDP</td><td>OpenAI's internal stack</td></tr>
        </tbody>
      </Table>
      <p><strong>Jalapeño</strong> is OpenAI's first in-house chip, co-designed with Broadcom and unveiled in 2026. It targets inference rather than training. OpenAI and SemiAnalysis's early benchmarks claim better performance per watt than Nvidia Blackwell and Google's TPUs, with reports of about 1.5–1.9× more work per kilowatt than Blackwell. Treat those as vendor and early third-party numbers. Look at the specs it leads with, though: <em>memory capacity and bandwidth</em>. That follows directly from the decode calculation above. With 15.4 TB/s, the 8B-model lower bound drops from about 4.8 ms to about 1 ms per step. It also shows the industry trend: the largest AI labs now build their own silicon, and software portability layers (XLA, Triton backends, PyTorch compilers) are what make leaving CUDA possible.</p>

      <InPractice>
        <p>Estimate before you benchmark: decode time per token is at least weight bytes plus KV bytes, divided by HBM bandwidth. Pick the chip by the phase you serve, FLOPs for prefill and training, bandwidth and capacity for decode. Accumulate in FP32 and only cast at the store, and treat each precision step down (BF16, FP8, FP4) as something to validate on your own metrics. Staying in JAX, PyTorch or Triton keeps you portable across vendors.</p>
      </InPractice>

      <Checks>
        <Check q="Why can a systolic array beat a GPU on performance per watt for matmul, but not on a sparse graph algorithm?">
          <p>Its efficiency comes from regular, predictable data movement between neighbours with no instruction overhead. Matmul fits that exactly. Irregular access patterns can't be expressed as neighbour-to-neighbour flow, and the general-purpose machinery the GPU kept (caches, independent warps, branching) is what that workload needs.</p>
        </Check>
        <Check q="A chip doubles its TFLOPs but keeps the same HBM bandwidth. Which LLM workloads speed up?">
          <p>Only compute-bound ones: training with large batches, prefill, and large-batch decode. Batch-1 decode stays the same, because it sits on the bandwidth slope of the roofline.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>On a Colab TPU, time <code>jnp.dot</code> for square bf16 matrices from 128 to 8192 and plot achieved TFLOP/s. Find the size where it saturates, and relate that to the 128×128 MXU.</li>
        <li>Redo the decode back-of-envelope for a 70B model in FP8 on 8 GPUs with tensor parallelism. What sets the floor now?</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'How to Think About TPUs (How to Scale Your Model)', href: 'https://jax-ml.github.io/scaling-book/tpus/', why: 'Worked rooflines for MXUs, HBM and pod interconnect, with the arithmetic done step by step.' },
          { title: 'Cloud TPU architecture', href: 'https://docs.cloud.google.com/tpu/docs/system-architecture', why: 'Google\'s current description of MXUs, vector units and memory per TPU generation.' },
        ]}
      />
    </div>
  )
}
