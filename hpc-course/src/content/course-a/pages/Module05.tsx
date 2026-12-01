import { useRef } from 'react'
import { Check, Checks, Code, Controls, Fig, H3, Readout, Table, TryIt, Walk, svg, useAnimation, useUid } from '../../../components'
import '../course-a.css'

/* ------------------------------------------------------------------ */
/* Figure: ring all-reduce, 4 GPUs x 4 chunks, 6 steps with real        */
/* partial-sum labels. The schedule is computed once at module load.    */
/* ------------------------------------------------------------------ */

const P = 4
const LET = ['a', 'b', 'c', 'd']
type Cellv = { terms: number[] }
type Send = { from: number; to: number; c: number; label: string }
const lab = (x: Cellv, ch: number) => x.terms.map((q) => LET[q] + ch).join('+')

const STATES: Cellv[][][] = []
const SENDS: (Send[] | null)[] = [null]
;(function build() {
  const s0: Cellv[][] = []
  for (let g = 0; g < P; g++) {
    s0[g] = []
    for (let c = 0; c < P; c++) s0[g][c] = { terms: [g] }
  }
  STATES.push(s0)
  for (let step = 1; step <= 6; step++) {
    const prev = STATES[step - 1]
    const nx = prev.map((r) => r.map((x) => ({ terms: x.terms.slice() })))
    const sd: Send[] = []
    for (let i = 0; i < P; i++) {
      const rs = step <= 3
      const s = rs ? step - 1 : step - 4
      const ch = rs ? (i - s + P) % P : (i + 1 - s + P) % P
      const j = (i + 1) % P
      sd.push({ from: i, to: j, c: ch, label: lab(prev[i][ch], ch) })
      if (rs) {
        const u = nx[j][ch].terms.slice()
        prev[i][ch].terms.forEach((q) => {
          if (u.indexOf(q) < 0) u.push(q)
        })
        u.sort((m, n) => m - n)
        nx[j][ch].terms = u
      } else nx[j][ch].terms = prev[i][ch].terms.slice()
    }
    STATES.push(nx)
    SENDS.push(sd)
  }
})()

const X = (ch: number) => 112 + ch * 150
const Y = (g: number) => 62 + g * 56

function RingFigure() {
  const uid = useUid()
  const svgRef = useRef<SVGSVGElement>(null)
  const anim = useAnimation({
    steps: 6,
    intervalMs: 1500,
    hold: 2,
    onFrame: (t, tot) => {
      const sv = svgRef.current
      if (!sv) return
      svg.wipe(sv)
      svg.defs(sv, [[`${uid}ra`, 'ah-heat']])
      const cur = STATES[t]
      const sd = SENDS[t]
      svg.T(sv, 't-s', 20, 14, 'ring: GPU0 → GPU1 → GPU2 → GPU3 → GPU0')
      for (let ch = 0; ch < P; ch++) svg.T(sv, 't-s mid', X(ch) + 71, 36, 'chunk ' + ch)
      for (let g = 0; g < P; g++) {
        svg.T(sv, 't-b', 20, Y(g) + 21, 'GPU ' + g)
        for (let ch = 0; ch < P; ch++) {
          const x = cur[g][ch]
          const n = x.terms.length
          svg.R(sv, n === P ? 's-ok' : n > 1 ? 's-acc' : 's-box', X(ch), Y(g), 142, 32, 4)
          svg.T(sv, 't-s mid', X(ch) + 71, Y(g) + 20, lab(x, ch))
        }
      }
      const armed = t >= 1
      for (let g = 0; g < 3; g++) svg.L(sv, armed ? 's-lineheat' : 's-line s-dash', 100, Y(g) + 20, 100, Y(g + 1) + 6, armed ? `${uid}ra` : undefined)
      svg.L(sv, armed ? 's-lineheat' : 's-line s-dash', 88, Y(3) + 16, 88, Y(0) + 16, armed ? `${uid}ra` : undefined)
      if (sd)
        sd.forEach((m) => {
          svg.R(sv, 's-lineheat', X(m.c) - 3, Y(m.from) - 3, 148, 38, 5).setAttribute('style', 'stroke-width:2.6')
          svg.T(sv, 't-s end t-heat', X(m.c) + 142, Y(m.from) - 7, 'sends → GPU ' + m.to)
          svg.R(sv, 's-lineacc', X(m.c) - 3, Y(m.to) - 3, 148, 38, 5).setAttribute('style', 'stroke-width:2.6')
        })
      const ph =
        t === 0
          ? 'start: every GPU holds its own copy of 4 chunks'
          : t <= 3
            ? 'reduce-scatter, step ' + t + ' of 3: send a chunk right, add the chunk you receive'
            : 'all-gather, step ' + (t - 3) + ' of 3: send a finished chunk right, overwrite'
      svg.T(sv, 't-b', 112, Y(3) + 56, ph)
      svg.T(sv, 't-s', 112, Y(3) + 74, 'data sent per GPU so far: ' + t + '/4 of its buffer' + (t === 6 ? ' = 2(p−1)/p × data = 1.5×' : ''))
      let h: string
      if (t === 0) h = "Press Step or Play. GPU g holds chunks a…d (a = GPU 0's data, b = GPU 1's, and so on). Goal: every GPU ends with the sum of all four, chunk by chunk."
      else {
        h = '<b>' + ph.charAt(0).toUpperCase() + ph.slice(1) + '.</b><br>' + (sd ?? []).map((m) => 'GPU ' + m.from + ' → GPU ' + m.to + ': chunk ' + m.c + ' [' + m.label + ']').join('<br>')
        if (t === 3) h += '<br><span class="hot">Reduce-scatter done:</span> each GPU owns one fully summed chunk (green).'
        if (t === tot) h += '<br><span class="hot">All-gather done:</span> every GPU holds all four summed chunks, after 6 steps of ¼ of the data each.'
      }
      return h
    },
  })
  return (
    <Fig
      wide
      ref={anim.ref}
      controls={<Controls anim={anim} label="Ring all-reduce animation controls" />}
      readout={<Readout ref={anim.readout} />}
      caption={
        <>
          <strong>Ring all-reduce.</strong> Partial sums such as a0+b0 grow during reduce-scatter, and green cells are fully summed. After reduce-scatter each GPU owns one green chunk; the all-gather phase circulates those chunks until everyone has all four. Every link is busy every step, and per-GPU traffic does not grow with the number of GPUs. Baidu brought this to deep learning in 2017. NCCL picks between rings and trees depending on message size and topology. Step through all six moves: magenta outlines mark what each GPU sends, cyan outlines mark where it lands.
        </>
      }
    >
      <svg
        ref={svgRef}
        viewBox="0 0 720 316"
        role="img"
        aria-label="Ring all-reduce with four GPUs connected in a ring. Each GPU's data is split into four chunks. Each step, every GPU sends one quarter of its data to the next GPU. After reduce-scatter each GPU owns one fully summed chunk; all-gather then circulates the summed chunks."
      />
    </Fig>
  )
}

export default function Module05() {
  return (
    <div className="m05">
      <H3>The idea</H3>
      <p>One machine has a limited number of cores and limited memory. To go further you connect many machines with a fast network. Now there is <strong>no shared address space</strong>: process 7 cannot read process 3's array. Instead, processes send messages. <strong>MPI</strong> (Message Passing Interface, 1994) is the standard API for this in C, C++ and Fortran. It still runs nearly every supercomputer.</p>
      <p>The model is SPMD again. You launch P copies of the program, called <em>ranks</em>. Each rank asks "what is my rank, and how many of us are there?" and works on its own slice.</p>

      <Code lang="cpp" file="mpi_sum.cpp">{String.raw`
#include <mpi.h>
#include <cstdio>

int main(int argc, char** argv) {
    MPI_Init(&argc, &argv);

    int rank, size;
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);   // who am I?   0 .. size-1
    MPI_Comm_size(MPI_COMM_WORLD, &size);   // how many of us?

    // Each rank computes its own slice. Its memory is private to this process.
    const long N = 100'000'000;
    const long begin = rank * N / size;
    const long end   = (rank + 1) * N / size;
    double local = 0.0;
    for (long i = begin; i < end; ++i) local += 1.0 / (1.0 + i);

    // Collective: every rank contributes 'local', every rank receives the total.
    double global = 0.0;
    MPI_Allreduce(&local, &global, 1, MPI_DOUBLE, MPI_SUM, MPI_COMM_WORLD);

    if (rank == 0) std::printf("sum = %.6f using %d ranks\n", global, size);
    MPI_Finalize();
}
// build & run:  mpicxx -O2 mpi_sum.cpp -o mpi_sum && mpirun -np 4 ./mpi_sum
`}</Code>

      <h4>Walkthrough</h4>
      <Walk>
        <Walk.Step><code>mpirun -np 4</code> starts 4 separate <strong>processes</strong>. They can be on one laptop or on 4 machines; the code doesn't change. Each has its own <code>local</code> variable.</Walk.Step>
        <Walk.Step>The slice formula <code>rank * N / size</code> splits evenly even when N isn't divisible by size. This is the same decomposition you wrote with threads.</Walk.Step>
        <Walk.Step><code>MPI_Allreduce</code> is a <strong>collective</strong>: every rank must call it, and it combines one value from each rank with an operation (here SUM) and hands the result to everyone. In ML this exact call averages gradients across data-parallel workers.</Walk.Step>
      </Walk>

      <h4>Point-to-point: the halo exchange</h4>
      <p>Simulations split a grid across ranks. Each rank needs its neighbours' boundary cells (the "halo" or "ghost" cells) every step:</p>
      <Code lang="cpp" file="halo.cpp">{String.raw`
// u[1..n] are my cells; u[0] and u[n+1] are ghost copies of my neighbours' edges.
int left  = (rank - 1 + size) % size;
int right = (rank + 1) % size;

// send my last cell to the right, receive my left ghost from the left
MPI_Sendrecv(&u[n],   1, MPI_DOUBLE, right, 0,
             &u[0],   1, MPI_DOUBLE, left,  0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
// send my first cell to the left, receive my right ghost from the right
MPI_Sendrecv(&u[1],   1, MPI_DOUBLE, left,  1,
             &u[n+1], 1, MPI_DOUBLE, right, 1, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
// Sendrecv pairs the send and the receive, so no rank deadlocks waiting on another.
// Non-blocking MPI_Isend/MPI_Irecv let you compute the interior while the halos travel.
`}</Code>

      <H3>Cost model: latency plus bandwidth</H3>
      <p>A message of <em>n</em> bytes costs about <code>T = α + n / β</code>. Here α is latency (about 1–2 µs on InfiniBand) and β is bandwidth (about 50 GB/s for a 400 Gb/s link). Many small messages pay α over and over, so batch them. Large messages are bandwidth-bound, so the algorithm that sends the fewest bytes wins. That is the reason for the ring.</p>

      <RingFigure />

      <H3>From MPI to distributed training</H3>
      <p><strong>NCCL</strong> (NVIDIA Collective Communications Library) is essentially MPI's collectives reimplemented for GPUs over NVLink and InfiniBand. PyTorch <code>torch.distributed</code> uses the same vocabulary: ranks, world size, all-reduce. Each way of splitting a model maps to a particular collective:</p>
      <Table>
        <thead><tr><th>Strategy</th><th>What is split</th><th>Main collective</th><th>Needs</th></tr></thead>
        <tbody>
          <tr><td><strong>Data parallel</strong> (DDP)</td><td>the batch; every GPU holds the full model</td><td>all-reduce of gradients</td><td>model fits on one GPU</td></tr>
          <tr><td><strong>FSDP / ZeRO</strong></td><td>batch + parameters, gradients and optimizer state sharded</td><td>all-gather params, reduce-scatter grads</td><td>good bandwidth</td></tr>
          <tr><td><strong>Tensor parallel</strong></td><td>each weight matrix, by rows or columns</td><td>all-reduce / all-gather inside every layer</td><td>NVLink (same node)</td></tr>
          <tr><td><strong>Pipeline parallel</strong></td><td>layers, in stages across GPUs</td><td>point-to-point send/recv of activations</td><td>micro-batches to fill the "bubble"</td></tr>
          <tr><td><strong>Expert parallel</strong> (MoE)</td><td>experts across GPUs</td><td>all-to-all of tokens</td><td>good all-to-all bandwidth</td></tr>
        </tbody>
      </Table>
      <p>Interconnect tiers matter. Within a node, NVLink gives each H100 roughly 900 GB/s. Between nodes, each GPU typically has a 400 Gb/s (about 50 GB/s) NIC, which is nearly 20× less. That gap decides which strategy goes where: tensor parallel inside a node, data and pipeline parallel across nodes.</p>

      <Checks>
        <Check q="Data parallel on 8 GPUs with a 7B-parameter model in BF16. Roughly how many bytes does each GPU send per step with a ring all-reduce?">
          <p>Gradients = 7e9 × 2 bytes = 14 GB. Ring traffic is 2(p−1)/p × 14 GB = 2 × 7/8 × 14 ≈ <strong>24.5 GB per GPU per step</strong>. At about 50 GB/s between nodes that is about 0.5 s, which is why frameworks overlap gradient communication with the backward pass.</p>
        </Check>
        <Check q="Why is tensor parallelism normally kept inside one node?">
          <p>It needs collectives inside every layer, on the critical path of every forward and backward pass. That only stays affordable on NVLink-class bandwidth.</p>
        </Check>
      </Checks>

      <TryIt>
        <li>Implement ring all-reduce yourself with <code>MPI_Sendrecv</code> on a vector of 1M floats, and check it against <code>MPI_Allreduce</code>.</li>
        <li>Time <code>MPI_Allreduce</code> for message sizes from 8 B to 64 MB and fit α and β from the curve.</li>
      </TryIt>
    </div>
  )
}
