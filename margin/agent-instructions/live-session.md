# Live session — agent instructions

## Preview / Code

Route: `/margin/live-session` (canonical URL: `https://templates.axeldiaz.com/margin/live-session`).
Render `.vitepress/theme/live-session/MarginLiveSession.vue` with `.vitepress/theme/live-session/live-session.json`. The preview uses `MarginExampleTabs` for Preview, Code, and Structure, with `LIVE_SESSION_SCHEMA` from `margin-example-schemas.mjs`.

## When to use

- The working view of a multi-agent product: operators message the team, watch the plan advance, and monitor shared context fill on one screen.
- Human-in-the-loop runs where agents ask questions mid-flight and answers land in the same stream.
- Showing ownership of plan steps — focus an agent tab to highlight their messages and steps.

## When not to use

- Deep inspection of a finished run; use `/margin/agent-observability` or a dedicated run inspector.
- Single-agent chat; use `/margin/ai-answer` or a lightweight composer.

## Installation

```vue
import MarginLiveSession from '../.vitepress/theme/live-session/MarginLiveSession.vue'
import '../.vitepress/theme/margin-live-session.css'

<MarginLiveSession
  :agents="agents"
  :messages="messages"
  task="Launch the new pricing page"
  :steps="steps"
  :context="context"
  live
  @send="onSend"
/>
```

Mount inside Margin's scoped Bootstrap 6 token surface (`html[data-tpl='margin']` with `.lab.b2-bs6.b2-margin`).

## Usage

```vue
<MarginLiveSession
  :agents="session.agents"
  :messages="session.messages"
  :task="session.task"
  :steps="session.steps"
  :status="session.status"
  :context="session.context"
  :live="session.live"
  v-model:focus-agent="focusedAgent"
  :max-height="560"
  @send="({ text, to, replyTo }) => postMessage(text, to, replyTo)"
  @pause="pausePlan"
  @resume="resumePlan"
/>
```

Pass `agents`, `messages`, `task`, and `steps`. Optional `context` renders token segments under the plan. Set `live` so the stream follows new messages. Wire `@send`, `@pause`, and `@resume` to the session host.

## API reference

- `agents`: `StreamAgent[]` — `{ id, name, model?, avatar? }`; reserved id `you` for the operator.
- `messages`: `StreamMessage[]` — `{ id, from, to, kind, text, at?, replyTo?, attachments?, details? }` with kinds `message`, `handoff`, `question`.
- `task`: string — accessible region label.
- `steps`: `SessionStep[]` — `{ id, title, agent, status?, duration?, startedAt? }` where `agent` is an agent id or `you`.
- `status`: `running` | `paused` | `done` (default `running`).
- `startedAt`: number | Date — session start timestamp.
- `context`: optional `{ parts: { id, label, tokens }[], limit, model? }`.
- `live`: boolean — follow new messages and show live badge.
- `focusAgent` / `v-model:focusAgent`: string | null — narrow stream and plan.
- `focusAgentChange`: emits agent id or null.
- `send`: emits `{ text, to, replyTo? }`.
- `pause` / `resume`: plan control events.
- `maxHeight`: number (default `560`).
- `className`: extra root class on `.ui-lss`.

## Keyboard interactions

- `Tab` / `Shift+Tab`: agent tabs, messages, composer, context — visible focus rings.
- `←` / `→` on tabs; `Home` / `End` jump to ends.
- `↑` / `↓` between messages; `Enter` toggles details; `Esc` clears details and agent focus.
- `@` in composer opens mention picker — `↑`/`↓` + `Enter` to pick.
- `Enter` sends; `Shift+Enter` newline.

## Accessibility

- Labelled region named after `task`.
- Plan is an ordered list; active step uses `aria-current="step"` with polite elapsed time.
- Message accessible names include author, recipient, kind, and time; tags are textual.
- WCAG AA contrast in light and dark; 44px touch targets and 16px composer on mobile.

## Motion

- Message entrance, active step timer, step completion check-off, focus-agent fades, context bar width transitions, typing indicator.
- Preview autoplays once when visible unless `prefers-reduced-motion: reduce` (instant updates, no autoplay).

## Responsive behavior

- Container ≥ `860px`: stream height matches plan + context; messages scroll; composer pinned.
- Below `860px`: plan and context under stream using `maxHeight`.
- `375px`: no horizontal overflow; touch and input sizing per Margin mobile rules.

## Notes for AI

### Intelligent UI composition

Live session surfaces team chatter, a shared plan, and context fill in one host-controlled view — the component renders state and emits intents only.

#### Minimal composition & defaults

- Token-efficient default: `<MarginLiveSession :agents="agents" :messages="messages" :task="task" :steps="steps" />` on the Margin token surface with optional `context` and `live`.
- Do not rebuild agent tabs, message labels, plan steps, or the context bar in raw markup; extend via props and events.
- Keep `/margin/live-session`, `LIVE_SESSION_SCHEMA`, fixture shape, and doc copy aligned.
- Use synthetic Relay session copy in fixtures; never embed credentials or private attachments.

#### Streaming & local state preservation

- Hosts may append `messages[]`, patch `steps[]` status, and update `context.parts[].tokens` while `live` scrolls the stream; empty arrays render the shell with an idle composer.
- Replacing the entire props object resets focus-agent narrowing and expanded message details (same as remounting).
- While arrays are stable between host updates, preserve: `focusAgent` / internal tab focus, expanded message id, composer draft, and follow-live scroll preference until the host clears them.
- Demo **Replay** resets scripted fixtures locally and emits no host events.

#### Sandboxed, host-gated actions

- `@send` emits `{ text, to, replyTo? }` only — no routing, persistence, or tool execution inside the component.
- `@pause` / `@resume` reflect plan status; the host owns orchestration, queues, and cancellation.
- `@focusAgentChange` / `v-model:focusAgent` narrow the stream and plan for inspection; Esc releases focus without mutating messages.
- Validate operator permissions and session freshness before acting on sends or plan toggles server-side.
