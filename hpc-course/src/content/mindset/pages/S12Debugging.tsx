import { Link } from 'react-router-dom'
import { Check, Checks, Code, FurtherReading, GoesWrong, H3, InPractice, Note, Refresher, Table, Term } from '../../../components'
import '../mindset.css'

export default function S12Debugging() {
  return (
    <div className="mnd">
      <Refresher>
        <p>The bugs below come from rules in earlier pages: the <Link to="/deep/mindset/04-index-math#the-formulas">index formulas</Link> (guards, 32-bit overflow), <Link to="/deep/mindset/05-lockstep-divergence">lockstep and divergence</Link> (barriers in branches) and <Link to="/deep/mindset/08-warp-level">warp masks</Link>. The Triton bugs are the mask rules from <Link to="/deep/mindset/09-triton-mindset">page 09</Link>.</p>
      </Refresher>
      <Code lang="cpp" file="bugs.cu  (each kernel is intentionally wrong)">{String.raw`
// BUG 1: missing barrier. A thread reads s[] slots that other threads may not have written yet.
// (blockDim.x == 256)  racecheck: "Race reported between Write ... and Read ..."
__global__ void shift_left_racy(float* data) {
    __shared__ float s[256];
    s[threadIdx.x] = data[threadIdx.x];
    // __syncthreads();                       // <-- needed here
    data[threadIdx.x] = s[(threadIdx.x + 1) % 256];
}

// BUG 2: barrier in divergent code. Threads 128..255 never reach it: hang or undefined behaviour.
__global__ void divergent_barrier(float* data) {
    __shared__ float s[256];
    if (threadIdx.x < 128) {
        s[threadIdx.x] = data[threadIdx.x];
        __syncthreads();                       // <-- not all threads of the block arrive
        data[threadIdx.x] = s[127 - threadIdx.x];
    }
}

// BUG 3: no guard. The grid is rounded up, so the last block's extra threads write past the end.
__global__ void no_guard(float* y, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    y[i] = 1.0f;                               // memcheck: "Invalid __global__ write"
}

// BUG 4: 32-bit index overflow for large tensors (n > 2^31). Wraps to a negative index.
__global__ void overflow(float* y, size_t n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;      // fix: size_t i = (size_t)blockIdx.x * ...
    if (i < n) y[i] = 1.0f;
}

// BUG 5: warp shuffle with a lane skipped. The mask names 32 lanes but only some arrive.
__global__ void partial_shuffle(const float* in, float* out) {
    int lane = threadIdx.x & 31;
    float v = in[threadIdx.x];
    if (lane < 16) v += __shfl_down_sync(0xffffffffu, v, 8);   // <-- undefined: lanes 16..31 absent
    out[threadIdx.x] = v;
}

// BUG 6 (host side): launch configuration errors and unchecked errors.
//   kernel<<<grid, 2048>>>(...);                 // > 1024 threads per block: cudaErrorInvalidConfiguration
//   kernel<<<grid, 256, 64 * 1024>>>(...);       // > 48 KB dynamic smem without cudaFuncSetAttribute
//   kernel<<<0, 256>>>(...);                     // empty grid when n == 0: invalid configuration
// Always: CUDA_CHECK(cudaGetLastError()); CUDA_CHECK(cudaDeviceSynchronize());
`}</Code>
      <Table>
        <thead>
          <tr><th>Symptom</th><th>Likely cause</th><th>First tool</th></tr>
        </thead>
        <tbody>
          <tr><td>Different results on every run, often only in a few elements</td><td>Race condition (missing barrier, shared tile reuse without a barrier before the next write), or non-deterministic float atomics</td><td><code>compute-sanitizer --tool racecheck</code>; compare atomic and two-pass versions</td></tr>
          <tr><td>Kernel never returns</td><td><code>__syncthreads()</code> in divergent code, a wrong <code>*_sync</code> mask, or a spin-wait on another block</td><td><code>compute-sanitizer --tool synccheck</code>; cuda-gdb, interrupt and inspect which threads wait</td></tr>
          <tr><td>"an illegal memory access was encountered" on a later call</td><td>Out-of-bounds read or write in an earlier kernel (errors surface asynchronously)</td><td><code>CUDA_LAUNCH_BLOCKING=1</code>, then <code>compute-sanitizer --tool memcheck</code></td></tr>
          <tr><td>"misaligned address"</td><td><code>float4</code> or vector cast on an unaligned pointer</td><td>memcheck; check pointer arithmetic offsets</td></tr>
          <tr><td>Garbage in the last rows or columns</td><td>Missing or wrong tail guard, wrong mask identity</td><td>Test shapes that are not multiples of the tile</td></tr>
          <tr><td>Works for small inputs, wrong for huge ones</td><td>32-bit index overflow</td><td>Review every index expression for <code>int</code> products</td></tr>
          <tr><td>"invalid configuration argument"</td><td>Block over 1,024 threads, grid dimension zero or too large, too much shared memory</td><td><code>cudaGetLastError()</code> right after the launch</td></tr>
          <tr><td>Uninitialized values</td><td>Reading <code>cudaMalloc</code> memory or shared memory before writing it</td><td><code>compute-sanitizer --tool initcheck</code></td></tr>
        </tbody>
      </Table>
      <H3>The tools</H3>
      <Code lang="bash" file="debug_commands.sh">{String.raw`
# Build with symbols for the debugger and line info for the profiler/sanitizer
nvcc -O0 -g -G -o app app.cu            # -G disables device optimization: debugger only
nvcc -O3 -lineinfo -o app_prof app.cu   # optimized, but profiler/sanitizer can show source lines

# Memory errors, races, barrier misuse, uninitialized reads
compute-sanitizer --tool memcheck  ./app
compute-sanitizer --tool racecheck ./app
compute-sanitizer --tool synccheck ./app
compute-sanitizer --tool initcheck ./app

# Make errors show up at the launch that caused them
CUDA_LAUNCH_BLOCKING=1 ./app

# Interactive debugging of device code
cuda-gdb ./app
#   (cuda-gdb) break my_kernel
#   (cuda-gdb) run
#   (cuda-gdb) cuda thread (5,0,0)       # switch focus to a thread
#   (cuda-gdb) print s[threadIdx.x]

# Triton: run the kernel body in the Python interpreter on CPU (slow, steppable, supports print)
TRITON_INTERPRET=1 python my_kernel.py
`}</Code>
      <ul>
        <li><strong><Term id="compute-sanitizer"><code>compute-sanitizer</code></Term></strong> runs your binary under instrumentation. <code>memcheck</code> finds out-of-bounds and misaligned accesses with the thread and source line, <code>racecheck</code> finds shared-memory hazards (read-after-write and similar between threads), <code>synccheck</code> flags invalid barrier or mask usage. It slows execution by 10 to 100×, so test with small inputs.</li>
        <li><strong><code>printf</code> in kernels</strong> works and is often the fastest check. Guard it (<code>if (blockIdx.x == 0 &amp;&amp; threadIdx.x &lt; 4)</code>) because thousands of threads will otherwise flood the fixed-size buffer. Output appears when the kernel ends or at a synchronization point.</li>
        <li><strong><code>cuda-gdb</code></strong> lets you set breakpoints inside kernels and switch between threads and blocks. It needs a <code>-G</code> build, which changes timing and can hide races.</li>
        <li><strong>Triton.</strong> <code>TRITON_INTERPRET=1</code> executes the kernel in Python on CPU with NumPy semantics, so you can use <code>print</code> and a regular debugger on tile values and catch out-of-bounds indexing. It does not reproduce race conditions, layouts or performance. On the GPU, <code>tl.device_print("x", x)</code> prints tile values and <code>tl.static_print</code> prints shapes at compile time. <code>tl.device_assert</code> checks conditions at run time when debug assertions are enabled in your Triton version (see <code>TRITON_DEBUG</code>).</li>
      </ul>
      <GoesWrong title="Memcheck is clean, the answer is still wrong"
        symptom={<>A kernel with an off-by-one in its row stride returns slightly wrong numbers. <code>compute-sanitizer --tool memcheck</code> reports zero errors.</>}
        cause={<>Memcheck flags accesses outside any allocation. An overflow from one buffer into the next one is a valid address, so it can pass unnoticed, as can an in-bounds read of the wrong row.</>}
        fix={<>Run with <code>--padding 32</code> so each allocation gets a guard region, which turns small overflows into reported errors. Then check against the reference on shapes that are not multiples of the tile.</>} />
      <GoesWrong title="A racecheck report with no findings"
        symptom={<>Results differ between runs in a kernel that uses global-memory flags or <code>atomicAdd</code> ordering between blocks, yet <code>racecheck</code> says no hazards.</>}
        cause={<>The racecheck tool only supports on-chip shared memory. It does not look at global memory races between blocks, and it cannot tell you about the order of float atomics.</>}
        fix={<>Use racecheck for shared tiles and barriers only. For cross-block races, review the dependency by hand, test with a two-pass version that avoids atomics, and compare the outputs.</>} />
      <Note kind="warn" label="A habit that prevents most of this">
        <p>For every CUDA kernel: write the guard before the body, run <code>memcheck</code> and <code>racecheck</code> on a small shape that is not a multiple of the block size, and compare to the reference with a tolerance. For every Triton kernel: check each <code>tl.load</code> and <code>tl.store</code> has a mask, and each masked load has the right <code>other=</code>. This takes ten minutes and finds the majority of bugs.</p>
      </Note>
      <InPractice>
        <p>Make the tools routine, not a last resort. Build with <code>-lineinfo</code> in CI, run <code>memcheck</code> with <code>--padding</code> and <code>racecheck</code> on a small non-multiple shape, and keep an eager reference for every kernel. In Triton, try <code>TRITON_INTERPRET=1</code> first for indexing and mask bugs, and fall back to the sanitizer for the compiled kernel. A kernel without a reference test is a kernel you cannot trust to refactor.</p>
      </InPractice>
      <Checks>
        <Check q={<>A kernel launches fine, but the next unrelated <code>cudaMemcpy</code> fails with an illegal memory access. Where is the bug?</>}>
            <p>In the earlier kernel. Kernel launches are asynchronous, so the fault is reported at the next call that synchronizes with the device. Set <code>CUDA_LAUNCH_BLOCKING=1</code> or run memcheck to find the offending launch and line.</p>
        </Check>
        <Check q={<>Why does adding a <code>printf</code> sometimes make a race disappear?</>}>
            <p>It changes timing and instruction scheduling, so the interleaving that exposed the race no longer occurs. The race is still there. <code>racecheck</code> reports hazards based on access patterns, not on whether they happened to misbehave in one run.</p>
        </Check>
      </Checks>
      <FurtherReading items={[
        { title: 'Compute Sanitizer documentation', href: 'https://docs.nvidia.com/compute-sanitizer/ComputeSanitizer/index.html', why: 'What memcheck, racecheck, synccheck and initcheck each detect, with their options such as --padding.' },
      ]} />
    </div>
  )
}
