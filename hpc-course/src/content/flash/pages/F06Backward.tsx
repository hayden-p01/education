import { Check, Checks, H3, Walk } from '../../../components'
import '../flash.css'

export default function F06Backward() {
  return (
    <div className="fl">
      <p>Training needs gradients of Q, K and V given dO, the gradient of the loss with respect to O. The standard approach saves P (N×N) from the forward pass. FlashAttention saves only O and the logsumexp L (N numbers per head) and <strong>recomputes</strong> S and P tile by tile during backward. Recomputing costs one extra matmul per tile, but it avoids reading 128 MiB of P per head from HBM. On a memory-bound problem that trade wins. The FlashAttention paper makes the same point: recomputation adds FLOPs yet speeds up the backward pass because of the reduced HBM traffic.</p>

      <H3>The gradients</H3>
      <p>With <code>S = QKᵀ/√d</code>, <code>P = softmax(S)</code>, <code>O = PV</code>:</p>
      <div className="fl-eq">
        <i>dV</i> = <i>P</i><sup>T</sup> <i>dO</i><br />
        <i>dP</i> = <i>dO</i> <i>V</i><sup>T</sup><br />
        <i>dS</i><sub><i>ij</i></sub> = <i>P</i><sub><i>ij</i></sub> ( <i>dP</i><sub><i>ij</i></sub> − Σ<sub><i>k</i></sub> <i>P</i><sub><i>ik</i></sub> <i>dP</i><sub><i>ik</i></sub> ) &nbsp;&nbsp;<span className="cm">softmax Jacobian, row-wise</span><br />
        <i>dQ</i> = <i>dS</i> <i>K</i> / √d, &nbsp;&nbsp;<i>dK</i> = <i>dS</i><sup>T</sup> <i>Q</i> / √d
      </div>
      <p>The row sum inside <code>dS</code> looks like it needs the full row of P and dP, which a tile does not have. The identity that fixes it:</p>
      <div className="fl-eq">
        Σ<sub><i>k</i></sub> <i>P</i><sub><i>ik</i></sub> <i>dP</i><sub><i>ik</i></sub> = Σ<sub><i>k</i></sub> <i>P</i><sub><i>ik</i></sub> ( <i>dO</i><sub><i>i</i></sub> · <i>v</i><sub><i>k</i></sub> ) = <i>dO</i><sub><i>i</i></sub> · Σ<sub><i>k</i></sub> <i>P</i><sub><i>ik</i></sub> <i>v</i><sub><i>k</i></sub> = <i>dO</i><sub><i>i</i></sub> · <i>O</i><sub><i>i</i></sub> =: <i>D</i><sub><i>i</i></sub>
      </div>
      <p>So <code>D_i = rowsum(dO ∘ O)</code> is one number per row, cheap to compute from the two N×d matrices before the main loop, and then <code>dS_ij = P_ij (dP_ij − D_i)</code> works on any tile independently.</p>

      <H3>The tile loop</H3>
      <p>For one (Q block i, K/V block j) tile the kernel does:</p>
      <Walk>
        <Walk.Step>Recompute <code>S_ij = Q_i K_jᵀ/√d</code> and <code>P_ij = exp(S_ij − L_i)</code>. The saved L is exactly the normalizer, so no running max or sum is needed.</Walk.Step>
        <Walk.Step><code>dV_j += P_ijᵀ dO_i</code></Walk.Step>
        <Walk.Step><code>dP_ij = dO_i V_jᵀ</code></Walk.Step>
        <Walk.Step><code>dS_ij = P_ij ∘ (dP_ij − D_i)</code></Walk.Step>
        <Walk.Step><code>dQ_i += dS_ij K_j/√d</code> and <code>dK_j += dS_ijᵀ Q_i/√d</code></Walk.Step>
      </Walk>
      <p>That is five matmuls per tile, against two in the forward pass (the FlashAttention-2 paper counts them the same way). Backward is more expensive for three further reasons. First, with the loop over K/V blocks outside, dK_j and dV_j stay in registers, but <code>dQ_i</code> is touched by every K/V block, so different thread blocks must accumulate into it in HBM (the FlashAttention-2 paper describes the dQ update as the shared computation across column blocks and uses atomic adds). Second, many more tensors are live at once (Q, K, V, O, dO, dQ, dK, dV), which raises register and shared-memory pressure and forces smaller tiles. Third, the FlashAttention-2 paper reports that its backward pass reached only 25 to 35% of peak FLOPs/s for the original kernel, versus 25 to 40% for forward, and forward remains easier to push to high utilization.</p>

      <Checks>
        <Check q="Why can the backward pass recover P from L alone?">
          <p>L_i = m_i + log ℓ_i is the logsumexp of row i of S. Then exp(S_ij − L_i) = exp(S_ij − m_i)/ℓ_i, which is exactly the softmax probability P_ij.</p>
        </Check>
        <Check q="Show that D_i can be computed without P.">
          <p>Σ<sub>k</sub> P_ik dP_ik = dO_i · Σ<sub>k</sub> P_ik v_k = dO_i · O_i. Both vectors are available (O was saved, dO is the incoming gradient), so D_i is a row-wise dot product of two N×d matrices.</p>
        </Check>
      </Checks>
    </div>
  )
}
