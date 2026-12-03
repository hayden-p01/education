import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Note, Refresher, Table, Term, Walk } from '../../../components'
import { Link } from 'react-router-dom'
import { PidFigure } from '../figures'
import '../matmul.css'

export default function Triton() {
  return (
    <div className="mm">
      <Refresher>
        <p>This is the <Link to="/deep/matmul/k3-shared-memory">K3 tile loop</Link> written for <Term id="triton">Triton</Term>, where one program owns one tile, as in <Link to="/course/07-triton">module 07</Link>. The <Link to="/deep/matmul/10-tensor-cores">Tensor Core page</Link> explains what <code>tl.dot</code> lowers to, and <Link to="/deep/matmul/k7-bank-conflicts#autotuning">K7</Link> covered <Term id="autotuning">autotuning</Term>.</p>
      </Refresher>

        <p>In CUDA you write for one thread and build the tile out of thread indices. In Triton you write for one <em>program</em> (see <Term id="program-id">program id</Term>), which owns a BLOCK_M×BLOCK_N tile of C, and you operate on whole tile-shaped tensors. <code>tl.dot</code> on two tiles is the block-level matmul. The compiler decides how many threads cooperate, how the tile is spread over their registers, and how data is staged. See <Link to="/deep/mindset/01-inversion">Thinking in Threads and Tiles</Link> for the model in general; this section is the matmul case.</p>

      <Code lang="python" file="triton_matmul.py">{String.raw`
import torch
import triton
import triton.language as tl


@triton.autotune(
    configs=[
        triton.Config({"BLOCK_M": 128, "BLOCK_N": 256, "BLOCK_K": 64, "GROUP_M": 8}, num_stages=3, num_warps=8),
        triton.Config({"BLOCK_M": 128, "BLOCK_N": 128, "BLOCK_K": 32, "GROUP_M": 8}, num_stages=4, num_warps=4),
        triton.Config({"BLOCK_M": 64, "BLOCK_N": 128, "BLOCK_K": 32, "GROUP_M": 8}, num_stages=4, num_warps=4),
        triton.Config({"BLOCK_M": 64, "BLOCK_N": 64, "BLOCK_K": 32, "GROUP_M": 8}, num_stages=5, num_warps=2),
    ],
    key=["M", "N", "K"],          # re-tune when the problem shape changes
)
@triton.jit
def matmul_kernel(
    a_ptr, b_ptr, c_ptr,
    M, N, K,
    stride_am, stride_ak, stride_bk, stride_bn, stride_cm, stride_cn,
    BLOCK_M: tl.constexpr, BLOCK_N: tl.constexpr, BLOCK_K: tl.constexpr,
    GROUP_M: tl.constexpr,
):
    # ---- 1. which tile of C does this program own? (grouped ordering, see the animation) ----
    pid = tl.program_id(axis=0)
    num_pid_m = tl.cdiv(M, BLOCK_M)
    num_pid_n = tl.cdiv(N, BLOCK_N)
    num_pid_in_group = GROUP_M * num_pid_n
    group_id = pid // num_pid_in_group
    first_pid_m = group_id * GROUP_M
    group_size_m = min(num_pid_m - first_pid_m, GROUP_M)
    pid_m = first_pid_m + (pid % group_size_m)
    pid_n = (pid % num_pid_in_group) // group_size_m

    # ---- 2. pointer tiles for the first K slice ----
    offs_m = (pid_m * BLOCK_M + tl.arange(0, BLOCK_M)) % M      # wrap instead of mask: rows beyond M re-read valid rows
    offs_n = (pid_n * BLOCK_N + tl.arange(0, BLOCK_N)) % N
    offs_k = tl.arange(0, BLOCK_K)
    a_ptrs = a_ptr + offs_m[:, None] * stride_am + offs_k[None, :] * stride_ak    # (BLOCK_M, BLOCK_K)
    b_ptrs = b_ptr + offs_k[:, None] * stride_bk + offs_n[None, :] * stride_bn    # (BLOCK_K, BLOCK_N)

    # ---- 3. march along K, accumulating in FP32 ----
    acc = tl.zeros((BLOCK_M, BLOCK_N), dtype=tl.float32)
    for k in range(0, tl.cdiv(K, BLOCK_K)):
        k_left = K - k * BLOCK_K
        a = tl.load(a_ptrs, mask=offs_k[None, :] < k_left, other=0.0)
        b = tl.load(b_ptrs, mask=offs_k[:, None] < k_left, other=0.0)
        acc = tl.dot(a, b, acc)
        a_ptrs += BLOCK_K * stride_ak
        b_ptrs += BLOCK_K * stride_bk

    # ---- 4. epilogue: convert and store with a bounds mask ----
    c = acc.to(tl.float16)
    offs_cm = pid_m * BLOCK_M + tl.arange(0, BLOCK_M)
    offs_cn = pid_n * BLOCK_N + tl.arange(0, BLOCK_N)
    c_ptrs = c_ptr + offs_cm[:, None] * stride_cm + offs_cn[None, :] * stride_cn
    c_mask = (offs_cm[:, None] < M) & (offs_cn[None, :] < N)
    tl.store(c_ptrs, c, mask=c_mask)


def matmul(a: torch.Tensor, b: torch.Tensor) -> torch.Tensor:
    assert a.ndim == 2 and b.ndim == 2 and a.shape[1] == b.shape[0]
    assert a.is_cuda and a.dtype == torch.float16 and b.dtype == torch.float16
    M, K = a.shape
    _, N = b.shape
    c = torch.empty((M, N), device=a.device, dtype=torch.float16)
    grid = lambda META: (triton.cdiv(M, META["BLOCK_M"]) * triton.cdiv(N, META["BLOCK_N"]),)
    matmul_kernel[grid](
        a, b, c, M, N, K,
        a.stride(0), a.stride(1), b.stride(0), b.stride(1), c.stride(0), c.stride(1),
    )
    return c


if __name__ == "__main__":
    torch.manual_seed(0)
    a = torch.randn((2048, 1024), device="cuda", dtype=torch.float16)
    b = torch.randn((1024, 1536), device="cuda", dtype=torch.float16)
    torch.testing.assert_close(matmul(a, b), torch.matmul(a, b), atol=1e-1, rtol=1e-2)
    ms = triton.testing.do_bench(lambda: matmul(a, b))
    print(f"{2 * 2048 * 1024 * 1536 / ms / 1e9:.1f} TFLOP/s")
`}</Code>

        <Walk>
          <Walk.Step><strong>One program, one tile.</strong> The launch grid is one program per C tile, a flat 1D grid. <code>pid</code> is the flat index. Step 1 turns it into a 2D tile coordinate with a <em>grouped</em> ordering, explained next.</Walk.Step>
          <Walk.Step><strong>Offset vectors.</strong> <code>tl.arange(0, BLOCK_M)</code> is a vector of row indices. <code>offs_m[:, None]</code> and <code>offs_k[None, :]</code> broadcast to a (BLOCK_M, BLOCK_K) grid of pointers. This is the thread-to-data mapping, written as index arithmetic over the whole tile with no <code>threadIdx</code>.</Walk.Step>
          <Walk.Step><strong>The % M wrap.</strong> Rows past M wrap to valid rows so the A loads need no row mask. Those extra rows produce garbage that the final masked store discards. K edges do need a mask, applied via <code>k_left</code>, with <code>other=0.0</code> so the padding contributes zero to the dot product.</Walk.Step>
          <Walk.Step><strong>The K loop</strong> is Kernel 3's window slide. <code>tl.dot(a, b, acc)</code> multiplies the two tiles and adds into <code>acc</code>, lowered to Tensor Core MMAs when the dtype allows.</Walk.Step>
          <Walk.Step><strong>Autotune.</strong> Each <code>Config</code> sets the tile sizes plus <code>num_warps</code> (threads per program / 32) and <code>num_stages</code> (software-pipeline depth, the cp.async or TMA ring from section 10). Triton benchmarks them on first call per distinct <code>key</code> and caches the winner. This is Kernel 7's autotuning, built in.</Walk.Step>
        </Walk>

        <Note kind="warn" label="Pitfalls"><ul>
          <li>Block dimensions must be powers of two, and larger tiles with high <code>num_stages</code> can exceed shared memory or registers, in which case that config fails to compile or launch. The listed configs are reasonable starting points for recent NVIDIA GPUs but are not tuned for any specific one.</li>
          <li>For FP32 tensors, recent Triton versions may use TF32 Tensor Cores in <code>tl.dot</code> by default, which reduces precision. Request IEEE FP32 with <code>input_precision="ieee"</code> if you need it.</li></ul></Note>

        <GoesWrong title="A Triton block size that spills registers"
          symptom={<>The 128×256 config with <code>num_warps=4</code> is slower than a 64×128 config, and the compiled kernel metadata reports register spills. Or a config with a high <code>num_stages</code> fails with an out-of-shared-memory error and is skipped.</>}
          cause={<>The accumulator holds BLOCK_M·BLOCK_N FP32 values spread over <code>num_warps</code>·32 threads. 128×256 over 128 threads is 256 registers per thread for the accumulator alone, past the 255 limit, so values go to <Term id="local-memory">local memory</Term>. Each extra stage also needs another (BLOCK_M + BLOCK_N)·BLOCK_K tile of shared memory.</>}
          fix={<>Raise <code>num_warps</code> to 8 for big tiles, lower BLOCK_N or <code>num_stages</code>, and let the autotuner discard failing configs. Include a few small configs in the list so every shape has a working choice.</>} />

        <H3>Grouped program ordering and L2 reuse</H3>
        <p>The hardware runs programs roughly in program-id order, and only a limited number are resident at the same moment (call it a wave). Each program reads a BLOCK_M×K panel of A and a K×BLOCK_N panel of B. If consecutive ids sweep along a row of tiles (row-major order), a wave of W programs needs <strong>1 A panel and W different B panels</strong>. If the ids instead cover a compact 2D block of tiles, the wave needs fewer distinct panels, so more of what is read comes from L2 instead of HBM. The code in step 1 produces that compact block: it walks <code>GROUP_M</code> tile-rows down first, then moves one column over, and repeats.</p>
        <p>The animation uses a grid of 8×8 tiles and waves of 8 programs. Pick a GROUP_M and step through the waves. The readout counts distinct A row-panels and B column-panels each wave touches. With GROUP_M = 1 (plain row-major) it is 1 + 8 = 9, at GROUP_M = 2 or 4 it is 6, and at GROUP_M = 8 it is back to 8 + 1 = 9, because a tall column of tiles is as wasteful as a wide row. The best shape is as square as the wave allows.</p>

        <PidFigure />

        <GoesWrong title="No grouped ordering on a large matmul"
          symptom={<>A 8192³ FP16 kernel with a plain row-major tile order reaches noticeably fewer TFLOP/s than the tutorial kernel, and the profiler shows a lower L2 hit rate and higher DRAM traffic, with the same instruction count.</>}
          cause={<>Programs launched together sweep one long row of C tiles. Each needs its own B panel, so a wave touches many distinct panels and L2 cannot hold them. The Triton tutorial reports a gain of more than 10% from grouping on some hardware (about 220 to 245 TFLOPS on an A100). The effect is largest when the matrices are large and L2 is small compared with the panels.</>}
          fix={<>Use <Term id="grouped-ordering">grouped ordering</Term> with GROUP_M around 8, as in step 1 of the code, and measure GROUP_M = 1 against 8 on your GPU.</>} />

        <GoesWrong title="TF32 silently lowers FP32 precision"
          symptom={<>A FP32 model gives results that differ in the 4th decimal from the CPU or from last month's run, and <code>torch.allclose</code> with a tight tolerance fails, while the matmul got faster.</>}
          cause={<>TF32 keeps 10 mantissa bits. In PyTorch, <code>torch.set_float32_matmul_precision("high")</code> allows TensorFloat32 for FP32 matmuls, and the default "highest" keeps full FP32. cuDNN convolutions allow TF32 by default, matmuls do not (PyTorch notes on CUDA semantics). Triton's <code>tl.dot</code> on FP32 inputs may do the same unless you pass <code>input_precision</code>.</>}
          fix={<>Decide on purpose. Keep the default for reference runs and tests, enable "high" for training or inference where you have checked the metric, and pin <code>input_precision="ieee"</code> in kernels that must be exact.</>} />

        <p>The effect is not free of caveats. It depends on the L2 size relative to the panels a wave touches, and on how many programs are actually resident, which the hardware decides. The grouped ordering is cheap and rarely hurts, which is why the standard Triton matmul uses it. The same swizzle idea appears in CUTLASS as threadblock rasterization.</p>

        <H3>What the compiler does for you</H3>
        <Table>
          <thead><tr><th>CUDA ladder step</th><th>In Triton</th></tr></thead>
          <tbody>
            <tr><td>K1 to K2: thread to element mapping, coalescing</td><td>Not written. You write contiguous offset vectors; the compiler picks a per-thread layout and, for contiguous accesses, wide vectorized loads.</td></tr>
            <tr><td>K3: shared-memory tiles, barriers</td><td>Inserted by the compiler around <code>tl.dot</code> operands. No <code>__shared__</code> and no <code>__syncthreads()</code> in source. You choose BLOCK_K.</td></tr>
            <tr><td>K4 to K5: register tiling, outer product</td><td>Implicit. The BLOCK_M×BLOCK_N accumulator is spread over the program's threads' registers, and <code>tl.dot</code> lowers to MMA instructions.</td></tr>
            <tr><td>K6: vectorized access, transposed layouts</td><td>Layout selection and vectorization by the compiler, using alignment information it infers from the pointers and arguments (you can hint it).</td></tr>
            <tr><td>K7: bank conflicts</td><td>Swizzled shared-memory layouts chosen by the compiler for the dot operands.</td></tr>
            <tr><td>K7: autotuning</td><td><code>@triton.autotune</code> over tile sizes, <code>num_warps</code>, <code>num_stages</code>.</td></tr>
            <tr><td>K8: warp tiling</td><td>Partly implicit: <code>num_warps</code> and the compiler's block-to-warp layout decide who computes what.</td></tr>
            <tr><td>Section 10: cp.async, TMA, wgmma, warp specialization</td><td>The compiler targets them, through <code>num_stages</code> and the backend for each GPU generation. Support for the newest features varies by Triton version.</td></tr>
            <tr><td>Still your job</td><td>Tile shape, K slice, program ordering (GROUP_M), masking, dtype and precision choices, fusing neighbouring ops into the epilogue.</td></tr>
          </tbody></Table>
        <p>That division of labour is the reason Triton is attractive: you stay at the level of Kernel 3's algorithm, and the compiler supplies the level-of-detail that took five CUDA kernels. What you give up is the ability to dictate the exact mapping when the compiler's choice is wrong.</p>

        <InTheWild title="Triton matmul inside torch.compile">
          <p>With <code>torch.compile(mode="max-autotune")</code>, TorchInductor generates candidate GEMM kernels from Triton templates with different tile sizes, warp counts and stages, benchmarks them on the real hardware, and keeps the fastest, which may still be the cuBLAS call for some shapes (PyTorch blog, 2026). That is the same loop as the <code>@triton.autotune</code> above, run by the compiler.</p>
        </InTheWild>

        <InPractice>
          <p>Write a Triton matmul when you need to fuse something into the epilogue (a bias, a dequantization, an activation) or when the shape is unusual. Start from the tutorial kernel, keep GROUP_M, autotune on <code>["M","N","K"]</code>, and always compare with <code>torch.matmul</code> at your real shapes. A plain GEMM is rarely worth replacing.</p>
        </InPractice>

        <Checks>
          <Check q={<>Grid is 8×8 tiles, GROUP_M = 4. Which (pid_m, pid_n) does pid 9 get?</>}><p>num_pid_in_group = 4·8 = 32; group_id = 0; first_pid_m = 0; group_size_m = 4. pid_m = 0 + 9 % 4 = 1; pid_n = (9 % 32) // 4 = 2. So tile (1, 2).</p></Check>
          <Check q={<>Why does the kernel use <code>other=0.0</code> in the K-edge loads?</>}><p>Out-of-range K positions must contribute nothing to the dot product. Loading zero for both operands in those positions makes the extra products zero.</p></Check>
        </Checks>

        <FurtherReading items={[
          { title: 'Triton tutorial: Matrix Multiplication', href: 'https://triton-lang.org/main/getting-started/tutorials/03-matrix-multiplication.html', why: 'The reference version of this kernel, with the L2 grouping explained.' },
          { title: 'Generating State-of-the-Art GEMMs with TorchInductor\'s CuteDSL backend (PyTorch blog)', href: 'https://pytorch.org/blog/gemms-torchinductor-cutedsl-backend/', why: 'How torch.compile autotunes GEMMs across ATen, Triton and CUTLASS-family backends.' },
        ]} />
    </div>
  )
}
