# Agent analytics — agent instructions

## Preview / Code

Route: `/margin/examples/agent-analytics` (canonical URL: `https://templates.axeldiaz.com/margin/examples/agent-analytics`).
Felix route: `/felix/agent-analytics`.
Render `.vitepress/theme/analytics-screens/AgentAnalytics.vue` through `AgentAnalyticsDoc.vue`. The preview uses `MarginExampleTabs` and `.vitepress/theme/analytics-screens/agent-analytics.json`.

## When to use

- Showing which models a project's agents use, how much, and how well.
- An analytics page with a project switch, key numbers, a multi-line chart, and a table that belong together.

## When not to use

- Spend by provider inside a chat.
- One agent's tool calls — use a run inspector instead.

## Installation

```vue
import AgentAnalytics from '../.vitepress/theme/analytics-screens/AgentAnalytics.vue'
import '../.vitepress/theme/margin-agent-analytics.css'

<AgentAnalytics theme="margin" />
```

Felix pages import `felix-agent-analytics.css` and pass `theme="felix"`.

## Usage

```vue
<AgentAnalytics
  theme="margin"
  project="Support Copilot"
  :loading="loading"
  :empty="empty"
  @export="downloadRange"
/>
```

## API reference

- `theme`: `margin` | `felix`.
- `project`: string. `projects`: `{ name, sub? }[]`.
- `loading`: boolean. `empty`: boolean — dashes and `No runs yet`.
- Events: `tab`, `export`, `project`, `navigate`.

## Keyboard interactions

- `←` / `→` move between tabs and between periods.
- `Tab` reaches legend model buttons, then table rows.
- `↑` / `↓` move from row to row.
- `Enter` on a row shows just that model; again shows all. On a legend item, shows or hides its line.
- `←` / `→` on the chart step the day readout.

## Accessibility

- Each row is named with the model, maker, and its numbers.
- Legend items are toggle buttons with `aria-pressed`.
- The chart is focusable and reads the day while stepping.
- Focus rings show for keyboard users. Hidden series stay named in the legend.

## Motion

- Pointing at a row or legend item fades the other lines.
- Share bars grow when the period changes.
- Reduced motion makes fades and bar growth instant. Every value stays visible.

## Responsive behavior

- Key numbers go two by two on narrower containers.
- The table drops success and last used, then cost on the narrowest width.
- At 375px, no horizontal overflow. Controls are at least 44px. Date inputs are 16px.

## Notes for AI

### Intelligent UI composition

Agent analytics shows model usage for one project. The screen owns legend and row isolation; the host owns export and navigation.

#### Minimal composition & defaults

- Default: `<AgentAnalytics theme="margin" project="Support Copilot" />` on /margin/examples/agent-analytics.
- Keep tabs, period, chart, and table together.

#### Streaming & local state preservation

- Period and project changes rescale the sample.
- Hidden legend lines and an isolated row stay until the operator clears them.

#### Sandboxed, host-gated actions

- export emits the current range only.
- Preview toasts do not download files or open other product pages.
