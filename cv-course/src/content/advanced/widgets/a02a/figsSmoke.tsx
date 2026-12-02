import { FilterShapesFig, Gratings2DFig, KernelResponseFig, PyramidBandsFig, ReplicasFig, SinusoidAnatomyFig, TwoPlaneFig } from './Figs'

/** Used only by the render smoke test. */
export function GratingsAndFigs() {
  return (
    <>
      <TwoPlaneFig />
      <SinusoidAnatomyFig />
      <Gratings2DFig />
      <FilterShapesFig />
      <KernelResponseFig />
      <ReplicasFig />
      <PyramidBandsFig />
    </>
  )
}
