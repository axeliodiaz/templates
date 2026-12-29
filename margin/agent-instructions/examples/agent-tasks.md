# Agent tasks — agent instructions

## Preview / Code

Route: `/margin/examples/agent-tasks` (canonical URL: `https://templates.axeldiaz.com/margin/examples/agent-tasks`).
Render `.vitepress/theme/agent-screens/AgentTasksScreen.vue` with `.vitepress/theme/agent-screens/agent-tasks.json`.

## When to use

- Showing work as tasks and projects.
- Seeing where a task is, what it made, and whether it needs you.

## When not to use

- Watching traces; use agent orchestration.
- Answering inbox items in place.

## Installation

```vue
import AgentTasksScreen from '../.vitepress/theme/agent-screens/AgentTasksScreen.vue'
import '../.vitepress/theme/margin-agent-screens.css'

<AgentTasksScreen :definition="definition" theme="margin" />
```

## Usage

```vue
<AgentTasksScreen :definition="definition" theme="margin" @navigate="onNavigate" />
```

## API reference

- `definition`: projects, tasks, artifacts, owner.
- Events: `select`, `create`, `open-inbox`, `open-artifact`, `navigate`.

## Keyboard interactions

- `J` / `K` move rows; tree arrows, Home, and End move groups and rows.
- `C` or `N` starts a new task; Enter creates it; Esc closes the line.
- Left / Right switch Active / Done.

## Accessibility

- The list is a tree with group heads and task rows.
- Each row is named with title, status, Needs you, steps, artifacts, and time.

## Motion

- A new task grows in; the new-task line drops in; chevrons turn.
- Reduced motion skips the glide.

## Responsive behavior

- Rows keep a fixed height on wide containers and wrap to two lines when narrow.
- 375px: no horizontal overflow; 44px targets.

## Notes for AI

### Intelligent UI composition

Agent Tasks shows work as projects and tasks. The screen follows a stable tasks array and emits select, create, inbox, and artifact intents.

#### Minimal composition & defaults

- Default: `<AgentTasksScreen :definition="definition" theme="margin" />`.
- Keep project order, step rings, and Needs you counts derived from the fixture.
- Keep `/margin/examples/agent-tasks` aligned with `agent-tasks.json`.

#### Streaming & local state preservation

- Hosts may update statusText, steps, history, and updatedAt while the selected task stays open.
- Folded groups and Active / Done stay local until the definition is replaced.
- A new task lists at the top of its project in planning state.

#### Sandboxed, host-gated actions

- `open-inbox` carries the task id and ask id; the decision itself happens in the host inbox.
- `open-artifact` opens a panel tab; the host owns persistence.
- `navigate` may carry Inbox, Agents, or sidebar labels.
