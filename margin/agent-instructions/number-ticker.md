# Number ticker — agent instructions

## Preview / Code

Route: `/margin/number-ticker` (canonical: `https://templates.axeldiaz.com/margin/number-ticker`).
Render `MarginNumberTicker.vue` from `.vitepress/theme/number-ticker/`, using `number-ticker.json` in that directory. The doc wraps its demo with `MarginExampleTabs` and `MarginGuidePreview`.

## When to use

- Make small changes in Relay Hoy queued reviews, open approvals and auto-worker slots legible.
- Pair exact counts with signed deltas and a reason for each snapshot.

## When not to use

- Avoid rapid feeds that cannot be read comfortably.
- Use a chart for history or trends; this API supports counts, not currency or percentages.

## Installation

```vue
import MarginNumberTicker from '../.vitepress/theme/number-ticker/MarginNumberTicker.vue'
import definition from '../.vitepress/theme/number-ticker/number-ticker.json'
import '../.vitepress/theme/margin-number-ticker.css'

<MarginNumberTicker :definition="definition" />
```

Use `data-tpl="margin"` on the HTML root. Supply Margin `--surface`, `--ink`, `--muted`, `--line`, `--soft` and `--motion-duration` tokens, including dark preview values.

## Usage

```vue
<MarginNumberTicker :definition="definition" @change="handleChange" />
```

Previous snapshot / Next snapshot navigate manually; Reset returns to the baseline. Boundaries disable their buttons. No timers, autoplay or network calls. Deltas compare against the preceding chronological snapshot, including during backwards navigation. The baseline shows “No change”. Zero is a real value.

## API reference

- `definition`: Object prop; defaults to the bundled fixture. Replacing it resets the index and clears the live announcement.
- `type`: `number-ticker`; listed in `NUMBER_TICKER_SCHEMA` in `margin-example-schemas.mjs`.
- `meta`: `eyebrow`, `title`, `subtitle` strings.
- `metrics[]`: unique `id`, `label`, `detail`, optional positive integer `capacity`.
- `snapshots[]`: unique `id`, `label`, `reason`, `values` keyed by every metric id. Empty arrays render “No snapshots available”.
- Counts must be finite nonnegative safe integers, no higher than capacity when provided. Validate at the data boundary; pass fresh objects for incoming data.
- `change`: `{ snapshotId, index, values }` after navigation only. The values payload is a copy; do not mutate the fixture.

## Keyboard interactions

- Tab / Shift+Tab moves through enabled native buttons in DOM order.
- Enter / Space activates Previous snapshot, Next snapshot or Reset.
- Cards are read-only and have no tab stop.

## Accessibility

- Rolling digits are `aria-hidden`; a stable accessible value includes capacity when present.
- One `role="status"`, `aria-live="polite"`, `aria-atomic="true"` region announces final counts, deltas and reason, without intermediate animation frames.
- Use signs and “No change”, not color alone, for direction.
- Focus ring: 2px `#6389ea` outline, 3px offset.

## Motion

- Changed digits roll with `var(--motion-duration)`; units align by place value.
- Under `prefers-reduced-motion: reduce`, transitions are disabled and values change instantly.
- No mount animation or interpolated counting.

## Responsive behavior

- Three columns on desktop; one column below 860px.
- Header and full-width buttons stack below 560px. Use short KPI counts and tabular numerals.

## Notes for AI

- Keep the JSON definition, NUMBER_TICKER_SCHEMA and rendered API aligned.
- Preserve Hoy, PR Auto-Pilot, General Tasks and worktrees vocabulary; label all data synthetic.
- Do not infer success from a positive delta or claim a live connection.
