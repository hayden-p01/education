import { Link } from 'react-router-dom'
import { Check, Checks, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Refresher, Table, Term, TryIt } from '../../../components'
import '../flash.css'

export default function F10Summary() {
  return (
    <div className="fl">
      <Refresher>
        <p>This page ties together <Link to="/deep/flash/01-attention-recap">the byte count</Link>, <Link to="/deep/flash/02-online-softmax">online softmax</Link>, <Link to="/deep/flash/03-tiled-algorithm">the tiled algorithm</Link> and the three versions that followed (<Link to="/deep/flash/07-flashattention-2">FA2</Link>, <Link to="/deep/flash/08-flashattention-3">FA3</Link>, <Link to="/deep/flash/09-inference-variants">inference</Link>). The roofline logic comes from <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">module 02</Link>.</p>
      </Refresher>
      <Table label="The three FlashAttention versions">
        <thead>
          <tr><th>Version</th><th>Main idea</th><th>What the paper says it achieved</th></tr>
        </thead>
        <tbody>
          <tr><td><Term id="flashattention">FlashAttention</Term> (2022)</td><td>Tile Q, K, V; online softmax; never write S or P to HBM; recompute in backward</td><td>Fewer HBM accesses, Θ(N²d²/M) vs Θ(Nd+N²); 3× on GPT-2 (seq. 1K), 2.4× on long-range arena (seq. 1K to 4K)</td></tr>
          <tr><td>FlashAttention-2 (2023)</td><td>Fewer non-matmul FLOPs; parallelize over sequence length; split work across warps by Q rows</td><td>Around 2× over FlashAttention, 50 to 73% of peak FLOPs/s on A100</td></tr>
          <tr><td>FlashAttention-3 (2024)</td><td>Warp specialization with TMA and WGMMA; ping-pong overlap of softmax and GEMM; FP8 with block quantization and incoherent processing</td><td>1.5 to 2.0× over FA2 on H100, up to 740 TFLOPs/s FP16 (75%), close to 1.2 PFLOPs/s FP8</td></tr>
        </tbody>
      </Table>

      <H3>The derivation in six lines</H3>
      <ol>
        <li>The N×N matrix costs N² bytes of HBM traffic several times over, so fuse and tile.</li>
        <li>Softmax is the obstacle because it normalizes across the row.</li>
        <li>Keep a running max m, normalizer ℓ and unnormalized output õ per row.</li>
        <li>When the max grows, multiply old ℓ and õ by α = e<sup>m_old − m_new</sup>.</li>
        <li>Loop Q blocks in parallel, K/V blocks sequentially; write only O and L = m + log ℓ.</li>
        <li>Backward recomputes P from L, using D_i = dO_i · O_i to make dS tile-local.</li>
      </ol>

      <GoesWrong
        title="Quoting TFLOPs/s without saying how causal FLOPs are counted"
        symptom={<>Your causal-attention benchmark reports 300 TFLOPs/s on a GPU where a paper reports 600 for what looks like the same kernel, or utilization above 100% appears in a table.</>}
        cause={<>There are two conventions. The FlashAttention-2 benchmarks divide the 4·N²·d·heads FLOP count by 2 for causal attention, because only half the entries are computed. Its end-to-end training figure uses the model-FLOPs formula without halving the attention term. Mixing them changes the number by up to 2x in the attention part.</>}
        fix={<>State the formula next to every number, compute your own with the same one as the source you compare against, and compare kernels by time on the same shape when in doubt.</>}
      />

      <InTheWild title="Where each piece lives today">
        <p>PyTorch's <code>scaled_dot_product_attention</code> picks a fused kernel for you (the documentation lists FlashAttention-2, memory-efficient attention and a math fallback). The flash-attention repository carries FlashAttention-2, the Hopper FlashAttention-3 beta and a paged-KV decode entry point. vLLM's paged cache is the production version of section 09, and FlashInfer collects paged and decode attention kernels used by several serving stacks.</p>
      </InTheWild>

      <InPractice>
        <p>Use the fused call in your framework by default, check it is the path actually taken, and pass <code>is_causal</code> instead of a mask. Choose the kernel by regime: FlashAttention-2 style for training and prefill on Ampere and Ada, the Hopper kernel on H100, split-KV and a paged cache for decode. When something is slow, count bytes first, then check the grid fills the GPU, then check precision.</p>
      </InPractice>

      <Checks>
        <Check q="Why does the tiled kernel do exactly the same matmul FLOPs as the standard one in the forward pass, yet run faster?">
          <p>The standard pipeline is memory-bound: it spends its time moving S and P through HBM. The tiled kernel moves far fewer bytes and fuses three kernels into one, so the same FLOPs run closer to the compute roof.</p>
        </Check>
        <Check q="Which of the three FlashAttention versions changed the algorithm's HBM traffic, and which changed how well the hardware is used?">
          <p>Version 1 changed the traffic (the IO analysis). Versions 2 and 3 keep that traffic profile and improve utilization: FA2 through work partitioning, FA3 through asynchrony and low precision on Hopper.</p>
        </Check>
        <Check q={<>A teammate sets CAUSAL=True but forgets the loop-bound change, keeping <code>hi = N</code>. Is the output still correct?</>}>
          <p>Yes, because the element mask zeroes the future keys. It runs about twice as long, since it still visits every tile above the diagonal.</p>
        </Check>
        <Check q="Why is the logsumexp saved in log2 units in the Triton kernel, and what must the backward kernel do about it?">
          <p>The scale was multiplied by log2(e), so m_i and l_i live in log2 units. Backward must use <code>exp2(s - L)</code> with scores scaled the same way, or convert with ln 2 first.</p>
        </Check>
      </Checks>

      <TryIt label="Exercises">
        <li><strong>Online softmax in NumPy.</strong> Implement <code>online_attention_row(x, V, block)</code> for one query: loop over blocks, keep m, ℓ, õ, return õ/ℓ. Test against <code>softmax(x) @ V</code> with random data and several block sizes, including 1 and a block larger than the row.</li>
        <li><strong>Tiled attention in NumPy.</strong> Extend it to a full N×d attention with Q blocks and K/V blocks, returning O and L. Verify L against <code>logsumexp</code> of the scores.</li>
        <li><strong>Add causal masking</strong> to exercise 2, skip the tiles above the diagonal, and count how many tile products you save at N = 1024 with 64-row tiles (answer: 136 of 256 tile products are needed, 120 skipped).</li>
        <li><strong>Measure memory.</strong> Run the memory part of <code>check_flash.py</code> for N = 2048, 4096, 8192, 16384. Plot extra peak memory against N for naive and for the kernel, and fit the exponents (about 2 and 1).</li>
        <li><strong>Write the backward.</strong> In NumPy, implement the tile loop of section 06 and check dQ, dK, dV against autograd or finite differences.</li>
        <li><strong>Hardware reading.</strong> Read section 3.1 of the FlashAttention-3 paper and redraw the ping-pong figure for a softmax that takes twice as long as one GEMM block. How many warpgroups would you need to saturate the Tensor Cores?</li>
      </TryIt>

      <H3>References</H3>
      <ul className="refs">
        <li>Dao, Fu, Ermon, Rudra, Ré. <a href="https://arxiv.org/abs/2205.14135">FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness</a> (2022).</li>
        <li>Dao. <a href="https://arxiv.org/abs/2307.08691">FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning</a> (2023).</li>
        <li>Shah, Bikshandi, Zhang, Thakkar, Ramani, Dao. <a href="https://arxiv.org/abs/2407.08608">FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision</a> (2024).</li>
        <li>Kwon et al. <a href="https://arxiv.org/abs/2309.06180">Efficient Memory Management for Large Language Model Serving with PagedAttention</a> (2023).</li>
        <li>The Triton fused-attention tutorial in the Triton repository (<code>python/tutorials/06-fused-attention.py</code>) is the reference for the kernel in section 05.</li>
      </ul>
      <p>Back to <Link to="/course/00-the-map">the main course</Link>, <Link to="/deep/mindset">Thinking in Threads and Tiles</Link>, or <Link to="/deep/matmul">Matmul, Kernel by Kernel</Link>.</p>

      <p className="foot">Hardware figures are approximate vendor or paper-quoted values. Speedups are quoted as the papers state them, on the hardware and shapes they used. The tile animations compute real values in your browser with small random inputs.</p>
      <FurtherReading
        items={[
          { title: 'PyTorch scaled_dot_product_attention documentation', href: 'https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html', why: 'How the fused kernels are selected, restricted and forced in everyday code.' },
          { title: 'Dao-AILab/flash-attention on GitHub', href: 'https://github.com/Dao-AILab/flash-attention', why: 'The reference kernels for FA2, the Hopper FA3 beta and decode with a KV cache.' },
        ]}
      />
    </div>
  )
}
