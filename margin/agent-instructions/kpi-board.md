# KPI board — agent instructions

## Preview / Code

Route: `/margin/kpi-board` (canonical URL: `https://templates.axeldiaz.com/margin/kpi-board`).
Render `.vitepress/theme/kpi-board/MarginKpiBoard.vue` with `.vitepress/theme/kpi-board/kpi-board.json`. The preview uses `MarginExampleTabs` for Preview, Code, and Structure, with `KPI_BOARD_SCHEMA` from `margin-example-schemas.mjs`.

## When to use

- The top of a dashboard: a few headline numbers with their trend, one chart that compares this period with the last, and one product or plan in focus.
- Sales, growth, and usage overviews of a SaaS or AI product, placed above a table or list.
- When the charts belong together — same range, same filter grammar — and should react as one surface.

## When not to use

- One metric in depth — use `/margin/graphs/kpi` or `/margin/patterns/profit-bridge`.
- Parts of a whole (shares, funnels, rankings) — the board only draws trends over time.
- Static reports built for printing or PDF export — this block is built for pointing, scrubbing, and switching.

## Anatomy

1. Header bar: optional dashboard heading on the left and the shared date range combobox picker on the right.
2. Three trend stat cards: series-sum headline total, directional percentage badge (`lowerIsBetter` aware), sparkline with gradient fill, x-axis edge labels, and hover/keyboard value tag.
3. Period-comparison overview card: 4-column card with optional segment combobox filter, subtle horizontal gridlines, solid current-period area line, dashed previous-period line, and dual-series comparison tooltip.
4. Focus card: 32×32 icon tile, product title/subtitle, `Set up` button, unit-pluralized metric (`unitOne`), interactive sparkline with polite status announcement, previous/current legend, and bottom action button.

## Installation

```vue
import MarginKpiBoard from '../.vitepress/theme/kpi-board/MarginKpiBoard.vue'
import definition from '../.vitepress/theme/kpi-board/kpi-board.json'
import '../.vitepress/theme/margin-kpi-board.css'

<MarginKpiBoard
  :data="definition.data"
  :ranges="definition.ranges"
  :segments="definition.segments"
  :title="definition.title"
  :setup="definition.setup"
  :action="definition.action"
/>
```

Mount inside Margin's scoped Bootstrap 6 token surface (`html[data-tpl='margin']` with `.lab.b2-bs6.b2-margin` and `.lab-dark` for dark mode).

## Usage

```vue
<MarginKpiBoard
  v-model:range="range"
  v-model:segment="segment"
  :data="boardData"
  :ranges="ranges"
  :segments="segments"
  title="Dashboard"
  compare-label="vs. last period"
  current-label="This period"
  previous-label="Last period"
  :setup="{ label: 'Set up' }"
  :action="{ label: 'See full analytics' }"
  @range-change="onRangeChange"
  @segment-change="onSegmentChange"
  @setup="openSetup"
  @action="openAnalytics"
/>
```

## API reference

- `data`: `Record<string, KpiBoardData>` — one dataset per range id (`{ dates, stats, overview, focus }`).
- `ranges`: `{ id: string; label: string }[]` — options of the date range combobox.
- `range` / `defaultRange` / `@range-change`: controlled or uncontrolled range selection.
- `segments` / `segment` / `defaultSegment` / `@segment-change`: optional overview-only filter; hidden when omitted or empty.
- `compareLabel`: `string` (default `"vs. last period"`).
- `currentLabel`: `string` (default `"This period"`).
- `previousLabel`: `string` (default `"Last period"`).
- `formatMoney`: `(value: number) => string` (default `$1,234.00`).
- `title`: `string` — top-left heading above the cards.
- `#icon` slot: custom icon in the focus card tile.
- `setup` / `@setup`: compact top-right button in the focus card.
- `action` / `@action`: bottom full-width button in the focus card.
- `className`: extra class on `.ui-kbc`.

## Keyboard interactions

- `Tab` / `Shift+Tab`: moves through pickers, charts, setup button, and bottom action.
- `Enter`, `Space`, or `↓` on a picker: opens its listbox menu.
- `↑`, `↓`, `Home`, or `End` inside an open menu: moves highlight; `Enter` chooses; `Esc` closes without changing.
- `←`, `→`, `Home`, or `End` on a chart: steps through points and reveals that day's tag, comparison tooltip, or focus status line; `Esc` clears.

## Accessibility

- Headline figures render as text with `tabular-nums`; each chart is a focusable `role="group"` announcing active values in a polite `role="status"` region.
- Pickers implement WAI-ARIA `combobox` + `listbox` with `aria-expanded`, `aria-activedescendant`, and `aria-selected`.
- Percentage change badges pair directional arrows, screen-reader descriptions, and good/bad polarity (`lowerIsBetter`).
- All light and dark pairs meet WCAG AA (≥ 4.5:1); focus uses a 2px `#6389ea` outline; mobile/coarse controls enforce ≥ 44px touch targets.

## Motion

- Cards stagger-rise on first view and lines draw left-to-right.
- Range switching rolls every number and smoothly glides every line, including across differing point counts (7 days, 30 days, 13 weeks).
- Segment switching rolls and glides only the overview card while all other cards remain still.
- `prefers-reduced-motion: reduce` switches everything immediately without movement.

## Responsive behavior

- Container-query driven (`container-type: inline-size` on `.ui-kbc`), following its container width rather than the viewport.
- Above `820px`: 3 small cards over a 4-column overview and 2-column focus card.
- At or below `820px`: overview and focus cards span all 6 columns each.
- At or below `600px`: all cards stack into 1 column with an `8px` gap.
- Dark mode switches automatically under `.lab-dark`, `.dark`, or `[data-theme="dark"]`.

## Notes for AI

- Series may have different numbers of points per range (7 days, 30 days, 13 weeks) — lines resample and glide smoothly between them.
- A stat's headline value is the sum of its valid numeric series; `previous` drives the percent change badge.
- Non-numeric points count as `0` in totals and leave a gap in the line; a `previous` total of `0` omits the change badge instead of showing `+0%`.
- `focus.unitOne` sets the singular word when count equals `1` (otherwise trailing `s` is trimmed); long labels truncate with ellipsis and expose full text via `title`, while numbers are never truncated.
- Preserve `/margin/kpi-board`, `.ui-kbc` / `.ui-statc` / `.ui-trc` scoped styles, and `KPI_BOARD_SCHEMA` in `margin-example-schemas.mjs`.
