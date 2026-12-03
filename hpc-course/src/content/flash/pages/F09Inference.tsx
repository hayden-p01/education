import { Link } from 'react-router-dom'
import { Check, Checks, FurtherReading, GoesWrong, H3, InPractice, InTheWild, Refresher, Term } from '../../../components'
import '../flash.css'

export default function F09Inference() {
  return (
    <div className="fl">
      <Refresher>
        <p>Decode has intensity far below the ridge in the <Link to="/course/02-memory-roofline#arithmetic-intensity-and-the-roofline">roofline</Link>, and <Link to="/course/08-ai-silicon#inference-is-a-memory-problem">module 08</Link> made the same point for inference hardware. This page reuses the <Link to="/deep/flash/02-online-softmax#process-the-row-in-blocks">merge rule of section 02</Link> and the <Link to="/deep/flash/07-flashattention-2">grid of section 07</Link>, which assumed many queries.</p>
      </Refresher>
      <H3>Decode is memory-bound on the KV cache</H3>
      <p>Training and prompt processing (<Term id="prefill-and-decode">prefill</Term>) run attention over N queries at once, so there is plenty of math per byte. Decode generates one token at a time: the query is a single row, and keys and values for all earlier tokens sit in the <strong><Term id="kv-cache">KV cache</Term></strong>. For a model with 32 layers, 32 KV heads of d = 128 in fp16, one token adds 2 · 32 · 32 · 128 · 2 B = 512 KiB of cache, so a 4096-token context holds 2 GiB per sequence. Producing one new token reads all of it once. Each cached element takes part in about 2 FLOPs (one multiply-add in QKᵀ, one in PV) for 2 bytes read, an arithmetic intensity near 1 FLOP/byte, far below the ridge. Decode speed is therefore set by HBM bandwidth, as module 02 of the <Link to="/course/02-memory-roofline">main course</Link> shows for LLM decoding in general.</p>

      <H3>Split-KV (Flash-Decoding)</H3>
      <p>The FlashAttention-2 grid has N/BLOCK_M × batch × heads programs. In decode, N_query = 1, so a single sequence with 32 heads gives only 32 programs, far fewer than the SMs, and each walks a very long KV list alone. <strong>Split-KV</strong> (<Term id="flash-decoding">Flash-Decoding</Term>, introduced for inference by the FlashAttention authors and collaborators in 2023) adds a parallel axis over the KV sequence. Each program handles a chunk of keys and produces a partial output <code>õ</code> with its own <code>m</code> and <code>ℓ</code>. A small second step merges the partials with exactly the rescaling of section 02: take the global max, scale each partial by e<sup>m_c − m</sup>, add. The merge is cheap because it combines a handful of d-vectors per head. The online-softmax algebra is what makes the chunks independent.</p>

      <H3>Paged KV cache (PagedAttention)</H3>
      <p>Serving many requests with different lengths wastes memory if each gets one contiguous slab sized for its maximum length. <strong><Term id="pagedattention">PagedAttention</Term></strong>, the idea behind vLLM (Kwon et al., 2023), stores the KV cache in fixed-size blocks that need not be contiguous, with a per-sequence <Term id="block-table">block table</Term> mapping logical token positions to physical blocks, as virtual memory does for pages. Memory is allocated block by block as a sequence grows and returned when it finishes, and blocks can be shared between sequences with a common prefix. The attention kernel then looks up the block table to compute pointers instead of assuming contiguous K and V. In terms of the Triton kernel in section 05, the change is that <code>cols * stride_n</code> becomes a gather through the block table.</p>
      <p>FlashAttention-3's authors also note, following FlashAttention-2, that multi-query and <Term id="grouped-query-attention">grouped-query attention</Term> are handled by changing tensor indexing so that K and V are not duplicated in HBM: many query heads read the same KV head.</p>

      <GoesWrong
        title="Decoding at batch 1 without a split-KV kernel"
        symptom={<>Single-user generation with a long prompt is slower per token than the memory-bandwidth estimate predicts. The profiler shows attention kernels launching only as many thread blocks as there are heads, for example 32 blocks on a GPU with 132 SMs, and low SM utilization.</>}
        cause={<>With one query row, the FlashAttention-2 grid has ⌈1/BLOCK_M⌉ × batch × heads = 32 programs. Each walks the whole KV list alone, so most SMs idle and HBM bandwidth is not saturated.</>}
        fix={<>Use a decode kernel with split-KV (Flash-Decoding). The flash-attention changelog for release 2.2 describes this for very short queries: KV loading is split across thread blocks, with a separate kernel to combine results. Confirm in the profiler that the grid grows with context length. The effect fades as batch size rises, since batch already fills the machine.</>}
      />
      <GoesWrong
        title="Paged KV block size that the kernel does not support"
        symptom={<>Switching a serving stack from one attention backend to another fails with an assertion about the page or block size, or outputs turn to garbage after a block-size change in the config.</>}
        cause={<>The block table and the kernel must agree on how many tokens a block holds. In the version of flash-attention checked for this page, the <code>flash_attn_with_kvcache</code> docstring says the page block size must be a multiple of 256, while vLLM's design notes use examples like 16 tokens per block. A mismatch between cache layout and kernel assumption gives wrong addresses.</>}
        fix={<>Read the backend's supported block sizes for your version, set the cache block size to match, and test one request against the unpaged reference. Small blocks waste less memory per sequence but make longer block tables and more gathers.</>}
      />

      <InTheWild title="vLLM and FlashInfer">
        <p>PagedAttention is the idea behind vLLM. The paper reports 2 to 4 times higher throughput than FasterTransformer and Orca at the same latency. vLLM's own docs now call their PagedAttention page historical: the original kernel no longer exists, and paged attention lives inside the attention backends. FlashInfer is a library of inference attention kernels with paged and ragged KV caches and decode and prefill kernels, and its README lists vLLM and SGLang among the projects it powers.</p>
      </InTheWild>

      <InPractice>
        <p>For serving, think in two regimes. Prefill is compute-heavy and benefits from the training kernels; decode is bandwidth-heavy and needs split-KV when the batch is small. Use a paged cache so memory scales with tokens actually used, not with the maximum length. And size your batch by KV bytes, not by parameters alone: at 512 KiB per token in the example above, 100 concurrent 4k-token sequences need 200 GiB of cache.</p>
      </InPractice>

      <Checks>
        <Check q="Merge two partials (m₁, ℓ₁, õ₁) and (m₂, ℓ₂, õ₂).">
          <p>m = max(m₁, m₂); ℓ = e<sup>m₁−m</sup>ℓ₁ + e<sup>m₂−m</sup>ℓ₂; õ = e<sup>m₁−m</sup>õ₁ + e<sup>m₂−m</sup>õ₂; output õ/ℓ. This is the section 02 recurrence with a whole chunk in place of a block.</p>
        </Check>
        <Check q="Why does batching more sequences help decode throughput?">
          <p>The weights of the linear layers are read once per step regardless of batch size, so more sequences share that cost. Attention does not share: each sequence reads its own KV cache, so attention time grows linearly with total cached tokens.</p>
        </Check>
      </Checks>
      <FurtherReading
        items={[
          { title: 'Flash-Decoding for long-context inference (Dao, Haziza, Massa, Sizov, 2023)', href: 'https://crfm.stanford.edu/2023/10/12/flashdecoding.html', why: 'The original post: split over keys and values, merge with the logsumexp, and the small-batch long-context speedups.' },
          { title: 'Kwon et al., PagedAttention (SOSP 2023, arXiv 2309.06180)', href: 'https://arxiv.org/abs/2309.06180', why: 'How paging the KV cache removes fragmentation and lets sequences share blocks.' },
        ]}
      />
    </div>
  )
}
