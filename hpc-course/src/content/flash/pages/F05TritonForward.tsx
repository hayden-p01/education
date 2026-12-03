import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InPractice, Note, Refresher, Term, TryIt, Walk } from '../../../components'
import '../flash.css'

const FWD = String.raw`
import math
import torch
import triton
import triton.language as tl


@triton.jit
def _attn_fwd(
    Q, K, V, O, L,                    # Q,K,V,O: (Z,H,N,D) contiguous. L: (Z,H,N) float32
    sm_scale,                         # 1 / sqrt(D)
    stride_z, stride_h, stride_n,     # element strides shared by Q,K,V,O (last dim stride is 1)
    H, N,
    D: tl.constexpr, BLOCK_M: tl.constexpr, BLOCK_N: tl.constexpr, CAUSAL: tl.constexpr,
):
    pid_m = tl.program_id(0)                      # which Q block
    pid_zh = tl.program_id(1)                     # which (batch, head)
    z = pid_zh // H
    h = pid_zh % H
    base = z.to(tl.int64) * stride_z + h.to(tl.int64) * stride_h   # start of this head

    offs_m = pid_m * BLOCK_M + tl.arange(0, BLOCK_M)   # global query rows of this program
    offs_n = tl.arange(0, BLOCK_N)                     # key columns within a K/V block
    offs_d = tl.arange(0, D)                           # head-dim columns

    # Load the Q tile once. It stays in registers/SRAM for the whole inner loop.
    q_ptrs = Q + base + offs_m[:, None] * stride_n + offs_d[None, :]
    q = tl.load(q_ptrs, mask=offs_m[:, None] < N, other=0.0)          # [BLOCK_M, D]

    # Running statistics, one entry per query row. Kept in fp32.
    m_i = tl.full([BLOCK_M], float("-inf"), dtype=tl.float32)         # running max
    l_i = tl.zeros([BLOCK_M], dtype=tl.float32)                       # running normalizer
    acc = tl.zeros([BLOCK_M, D], dtype=tl.float32)                    # unnormalized output

    # exp(x) = exp2(x * log2(e)). Fold log2(e) into the scale so the loop uses exp2.
    qk_scale = sm_scale * 1.4426950408889634

    # Causal: this Q block only needs keys up to its own last row.
    hi = N
    if CAUSAL:
        hi = tl.minimum(N, (pid_m + 1) * BLOCK_M)

    for start_n in range(0, hi, BLOCK_N):
        cols = start_n + offs_n                                       # global key indices

        # K tile loaded transposed: shape [D, BLOCK_N], so tl.dot(q, k) gives Q @ K^T.
        k_ptrs = K + base + cols[None, :] * stride_n + offs_d[:, None]
        k = tl.load(k_ptrs, mask=cols[None, :] < N, other=0.0)

        s = tl.dot(q, k) * qk_scale                                   # [BLOCK_M, BLOCK_N], log2 units

        valid = cols[None, :] < N                                     # padding columns
        if CAUSAL:
            valid = valid & (offs_m[:, None] >= cols[None, :])        # key index <= query index
        s = tl.where(valid, s, float("-inf"))

        m_new = tl.maximum(m_i, tl.max(s, axis=1))                    # new running max
        alpha = tl.exp2(m_i - m_new)                                  # rescale factor for old state
        p = tl.exp2(s - m_new[:, None])                               # [BLOCK_M, BLOCK_N]
        l_i = l_i * alpha + tl.sum(p, axis=1)                         # update normalizer
        acc = acc * alpha[:, None]                                    # rescale old output

        v_ptrs = V + base + cols[:, None] * stride_n + offs_d[None, :]
        v = tl.load(v_ptrs, mask=cols[:, None] < N, other=0.0)        # [BLOCK_N, D]
        acc += tl.dot(p.to(v.dtype), v)                               # acc += P @ V
        m_i = m_new

    acc = acc / l_i[:, None]                                          # the one division
    o_ptrs = O + base + offs_m[:, None] * stride_n + offs_d[None, :]
    tl.store(o_ptrs, acc.to(O.dtype.element_ty), mask=offs_m[:, None] < N)
    # logsumexp in log2 units (m_i is already in log2 units): L = m + log2(l)
    tl.store(L + pid_zh * N + offs_m, m_i + tl.log2(l_i), mask=offs_m < N)


def flash_attn(q, k, v, causal=False, BLOCK_M=64, BLOCK_N=64):
    Z, H, N, D = q.shape
    assert q.is_contiguous() and k.is_contiguous() and v.is_contiguous()
    assert q.shape == k.shape == v.shape
    assert D in (16, 32, 64, 128), "D must be a power of two >= 16 for tl.dot"
    o = torch.empty_like(q)
    L = torch.empty((Z, H, N), device=q.device, dtype=torch.float32)
    grid = (triton.cdiv(N, BLOCK_M), Z * H)
    _attn_fwd[grid](
        q, k, v, o, L, 1.0 / math.sqrt(D),
        q.stride(0), q.stride(1), q.stride(2), H, N,
        D=D, BLOCK_M=BLOCK_M, BLOCK_N=BLOCK_N, CAUSAL=causal,
        num_warps=4, num_stages=2,
    )
    return o, L
`

const CHECK = String.raw`
import math
import torch
import torch.nn.functional as F
from flash_fwd import flash_attn

torch.manual_seed(0)
Z, H, N, D = 2, 4, 1000, 64            # N is not a multiple of 64 on purpose: tests the masks
q, k, v = (torch.randn(Z, H, N, D, device="cuda", dtype=torch.float16) for _ in range(3))

for causal in (False, True):
    o, L = flash_attn(q, k, v, causal=causal)
    ref = F.scaled_dot_product_attention(q, k, v, is_causal=causal)
    print(f"causal={causal}  max |O - ref| = {(o - ref).abs().max().item():.2e}")

    # Check L against a float32 reference. L is in log2 units, so convert to natural log.
    s = (q.float() @ k.float().transpose(-1, -2)) / math.sqrt(D)
    if causal:
        mask = torch.triu(torch.ones(N, N, dtype=torch.bool, device="cuda"), diagonal=1)
        s = s.masked_fill(mask, float("-inf"))
    lse = torch.logsumexp(s, dim=-1)
    print(f"             max |L*ln2 - lse| = {(L * math.log(2) - lse).abs().max().item():.2e}")

# Memory: naive attention materializes N x N, the kernel does not.
def naive(q, k, v):
    s = (q @ k.transpose(-1, -2)) / math.sqrt(q.shape[-1])
    return torch.softmax(s.float(), dim=-1).to(q.dtype) @ v

q, k, v = (torch.randn(1, 8, 8192, 128, device="cuda", dtype=torch.float16) for _ in range(3))
for name, fn in (("naive", naive), ("flash", lambda a, b, c: flash_attn(a, b, c)[0])):
    torch.cuda.synchronize(); torch.cuda.reset_peak_memory_stats()
    base = torch.cuda.memory_allocated()
    fn(q, k, v)
    torch.cuda.synchronize()
    print(f"{name}: extra peak memory {(torch.cuda.max_memory_allocated() - base) / 2**20:.0f} MiB")
`

const PSEUDO = String.raw`
// One thread block = one (batch, head, Q block of BM=64 rows). 4 warps; warp w owns rows [16w, 16w+16).
// mma.sync m16n8k16: a warp computes a 16-row tile; in the accumulator layout, each row of the tile
// is spread across the 4 lanes of a "quad" (lanes 4r..4r+3), and a lane holds rows (lane/4) and (lane/4 + 8).
__global__ void flash_fwd(const half* Q, const half* K, const half* V, half* O, float* L,
                          int N, float scale_log2) {
  constexpr int BM = 64, BN = 64, D = 128;
  extern __shared__ half smem[];
  half (*sK)[D] = (half (*)[D]) smem;               // BN x D, shared by all 4 warps
  half (*sV)[D] = (half (*)[D]) (smem + BN * D);    // BN x D, shared by all 4 warps

  int warp = threadIdx.x / 32, lane = threadIdx.x % 32;
  int q0   = blockIdx.x * BM + warp * 16;           // first query row owned by this warp

  half  q_frag[16 * D / 32];                        // this warp's Q slice, in registers
  float o_acc[16 * D / 32] = {0};                   // this warp's output slice, in registers
  float m[2] = {-INFINITY, -INFINITY}, l[2] = {0, 0};   // 2 rows per thread
  load_Q_to_registers(q_frag, Q, q0);               // once

  int kv_end = causal ? min(N, (blockIdx.x + 1) * BM) : N;
  for (int j = 0; j < kv_end; j += BN) {
    cp_async_tile(sK, K + j * D); cp_async_tile(sV, V + j * D);   // all 128 threads cooperate
    __syncthreads();                                 // K, V tiles visible to every warp

    float s[16 * BN / 32];                           // warp's 16 x BN score tile, in registers
    s = mma(q_frag, sK);  scale_and_mask(s, scale_log2, q0, j);

    for (int r = 0; r < 2; ++r) {                    // the 2 rows this thread touches
      float mx = row_max(s, r);                      // max over my values in row r
      mx = fmaxf(mx, __shfl_xor_sync(~0u, mx, 1));   // combine the quad: 2 shuffles,
      mx = fmaxf(mx, __shfl_xor_sync(~0u, mx, 2));   // no shared memory needed
      float m_new = fmaxf(m[r], mx), alpha = exp2f(m[r] - m_new);
      float rs = 0;  for (auto& x : row_values(s, r)) { x = exp2f(x - m_new); rs += x; }
      l[r] = l[r] * alpha + rs;                      // quad-reduce of rs is deferred to the end
      scale_row(o_acc, r, alpha);  m[r] = m_new;
    }
    o_acc = mma(to_half_A_fragment(s), sV, o_acc);   // P (registers) x V (shared) accumulates
    __syncthreads();                                 // before the next tile overwrites sK, sV
  }
  quad_reduce_sum(l);                                // finish the row sums once
  for (int r = 0; r < 2; ++r) scale_row(o_acc, r, 1.f / l[r]);
  store_O(O, o_acc, q0);  if (lane % 4 == 0) store_L(L, q0 + lane / 4, m, l);   // + 8 for 2nd row
}
`

export default function F05TritonForward() {
  return (
    <div className="fl">
      <Refresher>
        <p>This kernel is <Link to="/deep/flash/03-tiled-algorithm">the tiled algorithm</Link> with the <Link to="/deep/flash/02-online-softmax#process-the-row-in-blocks">online recurrence</Link> written in <Link to="/deep/mindset/09-triton-mindset">Triton</Link>, where one <Term id="program-id">program</Term> owns one tile of work.</p>
      </Refresher>
      <p>If the block-level model of Triton is new, read <Link to="/deep/mindset">Thinking in Threads and Tiles</Link> first. In Triton, one <em>program</em> handles one tile of work. Here a program owns one Q block of <code>BLOCK_M</code> rows for one (batch, head) pair. Everything inside the kernel is a tile (the launch sets <Term id="num-warps">num_warps</Term> and the compiler spreads each tile over those warps): <code>q</code> is BLOCK_M×D, <code>k</code> is D×BLOCK_N, <code>s</code> is BLOCK_M×BLOCK_N. The compiler decides which thread holds which element.</p>
      <p>The kernel simplifies the official fused-attention tutorial: contiguous (Z, H, N, D) tensors, no autotuning, no backward, no head-dimension tricks. It was written against the Triton 2.x/3.x language (<code>tl.dot</code>, <code>tl.exp2</code>, <code>tl.where</code>).</p>

      <Code lang="python" file="flash_fwd.py">{FWD}</Code>

      <Code lang="python" file="check_flash.py">{CHECK}</Code>
      <p>Expect the max error against the reference to be around 1e-3 in fp16, since both sides round differently, and the <code>L</code> error to be around 1e-5 or smaller. For N = 8192 and 8 heads, the naive version's extra peak memory is several GiB (S in fp16, a float32 copy for the softmax, and P), and the kernel's is just the 16 MiB output plus the small <code>L</code>. Your exact numbers depend on PyTorch's allocator.</p>

      <H3>Walkthrough</H3>
      <Walk>
        <Walk.Step><strong>Grid and ownership.</strong> <code>pid_m</code> picks a Q block, <code>pid_zh</code> picks a (batch, head). The grid is <code>(⌈N/BLOCK_M⌉, Z·H)</code>, so every Q block of every head is an independent program. This is the outer loop of section 03, run in parallel.</Walk.Step>
        <Walk.Step><strong>Pointer arithmetic.</strong> <code>base</code> is the offset of this head's first element (int64 to avoid overflow on big tensors). Element (row r, col c) of the head is at <code>base + r*stride_n + c</code>, because the last dimension has stride 1. <code>offs_m[:, None] * stride_n + offs_d[None, :]</code> broadcasts to a BLOCK_M×D grid of offsets, one load for the whole tile.</Walk.Step>
        <Walk.Step><strong>Q load and mask.</strong> The last Q block can run past N, so rows with <code>offs_m &gt;= N</code> load zeros. Those rows compute garbage that is never stored (the stores are masked the same way).</Walk.Step>
        <Walk.Step><strong>State.</strong> <code>m_i</code>, <code>l_i</code>, <code>acc</code> are the m, ℓ and õ of section 02, one per row, in fp32 even though Q, K, V are fp16. Accumulating in fp16 would lose the small terms.</Walk.Step>
        <Walk.Step><strong>exp2 trick.</strong> Hardware computes 2<sup>x</sup> faster than e<sup>x</sup>, and e<sup>x</sup> = 2<sup>x·log₂e</sup>. Multiplying the scores by <code>sm_scale · log2(e)</code> once puts them in "log2 units", and every later <code>exp2</code> then equals the e<sup>·</sup> of the math. Max and differences are unaffected by the unit change. The price: <code>m_i</code> and the saved <code>L</code> are in log2 units too.</Walk.Step>
        <Walk.Step><strong>Loop bound.</strong> Non-causal loops over all N keys. Causal stops at <code>(pid_m+1)*BLOCK_M</code>, the first column past this block's last row. Tiles beyond it are skipped entirely, never loaded.</Walk.Step>
        <Walk.Step><strong>K load, transposed.</strong> The pointer grid is <code>cols[None, :] * stride_n + offs_d[:, None]</code>, shape D×BLOCK_N, so element (d, c) is K[col c, dim d]. Then <code>tl.dot(q, k)</code> is Q·Kᵀ with no explicit transpose. Columns past N load zeros.</Walk.Step>
        <Walk.Step><strong>Scores and mask.</strong> <code>s</code> is the S tile. <code>valid</code> kills padding columns and, when causal, entries with key index above query index. Setting them to −∞ <em>before</em> the max makes them contribute 0 to <code>p</code>. In the non-causal case the first tile always has valid columns, so <code>m_new</code> is finite and <code>exp2(−inf − finite)</code> is a clean 0 (a row whose first tile were fully masked would give <code>−inf − (−inf)</code>, a NaN; neither mode can produce that here).</Walk.Step>
        <Walk.Step><strong>Online update.</strong> <code>m_new</code>, <code>alpha</code>, <code>p</code>, <code>l_i</code> and the <code>acc</code> rescale are the equations of section 02 line for line.</Walk.Step>
        <Walk.Step><strong>P·V.</strong> <code>p</code> is cast to fp16 so the multiply runs on Tensor Cores (the same rounding FlashAttention makes), and <code>acc +=</code> accumulates the product in fp32. Then <code>m_i = m_new</code> for the next iteration.</Walk.Step>
        <Walk.Step><strong>Epilogue.</strong> Divide once by <code>l_i</code>, cast to the output dtype, store O. Store <code>m_i + log2(l_i)</code>, the logsumexp of the scaled scores in log2 units; the backward pass recovers P as <code>exp2(s − L)</code>.</Walk.Step>
      </Walk>

      <Note kind="warn" label="Pitfalls">
        <ul>
          <li><code>tl.dot</code> needs every tile dimension to be at least 16 and a power of two. That is why D is restricted and why BLOCK_M, BLOCK_N stay at 16 or more.</li>
          <li>Forgetting the −∞ mask on padding columns when N is not a multiple of BLOCK_N silently adds the zero-padded keys (score 0, weight e<sup>0−m</sup>) into the softmax.</li>
          <li>Using <code>exp</code> after folding log2(e) into the scale gives wrong results with no error message.</li>
          <li>Larger tiles reduce K/V traffic but raise register and shared-memory use. The right BLOCK_M, BLOCK_N, <code>num_warps</code> and <code>num_stages</code> depend on D and the GPU; production code autotunes them.</li>
        </ul>
      </Note>

      <GoesWrong
        title="Tiles too big: registers spill and the kernel crawls"
        symptom={<>You raise <code>BLOCK_M</code> from 64 to 256 for D = 128 hoping for less K/V traffic. The kernel gets much slower, and Nsight Compute shows local-memory (spill) traffic and low occupancy.</>}
        cause={<>The accumulator <code>acc</code> alone is BLOCK_M × D fp32 values: 256 × 128 = 32768 values. Over 4 warps (128 threads) that is 256 registers per thread, above the 255-per-thread limit, so the compiler <Term id="register-spilling">spills</Term> to local memory before counting <code>q</code>, <code>s</code> and <code>p</code>.</>}
        fix={<>Shrink BLOCK_M (64 or 128 are typical for D = 128), or raise <code>num_warps</code> so the same tile spreads over more threads. Sweep the sizes with <Term id="autotuning">autotuning</Term> and check the spill count the compiler reports, instead of guessing.</>}
      />

      <H3>The same thing in CUDA terms</H3>
      <p>Triton hides which thread owns what. In CUDA you decide it, and the decision is what FlashAttention-2 optimized (section 07). The pseudocode below follows the FlashAttention-2 layout: one thread block per (head, Q block), 4 warps, and each warp owns 16 rows of the 64-row Q tile. See <Link to="/deep/mindset">the mindset page</Link> for the warp and thread-block vocabulary.</p>
      <Code lang="cpp" file="flash_fwd_pseudo.cu  (pseudocode)">{PSEUDO}</Code>
      <p>Notice what each warp never needs from the others: its rows of S, its row statistics, and its slice of O are all its own. The only shared data are the K and V tiles, which are read-only. That independence is the point of section 07.</p>

      <InPractice>
        <p>Write a kernel like this to learn, or to fuse something custom into attention (a bias, a mask pattern). For standard attention, call the library: it is tuned per GPU and head dimension. Either way, test against <code>scaled_dot_product_attention</code> on awkward shapes first, such as N = 1, 63 and 65.</p>
      </InPractice>

      <Checks>
        <Check q={<>Why is <code>acc</code> multiplied by <code>alpha</code> before <code>P @ V</code> is added?</>}>
          <p>The old acc was accumulated against the old max. Converting it to the new max needs the factor α. The new product P·V is already computed against the new max (p uses m_new), so it needs no correction.</p>
        </Check>
        <Check q="What does the kernel store besides O, and why?">
          <p>The per-row logsumexp L, one float per row. The backward pass uses it to recompute P tile by tile instead of reading a stored N×N matrix.</p>
        </Check>
        <Check q="With CAUSAL=True and N = 1000, BLOCK_M = 64, how many K/V tiles does Q block 3 (rows 192 to 255) visit?">
          <p><code>hi = min(1000, 4·64) = 256</code>, so it visits ⌈256/64⌉ = 4 tiles: columns 0 to 255. Only the last of them (columns 192 to 255) contains masked entries.</p>
        </Check>
      </Checks>
      <TryIt>
        <li>Run the check on a GPU with N values 1, 63, 64, 65 and 1000, for both modes, to exercise the padding masks.</li>
        <li>Time <code>flash_attn</code> against <code>F.scaled_dot_product_attention</code> at N = 4096 for BLOCK_N in 32, 64, 128. Which wins and by how much on your GPU?</li>
        <li>Skip the mask on tiles strictly below the diagonal: split the loop into an unmasked part (<code>start_n + BLOCK_N &lt;= pid_m * BLOCK_M</code>) and a masked part. This is the second causal optimization mentioned in section 03.</li>
      </TryIt>
      <FurtherReading
        items={[
          { title: 'Triton tutorial 06: Fused Attention', href: 'https://triton-lang.org/main/getting-started/tutorials/06-fused-attention.html', why: 'The official kernel this page simplifies, with backward and autotuning.' },
        ]}
      />
    </div>
  )
}
