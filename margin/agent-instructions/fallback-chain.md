# Fallback chain — agent instructions

## Preview / Code

Route: `/margin/fallback-chain`. Render `.vitepress/theme/fallback-chain/MarginFallbackChain.vue` with `fallback-chain.json` in the same directory. `MarginFallbackChainDoc.vue` uses MarginExampleTabs for Preview / Code / Structure and MarginGuidePreview for appearance controls; MarginFallbackChainDemo mounts the component. All state is synthetic Relay data.

## When to use

- Explain primary, secondary, and final-safe paths when a model, tool, or agent run fails.
- Make capability loss and stop conditions visible to operators.

## When not to use

- Do not pretend a fallback is equivalent when it loses capability.
- Do not treat the simulation as live provider telemetry or hide a final stop.

## Installation

```vue
import MarginFallbackChain from '../.vitepress/theme/fallback-chain/MarginFallbackChain.vue'
import definition from '../.vitepress/theme/fallback-chain/fallback-chain.json'
import '../.vitepress/theme/margin-fallback-chain.css'

<MarginFallbackChain :definition="definition" />
```

Mount inside `html[data-tpl="margin"]` with Margin tokens and Vue 3.

## Usage

```vue
<MarginFallbackChain :definition="definition" theme="margin" @change="recordSimulation" @review="handleDemoReviewRequest" />
```

Choose a scenario, Start simulation, then Try next path. Select stages to inspect policy independently of execution. Reset run or scenario changes restore ready state. A successful path skips remaining stages. At a hard stop, Request human review emits once and performs no external action.

## API reference

- `definition`: complete object, defaults to `fallback-chain.json`; any definition change resets the simulation.
- `theme`: string, defaults to `margin`, exposed as data-theme; Margin tokens control appearance.
- `type`: `fallback-chain`; `meta`: eyebrow, title, subtitle.
- `run`: id, task, worktree, context, defaultScenario (must match a scenario id).
- `stages`: exactly three ordered records: primary, secondary, final-safe. Each has id, label, target, purpose, capabilities[], limitation, budget.
- `scenarios`: unique id, label, three outcomes and three reasons aligned by stage index. Primary allows success/failed; secondary allows success/failed/blocked/skipped; final allows stopped/skipped. Success and stopped are terminal. Unreachable stages must be skipped.
- `change`: `{ runId, scenarioId, stageId, status }` on advance, reset, scenario change, or definition change. Ready state uses stageId: null, status: ready.
- `review`: same payload with status: stopped, once per stopped run on explicit activation; no side effects.
- Schema: `FALLBACK_CHAIN_SCHEMA` in `.vitepress/theme/margin-example-schemas.mjs`.

## Keyboard interactions

- Tab / Shift+Tab follows DOM order through the scenario select, actions, stages, and review request.
- Enter / Space activates focused buttons; native select arrow keys choose scenarios.
- No global shortcuts or automatic focus changes.

## Accessibility

- Visible select label, ordered stage list, aria-pressed stage buttons, polite atomic role=status outcome.
- State text distinguishes success, failed, blocked, stopped, skipped, next, and waiting without color dependence.
- Preserve 2px `#6389ea` focus outline with 3px offset and 44px minimum targets.

## Motion

- Transitions use var(--motion-duration) and are disabled under prefers-reduced-motion: reduce.
- No autoplay, timers, or animated text replacement.

## Responsive behavior

- Two columns collapse below 860px; controls and outcomes stack below 560px.
- Long labels wrap; shrink grid children to avoid horizontal scrolling.

## Notes for AI

- Keep JSON, schema, rendered policy, and event payloads semantically aligned.
- Never advance after success or stopped, or turn a human review request into an automatic retry.
- Preserve Relay labels: Hoy, Maestro, Sessions, PR Auto-Pilot, and worktrees. Model names are synthetic examples.
- Keep reduced capabilities explicit: secondary is read-only, final-safe preserves evidence and stops without publishing or merging.
