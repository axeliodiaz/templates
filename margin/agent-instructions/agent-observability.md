# Agent observability — agent instructions

## Preview / Code

Route: `/margin/agent-observability`

Time split, trace waterfall, and cost waterfall patterns for understanding where agent runs spend time and money.

Use `.vitepress/theme/agent-observability/MarginAgentObservability.vue` and `.vitepress/theme/agent-observability/agent-observability.json`.

## When to use

Compare context gathering, model reasoning, and verification in a Relay session. Inspect an individual step to decide what to optimize next.

## When not to use

Do not use this leaf-span contract for nested or parallel traces: summed durations would double count elapsed time. Use Agent Flame Graph for hierarchical exploration. Do not mix currencies in one waterfall.

## Installation

Import the component, JSON fixture, and margin-agent-observability.css. Mount within the Margin token scope (html[data-tpl="margin"]); provide --surface, --bg, --ink, --muted, --line, and --soft for custom themes.

```vue
import MarginAgentObservability from '../.vitepress/theme/agent-observability/MarginAgentObservability.vue'
import definition from '../.vitepress/theme/agent-observability/agent-observability.json'
import '../.vitepress/theme/margin-agent-observability.css'

<MarginAgentObservability :definition="definition" />
```

## Usage

Choose a Session and Phase, switch between Trace waterfall and Cost waterfall, then select a span. Filtering preserves full-run totals and offsets. Changing session resets the phase; selection falls back to the first visible span. Empty runs and empty span lists render explanatory states.

```vue
<MarginAgentObservability :definition="definition" @select-span="({ runId, spanId }) => inspectSpan(runId, spanId)" />
```

## API reference

definition: Object, defaults to agent-observability.json. Its type is agent-observability and runs is an array of { id, title, status, context, durationMs, spans }. Each span has { id, name, phase, kind, startMs, durationMs, costUsd, tokens, detail, status }. Use unique run ids and unique span ids per run. Times are milliseconds; costUsd is incremental USD; tokens is an integer. Runs have positive durationMs. All numeric fields are finite and non-negative. Ordered, non-overlapping leaf spans partition the run duration. Empty arrays are supported. The select-span event emits { runId, spanId } on explicit span activation; automatic fallback selection emits nothing. There are no network requests or global shortcuts.

## Keyboard interactions

Tab / Shift+Tab follows session, phase, metric buttons, and span buttons in DOM order. Native select keyboard behavior applies (arrow keys and platform confirmation). Enter / Space activates buttons. Every metric and span button remains in the tab order; these are pressed buttons, not ARIA tabs.

## Accessibility

Controls have visible labels. Buttons expose aria-pressed. A polite role=status announces visible span count and selection. Status, duration, cost, and tokens appear as text; decorative bars are aria-hidden. Focus uses a 2px #6389ea outline with a 3px offset. No information depends on hover or color.

## Motion

Selection and bar transitions use var(--motion-duration). Under prefers-reduced-motion: reduce, transitions are disabled. There is no autoplay, polling, or animated counter.

## Responsive behavior

Below 860px the waterfall and details collapse into one column. Below 560px controls stack and metrics use two columns. Long labels wrap; bars keep their proportional full-run scale without horizontal scrolling.

## Notes for AI

Keep derived totals and the JSON fixture aligned. The reference run is 258 seconds and $0.74; time split rounds to 29%, 47%, and 24%. Cost waterfall bars accumulate all prior costs in original trace order, including hidden phases. Zero-cost spans retain a labeled row. Preserve the synthetic-demo notice and never imply these sessions are live telemetry.
