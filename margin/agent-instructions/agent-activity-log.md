# Agent Activity Log — agent instructions

## Preview / Code

Route: `/margin/agent-activity-log`

Render the Margin **Agent Activity Log** examples from `.vitepress/theme/agent-activity-log/agent-activity-log.json` and companion fixtures using `MarginAgentActivityLog.vue`.

## When to use

- Show everything an agent did on a run in plain sentences with chips for files, tools, threads, and PRs.
- Runs where sub-agents branch on their own lanes and merge back on the main line.
- In-log questions with Approve and Not now, plus message quotes.

## When not to use

- Do not use for checkpoint rewind — use Agent checkpoints.
- Do not use for orchestration trees — use Agent Tree.
- Do not use for duration timelines — use Trace Waterfall.

## Installation

```vue
import MarginAgentActivityLog from '../.vitepress/theme/agent-activity-log/MarginAgentActivityLog.vue'
import '../.vitepress/theme/margin-agent-activity-log.css'

<MarginAgentActivityLog :entries="entries" :agents="agents" task="…" />
```

## Usage

```vue
<MarginAgentActivityLog
  :entries="entries"
  :agents="agents"
  @answer="(entry, choice) => applyAnswer(entry.id, choice)"
/>
```

## API reference

- `entries[]`: append-only ordered log rows with kinds read|edit|tool|message|test|ask|done|error; `thread` forks a lane; `merges` on a main row joins threads; `status` running|done|failed (default done).
- `agents[]`: id, name, optional color and person flag for mark styling.
- `@answer`: `(entry, "approved" | "denied")` — omitted listener hides question buttons.
- CSS variables `--aal-link`, `--aal-head`, `--aal-max` on the root card.

## Keyboard interactions

- Tab to the log region, then through chip links and answer buttons.
- Arrow up/down scroll when the card is focused.
- Enter/Space activates links and answer buttons.

## Accessibility

- Labelled focusable region; visually hidden kind prefix per row; `time datetime`; polite live region for Working / step count; rail is decorative.

## Motion

- New entry blur-in; new rail segment draw; running shimmer; reduced motion disables animation.

## Responsive behavior

- Internal scroll with fade past max height; narrow layout stacks task and moves time below the sentence; 44px touch targets.

## Notes for AI

### Intelligent UI composition

The log is append-only narrative — hosts stream entries in arrival order and own side effects for tool calls, edits, and approvals.

#### Minimal composition & defaults

- Token-efficient default: `<MarginAgentActivityLog :entries="entries" :agents="agents" />` on the Margin token surface with `title` defaulting to "Activity".
- Do not rebuild rails, lane forks, or Approve / Not now controls in raw HTML; extend via props and the `@answer` event.
- Keep `/margin/agent-activity-log`, `AGENT_ACTIVITY_LOG_SCHEMA`, fixture shape, and doc copy aligned.
- Use Relay vocabulary and synthetic session metadata in fixtures; never embed credentials or private thread contents.

#### Streaming & local state preservation

- Append entries in chronological order only — never reorder; `thread` and `merges` derive fork and merge lanes.
- Partial lists render immediately; an empty `entries[]` shows the `empty` copy.
- Preserve scroll position when the reader scrolled up; otherwise follow new rows unless `userPinnedScroll` is set by the host.
- Questions (`kind: ask`) without an `@answer` listener render without buttons; set `answer` on the entry after the host records a choice.

#### Sandboxed, host-gated actions

- `@answer` emits `(entry, "approved" | "denied")` — the component does not call tools, send messages, or persist approvals.
- Chip `href` values open in a new tab; the host must validate destinations before emitting links in entries.
- Running rows (`status: "running"`) are presentational until the host marks them `done` or `failed`.
- Do not treat Approve in the preview as publish authorization; enforce gates server-side.
