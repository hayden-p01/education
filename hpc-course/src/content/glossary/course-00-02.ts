import type { GlossaryTerm } from './types'

const M0 = '/course/00-the-map'
const M1 = '/course/01-single-core'
const M2 = '/course/02-memory-roofline'

export const terms: GlossaryTerm[] = [
  { id: 'flynn-taxonomy', term: "Flynn's taxonomy", def: 'A 1966 classification of computers by how many instruction streams and how many data streams they run at once. It gives four boxes: SISD, SIMD, MISD and MIMD.', where: `${M0}#flynn-s-taxonomy-is-a-classification-not-a-timeline` },
  { id: 'sisd', term: 'SISD', aka: ['single instruction, single data'], def: 'One instruction stream working on one data stream at a time, the classic scalar processor. Real cores still overlap work inside this model.', where: `${M0}#flynn-s-taxonomy-is-a-classification-not-a-timeline` },
  { id: 'simd', term: 'SIMD', aka: ['single instruction, multiple data'], def: 'One instruction applied to many data elements at once, for example one vector add over eight floats. CPU vector units work this way.', where: `${M0}#flynn-s-taxonomy-is-a-classification-not-a-timeline` },
  { id: 'mimd', term: 'MIMD', aka: ['multiple instruction, multiple data'], def: 'Many independent instruction streams, each working on its own data. Multicore CPUs and clusters are MIMD machines.', where: `${M0}#flynn-s-taxonomy-is-a-classification-not-a-timeline` },
  { id: 'latency', term: 'Latency', def: 'How long a single operation takes from start to finish, such as about 4 cycles for a floating-point add or hundreds of cycles for a DRAM load.', where: `${M1}#code-latency-bound-versus-throughput-bound` },
  { id: 'throughput', term: 'Throughput', def: 'How many operations complete per unit of time. A pipelined unit can have high throughput even when each operation has high latency.', where: `${M1}#code-latency-bound-versus-throughput-bound` },
  { id: 'pipelining', term: 'Pipelining', aka: ['instruction pipeline'], def: 'Splitting an instruction into stages so that different instructions occupy different stages at the same time, like an assembly line.', where: `${M1}#the-idea` },
  { id: 'superscalar', term: 'Superscalar', def: 'A core with several execution ports that can start more than one instruction in the same cycle.', where: `${M1}#the-idea` },
  { id: 'out-of-order-execution', term: 'Out-of-order execution', aka: ['OoO'], def: 'The core looks ahead in the instruction stream and runs any instruction whose inputs are ready, not strictly in program order. Results still commit in order.', where: `${M1}#the-idea` },
  { id: 'instruction-level-parallelism', term: 'Instruction-level parallelism', aka: ['ILP'], def: 'Independent instructions in one thread that the hardware can overlap. You only get it if the code offers independent work, not one long dependency chain.', where: `${M1}#the-idea` },
  { id: 'branch-prediction', term: 'Branch prediction', def: 'The core guesses which way a branch will go and runs ahead speculatively. A wrong guess throws away roughly 15 to 20 cycles of work.', where: `${M1}#the-idea` },
  { id: 'memory-wall', term: 'Memory wall', def: 'The growing gap between how fast cores compute and how fast main memory delivers data, which makes data movement the usual limit.', where: `${M2}#the-memory-wall` },
  { id: 'cache-line', term: 'Cache line', def: 'The unit in which memory moves into a cache, 64 bytes on x86. Touching one value loads its neighbours too.', where: `${M2}#the-memory-wall` },
  { id: 'cache-hierarchy', term: 'Cache hierarchy', def: 'Layers of small, fast memories between the core and DRAM, such as L1, L2 and L3. Each layer is larger and slower than the one before it.', where: `${M2}#the-memory-wall` },
  { id: 'locality', term: 'Locality', aka: ['spatial locality', 'temporal locality'], def: 'The tendency of programs to reuse recent data (temporal) and to touch nearby addresses (spatial). Caches rely on both.', where: `${M2}#the-memory-wall` },
  { id: 'arithmetic-intensity', term: 'Arithmetic intensity', aka: ['operational intensity'], def: 'FLOPs performed per byte moved to or from memory. It decides whether a kernel is limited by compute or by bandwidth.', where: `${M2}#arithmetic-intensity-and-the-roofline` },
  { id: 'roofline-model', term: 'Roofline model', def: 'A plot of attainable performance against arithmetic intensity. Performance is the lower of the compute peak and intensity times memory bandwidth, which draws a roof shape.', where: `${M2}#arithmetic-intensity-and-the-roofline` },
  { id: 'ridge-point', term: 'Ridge point', def: 'The arithmetic intensity where the slanted bandwidth line meets the flat compute line on a roofline. Kernels to its left are memory-bound.', where: `${M2}#arithmetic-intensity-and-the-roofline` },
  { id: 'memory-bound', term: 'Memory-bound', def: 'Limited by how fast data can be moved, not by arithmetic. Adding compute does not help, and moving fewer bytes does.', where: `${M2}#arithmetic-intensity-and-the-roofline` },
  { id: 'compute-bound', term: 'Compute-bound', def: 'Limited by the arithmetic units rather than by memory traffic. The kernel sits to the right of the ridge point.', where: `${M2}#arithmetic-intensity-and-the-roofline` },
  { id: 'hbm', term: 'HBM', aka: ['high bandwidth memory'], def: 'Stacked DRAM placed next to a GPU die, giving several terabytes per second of bandwidth. It is the GPU equivalent of main memory.', where: `${M2}#the-memory-wall` },
]
