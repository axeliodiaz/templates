/** Synthetic multi-agent run trace for Margin Agent Flame Graph — data from flame-graph.json. */
import def from './flame-graph.json'
import {
  FLAME_MODES,
  computeFlameLayout,
  fmtCost,
  fmtKindLabel,
  fmtMetric,
  fmtSec,
  fmtStatusLabel,
  fmtTick,
  fmtTokens,
  getSpanAncestors,
  matchesSpanQuery,
  spanHasChildren,
} from './flame-graph-layout.mjs'

export const FLAME_GRAPH_DEF = def
export {
  FLAME_MODES,
  computeFlameLayout,
  fmtCost,
  fmtKindLabel,
  fmtMetric,
  fmtSec,
  fmtStatusLabel,
  fmtTick,
  fmtTokens,
  getSpanAncestors,
  matchesSpanQuery,
  spanHasChildren,
}
