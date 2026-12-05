# Tool call cards — agent instructions

## Preview / Code

Route: `/margin/tool-call-cards`. Render `.vitepress/theme/tool-call-cards/MarginToolCallCards.vue` with `tool-call-cards.json`. Use `MarginExampleTabs` in the documentation preview.

## When to use

Group related tool calls inside a Relay agent turn. Keep outcomes, latency, and source context visible while Maestro is thinking.

## When not to use

Use a trace viewer for raw logs or full execution trees. Keep approvals and human input in their own workflow surfaces.

## Installation

Import the component, JSON fixture, and margin-tool-call-cards.css. Mount under html[data-tpl="margin"] with Margin surface, ink, muted, line, soft, and bg tokens.

## Usage

Pass a definition snapshot from the session host. The preview uses manual Advance demo and Reset demo controls; Retry call queues a failed synthetic call. No network requests or timers execute tools. Timings are fixture samples, not a live clock.

## API reference

definition: Object, defaults to tool-call-cards.json. Top-level fields: type, meta, session, groups, footerNote. Each group has id, title, calls. Each call has a globally unique id, name, description, status (queued, running, success, failed), latencyMs (nonnegative milliseconds or null), source (provider, context), input, and output. The retry event emits { callId, groupId }; the host owns status updates. Local filters and display toggles never mutate definition. Replace the snapshot to update a turn; group and call IDs must remain stable.

## Keyboard interactions

Tab / Shift+Tab move through filters, display toggles, disclosure summaries, and retry actions. Enter / Space activate buttons and expand or collapse native details/summary disclosures. There are no global shortcuts or focus traps.

## Accessibility

Native buttons expose aria-pressed for filters and display toggles. Native details/summary exposes expanded state without duplicate ARIA. A polite, atomic status announces completion counts; the progress element has a visible summary and an accessible label. Every status has text as well as a visual border. Retry has a call-specific accessible label. Preserve the 2px #6389ea focus outline and 3px offset. Collapsed results stay out of keyboard order.

## Motion

Transitions use var(--motion-duration). The thinking dot pulses only while calls are active. Under prefers-reduced-motion: reduce, animations and transitions stop; status text and the progress value still communicate activity.

## Responsive behavior

Below 860px, timings wrap below call names. Below 560px, the header stacks, the progress bar fills its row, and group padding shrinks. Tool inputs, worktree paths, and source context wrap without horizontal scrolling.

## Notes for AI

Preserve the /margin/tool-call-cards route and the dedicated TOOL_CALL_CARDS_SCHEMA. Keep all six calls across ClickUp task sync, GitHub context, and Render follow-up aligned with the JSON fixture. Use synthetic Relay, Hoy, Maestro, Sessions, PR Auto-Pilot, General Tasks, and worktree context. Never execute tools from the preview. Do not sum parallel call timings into turn latency. Render untrusted input and output as text, never HTML. Retries are host requests; do not claim success before a host update.
