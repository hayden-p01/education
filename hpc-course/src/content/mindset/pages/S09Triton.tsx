import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Note, Refresher, Term, TryIt } from '../../../components'
import { TilePointers } from '../widgets/TilePointers'
import '../mindset.css'

export default function S09Triton() {
  return (
    <div className="mnd">
      <Refresher>
        <p>Page 03 introduced the <Link to="/deep/mindset/03-hierarchy">hierarchy</Link> and page 04 the <Link to="/deep/mindset/04-index-math#the-formulas">index formulas</Link> that Triton's <code>pid * BLOCK + arange</code> compresses. Page 07 built the <Link to="/deep/mindset/07-patterns#7b-reduction">reduction</Link> by hand, and <Link to="/course/07-triton">module 07</Link> motivated tiles and fusion. Here is the same toolbox with the thread removed.</p>
      </Refresher>
      <p><Term id="triton">Triton</Term> moves the owner up one level. A <strong>program instance</strong> is roughly a CUDA block, and its variables are not scalars but <strong>tiles</strong>: small N-dimensional arrays that the compiler distributes over the block's threads. You never write <code>threadIdx</code>. You write array operations on tiles, and the compiler decides which thread holds which element. Here are the rules of the mindset.</p>
      <ol className="body">
        <li><strong>The program owns a tile.</strong> <code>pid = <Term id="program-id">tl.program_id(0)</Term></code> is your <code>blockIdx</code>. The tile it owns is <code>pid * BLOCK + tl.arange(0, BLOCK)</code>.</li>
        <li><strong>Values are tiles.</strong> <code>x = tl.load(...)</code> returns a whole tile. <code>x * 2</code>, <code>tl.exp(x)</code> and <code>x + y</code> act on every element. There is no loop over elements.</li>
        <li><strong>Pointers are tiles of pointers.</strong> <code>x_ptr + offs</code> is a tile of addresses, one per element. <code>tl.load</code> and <code>tl.store</code> take such a tile.</li>
        <li><strong>Masks replace bounds checks.</strong> Where a CUDA thread says <code>if (i &lt; n)</code>, a Triton program passes <code>mask=offs &lt; n</code> and a fallback <code>other=</code> for the masked lanes of a load.</li>
        <li><strong>Broadcasting builds 2D tiles.</strong> <code>rm[:, None]</code> is a column, <code>rn[None, :]</code> a row, and combining them gives a full 2D tile of offsets or of masks, as in NumPy.</li>
        <li><strong>Block sizes are <code>tl.constexpr</code> and powers of two.</strong> The compiler specializes the kernel for each value and needs tile shapes it can divide evenly over threads. Ragged sizes are handled by masks, not by odd block sizes. <code>triton.next_power_of_2(n)</code> is the usual helper.</li>
        <li><strong><Term id="num-warps"><code>num_warps</code></Term> and <code>num_stages</code> are the knobs.</strong> <code>num_warps</code> says how many warps execute a program (so 32 × num_warps threads share the tile). <code>num_stages</code> says how many pipeline stages to use when a loop loads tiles, so loads for iteration k+1 overlap compute for iteration k.</li>
      </ol>
      <H3>Building a 2D tile of pointers</H3>
      <p>The one idea that unlocks all 2D Triton code is this line, for a row-major matrix with row stride <code>stride_m</code>:</p>
      <Code lang="python" file="tile_pointers.py">{String.raw`
import triton
import triton.language as tl

@triton.jit
def load_tile_example(a_ptr, M, N, stride_m, BM: tl.constexpr, BN: tl.constexpr):
    pid_m = tl.program_id(0)
    pid_n = tl.program_id(1)
    rm = pid_m * BM + tl.arange(0, BM)             # shape (BM,)   row indices this program owns
    rn = pid_n * BN + tl.arange(0, BN)             # shape (BN,)   column indices
    ptrs = a_ptr + rm[:, None] * stride_m + rn[None, :]    # shape (BM, BN) of addresses
    mask = (rm[:, None] < M) & (rn[None, :] < N)           # shape (BM, BN) of booleans
    tile = tl.load(ptrs, mask=mask, other=0.0)             # shape (BM, BN) of values
    return tile
`}</Code>
      <p>Step through it below on a 6 × 7 matrix with 4 × 4 tiles. Choose a program, and watch the two index vectors become one tile of addresses. The ragged edge appears because 6 and 7 are not multiples of 4, which is the normal case.</p>
      <TilePointers />
      <H3>What the compiler hides</H3>
      <p>Your Triton code never mentions threads, shared memory, barriers or vector widths. The compiler chooses all of them, guided by <code>num_warps</code>, the tile shapes and the operations you wrote.</p>
      <ul>
        <li><strong>Layouts.</strong> Each tile has a layout that says which thread holds which elements. With <code>BLOCK = 1024</code> and <code>num_warps = 4</code>, 128 threads hold 8 elements each, which the compiler can load as two 16-byte vectors per thread when the pointers are provably aligned and contiguous (Triton specializes on integer arguments divisible by 16, and <code>tl.multiple_of</code> / <code>tl.max_contiguous</code> give hints). That is the <code>float4</code> trick from section 7a, applied for you.</li>
        <li><strong>Coalescing.</strong> The compiler picks the layout so that consecutive threads get consecutive addresses along the contiguous axis. You can still write a bad tile (for example indexing with the wrong axis as contiguous), and the compiler cannot fix a stride that is in your pointer arithmetic.</li>
        <li><strong>Shared memory.</strong> When an operation needs data in a different layout (a transpose, <code>tl.dot</code> operands, some reductions), the compiler stages it through shared memory with the right swizzling to avoid bank conflicts and inserts barriers.</li>
        <li><strong>Reductions.</strong> <code>tl.sum(x, axis=0)</code> becomes in-thread adds, then warp shuffles, then shared memory across warps if <code>num_warps &gt; 1</code>. That is exactly the three-level reduction of section 7b.</li>
        <li><strong>Pipelining.</strong> In a loop of <code>tl.load</code> then <code>tl.dot</code>, <code>num_stages = 3</code> allocates three buffers in shared memory and issues asynchronous copies (<code>cp.async</code> on Ampere, TMA on Hopper) a couple of iterations ahead. You pay for it in shared memory, which reduces occupancy, so more stages are not always better.</li>
        <li><strong>Tensor Cores.</strong> <code>tl.dot</code> on fp16 or bf16 tiles lowers to MMA instructions with the register layouts of section 8.</li>
      </ul>
      <H3>The four patterns again, in Triton</H3>
      <p>Each pair below solves the same problem. The right column is the part of the CUDA kernel from section 7 that carries the idea (abridged). The left column is the full Triton kernel. Count the lines that disappeared.</p>
      <h4>9a. Map</h4>
      <div className="mnd-three dec">
        <div className="mnd-card">
          <span className="mnd-kw">OWNERSHIP</span>
          <p>One program per <code>BLOCK</code> consecutive elements.</p>
        </div>
        <div className="mnd-card stg">
          <span className="mnd-kw">STAGING</span>
          <p>None. The compiler vectorizes the load and store.</p>
        </div>
        <div className="mnd-card coop">
          <span className="mnd-kw">COOPERATION</span>
          <p>None.</p>
        </div>
      </div>
      <div className="mnd-codecols">
        <div>
          <h5>Triton</h5>
          <Code lang="python" file="saxpy_triton.py">{String.raw`
import torch
import triton
import triton.language as tl

@triton.jit
def saxpy_kernel(x_ptr, y_ptr, a, n, BLOCK: tl.constexpr):
    pid = tl.program_id(0).to(tl.int64)          # int64: pid * BLOCK must not overflow int32
    offs = pid * BLOCK + tl.arange(0, BLOCK)
    mask = offs < n
    x = tl.load(x_ptr + offs, mask=mask, other=0.0)
    y = tl.load(y_ptr + offs, mask=mask, other=0.0)
    tl.store(y_ptr + offs, a * x + y, mask=mask)

def saxpy(a: float, x: torch.Tensor, y: torch.Tensor) -> None:
    assert x.is_cuda and y.is_cuda and x.is_contiguous() and y.is_contiguous()
    assert x.numel() == y.numel()
    n = x.numel()
    BLOCK = 1024
    grid = (triton.cdiv(n, BLOCK),)               # ceiling division, same as CUDA
    saxpy_kernel[grid](x, y, a, n, BLOCK=BLOCK, num_warps=4)
`}</Code>
        </div>
        <div>
          <h5>CUDA (core of section 7a)</h5>
          <Code lang="cpp" file="saxpy core (abridged)">{String.raw`
__global__ void saxpy(size_t n, float a,
                      const float* __restrict__ x, float* __restrict__ y) {
    size_t stride = (size_t)gridDim.x * blockDim.x;
    for (size_t i = (size_t)blockIdx.x * blockDim.x + threadIdx.x;
         i < n; i += stride)
        y[i] = a * x[i] + y[i];
}
// + float4 variant, tail loop, alignment checks,
//   grid sizing from the SM count
`}</Code>
        </div>
      </div>
      <p>Mapping: <code>pid * BLOCK + arange</code> is the block-and-thread index in one expression, <code>mask</code> is the <code>if (i &lt; n)</code>, and there is no grid-stride loop because each program takes one tile. The grid is as large as the data, since programs are cheap. <code>num_warps=4</code> means 128 threads share the 1,024 elements, 8 per thread.</p>
      <h4>9b. Reduction</h4>
      <div className="mnd-three dec">
        <div className="mnd-card">
          <span className="mnd-kw">OWNERSHIP</span>
          <p>A program owns a strided set of tiles and keeps a vector accumulator.</p>
        </div>
        <div className="mnd-card stg">
          <span className="mnd-kw">STAGING</span>
          <p>Accumulator tile in registers. The compiler adds shared memory for the cross-warp step.</p>
        </div>
        <div className="mnd-card coop">
          <span className="mnd-kw">COOPERATION</span>
          <p><code>tl.sum</code> inside the program, <code>tl.atomic_add</code> across programs.</p>
        </div>
      </div>
      <div className="mnd-codecols">
        <div>
          <h5>Triton</h5>
          <Code lang="python" file="sum_triton.py">{String.raw`
import torch
import triton
import triton.language as tl

@triton.jit
def sum_kernel(x_ptr, out_ptr, n, BLOCK: tl.constexpr):
    pid = tl.program_id(0)
    nprog = tl.num_programs(0)
    acc = tl.zeros([BLOCK], dtype=tl.float32)            # vector accumulator, one slot per lane
    for start in range(pid * BLOCK, n, nprog * BLOCK):   # grid-stride loop over tiles
        offs = start + tl.arange(0, BLOCK)
        acc += tl.load(x_ptr + offs, mask=offs < n, other=0.0)
    tl.atomic_add(out_ptr, tl.sum(acc, axis=0))          # block result, then grid-level atomic

def triton_sum(x: torch.Tensor) -> torch.Tensor:
    out = torch.zeros(1, device=x.device, dtype=torch.float32)
    BLOCK = 2048
    sms = torch.cuda.get_device_properties(x.device).multi_processor_count
    grid = (min(triton.cdiv(x.numel(), BLOCK), 4 * sms),)
    sum_kernel[grid](x, out, x.numel(), BLOCK=BLOCK)
    return out[0]
`}</Code>
        </div>
        <div>
          <h5>CUDA (core of section 7b)</h5>
          <Code lang="cpp" file="reduce core (abridged)">{String.raw`
float v = 0.f;                                   // grid-stride sum
for (size_t i = ...; i < n; i += stride) v += in[i];
v = warp_sum(v);                                 // 5 shuffles
if (lane == 0) partial[warp] = v;
__syncthreads();
if (warp == 0) {
    v = (lane < nwarps) ? partial[lane] : 0.f;
    v = warp_sum(v);
    if (lane == 0) atomicAdd(out, v);
}
`}</Code>
        </div>
      </div>
      <p>The two levels in the CUDA code (shuffles, shared array) are one call to <code>tl.sum</code>. The loop keeps a vector accumulator rather than a scalar, so the cross-lane reduction happens once at the end, not on every iteration. The result is the same up to float addition order, and <code>tl.atomic_add</code> has the same non-determinism as <code>atomicAdd</code>.</p>
      <h4>9c. Transpose</h4>
      <div className="mnd-three dec">
        <div className="mnd-card">
          <span className="mnd-kw">OWNERSHIP</span>
          <p>One program per <code>BM × BN</code> tile of the input.</p>
        </div>
        <div className="mnd-card stg">
          <span className="mnd-kw">STAGING</span>
          <p>None written. <code>tl.trans</code> forces a layout change the compiler does through shared memory.</p>
        </div>
        <div className="mnd-card coop">
          <span className="mnd-kw">COOPERATION</span>
          <p>None written. The compiler inserts the barrier.</p>
        </div>
      </div>
      <Code lang="python" file="transpose_triton.py">{String.raw`
import torch
import triton
import triton.language as tl

@triton.jit
def transpose_kernel(in_ptr, out_ptr, rows, cols, BM: tl.constexpr, BN: tl.constexpr):
    pid_m = tl.program_id(0)                     # tile row in the input
    pid_n = tl.program_id(1)                     # tile column in the input
    rm = pid_m * BM + tl.arange(0, BM)
    rn = pid_n * BN + tl.arange(0, BN)

    in_mask = (rm[:, None] < rows) & (rn[None, :] < cols)
    tile = tl.load(in_ptr + rm[:, None] * cols + rn[None, :], mask=in_mask, other=0.0)   # (BM, BN)

    # out is (cols, rows) row-major: element (c, r) lives at c * rows + r.
    out_ptrs = out_ptr + rn[:, None] * rows + rm[None, :]                                # (BN, BM)
    out_mask = (rn[:, None] < cols) & (rm[None, :] < rows)
    tl.store(out_ptrs, tl.trans(tile), mask=out_mask)

def transpose(x: torch.Tensor) -> torch.Tensor:
    rows, cols = x.shape
    out = torch.empty((cols, rows), device=x.device, dtype=x.dtype)
    BM, BN = 32, 32
    grid = (triton.cdiv(rows, BM), triton.cdiv(cols, BN))
    transpose_kernel[grid](x, out, rows, cols, BM=BM, BN=BN)
    return out
`}</Code>
      <p>Compare with 7c. The shared tile, the <code>+ 1</code> padding, the barrier and the swapped block indices are all gone. You describe the load tile, the store tile, and the transpose between them. The compiler must still make both global accesses coalesced, which forces the register-to-shared-to-register shuffle that you wrote by hand. In the pointer arithmetic, indices are 32-bit: for matrices over 2³¹ elements, convert <code>rm</code> and <code>rn</code> to <code>tl.int64</code> first.</p>
      <h4>9d. Softmax</h4>
      <div className="mnd-three dec">
        <div className="mnd-card">
          <span className="mnd-kw">OWNERSHIP</span>
          <p>One program per row. The whole row is one tile of <code>next_power_of_2(cols)</code> elements.</p>
        </div>
        <div className="mnd-card stg">
          <span className="mnd-kw">STAGING</span>
          <p>The row is loaded once and reused for max, exp and sum, all in registers.</p>
        </div>
        <div className="mnd-card coop">
          <span className="mnd-kw">COOPERATION</span>
          <p><code>tl.max</code> and <code>tl.sum</code> along the tile axis, compiled to shuffles and shared memory.</p>
        </div>
      </div>
      <div className="mnd-codecols">
        <div>
          <h5>Triton</h5>
          <Code lang="python" file="softmax_triton.py">{String.raw`
import torch
import triton
import triton.language as tl

@triton.jit
def softmax_kernel(x_ptr, y_ptr, cols, BLOCK: tl.constexpr):
    row = tl.program_id(0).to(tl.int64)
    offs = tl.arange(0, BLOCK)
    mask = offs < cols
    x = tl.load(x_ptr + row * cols + offs, mask=mask, other=-float("inf"))
    x = x - tl.max(x, axis=0)                    # row max, broadcast back over the tile
    num = tl.exp(x)                              # exp(-inf) = 0 for the masked lanes
    y = num / tl.sum(num, axis=0)
    tl.store(y_ptr + row * cols + offs, y, mask=mask)

def softmax(x: torch.Tensor) -> torch.Tensor:
    rows, cols = x.shape
    assert x.is_cuda and x.is_contiguous()
    y = torch.empty_like(x)
    BLOCK = triton.next_power_of_2(cols)         # tile must be a power of two
    num_warps = 4 if BLOCK <= 2048 else 8 if BLOCK <= 8192 else 16
    softmax_kernel[(rows,)](x, y, cols, BLOCK=BLOCK, num_warps=num_warps)
    return y
`}</Code>
        </div>
        <div>
          <h5>CUDA (core of section 7d)</h5>
          <Code lang="cpp" file="softmax core (abridged)">{String.raw`
// one block per row
float m = -INFINITY;
for (int c = threadIdx.x; c < cols; c += blockDim.x)
    m = fmaxf(m, xr[c]);
m = block_allreduce(m, -INFINITY, MaxOp());
float s = 0.f;
for (int c = threadIdx.x; c < cols; c += blockDim.x)
    s += expf(xr[c] - m);
s = block_allreduce(s, 0.f, SumOp());
for (int c = threadIdx.x; c < cols; c += blockDim.x)
    yr[c] = expf(xr[c] - m) / s;
// + warp_max, block_allreduce helpers
//   with __shfl_xor_sync, shared array
//   and two __syncthreads
`}</Code>
        </div>
      </div>
      <p>The CUDA kernel reads the row three times from global memory (or relies on L1 and L2 to absorb the repeats). The Triton kernel loads the row once into the tile and keeps it in registers, so it reads once and writes once. That is the <Term id="kernel-fusion">fusion</Term> advantage of the tile model. The limit is that the whole row must fit in registers: with <code>BLOCK = 65536</code> floats and 16 warps, that is 128 floats per thread, which starts to spill. For longer rows, loop over chunks with the online (m, d) update from section 7d.</p>
      <h4>A matmul loop, for the pipelining knob</h4>
      <Code lang="python" file="matmul_triton_core.py">{String.raw`
import triton
import triton.language as tl

@triton.autotune(
    configs=[
        triton.Config({"BM": 128, "BN": 128, "BK": 32}, num_warps=8, num_stages=3),
        triton.Config({"BM": 64,  "BN": 128, "BK": 32}, num_warps=4, num_stages=4),
        triton.Config({"BM": 64,  "BN": 64,  "BK": 32}, num_warps=4, num_stages=3),
    ],
    key=["M", "N", "K"],
)
@triton.jit
def matmul_kernel(a_ptr, b_ptr, c_ptr, M, N, K,
                  stride_am, stride_ak, stride_bk, stride_bn, stride_cm, stride_cn,
                  BM: tl.constexpr, BN: tl.constexpr, BK: tl.constexpr):
    pid_m = tl.program_id(0)
    pid_n = tl.program_id(1)
    rm = pid_m * BM + tl.arange(0, BM)
    rn = pid_n * BN + tl.arange(0, BN)
    rk = tl.arange(0, BK)
    a_ptrs = a_ptr + rm[:, None] * stride_am + rk[None, :] * stride_ak     # (BM, BK)
    b_ptrs = b_ptr + rk[:, None] * stride_bk + rn[None, :] * stride_bn     # (BK, BN)
    acc = tl.zeros((BM, BN), dtype=tl.float32)
    for k in range(0, tl.cdiv(K, BK)):                                      # pipelined by num_stages
        a = tl.load(a_ptrs, mask=(rm[:, None] < M) & (rk[None, :] < K - k * BK), other=0.0)
        b = tl.load(b_ptrs, mask=(rk[:, None] < K - k * BK) & (rn[None, :] < N), other=0.0)
        acc += tl.dot(a, b)                                                 # Tensor Cores
        a_ptrs += BK * stride_ak
        b_ptrs += BK * stride_bk
    c_ptrs = c_ptr + rm[:, None] * stride_cm + rn[None, :] * stride_cn
    tl.store(c_ptrs, acc.to(c_ptr.dtype.element_ty), mask=(rm[:, None] < M) & (rn[None, :] < N))
`}</Code>
      <p>The loop body is the staging step: each iteration loads a <code>BM × BK</code> and a <code>BK × BN</code> tile and multiplies them into a register accumulator. The three configurations differ in tile size, <code>num_warps</code> and <code>num_stages</code>; the <Term id="autotuning">autotuner</Term> times each and keeps the best per shape. Tile sizes, pipelining depth and the search over them are developed in the <Link to="/deep/matmul/12-triton">matmul deep dive</Link>.</p>
      <Note kind="warn" label="Pitfalls">
        <ul>
          <li><strong>A non-power-of-two <code>tl.arange</code></strong> fails to compile. Use the next power of two and a mask.</li>
          <li><strong>Forgetting <code>other=</code></strong> on a load that feeds a reduction. The masked lanes are undefined, so a sum or max reads garbage. Use <code>0.0</code> for sums, <code>-inf</code> for max.</li>
          <li><strong>Forgetting the mask on the store.</strong> It writes past the end of the row or matrix.</li>
          <li><strong>32-bit offsets.</strong> <code>row * cols</code> overflows int32 above 2³¹ elements. Cast with <code>.to(tl.int64)</code>.</li>
          <li><strong>Tile too large.</strong> A tile that does not fit in registers spills silently. If performance falls off a cliff as <code>BLOCK</code> grows, you spilled. Reduce the tile or loop over chunks.</li>
          <li><strong>Non-contiguous inputs.</strong> A kernel that assumes unit stride on the last axis gives wrong results on a transposed view. Pass strides, or call <code>.contiguous()</code> first.</li>
        </ul>
      </Note>
      <GoesWrong title="An autotune key that ignores the shapes"
        symptom={<>The matmul is fast on the first shape you try and much slower on the next. <code>TRITON_PRINT_AUTOTUNING=1</code> shows the tuner ran once and never again.</>}
        cause={<>Triton re-runs the search only when an argument named in <code>key</code> changes value. With <code>key=[]</code>, or a key that omits <code>M</code>, <code>N</code> and <code>K</code>, the config tuned for the first shape is reused for every later one.</>}
        fix={<>List every argument that changes the best config, as the matmul above does with <code>key=["M", "N", "K"]</code>. Round large shapes to buckets if you see too many re-tunes.</>} />
      <GoesWrong title="A fixed grid with an autotuned BLOCK"
        symptom={<>Output is correct for the first quarter of the array and zeros or stale values after it, only for some configs.</>}
        cause={<>The grid was computed with <code>BLOCK = 1024</code> outside the kernel call, but the autotuner picked <code>BLOCK = 256</code>. Each program now covers 256 elements and only a quarter of the programs exist.</>}
        fix={<>Make the grid a function of the chosen config: <code>grid = lambda meta: (triton.cdiv(n, meta["BLOCK"]),)</code>.</>} />
      <InTheWild title="Where Triton kernels already run for you">
        <p>PyTorch's <code>torch.compile</code> uses TorchInductor, which generates Triton kernels for GPU code and fuses chains of elementwise and reduction ops into one kernel. Set <code>TORCH_COMPILE_DEBUG=1</code> and open <code>output_code.py</code> to read them, and you will recognise the tile pattern of this page. LinkedIn's open-source Liger Kernel is a library of hand-written Triton kernels for LLM training (RMSNorm, RoPE, SwiGLU, fused linear cross-entropy and others) that plugs into Hugging Face models.</p>
      </InTheWild>
      <InPractice>
        <p>Start a new fused op in Triton: write the three decisions, load a tile with a mask, and compare with the PyTorch reference on shapes like 1, 31 and 1,001. Before trusting a number, check that the autotune key and the grid match the config being timed. If the profile later points at lane-level control, move to CUDA using the table on the next page.</p>
      </InPractice>
      <Checks>
        <Check q={<>A Triton program has <code>BLOCK = 512</code> and <code>num_warps = 4</code>. How many elements does each thread hold, and can the load be vectorized?</>}>
            <p>4 warps × 32 = 128 threads, so 512 / 128 = 4 elements per thread. With four fp32 elements contiguous per thread and a 16-byte-aligned base, that is one 16-byte vector load per thread.</p>
        </Check>
        <Check q={<>Why does softmax's <code>tl.load</code> use <code>other=-float("inf")</code> and the sum kernel use <code>other=0.0</code>?</>}>
            <p>The fallback must be the identity of the later reduction. <code>-inf</code> never wins a max and gives <code>exp(-inf) = 0</code> in the sum. <code>0.0</code> adds nothing to a sum.</p>
        </Check>
        <Check q={<>Where did the <code>__syncthreads()</code> of the CUDA transpose go?</>}>
            <p>The compiler inserts a barrier when it converts the tile's layout through shared memory for <code>tl.trans</code>. Because you wrote tile-level operations, there is no point at which a thread could read another thread's unwritten data.</p>
        </Check>
      </Checks>
      <TryIt>
        <li>Run the softmax kernel on Colab for <code>cols</code> = 1000, 1024 and 5000. Print <code>BLOCK</code>. How much of the tile is masked in each case?</li>
        <li>Time it against <code>torch.softmax</code> for 8192 × 4096. Then sweep <code>num_warps</code> in 1, 2, 4, 8, 16 and find the best.</li>
        <li>Set the environment variable <code>TRITON_INTERPRET=1</code> and run the saxpy kernel on CPU tensors with a deliberately wrong mask. Observe the out-of-bounds error.</li>
      </TryIt>
      <FurtherReading items={[
        { title: 'Triton tutorials', href: 'https://triton-lang.org/main/getting-started/tutorials/index.html', why: 'Vector add, fused softmax, matmul and fused attention, each a runnable kernel in the style of this page.' },
      ]} />
    </div>
  )
}
