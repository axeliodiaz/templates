# Usage meter — agent instructions

## Preview / Code

Route: `/margin/usage-meter`. Render `.vitepress/theme/usage-meter/MarginUsageMeter.vue` with `usage-meter.json` from the same folder. The dedicated component displays quota windows and a Run-window planner with deterministic, synthetic Relay state.

## When to use

- Show quota pressure before the user launches more work.
- Compare proposed batches with current headroom and explicit reset windows.

## When not to use

- Do not treat estimates as billing or provider enforcement.
- Do not mix units within a meter or show quota without an actionable next step.

## Installation

```vue
import MarginUsageMeter from '../.vitepress/theme/usage-meter/MarginUsageMeter.vue'
import definition from '../.vitepress/theme/usage-meter/usage-meter.json'
import '../.vitepress/theme/margin-usage-meter.css'

<MarginUsageMeter :definition="definition" />
```

Set `data-tpl="margin"` on the document root and load Margin tokens.

## Usage

Select a window, a Relay agent, and 1–8 runs. Use this plan emits intent without launching work. Simulate batch consumes local headroom across all windows. Both are disabled if any window would exceed its limit. Reset demo restores the supplied snapshot, first agent/window, and one run; it never resets provider quotas. No network or timers are used.

```vue
<MarginUsageMeter :definition="definition" @plan="reviewSchedule" @simulate="recordEstimate" @reset="onDemoReset" />
```

## API reference

- `definition` Object prop defaults to `usage-meter.json`; deep updates restore local state.
- `type`: `usage-meter`; `title`, `subtitle`: visible header copy.
- `windows[]`: unique `id`, `label`, `unit`, finite `used >= 0`, finite `limit > 0`, `reset` text, finite `warningAt` ratio in [0, 1].
- `agents[]`: unique `id`, `label`, `detail`, `costs` with a positive finite per-run value for every window id.
- `plan` / `simulate` emit `{ agentId, windowId, runs, windows: [{ id, used, projected, limit }] }`; values describe the pre-action snapshot and projection.
- `reset` emits no payload.
- Empty windows or agents render an empty state. Missing costs disable actions. Validate other malformed records before supplying them.

## Keyboard interactions

- Tab / Shift+Tab: move through window buttons, agent select, batch slider, enabled actions, and reset.
- Enter / Space: activate buttons. Window buttons use `aria-pressed`, not tab roles.
- Native select keys choose agents. Arrow keys adjust the slider; Home / End selects 1 / 8.

## Accessibility

- Expose `role="meter"`, an accessible window label, numeric bounds/current value, and unit-bearing value text.
- Write Healthy, Near limit, or Exhausted next to the meter; never rely on color alone.
- Use visible wrapping labels, native disabled actions, and a polite atomic status region for action results.
- Preserve the Margin focus ring: 2px `#6389ea` outline with a 3px offset.

## Motion

- Transitions use var(--motion-duration); disable them under prefers-reduced-motion: reduce.
- Update numbers immediately and avoid autoplay or pulsing.

## Responsive behavior

- Two columns on desktop collapse below 860px.
- Below 560px stack header, footer, and actions. Wrap rows without horizontal scrolling.

## Notes for AI

- Keep the component, JSON fixture, and `USAGE_METER_SCHEMA` aligned.
- Gate against every window, independently of the selected detail view.
- Clamp the visual meter to 100% but retain actual over-limit usage text.
- Healthy is below warningAt; Near limit starts at warningAt; Exhausted starts at used >= limit.
- Preserve Relay labels: Hoy, Maestro, Sessions, ClickUp, PR Auto-Pilot, General Tasks, and worktrees.
- Reset copy is a snapshot, not a countdown. Production consumers must refresh and revalidate provider quotas before scheduling.
