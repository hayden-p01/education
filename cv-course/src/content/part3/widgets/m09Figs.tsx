import { Fig, useUid } from '../../../components'

export function WiringFig() {
  const uid = useUid()
  const patches = Array.from({ length: 12 }, (_, i) => i)
  return (
    <Fig
      wide
      caption={
        <>
          <strong>Encoder, projector, LLM.</strong> The image is cut into patches and a ViT turns each patch into a vector. A projector (often a small MLP) maps those vectors into the LLM&apos;s embedding space, merging neighbors to cut the count. The LLM then reads image tokens (cyan) and text tokens as one sequence and generates the answer token by token.
        </>
      }
    >
      <svg viewBox="0 0 660 230" role="img" aria-label="Pipeline: an image cut into patches goes through a ViT encoder, then a projector with 2 by 2 merge, producing visual tokens that are concatenated with text tokens and fed into an LLM that outputs text.">
        <defs>
          <marker id={`${uid}a`} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path className="ah-acc" d="M0 0 L10 5 L0 10 z" /></marker>
        </defs>
        <rect className="s-box" x={10} y={50} width={90} height={68} rx={4} />
        {[1, 2].map((k) => <line key={'v' + k} className="s-grid" x1={10 + k * 30} y1={50} x2={10 + k * 30} y2={118} />)}
        {[1, 2].map((k) => <line key={'h' + k} className="s-grid" x1={10} y1={50 + k * 22.7} x2={100} y2={50 + k * 22.7} />)}
        <text className="t t-s" x={10} y={140}>image, patches p x p</text>
        <line className="s-lineacc" x1={104} y1={84} x2={134} y2={84} markerEnd={`url(#${uid}a)`} />
        <rect className="s-acc" x={138} y={44} width={100} height={80} rx={6} />
        <text className="t t-b mid" x={188} y={80}>ViT encoder</text>
        <text className="t t-s mid" x={188} y={98}>CLIP / SigLIP</text>
        <line className="s-lineacc" x1={242} y1={84} x2={272} y2={84} markerEnd={`url(#${uid}a)`} />
        <rect className="s-heat" x={276} y={44} width={100} height={80} rx={6} />
        <text className="t t-b mid" x={326} y={76}>projector</text>
        <text className="t t-s mid" x={326} y={94}>MLP, 2x2 merge</text>
        <text className="t t-s mid" x={326} y={110}>(or Q-Former)</text>
        <line className="s-lineacc" x1={380} y1={84} x2={410} y2={100} markerEnd={`url(#${uid}a)`} />
        {patches.map((i) => (
          <rect key={i} className="s-accf" x={414 + (i % 6) * 12} y={44 + Math.floor(i / 6) * 14} width={9} height={10} rx={1} />
        ))}
        <text className="t t-s" x={414} y={92}>visual tokens N</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} className="s-ok" x={414 + i * 18} y={112} width={14} height={10} rx={1} />)}
        <text className="t t-s" x={414} y={140}>text tokens</text>
        <line className="s-lineacc" x1={500} y1={96} x2={528} y2={96} markerEnd={`url(#${uid}a)`} />
        <rect className="s-box" x={532} y={34} width={110} height={100} rx={6} />
        <text className="t t-b mid" x={587} y={80}>LLM</text>
        <text className="t t-s mid" x={587} y={98}>decoder, P params</text>
        <text className="t t-s end" x={642} y={160}>prefill cost about 2 P N FLOPs</text>
        <text className="t t-s" x={10} y={200}>N = tiles x (H/p)(W/p) / m^2   with p = patch size, m = merge factor</text>
      </svg>
    </Fig>
  )
}
