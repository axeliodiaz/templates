# Agent steering — agent instructions

## Preview / Code

Route: `/margin/agent-steering`

Render `.vitepress/theme/agent-steering/MarginAgentSteering.vue` using `.vitepress/theme/agent-steering/agent-steering.json`. `MarginAgentSteeringDoc.vue` owns MarginExampleTabs; MarginAgentSteeringDemo.vue supplies the themed preview.

## When to use

Pause, resume, or redirect an active Relay run while keeping its checkpoint, worktree, and session visible. Use it for supervised PR Auto-Pilot work and long-running Maestro sessions.

## When not to use

Use settings for persistent configuration and a queue for work that has not started. This preview does not execute commands, cancel a process, or acknowledge a backend pause.

## Installation

Import the Vue component, JSON fixture, and scoped CSS. Mount inside a Margin token surface with html[data-tpl="margin"].

```vue
import MarginAgentSteering from '../.vitepress/theme/agent-steering/MarginAgentSteering.vue'
import definition from '../.vitepress/theme/agent-steering/agent-steering.json'
import '../.vitepress/theme/margin-agent-steering.css'

<MarginAgentSteering :definition="definition" />
```

## Usage

Switch from Observe to Guide, choose a suggestion or write an instruction, then Apply guidance. Pause run holds new steps at the saved checkpoint; Resume run continues. Guidance changes only the next action and never resumes a paused run. Reset preview restores the fixture. Replacing or mutating definition resets local state.

```vue
<MarginAgentSteering
  :definition="definition"
  :shortcuts="true"
  @pause="handlePause"
  @resume="handleResume"
  @steer="handleSteer"
/>
```

## API reference

definition (Object) defaults to agent-steering.json; theme (String) defaults to margin and sets data-theme; shortcuts (Boolean) defaults to true. The component owns local preview state. Connect emitted intents to an application adapter that handles acknowledgements and failures before using these controls on a live run.

- `definition.type`: agent-steering discriminator.
- `definition.meta`: eyebrow, title, subtitle header strings.
- `definition.run`: id, title, agent, queue, repository, worktree, status (running | paused), elapsed, checkpoint, currentAction, nextAction, context (string[]).
- `definition.suggestions`: Array of { id, label, instruction }; instructions must be nonempty and at most 600 characters.
- `definition.history`: Initial ordered { id, title, detail } checkpoint records; IDs must be unique.
- `pause / resume`: { runId, checkpoint, status, nextAction, context }; emitted after the local transition.
- `steer`: Same payload plus instruction, a trimmed nonempty string of at most 600 characters. status is preserved.

## Keyboard interactions

Tab / Shift+Tab moves through native buttons and the textarea. Enter / Space activates buttons. Cmd/Ctrl+Enter applies valid guidance only within this component in Guide mode. Escape clears a nonempty draft without changing the next action. Set shortcuts=false to disable both custom shortcuts. Composition and repeated key events are ignored.

## Accessibility

Native buttons expose Observe / Guide selection through aria-pressed. The textarea has a visible label and a 600-character limit; whitespace-only drafts cannot be applied. A polite, atomic status region announces transitions. Running and Paused use text as well as color. Focus stays on the initiating control, with a 2px #6389ea outline and 3px offset.

## Motion

State transitions use var(--motion-duration). Under prefers-reduced-motion: reduce, transitions are disabled. There are no timers, autoplay, or animated progress claims.

## Responsive behavior

A two-column workspace and context rail collapse below 860px. Below 560px the header and footer stack; controls wrap and the primary actions fill the available width. Long instructions and worktree names wrap without horizontal scrolling.

## Notes for AI

Keep fixture, schema, and emitted payloads aligned. Preserve runId, checkpoint, and context when steering. Guidance is trimmed, limited to 600 characters, and appended to local history. Never treat a preview state change as a backend acknowledgement. All Relay, Hoy, Maestro, PR Auto-Pilot, ClickUp, and worktree data is synthetic. Do not mutate the input definition or send commands from this example.
