# Agents — agent instructions

## Preview / Code

Route: `/margin/examples/agents` (canonical URL: `https://templates.axeldiaz.com/margin/examples/agents`).
Render `.vitepress/theme/agent-screens/AgentsScreen.vue` with `.vitepress/theme/agent-screens/agents.json`.

## When to use

- Showing every agent you run — who it is, what it does, and what it is doing right now.
- Pausing an agent, messaging it, or checking what it may use.
- Adding a new agent to the team.

## When not to use

- The tasks the agents work on; use `/margin/examples/agent-tasks`.
- Spend across all agents over time.

## Installation

```vue
import AgentsScreen from '../.vitepress/theme/agent-screens/AgentsScreen.vue'
import '../.vitepress/theme/margin-agent-screens.css'

<AgentsScreen :definition="definition" theme="margin" />
```

## Usage

```vue
<AgentsScreen :definition="definition" theme="margin" @navigate="onNavigate" />
```

## API reference

- `definition`: workspace, owner, agents, models, colors.
- `theme`: `margin` | `felix`.
- `loading` / `empty`: skeleton or first-run state.
- Events: `navigate`, `pause`, `message`, `create`, `select`.

## Keyboard interactions

- `J` / `K` or arrows move between agents; `Enter` opens the detail panel.
- Left / Right move status tabs and Grid / List.
- `Esc` closes New agent; Meta+Enter creates it.

## Accessibility

- Each agent is a button named with name, role, and current work.
- A polite live region reports working, idle, and paused counts.
- Status is written in text, not color alone.

## Motion

- Working marks twinkle; the status dot breathes; a new card lands out of a blur; runs bars grow.
- `prefers-reduced-motion: reduce` makes those changes instant.

## Responsive behavior

- Container layout: cards in two columns, one on narrow containers; detail stacks below.
- 375px: no horizontal overflow; 44px targets; 16px inputs.

## Notes for AI

### Intelligent UI composition

Agents is a host-controlled team roster: the screen renders cards and a detail panel, then emits pause, message, create, and navigate intents.

#### Minimal composition & defaults

- Default: `<AgentsScreen :definition="definition" theme="margin" />` on the Margin surface.
- Reuse the shared chrome, pixel mark, and runs chart instead of rebuilding the roster.
- Keep `/margin/examples/agents` aligned with `agents.json` and the Tasks / Skills sibling screens.

#### Streaming & local state preservation

- Hosts may patch agent status, doing text, and daily runs while the open agent stays selected.
- Replacing the definition resets view, tab, and the New agent draft.
- Keep the open agent id stable across live status updates.

#### Sandboxed, host-gated actions

- `pause`, `message`, and `create` emit intents only; the host persists them.
- `navigate` carries Skills, Permissions, or Thread labels.
- Documentation previews never call a network.
