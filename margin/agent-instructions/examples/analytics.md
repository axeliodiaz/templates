# Analytics — agent instructions

## Preview / Code

Route: `/margin/examples/analytics` (canonical URL: `https://templates.axeldiaz.com/margin/examples/analytics`).
Felix route: `/felix/revenue-analytics`.
Render `.vitepress/theme/analytics-screens/RevenueAnalytics.vue` through `RevenueAnalyticsDoc.vue`. The preview uses `MarginExampleTabs` and `.vitepress/theme/analytics-screens/revenue-analytics.json`.

This page is the revenue overview example. `/margin/analytics` stays the field-service profitability workspace. `/margin/examples/reports` stays the reports composition.

## When to use

- Revenue, product, or marketing dashboards that combine key figures and charts.
- Overview pages where one date range refreshes figures, channel lines, breakdown, and products together.

## When not to use

- Live monitoring with many changing values.
- Field-service profitability — use `/margin/analytics`.

## Installation

```vue
import RevenueAnalytics from '../.vitepress/theme/analytics-screens/RevenueAnalytics.vue'
import '../.vitepress/theme/margin-revenue-analytics.css'

<RevenueAnalytics theme="margin" />
```

Mount inside Margin's scoped Bootstrap 6 token surface. Felix pages import `felix-revenue-analytics.css` and pass `theme="felix"`.

## Usage

```vue
<RevenueAnalytics
  theme="margin"
  workspace="Northline"
  :loading="loading"
  :empty="empty"
  @connect="connectStore"
  @export="downloadRange"
/>
```

## API reference

- `theme`: `margin` | `felix` (default `margin`).
- `workspace`: string (default `Northline`).
- `user`: `{ name, email? }`.
- `loading`: boolean — placeholders in the same cards as the figures and charts.
- `empty`: boolean — `No revenue yet` and `Connect store`.
- `range`: `7d` | `30d` | `90d`.
- Events: `navigate`, `connect`, `export`, `save`, `update:range`.

## Keyboard interactions

- `Tab` / `Shift+Tab` through sidebar, range, export, save, chart days, and the account menu.
- `Enter` / `Space` activate the focused control.
- `←` / `→` on a focused chart step the day readout.
- `Esc` closes the range, channel, account, or search layer.

## Accessibility

- Labelled region. The open sidebar item uses `aria-current="page"`.
- Deltas include a direction mark and favorable/unfavorable text. Refund-rate down is favorable.
- Charts expose a text readout. Focus rings stay visible. AA contrast in light and dark.

## Motion

- Product bars grow when the range changes. Loading placeholders shimmer. Chart hover reveals a day tooltip.
- `prefers-reduced-motion: reduce` makes bar width and shimmer instant. The tooltip still appears.

## Responsive behavior

- Container layout. Below 860px the sidebar stacks and key figures go two by two.
- At 375px, no horizontal overflow. Controls are at least 44px. Search text is 16px.

## Notes for AI

### Intelligent UI composition

Revenue analytics is a host-fed overview. The screen renders figures and emits range, export, and connect intents.

#### Minimal composition & defaults

- Default: `<RevenueAnalytics theme="margin" />` on /margin/examples/analytics.
- Do not rebuild the channel chart or breakdown in raw markup.
- Keep profitability analytics on /margin/analytics and /felix/analytics.

#### Streaming & local state preservation

- loading and empty replace the body while the header stays.
- Range, channel filter, and sidebar collapse are local until the host replaces the screen.

#### Sandboxed, host-gated actions

- connect, export, and save emit intents only.
- Documentation previews announce the result and do not download files.
