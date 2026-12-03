import { useRef } from 'react'
import { Check, Checks, Code, Controls, Fig, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Note, Readout, Refresher, Table, Term, TryIt, Walk, svg, useAnimation } from '../../../components'
import { Link } from 'react-router-dom'
import '../course-a.css'

/* ------------------------------------------------------------------ */
/* Figure: scalar versus vector lanes (8 steps).                        */
/* ------------------------------------------------------------------ */

function SimdFigure() {
  const svgRef = useRef<SVGSVGElement>(null)
  const anim = useAnimation({
    steps: 8,
    intervalMs: 800,
    onFrame: (t, tot) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      const X = (l: number) => 120 + l * 62
      for (let i = 0; i < 8; i++) svg.T(sv, 't-s mid', X(i) + 27, 18, i === 0 ? 'lane 0' : String(i))
      svg.T(sv, 't-b', 20, 62, 'scalar')
      for (let i = 0; i < 8; i++) {
        const st = i < t - 1 ? 's-ok' : i === t - 1 ? 's-acc flash' : 's-box'
        svg.R(sv, st, X(i), 40, 54, 32, 3)
        svg.T(sv, 'mid' + (i >= t ? ' t-s' : ''), X(i) + 27, 61, 'a' + i + '·b' + i)
      }
      svg.T(sv, 't-s', 120, 92, t === 0 ? 'scalar: no instruction issued yet' : 'scalar: instruction ' + Math.min(t, 8) + ' of 8 handles lane ' + (t - 1) + ' only')
      svg.T(sv, 't-s end t-b', 608, 92, 'instructions issued: ' + t)
      svg.T(sv, 't-b', 20, 108, 'vector')
      svg.T(sv, 't-s', 20, 135, 'va')
      svg.T(sv, 't-s', 20, 167, 'vb')
      for (let i = 0; i < 8; i++) {
        svg.R(sv, 's-heat', X(i), 118, 54, 26, 3)
        svg.T(sv, 'mid', X(i) + 27, 135, 'a' + i)
        svg.R(sv, 's-heat', X(i), 150, 54, 26, 3)
        svg.T(sv, 'mid', X(i) + 27, 167, 'b' + i)
      }
      if (t >= 1) svg.R(sv, 's-accf' + (t === 1 ? ' flash' : ''), 120, 184, 488, 6, 2)
      else svg.R(sv, 's-pend', 120, 184, 488, 6, 2)
      for (let i = 0; i < 8; i++) {
        svg.R(sv, t >= 1 ? 's-ok' + (t === 1 ? ' flash' : '') : 's-box', X(i), 196, 54, 30, 3)
        svg.T(sv, 'mid' + (t >= 1 ? '' : ' t-s'), X(i) + 27, 215, 'a' + i + '·b' + i)
      }
      svg.T(sv, 't t-acc t-b', 120, 248, 'vfmadd231ps ymm0, ymm1, ymm2')
      svg.T(sv, 't-s', 120, 264, 'one instruction · 8 multiplies + 8 adds · one rounding each')
      svg.T(sv, 't-s end t-b', 608, 248, 'instructions issued: ' + Math.min(t, 1))
      let h =
        t === 0
          ? 'Press Step or Play. Both sides compute the same 8 products a[i]·b[i].'
          : '<b>Step ' + t + '</b> · scalar has issued <b>' + t + '</b> instruction' + (t > 1 ? 's' : '') + ' and finished ' + t + ' of 8 lanes; vector issued <b>1</b> and finished all 8.'
      if (t === tot) h += '<br>8 scalar instructions versus <span class="hot">1 vector instruction</span> for the same work. Lanes never exchange data during the operation.'
      return h
    },
  })
  return (
    <Fig
      ref={anim.ref}
      controls={<Controls anim={anim} label="SIMD animation controls" />}
      readout={<Readout ref={anim.readout} />}
      caption={
        <>
          <strong>A 256-bit AVX2 fused multiply-add.</strong> The cyan bar is the single instruction applied across all lanes. Lanes never talk to each other during the operation, which is why the final horizontal sum across lanes is a separate step. The scalar row issues one instruction per lane; the vector row does all eight in one.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 640 274"
        role="img"
        aria-label="Eight lanes: registers va and vb each hold eight floats; one fused multiply-add instruction updates all eight accumulator lanes at once."
      />
    </Fig>
  )
}

export default function Module03() {
  return (
    <div className="m03">
      <Refresher>
        <p>
          <Link to="/course/01-single-core#the-idea">Module 01</Link> showed that one core already overlaps work with pipelining and independent accumulators. <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">Module 02</Link> showed that a loop with low arithmetic intensity hits the memory ceiling before the compute ceiling. This page raises the compute ceiling, so keep both in mind.
        </p>
      </Refresher>
      <H3>The idea</H3>
      <p>A <Term id="simd">SIMD</Term> register is a wide register treated as an array of <Term id="simd-lane">lanes</Term>. One instruction operates on every lane at once.</p>
      <Table>
        <thead><tr><th>ISA</th><th>Register width</th><th>FP32 lanes</th><th>Where</th></tr></thead>
        <tbody>
          <tr><td>SSE</td><td className="num">128-bit</td><td className="num">4</td><td>every x86-64 CPU</td></tr>
          <tr><td>AVX2 + FMA</td><td className="num">256-bit</td><td className="num">8</td><td>x86 since ~2013</td></tr>
          <tr><td>AVX-512</td><td className="num">512-bit</td><td className="num">16</td><td>Intel Xeon, AMD Zen 4+</td></tr>
          <tr><td>NEON</td><td className="num">128-bit</td><td className="num">4</td><td>every ARM64 (Apple M-series, Graviton)</td></tr>
          <tr><td>SVE / SVE2</td><td className="num">128–2048-bit</td><td className="num">varies</td><td>Graviton 3+, Grace, Fugaku</td></tr>
        </tbody>
      </Table>

      <SimdFigure />

      <H3>Three ways to get SIMD in C++</H3>
      <h4>1. Let the compiler <Term id="auto-vectorization">auto-vectorize</Term></h4>
      <p>This is the best default. Write simple loops and check that the compiler vectorized them.</p>
      <Code lang="cpp" file="autovec.cpp">{String.raw`
// __restrict promises a, b and out don't overlap; without it the compiler
// must assume writing out[i] might change a[i+1] and may refuse to vectorise.
void scale_add(float* __restrict out, const float* __restrict a,
               const float* __restrict b, float s, size_t n) {
    for (size_t i = 0; i < n; ++i)
        out[i] = s * a[i] + b[i];
}

// Reductions reorder FP adds, so ask explicitly (or use -ffast-math).
float dot(const float* a, const float* b, size_t n) {
    float s = 0.0f;
    #pragma omp simd reduction(+:s)
    for (size_t i = 0; i < n; ++i) s += a[i] * b[i];
    return s;
}

// See what got vectorised:
//   clang++ -O3 -march=native -fopenmp-simd -Rpass=loop-vectorize -c autovec.cpp
//   g++     -O3 -march=native -fopenmp-simd -fopt-info-vec-optimized -c autovec.cpp
// Or paste into https://godbolt.org and look for ymm/zmm (x86) or v-registers (ARM).
`}</Code>

      <GoesWrong
        title="The loop that silently stays scalar"
        symptom={<>You add <code>-O3 -march=native</code> and expect a 4 to 8x win, but the timing barely moves. The assembly has no <code>ymm</code> registers, only <code>vmulss</code> and <code>vaddss</code> (scalar single-precision instructions).</>}
        cause={<>The compiler cannot prove the loop is safe to vectorize. Usual reasons: pointers that might overlap (aliasing), a floating-point sum whose reordering would change the rounding, or a function call it cannot inline. It stays quiet unless you ask.</>}
        fix={<>Ask for the report: <code>-fopt-info-vec-missed</code> on GCC or <code>-Rpass-missed=loop-vectorize</code> on Clang. Then add <code>__restrict</code>, <code>#pragma omp simd reduction(+:s)</code> or <code>-ffast-math</code> where you accept the changed rounding, and re-check the report.</>}
      />

      <h4>2. Intrinsics: explicit control</h4>
      <p><Term id="intrinsics">Intrinsics</Term> are C functions that map one-to-one onto vector instructions. Use them when the compiler misses the pattern, or in a hot kernel you want to pin down exactly.</p>
      <Code lang="cpp" file="dot_avx2.cpp  (x86)">{String.raw`
#include <immintrin.h>

float dot_avx2(const float* a, const float* b, size_t n) {
    __m256 acc = _mm256_setzero_ps();                 // 8 partial sums, all zero
    size_t i = 0;
    for (; i + 8 <= n; i += 8) {
        __m256 va = _mm256_loadu_ps(a + i);           // load 8 floats (unaligned OK)
        __m256 vb = _mm256_loadu_ps(b + i);
        acc = _mm256_fmadd_ps(va, vb, acc);           // acc[l] += va[l] * vb[l], l = 0..7
    }
    // horizontal reduction: 8 lanes -> 1
    __m128 lo = _mm256_castps256_ps128(acc);          // lanes 0-3
    __m128 hi = _mm256_extractf128_ps(acc, 1);        // lanes 4-7
    __m128 s  = _mm_add_ps(lo, hi);                   // 4 lanes
    s = _mm_hadd_ps(s, s);                            // 2
    s = _mm_hadd_ps(s, s);                            // 1
    float result = _mm_cvtss_f32(s);
    for (; i < n; ++i) result += a[i] * b[i];         // scalar tail
    return result;
}
// build: clang++ -O2 -mavx2 -mfma dot_avx2.cpp
`}</Code>
      <Code lang="cpp" file="dot_neon.cpp  (ARM / Apple Silicon)">{String.raw`
#include <arm_neon.h>

float dot_neon(const float* a, const float* b, size_t n) {
    float32x4_t acc0 = vdupq_n_f32(0.0f), acc1 = vdupq_n_f32(0.0f);   // 2 chains: ILP!
    size_t i = 0;
    for (; i + 8 <= n; i += 8) {
        acc0 = vfmaq_f32(acc0, vld1q_f32(a + i),     vld1q_f32(b + i));
        acc1 = vfmaq_f32(acc1, vld1q_f32(a + i + 4), vld1q_f32(b + i + 4));
    }
    float result = vaddvq_f32(vaddq_f32(acc0, acc1)); // add across all 4 lanes
    for (; i < n; ++i) result += a[i] * b[i];
    return result;
}
// build on a Mac: clang++ -O2 dot_neon.cpp   (NEON is always available on arm64)
`}</Code>

      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>__m256</code> is a 256-bit register holding 8 floats. <code>_mm256_loadu_ps</code> loads 8 consecutive floats. The <code>u</code> means unaligned. On modern CPUs it costs about the same as the aligned version when the data happens to be aligned.</Walk.Step>
        <Walk.Step><code>_mm256_fmadd_ps</code> does 8 fused multiply-adds in one instruction. That is the 8× from SIMD, and FMA doubles it again because one instruction counts as two FLOPs.</Walk.Step>
        <Walk.Step>The accumulator has the same latency problem as <Link to="/course/01-single-core">module 1</Link>. A single <code>acc</code> is one chain of 8-wide adds. The NEON version uses <strong>two</strong> accumulators to get both SIMD and ILP. Fast BLAS kernels use 8–12 vector accumulators.</Walk.Step>
        <Walk.Step>The horizontal reduction at the end is the awkward part of SIMD. Lanes are independent by design, so combining them takes shuffles. Do it once, after the loop, never inside it.</Walk.Step>
        <Walk.Step>The scalar tail handles the last <code>n mod 8</code> elements. AVX-512 and SVE support <strong>masked</strong> loads that handle the tail in vector form, which is the same idea as the <code>if (i &lt; n)</code> guard in CUDA.</Walk.Step>
      </Walk>

      <GoesWrong
        title="An aligned load on an unaligned pointer"
        symptom={<>The kernel works on your test tensors, then crashes with a segmentation fault on some inputs, for example when you call it on a slice that starts at element 3.</>}
        cause={<><code>_mm256_load_ps</code> (no <code>u</code>) requires a 32-byte aligned address. A pointer such as <code>base + 3</code> is not aligned, and the aligned instruction faults instead of loading. The bug depends on the offset, so it is easy to miss.</>}
        fix={<>Use <code>_mm256_loadu_ps</code>, which costs about the same on modern CPUs when the data happens to be aligned. Use the aligned form only when you control the allocation, for example with <code>alignas(32)</code> or <code>std::aligned_alloc</code>.</>}
      />

      <h4>3. Portable: <code>std::simd</code></h4>
      <p>C++26 standardizes <code>std::simd</code>. Today, GCC's libstdc++ ships it as <code>std::experimental::simd</code>. You write against an abstract width and the library picks SSE, AVX or NEON.</p>
      <Code lang="cpp" file="dot_stdsimd.cpp  (GCC 11+)">{String.raw`
#include <experimental/simd>
namespace stdx = std::experimental;

float dot_simd(const float* a, const float* b, size_t n) {
    using V = stdx::native_simd<float>;             // 8 lanes on AVX2, 4 on NEON, 16 on AVX-512
    V acc = 0.0f;
    size_t i = 0;
    for (; i + V::size() <= n; i += V::size()) {
        V va(a + i, stdx::element_aligned);
        V vb(b + i, stdx::element_aligned);
        acc += va * vb;
    }
    float r = stdx::reduce(acc);                    // horizontal sum
    for (; i < n; ++i) r += a[i] * b[i];
    return r;
}
`}</Code>

      <H3>Branches become masks; layouts matter</H3>
      <p>SIMD has no per-lane branches. Code like <code>if (x &gt; 0) y = x; else y = 0;</code> becomes "compute both, then select per lane with a mask". ReLU compiles to a single <code>vmaxps</code>. Data layout matters as much as the instructions. The two classic layouts are <Term id="aos-vs-soa">array of structures versus structure of arrays</Term>:</p>
      <Code lang="cpp" file="aos_soa.cpp">{String.raw`
// Array of Structures: x, y, z interleaved in memory -> loading 8 x's needs a gather
struct ParticleAoS { float x, y, z, mass; };
std::vector<ParticleAoS> ps;

// Structure of Arrays: all x's contiguous -> one plain vector load
struct ParticlesSoA {
    std::vector<float> x, y, z, mass;
};
// ML tensors are SoA-like by nature, which is part of why they vectorise so well.
`}</Code>

      <InTheWild title="NumPy picks its SIMD kernel when it starts">
        <p>NumPy writes its inner loops once against a set of "universal intrinsics" that map to each instruction set. At import time it probes the CPU and picks the best kernel for that machine, so one wheel runs on old and new x86 chips alike (NumPy SIMD docs). This is the pattern to copy: one portable source, several compiled variants, one chosen at run time.</p>
      </InTheWild>

      <Note kind="warn" label="Pitfalls">
        <ul>
          <li><strong>Aliasing</strong>: without <code>__restrict</code>, many loops won't vectorize.</li>
          <li><strong>Strided or indirect access</strong> (<code>a[idx[i]]</code>) needs gathers, which are much slower than contiguous loads.</li>
          <li><strong><Term id="memory-bound">Memory-bound</Term> loops gain nothing.</strong> SAXPY with AVX-512 still waits on DRAM. SIMD raises the compute ceiling of the roofline, not the bandwidth slope.</li>
        </ul>
      </Note>

      <InPractice>
        <p>Write plain loops over contiguous arrays first, then read the vectorization report before reaching for intrinsics. Store data as structure of arrays when a loop touches one field at a time. Only a loop that already has enough arithmetic per byte gains from wider vectors, so check the roofline position first. For CPU inference of a detector, this is why a tuned library kernel usually beats your own loop: it already picked the layout and instructions.</p>
      </InPractice>

      <Checks>
        <Check q="Peak FP32 FLOP/s for one core with two 256-bit FMA units at 4 GHz?">
          <p>2 units × 8 lanes × 2 FLOPs (FMA) × 4e9 = <strong>128 GFLOP/s</strong> per core. A naive scalar loop with one dependency chain gets about 0.5 GFLOP/s, so there is up to a 250× gap from ILP plus SIMD.</p>
        </Check>
        <Check q="Why does SIMD look so much like a GPU warp?">
          <p>Both are one instruction applied across many lanes, with masks for divergence. The difference is the programming model. In SIMD you write the vector operation explicitly. In SIMT (CUDA) you write scalar per-thread code and the hardware groups 32 threads into a vector.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>Benchmark scalar, auto-vectorized, and intrinsic dot products at n = 4K (fits in L1) and n = 64M (DRAM). The SIMD win should be large in L1 and small from DRAM. That is the roofline in action.</li>
        <li>Turn <code>matmul_ikj</code> from <Link to="/course/02-memory-roofline">module 2</Link> into a NEON or AVX version with 4 accumulators along <code>j</code>.</li>
      </TryIt>

      <FurtherReading
        items={[
          { title: 'Intel Intrinsics Guide', href: 'https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html', why: 'Searchable list of every x86 intrinsic with its latency and throughput.' },
          { title: 'NumPy: CPU/SIMD optimizations', href: 'https://numpy.org/doc/stable/reference/simd/index.html', why: 'How a real library structures portable SIMD with run-time dispatch.' },
        ]}
      />
    </div>
  )
}
