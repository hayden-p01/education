import { Link } from 'react-router-dom'
import { Check, Checks, H3 } from '../../../components'
import '../flash.css'

export default function F09Inference() {
  return (
    <div className="fl">
      <H3>Decode is memory-bound on the KV cache</H3>
      <p>Training and prompt processing (prefill) run attention over N queries at once, so there is plenty of math per byte. Decode generates one token at a time: the query is a single row, and keys and values for all earlier tokens sit in the <strong>KV cache</strong>. For a model with 32 layers, 32 KV heads of d = 128 in fp16, one token adds 2 · 32 · 32 · 128 · 2 B = 512 KiB of cache, so a 4096-token context holds 2 GiB per sequence. Producing one new token reads all of it once. Each cached element takes part in about 2 FLOPs (one multiply-add in QKᵀ, one in PV) for 2 bytes read, an arithmetic intensity near 1 FLOP/byte, far below the ridge. Decode speed is therefore set by HBM bandwidth, as module 02 of the <Link to="/course/02-memory-roofline">main course</Link> shows for LLM decoding in general.</p>

      <H3>Split-KV (Flash-Decoding)</H3>
      <p>The FlashAttention-2 grid has N/BLOCK_M × batch × heads programs. In decode, N_query = 1, so a single sequence with 32 heads gives only 32 programs, far fewer than the SMs, and each walks a very long KV list alone. <strong>Split-KV</strong> (introduced for inference as Flash-Decoding by the FlashAttention authors and collaborators in 2023) adds a parallel axis over the KV sequence. Each program handles a chunk of keys and produces a partial output <code>õ</code> with its own <code>m</code> and <code>ℓ</code>. A small second step merges the partials with exactly the rescaling of section 02: take the global max, scale each partial by e<sup>m_c − m</sup>, add. The merge is cheap because it combines a handful of d-vectors per head. The online-softmax algebra is what makes the chunks independent.</p>

      <H3>Paged KV cache (PagedAttention)</H3>
      <p>Serving many requests with different lengths wastes memory if each gets one contiguous slab sized for its maximum length. <strong>PagedAttention</strong>, the idea behind vLLM (Kwon et al., 2023), stores the KV cache in fixed-size blocks that need not be contiguous, with a per-sequence table mapping logical token positions to physical blocks, as virtual memory does for pages. Memory is allocated block by block as a sequence grows and returned when it finishes, and blocks can be shared between sequences with a common prefix. The attention kernel then looks up the block table to compute pointers instead of assuming contiguous K and V. In terms of the Triton kernel in section 05, the change is that <code>cols * stride_n</code> becomes a gather through the block table.</p>
      <p>FlashAttention-3's authors also note, following FlashAttention-2, that multi-query and grouped-query attention are handled by changing tensor indexing so that K and V are not duplicated in HBM: many query heads read the same KV head.</p>

      <Checks>
        <Check q="Merge two partials (m₁, ℓ₁, õ₁) and (m₂, ℓ₂, õ₂).">
          <p>m = max(m₁, m₂); ℓ = e<sup>m₁−m</sup>ℓ₁ + e<sup>m₂−m</sup>ℓ₂; õ = e<sup>m₁−m</sup>õ₁ + e<sup>m₂−m</sup>õ₂; output õ/ℓ. This is the section 02 recurrence with a whole chunk in place of a block.</p>
        </Check>
        <Check q="Why does batching more sequences help decode throughput?">
          <p>The weights of the linear layers are read once per step regardless of batch size, so more sequences share that cost. Attention does not share: each sequence reads its own KV cache, so attention time grows linearly with total cached tokens.</p>
        </Check>
      </Checks>
    </div>
  )
}
