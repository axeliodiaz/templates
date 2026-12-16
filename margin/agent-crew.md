---
pageClass: margin-scoped-guide
---

<script setup>
import MarginCrewPage from '../.vitepress/theme/margin-examples/MarginCrewPage.vue'
</script>

# Agent crew

Examples module for watching a persistent multi-agent crew in the Margin design language. Cards show each agent's role, status, activity, context usage, tools, and latest handoff, with a read-only detail dialog on selection. Light and dark support follows the host template. All data, model names, controls, and amounts are synthetic.

<h2 id="preview-code" class="visually-hidden">Preview / Code</h2>

<MarginCrewPage />

Synthetic demo tree with read-only details. Use **Play run**, **Step**, and **Reset** to advance handoffs. No provider, billing, or steering adapter is connected.

## When to use

- Watching a persistent multi-agent hierarchy (lead, specialist agents, and nested tool workers) collaborate across handoffs
- Showing live status (`working`, `idle`, `paused`, `needs_you`, `done`, `failed`), current activity, context window utilization (`used / limit`), tool badges, and the most recent handoff on each agent card
- Letting operators inspect read-only per-agent details (task summary, model, elapsed running time, cost, input/output tokens, tools, and last handoff) without leaving the crew view
- Embedding a Margin-styled crew view (`theme="margin"`) whose palette follows the page's light and dark theme toggle

## When not to use

- Classifying incoming work and routing items into specialized queues or human escalation lanes — use [Agent Router](/margin/agent-router) instead
- Correlating phase timelines, run traces, token/cost totals, and event logs for a single execution — use [Agent orchestration](/margin/agent-orchestration) instead
- Delivering compact, ephemeral notifications about agent results — use [Agent toasts](/margin/agent-toasts) instead
- Performing live steering mutations (pause, resume, stop, approve, retry) out of the box — the bundled v1 detail dialog is read-only, and no backend, model provider, or billing service is connected in the demo

## Installation

Agent crew is part of the Margin docs examples (`.vitepress/theme/agent-crew/AgentCrew.vue`). It is not a standalone npm or CDN package, and there is no per-component install step.

To include it on a Margin guide page, render the component inside `MarginGuidePreview`:

```vue
<MarginGuidePreview label="Agent crew">
  <AgentCrew theme="margin" />
</MarginGuidePreview>
```

This docs page mounts `MarginCrewPage` (`.vitepress/theme/margin-examples/MarginCrewPage.vue`), which wraps `<AgentCrew theme="margin" />` inside `MarginExampleTabs` (**Preview** / **Code** / **Structure** tabs) so the crew follows the Margin page theme toggle directly. Synthetic project trees live in `.vitepress/theme/agent-crew/crew.json`. In the Margin docs nav, the page is listed under **Components & Examples → Components**.

## Usage

The **Preview** tab above runs a deterministic 12-step script (`Ship the onboarding fix`, 8 agents, 3 handoffs). Use **Play run** to advance automatically every `1400ms`, **Step** to walk one transition at a time, and **Reset** to return to the initial tree and replay the card entrance. Select any card to open its read-only detail dialog.

Pass your own authoritative project list, `v-model` active project id, handoff records, and optional `steer` adapter to drive the module from real state:

```vue
<AgentCrew
  v-model="activeProjectId"
  :projects="projects"
  :handoffs="handoffs"
  :steer="steer"
  theme="margin"
  title="Onboarding crew"
/>
```

- **Status states**: Each card accepts `working`, `idle`, `paused`, `needs_you`, `done`, or `failed`. The header summarizes `N working · N needs you · N agents`.
- **Context bar thresholds**: `contextLevel()` clamps `used / limit` to `0–1` and styles the progress bar as `work` (< 80%), `late` (≥ 80%), or `over` (≥ 95%). When `used` or `limit` is `null`, the metric formats as `n/a`.
- **Switching projects**: Changing `modelValue` closes any open detail dialog, clears selection, and replays card entrance. Built-in `Step` playback is scripted for the `onboarding` project; the `audit` and `migrate` sample projects render their initial trees unless updated by the consumer.

## API reference

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `projects` | `CrewProject[]` | `sampleProjects()` | List of projects, each with `id`, `name`, and a single `root: CrewAgent` hierarchy. Defaults to the synthetic projects in `crew.json`. |
| `modelValue` | `string` | `'onboarding'` | Active project `id` (`v-model`). Falls back to the first project when no match exists; changing it resets selection and replays entrance. |
| `handoffs` | `CrewHandoff[]` | `initialHandoffs()` | Handoff entries (`{ id, from, to, label? }`). Newly added handoff ids trigger connector pulses, target floor glow, and a polite live announcement. |
| `steer` | `(agent: CrewAgent, action: SteerAction, message?: string) => Promise<Ack>` | — | Optional steering adapter signature (`message`, `pause`, `resume`, `stop`, `approve`, `decline`, `retry`) returning `{ state: 'ack' \| 'error', message }`. The v1 dialog is read-only. |
| `theme` | `string` | `'inherit'` | Adds `.crew-<theme>` to the root section. Use `'margin'` on Margin pages for Margin radius and dark-mode surface mapping. |
| `title` | `string` | — | Optional subtitle rendered in the header and used as the root `<section aria-label>` (defaults to `'Agent crew simulation'`). |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:modelValue` | `[id: string]` | Emitted to support `v-model` project selection. |
| `select` | `[id: string \| null]` | Emitted when an agent card is selected or when the detail dialog closes (`null`). |
| `steer` | `[action: SteerAction, result: Ack]` | Emitted with the steering action and adapter acknowledgment. |

### Data shape

Single source of truth for the bundled demo is `.vitepress/theme/agent-crew/crew.json` (top-level `type`: `crew`). The **Structure** tab above shows the full file.

| Field | Role |
| --- | --- |
| `type` | Discriminator `crew`. |
| `projects` | Agent trees (`id`, `name`, and nested `root` agents with `model`, `hue`, `status`, `activity`, `context`, `tools`, `tokens`, `cost`, and `children`). |
| `handoffs` | Initial handoff edges (`id`, `from`, `to`, `label?`) between agent ids. |
| `stepCount` | Step count (`12`) for the scripted `onboarding` demo run. |

`validate()` in `.vitepress/theme/agent-crew/crew.model.ts` checks every tree before rendering, rejecting missing or duplicate agent ids, hierarchy cycles, unknown statuses or hues (`c1`–`c6`), and invalid `context`/`tools` shapes. Invalid trees display an inline status message (`.crew-error`) instead of a partial graph. Unknown numeric values remain `null` and format as `n/a`.

## Keyboard interactions

The crew canvas implements keyboard navigation across cards in flattened depth-first tree order (`normalize()`):

| Key | Action |
| --- | --- |
| `Tab` / `Shift+Tab` | Moves focus across the **Preview** / **Code** / **Structure** tabs, demo toolbar buttons (**Play run**, **Step**, **Reset**), the stage container (`tabindex="0"`), agent cards (`tabindex="0"`), and the dialog **Close details** button when open. |
| `ArrowRight` / `ArrowDown` | Moves selection and focus to the next agent card in tree order, wrapping from the last card back to the root. |
| `ArrowLeft` / `ArrowUp` | Moves selection and focus to the previous agent card in tree order, wrapping from the root to the last card. |
| `Home` / `End` | Moves selection and focus to the root card (`Lead`) or the last card in tree order. |
| `Enter` / `Space` | Selects the focused agent card and opens its read-only detail dialog. |
| `Escape` | Closes the open detail dialog, clears selection, and restores focus to the previously focused card. |

## Accessibility

- The root container is `<section role="tree">` with `aria-label` set from `title` or `'Agent crew simulation'`.
- Each agent card is `<article role="treeitem" tabindex="0">` with `:aria-selected` reflecting the active selection. Decorative floor glow layers and SVG connector paths are marked `aria-hidden="true"`.
- Header counts (`.crew__counts`) use `aria-live="polite"`. Step updates, resets, and handoffs are batched into a visually hidden `.crew-live` region (`aria-live="polite"`) on a 2-second buffer so rapid playback stays intelligible.
- Selecting a card opens a non-modal `<aside role="dialog" aria-modal="false">` labeled `"<agent name> details"` with an explicit `Close details` button; closing returns focus to the triggering card.
- Validation failures render inside `<div class="crew-error" role="status">`.
- Status is never communicated by color alone: pills pair an icon with text (`Working`, `Idle`, `Paused`, `Needs you`, `Done`, `Failed`), and context bars pair bar fill with `used / limit` numbers.
- Focus rings inside `.crew` use `3px solid var(--crew-accent)` with `2px` offset; under `forced-colors: active`, selected/dialog cards and focused controls use `2px solid Highlight`.
- Contrast pairs across all 22 template adapters (including Margin light and dark) are audited by `npm run test:agent-crew-contrast` (`.vitepress/theme/agent-crew/verificacion/contraste.py`).

## Motion

Motion is powered by `motion` (`crew.motion.ts`) and CSS keyframes in `crew.css`:

- **Entrance** (`playEntrance`) — on mount, project switch, or **Reset**, cards spring in (`opacity: 0 → 1`, `y: 10px → 0`, `scale: 0.98 → 1`, stiffness `300`, damping `30`, mass `1`) with `40ms` stagger, followed by SVG connector lines drawing in via `strokeDashoffset` over `0.5s` (`cubic-bezier(0.16, 1, 0.3, 1)`) with `30ms` stagger.
- **Handoff pulse** (`pulseHandoff`) — each new handoff resolves its shortest ancestor path (`handoffPath()`) and animates a single `14px` dash along each traversed wire over `1.2s` linear while marking the wire active.
- **Target floor glow** (`floorGlow`) — selecting a card or receiving a handoff enables `.crew-floor-on` and gently pulses card opacity (`1 → 0.92 → 1` over `0.8s` ease-out).
- **Working indicator** — cards in the `working` status spin their status icon (`crew-spin`, `1s` linear infinite).
- **Playback and clock** — **Play run** advances one step every `1400ms` and stops on the final step; when any agent is `working`, a `1000ms` client-only interval updates elapsed duration (timers are skipped during SSR).
- **Reduced motion** — when `prefers-reduced-motion: reduce` matches, `reducedNow()` skips entrance, pulse, and glow animations (still applying `.crew-wire-active` and `.crew-floor-on` state classes immediately), and CSS disables transitions, animations, and the working spinner.

## Responsive behavior

- The `.crew` root declares `container-type: inline-size` and tracks stage width with a `ResizeObserver`.
- **Wide containers (≥ 1008px)**: Cards render at native scale (`scale = 1`, `CARD_W = 300px`, `LEAF_W = 272px`, `ROW_GAP = 54px`) in the positioned branching tree layout connected by rounded SVG elbow wires.
- **Desktop docs columns (520px – 1007px)**: The positioned branching tree (`Lead` on top, branch columns side by side, leaf cards stacked under their parents with SVG elbow wires) stays active and scales proportionally (`transform: scale(stageWidth / layout.width)`) to fit the available column with zero horizontal overflow, while the detail dialog stays unscaled for readability.
- **Phone / compact containers (< 520px)**: Below `520px` (and at `@container (max-width: 520px)`), SVG wires hide, cards stack vertically at full width with indentation by depth, and the detail dialog renders inline in document flow.
- **Margin docs shell**: On desktop viewports (including `1440px` and `1920px`), the left Margin sidebar and right **On this page** outline remain visible and frame the centered docs column while the embedded preview renders the scaled branching tree with zero horizontal overflow. On mobile viewports (`< 960px`, tested at `390px`), the left sidebar collapses into the standard Margin `VPLocalNav` **Menu** drawer and the crew switches to the compact vertical list.

## Notes for AI

Give your coding assistant this summary instead of screenshots.

### Goal

Replicate **Agent crew** on `templates.axeldiaz.com/margin/agent-crew` using Margin tokens and `<AgentCrew theme="margin" />` (wrapped in `MarginExampleTabs` via `MarginCrewPage` on this page, or inside `MarginGuidePreview` on a Margin guide page).

### Markup

```vue
<AgentCrew theme="margin" />
```

Inside a Margin guide preview shell:

```vue
<MarginGuidePreview label="Agent crew">
  <AgentCrew theme="margin" />
</MarginGuidePreview>
```

With custom data:

```vue
<AgentCrew v-model="active" :projects="projects" :handoffs="handoffs" :steer="steer" theme="margin" />
```

### Tokens

| Token | Light (`html[data-tpl="margin"]`) | Dark (`html[data-tpl="margin"].tpl-dark`) |
| --- | --- | --- |
| Accent (`--crew-accent`) | `#6389ea` | `#a8b1ff` |
| Surface (`--crew-bg` / `--crew-card`) | `#f5f5f7` / `#f5f5f7` | `#1b1b1f` / `#252529` |
| Text / Muted / Line | `#22252b` / `#676e7b` / `#e0e3e9` | `#e8e8ed` / `#b0b4c0` / `#3b3b42` |
| Warn / Danger | `#936022` / `#a03808` | `#f5c57a` / `#ffb899` |
| Radius (`--crew-radius` / `--crew-radius-md`) | `12px` / `10px` | `12px` / `10px` |

### Behavior

- Demo data lives in `.vitepress/theme/agent-crew/crew.json` (`type: "crew"`).
- `validate()` rejects duplicate agent ids and hierarchy cycles; unknown numeric fields (`model`, `cost`, `tokens`, `context`, `endedAt`) stay `null` and format as `n/a`.
- The v1 detail dialog is read-only — do not wire steering mutations unless the consumer passes a real `steer` adapter.
- Respect `prefers-reduced-motion: reduce` (skip entrance/pulse/glow animations and stop the working spinner).
- Keep `role="tree"`, `role="treeitem"`, `role="dialog"` (`aria-modal="false"`), keyboard arrow/Home/End/Enter/Escape handling, and `.crew-live` polite announcements intact.
- Do not import global Bootstrap CSS onto the VitePress shell.

### Sidebar

Listed under **Components & Examples → Components** in the Margin docs nav.

Canonical URL: `https://templates.axeldiaz.com/margin/agent-crew`

[Return to Margin](/margin) · [Module contract, scope and theme inventory](/agent-crew)
