import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Code, Controls, Fig, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Note, ReadingPaper, Readout, Refresher, Term, TryIt, Walk, svg, useAnimation, useUid } from '../../../components'
import '../course-b.css'

/* ---------------- fusion animation ---------------- */

const FU_U = [
  { x: 56, a: 158, b: 88, k: 0 },
  { x: 122, a: 158, b: 88, k: 1 },
  { x: 144, a: 86, b: 156, k: 1 },
  { x: 208, a: 158, b: 88, k: 2 },
  { x: 274, a: 158, b: 88, k: 3 },
  { x: 296, a: 86, b: 156, k: 3 },
]
const FU_F = [
  { x: 430, a: 158, b: 112 },
  { x: 550, a: 110, b: 156 },
]
const FU_UT = [
  '<b>Pass 1.</b> The max kernel reads x from HBM.',
  '<b>Pass 2.</b> The exp kernel reads x from HBM again.',
  '<b>Pass 3.</b> The exp kernel writes its result e back to HBM.',
  '<b>Pass 4.</b> The sum kernel reads e from HBM.',
  '<b>Pass 5.</b> The div kernel reads e from HBM again.',
  '<b>Pass 6.</b> The div kernel writes the final y to HBM.',
]
const FU_FT = ['<b>Pass 1.</b> The fused kernel reads x once into registers.', '<b>Pass 2.</b> After max, exp, sum and div on-chip, it writes y once.']

const reducedMotion = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function FusionFigure() {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)

  const anim = useAnimation({
    steps: 6,
    intervalMs: 1100,
    hold: 2,
    onFrame: (t, tot) => {
      const sv = svgRef.current
      if (!sv) return
      const { R, T, L, wipe, defs } = svg
      const mu = `${uid}fua`
      const mf = `${uid}fub`
      wipe(sv)
      defs(sv, [[mu, 'ah-heat'], [mf, 'ah-acc']])
      T(sv, 't-b', 20, 22, 'unfused: 4 kernels')
      ;([[24, 'max'], [100, 'exp'], [176, 'sum'], [252, 'div']] as const).forEach(([x, name], i) => {
        R(sv, t >= 1 && t <= 6 && FU_U[t - 1].k === i ? 's-acc' : 's-box', x, 44, 64, 40, 4)
        T(sv, 'mid', x + 32, 69, name)
      })
      R(sv, 's-heat', 20, 160, 300, 34, 4)
      T(sv, 'mid', 170, 182, 'HBM')
      FU_U.forEach((a, i) => {
        const state = i + 1 < t ? 'done' : i + 1 === t ? 'cur' : 'future'
        const ln = L(sv, state === 'future' ? 's-grid s-dash' : 's-lineheat', a.x, a.a, a.x, a.b, state === 'future' ? undefined : mu)
        if (state === 'cur') ln.style.strokeWidth = '3.4'
      })
      T(sv, 't-s', 20, 218, `HBM passes: ${t} of 6`)

      T(sv, 't-b', 360, 22, 'fused: 1 kernel')
      R(sv, t >= 1 && t <= 2 ? 's-acc flash' : 's-acc', 380, 44, 220, 64, 6)
      T(sv, 'mid', 490, 70, 'max · exp · sum · div')
      T(sv, 't-s mid', 490, 92, 'in registers / SRAM')
      R(sv, 's-heat', 360, 160, 260, 34, 4)
      T(sv, 'mid', 490, 182, 'HBM')
      FU_F.forEach((a, i) => {
        const state = i + 1 < t ? 'done' : i + 1 === t ? 'cur' : 'future'
        const ln = L(sv, state === 'future' ? 's-grid s-dash' : 's-lineacc', a.x, a.a, a.x, a.b, state === 'future' ? undefined : mf)
        if (state === 'cur') ln.style.strokeWidth = '3.4'
      })
      T(sv, 't-s', 436, 140, 'read')
      T(sv, 't-s', 556, 140, 'write')
      T(sv, 't-s', 360, 218, `HBM passes: ${Math.min(t, 2)} of 2` + (t >= 3 ? ' (done)' : ''))

      const packet = (cls: string, a: { x: number; a: number; b: number }) => {
        const pk = R(sv, cls, -7, -5, 14, 10, 2)
        const anim = !reducedMotion()
        pk.style.transform = `translate(${a.x}px,${anim ? a.a : a.b}px)`
        if (anim) {
          void pk.getBoundingClientRect()
          pk.style.transition = 'transform 0.7s linear'
          pk.style.transform = `translate(${a.x}px,${a.b}px)`
        }
      }
      if (t >= 1 && t <= 6) packet('s-heatf', FU_U[t - 1])
      if (t >= 1 && t <= 2) packet('s-accf', FU_F[t - 1])

      let h: string
      if (t === 0) h = 'Press Step or Play. The same softmax, two ways. Each arrow is one full trip of the data over HBM.'
      else h = 'Unfused: ' + FU_UT[t - 1] + (t <= 2 ? '<br>Fused: ' + FU_FT[t - 1] : '<br>Fused: finished, 2 passes total.')
      if (t === tot) h += '<br>HBM traffic: unfused <span class="hot">6 passes</span>, fused <b>2</b>. For a memory-bound op that is about 3× less time, with the same math.'
      return h
    },
  })

  return (
    <Fig
      ref={anim.ref}
      controls={<Controls anim={anim} label="Fusion animation controls" />}
      readout={<Readout ref={anim.readout} />}
      caption={
        <>
          <strong>Every magenta arrow is a full trip over the matrix in HBM.</strong> Fusion removes the round trips between operations. It is the single most common reason a custom kernel beats a chain of library calls. The small packet is the data crossing between a kernel and HBM.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 640 240"
        role="img"
        aria-label="Unfused softmax: four kernels each read from HBM, two also write back, about six passes over memory. Fused softmax: one kernel reads once and writes once, with all steps done on-chip."
      />
    </Fig>
  )
}

/* ---------------- page ---------------- */

export default function Module07() {
  return (
    <div className="m07">
      <Refresher>
        <p>
          Module 6 built a <Link to="/course/06-cuda#matmul-on-the-gpu-naive-then-tiled">tiled matmul</Link> by hand, staging tiles in shared memory, and showed that <Link to="/course/06-cuda#the-memory-rules-that-matter">coalescing</Link> decides memory speed. This page asks a compiler to do that staging for you. The case for fusion is the <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">roofline</Link> argument again: each memory-bound op costs one pass over HBM.
        </p>
      </Refresher>
      <H3>Why the abstraction moved</H3>
      <p>Look again at the <Link to="/course/06-cuda#the-road-to-cublas-speed">module 6 roadmap</Link>: shared-memory staging, bank-conflict padding, register tiling, async copies, Tensor Core fragment layouts, warp specialization. Each changes with every GPU generation. Meanwhile nearly every ML kernel has the same shape: <strong>load tiles, do math on tiles, store tiles</strong>. Two answers emerged:</p>
      <div className="two">
        <div className="card"><h4><Term id="cutlass">CUTLASS</Term> / CuTe (C++)</h4><p>NVIDIA's header-only template library. <strong>CuTe</strong> gives you an algebra of <em>layouts</em> (shape plus stride) for describing how tiles map onto threads, registers and memory. You still write C++, but compose tested building blocks instead of hand-rolling them. FlashAttention-3 and many production GEMMs are built with it. Choose it for the last 10% of performance.</p></div>
        <div className="card"><h4><Term id="triton">Triton</Term> (Python DSL)</h4><p>OpenAI's language (Tillet et al., 2019; open-sourced 2021). You program one <strong>program instance</strong> working on a whole tile. The compiler decides the thread mapping, shared-memory staging, coalescing, Tensor Core use and software pipelining. It typically reaches 80–95% of expert CUDA. PyTorch's <code>torch.compile</code> generates Triton.</p></div>
      </div>

      <Note label="Key idea: the mental-model shift">
        <p>In <strong>CUDA</strong> you ask what one thread does to one element. In <strong>Triton</strong> you ask what one program does to one block of elements. Triton values are tiles: <code>tl.arange(0, 1024)</code> is a vector of 1024 offsets, and <code>x + y</code> adds two tiles. Under the hood that is SIMD again, except the compiler spreads it over warps for you.</p>
      </Note>

      <H3>Code: vector add in Triton</H3>
      <Code lang="python" file="add.py">{String.raw`
import torch
import triton
import triton.language as tl

@triton.jit
def add_kernel(x_ptr, y_ptr, out_ptr, n, BLOCK: tl.constexpr):
    pid = tl.program_id(0)                        # which block am I?   (like blockIdx.x)
    offs = pid * BLOCK + tl.arange(0, BLOCK)      # a whole TILE of indices at once
    mask = offs < n                               # the tail guard, as a vector mask
    x = tl.load(x_ptr + offs, mask=mask)          # tile load (coalesced automatically)
    y = tl.load(y_ptr + offs, mask=mask)
    tl.store(out_ptr + offs, x + y, mask=mask)

def add(x: torch.Tensor, y: torch.Tensor) -> torch.Tensor:
    out = torch.empty_like(x)
    n = x.numel()
    grid = (triton.cdiv(n, 1024),)                # number of program instances
    add_kernel[grid](x, y, out, n, BLOCK=1024)
    return out

x = torch.randn(10_000_000, device="cuda"); y = torch.randn_like(x)
assert torch.allclose(add(x, y), x + y)
`}</Code>
      <p>Compare it line by line with <code>vec_add.cu</code>. <code>program_id</code> plays the role of <code>blockIdx</code>, <code>tl.arange</code> replaces <code>threadIdx</code>, and <code>mask</code> replaces <code>if (i &lt; n)</code>. There is no host-side allocation or copying because PyTorch owns the tensors.</p>

      <H3>Fusion: the main win</H3>
      <p>In eager PyTorch, <code>softmax(x)</code> written by hand as <code>x - x.max()</code>, <code>exp</code>, <code>sum</code>, <code>/</code> launches separate kernels. Each one reads its input from HBM and writes its output back to HBM. Since each op is <Term id="memory-bound">memory-bound</Term> (<Link to="/course/02-memory-roofline">module 2</Link>), the run time is just the number of HBM passes. A <Term id="kernel-fusion"><strong>fused</strong></Term> kernel loads a row once, does every step in registers, and writes once.</p>

      <FusionFigure />

      <Code lang="python" file="softmax.py">{String.raw`
@triton.jit
def softmax_kernel(out_ptr, in_ptr, row_stride, n_cols, BLOCK: tl.constexpr):
    row = tl.program_id(0)                                   # one program per row
    cols = tl.arange(0, BLOCK)                               # BLOCK >= n_cols (power of 2)
    mask = cols < n_cols
    x = tl.load(in_ptr + row * row_stride + cols, mask=mask, other=-float("inf"))

    x = x - tl.max(x, axis=0)                                # subtract max: numerical stability
    num = tl.exp(x)
    y = num / tl.sum(num, axis=0)                            # reductions across the tile

    tl.store(out_ptr + row * row_stride + cols, y, mask=mask)  # ONE write

def softmax(x):
    n_rows, n_cols = x.shape
    out = torch.empty_like(x)
    softmax_kernel[(n_rows,)](out, x, x.stride(0), n_cols,
                              BLOCK=triton.next_power_of_2(n_cols))
    return out
`}</Code>

      <H3>Matmul in Triton</H3>
      <p>This is the <Term id="tiling">tiled</Term> CUDA kernel from <Link to="/course/06-cuda">module 6</Link>, but you only write the tile loop. Shared memory, thread mapping, Tensor Cores (<code>tl.dot</code>) and pipelining are left to the compiler.</p>
      <Code lang="python" file="matmul.py">{String.raw`
@triton.autotune(                                  # try configs, cache the fastest per shape
    configs=[triton.Config({"BM": 128, "BN": 128, "BK": 32}, num_stages=3, num_warps=8),
             triton.Config({"BM": 64,  "BN": 128, "BK": 32}, num_stages=4, num_warps=4)],
    key=["M", "N", "K"])
@triton.jit
def matmul_kernel(a_ptr, b_ptr, c_ptr, M, N, K,
                  s_am, s_ak, s_bk, s_bn, s_cm, s_cn,
                  BM: tl.constexpr, BN: tl.constexpr, BK: tl.constexpr):
    pid_m, pid_n = tl.program_id(0), tl.program_id(1)    # which C tile I own
    rm = pid_m * BM + tl.arange(0, BM)                   # my rows
    rn = pid_n * BN + tl.arange(0, BN)                   # my cols
    rk = tl.arange(0, BK)

    a_ptrs = a_ptr + rm[:, None] * s_am + rk[None, :] * s_ak   # BM x BK tile of pointers
    b_ptrs = b_ptr + rk[:, None] * s_bk + rn[None, :] * s_bn   # BK x BN tile of pointers
    acc = tl.zeros((BM, BN), dtype=tl.float32)                 # accumulator tile (registers)

    for k in range(0, K, BK):                                  # walk the K strip
        a = tl.load(a_ptrs, mask=(rm[:, None] < M) & (rk[None, :] + k < K), other=0.0)
        b = tl.load(b_ptrs, mask=(rk[:, None] + k < K) & (rn[None, :] < N), other=0.0)
        acc += tl.dot(a, b)                                    # -> Tensor Core MMA
        a_ptrs += BK * s_ak
        b_ptrs += BK * s_bk

    c_ptrs = c_ptr + rm[:, None] * s_cm + rn[None, :] * s_cn
    tl.store(c_ptrs, acc.to(c_ptr.dtype.element_ty),
             mask=(rm[:, None] < M) & (rn[None, :] < N))

# launch: grid = lambda meta: (triton.cdiv(M, meta["BM"]), triton.cdiv(N, meta["BN"]))
#         matmul_kernel[grid](a, b, c, M, N, K, *a.stride(), *b.stride(), *c.stride())
`}</Code>

      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>rm[:, None]</code> and <code>rk[None, :]</code> broadcast like NumPy to build a 2D tile of pointers. Strides make the kernel work for any layout, including transposed views.</Walk.Step>
        <Walk.Step><code>tl.dot(a, b)</code> on fp16 or bf16 tiles becomes Tensor Core instructions (<code>mma</code> on Ampere, <code>wgmma</code> on Hopper). You never touch fragment layouts.</Walk.Step>
        <Walk.Step><code>num_stages=3</code> asks the compiler to prefetch the next K tiles while computing the current one. That is the double buffering from module 6, for free.</Walk.Step>
        <Walk.Step><Term id="autotuning"><code>@triton.autotune</code></Term> benchmarks each config the first time it sees a shape. Tile size is the most important tuning knob, just as with CPU tiling.</Walk.Step>
      </Walk>

      <GoesWrong
        title="A tile so large it spills registers"
        symptom={<>You raise <code>BM</code> and <code>BN</code> to 256 and the matmul gets slower than with 128. <code>ptxas -v</code> on the generated code reports spill stores, and Nsight Compute shows heavy local-memory traffic.</>}
        cause={<>The accumulator tile lives in registers. A 256×256 FP32 tile is 65,536 values. With <code>num_warps=8</code> (256 threads) that is 256 registers per thread for the accumulator alone, past the 255-per-thread limit, so the compiler parks values in local memory, which is backed by HBM. The same happens with a huge <code>BLOCK</code> in the softmax kernel.</>}
        fix={<>Shrink the tile, or raise <code>num_warps</code> so each thread holds fewer values. Let <code>@triton.autotune</code> search a small grid of <code>BM</code>, <code>BN</code>, <code>num_warps</code> and <code>num_stages</code> and keep the fastest, since the best tile is whatever fits on that GPU.</>}
      />

      <GoesWrong
        title="Timing a Triton kernel on its first call"
        symptom={<>The fused kernel looks 100 times slower than PyTorch on the first call, and then absurdly fast when you time later calls with <code>time.time()</code>.</>}
        cause={<>The first call JIT-compiles the kernel, and with autotune it also benchmarks every config. Later launches return before the GPU finishes, so the timer sees only the launch.</>}
        fix={<>Warm up once, then time with <code>triton.testing.do_bench</code>, or call <code>torch.cuda.synchronize()</code> before reading the clock. Report GB/s against the roofline, not just milliseconds.</>}
      />

      <H3>How Triton compiles</H3>
      <div className="flow" role="img" aria-label="Triton compilation pipeline: Python function, Triton IR, TritonGPU IR with layouts, LLVM IR, PTX, then SASS machine code.">
        <span className="st">@triton.jit Python</span><span className="ar">→</span>
        <span className="st">Triton IR (MLIR)</span><span className="ar">→</span>
        <span className="st hi">TritonGPU IR: layouts, smem, pipelining</span><span className="ar">→</span>
        <span className="st">LLVM IR</span><span className="ar">→</span>
        <span className="st">PTX</span><span className="ar">→</span>
        <span className="st">SASS (GPU machine code)</span>
      </div>
      <p>The highlighted stage is where the CUDA-expert decisions are automated. Backends also exist for AMD GPUs and other accelerators. <code>torch.compile</code> traces your model, fuses elementwise and reduction ops with TorchInductor, and emits Triton kernels. Set <code>TORCH_LOGS=output_code</code> to read them; it's a good way to learn Triton.</p>

      <InTheWild title="Inductor writes Triton for you">
        <p>The PyTorch 2 paper describes TorchInductor, the default <code>torch.compile</code> backend, as translating PyTorch programs into Triton for GPUs and C++ with OpenMP for CPUs. A chain like bias, GELU and dropout becomes one generated Triton kernel instead of one kernel per op. The output is plain Python, so you can read it, copy it and edit it.</p>
      </InTheWild>

      <ReadingPaper
        paper="Triton (Tillet, Kung and Cox, MAPL 2019)"
        href="https://doi.org/10.1145/3315508.3329973"
        read={[
          <>Section 1 (introduction) and Figure 2: the whole system on one page, from Triton-C through Triton-IR to the Triton-JIT compiler with its auto-tuner.</>,
          <>Section 3 (Triton-C), with Listing 1 and the SPMD programming model in 3.3. Compare Listing 1 with <code>matmul.py</code> above.</>,
          <>Section 5.2, the machine-dependent passes: hierarchical tiling, memory coalescing, shared-memory allocation and synchronization. This is the module 6 checklist, automated.</>,
          <>Section 5.3 (the auto-tuner) and Section 6.1 (matrix multiplication results).</>,
        ]}
        skip={[
          <>Section 2 (related work): a survey of Tensor Comprehensions, TVM and PlaidML. Read it later.</>,
          <>Section 4 (Triton-IR) details such as predicated SSA form: compiler internals, not needed to use Triton.</>,
          <>Section 6.2 and Table 1 (convolutions and shift convolutions): a second case study with the same message.</>,
        ]}
        notation={[
          [<code key="a">get_global_range(axis)</code>, <span key="b"><code>tl.program_id</code> and <code>tl.arange</code></span>, 'The index range this program instance owns, as a tile.'],
          [<code key="c">tunable int TM = {'{'}16, 32, 64, 128{'}'}</code>, <span key="d"><code>tl.constexpr</code> block sizes plus <code>triton.Config</code></span>, 'A tile size the auto-tuner is allowed to pick.'],
          [<code key="e">newaxis</code>, <code key="f">x[:, None]</code>, 'Broadcast a tile along a new dimension, as in NumPy.'],
          ['Predicated statements, the @ prefix', <code key="g">mask=</code>, 'Run an operation only where a tile of booleans is true.'],
          ['Triton-IR', 'Triton IR in the compile flow above', 'The tile-level IR where the optimization passes run.'],
        ]}
        keyFigure={<>Figure 2, the overview. Follow one kernel left to right: you write tile code, the compiler picks tile sizes with the auto-tuner, then the passes in Section 5 choose thread layouts and shared-memory use. The paper's language is Triton-C. Today's Python Triton keeps the model but not the syntax.</>}
        claims={[
          [<>Generated matmul kernels are on par with cuBLAS, above 90% of device peak on some tasks, and up to 3× faster than other DSL compilers.</>, <>Figure 8, on a GeForce GTX 1070 against cuBLAS 10.0. That GPU has no Tensor Cores, so read the result as a statement about FP32 tiling.</>],
          [<>A tile-level IR lets the compiler automate coalescing, shared-memory allocation and synchronization.</>, <>Illustrated by Figures 5 to 7 and supported only indirectly, through the speed of the generated kernels.</>],
          [<>Triton beats cuDNN's implicit-GEMM convolution on ResNet layers, and fuses the shift in shift-convolutions.</>, <>Figures 10 and 11.</>],
        ]}
      />

      <H3>FlashAttention: fusion taken to its limit</H3>
      <p>Standard attention computes <code>S = QKᵀ</code> (an N×N matrix), writes it to HBM, runs softmax, then multiplies by V. For long sequences, that N×N matrix dominates memory traffic. <Term id="flashattention"><strong>FlashAttention</strong></Term> (Dao et al., 2022) tiles Q, K and V so blocks of S live only in SRAM and never reach HBM. The trick that makes this possible is the <strong>online softmax</strong>: keep a running max <code>m</code> and running sum <code>ℓ</code> per row, and rescale the partial output whenever a new K block raises the max. Same math, far less memory traffic: memory use goes from O(N²) to O(N) and wall-clock time improves several-fold. It was implemented first in CUDA/CUTLASS, and Triton has a well-known version in its tutorials.</p>

      <InTheWild title="FlashAttention behind scaled_dot_product_attention">
        <p>You rarely call a FlashAttention kernel yourself. PyTorch's <code>scaled_dot_product_attention</code> chooses among a FlashAttention-2 kernel, a memory-efficient kernel and a plain C++ fallback, and <code>torch.nn.attention.sdpa_kernel</code> lets you force or forbid one. If attention is slow, check which backend you actually got.</p>
      </InTheWild>

      <H3>The rest of the tile family</H3>
      <ul>
        <li><strong>NVIDIA CUDA Tile / cuTile</strong>: NVIDIA's own tile-based programming model, added alongside SIMT CUDA.</li>
        <li><strong>ThunderKittens</strong> (Stanford): small C++ tile primitives for very fast attention-style kernels.</li>
        <li><strong>Pallas</strong> (JAX): Triton-like kernels that target both GPUs and TPUs.</li>
        <li><strong>Mojo</strong> (Modular), <strong>TileLang</strong>, <strong>NKI</strong> (AWS Trainium): the same idea for other targets.</li>
      </ul>

      <InPractice>
        <p>Reach for <code>torch.compile</code> first, then a Triton kernel for the one fused op it misses, and CUTLASS only for a hot GEMM you have proven worth the last 10%. Judge every kernel against the roofline: a fused elementwise kernel is done when it reaches HBM bandwidth. Keep the tile small enough to avoid spills, and always autotune on the real shapes you serve.</p>
      </InPractice>

      <Checks>
        <Check q="When would you still write raw CUDA or CUTLASS instead of Triton?">
          <p>When you need the last 5–15% on a hot kernel (production attention, large GEMMs), when you need hardware features Triton doesn't expose yet (the newest Tensor Core modes, cluster-level shared memory, fine-grained warp specialization), or when the kernel isn't tile-shaped (irregular graphs, sparse data, complex control flow).</p>
        </Check>
        <Check q="Why is online softmax needed for FlashAttention?">
          <p>Softmax normally needs the whole row's maximum and sum before any output can be produced, which would force S to be materialized. The online form updates <code>m</code> and <code>ℓ</code> block by block and rescales earlier partial outputs by <code>exp(m_old − m_new)</code>, so each K/V block can be processed and discarded.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>Work through the official Triton tutorials in order: vector add, fused softmax, matmul, then fused attention.</li>
        <li>Write a fused <code>RMSNorm + scale</code> kernel and compare it with the eager PyTorch version. Measure achieved GB/s, not just time.</li>
      </TryIt>

      <Note label="Go deeper">
        <p>For the tile mental model behind Triton, read <Link to="/deep/mindset">Thinking in Threads and Tiles</Link>. For the attention kernel in full, with online softmax derived and a Triton implementation, read <Link to="/deep/flash">FlashAttention, Step by Step</Link>.</p>
      </Note>

      <FurtherReading
        items={[
          { title: 'Triton tutorials', href: 'https://triton-lang.org/main/getting-started/tutorials/index.html', why: 'Vector add, fused softmax, matmul and fused attention, in the order this page follows.' },
          { title: 'Making Deep Learning Go Brrrr From First Principles', href: 'https://horace.io/brrr_intro.html', why: 'Horace He on compute, bandwidth and overhead, and why fusion is the main win.' },
        ]}
      />
    </div>
  )
}
