import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Checks, Controls, FurtherReading, GoesWrong, H3, InPractice, Note, Readout, Refresher, Table, Term, TryIt, Widget, useAnimation } from '../../../components'
import { f, fi, pv } from '../fmt'
import '../flash.css'

type Step = { m: number; l: number; o: number; al: number | null; p0?: number; p1?: number; mo?: number; lo?: number; oo?: number; bm?: number }

const X0 = [1.0, 2.0, 0.5, 3.0, 2.5, 1.5, 4.0, 3.5]
const V0 = [2, -1, 3, 0.5, -2, 1, 4, -3]

function compute(X: number[], V: number[]) {
  const steps: Step[] = [{ m: -Infinity, l: 0, o: 0, al: null }]
  let m = -Infinity
  let l = 0
  let o = 0
  for (let b = 0; b < 4; b++) {
    const a = 2 * b
    const c = a + 1
    const bm = Math.max(X[a], X[c])
    const mn = Math.max(m, bm)
    const al = Math.exp(m - mn)
    const p0 = Math.exp(X[a] - mn)
    const p1 = Math.exp(X[c] - mn)
    const lo = l
    const oo = o
    const mo = m
    l = l * al + p0 + p1
    o = o * al + p0 * V[a] + p1 * V[c]
    m = mn
    steps.push({ m, l, o, al, p0, p1, mo, lo, oo, bm })
  }
  const mx = Math.max(...X)
  let den = 0
  let num = 0
  for (let i = 0; i < 8; i++) {
    const e = Math.exp(X[i] - mx)
    den += e
    num += e * V[i]
  }
  return { steps, ref: num / den }
}

function OnlineSoftmaxWidget() {
  const [data, setData] = useState({ X: X0, V: V0 })
  const { steps, ref } = useMemo(() => compute(data.X, data.V), [data])

  const anim = useAnimation({
    steps: 4,
    intervalMs: 1300,
    autoplay: false,
    initial: 1,
    onFrame: (t) => {
      if (t === 0) return 'Start: m = −∞, ℓ = 0, õ = 0. Step to feed the first block.'
      const s = steps[t]
      const a = 2 * (t - 1)
      const { X, V } = data
      let msg =
        `<b>Block ${t}</b>: scores (${f(X[a], 1)}, ${f(X[a + 1], 1)}), block max ${f(s.bm!, 1)}.<br>` +
        `m: ${fi(s.mo!, 2)} → <b>${f(s.m, 2)}</b>, α = e^(${fi(s.mo!, 2)} − ${f(s.m, 2)}) = <b>${f(s.al!, 3)}</b>` +
        (s.al! < 0.9999 && t > 1 ? ' <span class="hot">(max grew, rescale)</span>' : '') +
        '<br>' +
        `p = (${f(s.p0!, 3)}, ${f(s.p1!, 3)})<br>` +
        `ℓ = ${f(s.al!, 3)}·${f(s.lo!, 3)} + ${f(s.p0!, 3)} + ${f(s.p1!, 3)} = <b>${f(s.l, 3)}</b><br>` +
        `õ = ${f(s.al!, 3)}·${f(s.oo!, 3)} + ${f(s.p0!, 3)}·${pv(V[a])} + ${f(s.p1!, 3)}·${pv(V[a + 1])} = <b>${f(s.o, 3)}</b>`
      if (t === 4) {
        const on = s.o / s.l
        msg += `<br><br><b>Done.</b> Online: õ/ℓ = <b>${f(on, 6)}</b>. Regular softmax-weighted sum (two passes over all 8 values): <b>${f(ref, 6)}</b>. Difference: ${Math.abs(on - ref).toExponential(1)}.`
      }
      return msg
    },
  })

  const t = anim.t
  const randomize = () => {
    const X = Array.from({ length: 8 }, () => Math.round((Math.random() * 6 - 1) * 10) / 10)
    const V = Array.from({ length: 8 }, () => Math.round((Math.random() * 8 - 4) * 10) / 10)
    setData({ X, V })
    anim.reset()
    anim.redraw()
  }

  return (
    <Widget title="Online softmax, 8 scores in 4 blocks of 2">
      <Controls anim={anim} label="Online softmax stepper controls" showBack>
        <button type="button" className="btn" onClick={randomize}>
          New random numbers
        </button>
      </Controls>
      <div className="fl-osrow" aria-label="The eight scores x and values v, grouped in four blocks of two">
        {data.X.map((x, i) => {
          const b = Math.floor(i / 2)
          const cls = 'c' + (t > 0 && b === t - 1 ? ' cur' : b < t - 1 ? ' past' : '')
          return (
            <div key={i} className={cls}>
              x {f(x, 1)}
              <small>v {f(data.V[i], 1)}</small>
            </div>
          )
        })}
      </div>
      <div className="fl-ostbl"><Table label="Running state after each block">
        <thead>
          <tr><th>after block</th><th>m</th><th>α</th><th>ℓ</th><th>õ</th><th>õ / ℓ</th></tr>
        </thead>
        <tbody>
          {steps.slice(0, t + 1).map((s, k) => (
            <tr key={k}>
              <td className="num">{k === 0 ? 'start' : k}</td>
              <td className="num">{fi(s.m, 3)}</td>
              <td className="num">{s.al == null ? '-' : f(s.al, 3)}</td>
              <td className="num">{f(s.l, 3)}</td>
              <td className="num">{f(s.o, 3)}</td>
              <td className="num">{s.l > 0 ? f(s.o / s.l, 3) : '-'}</td>
            </tr>
          ))}
        </tbody>
      </Table></div>
      <Readout ref={anim.readout} live />
      <div className="fl-legend"><span><i className="a" />current block</span><span><i className="s" />already consumed</span></div>
    </Widget>
  )
}

export default function F02OnlineSoftmax() {
  return (
    <div className="fl">
      <Refresher>
        <p><Link to="/deep/flash/01-attention-recap">Section 01</Link> showed that the N×N matrix S makes a full round trip through HBM. The obstacle to avoiding it is the softmax, which normalizes across a whole row. The mindset deep dive wrote <Link to="/deep/mindset/07-patterns#7d-row-wise-softmax">row-wise softmax</Link> as a reduction pattern, and that is the form this page breaks apart.</p>
      </Refresher>
      <H3>Safe softmax needs the whole row</H3>
      <p>Softmax of scores x₁…x_N is <i>p</i><sub><i>j</i></sub> = e<sup><i>x</i><sub><i>j</i></sub></sup> / Σ<sub><i>k</i></sub> e<sup><i>x</i><sub><i>k</i></sub></sup>. In fp16, e<sup>x</sup> overflows for x above about 11, so every implementation subtracts the row maximum first (<Term id="safe-softmax">safe softmax</Term>). That does not change the result, because the factor e<sup>−<i>m</i></sup> cancels between numerator and denominator:</p>
      <div className="fl-eq">
        <i>m</i> = max<sub><i>j</i></sub> <i>x</i><sub><i>j</i></sub><br />
        <i>ℓ</i> = Σ<sub><i>j</i></sub> e<sup><i>x</i><sub><i>j</i></sub> − <i>m</i></sup><br />
        <i>o</i> = (1/<i>ℓ</i>) Σ<sub><i>j</i></sub> e<sup><i>x</i><sub><i>j</i></sub> − <i>m</i></sup> <i>v</i><sub><i>j</i></sub> &nbsp;&nbsp;<span className="cm">v_j is row j of V</span>
      </div>
      <p>Computed directly, this makes three passes over the row: one for <code>m</code>, one for <code>ℓ</code>, one for the output. Each pass needs the previous one finished, which is why the standard pipeline stores S.</p>

      <H3>Process the row in blocks</H3>
      <p>Suppose we have seen the first k blocks and keep three running quantities (this is <Term id="online-softmax">online softmax</Term>), defined against the max seen so far, <i>m</i><sup>(<i>k</i>)</sup>:</p>
      <div className="fl-eq">
        <i>m</i><sup>(<i>k</i>)</sup> = max of all scores in blocks 1…<i>k</i><br />
        <i>ℓ</i><sup>(<i>k</i>)</sup> = Σ<sub><i>j</i> in blocks 1…<i>k</i></sub> e<sup><i>x</i><sub><i>j</i></sub> − <i>m</i><sup>(<i>k</i>)</sup></sup><br />
        <i>õ</i><sup>(<i>k</i>)</sup> = Σ<sub><i>j</i> in blocks 1…<i>k</i></sub> e<sup><i>x</i><sub><i>j</i></sub> − <i>m</i><sup>(<i>k</i>)</sup></sup> <i>v</i><sub><i>j</i></sub> &nbsp;&nbsp;<span className="cm">unnormalized</span>
      </div>
      <p>Block k+1 arrives. The new max is <i>m</i><sup>(<i>k</i>+1)</sup> = max(<i>m</i><sup>(<i>k</i>)</sup>, max of block <i>k</i>+1). The old sums were computed against the old max, so each old term needs converting. That takes one multiplication, because</p>
      <div className="fl-eq">
        e<sup><i>x</i> − <i>m</i><sub>old</sub></sup> · e<sup><i>m</i><sub>old</sub> − <i>m</i><sub>new</sub></sup> = e<sup><i>x</i> − <i>m</i><sub>new</sub></sup>
      </div>
      <p>Write <i>α</i> = e<sup><i>m</i><sub>old</sub> − <i>m</i><sub>new</sub></sup>. It is at most 1 (the max only grows), so rescaling never overflows. Multiply every old term by α and add the new block's terms against the new max:</p>
      <div className="fl-eq">
        <i>α</i> = e<sup><i>m</i><sup>(<i>k</i>)</sup> − <i>m</i><sup>(<i>k</i>+1)</sup></sup><br />
        <i>ℓ</i><sup>(<i>k</i>+1)</sup> = <i>α</i> · <i>ℓ</i><sup>(<i>k</i>)</sup> + Σ<sub><i>j</i> in block <i>k</i>+1</sub> e<sup><i>x</i><sub><i>j</i></sub> − <i>m</i><sup>(<i>k</i>+1)</sup></sup><br />
        <i>õ</i><sup>(<i>k</i>+1)</sup> = <i>α</i> · <i>õ</i><sup>(<i>k</i>)</sup> + Σ<sub><i>j</i> in block <i>k</i>+1</sub> e<sup><i>x</i><sub><i>j</i></sub> − <i>m</i><sup>(<i>k</i>+1)</sup></sup> <i>v</i><sub><i>j</i></sub>
      </div>
      <p>By induction, after the last block <code>ℓ</code> and <code>õ</code> equal the full-row sums against the true max, so <code>o = õ / ℓ</code> is the exact result. The unnormalized <Term id="unnormalized-accumulator">õ</Term> is never divided until then. Only the last step divides. The starting values are <code>m = −∞</code>, <code>ℓ = 0</code>, <code>õ = 0</code>, and the first block gets <i>α</i> = e<sup>−∞</sup> = 0, which wipes the empty state cleanly.</p>
      <p>In attention, the block of scores for query row i is a slice of that row of S, and <code>v_j</code> is a whole d-vector, so <code>õ</code> is a d-vector and the new term is a small matmul <code>P_block · V_block</code>. The recurrence is otherwise identical. Try it on eight numbers; the stepper below uses d = 1 (scalar values) so every number fits on screen.</p>

      <OnlineSoftmaxWidget />

      <p>Look for the two blocks where the max jumps (with the default numbers, blocks 2 and 4). There <code>α &lt; 1</code> shrinks the old <code>ℓ</code> and <code>õ</code>. In the blocks where the max does not change, <code>α = 1</code> and the update is a plain accumulation. At the end, the page computes the ordinary softmax-weighted sum in a second pass and prints both values.</p>

      <GoesWrong
        title="Softmax without the max subtraction overflows in fp16"
        symptom={<>Attention outputs turn into <code>NaN</code> after a few training steps, or only on inputs with large logits. A debug print of the scores shows values around 12 or more, and <code>exp(S)</code> contains <code>inf</code>.</>}
        cause={<>fp16 tops out at 65504 and e<sup>11.09</sup> is already above that, so a score of 12 gives <code>inf</code>, and the row sum is <code>inf</code>, and <code>inf / inf</code> is <code>NaN</code>. Subtracting the row max makes every exponent at most 0, so <code>exp</code> lies in (0, 1].</>}
        fix={<>Always compute the exponent as <code>exp(x − m)</code> against a running max, and keep the running statistics (m, ℓ, õ) in fp32. The recurrence on this page does both by construction.</>}
      />
      <GoesWrong
        title="Forgetting to rescale the running output when the max changes"
        symptom={<>The kernel matches the reference on short rows or on random data where the largest score happens to sit in the first block, but is wrong, usually too large, once a later block has a bigger max. Errors are larger for longer rows.</>}
        cause={<>The sum ℓ was rescaled by α but the output õ was not (or the other way round), so old terms stay in the old max's units while new terms use the new one. The two parts are added in different scales.</>}
        fix={<>Rescale both ℓ and õ by the same α in every iteration, before adding the new block. Test with scores that increase from block to block (for example sorted ascending), not only with random data.</>}
      />

      <Note label="FlashAttention-1 vs the form used here">
        <p>The original paper keeps <code>o</code> normalized at every step, which costs an extra division and multiplication per block. FlashAttention-2 keeps the unnormalized <code>õ</code> shown above and divides once at the end. The Triton kernel in section 05 does the same.</p>
      </Note>

      <InPractice>
        <p>You will rarely write this recurrence yourself, but you will meet it: any fused attention, softmax-with-top-k or chunked loss kernel uses it. It also tells you what is safe to change. Keep the running max and sum in fp32, rescale the output whenever the max moves, and divide once at the end. The same merge rule combines results computed on different GPUs or different chunks of a long context, which is how section 09 splits decode across thread blocks.</p>
      </InPractice>

      <Checks>
        <Check q="What happens to the recurrence if a block's max is lower than the running max?">
          <p><code>m_new = m_old</code>, so <code>α = 1</code> and the old state is untouched. The new block's terms are computed against the old max and simply added.</p>
        </Check>
        <Check q="Why keep ℓ and õ unnormalized instead of dividing by ℓ at every step?">
          <p>Dividing each step needs a divide and a rescale by ℓ_old/ℓ_new per block. Dividing once at the end removes those non-matmul operations from the inner loop, which matters because they run on slower units than the Tensor Cores (section 07).</p>
        </Check>
      </Checks>
      <TryIt>
        <li>Press "New random numbers" until the max jumps in a block other than 2 and 4. Predict α before stepping.</li>
        <li>Write the recurrence in NumPy for a 1000-element row in blocks of 128 and compare with <code>softmax(x) @ v</code> (exercise 1 in section 10).</li>
      </TryIt>
      <FurtherReading
        items={[
          { title: 'Milakov and Gimelshein, Online normalizer calculation for softmax (2018)', href: 'https://arxiv.org/abs/1805.02867', why: 'The short NVIDIA paper that fuses the max and the sum into one pass; safe softmax needs three passes and this needs two.' },
        ]}
      />
    </div>
  )
}
