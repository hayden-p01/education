import { Link } from 'react-router-dom'
import { Check, Checks, FurtherReading, GoesWrong, H3, InPractice, Refresher, Term, Walk } from '../../../components'
import '../flash.css'

export default function F06Backward() {
  return (
    <div className="fl">
      <Refresher>
        <p>The forward kernel of <Link to="/deep/flash/03-tiled-algorithm">section 03</Link> saves O and one logsumexp number per row, <Link to="/deep/flash/05-triton-forward">section 05</Link> stores it as <code>L</code>. This page uses them to rebuild P tile by tile. The recompute-instead-of-store trade is the same one as in <Link to="/deep/flash/04-io-complexity">the IO count</Link>: spend FLOPs to save bytes.</p>
      </Refresher>
      <p>Training needs gradients of Q, K and V given dO, the gradient of the loss with respect to O. The standard approach saves P (N×N) from the forward pass. FlashAttention saves only O and the logsumexp L (N numbers per head) and <strong>recomputes</strong> S and P tile by tile during backward (<Term id="recomputation">recomputation</Term>). Recomputing costs one extra matmul per tile, but it avoids reading 128 MiB of P per head from HBM. On a memory-bound problem that trade wins. The FlashAttention paper makes the same point: recomputation adds FLOPs yet speeds up the backward pass because of the reduced HBM traffic.</p>

      <H3>The gradients</H3>
      <p>With <code>S = QKᵀ/√d</code>, <code>P = softmax(S)</code>, <code>O = PV</code>:</p>
      <div className="fl-eq">
        <i>dV</i> = <i>P</i><sup>T</sup> <i>dO</i><br />
        <i>dP</i> = <i>dO</i> <i>V</i><sup>T</sup><br />
        <i>dS</i><sub><i>ij</i></sub> = <i>P</i><sub><i>ij</i></sub> ( <i>dP</i><sub><i>ij</i></sub> − Σ<sub><i>k</i></sub> <i>P</i><sub><i>ik</i></sub> <i>dP</i><sub><i>ik</i></sub> ) &nbsp;&nbsp;<span className="cm">softmax Jacobian, row-wise</span><br />
        <i>dQ</i> = <i>dS</i> <i>K</i> / √d, &nbsp;&nbsp;<i>dK</i> = <i>dS</i><sup>T</sup> <i>Q</i> / √d
      </div>
      <p>The row sum inside <code>dS</code> looks like it needs the full row of P and dP, which a tile does not have. The identity that fixes it (call it the <Term id="softmax-row-sum-identity">row-sum identity</Term>):</p>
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
      <p>That is five matmuls per tile, against two in the forward pass (the FlashAttention-2 paper counts them the same way). Backward is more expensive for three further reasons. First, with the loop over K/V blocks outside, dK_j and dV_j stay in registers, but <code>dQ_i</code> is touched by every K/V block, so different thread blocks must accumulate into it in HBM (the FlashAttention-2 paper describes the dQ update as the shared computation across column blocks and uses atomic adds). Second, many more tensors are live at once (Q, K, V, O, dO, dQ, dK, dV), which raises register and shared-memory pressure and forces smaller tiles. Third, the FlashAttention-2 paper reports that its backward pass reached only 25 to 35% of peak FLOPs/s for the original kernel, versus 30 to 50% for the forward pass, and forward remains easier to push to high utilization.</p>

      <GoesWrong
        title="Dropout mask not reproduced in the backward pass"
        symptom={<>With <code>dropout_p = 0</code> gradients match autograd on the naive path, but with <code>dropout_p = 0.1</code> they disagree by a lot, and the loss curve differs from run to run for the same seed.</>}
        cause={<>The forward pass dropped some entries of P, but the backward pass recomputes P and draws a fresh, different mask, so it differentiates a different function. Storing the N×N mask would fix it but defeats the point.</>}
        fix={<>Save the random generator state (seed and offset) in the forward pass and regenerate the same mask per tile in backward. The FlashAttention paper does this: Algorithm 2 saves the generator state and Algorithm 4 sets it back before recomputing.</>}
      />
      <GoesWrong
        title="Race on dQ across thread blocks"
        symptom={<>dK and dV match the reference, but dQ is wrong and changes between identical runs, with small errors.</>}
        cause={<>Each thread block owns one K/V block, but every block adds into the same dQ rows. Two blocks doing a plain load, add and store lose one update, and the order of float additions also varies.</>}
        fix={<>Accumulate dQ with atomic adds in HBM, as the FlashAttention-2 paper does; the order of the additions then varies, so dQ is not bit-reproducible and gradient checks need a tolerance.</>}
      />

      <InPractice>
        <p>You get the memory savings of attention without writing any of this, but you should know the costs. Backward does about 2.5 times the matmuls of forward, so a model's attention backward takes longer than its forward. The fused kernel already recomputes S and P inside, so you do not need to checkpoint them yourself. And if dQ differs in the last bits between runs, suspect atomics before suspecting a bug.</p>
      </InPractice>

      <Checks>
        <Check q="Why can the backward pass recover P from L alone?">
          <p>L_i = m_i + log ℓ_i is the logsumexp of row i of S. Then exp(S_ij − L_i) = exp(S_ij − m_i)/ℓ_i, which is exactly the softmax probability P_ij.</p>
        </Check>
        <Check q="Show that D_i can be computed without P.">
          <p>Σ<sub>k</sub> P_ik dP_ik = dO_i · Σ<sub>k</sub> P_ik v_k = dO_i · O_i. Both vectors are available (O was saved, dO is the incoming gradient), so D_i is a row-wise dot product of two N×d matrices.</p>
        </Check>
      </Checks>
      <FurtherReading
        items={[
          { title: 'FlashAttention (arXiv 2205.14135), Appendix B.4', href: 'https://arxiv.org/abs/2205.14135', why: 'Algorithm 4: the backward pass with recomputation and dropout state, line by line.' },
          { title: 'FlashAttention-2 (arXiv 2307.08691), Section 3.1.2 and 3.2', href: 'https://arxiv.org/abs/2307.08691', why: 'The backward pass with dQ updated by atomic adds across column blocks.' },
        ]}
      />
    </div>
  )
}
