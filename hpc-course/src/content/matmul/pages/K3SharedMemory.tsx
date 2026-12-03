import { Check, Checks, Code, H3, Note, Walk, Refresher, GoesWrong, InPractice, FurtherReading, Term } from '../../../components'
import { SmemFigure } from '../figures'
import { Link } from 'react-router-dom'
import '../matmul.css'

export default function K3SharedMemory() {
  return (
    <div className="mm">
      <Refresher>
        <p><Link to="/deep/matmul/k2-coalescing">Kernel 2</Link> made loads efficient but still reads every element 32 times from global memory. This page needs <Link to="/deep/mindset/06-memory-spaces#shared-memory-32-banks-and-conflicts">shared memory and its 32 banks</Link> and the barrier rules from <Link to="/course/06-cuda#the-memory-rules-that-matter">module 06</Link>.</p>
      </Refresher>

        <p><strong>Idea.</strong> A block computes a BS×BS tile of C. Walk a BS-wide window along K: all threads cooperatively copy one BS×BS tile of A and one of B from global memory into <Term id="shared-memory">shared memory</Term> (each thread copies one element of each), synchronize, then every thread does BS FMAs entirely from shared memory, synchronize again, and slide the window. Each global element is now loaded once per block and reused by BS threads.</p>

        <p>The toy below uses an 8×8 problem with BS = 4, so the C tile at block (1,1) takes two window positions. It highlights one thread (row 1, column 2 within the tile) during its four FMAs.</p>

        <SmemFigure />

      <Code lang="cpp" file="k3_smem.cu">{String.raw`
// Kernel 3: shared-memory tiling. Requires M, N, K to be multiples of BS.
template <int BS>
__global__ void sgemm_smem(int M, int N, int K, float alpha,
                           const float* A, const float* B, float beta, float* C) {
    __shared__ float As[BS * BS];
    __shared__ float Bs[BS * BS];

    const int cRow = blockIdx.y;                  // which BS-row slab of C
    const int cCol = blockIdx.x;                  // which BS-column slab of C
    const int tr = threadIdx.x / BS;              // this thread's row in the tile
    const int tc = threadIdx.x % BS;              // this thread's column in the tile

    // Move the base pointers to this block's starting tile.
    A += cRow * BS * K;                           // tile (cRow, 0) of A
    B += cCol * BS;                               // tile (0, cCol) of B
    C += cRow * BS * N + cCol * BS;               // tile (cRow, cCol) of C

    float acc = 0.0f;
    for (int bk = 0; bk < K; bk += BS) {
        // Cooperative load: one element of each tile per thread; lanes read consecutive floats.
        As[tr * BS + tc] = A[tr * K + tc];
        Bs[tr * BS + tc] = B[tr * N + tc];
        __syncthreads();                          // tile fully loaded before anyone reads it

        A += BS;                                  // slide the A window right along K
        B += BS * N;                              // slide the B window down along K

        for (int d = 0; d < BS; ++d)
            acc += As[tr * BS + d] * Bs[d * BS + tc];
        __syncthreads();                          // everyone done reading before the next load overwrites
    }
    C[tr * N + tc] = alpha * acc + beta * C[tr * N + tc];
}

// launch (BS = 32): 1024 threads, 8 KiB of shared memory per block
dim3 block(32 * 32);
dim3 grid(CEIL_DIV(N, 32), CEIL_DIV(M, 32));
sgemm_smem<32><<<grid, block>>>(M, N, K, alpha, dA, dB, beta, dC);
`}</Code>

        <Walk>
          <Walk.Step><code>As</code> and <code>Bs</code> are per-block, on-chip, and about an order of magnitude faster than global memory. Two 32×32 float tiles take 2 · 4 KiB = 8 KiB.</Walk.Step>
          <Walk.Step>Pointer arithmetic: after the three <code>+=</code> lines, <code>A[tr*K + tc]</code> is element (tr, tc) of this block's first A tile and <code>B[tr*N + tc]</code> of its first B tile. Adding <code>BS</code> to A moves one tile right; adding <code>BS*N</code> to B moves one tile down.</Walk.Step>
          <Walk.Step>Both loads are coalesced: consecutive <code>tc</code> means consecutive addresses.</Walk.Step>
          <Walk.Step>First <code><Term id="syncthreads">__syncthreads()</Term></code>: a thread must not read <code>As[tr*BS+d]</code> until the thread that loads it has finished. The barrier is a memory fence for shared memory within the block.</Walk.Step>
          <Walk.Step>Inner loop: <code>As[tr*BS+d]</code> is the same address across a warp (broadcast) and <code>Bs[d*BS+tc]</code> runs across 32 consecutive banks, so there are no bank conflicts.</Walk.Step>
          <Walk.Step>Second <code>__syncthreads()</code>: without it a fast warp could start overwriting <code>As</code> for the next window while a slow warp is still reading the current one.</Walk.Step>
        </Walk>

        <H3>Traffic math</H3>
        <ul>
          <li><strong>Global:</strong> per block per window the block loads 2·BS² floats and performs BS³ FMAs, so global loads per FMA = 2/BS = 1/16 for BS = 32. Versus Kernel 2, global traffic drops by BS = 32 times (intensity 8 FLOP/byte for the 32×32 tile, the BM = BN = 32 setting of the calculator in section 00).</li>
          <li><strong>Shared:</strong> every FMA reads two floats from shared memory: <strong>2 shared loads per FMA</strong>. Back-of-envelope on an Ampere GA10x SM: 128 FP32 lanes (4 warp-FMAs per clock) but shared memory serves about one 128-byte warp access per clock, so two loads per FMA cap you near 1/8 of peak FMA rate. The kernel is now limited by shared-memory bandwidth and load instruction issue, not by DRAM.</li>
          <li>Measured by Simon Boehm on an RTX A6000: <strong>2980.3 GFLOP/s, 12.8% of cuBLAS</strong>, 1.5 times Kernel 2.</li>
        </ul>

        <Note kind="warn" label="Pitfalls"><ul>
          <li>Omitting the second barrier is a data race that often passes tests on small sizes and fails on large ones.</li>
          <li>Never put <code>__syncthreads()</code> inside a branch that only some threads of the block take. A bounds-checked version must still let every thread reach the barrier, loading zero for out-of-range elements.</li>
          <li>This kernel assumes M, N, K are multiples of 32.</li></ul></Note>

        <Note label="What limits it"><p>Each thread produces one output, so for each FMA it needs two shared loads. We have moved the bottleneck one level closer to the ALUs. The remedy is the same idea one level down: let each thread compute <em>several</em> outputs from the same loaded values, keeping operands in registers.</p></Note>

        <GoesWrong title="The second __syncthreads is missing"
          symptom={<>Tests at small sizes pass. At N = 4096 results differ in a few elements and change from run to run. <code>compute-sanitizer --tool racecheck</code> reports shared-memory hazards.</>}
          cause={<>Without the barrier at the end of the loop body, a fast warp starts loading the next tile into <code>As</code> and <code>Bs</code> while a slow warp is still reading the current one. The race window is narrow, so it hides on small inputs.</>}
          fix={<>Keep both barriers: one after the tile load, one after the inner product. Run racecheck on every shared-memory kernel you write.</>} />
        <GoesWrong title="A bigger tile exceeds the 48 KB static limit"
          symptom={<>The build fails with a ptxas error saying the entry function uses too much shared data, for example when you try 128 by 64 floats of A plus 64 by 128 floats of B (64 KiB).</>}
          cause={<>Statically sized <code>__shared__</code> arrays are capped at 48 KB per block. More needs an explicit opt-in.</>}
          fix={<>Declare <code>extern __shared__</code>, pass the size at launch, and call <code>cudaFuncSetAttribute</code> with <code>cudaFuncAttributeMaxDynamicSharedMemorySize</code>. The ceiling is device-specific, so query <code>cudaDevAttrMaxSharedMemoryPerBlockOptin</code>. Larger tiles also cut occupancy.</>} />
        <InPractice>
          <p>Shared memory pays off when data is reused by many threads of one block, and that reuse is a deliberate design choice, not a free cache. Count the bytes per block, since shared memory per block limits both tile size and how many blocks fit on an SM. This is <Term id="cache-blocking">cache-blocking</Term>, and the same pattern sits under every fast matmul and attention kernel.</p>
        </InPractice>

        <Checks>
          <Check q={<>With BS = 32 and K = 4096, how many global floats does one thread load in total?</>}><p>K/BS = 128 window steps, 2 floats per step = 256 floats, versus 2K = 8192 in Kernel 2. The block as a whole loads 2·32·4096 = 262,144 floats for 1024 outputs.</p></Check>
          <Check q={<>Why can't BS be 64?</>}><p>64×64 = 4096 threads, over the 1024-thread block limit. You would need each thread to own several elements, which is exactly what the next kernels do.</p></Check>
        </Checks>

        <FurtherReading items={[
          { title: 'How to Optimize a CUDA Matmul Kernel for cuBLAS-like Performance: a Worklog (Simon Boehm)', href: 'https://siboehm.com/articles/22/CUDA-MMM', why: 'The post this whole ladder follows, with the profiler views behind each step.' },
          { title: 'CUDA C++ Programming Guide', href: 'https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html', why: 'Reference for shared memory, synchronization and per-device limits.' },
        ]} />
    </div>
  )
}
